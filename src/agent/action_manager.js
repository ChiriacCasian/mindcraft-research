import { appendFileSync } from 'fs';

const ABANDONED = Symbol('abandoned');

export class ActionManager {
    constructor(agent) {
        this.agent = agent;
        this.executing = false;
        this.currentActionLabel = '';
        this.currentActionFn = null;
        this.timedout = false;
        this.resume_func = null;
        this.resume_name = '';
        this.last_action_time = 0;
        this.recent_action_counter = 0;
        // Research fix (mode thrash): commands waiting in stop() for the action slot, and the callbacks that wake them
        this.pending_commands = 0;
        this.slot_waiters = [];
    }

    // Research fix (mode thrash): true while a command (any non-mode action) waits for the current action to stop.
    // ModeController.update() starts no mode meanwhile, so a mode cannot take the slot back before the command runs.
    isCommandPending() {
        return this.pending_commands > 0;
    }

    // Research instrumentation: one record per action in bots/<agent>/actions.jsonl (start, end, how it ended, what
    // interrupted it, and its full output; the agent gets at most 500 characters of it, and nothing when interrupted),
    // plus one "Action ended" line in agents.log. Logging only.
    _recordAction(label, started, status, output) {
        const secs = ((Date.now() - started) / 1000).toFixed(1);
        const by = this.interrupted_by;
        console.log(`Action ended: ${label} after ${secs}s, ${status}${by ? ` (by ${by})` : ''}`);
        try {
            appendFileSync(`./bots/${this.agent.name}/actions.jsonl`, JSON.stringify({ start: new Date(started).toISOString(),
                end: new Date().toISOString(), label, status, interrupted_by: by || null, output: String(output ?? '') }) + '\n');
        } catch { /* logging only */ }
    }

    _wakeSlotWaiters() {
        const waiters = this.slot_waiters;
        this.slot_waiters = [];
        for (const wake of waiters) wake();
    }

    async resumeAction(actionFn, timeout) {
        return this._executeResume(actionFn, timeout);
    }

    async runAction(actionLabel, actionFn, { timeout, resume = false } = {}) {
        if (resume) {
            return this._executeResume(actionLabel, actionFn, timeout);
        } else {
            return this._executeAction(actionLabel, actionFn, timeout);
        }
    }

    async stop() {
        if (!this.executing) return;
        // Research fix: a !newAction still waiting for the model to write its code has nothing running in the world,
        // but it could not stop until that model call returned, and after 10 s the process was killed (restart).
        // Drop it at once instead; its late response is discarded (Coder checks the token).
        if (this.current_token?.awaiting_model && this.abandon_current) {
            console.warn(`action "${this.currentActionLabel}" was still waiting for its model response: abandoned (no code ran)`);
            // the abandoned request still holds the prompter's one-coding-request guard; without this a new !newAction
            // would get "no response" until the old call returns
            this.agent.prompter.awaiting_coding = false;
            this.abandon_current();
            return;
        }
        const timeout = setTimeout(() => {
            this.agent.cleanKill('Code execution refused stop after 10 seconds. Killing process.');
        }, 10000);
        while (this.executing) {
            this.agent.requestInterrupt();
            console.log('waiting for code to finish executing...');
            // Research fix (mode thrash): wake as soon as the action ends, not on the next 300 ms poll. In that gap the
            // 300 ms mode loop found the agent idle and restarted elbow_room, so the command waited until the kill below.
            await new Promise(resolve => {
                const wake = () => { clearTimeout(timer); resolve(); };
                const timer = setTimeout(() => {
                    this.slot_waiters = this.slot_waiters.filter(w => w !== wake);
                    resolve();
                }, 300);
                this.slot_waiters.push(wake);
            });
        }
        clearTimeout(timeout);
    } 

    cancelResume() {
        this.resume_func = null;
        this.resume_name = null;
    }

    async _executeResume(actionLabel = null, actionFn = null, timeout = 10) {
        const new_resume = actionFn != null;
        if (new_resume) { // start new resume
            this.resume_func = actionFn;
            assert(actionLabel != null, 'actionLabel is required for new resume');
            this.resume_name = actionLabel;
        }
        if (this.resume_func != null && (this.agent.isIdle() || new_resume) && (!this.agent.self_prompter.isActive() || new_resume)) {
            this.currentActionLabel = this.resume_name;
            let res = await this._executeAction(this.resume_name, this.resume_func, timeout);
            this.currentActionLabel = '';
            return res;
        } else {
            return { success: false, message: null, interrupted: false, timedout: false };
        }
    }

