import settings from './settings.js';
import { containsCommand } from './commands/index.js';
import { sendBotChatToServer } from './mindserver_proxy.js';

let agent;
let agent_names = [];
let agents_in_game = [];

class Conversation {
    constructor(name) {
        this.name = name;
        this.active = false;
        this.ignore_until_start = false;
        this.blocked = false;
        this.in_queue = [];
        this.inMessageTimer = null;
    }

    reset() {
        this.active = false;
        this.ignore_until_start = false;
        this.in_queue = [];
        this.inMessageTimer = null;
    }

    end() {
        this.active = false;
        this.ignore_until_start = true;
        this.inMessageTimer = null;
        const full_message = _compileInMessages(this);
        if (full_message.message.trim().length > 0)
            agent.history.add(this.name, full_message.message);
        // add the full queued messages to history, but don't respond

        if (agent.last_sender === this.name)
            agent.last_sender = null;
    }

    queue(message) {
        this.in_queue.push(message);
    }
}

const WAIT_TIME_START = 30000;
const WAIT_TIME_MAX = 120000;

// ---- inbox channel (research condition, settings.conversation_mode = "inbox") ----
// The default channel ("lock") lets an agent hold one conversation at a time: a message to an agent talking to someone
// else is refused ("I'm talking to someone else"), and starting a conversation ends the current one. In the inbox
// channel every message is delivered to the receiver's inbox and nothing is refused or ended. All unread messages are
// answered in one prompt, and the reply goes to every agent in that batch. !startConversation sends to one or several
// agents. The agent is still one model and one body: threads are answered in turn, not by parallel model calls.
// Self-prompting pauses while a reply is awaited (at most INBOX_AWAIT_MS after the last message sent), without stopping
// the current action, and resumes 5 s after the agent is no longer engaged.
export function inboxMode() { return settings.conversation_mode === 'inbox'; }
// Inbox options (both off by default, which keeps the Dec 15-16 inbox behaviour):
// - inbox_single_flight: one model turn at a time per agent (agent.js handleMessage). Messages that arrive while a turn
//   runs wait in the inbox; a finished reply is always sent and its command run, never dropped for a newer message.
// - inbox_batch_window_ms: the batch is answered this long after its first unread message; later messages join it but
//   never postpone it (the default timer restarts on every message). Messages that contain a command still wait 5 s.
function inboxBatchWindow() {
    const w = Number(settings.inbox_batch_window_ms);
    return inboxMode() && Number.isFinite(w) && w >= 0 ? w : null;
}
const INBOX_AWAIT_MS = WAIT_TIME_START;
const listNames = names => names.length <= 1 ? (names[0] || '') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];

// ---- delivery notices (research addition) ----
// Mindcraft drops agent-to-agent messages silently when a conversation has ended on either side. The sender
// never finds out, so it believes the other agent got the information. Tell it, with what was lost, and how to
// reach the other agent again. Logged as "<agent> undelivered message to <other>: <reason>" for the dashboard.
const NOTICE_GAP_MS = 20000; // at most one prompted notice per partner per 20 s; later ones only go into history
const lastNotice = {};
const lastUndelivered = {};
// true for a few minutes after a message to `name` was not delivered (actions.js: !startConversation is then the way to
// reach them, so it does not get the "already in conversation, don't use this command" warning)
export function recentlyUndelivered(name) { return Date.now() - (lastUndelivered[name] || 0) < 5 * 60000; }
export function notifyUndelivered(to, reason, original = '') {
    if (!agent) return;
    const lost = String(original || '').replace(/\s+/g, ' ').trim();
    lastUndelivered[to] = Date.now();
    console.log(`${agent.name} undelivered message to ${to}: ${reason}${lost ? ` | ${lost.slice(0, 200)}` : ''}`);
    // Research fix: this used to say to end the conversation with !endConversation first, which tasks with a starting
    // conversation block ("command does not exist"). !startConversation alone always restarts the conversation.
    const note = `Your message to ${to} was NOT delivered: ${reason}. ${to} never received it${lost ? `: "${lost.length > 400 ? lost.slice(0, 400) + '...' : lost}"` : ''}. `
        + `To reach ${to}, start a new conversation with !startConversation("${to}", "<a short summary of what ${to} missed>").`;
    const now = Date.now();
    if (now - (lastNotice[to] || 0) < NOTICE_GAP_MS) { agent.history.add('system', note); return; }
    lastNotice[to] = now;
    setTimeout(() => agent.handleMessage('system', note), 0); // outside the caller's stack (may be mid-response)
}
class ConversationManager {
    constructor() {
        this.convos = {};
        this.activeConversation = null;
        this.awaiting_response = false;
        this.connection_timeout = null;
        this.wait_time_limit = WAIT_TIME_START;
        // inbox channel
        this.inboxBox = { inMessageTimer: null, in_queue: [] }; // unread messages: { sender, message, start, t }
        this.awaiting = {};          // agent -> time of the last message sent to it (a reply is awaited)
        this.unanswered = new Set(); // agents whose messages have not been answered yet (carried into the next batch)
        this.replyTargets = {};      // prompt source -> agents a reply to that prompt goes to
        this.handlingInbox = 0;
        this.resumeCheck = null;
    }

