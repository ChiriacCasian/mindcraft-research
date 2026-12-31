// Research analytics for one run, computed from its logs (works on any run with timestamped logs and token_usage.jsonl,
// i.e. every run since 2026-12-01):
//   tokenBreakdown: where the model tokens went (the run page's pie chart);
//   customMetrics:  communication, time, token and build metrics, for the whole run and per agent.
// Logging/reading only; nothing here affects a run.
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { callCost } from './parse.mjs';

const LINE = /^\[(\d{4}-\d\d-\d\dT[^\]]+)\] \[(\w+)\] (.*)$/;
const readLines = f => existsSync(f) ? readFileSync(f, 'utf8').split('\n') : [];

// ---------- slices of the token pie ----------
export const SLICES = [
  { key: 'teammate', label: 'Replies to teammates', desc: 'conversation turns answering a message from another agent' },
  { key: 'self', label: 'Self-prompted turns', desc: 'conversation turns answering the harness\'s self-prompt ("You are self-prompting with the goal…"): the agent deciding its next action on its own' },
  { key: 'discarded', label: 'Discarded replies', desc: 'conversation turns whose reply was thrown away because a newer message arrived while it was being generated' },
  { key: 'empty', label: 'Empty replies', desc: 'conversation turns that returned no text' },
  { key: 'coding', label: 'Code writing (!newAction)', desc: 'calls that write the JavaScript for !newAction, retries included' },
  { key: 'memory', label: 'Memory summaries', desc: 'calls that compress old conversation turns into the agent\'s memory' },
  { key: 'should_respond', label: 'Should-I-reply checks', desc: 'short calls deciding whether to answer another agent now' },
  { key: 'goal', label: 'Goal setting', desc: 'calls that set a new self-prompting goal' },
  { key: 'other', label: 'Unattributed conversation', desc: 'conversation turns whose outcome could not be matched in agents.log' },
  { key: 'failed', label: 'Failed calls', desc: 'calls that returned an error (usually no tokens billed)' },
];

function readUsage(dir, agents) {
  const out = {};
  for (const a of agents) {
    out[a] = [];
    for (const l of readLines(join(dir, `bot_${a}`, 'token_usage.jsonl'))) {
      if (!l.trim()) continue;
      try { const u = JSON.parse(l); u.t = Date.parse(u.ts); out[a].push(u); } catch { /* skip */ }
    }
    out[a].sort((x, y) => x.t - y.t);
  }
  return out;
}

