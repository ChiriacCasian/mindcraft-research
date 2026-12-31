// Parses a persisted mindcraft run folder into a config, per-agent metrics and a timeline of events.
// Works on new runs (timestamped "[ISO] [agent] ..." log lines, run_config.json) and, partially,
// on legacy runs (no log timestamps: timeline comes from token_usage.jsonl and server.log only).
import { readFileSync, existsSync, readdirSync, statSync } from 'fs';
import { join, basename } from 'path';

// $ per 1M tokens [input, output]; cached input billed at 10% of input.
const PRICES = [
  [/haiku-5-5/, 0.10, 0.50], [/haiku-4-5/, 1.00, 5.00], [/sonnet-5-5|sonnet-5\b/, 2, 10],
  [/opus-5-5/, 4, 20], [/opus-5\b|opus-4/, 5, 25], [/fable-5-2/, 8, 40], [/fable/, 10, 50],
  [/gpt-6-luna/, 0.10, 0.50], [/gpt-6\.?[12]?-sol|gpt-6-sol/, 2, 10], [/astra/, 10, 50],
  [/gpt-5\.4-mini/, 0.75, 4.5], [/gpt-5\.4-nano/, 0.20, 1.25], [/gpt-5\.6-terra/, 2, 12],
  [/DeepSeek-V4-Flash/i, 0.19, 0.51], [/DeepSeek-V4-Pro/i, 1.74, 3.48], [/DeepSeek-V3\.2/i, 0.58, 1.68],
  [/grok-4-1-fast/, 0.20, 0.50], [/grok-4\.7|grok-4\.6/, 2, 6],
];
export function priceFor(model) {
  const p = PRICES.find(([re]) => re.test(model || ''));
  return p ? { input: p[1], output: p[2] } : null;
}
export function callCost(u) {
  const p = priceFor(u.model);
  if (!p) return null;
  const cached = u.cache_read_input_tokens || 0;
  // Anthropic reports input_tokens excluding cache reads; OpenAI-style prompt_tokens include them.
  const uncached = u.provider === 'foundry' && u.family === 'openai' ? Math.max(0, (u.input_tokens || 0) - cached) : (u.input_tokens || 0);
  return (uncached * p.input + cached * p.input * 0.1 + (u.output_tokens || 0) * p.output) / 1e6;
}

const readJSON = (f, d = null) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return d; } };
const readLines = f => existsSync(f) ? readFileSync(f, 'utf8').split('\n') : [];
const modelName = m => typeof m === 'string' ? m : (m?.model || m?.api || '?');

// ---------- discovery ----------
export function findRuns(root) {
  const runs = [];
  const walk = (dir, depth) => {
    let entries; try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
    if (entries.some(e => e.name === 'agents.log')) { runs.push(dir); return; }
    if (depth <= 0) return;
    for (const e of entries) if (e.isDirectory() && e.name !== 'profiles' && !e.name.startsWith('bot_')) walk(join(dir, e.name), depth - 1);
  };
  walk(root, 3);
  return runs;
}

const cache = new Map();
export function loadRun(dir, root) {
  const files = [join(dir, 'agents.log'), join(dir, 'run_config.json'), join(dir, 'server.log')];
  const stamp = files.map(f => { try { return statSync(f).mtimeMs; } catch { return 0; } }).join('|');
  const hit = cache.get(dir);
  if (hit && hit.stamp === stamp) return hit.run;
  const run = parseRun(dir, root);
  cache.set(dir, { stamp, run });
  return run;
}

// ---------- parsing ----------
const LINE = /^\[(\d{4}-\d\d-\d\dT[\d:.]+Z)\] \[([^\]]+)\] ?(.*)$/;
const FAIL_RE = /error|failed|fail\b|cannot|can't|could not|couldn't|not found|unable|invalid|don't have|do not have|not enough|interrupted|no .{0,30} (nearby|found)|too far|not allowed|disabled/i;
const START_RE = /^(\w+ full response to |parsed command|Agent executed|received message from|Saved memory|executing code|Task score|Task finished|Task ended|Awaiting |Received\.|selected examples|Memory updated|Storing memories|stopping|Logged in|Error|Discarded|\w+ received \w+\.|Successfully crafted|\w+ sending message to |Block event: |Inventory: |Initial inventory|Selected skill docs|Action ended: |Position: |Container: |World setup: |Agent process exiting|Raw coding response|\w+ queued message from|\w+ busy: |Command !\w+ threw: )/;
// A message the harness sent on an agent's behalf, not written by its model: logged with "(auto)" since 2026-12-01;
// in older logs recognisable by its text (the automatic "busy" reply).
const AUTO_MSG_RE = /^I'm talking to someone else, try again later\. !endConversation\("\w+"\)$/;