    isInbox() {
        return inboxMode();
    }

    singleFlight() {
        return inboxMode() && !!settings.inbox_single_flight;
    }

    _engaged() {
        const now = Date.now();
        return this.inboxBox.in_queue.length > 0 || !!this.inboxBox.inMessageTimer || this.handlingInbox > 0
            || Object.values(this.awaiting).some(t => now - t < INBOX_AWAIT_MS);
    }

    _maybeResumeSelfPrompter() {
        if (agent.self_prompter.isPaused() && !this._engaged())
            _resumeSelfPrompter(); // checks again after 5 s
    }

    _scheduleResumeCheck() {
        clearTimeout(this.resumeCheck);
        this.resumeCheck = setTimeout(() => this._maybeResumeSelfPrompter(), INBOX_AWAIT_MS + 50);
    }

    _pauseSelfPromptingForInbox() {
        // unlike pause(), the current action keeps running
        if (agent.self_prompter.isActive())
            agent.self_prompter.pauseKeepAction();
    }

    async _receiveInbox(sender, received) {
        const text = String(received.message ?? '');
        if (!text.trim()) return;
        delete this.awaiting[sender];
        this.inboxBox.in_queue.push({ sender, message: text, start: !!received.start, t: Date.now() });
        console.log(`${agent.name} inbox: message from ${sender} (${this.inboxBox.in_queue.length} unread)`);
        this._pauseSelfPromptingForInbox();
        if (inboxBatchWindow() !== null)
            _scheduleInboxFixed(sender, received, this.inboxBox);
        else
            _scheduleProcessInMessage(sender, received, this.inboxBox, () => _processInbox());
    }

    async _handleInboxBatch(order, bySender, targets) {
        const last = order[order.length - 1];
        if (order.some(s => bySender[s].some(m => m.start)))
            agent.shut_up = false;
        const n = order.reduce((k, s) => k + bySender[s].length, 0);
        console.log(`${agent.name} inbox: answering ${n} message(s) from ${order.join(', ')}; the reply goes to ${targets.join(', ')}`);
        for (const s of order)
            console.log(`${agent.name} responding to ${s}`);
        // Each sender's messages are a history turn of their own; the last sender's turn is the prompt.
        for (const s of order.slice(0, -1)) {
            const text = _tagMessage(bySender[s].map(m => m.message).join('\n'));
            console.log('received message from', s, ':', `(${text.length} chars)`);
            await agent.history.add(s, text);
        }
        let text = _tagMessage(bySender[last].map(m => m.message).join('\n'));
        if (targets.length > 1)
            text += `\n(Your reply goes to ${listNames(targets)}.)`;
        this.replyTargets[last] = targets;
        this.handlingInbox++;
        try {
            await agent.handleMessage(last, text);
        } finally {
            this.handlingInbox--;
            // a reply discarded because newer messages arrived is owed to these agents in the next batch
            if (!this.inboxBox.in_queue.length && !this.inboxBox.inMessageTimer)
                for (const t of targets) this.unanswered.delete(t);
            this._maybeResumeSelfPrompter();
        }
    }

