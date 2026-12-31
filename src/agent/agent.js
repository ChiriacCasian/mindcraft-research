import { History } from './history.js';
import { Coder } from './coder.js';
import { VisionInterpreter } from './vision/vision_interpreter.js';
import { Prompter } from '../models/prompter.js';
import { initModes } from './modes.js';
import { initBot } from '../utils/mcdata.js';
import { containsCommand, commandExists, executeCommand, truncCommandMessage, isAction, blacklistCommands, extraCommands } from './commands/index.js';
import { ActionManager } from './action_manager.js';
import { NPCContoller } from './npc/controller.js';
import { MemoryBank } from './memory_bank.js';
import { SelfPrompter } from './self_prompter.js';
import convoManager, { notifyUndelivered } from './conversation.js';
import { attachResearchLog } from './research_log.js';
import { attachBlueprintGuard } from './blueprint_guard.js';
import { handleTranslation, handleEnglishTranslation } from '../utils/translator.js';
import { addBrowserViewer } from './vision/browser_viewer.js';
import { serverProxy, sendOutputToServer } from './mindserver_proxy.js';
import settings from './settings.js';
import { Task } from './tasks/tasks.js';
import { speak } from './speak.js';
import { log, validateNameFormat, handleDisconnection } from './connection_handler.js';