    async _executeAction(actionLabel, actionFn, timeout = 10) {
        let TIMEOUT;
        let started = null; // set when the action gets the slot
        try {
            if (this.last_action_time > 0) {
                let time_diff = Date.now() - this.last_action_time;
                if (time_diff < 20) {
                    this.recent_action_counter++;
                }
                else {
                    this.recent_action_counter = 0;
                }
                if (this.recent_action_counter > 3) {
                    console.warn('Fast action loop detected, cancelling resume.');
                    this.cancelResume(); // likely cause of repetition
                }
                if (this.recent_action_counter > 5) {
                    console.error('Infinite action loop detected, shutting down.');
                    this.agent.cleanKill('Infinite action loop detected, shutting down.');
                    return { success: false, message: 'Infinite action loop detected, shutting down.', interrupted: false, timedout: false };
                }
            }
            this.last_action_time = Date.now();
            console.log('executing code...\n');

            // await current action to finish (executing=false), with 10 seconds timeout
            // also tell agent.bot to stop various actions
            if (this.executing) {
                console.log(`action "${actionLabel}" trying to interrupt current action "${this.currentActionLabel}"`);
                this.interrupted_by = actionLabel; // for the interrupted action's record
            }
            // Research fix (mode thrash): a waiting command holds off new mode actions (isCommandPending), and the slot is
            // checked again after stop(): if another action took it in between, that one is stopped too (newest wins).
            const is_command = !String(actionLabel).startsWith('mode:');
            if (is_command) this.pending_commands++;
            try {
                await this.stop();
                while (this.executing) await this.stop();
            } finally {
                if (is_command) this.pending_commands--;
            }

            // clear bot logs and reset interrupt code
            this.agent.clearBotLogs();

            this.executing = true;
            this.currentActionLabel = actionLabel;
            this.currentActionFn = actionFn;
            this.interrupted_by = null;
            // Research fix (H27): the flag was never cleared, so after one timeout every later action was recorded as
            // "timed out". Cleared here, after stop(): the previous action has already read it.
            this.timedout = false;
            started = Date.now();

            // timeout in minutes
            if (timeout > 0) {
                TIMEOUT = this._startTimeout(timeout);
            }

            // start the action; it can be abandoned while it only waits for a model response (see stop())
            const token = { awaiting_model: false, abandoned: false };
            this.current_token = token;
            let onAbandon;
            const abandoned = new Promise(resolve => { onAbandon = resolve; });
            this.abandon_current = () => {
                token.abandoned = true;
                this.abandon_current = null;
                this.current_token = null;
                this.executing = false;
                this.currentActionLabel = '';
                this.currentActionFn = null;
                clearTimeout(TIMEOUT);
                this._recordAction(actionLabel, started, 'abandoned while waiting for its model response', '');
                onAbandon(ABANDONED);
                this._wakeSlotWaiters();
            };
            const run = Promise.resolve(actionFn());
            if (await Promise.race([run, abandoned]) === ABANDONED) {
                run.catch(err => console.warn('abandoned action failed later:', err)); // finishes in the background, result ignored
                return { success: false, message: 'Code generation was interrupted by a newer command before any code ran.', interrupted: true, timedout: false, abandoned: true };
            }
            this.abandon_current = null;
            this.current_token = null;

            // mark action as finished + cleanup
            this.executing = false;
            this.currentActionLabel = '';
            this.currentActionFn = null;
            clearTimeout(TIMEOUT);

            // get bot activity summary
            const full_output = this.agent.bot.output;
            let interrupted = this.agent.bot.interrupt_code;
            let timedout = this.timedout;
            this._recordAction(actionLabel, started, timedout ? 'timed out' : interrupted ? 'interrupted' : 'done', full_output);
            let output = this.getBotOutputSummary();
            this.agent.clearBotLogs();

            // if not interrupted and not generating, emit idle event
            if (!interrupted) {
                this.agent.bot.emit('idle');
            }
            this._wakeSlotWaiters(); // after the cleanup above, which must not touch the next action

            // return action status report
            return { success: true, message: output, interrupted, timedout };
        } catch (err) {
            this.abandon_current = null;
            this.current_token = null;
            this.executing = false;
            this.currentActionLabel = '';
            this.currentActionFn = null;
            clearTimeout(TIMEOUT);
            this.cancelResume();
            if (started) this._recordAction(actionLabel, started, `threw: ${String(err).slice(0, 300)}`, this.agent.bot.output);
            console.error("Code execution triggered catch:", err);
            // Log the full stack trace
            console.error(err.stack);
            await this.stop();
            err = err.toString();

            let message = this.getBotOutputSummary() +
                '!!Code threw exception!!\n' +
                'Error: ' + err + '\n' +
                'Stack trace:\n' + err.stack+'\n';

            let interrupted = this.agent.bot.interrupt_code;
            this.agent.clearBotLogs();
            if (!interrupted) {
                this.agent.bot.emit('idle');
            }
            this._wakeSlotWaiters();
            return { success: false, message, interrupted, timedout: false };
        }
    }

    getBotOutputSummary() {
        const { bot } = this.agent;
        if (bot.interrupt_code && !this.timedout) return '';
        let output = bot.output;
        const MAX_OUT = 500;
        if (output.length > MAX_OUT) {
            output = `Action output is very long (${output.length} chars) and has been shortened.\n
          First outputs:\n${output.substring(0, MAX_OUT / 2)}\n...skipping many lines.\nFinal outputs:\n ${output.substring(output.length - MAX_OUT / 2)}`;
        }
        else {
            output = 'Action output:\n' + output.toString();
        }
        bot.output = '';
        return output;
    }

    _startTimeout(TIMEOUT_MINS = 10) {
        return setTimeout(async () => {
            console.warn(`Code execution timed out after ${TIMEOUT_MINS} minutes. Attempting force stop.`);
            this.timedout = true;
            this.agent.history.add('system', `Code execution timed out after ${TIMEOUT_MINS} minutes. Attempting force stop.`);
            await this.stop(); // last attempt to stop
        }, TIMEOUT_MINS * 60 * 1000);
    }

}