    sendInboxReply(source, message) {
        const targets = this.replyTargets[source] || [source];
        for (const t of targets) {
            this.sendToBot(t, message);
            this.unanswered.delete(t);
        }
    }

    initAgent(a) {
        agent = a;
    }

    _getConvo(name) {
        if (!this.convos[name])
            this.convos[name] = new Conversation(name);
        return this.convos[name];
    }

    _startMonitor() {
        clearInterval(this.connection_monitor);
        let wait_time = 0;
        let last_time = Date.now();
        this.connection_monitor = setInterval(() => {
            if (!this.activeConversation) {
                this._stopMonitor();
                return; // will clean itself up
            }

            let delta = Date.now() - last_time;
            last_time = Date.now();
            let convo_partner = this.activeConversation.name;

            if (this.awaiting_response && agent.isIdle()) {
                wait_time += delta;
                if (wait_time > this.wait_time_limit) {
                    agent.handleMessage('system', `${convo_partner} hasn't responded in ${this.wait_time_limit/1000} seconds, respond with a message to them or your own action.`);
                    wait_time = 0;
                    // Research fix: capped. Doubling without a limit (30 s, 60 s, ... 960 s) left agents idle for up to
                    // 16 minutes between reminders while self-prompting is paused for the conversation (34-58% of agent
                    // time in the 6-agent church runs).
                    this.wait_time_limit = Math.min(this.wait_time_limit * 2, WAIT_TIME_MAX);
                }
            }
            else if (!this.awaiting_response){
                this.wait_time_limit = WAIT_TIME_START;
                wait_time = 0;
            }

            if (!this.otherAgentInGame(convo_partner) && !this.connection_timeout) {
                this.connection_timeout = setTimeout(() => {
                    if (this.otherAgentInGame(convo_partner)){
                        this._clearMonitorTimeouts();
                        return;
                    }
                    if (!agent.self_prompter.isPaused()) {
                        this.endConversation(convo_partner);
                        agent.handleMessage('system', `${convo_partner} disconnected, conversation has ended.`);
                    }
                    else {
                        this.endConversation(convo_partner);
                    }
                }, 10000);
            }
        }, 1000);
    }

    _stopMonitor() {
        clearInterval(this.connection_monitor);
        this.connection_monitor = null;
        this._clearMonitorTimeouts();
    }

    _clearMonitorTimeouts() {
        this.awaiting_response = false;
        clearTimeout(this.connection_timeout);
        this.connection_timeout = null;
    }

    async startConversation(send_to, message) {
        if (inboxMode()) { // send_to: one name or a list of names
            this._pauseSelfPromptingForInbox();
            for (const t of [].concat(send_to)) {
                this.sendToBot(t, message, true, false);
                this.unanswered.delete(t);
            }
            return;
        }
        const convo = this._getConvo(send_to);
        convo.reset();
        
        if (agent.self_prompter.isActive()) {
            await agent.self_prompter.pause();
        }
        if (convo.active)
            return;
        convo.active = true;
        this.activeConversation = convo;
        this._startMonitor();
        this.sendToBot(send_to, message, true, false);
    }

    startConversationFromOtherBot(name) {
        const convo = this._getConvo(name);
        convo.active = true;
        this.activeConversation = convo;
        this._startMonitor();
    }

    sendToBot(send_to, message, start=false, open_chat=true, auto=false) {
        if (!this.isOtherAgent(send_to)) {
            console.warn(`${agent.name} tried to send bot message to non-bot ${send_to}`);
            return;
        }
        const convo = this._getConvo(send_to);
        
        if (settings.chat_bot_messages && open_chat)
            agent.openChat(`(To ${send_to}) ${message}`);

        if (inboxMode()) { // always delivered; nothing ends a conversation
            this.awaiting[send_to] = Date.now();
            this._scheduleResumeCheck();
            sendBotChatToServer(send_to, { message, start, end: false, ...(auto ? { auto: true } : {}) });
            return;
        }
        
        if (convo.ignore_until_start) {
            if (!start && !message.includes('!endConversation'))
                notifyUndelivered(send_to, `your conversation with ${send_to} had already ended`, message);
            return;
        }
        convo.active = true;
        
        const end = message.includes('!endConversation');
        const json = {
            'message': message,
            start,
            end,
            ...(auto ? { auto: true } : {}), // written by the harness, not the model (logged as "(auto)")
        };

        this.awaiting_response = true;
        sendBotChatToServer(send_to, json);
    }