function parseRun(dir, root) {
  const id = dir.slice(root.length + 1);
  const cfg = readJSON(join(dir, 'run_config.json'), {});
  const botDirs = readdirSync(dir).filter(n => n.startsWith('bot_')).sort();
  const agents = (cfg.agents?.map(a => a.name)) || botDirs.map(n => n.slice(4));
  const agentModel = {};
  for (const a of cfg.agents || []) agentModel[a.name] = modelName(a.model);
  for (const b of botDirs) {
    const name = b.slice(4);
    if (!agentModel[name]) agentModel[name] = modelName(readJSON(join(dir, b, 'last_profile.json'), {})?.model);
  }

  const events = [];
  const push = e => { if (Number.isFinite(e.t)) events.push(e); };
  const slotBots = cfg.slot ? join(root, '..', 'slots', `slot${cfg.slot}`, 'bots') : join(root, '..', '..', 'bots');
  // A run in progress keeps its bot files in the slot's bots/ folder until it ends. Only look there while the run is
  // recent: an older run that never ended (crash) would otherwise pick up the files of later runs on the same slot.
  const recent = (() => { try { return Date.now() - statSync(join(dir, 'agents.log')).mtimeMs < 30 * 60000; } catch { return false; } })();
  const botPath = name => existsSync(join(dir, `bot_${name}`)) ? join(dir, `bot_${name}`) : (!cfg.ended && cfg.run_id && recent ? join(slotBots, name) : join(dir, `bot_${name}`));

  // token usage -> llm calls
  const usage = {};
  for (const name of agents) {
    usage[name] = [];
    for (const l of readLines(join(botPath(name), 'token_usage.jsonl'))) {
      if (!l.trim()) continue;
      let u; try { u = JSON.parse(l); } catch { continue; }
      u.cost = callCost(u);
      usage[name].push(u);
      push({ t: Date.parse(u.ts), agent: name, type: u.error ? 'error' : 'llm',
        text: u.error ? `LLM error: ${u.error}` : `${u.model}: ${u.input_tokens} in / ${u.output_tokens} out${u.latency_ms ? ` · ${(u.latency_ms / 1000).toFixed(1)}s` : ''}`,
        detail: u });
    }
  }

  // agents.log (timestamped lines; continuation lines are appended to the open multi-line event)
  const lines = readLines(join(dir, 'agents.log'));
  const timestamped = lines.some(l => LINE.test(l));
  // An event accepts continuation lines: the other lines of the same console call, which share its timestamp (log_prefix.js
  // stamps every line of one call alike). Lines that begin an event of their own (START_RE) are not continuations.
  let open = null;
  const scoreByAgent = {};
  let lastScore = null, finalMsg = null, finalScore = null;
  let crashed = false, legacyScore = null;
  const endScores = []; // "Task ended with score" lines in agents.log (since 2026-12-01)
  const lastBreak = new Map(); // block position -> last break { t, agent } (several agents digging one block)
  for (const raw of lines) {
    const m = LINE.exec(raw);
    if (!m) {
      let lm;
      if (/^Node\.js v\d/.test(raw)) crashed = true;
      if ((lm = /Task score: ([\d.]+)%/.exec(raw))) legacyScore = +lm[1];
      if ((lm = /Task finished: (.*)$/.exec(raw))) finalMsg = lm[1];
      continue;
    }
    const t = Date.parse(m[1]); const who = m[2]; const msg = m[3];
    if (open && open.agent === who && open.t === t && !START_RE.test(msg)) {
      if (open.lines < 40) { open.ev.text += '\n' + msg; open.lines++; }
      if (open.closeOn && msg.endsWith(open.closeOn)) { open.ev.text = open.ev.text.slice(0, -open.closeOn.length); open = null; }
      continue;
    }
    if (open?.ev.type === 'cmd') finishCmd(open.ev);
    open = null;
    let mm;
    if ((mm = /^(\w+) full response to (\w+): ""(.*)$/.exec(msg))) {
      let text = mm[3]; const closed = text.endsWith('""');
      if (closed) text = text.slice(0, -2);
      if (!text.trim() && closed) continue;
      const ev = { t, agent: mm[1], type: 'say', target: mm[2], text };
      push(ev);
      if (!closed) open = { agent: who, t, ev, lines: 0, closeOn: '""' };
    } else if ((mm = /^(\w+) sending message to (\w+)( \(auto\))?: (.*)$/.exec(msg))) {
      if (mm[4] === '[delivery notice]') continue; // a delivery-failure notice between agents, not a chat message
      const auto = !!mm[3] || AUTO_MSG_RE.test(mm[4]);
      push({ t, agent: mm[1], type: 'msg', target: mm[2], text: auto ? `[automatic] ${mm[4]}` : mm[4], ...(auto ? { auto: true } : {}) });
    } else if ((mm = /^(\w+) undelivered message to (\w+): (.*)$/.exec(msg))) {
      push({ t, agent: mm[1], type: 'lost', target: mm[2], text: mm[3] });
    } else if ((mm = /^Agent executed: (!\w+) and got: ?(.*)$/.exec(msg))) {
      const ev = { t, agent: who, type: 'cmd', cmd: mm[1], text: mm[2] };
      push(ev); open = { agent: who, t, ev, lines: 0 };
    } else if (/^executing code/.test(msg)) {
      push({ t, agent: who, type: 'code', text: 'executing code' });
    } else if ((mm = /^Task score: ([\d.]+)%/.exec(msg))) {
      const s = +mm[1]; scoreByAgent[who] = s;
      const best = Math.max(...Object.values(scoreByAgent));
      if (best !== lastScore) { push({ t, agent: '_task', type: 'score', value: best, text: `score ${best.toFixed(1)}%` }); lastScore = best; }
    } else if ((mm = /^Block event: (\{.*\})$/.exec(msg))) {
      // research_log.js: a block this agent placed or broke inside the blueprint
      let b; try { b = JSON.parse(mm[1]); } catch { b = null; }
      // A "place" that left air did not place anything (bot.placeBlock returned but the position is empty): not a
      // misplacement. A break of the same position by another agent within 2 s is one block dug by several agents at
      // once (each bot.dig resolves and logs it): credited once, to the first.
      if (b && b.op === 'place' && b.block === 'air') b = null;
      if (b && b.op !== 'place') {
        const key = `${b.x},${b.y},${b.z}`, prev = lastBreak.get(key);
        if (prev && prev.agent !== who && t - prev.t < 2000) b = null;
        else lastBreak.set(key, { t, agent: who });
      }
      if (b) {
        const where = `${b.block} at ${b.x},${b.y},${b.z} (level ${b.level}${b.expected !== b.block ? `, blueprint: ${b.expected}` : ''})`;
        const kind = b.op === 'place' ? (b.correct ? 'placed_ok' : 'placed_wrong') : (b.was_correct ? 'removed_correct' : 'removed_wrong');
        push({ t, agent: who, type: 'block', kind, level: b.level, block: b.block,
          text: kind === 'placed_ok' ? `placed ${where}` : kind === 'placed_wrong' ? `placed WRONG ${where}` : kind === 'removed_correct' ? `REMOVED correct ${where}` : `removed wrong ${where}` });
      }
    } else if ((mm = /^Inventory: (\{.*\})$/.exec(msg))) {
      let v; try { v = JSON.parse(mm[1]); } catch { v = null; }
      if (v) push({ t, agent: who, type: 'inventory', change: v.change || null, now: v.now || {},
        text: v.change ? Object.entries(v.change).map(([k, d]) => `${d > 0 ? '+' : ''}${d} ${k}`).join(', ') : 'inventory: ' + Object.entries(v.now || {}).map(([k, n]) => `${n} ${k}`).join(', ') });
    } else if ((mm = /^Task ended with score : ([\d.]+)( \(partial view)?/.exec(msg))) {
      if (!mm[2]) endScores.push(+mm[1]); // an agent that could not see the whole build is skipped
    } else if ((mm = /^Agent process exiting \(code (\d+)\): (.*)$/.exec(msg))) {
      if (mm[1] === '1') push({ t, agent: who, type: 'restart', text: mm[2] }); // 2-4: task end
    } else if ((mm = /^World setup: (.*)$/.exec(msg))) {
      push({ t, agent: '_task', type: 'setup', text: mm[1] });
    } else if ((mm = /^Task finished: (.*)$/.exec(msg))) {
      finalMsg = mm[1]; push({ t, agent: '_task', type: 'finish', text: mm[1] });
    } else if ((mm = /^(\w+) received (\w+)\.$/.exec(msg))) {
      push({ t, agent: who, type: 'give', target: mm[1], text: `${who} → ${mm[1]}: ${mm[2]}` });
    } else if ((mm = /^Discarded (\d+) (\w+)\.$/.exec(msg))) {
      push({ t, agent: who, type: 'drop', text: `dropped ${mm[1]} ${mm[2]}` });
    } else if ((mm = /^Successfully crafted (\w+)/.exec(msg))) {
      push({ t, agent: who, type: 'craft', text: msg });
    } else if (/error/i.test(msg) && !/embedding/i.test(msg) && who !== 'main') {
      push({ t, agent: who, type: 'error', text: msg });
    }
  }
  if (open?.ev.type === 'cmd') finishCmd(open.ev);

  // The final score: the best "Task ended with score" any agent reported (each computes it from its own view; one far
  // from the build reads unloaded blocks as air). Logged to agents.log since 2026-12-01; before that only written to the
  // bot's memory.json (and to histories/*.json if it was rotated out of memory), where this used to look in histories only.
  // If every agent that logged one had a partial view, the last full-view "Task score" (lastScore) is used instead.
  if (endScores.length) finalScore = Math.max(...endScores);
  else if (lastScore === null) for (const b of botDirs) {
    const files = [join(dir, b, 'memory.json')];
    const hd = join(dir, b, 'histories');
    if (existsSync(hd)) for (const f of readdirSync(hd)) files.push(join(hd, f));
    for (const f of files) {
      const h = readJSON(f, []);
      for (const turn of Array.isArray(h) ? h : Array.isArray(h?.turns) ? h.turns : []) {
        const mm = /Task ended with score : ([\d.]+)/.exec(turn?.content || '');
        if (mm) finalScore = Math.max(finalScore ?? 0, +mm[1]);
      }
    }
  }
  if (finalScore === null && lastScore !== null) finalScore = lastScore;
  if (finalScore === null && legacyScore !== null) finalScore = legacyScore;
  const isCraft = cfg.task_def ? cfg.task_def.type !== 'construction' : false;
  if (finalScore === null && isCraft && finalMsg) finalScore = /success/i.test(finalMsg) ? 1 : 0;
  if (!finalMsg && crashed) { finalMsg = 'crashed'; if (isCraft && finalScore === null) finalScore = 0; }

  // server.log: in-game chat and /give (local HH:MM:SS; date taken from the run's first event)
  const firstT = events.length ? Math.min(...events.map(e => e.t)) : (cfg.started ? Date.parse(cfg.started) : null);
  if (firstT) {
    const d0 = new Date(firstT);
    const ymd = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
    for (const l of readLines(join(dir, 'server.log'))) {
      const mm = /^\[(\d\d:\d\d:\d\d)\] \[Server thread\/INFO\]: (.*)$/.exec(l);
      if (!mm) continue;
      const t = new Date(`${ymd}T${mm[1]}`).getTime();
      let c;
      if ((c = /^(?:\[Not Secure\] )?<(\w+)> (.*)$/.exec(mm[2]))) {
        if (!timestamped) push({ t, agent: c[1], type: 'say', text: c[2], source: 'server' });
      } else if ((c = /^\[(\w+): Gave (\d+) \[(.+?)\] to (\w+)\]$/.exec(mm[2]))) {
        push({ t, agent: '_server', type: 'setup', text: `/give ${c[4]} ${c[2]} ${c[3]}` });
      }
    }
  }

  events.sort((a, b) => a.t - b.t);
  const t0 = events.length ? events[0].t : null;
  const t1 = events.length ? events[events.length - 1].t : null;

  // ---------- metrics ----------
  const per = {};
  for (const name of agents) {
    const u = usage[name] || [];
    const lat = u.filter(x => x.latency_ms).map(x => x.latency_ms);
    per[name] = {
      model: agentModel[name] || '?',
      llm_calls: u.filter(x => !x.error).length, llm_errors: u.filter(x => x.error).length,
      ratelimit_wait_s: Math.round(u.reduce((n, x) => n + (x.ratelimit_wait_ms || 0), 0) / 1000), // time this agent's model calls spent waiting out 429s
      input_tokens: sum(u, 'input_tokens'), output_tokens: sum(u, 'output_tokens'),
      cached_tokens: sum(u, 'cache_read_input_tokens'), reasoning_tokens: sum(u, 'reasoning_tokens'),
      cost: u.some(x => x.cost !== null && x.cost !== undefined) ? u.reduce((s, x) => s + (x.cost || 0), 0) : null,
      avg_latency_s: lat.length ? lat.reduce((a, b) => a + b, 0) / lat.length / 1000 : null,
      max_context: u.length ? Math.max(...u.map(x => x.input_tokens || 0)) : 0,
      says: 0, msgs_sent: 0, msgs_auto: 0, msgs_received: 0, msgs_lost: 0, restarts: 0, cmds: 0, cmd_fails: 0, code_runs: 0, gives: 0, crafts: 0, errors: 0, cmd_counts: {},
      placed_ok: 0, placed_wrong: 0, removed_correct: 0, removed_wrong: 0, block_log: false, inventory: null,
    };
  }
  const pair = {};
  for (const e of events) {
    const p = per[e.agent];
    if (e.type === 'msg' && e.auto) { if (p) p.msgs_auto++; continue; } // sent by the harness, not the model
    if (e.type === 'msg') {
      if (p) p.msgs_sent++;
      if (per[e.target]) per[e.target].msgs_received++;
      const k = `${e.agent}→${e.target}`; pair[k] = (pair[k] || 0) + 1;
    }
    if (!p) continue;
    if (e.type === 'say') p.says++;
    if (e.type === 'cmd') { p.cmds++; p.cmd_counts[e.cmd] = (p.cmd_counts[e.cmd] || 0) + 1; if (e.ok === false) p.cmd_fails++; }
    if (e.type === 'code') p.code_runs++;
    if (e.type === 'give') p.gives++;
    if (e.type === 'craft') p.crafts++;
    if (e.type === 'error') p.errors++;
    if (e.type === 'lost') p.msgs_lost++;
    if (e.type === 'restart') p.restarts++;
    if (e.type === 'block') { p[e.kind]++; p.block_log = true; }
    if (e.type === 'inventory') p.inventory = e.now;
  }
  const totals = {};
  for (const k of ['llm_calls', 'llm_errors', 'ratelimit_wait_s', 'input_tokens', 'output_tokens', 'cached_tokens', 'reasoning_tokens', 'says', 'msgs_sent', 'msgs_auto', 'msgs_lost', 'restarts', 'cmds', 'cmd_fails', 'code_runs', 'gives', 'crafts', 'errors', 'placed_ok', 'placed_wrong', 'removed_correct', 'removed_wrong'])
    totals[k] = Object.values(per).reduce((s, p) => s + (p[k] || 0), 0);
  const costs = Object.values(per).map(p => p.cost).filter(c => c !== null);
  totals.cost = costs.length ? costs.reduce((a, b) => a + b, 0) : null;

  const running = !cfg.ended && !finalMsg && !crashed && t1 && (Date.now() - t1 < 120000);
  const legacyTask = basename(dir);
  const taskType = cfg.task_def?.type || (/church|pyramid|flower|construction/.test(legacyTask) ? 'construction' : null);
  const score = cfg.score ?? finalScore;
  const outcome = (cfg.outcome && cfg.outcome !== 'unknown' ? cfg.outcome : null) || finalMsg || (running ? 'running' : 'unknown');
  const success = (/success/i.test(outcome) && !/unsuccess/i.test(outcome)) ||
    (score != null && (taskType === 'construction' ? score >= 100 : score >= 1));
  // Seconds from the start until the run first reached its best score: when the max blueprint % was
  // first hit (construction), or when the task finished successfully (crafting).
  const scoreEvs = events.filter(e => e.type === 'score');
  const finishEv = events.find(e => e.type === 'finish');
  let peak_s = null;
  if (scoreEvs.length && t0) {
    const max = Math.max(...scoreEvs.map(e => e.value));
    peak_s = Math.round((scoreEvs.find(e => e.value === max).t - t0) / 1000);
  } else if (success) peak_s = finishEv && t0 ? Math.round((finishEv.t - t0) / 1000) : (cfg.duration_s ?? null);
  return {
    id, dir,
    config: cfg,
    task: cfg.task || legacyTask,
    task_type: taskType,
    models: agents.map(a => agentModel[a] || '?'),
    agents, batch: cfg.batch || (id.includes('/') && !/^(runs|batches)\//.test(id) ? id.split('/')[0] : ''), // launch label (BATCH), not the batch folder
    started: cfg.started || (t0 ? new Date(t0).toISOString() : null),
    duration_s: cfg.duration_s ?? (t0 && t1 ? Math.round((t1 - t0) / 1000) : null),
    outcome, status: running ? 'running' : 'done',
    score, success, peak_s,
    timestamped,
    per_agent: per, totals, pair,
    t0, t1, events,
  };
}

function finishCmd(ev) {
  ev.text = ev.text.replace(/^Action output:\n?/, '').trim();
  ev.ok = !FAIL_RE.test(ev.text);
}
const sum = (arr, k) => arr.reduce((s, x) => s + (x[k] || 0), 0);

export function summary(run) {
  const { events, dir, ...rest } = run;
  return rest;
}