// One pass over agents.log collecting what both analyses need.
function scanLog(dir) {
  const L = {
    outcomes: {},      // agent -> [{t, kind: 'teammate'|'self'|'empty'|'discarded', target}]
    msgs: [],          // delivered agent-to-agent chat: {t, from, to, text}
    bounces: [],       // {t, from (busy receiver), to (original sender)}
    undelivered: [],   // {t, from, to}
    gives: [],         // {t, from, to, item}
    cmds: {},          // agent -> {name: count}
    replies: {},       // agent -> {n, multi}
    failedSearch: {},  // agent -> count
    inv: {},           // agent -> [{t, now}]
    scores: [],        // {t, s}
  };
  const bump = (o, a, k, n = 1) => { (o[a] ||= {})[k] = ((o[a] || {})[k] || 0) + n; };
  for (const l of readLines(join(dir, 'agents.log'))) {
    const m = LINE.exec(l); if (!m) continue;
    const t = Date.parse(m[1]), who = m[2], msg = m[3];
    let x;
    if ((x = /^(\w+) full response to (\w+): ""(.*)$/.exec(msg))) {
      const text = x[3].replace(/""\s*$/, '');
      (L.outcomes[x[1]] ||= []).push({ t, kind: !text.trim() ? 'empty' : x[2] === 'system' ? 'self' : 'teammate', target: x[2] });
      if (text.trim()) {
        const r = (L.replies[x[1]] ||= { n: 0, multi: 0 }); r.n++;
        if ((text.match(/(?:^|[\s"'(])!(\w+)/g) || []).length >= 2) r.multi++;
      }
    } else if (/received new message while generating, discarding old response/.test(msg)) {
      (L.outcomes[who] ||= []).push({ t, kind: 'discarded' });
    } else if (who === 'main' && (x = /^(\w+) sending message to (\w+)( \(auto\))?: (.*)$/.exec(msg))) {
      if (x[3]) { if (/talking to someone else/.test(x[4])) L.bounces.push({ t, from: x[1], to: x[2] }); }
      // the outer copy of a reply whose command starts a conversation with the same agent: that agent also gets the
      // inner message as its own line, so count the message once (the inner one)
      else if (new RegExp(`!startConversation\\(\\s*"${x[2]}"`).test(x[4])) continue;
      else if (!/^\[(automatic|delivery notice)\]|^\[delivery notice\]/.test(x[4])) L.msgs.push({ t, from: x[1], to: x[2], text: x[4] });
    } else if ((x = /^(\w+) undelivered message to (\w+):/.exec(msg))) {
      L.undelivered.push({ t, from: x[1], to: x[2] });
    } else if ((x = /^parsed command: \{ commandName: '(!\w+)', args: \[ ?(.*?) ?\] \}$/.exec(msg))) {
      bump(L.cmds, who, x[1]);
      if (x[1] === '!givePlayer') { const g = /^'(\w+)', '(\w+)'/.exec(x[2]); if (g) L.gives.push({ t, from: who, to: g[1], item: g[2] }); }
    } else if (/^Could not find any /.test(msg)) {
      L.failedSearch[who] = (L.failedSearch[who] || 0) + 1;
    } else if (msg.startsWith('Inventory: ')) {
      try { (L.inv[who] ||= []).push({ t, now: JSON.parse(msg.slice(11)).now || {} }); } catch { /* skip */ }
    } else if ((x = /^Task score: ([\d.]+)%/.exec(msg))) {
      L.scores.push({ t, s: +x[1] });
    }
  }
  return L;
}

// ---------- where the tokens went ----------
function tokenBreakdown(usage, L) {
  const agg = Object.fromEntries(SLICES.map(s => [s.key, { calls: 0, input: 0, output: 0, cached: 0, cost: 0 }]));
  const perAgent = {};
  for (const [a, recs] of Object.entries(usage)) {
    const outs = (L.outcomes[a] || []).slice().sort((x, y) => x.t - y.t);
    let p = 0;
    perAgent[a] = Object.fromEntries(SLICES.map(s => [s.key, 0]));
    for (const u of recs) {
      let key;
      if (u.error) key = 'failed';
      else if (u.kind && u.kind !== 'conversation') key = SLICES.some(s => s.key === u.kind) ? u.kind : 'other';
      else {
        // the conversation call's outcome is the agent's next "full response" / "discarding" line, logged right after
        while (p < outs.length && outs[p].t < u.t - 250) p++;
        const o = outs[p];
        if (o && o.t <= u.t + 15000) {
          key = o.kind; p++;
          if (o.kind === 'discarded' && outs[p]?.kind === 'empty' && outs[p].t - o.t < 2000) p++; // its empty "full response"
        } else key = 'other';
      }
      const g = agg[key], tok = (u.input_tokens || 0) + (u.output_tokens || 0);
      g.calls++; g.input += u.input_tokens || 0; g.output += u.output_tokens || 0; g.cached += u.cache_read_input_tokens || 0;
      g.cost += callCost(u) || 0;
      perAgent[a][key] += tok;
    }
  }
  return { slices: SLICES.map(s => ({ ...s, ...agg[s.key] })), per_agent: perAgent };
}

// ---------- custom metrics ----------
const Q_INV = /\b(do you have|you got|got any|have any|anyone (have|got)|who (has|have|got)|what do you have|how many|you still have|do you still)\b/i;
const Q_REQ = /\b(give me|send me|pass me|toss me|hand me|can you (give|send|pass|toss|spare|hand|drop)|could you (give|send|pass|spare)|please (give|send|pass)|spare (me|some|any)|need .{0,30} from you)\b/i;
const PROMISE = /\b(here you go|here('s| is| are)|sending (you|it|them|now)|giving (you|it|them)|i'?ll (give|send|pass|toss|hand)|passing (you|it|them)|tossing|on (its|it's) way|handing)\b/i;
const stripCmds = s => s.replace(/!\w+\([^)]*\)/g, ' ').replace(/!\w+/g, ' ');
const words = s => (stripCmds(s).match(/[A-Za-z0-9']+/g) || []).length;
const pct = (a, b) => b ? Math.round(1000 * a / b) / 10 : null;
const r1 = v => v == null || !isFinite(v) ? null : Math.round(v * 10) / 10;

function customMetrics(run, usage, L, tb) {
  const agents = run.agents, dur = run.duration_s || 1, isBuild = run.task_type === 'construction';
  const start = run.config?.started ? Date.parse(run.config.started) : run.t0;
  const items = new Set();
  for (const a of agents) for (const s of L.inv[a] || []) for (const k of Object.keys(s.now)) items.add(k);
  const itemRe = [...items].map(it => [it, new RegExp('\\b' + it.replace(/_/g, '[_ ]') + 's?\\b', 'i')]);
  const itemsIn = text => new Set(itemRe.filter(([, re]) => re.test(text)).map(([it]) => it));
  const heldAt = (a, t) => { let v = null; for (const s of L.inv[a] || []) { if (s.t <= t) v = s.now; else break; } return v || {}; };

  // per sender
  const S = Object.fromEntries(agents.map(a => [a, { msgs: 0, words: 0, q: 0, invq: 0, answered: 0, asks: 0, asksBounced: 0, resent: 0,
    req: 0, reqHeld: 0, reqHeldOk: 0, prom: 0, promOk: 0, invQItem: 0, reask: 0 }]));
  const msgs = L.msgs;
  const bounced = new Set();
  for (const b of L.bounces) {
    for (let i = msgs.length - 1; i >= 0; i--) { const m = msgs[i]; if (m.t <= b.t && m.from === b.to && m.to === b.from && b.t - m.t < 3000) { bounced.add(i); break; } }
  }
  msgs.forEach((m, i) => {
    const c = S[m.from]; if (!c) return;
    c.msgs++; c.words += words(m.text);
    const isQ = m.text.includes('?'); c.q += isQ;
    const inv = Q_INV.test(m.text); c.invq += inv;
    if (msgs.slice(i + 1).some(n => n.from === m.to && n.to === m.from && n.t - m.t <= 60000 && n.t > m.t)) c.answered++;
    if (isQ || Q_REQ.test(m.text) || inv) {
      c.asks++;
      if (bounced.has(i)) { c.asksBounced++; if (msgs.slice(i + 1).some(n => n.from === m.from && n.to === m.to && n.t - m.t <= 120000)) c.resent++; }
    }
    if (Q_REQ.test(m.text)) {
      const its = itemsIn(m.text);
      if (its.size) {
        c.req++;
        const held = heldAt(m.to, m.t);
        if ([...its].some(it => (held[it] || 0) > 0)) {
          c.reqHeld++;
          if (L.gives.some(g => g.from === m.to && g.to === m.from && its.has(g.item) && g.t >= m.t && g.t - m.t <= 180000)) c.reqHeldOk++;
        }
      }
    }
    if (PROMISE.test(m.text) && !m.text.trim().endsWith('?') && itemsIn(m.text).size) {
      c.prom++;
      if (L.gives.some(g => g.from === m.from && g.to === m.to && Math.abs(g.t - m.t) <= 60000)) c.promOk++;
    }
    if (inv) {
      const its = itemsIn(m.text);
      if (its.size) {
        c.invQItem++;
        const later = msgs.slice(i + 1).find(n => n.from === m.from && n.to === m.to && n.t - m.t <= 300000 && Q_INV.test(n.text) && [...itemsIn(n.text)].some(x => its.has(x)));
        if (later && msgs.some(n => n.from === m.to && n.to === m.from && n.t > m.t && n.t < later.t)) c.reask++;
      }
    }
  });

  const cmdsOf = a => Object.values(L.cmds[a] || {}).reduce((s, n) => s + n, 0);
  const calls = a => (usage[a] || []).filter(u => !u.error);
  const sumU = (a, k) => calls(a).reduce((s, u) => s + (u[k] || 0), 0);
  const waitS = a => calls(a).reduce((s, u) => s + (u.latency_ms || 0), 0) / 1000;
  const P = run.per_agent || {};
  const firstAt = th => { const s = L.scores.find(x => x.s >= th); return s && start ? (s.t - start) / 60000 : null; };
  const best = L.scores.length ? Math.max(...L.scores.map(s => s.s)) : null;
  const bestAt = best != null ? firstAt(best) : null;
  const toks = (a) => sumU(a, 'input_tokens') + sumU(a, 'output_tokens');

  // metric definitions: run value from the summed counters, per-agent value from that agent's counters
  const sumS = k => agents.reduce((s, a) => s + S[a][k], 0);
  const sumA = f => agents.reduce((s, a) => s + (f(a) || 0), 0);
  const M = [];
  const add = (group, id, label, desc, unit, runV, agentF) => M.push({ group, id, label, desc, unit, value: runV, per_agent: agentF ? Object.fromEntries(agents.map(a => [a, agentF(a)])) : null });

  const G1 = 'Communication';
  add(G1, 'words_per_msg', 'Average words per message', 'Words in each agent-to-agent message, commands like !givePlayer(...) left out.', 'words', r1(sumS('words') / sumS('msgs')), a => r1(S[a].words / S[a].msgs));
  add(G1, 'msgs_per_agent_h', 'Messages per agent-hour', 'Agent-to-agent messages sent, per agent per hour of run time.', '', r1(sumS('msgs') / (agents.length * dur / 3600)), a => r1(S[a].msgs / (dur / 3600)));
  add(G1, 'question_share', 'Share of messages that are questions', 'Messages containing a "?".', '%', pct(sumS('q'), sumS('msgs')), a => pct(S[a].q, S[a].msgs));
  add(G1, 'inventory_q_share', 'Share of messages asking who has what', '"Do you have / got any / how many / who has" questions.', '%', pct(sumS('invq'), sumS('msgs')), a => pct(S[a].invq, S[a].msgs));
  add(G1, 'answered_60s', 'Messages answered within 60 s', 'The receiver sent a message back to the sender within 60 s.', '%', pct(sumS('answered'), sumS('msgs')), a => pct(S[a].answered, S[a].msgs));
  add(G1, 'asks_turned_away', 'Questions and requests turned away', 'Questions or item requests answered automatically with "I\'m talking to someone else, try again later" (the receiver was in another conversation).', '%', pct(sumS('asksBounced'), sumS('asks')), a => pct(S[a].asksBounced, S[a].asks));
  add(G1, 'turned_away_resent', 'Turned-away asks re-sent within 2 min', 'Of the turned-away questions and requests, how many the sender sent to the same agent again within 2 minutes.', '%', pct(sumS('resent'), sumS('asksBounced')), a => pct(S[a].resent, S[a].asksBounced));
  add(G1, 'undelivered', 'Undelivered messages', 'Messages the harness could not deliver (the sender was told).', '', L.undelivered.length, a => L.undelivered.filter(u => u.from === a).length);
  add(G1, 'requests_fulfilled', 'Item requests fulfilled (receiver had the item)', 'Requests for an item the receiver held at the time, followed by a !givePlayer of that item to the requester within 3 min. Per agent: requests that agent made.', '%', pct(sumS('reqHeldOk'), sumS('reqHeld')), a => pct(S[a].reqHeldOk, S[a].reqHeld));
  add(G1, 'promises_kept', 'Promises to give that were kept', '"Here you go / I\'ll send…" naming an item, followed by a !givePlayer to that agent within 60 s.', '%', pct(sumS('promOk'), sumS('prom')), a => pct(S[a].promOk, S[a].prom));
  add(G1, 'reasked', 'Item questions asked again after an answer', 'A "do you have X" question asked again to the same agent within 5 min, after that agent had replied in between.', '%', pct(sumS('reask'), sumS('invQItem')), a => pct(S[a].reask, S[a].invQItem));
  add(G1, 'multi_command_replies', 'Replies with several commands', 'Replies containing two or more commands; only the first one runs.', '%', pct(sumA(a => L.replies[a]?.multi), sumA(a => L.replies[a]?.n)), a => pct(L.replies[a]?.multi || 0, L.replies[a]?.n || 0));

  const G2 = 'Time and effort';
  add(G2, 'cmds_per_agent_h', 'Commands per agent-hour', 'Commands the harness ran, per agent per hour.', '', r1(sumA(cmdsOf) / (agents.length * dur / 3600)), a => r1(cmdsOf(a) / (dur / 3600)));
  add(G2, 'calls_per_agent_h', 'Model calls per agent-hour', 'Successful model calls of any kind, per agent per hour.', '', r1(sumA(a => calls(a).length) / (agents.length * dur / 3600)), a => r1(calls(a).length / (dur / 3600)));
  add(G2, 'sec_per_call', 'Seconds per model call', 'Average model latency.', 's', r1(sumA(waitS) / Math.max(1, sumA(a => calls(a).length))), a => r1(waitS(a) / Math.max(1, calls(a).length)));
  add(G2, 'model_wait_share', 'Share of time waiting for the model', 'Sum of model call latencies divided by the run time (per agent; calls of one agent can overlap, so this can exceed 100% at times).', '%', pct(sumA(waitS), agents.length * dur), a => pct(waitS(a), dur));
  add(G2, 'stay', '!stay waits', 'How often agents parked themselves with !stay.', '', sumA(a => L.cmds[a]?.['!stay'] || 0), a => L.cmds[a]?.['!stay'] || 0);
  add(G2, 'failed_searches', 'Failed searches', '"Could not find any …" results of !searchForBlock / !searchForEntity, counted over the whole run.', '', sumA(a => L.failedSearch[a]), a => L.failedSearch[a] || 0);
  if (isBuild) {
    add(G2, 'min_to_50', 'Minutes to 50% of the build', 'From the run start to the first score of 50% or more.', 'min', r1(firstAt(50)), null);
    add(G2, 'min_to_90', 'Minutes to 90% of the build', 'From the run start to the first score of 90% or more.', 'min', r1(firstAt(90)), null);
    add(G2, 'min_to_best', 'Minutes to the best score', `From the run start to the first time the run reached its best score (${best == null ? '–' : r1(best) + '%'}).`, 'min', r1(bestAt), null);
  } else {
    add(G2, 'min_to_success', 'Minutes to success', 'Run time when the task succeeded (empty if it did not).', 'min', run.success ? r1(dur / 60) : null, null);
  }

  const G3 = 'Tokens and cost';
  const teammateTok = tb.slices.find(s => s.key === 'teammate'), allTok = tb.slices.reduce((s, x) => s + x.input + x.output, 0);
  add(G3, 'input_per_call', 'Input tokens per call', 'Average prompt size (system prompt, history, memory, docs).', 'tokens', Math.round(sumA(a => sumU(a, 'input_tokens')) / Math.max(1, sumA(a => calls(a).length))), a => Math.round(sumU(a, 'input_tokens') / Math.max(1, calls(a).length)));
  add(G3, 'output_per_call', 'Output tokens per call', 'Average reply length in tokens (reasoning included where reported).', 'tokens', Math.round(sumA(a => sumU(a, 'output_tokens')) / Math.max(1, sumA(a => calls(a).length))), a => Math.round(sumU(a, 'output_tokens') / Math.max(1, calls(a).length)));
  add(G3, 'cached_share', 'Cached share of input', 'Input tokens served from the provider\'s prompt cache (cheaper).', '%', pct(sumA(a => sumU(a, 'cache_read_input_tokens')), sumA(a => sumU(a, 'input_tokens'))), a => pct(sumU(a, 'cache_read_input_tokens'), sumU(a, 'input_tokens')));
  add(G3, 'teammate_token_share', 'Share of tokens spent replying to teammates', 'The "Replies to teammates" slice of the token pie.', '%', pct(teammateTok.input + teammateTok.output, allTok), a => { const pa = tb.per_agent[a] || {}; const tot = Object.values(pa).reduce((s, n) => s + n, 0); return pct(pa.teammate || 0, tot); });
  add(G3, 'cost_per_agent_h', 'Cost per agent-hour', 'Model cost per agent per hour.', '$', run.totals?.cost != null ? Math.round(1000 * run.totals.cost / (agents.length * dur / 3600)) / 1000 : null, a => P[a]?.cost != null ? Math.round(1000 * P[a].cost / (dur / 3600)) / 1000 : null);
  if (isBuild) {
    const ok = run.totals?.placed_ok || 0;
    add(G3, 'cost_per_100_blocks', 'Cost per 100 correct blocks placed', 'Run cost divided by correct placements, x100.', '$', ok && run.totals?.cost != null ? Math.round(10000 * run.totals.cost / ok) / 100 : null, a => (P[a]?.placed_ok && P[a]?.cost != null) ? Math.round(10000 * P[a].cost / P[a].placed_ok) / 100 : null);

    const G4 = 'Building';
    const wrongShare = a => pct(P[a]?.placed_wrong || 0, (P[a]?.placed_ok || 0) + (P[a]?.placed_wrong || 0));
    add(G4, 'misplaced_share', 'Blocks placed wrong', 'Wrong block or wrong position, of all blueprint placements.', '%', pct(run.totals?.placed_wrong || 0, (run.totals?.placed_ok || 0) + (run.totals?.placed_wrong || 0)), wrongShare);
    add(G4, 'removed_per_placed', 'Correct blocks removed per correct block placed', 'How much correct work was undone (self-demolition).', '', Math.round(100 * (run.totals?.removed_correct || 0) / Math.max(1, ok)) / 100, a => Math.round(100 * (P[a]?.removed_correct || 0) / Math.max(1, P[a]?.placed_ok || 0)) / 100);
    const newActions = a => L.cmds[a]?.['!newAction'] || 0;
    add(G4, 'placed_per_code', 'Correct placements per !newAction', 'Correct blueprint placements divided by the number of !newAction commands (code the model wrote). High = the agent builds in batches through code; low = block by block.', '', r1(ok / Math.max(1, sumA(newActions))), a => r1((P[a]?.placed_ok || 0) / Math.max(1, newActions(a))));
    add(G4, 'placehere_share', 'Placements by hand (!placeHere)', '!placeHere commands as a share of !placeHere plus !newAction commands.', '%', pct(sumA(a => L.cmds[a]?.['!placeHere'] || 0), sumA(a => (L.cmds[a]?.['!placeHere'] || 0) + newActions(a))), a => pct(L.cmds[a]?.['!placeHere'] || 0, (L.cmds[a]?.['!placeHere'] || 0) + newActions(a)));
  }
  return M;
}

export function runAnalytics(run) {
  if (!run?.dir || !run.agents?.length) return null;
  const usage = readUsage(run.dir, run.agents);
  const L = scanLog(run.dir);
  const tb = tokenBreakdown(usage, L);
  return { token_breakdown: tb, metrics: customMetrics(run, usage, L, tb) };
}