    async receiveFromBot(sender, received) {
        if (received.notice === 'undelivered') { // the other agent ignored one of our messages
            notifyUndelivered(sender, received.reason, received.original);
            return;
        }
        if (inboxMode())
            return this._receiveInbox(sender, received);
        const convo = this._getConvo(sender);

        if (convo.ignore_until_start && !received.start) {
            if (!received.end && String(received.message || '').trim())
                sendBotChatToServer(sender, { message: '[delivery notice]', notice: 'undelivered', start: false, end: false,
                    reason: `${agent.name} had already ended the conversation with you and ignores your messages until you start a new one`,
                    original: String(received.message).slice(0, 500) });
            return;
        }

        // check if any convo is active besides the sender
        if (this.inConversation() && !this.inConversation(sender)) {
            // Research fix: sent directly. Through sendToBot() it was dropped without a trace when this agent had earlier
            // ended its conversation with the sender, so the sender waited for an answer that never came.
            console.log(`${agent.name} busy: in a conversation with ${this.activeConversation?.name ?? '?'}, turned away a message from ${sender}`);
            sendBotChatToServer(sender, { message: `I'm talking to someone else, try again later. !endConversation("${sender}")`, start: false, end: true, auto: true });
            this.endConversation(sender);
            return;
        }

        if (received.start) {
            convo.reset();
            this.startConversationFromOtherBot(sender);
        }

        this._clearMonitorTimeouts();
        convo.queue(received);
        
        // responding to conversation takes priority over self prompting
        if (agent.self_prompter.isActive()){
            await agent.self_prompter.pause();
        }
    
        _scheduleProcessInMessage(sender, received, convo);
    }

    responseScheduledFor(sender) {
        if (this.singleFlight()) // newer messages wait for the next turn; the current reply is never dropped
            return false;
        if (inboxMode()) // any newer message: the batch it starts will include this one's sender (unanswered)
            return this.isOtherAgent(sender) && !!this.inboxBox.inMessageTimer;
        if (!this.isOtherAgent(sender) || !this.inConversation(sender))
            return false;
        const convo = this._getConvo(sender);
        return !!convo.inMessageTimer;
    }

    isOtherAgent(name) {
        return agent_names.some((n) => n === name);
    }

    otherAgentInGame(name) {
        return agents_in_game.some((n) => n === name);
    }
    
    updateAgents(agents) {
        agent_names = agents.map(a => a.name);
        agents_in_game = agents.filter(a => a.in_game).map(a => a.name);
    }

    getInGameAgents() {
        return agents_in_game;
    }
    
    inConversation(other_agent=null) {
        if (inboxMode()) {
            if (!other_agent) return this._engaged();
            return Date.now() - (this.awaiting[other_agent] || 0) < INBOX_AWAIT_MS
                || this.inboxBox.in_queue.some(m => m.sender === other_agent);
        }
        if (other_agent)
            return this.convos[other_agent]?.active;
        return Object.values(this.convos).some(c => c.active);
    }
    
    endConversation(sender) {
        if (inboxMode()) {
            delete this.awaiting[sender];
            this.unanswered.delete(sender);
            this._maybeResumeSelfPrompter();
            return;
        }
        if (this.convos[sender]) {
            this.convos[sender].end();
            if (this.activeConversation !== null && this.activeConversation.name === sender) { // null after the convo already ended (mindcraft #858)
                this._stopMonitor();
                this.activeConversation = null;
                if (agent.self_prompter.isPaused() && !this.inConversation()) {
                    _resumeSelfPrompter();
                }
            }
        }
    }
    
