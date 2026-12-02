// Research instrumentation: prefix every console line with an ISO timestamp and the
// process label (agent name, or "main"), so interleaved logs can be ordered and attributed.
// All lines of one console call share the same prefix (same timestamp): readers use that to keep a multi-line
// message together (research/dashboard/parse.mjs, judges.mjs).
import { format } from 'util';

// Research log cleanup (2026-12-01): lines that only repeat what is recorded elsewhere, or carry nothing the dashboard,
// the judges or a reviewer uses, are not written to agents.log. Measured on the hard3/hard3x6 batches. Logging only:
// nothing here changes what an agent does or sees.
const DROP = [
    /^Awaiting .*response/,            // model call started: token_usage.jsonl records every call (time, tokens, latency)
    /^Received\.$/,                    // model call returned: same
    /^Generated response:/,            // the same text is logged as "<agent> full response to <who>: ..." (and a
                                       // discarded response is logged with its text, see prompter.js)
    /^Storing memories\.\.\.$/,        // the result is logged as "Memory updated to: ..."
    /^Saved memory to:/,
    /^\S+ updating available agents$/, // MindServer roster refresh, every few seconds
    /^Unpausing mode /,
    /^Selected skill docs:/,           // which skill docs went into the coding prompt (the same few every time)
    /^Copy profile saved\.$/,
];
const ONCE = [/^Error with embedding model, using word-overlap instead\.$/]; // printed 3x at every start
const seenOnce = new Set();
// printed every 300 ms while an action is being stopped: only the first of each burst is kept (the outcome is logged:
// the action ends, or the agent logs "Agent process exiting (code 1): Code execution refused stop ...")
const BURST = [/^waiting for code to finish executing\.\.\.$/];
const lastBurst = new Map();

export function keepLine(text) {
    if (!text.trim()) return false;
    const first = text.slice(0, text.indexOf('\n') >>> 0);
    if (DROP.some(re => re.test(first))) return false;
    const burst = BURST.find(re => re.test(first));
    if (burst) {
        const now = Date.now(), prev = lastBurst.get(burst) || 0;
        lastBurst.set(burst, now);
        if (now - prev < 2000) return false;
    }
    const once = ONCE.find(re => re.test(first));
    if (once) {
        if (seenOnce.has(once)) return false;
        seenOnce.add(once);
    }
    return true;
}

export function installLogPrefix(label) {
    if (globalThis.__logPrefixInstalled) return;
    globalThis.__logPrefixInstalled = true;
    for (const level of ['log', 'info', 'warn', 'error', 'debug']) {
        const orig = console[level].bind(console);
        console[level] = (...args) => {
            const text = format(...args).replace(/\s+$/, ''); // trailing blank lines carry nothing
            if (!keepLine(text)) return;
            const prefix = `[${new Date().toISOString()}] [${label}]`;
            orig(text.split('\n').map(line => `${prefix} ${line}`).join('\n'));
        };
    }
}

// Auto-install on import (imports run before module bodies), labelled by the agent
// name from "-n <name>" when present, else "main".
{
    const a = process.argv;
    const i = a.findIndex(x => x === '-n' || x === '--name');
    installLogPrefix(i >= 0 && a[i + 1] ? a[i + 1] : 'main');
}