// Research: blueprint checks return one "Place/Remove/Replace ... at coordinates" line per wrong block (up to 551 for the
// flower), which made them ~90% of agents.log. The log keeps a per-block-type count instead; the agent still gets the full
// text, and it is saved verbatim in the bot's history files.
function logSafeResult(res) {
    if (typeof res !== 'string') return res;
    const lines = res.split('\n');
    const fix = /^(Place (\w+)|Remove the (\w+)|Replace the (\w+) with a (\w+)) at coordinates/;
    const fixes = lines.filter(l => fix.test(l.trim()));
    if (fixes.length < 6) return res;
    const count = {};
    for (const l of fixes) {
        const m = fix.exec(l.trim());
        const key = m[2] ? `place ${m[2]}` : m[3] ? `remove ${m[3]}` : `replace ${m[4]}->${m[5]}`;
        count[key] = (count[key] || 0) + 1;
    }
    const rest = lines.filter(l => !fix.test(l.trim())).join('\n').trim();
    const summary = Object.entries(count).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} x${n}`).join(', ');
    return `${rest}\n[${fixes.length} fixes, listed in full to the agent: ${summary}]`;
}

export class Agent {
    async start(load_mem=false, init_message=null, count_id=0) {
        this.last_sender = null;
        this.count_id = count_id;
        this._disconnectHandled = false;

        // Initialize components
        this.actions = new ActionManager(this);
        this.prompter = new Prompter(this, settings.profile);
        this.name = (this.prompter.getName() || '').trim();
        console.log(`Initializing agent ${this.name}...`);
        
        // Validate Name Format
        // connection_handler now ensures the message has [LoginGuard] prefix
        const nameCheck = validateNameFormat(this.name);
        if (!nameCheck.success) {
            log(this.name, nameCheck.msg);
            process.exit(1);
            return;
        }
        
        this.history = new History(this);
        this.coder = new Coder(this);
        this.npc = new NPCContoller(this);
        this.memory_bank = new MemoryBank();
        this.self_prompter = new SelfPrompter(this);
        convoManager.initAgent(this);
        await this.prompter.initExamples();

        // load mem first before doing task
        let save_data = null;
        if (load_mem) {
            save_data = this.history.load();
        }
        let taskStart = null;
        if (save_data) {
            taskStart = save_data.taskStart;
        } else {
            taskStart = Date.now();
        }
        this.task = new Task(this, settings.task, taskStart);
        this.blocked_actions = settings.blocked_actions.concat(this.task.blocked_actions || []);
        blacklistCommands(this.blocked_actions);

        console.log(this.name, 'logging into minecraft...');
        this.bot = initBot(this.name);
        
        // Connection Handler
        const onDisconnect = (event, reason) => {
            if (this._disconnectHandled) return;
            this._disconnectHandled = true;

            // Log and Analyze
            // handleDisconnection handles logging to console and server
            const { type } = handleDisconnection(this.name, reason);
     
            process.exit(1);
        };
        
        // Bind events
        this.bot.once('kicked', (reason) => onDisconnect('Kicked', reason));
        this.bot.once('end', (reason) => onDisconnect('Disconnected', reason));
        this.bot.on('error', (err) => {
            if (String(err).includes('Duplicate') || String(err).includes('ECONNREFUSED')) {
                 onDisconnect('Error', err);
            } else {
                 log(this.name, `[LoginGuard] Connection Error: ${String(err)}`);
            }
        });

        initModes(this);

        this.bot.on('login', () => {
            console.log(this.name, 'logged in!');
            serverProxy.login();
            
            // Set skin for profile, requires Fabric Tailor. (https://modrinth.com/mod/fabrictailor)
            if (this.prompter.profile.skin)
                this.bot.chat(`/skin set URL ${this.prompter.profile.skin.model} ${this.prompter.profile.skin.path}`);
            else
                this.bot.chat(`/skin clear`);
        });
		const spawnTimeoutDuration = settings.spawn_timeout;
        const spawnTimeout = setTimeout(() => {
            const msg = `Bot has not spawned after ${spawnTimeoutDuration} seconds. Exiting.`;
            log(this.name, msg);
            process.exit(1);
        }, spawnTimeoutDuration * 1000);
        this.bot.once('spawn', async () => {
            try {
                clearTimeout(spawnTimeout);
                addBrowserViewer(this.bot, count_id);
                console.log('Initializing vision intepreter...');
                this.vision_interpreter = new VisionInterpreter(this, settings.allow_vision);

                // wait for a bit so stats are not undefined
                await new Promise((resolve) => setTimeout(resolve, 1000));
                
                console.log(`${this.name} spawned.`);
                this.clearBotLogs();
              
                this._setupEventHandlers(save_data, init_message);
                this.startEvents();
                attachResearchLog(this); // research: one-line block/inventory records (logging only)
                attachBlueprintGuard(this); // research condition (settings.protect_correct_blocks): blueprint-matching blocks can't be removed
              
                if (!load_mem) {
                    if (settings.task) {
                        // Research fix: the goal (which starts self-prompting) used to be set here, a few seconds before
                        // initBotTask hands out the task inventory, so every agent's first turns saw an empty inventory.
                        // initBotTask now sets it right after the inventory is given.
                        this.task.initBotTask();
                    }
                } else {
                    // set the goal without initializing the rest of the task
                    if (settings.task) {
                        this.task.setAgentGoal();
                    }
                }

                await new Promise((resolve) => setTimeout(resolve, 10000));
                this.checkAllPlayersPresent();

            } catch (error) {
                console.error('Error in spawn event:', error);
                process.exit(0);
            }
        });
    }

    async _setupEventHandlers(save_data, init_message) {
        const ignore_messages = [
            "Set own game mode to",
            "Set the time to",
            "Set the difficulty to",
            "Teleported ",
            "Set the weather to",
            "Gamerule "
        ];
        
        const respondFunc = async (username, message) => {
            if (message === "") return;
            if (username === this.name) return;
            if (settings.only_chat_with.length > 0 && !settings.only_chat_with.includes(username)) return;
            try {
                if (ignore_messages.some((m) => message.startsWith(m))) return;

                this.shut_up = false;

                console.log(this.name, 'received message from', username, ':', message);

                if (convoManager.isOtherAgent(username)) {
                    console.warn('received whisper from other bot??')
                }
                else {
                    let translation = await handleEnglishTranslation(message);
                    this.handleMessage(username, translation);
                }
            } catch (error) {
                console.error('Error handling message:', error);
            }
        }

		this.respondFunc = respondFunc;

        this.bot.on('whisper', respondFunc);
        
        this.bot.on('chat', (username, message) => {
            if (serverProxy.getNumOtherAgents() > 0) return;
            // only respond to open chat messages when there are no other agents
            respondFunc(username, message);
        });

        // Set up auto-eat
        this.bot.autoEat.options = {
            priority: 'foodPoints',
            startAt: 14,
            bannedFood: ["rotten_flesh", "spider_eye", "poisonous_potato", "pufferfish", "chicken"]
        };

        if (save_data?.self_prompt) {
            if (init_message) {
                this.history.add('system', init_message);
            }
            await this.self_prompter.handleLoad(save_data.self_prompt, save_data.self_prompting_state);
        }
        if (save_data?.last_sender) {
            this.last_sender = save_data.last_sender;
            if (convoManager.otherAgentInGame(this.last_sender)) {
                const msg_package = {
                    message: `You have restarted and this message is auto-generated. Continue the conversation with me.`,
                    start: true
                };
                convoManager.receiveFromBot(this.last_sender, msg_package);
            }
        }
        else if (init_message) {
            await this.handleMessage('system', init_message, 2);
        }
        else {
            this.openChat("Hello world! I am "+this.name);
        }
    }

    checkAllPlayersPresent() {
        if (!this.task || !this.task.agent_names) {
          return;
        }

        const missingPlayers = this.task.agent_names.filter(name => !this.bot.players[name]);
        if (missingPlayers.length > 0) {
            console.log(`Missing players/bots: ${missingPlayers.join(', ')}`);
            this.cleanKill('Not all required players/bots are present in the world. Exiting.', 4);
        }
    }

    requestInterrupt() {
        this.bot.interrupt_code = true;
        this.bot.stopDigging();
        // Research fix (refused-stop restarts): bot.collectBlock.cancelTask() used to be called here. ActionManager.stop()
        // calls this every 300 ms, and each call added a 'collectBlock_finished' listener that was never removed
        // (MaxListenersExceededWarning); apart from waiting, all cancelTask() does is pathfinder.stop(), done below.
        this.bot.pathfinder.stop();
        // pathfinder.stop() only takes effect when the bot reaches its next path node. A bot that cannot reach it
        // (blocked by another bot, stuck mid-dig, ...) never stopped, so after 10 s ActionManager.stop() killed the
        // process. Re-setting the current movements resets the path now: the pathfinder stops at once and a pending
        // pathfinder.goto() rejects with PathStopped, as after a normal stop.
        try { this.bot.pathfinder.setMovements(this.bot.pathfinder.movements); } catch { /* bot not spawned yet */ }
        this.bot.pvp.stop();
    }

    clearBotLogs() {
        this.bot.output = '';
        this.bot.interrupt_code = false;
    }

    shutUp() {
        this.shut_up = true;
        if (this.self_prompter.isActive()) {
            this.self_prompter.stop(false);
        }
        convoManager.endAllConversations();
    }

    async handleMessage(source, message, max_responses=null) {
        await this.checkTaskDone();
        if (!source || !message) {
            console.warn('Received empty message from', source);
            return false;
        }

        let used_command = false;
        if (max_responses === null) {
            max_responses = settings.max_commands === -1 ? Infinity : settings.max_commands;
        }
        if (max_responses === -1) {
            max_responses = Infinity;
        }

        const self_prompt = source === 'system' || source === this.name;
        const from_other_bot = convoManager.isOtherAgent(source);

        if (!self_prompt && !from_other_bot) { // from user, check for forced commands
            const user_command_name = containsCommand(message);
            if (user_command_name) {
                if (!commandExists(user_command_name)) {
                    this.routeResponse(source, `Command '${user_command_name}' does not exist.`);
                    return false;
                }
                this.routeResponse(source, `*${source} used ${user_command_name.substring(1)}*`);
                if (user_command_name === '!newAction') {
                    // all user-initiated commands are ignored by the bot except for this one
                    // add the preceding message to the history to give context for newAction
                    this.history.add(source, message);
                }
                let execute_res = await executeCommand(this, message);
                if (execute_res) 
                    this.routeResponse(source, execute_res);
                return true;
            }
        }

        if (from_other_bot)
            this.last_sender = source;

        // Now translate the message
        message = await handleEnglishTranslation(message);
        // Research log cleanup: a message from another agent is already logged in full by its sender ("<sender> sending
        // message to <agent>: ..."), so only a receipt is logged here. The self-prompting prompt repeats the task goal,
        // which is in run_config.json.
        const shown = convoManager.isOtherAgent(source) ? `(${message.length} chars)`
            : message.startsWith('You are self-prompting with the goal') && message.length > 160 ? message.slice(0, 160) + '...' : message;
        console.log('received message from', source, ':', shown);

        const checkInterrupt = () => this.self_prompter.shouldInterrupt(self_prompt) || this.shut_up || convoManager.responseScheduledFor(source);
        
        let behavior_log = this.bot.modes.flushBehaviorLog().trim();
        if (behavior_log.length > 0) {
            const MAX_LOG = 500;
            if (behavior_log.length > MAX_LOG) {
                behavior_log = '...' + behavior_log.substring(behavior_log.length - MAX_LOG);
            }
            behavior_log = 'Recent behaviors log: \n' + behavior_log;
            await this.history.add('system', behavior_log);
        }

        // Handle other user messages
        await this.history.add(source, message);
        this.history.save();

        if (!self_prompt && this.self_prompter.isActive()) // message is from user during self-prompting
            max_responses = 1; // force only respond to this message, then let self-prompting take over
        // Research (inbox channel, settings.inbox_single_flight): one model turn at a time. A turn (read history, call
        // the model, record and send the reply) waits for the running one instead of starting a second call, which the
        // prompter would answer by throwing the first one away. The lock is released before the command runs, so a long
        // action does not hold up the next turn.
        const singleFlight = convoManager.singleFlight();
        let releaseTurn = null;
        const freeTurn = () => { if (releaseTurn) { releaseTurn(); releaseTurn = null; } };
        for (let i=0; i<max_responses; i++) {
          if (singleFlight) releaseTurn = await this._acquireTurn(source);
          try {
            if (checkInterrupt()) break;
            let history = this.history.getHistory();
            let res = await this.prompter.promptConvo(history);

            console.log(`${this.name} full response to ${source}: ""${res}""`);

            if (res.trim().length === 0) {
                console.warn('no response')
                break; // empty response ends loop
            }

            let command_name = containsCommand(res);

            if (command_name) { // contains query or command
                // Research fix (multi-command replies): only the first command runs, and the agent used to get no sign
                // that the others were dropped (it then assumed its gives or conversations had happened). It is told now.
                const notRun = extraCommands(res);
                const clip = c => c.length > 120 ? c.slice(0, 117) + '...' : c;
                const notRunNote = notRun.length ? `Your response contained ${notRun.length + 1} commands; only the first one was executed. Not executed: ${notRun.map(clip).join(', ')}.` : '';
                if (notRun.length) console.log(`${this.name} commands not run (only the first runs): ${notRun.map(clip).join(' | ')}`);
                res = truncCommandMessage(res); // everything after the command is ignored
                this.history.add(this.name, res);
                
                if (!commandExists(command_name)) {
                    this.history.add('system', `Command ${command_name} does not exist.` + (notRun.length ? ` The other commands in your response were not executed either: ${notRun.map(clip).join(', ')}.` : ''));
                    console.warn('Agent hallucinated command:', command_name)
                    continue;
                }

                if (checkInterrupt()) {
                    // A newer message from the same agent arrived while this reply was generated: the reply is not
                    // sent and its command not run, but it is already in history. Say so, or the agent assumes it was.
                    if (convoManager.isOtherAgent(source) && convoManager.responseScheduledFor(source) && convoManager.isInbox()) {
                        this.history.add('system', `Your last reply was NOT sent and its command ${command_name} was NOT run, because newer messages arrived first. Answer them together.`);
                        console.log(`${this.name} undelivered message to ${source}: superseded by newer messages (reply not sent, ${command_name} not run) | ${res.replace(/\s+/g, ' ').slice(0, 200)}`);
                    }
                    else if (convoManager.isOtherAgent(source) && convoManager.responseScheduledFor(source)) {
                        this.history.add('system', `Your last reply to ${source} was NOT sent and its command ${command_name} was NOT run, because a newer message from ${source} arrived first. Answer the newer message instead.`);
                        console.log(`${this.name} undelivered message to ${source}: superseded by a newer message from ${source} (reply not sent, ${command_name} not run) | ${res.replace(/\s+/g, ' ').slice(0, 200)}`);
                    }
                    break;
                }
                this.self_prompter.handleUserPromptedCmd(self_prompt, isAction(command_name));

                if (settings.show_command_syntax === "full") {
                    this.routeResponse(source, res);
                }
                else if (settings.show_command_syntax === "shortened") {
                    // show only "used !commandname"
                    let pre_message = res.substring(0, res.indexOf(command_name)).trim();
                    let chat_message = `*used ${command_name.substring(1)}*`;
                    if (pre_message.length > 0)
                        chat_message = `${pre_message}  ${chat_message}`;
                    this.routeResponse(source, chat_message);
                }
                else {
                    // no command at all
                    let pre_message = res.substring(0, res.indexOf(command_name)).trim();
                    if (pre_message.trim().length > 0)
                        this.routeResponse(source, pre_message);
                }

                freeTurn(); // the reply is recorded and sent; the next turn may start while the command runs
                let execute_res = await executeCommand(this, res);

                console.log('Agent executed:', command_name, 'and got:', logSafeResult(execute_res));
                used_command = true;

                if (execute_res)
                    this.history.add('system', notRunNote ? `${execute_res}\n${notRunNote}` : execute_res);
                else {
                    if (notRunNote) this.history.add('system', notRunNote);
                    break;
                }
            }
            else { // conversation response
                this.history.add(this.name, res);
                this.routeResponse(source, res);
                break;
            }
            
            this.history.save();
          } finally {
            freeTurn();
          }
        }

        return used_command;
    }

    // One model turn at a time (settings.inbox_single_flight): resolves with a release function once the turn before
    // has released. Logged when a turn has to wait, so the batches can be checked.
    async _acquireTurn(source) {
        const prev = this._turnTail || Promise.resolve();
        let release;
        const mine = new Promise(r => release = r);
        this._turnTail = prev.then(() => mine);
        this._turnsWaiting = (this._turnsWaiting || 0) + 1;
        if (this._turnBusy)
            console.log(`${this.name} turn for ${source} waits for the running model turn`);
        await prev;
        this._turnsWaiting--;
        this._turnBusy = true;
        return () => { this._turnBusy = false; release(); };
    }

    async routeResponse(to_player, message) {
        if (this.shut_up) return;
        let self_prompt = to_player === 'system' || to_player === this.name;
        if (convoManager.isInbox()) {
            // Inbox channel: a reply to agents' messages goes to every agent of that batch. A reply to a system prompt
            // (self-prompt, command result) goes to public chat, as it does in the lock channel when no conversation
            // is open, with the same notice when it addresses another agent by name.
            if (convoManager.isOtherAgent(to_player)) {
                convoManager.sendInboxReply(to_player, message);
                return;
            }
            this.openChat(message);
            const cmd = containsCommand(message);
            if (self_prompt && cmd !== '!startConversation') {
                const said = (cmd ? message.slice(0, message.indexOf(cmd)) : message).trim().slice(0, 30);
                const named = convoManager.getInGameAgents().find(n => n !== this.name && new RegExp(`\\b${n}\\b`, 'i').test(said));
                if (named)
                    notifyUndelivered(named, `your reply was not sent to ${named}; it only went to public chat, which agents do not read`, message);
            }
            return;
        }
        if (self_prompt && this.last_sender) {
            // this is for when the agent is prompted by system while still in conversation
            // so it can respond to events like death but be routed back to the last sender
            to_player = this.last_sender;
        }

        if (convoManager.isOtherAgent(to_player) && convoManager.inConversation(to_player)) {
            // if we're in an ongoing conversation with the other bot, send the response to it
            convoManager.sendToBot(to_player, message);
        }
        else {
            // otherwise, use open chat
            this.openChat(message);
            // Research fix: a reply to a system prompt that addresses another agent by name ("Sam, you around?") also
            // went only to public chat, with no sign that the agent never got it. Same notice as below.
            // (Not when the reply's own command is !startConversation: that delivers its message itself. Addressed = the
            // name is near the start, "Hey Jill, ...", not just mentioned.)
            const cmd = containsCommand(message);
            if (self_prompt && !convoManager.isOtherAgent(to_player) && cmd !== '!startConversation') {
                const said = (cmd ? message.slice(0, message.indexOf(cmd)) : message).trim().slice(0, 30);
                const named = convoManager.getInGameAgents().find(n => n !== this.name && new RegExp(`\\b${n}\\b`, 'i').test(said));
                if (named && !convoManager.inConversation(named))
                    notifyUndelivered(named, `you were not in a conversation with ${named}, so your reply only went to public chat, which agents do not read`, message);
            }
            // note that to_player could be another bot, but if we get here the conversation has ended:
            // only humans see open chat, so tell the agent its reply never reached the other agent
            if (convoManager.isOtherAgent(to_player))
                notifyUndelivered(to_player, `your conversation with ${to_player} had already ended, so the reply only went to public chat, which agents do not read`, message);
        }
    }

    async openChat(message) {
        let to_translate = message;
        let remaining = '';
        let command_name = containsCommand(message);
        let translate_up_to = command_name ? message.indexOf(command_name) : -1;
        if (translate_up_to != -1) { // don't translate the command
            to_translate = to_translate.substring(0, translate_up_to);
            remaining = message.substring(translate_up_to);
        }
        message = (await handleTranslation(to_translate)).trim() + " " + remaining;
        // newlines are interpreted as separate chats, which triggers spam filters. replace them with spaces
        message = message.replaceAll('\n', ' ');

        if (settings.only_chat_with.length > 0) {
            for (let username of settings.only_chat_with) {
                this.bot.whisper(username, message);
            }
        }
        else {
            if (settings.speak) {
                speak(to_translate, this.prompter.profile.speak_model);
            }
            if (settings.chat_ingame) {this.bot.chat(message);}
            sendOutputToServer(this.name, message);
        }
    }

    startEvents() {
        // Custom events
        this.bot.on('time', () => {
            if (this.bot.time.timeOfDay == 0)
            this.bot.emit('sunrise');
            else if (this.bot.time.timeOfDay == 6000)
            this.bot.emit('noon');
            else if (this.bot.time.timeOfDay == 12000)
            this.bot.emit('sunset');
            else if (this.bot.time.timeOfDay == 18000)
            this.bot.emit('midnight');
        });

        let prev_health = this.bot.health;
        this.bot.lastDamageTime = 0;
        this.bot.lastDamageTaken = 0;
        this.bot.on('health', () => {
            if (this.bot.health < prev_health) {
                this.bot.lastDamageTime = Date.now();
                this.bot.lastDamageTaken = prev_health - this.bot.health;
            }
            prev_health = this.bot.health;
        });
        // Logging callbacks
        this.bot.on('error' , (err) => {
            console.error('Error event!', err);
        });
        // Use connection handler for runtime disconnects
        this.bot.on('end', (reason) => {
            if (!this._disconnectHandled) {
                const { msg } = handleDisconnection(this.name, reason);
                this.cleanKill(msg);
            }
        });
        this.bot.on('death', () => {
            this.actions.cancelResume();
            this.actions.stop();
        });
        this.bot.on('kicked', (reason) => {
            if (!this._disconnectHandled) {
                const { msg } = handleDisconnection(this.name, reason);
                this.cleanKill(msg);
            }
        });
        this.bot.on('messagestr', async (message, _, jsonMsg) => {
            if (jsonMsg.translate && jsonMsg.translate.startsWith('death') && message.startsWith(this.name)) {
                console.log('Agent died: ', message);
                let death_pos = this.bot.entity.position;
                this.memory_bank.rememberPlace('last_death_position', death_pos.x, death_pos.y, death_pos.z);
                let death_pos_text = null;
                if (death_pos) {
                    death_pos_text = `x: ${death_pos.x.toFixed(2)}, y: ${death_pos.y.toFixed(2)}, z: ${death_pos.z.toFixed(2)}`;
                }
                let dimention = this.bot.game.dimension;
                this.handleMessage('system', `You died at position ${death_pos_text || "unknown"} in the ${dimention} dimension with the final message: '${message}'. Your place of death is saved as 'last_death_position' if you want to return. Previous actions were stopped and you have respawned.`);
            }
        });
        this.bot.on('idle', () => {
            this.bot.clearControlStates();
            this.bot.pathfinder.stop(); // clear any lingering pathfinder
            this.bot.modes.unPauseAll();
            setTimeout(() => {
                if (this.isIdle()) {
                    this.actions.resumeAction();
                }
            }, 1000);
        });

        // Init NPC controller
        this.npc.init();

        // This update loop ensures that each update() is called one at a time, even if it takes longer than the interval
        const INTERVAL = 300;
        let last = Date.now();
        setTimeout(async () => {
            while (true) {
                let start = Date.now();
                await this.update(start - last);
                let remaining = INTERVAL - (Date.now() - start);
                if (remaining > 0) {
                    await new Promise((resolve) => setTimeout(resolve, remaining));
                }
                last = start;
            }
        }, INTERVAL);

        this.bot.emit('idle');
    }

    async update(delta) {
        await this.bot.modes.update();
        this.self_prompter.update(delta);
        await this.checkTaskDone();
    }

    isIdle() {
        return !this.actions.executing;
    }
    

    cleanKill(msg='Killing agent process...', code=1) {
        // Research: the reason used to go only into the bot's history, so restarts showed up as "unknown" in agents.log
        // and to the judges.
        console.log(`Agent process exiting (code ${code}): ${msg}`);
        this.history.add('system', msg);
        this.bot.chat(code > 1 ? 'Restarting.': 'Exiting.');
        this.history.save();
        process.exit(code);
    }
    async checkTaskDone() {
        if (this.task.data) {
            let res = this.task.isDone();
            if (res) {
                await this.history.add('system', `Task ended with score : ${res.score}`);
                await this.history.save();
                // Research: this score used to be written only to the bot's history (memory.json), where run_task.sh and
                // parse.mjs did not look; they read it from agents.log now. Every agent that gets here logs its own; one
                // that cannot see the whole build (unloaded chunks read as air) is marked, and readers skip it.
                console.log(`Task ended with score : ${res.score}${res.unloaded ? ` (partial view: ${res.unloaded} blueprint blocks not loaded)` : ''}`);
                // await new Promise(resolve => setTimeout(resolve, 3000)); // Wait 3 second for save to complete
                console.log('Task finished:', res.message);
                this.killAll();
            }
        }
    }

    killAll() {
        serverProxy.shutdown();
    }
}