    endAllConversations() {
        if (inboxMode()) {
            clearTimeout(this.inboxBox.inMessageTimer); clearInterval(this.inboxBox.inMessageTimer);
            this.inboxBox.inMessageTimer = null;
            this.inboxBox.in_queue.length = 0;
            this.awaiting = {};
            this.unanswered.clear();
        }
        for (const sender in this.convos) {
            this.endConversation(sender);
        }
        if (agent.self_prompter.isPaused()) {
            _resumeSelfPrompter();
        }
    }

    forceEndCurrentConversation() {
        if (this.activeConversation) {
            let sender = this.activeConversation.name;
            this.sendToBot(sender, '!endConversation("' + sender + '")', false, false, true);
            this.endConversation(sender);
        }
    }
}

const convoManager = new ConversationManager();
export default convoManager;

/*
This function controls conversation flow by deciding when the bot responds.
The logic is as follows:
- If neither bot is busy, respond quickly with a small delay.
- If only the other bot is busy, respond with a long delay to allow it to finish short actions (ex check inventory)
- If I'm busy but other bot isn't, let LLM decide whether to respond
- If both bots are busy, don't respond until someone is done, excluding a few actions that allow fast responses
- New messages received during the delay will reset the delay following this logic, and be queued to respond in bulk
*/
const talkOverActions = ['stay', 'followPlayer', 'mode:']; // all mode actions
const fastDelay = 200;
const longDelay = 5000;
async function _scheduleProcessInMessage(sender, received, convo, process = () => _processInMessageQueue(sender)) {
    if (convo.inMessageTimer)
        clearTimeout(convo.inMessageTimer);
    // Inbox channel: forget the cleared timer. Left in place it blocks the "answer when idle" schedule below (the message
    // would wait for the next one) and keeps the agent "engaged", so self-prompting would never resume.
    if (inboxMode())
        convo.inMessageTimer = null;
    let otherAgentBusy = containsCommand(received.message);

    const scheduleResponse = (delay) => convo.inMessageTimer = setTimeout(() => process(), delay);
    // Research fix: a message that was not answered right away (both agents busy, or this agent busy and deciding not
    // to respond yet) stayed queued with nothing scheduled, until the sender wrote again; but the sender was waiting for
    // this answer. It is now answered as soon as this agent is idle.
    const scheduleWhenIdle = (why) => {
        console.log(`${agent.name} queued message from ${sender} until idle (${why})`);
        const timer = setInterval(() => {
            if (convo.inMessageTimer !== timer) { clearInterval(timer); return; } // superseded, or the conversation ended
            if (!agent.isIdle()) return;
            clearInterval(timer);
            process();
        }, 1000);
        convo.inMessageTimer = timer;
    };

    if (!agent.isIdle() && otherAgentBusy) {
        // both are busy
        let canTalkOver = talkOverActions.some(a => agent.actions.currentActionLabel.includes(a));
        if (canTalkOver)
            scheduleResponse(fastDelay)
        else
            scheduleWhenIdle('both busy');
    }
    else if (otherAgentBusy)
        // other bot is busy but I'm not
        scheduleResponse(longDelay);
    else if (!agent.isIdle()) {
        // I'm busy but other bot isn't
        let canTalkOver = talkOverActions.some(a => agent.actions.currentActionLabel.includes(a));
        if (canTalkOver) {
            scheduleResponse(fastDelay);
        }
        else {
            let shouldRespond = await agent.prompter.promptShouldRespondToBot(received.message);
            console.log(`${agent.name} decided to ${shouldRespond?'respond':'not respond'} to ${sender}`);
            if (shouldRespond)
                scheduleResponse(fastDelay);
            else if (convo.in_queue.length && !convo.inMessageTimer)
                scheduleWhenIdle('busy, decided not to respond yet');
        }
    }
    else {
        // neither are busy
        scheduleResponse(fastDelay);
    }
}

function _processInMessageQueue(name) {
    const convo = convoManager._getConvo(name);
    // research fix: the conversation can end (and its queue be emptied) while a response is scheduled
    if (!convo.in_queue.length) { convo.inMessageTimer = null; return; }
    _handleFullInMessage(name, _compileInMessages(convo));
}

function _processInbox() {
    const box = convoManager.inboxBox;
    box.inMessageTimer = null;
    box.timerKind = null;
    if (!box.in_queue.length) return;
    const msgs = box.in_queue.splice(0);
    const order = [], bySender = {};
    for (const m of msgs) {
        if (!bySender[m.sender]) { bySender[m.sender] = []; order.push(m.sender); }
        bySender[m.sender].push(m);
    }
    // earlier senders still owed a reply come first; the newest sender's message is the prompt. With single flight no
    // reply is dropped, so nobody is owed one from an earlier batch: the reply goes to this batch's senders only.
    let targets = order;
    if (!convoManager.singleFlight()) {
        for (const s of order) convoManager.unanswered.add(s);
        targets = [...convoManager.unanswered];
    }
    convoManager._handleInboxBatch(order, bySender, targets);
}

// Fixed batching window (settings.inbox_batch_window_ms): the same busy/idle rules as _scheduleProcessInMessage, but a
// scheduled answer is never postponed by a later message; it can only be brought forward.
async function _scheduleInboxFixed(sender, received, box) {
    const win = inboxBatchWindow();
    const otherAgentBusy = containsCommand(received.message);
    const at = (delay) => {
        const fireAt = Date.now() + delay;
        if (box.inMessageTimer && box.timerKind === 'timeout' && box.fireAt <= fireAt) return; // already sooner
        clearTimeout(box.inMessageTimer); clearInterval(box.inMessageTimer);
        box.timerKind = 'timeout'; box.fireAt = fireAt;
        box.inMessageTimer = setTimeout(() => _processInbox(), delay);
    };
    const whenIdle = (why) => {
        if (box.inMessageTimer) return; // an answer is already scheduled; this message joins that batch
        console.log(`${agent.name} queued message from ${sender} until idle (${why})`);
        const timer = setInterval(() => {
            if (box.inMessageTimer !== timer) { clearInterval(timer); return; }
            if (!agent.isIdle()) return;
            clearInterval(timer);
            _processInbox();
        }, 1000);
        box.timerKind = 'idle';
        box.inMessageTimer = timer;
    };
    const canTalkOver = talkOverActions.some(a => agent.actions.currentActionLabel.includes(a));
    if (!agent.isIdle() && !canTalkOver) {
        if (otherAgentBusy) return whenIdle('both busy');
        const shouldRespond = await agent.prompter.promptShouldRespondToBot(received.message);
        console.log(`${agent.name} decided to ${shouldRespond ? 'respond' : 'not respond'} to ${sender}`);
        if (shouldRespond) return at(win);
        return whenIdle('busy, decided not to respond yet');
    }
    at(otherAgentBusy ? longDelay : win);
}

function _compileInMessages(convo) {
    let pack = {};
    let full_message = '';
    while (convo.in_queue.length > 0) {
        pack = convo.in_queue.shift();
        full_message += pack.message;
    }
    pack.message = full_message;
    return pack;
}

function _handleFullInMessage(sender, received) {
    console.log(`${agent.name} responding to ${sender}`); // research log cleanup: the text is logged by its sender
    
    const convo = convoManager._getConvo(sender);
    convo.active = true;

    let message = _tagMessage(received.message);
    if (received.end) {
        convoManager.endConversation(sender);
        message = `Conversation with ${sender} ended with message: "${message}"`;
        sender = 'system'; // bot will respond to system instead of the other bot
    }
    else if (received.start)
        agent.shut_up = false;
    convo.inMessageTimer = null;
    agent.handleMessage(sender, message);
}


function _tagMessage(message) {
    return "(FROM OTHER BOT)" + message;
}

async function _resumeSelfPrompter() {
    await new Promise(resolve => setTimeout(resolve, 5000));
    if (agent.self_prompter.isPaused() && !convoManager.inConversation()) { // inbox: inConversation() = engaged
        agent.self_prompter.start();
    }
}
