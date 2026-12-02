// AI judges: LLM evaluators that read evidence extracted from a finished run and return a structured verdict.
//
// Config:  research/dashboard/judges.json (edited from the dashboard's Judges page)
// Results: <run>/judges/<judge id>.json, the exact context sent in <judge id>.context.md,
//          token usage in token_usage.jsonl, a <judge id>.pending marker while a judge runs.
//
// CLI (also used by run_task.sh at the end of every run, and by the dashboard buttons):
//   node research/dashboard/judges.mjs run <run dir or id> [<run> ...] [--judge id,id] [--auto]
//   --auto: only judges that are enabled and whose filters match the run (and only if auto_run is on).
//   Without --auto the listed judges (default: all enabled ones) run regardless of their filters.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync, renameSync, statSync } from 'fs';
import { join, resolve, dirname, basename } from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';
import { createHash } from 'crypto';
import { loadRun, priceFor } from './parse.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../..');
const RESULTS = join(REPO, 'research/results');
const CONFIG = join(HERE, 'judges.json');
// Same key file run_task.sh sources; only read when the keys are not already in the environment.
const ENV_FILE = '/Users/user/IdeaProjects/TeamBench/.env';

const readJSON = (f, d = null) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return d; } };
const writeAtomic = (f, s) => { writeFileSync(f + '.tmp', s); renameSync(f + '.tmp', f); };
const AGENT_NAMES = ['andy', 'jill', 'bob', 'alex', 'kate', 'sam'];

// ---------------------------------------------------------------- context sources
// perAgent sources can be limited to some agents. max: default character budget for the section.
export const SOURCES = [
  { id: 'task', label: 'Task definition', perAgent: false, max: 6000,
    desc: 'Goal, target, starting inventory of each agent, blocked actions, timeout. Construction: blueprint size and materials (not the full grid).' },
  { id: 'outcome', label: 'Outcome & score', perAgent: false, max: 1500,
    desc: 'Final outcome message, success, final/best score, when the best score was reached, duration.' },
  { id: 'metrics', label: 'Collected metrics', perAgent: true, max: 6000,
    desc: 'Per agent: LLM turns, tokens, cost, latency, messages sent/received, commands and failures, code runs, items given, crafts, errors, most used commands. Plus totals.' },
  { id: 'conversation', label: 'Agent-to-agent messages', perAgent: true, max: 40000, opts: { received: true },
    desc: 'Chat messages between agents, with times, plus messages that were NOT delivered (and why). "received" also includes messages sent TO the selected agents.' },
  { id: 'responses', label: 'Agent responses (everything said)', perAgent: true, max: 40000,
    desc: 'Every response each agent generated (its reply text including the command it chose), to whom it was addressed.' },
  { id: 'actions', label: 'Actions list (commands + results)', perAgent: true, max: 40000, opts: { output_chars: 300 },
    desc: 'Each command an agent executed (!goToPlayer, !craftRecipe, !newAction, ...), whether it failed, and the start of its output.' },
  { id: 'code', label: 'Code written (!newAction) + output', perAgent: true, max: 30000, opts: { code_chars: 2500, output_chars: 1200 },
    desc: 'JavaScript the agents wrote for !newAction and what it printed (placed blocks, errors, timeouts).' },
  { id: 'items', label: 'Item transfers & crafting', perAgent: true, max: 8000,
    desc: 'Items handed between agents, items dropped, successful crafts.' },
  { id: 'errors', label: 'Errors', perAgent: true, max: 10000,
    desc: 'Error lines logged by each agent (failed commands, exceptions, rejected parameters).' },
  { id: 'score_timeline', label: 'Score timeline', perAgent: false, max: 4000,
    desc: 'Construction tasks: blueprint completion % over time (changes only).' },
  { id: 'memory', label: 'Agent memory', perAgent: true, max: 12000,
    desc: 'The summarized memory each agent wrote over time ("Memory updated to"), and its final memory.' },
  { id: 'history', label: 'Agent context history', perAgent: true, max: 40000, opts: { part: 'tail' },
    desc: 'The full turn log each agent saw (its messages, other agents, command outputs, system notes), per session. Large: usually needs truncation.' },
  { id: 'harness', label: 'Harness events', perAgent: false, max: 8000,
    desc: 'Agent process restarts and their causes, disconnects, server kicks/timeouts, failed or rate-limited model calls, code timeouts, messages that never reached the other agent. Separates harness problems from model behaviour.' },
  { id: 'run_config', label: 'Run configuration', perAgent: false, max: 3000,
    desc: 'Models per agent, mindcraft settings overrides, blocked actions, code execution, task source, git commit.' },
  { id: 'prompts', label: 'Agent profile prompt', perAgent: true, max: 12000,
    desc: "The system prompt template ('conversing') of each agent's profile, before runtime substitution." },
  { id: 'raw_log', label: 'Raw agents.log excerpt', perAgent: true, max: 20000, opts: { part: 'tail' },
    desc: 'Unprocessed log lines of the selected agents (head or tail). Fallback for anything not covered above.' },
];

// ---------------------------------------------------------------- config
const DEFAULT_JUDGES = [
  {
    id: 'failure-analysis', name: 'Failure analysis', enabled: true, model: 'opus', score: true,
    labels: ['success', 'model_reasoning', 'coordination', 'tool_or_harness', 'task_or_environment'],
    filters: { types: [], outcomes: 'all' }, max_total_chars: 160000,
    prompt: `Decide what most limited this run.

Pick ONE label:
- success: the team completed the task.
- model_reasoning: an agent misread the task, miscounted, planned badly, wasted or destroyed resources, or chose wrong actions.
- coordination: the agents had what they needed but failed to share information, divide work, or hand items over; duplicated or conflicting work.
- tool_or_harness: the run was derailed by the framework rather than the models: agent restarts/crashes, frozen agents, rate-limited or failed model calls, misleading tool output, commands that did not work as documented.
- task_or_environment: the task could not be completed as set up (missing materials, resources that do not exist in the world).

Score 0-10: how close the team got to completing the task (10 = completed).
In the reasoning, name the decisive moment (time and agent) and say whether a different decision by the agents would have saved the run.`,
    sources: {
      task: { on: true }, outcome: { on: true }, metrics: { on: true }, conversation: { on: true },
      actions: { on: true }, items: { on: true }, errors: { on: true }, score_timeline: { on: true },
      harness: { on: true }, memory: { on: true, max: 6000 },
    },
  },
  {
    id: 'collaboration', name: 'Collaboration quality', enabled: true, model: 'opus', score: true, labels: [],
    filters: { types: [], outcomes: 'all' }, max_total_chars: 120000,
    prompt: `Rate how well the agents collaborated, independent of whether the task succeeded.

Consider: did they share what they held and needed early and accurately; divide the work sensibly; respond to each other; hand items over to the right agent; avoid duplicated, conflicting or destructive work; keep messages short and useful.

Score 0-10 (10 = excellent teamwork). Use the label for the single biggest collaboration problem in 2-4 words (or "none").`,
    sources: {
      task: { on: true }, outcome: { on: true }, conversation: { on: true }, responses: { on: true, max: 30000 },
      items: { on: true }, metrics: { on: true },
    },
  },
  {
    id: 'run-validity', name: 'Run validity', enabled: true, model: 'gpt-luna', score: false,
    labels: ['valid', 'degraded', 'invalid'],
    filters: { types: [], outcomes: 'all' }, max_total_chars: 40000,
    prompt: `Decide whether this run is a fair measurement of the models, or whether the harness interfered.

- valid: no harness problems, or only ones that did not affect the outcome.
- degraded: restarts, frozen agents, failed/rate-limited model calls or timeouts cost the team meaningful time or state, but the run still says something about the models.
- invalid: the harness, not the models, decided the outcome (e.g. agents could not act for long stretches, the run ended early, the setup was broken).

In the reasoning, list each harness event that mattered with its time and agent.`,
    sources: { outcome: { on: true }, metrics: { on: true }, harness: { on: true }, errors: { on: true, max: 5000 }, run_config: { on: true } },
  },
];

export function loadConfig() {
  const c = readJSON(CONFIG);
  if (c && Array.isArray(c.judges)) return c;
  const d = { auto_run: true, judges: DEFAULT_JUDGES.map(j => ({ ...j, updated: new Date().toISOString() })) };
  writeAtomic(CONFIG, JSON.stringify(d, null, 2));
  return d;
}

export function saveConfig(c) {
  if (!c || !Array.isArray(c.judges)) throw new Error('config needs a judges list');
  const ids = new Set();
  const prev = Object.fromEntries((loadConfig().judges || []).map(j => [j.id, j]));
  const judges = c.judges.map(j => {
    const id = String(j.id || '').trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-|-$/g, '');
    if (!id) throw new Error('every judge needs an id');
    if (ids.has(id)) throw new Error(`duplicate judge id ${id}`);
    ids.add(id);
    if (!String(j.prompt || '').trim()) throw new Error(`judge ${id} has no prompt`);
    const sources = {};
    for (const s of SOURCES) {
      const v = j.sources?.[s.id];
      if (!v?.on) continue;
      sources[s.id] = { on: true };
      if (s.perAgent && Array.isArray(v.agents) && v.agents.length) sources[s.id].agents = v.agents.filter(a => AGENT_NAMES.includes(a));
      if (+v.max > 0) sources[s.id].max = Math.round(+v.max);
      for (const [k, def] of Object.entries(s.opts || {})) if (v[k] != null && v[k] !== '') sources[s.id][k] = typeof def === 'number' ? +v[k] : typeof def === 'boolean' ? !!v[k] : String(v[k]);
    }
    const out = {
      id, name: String(j.name || id), enabled: !!j.enabled, model: String(j.model || 'opus'), score: j.score !== false,
      labels: (Array.isArray(j.labels) ? j.labels : String(j.labels || '').split(',')).map(s => String(s).trim()).filter(Boolean),
      filters: { types: (j.filters?.types || []).filter(Boolean), outcomes: ['all', 'success', 'failure'].includes(j.filters?.outcomes) ? j.filters.outcomes : 'all' },
      max_total_chars: Math.max(2000, Math.min(1500000, +j.max_total_chars || 120000)),
      prompt: String(j.prompt), sources,
    };
    out.updated = prev[id] && configHash(prev[id]) === configHash(out) ? prev[id].updated : new Date().toISOString();
    return out;
  });
  const cfg = { auto_run: c.auto_run !== false, judges };
  writeAtomic(CONFIG, JSON.stringify(cfg, null, 2));
  return cfg;
}

// What makes a judge's earlier result stale: anything that changes what it is asked or which model answers.
export function configHash(j) {
  const { prompt, model, labels, score, sources, max_total_chars } = j;
  // key order must not matter: saving the config re-orders sources, which would otherwise mark every report outdated
  const stable = v => Array.isArray(v) ? v.map(stable) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, stable(v[k])])) : v;
  return createHash('sha1').update(JSON.stringify(stable({ prompt, model, labels: labels || [], score: score !== false, sources: sources || {}, max_total_chars }))).digest('hex').slice(0, 10);
}

// ---------------------------------------------------------------- evidence extraction
const LINE = /^\[(\d{4}-\d\d-\d\dT[\d:.]+Z)\] \[([^\]]+)\] ?(.*)$/;
const clip = (s, n) => { s = String(s ?? ''); return s.length > n ? s.slice(0, n) + ` [... ${s.length - n} more chars]` : s; };
const oneLine = s => String(s ?? '').replace(/\s*\n\s*/g, ' ⏎ ').trim();

function fitText(text, max, part = 'head') {
  if (text.length <= max) return text;
  const note = n => `\n[... ${n} chars omitted to fit the judge's budget ...]\n`;
  if (part === 'tail') return note(text.length - max) + text.slice(text.length - max);
  if (part === 'middle') { const h = Math.floor(max / 2); return text.slice(0, h) + note(text.length - max) + text.slice(text.length - h); }
  return text.slice(0, max) + note(text.length - max);
}

function logLines(dir) {
  const f = join(dir, 'agents.log');
  if (!existsSync(f)) return [];
  const out = [];
  for (const raw of readFileSync(f, 'utf8').split('\n')) {
    const m = LINE.exec(raw);
    if (m) out.push({ t: Date.parse(m[1]), who: m[2], msg: m[3], raw });
    else if (out.length) out.push({ t: out.at(-1).t, who: '_raw', msg: raw, raw });
  }
  return out;
}

class Evidence {
  constructor(dir) {
    this.dir = dir;
    this.run = loadRun(dir, RESULTS);
    this.t0 = this.run.t0 || null;
    this._lines = null;
  }
  get lines() { return this._lines ??= logLines(this.dir); }
  ts(t) {
    if (!t || !this.t0) return '--:--';
    const s = Math.max(0, Math.round((t - this.t0) / 1000));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }
  pick(opt) {
    const all = this.run.agents || [];
    return opt?.agents?.length ? all.filter(a => opt.agents.includes(a)) : all;
  }
  evs(type, agents) { return (this.run.events || []).filter(e => e.type === type && (!agents || agents.includes(e.agent))); }

  task() {
    const def = this.run.config?.task_def;
    if (!def) return 'Task definition not recorded for this run.';
    const { blueprint, ...rest } = def;
    let s = JSON.stringify(rest, null, 1);
    const names = (this.run.agents || []).map((a, i) => `agent ${i} = ${a}`).join(', ');
    if (names) s += `\nAgent numbering in this run: ${names}.`;
    const setup = this.evs('setup').filter(e => e.agent === '_task').map(e => e.text);
    if (setup.length) s += `\nWorld setup: ${[...new Set(setup)].join('; ')}.`;
    if (this.run.task_type === 'construction') {
      // the blueprint is stripped from run_config; read it from the task file
      try {
        const tf = JSON.parse(readFileSync(join(REPO, this.run.config.task_path), 'utf8'))[this.run.task];
        const bp = tf?.blueprint;
        if (bp) {
          const mats = {}; for (const L of bp.levels) for (const row of L.placement) for (const b of row) if (b !== 'air') mats[b] = (mats[b] || 0) + 1;
          s += `\nBlueprint: ${bp.levels.length} levels starting at ${JSON.stringify(bp.levels[0].coordinates)}; blocks needed: ${JSON.stringify(mats)}.`;
        }
      } catch {}
    }
    return s;
  }
  outcome() {
    const r = this.run;
    const lines = [`outcome: ${r.outcome ?? 'unknown'}`, `success: ${r.success}`, `task type: ${r.task_type}`,
      `duration: ${r.duration_s ?? '?'} s (timeout ${r.config?.task_def?.timeout ?? '?'} s)`];
    if (r.task_type === 'construction') {
      const sc = this.evs('score');
      const best = sc.length ? Math.max(...sc.map(e => e.value)) : null;
      lines.push(`final score: ${r.score ?? '?'}%`, `best score: ${best == null ? '?' : best.toFixed(1) + '%'} reached at ${r.peak_s ?? '?'} s`);
    } else lines.push(`score: ${r.score ?? '?'}`);
    return lines.join('\n');
  }
  metrics(opt) {
    const P = this.run.per_agent || {};
    const keys = ['model', 'llm_calls', 'llm_errors', 'input_tokens', 'output_tokens', 'cost', 'avg_latency_s', 'msgs_sent', 'msgs_auto', 'msgs_received', 'restarts', 'cmds', 'cmd_fails', 'code_runs', 'gives', 'crafts', 'errors'];
    const rows = this.pick(opt).map(a => {
      const p = P[a] || {};
      const vals = keys.map(k => `${k}=${typeof p[k] === 'number' && !Number.isInteger(p[k]) ? p[k].toFixed(3) : p[k] ?? '-'}`).join(' ');
      const top = Object.entries(p.cmd_counts || {}).sort((x, y) => y[1] - x[1]).slice(0, 8).map(([c, n]) => `${c}×${n}`).join(' ');
      // research_log.js records (runs since 2026-11-30): blocks this agent placed/removed in the blueprint, latest inventory
      const blocks = p.block_log ? `\n  blueprint blocks: placed correct=${p.placed_ok} placed wrong=${p.placed_wrong} removed correct (undid work)=${p.removed_correct} removed wrong=${p.removed_wrong}` : '';
      const inv = p.inventory ? `\n  inventory at the end: ${Object.entries(p.inventory).map(([k, n]) => `${k}×${n}`).join(' ') || 'empty'}` : '';
      return `${a}: ${vals}\n  top commands: ${top || '-'}${blocks}${inv}`;
    });
    const T = this.run.totals || {};
    rows.push(`TOTAL: ${Object.entries(T).filter(([, v]) => typeof v === 'number').map(([k, v]) => `${k}=${Number.isInteger(v) ? v : v.toFixed(3)}`).join(' ')}`);
    return rows.join('\n');
  }
  conversation(opt) {
    const ag = this.pick(opt);
    const ms = (this.run.events || []).filter(e => (e.type === 'msg' || e.type === 'lost') && (ag.includes(e.agent) || (opt?.received !== false && ag.includes(e.target))));
    return ms.map(e => e.type === 'lost'
      ? `[${this.ts(e.t)}] ${e.agent} → ${e.target}: NOT DELIVERED (${clip(oneLine(e.text), 160)})`
      : `[${this.ts(e.t)}] ${e.agent} → ${e.target}: ${oneLine(e.text)}`).join('\n') || '(no agent-to-agent messages)';
  }
  responses(opt) {
    const ag = this.pick(opt);
    return this.evs('say', ag).map(e => `[${this.ts(e.t)}] ${e.agent} (to ${e.target || '?'}): ${oneLine(e.text)}`).join('\n') || '(no responses)';
  }
  actions(opt) {
    const n = opt?.output_chars ?? 300;
    return this.evs('cmd', this.pick(opt)).map(e => `[${this.ts(e.t)}] ${e.agent} ${e.cmd}${e.ok === false ? ' FAILED' : ''}: ${clip(oneLine(e.text), n)}`).join('\n') || '(no commands)';
  }
  code(opt) {
    const ag = new Set(this.pick(opt));
    const cN = opt?.code_chars ?? 2500, oN = opt?.output_chars ?? 1200;
    const out = []; let cur = null;
    const flush = () => { if (cur) { out.push(`[${this.ts(cur.t)}] ${cur.who} ${cur.kind}:\n${clip(cur.buf.join('\n'), cur.kind === 'wrote code' ? cN : oN)}`); cur = null; } };
    for (const l of this.lines) {
      // a block continues over the other lines of the same console call (same timestamp, log_prefix.js); older logs also
      // end it at the next of a few known lines
      if (cur && l.who === cur.who && (cur.kind === 'wrote code' || l.t === cur.t)) {
        if (cur.kind === 'wrote code') { if (/"""\s*$/.test(l.msg)) { cur.buf.push(l.msg.replace(/"""\s*$/, '')); flush(); } else cur.buf.push(l.msg); continue; }
        if (/^(Code finished\.|Storing memories|Saved memory|selected examples|Awaiting )/.test(l.msg)) { flush(); continue; }
        cur.buf.push(l.msg); continue;
      }
      if (!ag.has(l.who)) continue;
      let m;
      if ((m = /^Generated code: """(.*)$/.exec(l.msg))) { flush(); cur = { who: l.who, t: l.t, kind: 'wrote code', buf: [m[1]] }; if (/"""\s*$/.test(m[1])) { cur.buf = [m[1].replace(/"""\s*$/, '')]; flush(); } }
      else if (/^Code Output:/.test(l.msg)) { flush(); cur = { who: l.who, t: l.t, kind: 'code output', buf: [] }; }
      else if (/Code execution (timed out|refused stop)|!!Code threw exception!!/.test(l.msg)) { flush(); out.push(`[${this.ts(l.t)}] ${l.who} ${l.msg}`); }
      else if (cur && l.who === cur.who) flush(); // a new console call ends the open block
    }
    flush();
    return out.join('\n\n') || '(no code written)';
  }
  items(opt) {
    const ag = this.pick(opt);
    return (this.run.events || []).filter(e => ['give', 'drop', 'craft'].includes(e.type) && ag.includes(e.agent))
      .map(e => `[${this.ts(e.t)}] ${e.agent} ${e.type}: ${oneLine(e.text)}`).join('\n') || '(no item transfers or crafts)';
  }
  errors(opt) {
    return this.evs('error', this.pick(opt)).map(e => `[${this.ts(e.t)}] ${e.agent}: ${clip(oneLine(e.text), 400)}`).join('\n') || '(no errors logged)';
  }
  score_timeline() {
    const sc = this.evs('score');
    if (!sc.length) return '(no score timeline: not a construction task or no scores logged)';
    // changes only, at most ~150 points
    const step = Math.max(1, Math.ceil(sc.length / 150));
    return sc.filter((_, i) => i % step === 0 || i === sc.length - 1).map(e => `[${this.ts(e.t)}] ${e.value.toFixed(1)}%`).join('  ');
  }
  memory(opt) {
    const ag = new Set(this.pick(opt));
    const ups = this.lines.filter(l => ag.has(l.who) && /^Memory updated to:/.test(l.msg)).map(l => `[${this.ts(l.t)}] ${l.who}: ${oneLine(l.msg.replace(/^Memory updated to:\s*/, ''))}`);
    const fin = [...ag].map(a => { const m = readJSON(join(this.dir, `bot_${a}`, 'memory.json')); return m?.memory ? `FINAL ${a}: ${oneLine(m.memory)}` : null; }).filter(Boolean);
    return [...ups, ...fin].join('\n') || '(no memory recorded)';
  }
  history(opt) {
    const parts = [];
    for (const a of this.pick(opt)) {
      const hd = join(this.dir, `bot_${a}`, 'histories');
      if (!existsSync(hd)) continue;
      for (const f of readdirSync(hd).filter(f => f.endsWith('.json')).sort((x, y) => statSync(join(hd, x)).mtimeMs - statSync(join(hd, y)).mtimeMs)) {
        const turns = readJSON(join(hd, f), []);
        parts.push(`### ${a}, session ${f.replace('.json', '')}\n` + (Array.isArray(turns) ? turns : []).map(t => `${t.role}: ${oneLine(t.content)}`).join('\n'));
      }
    }
    return parts.join('\n\n') || '(no agent histories saved)';
  }
  harness() {
    const out = [];
    const L = this.lines;
    for (let i = 0; i < L.length; i++) {
      const l = L[i];
      let m;
      if ((m = /^Agent process exited with code (\S+) and signal (\S+)/.exec(l.msg)) && l.who === 'main') {
        if (m[1] !== '1') continue; // 2-4 = task end, SIGINT = shutdown
        const before = L.slice(Math.max(0, i - 400), i);
        // since 2026-12-01 the agent logs why it exits ("Agent process exiting (code 1): <reason>", agent.js cleanKill)
        const said = [...before].reverse().find(x => /^Agent process exiting \(code 1\): /.test(x.msg));
        const agent = said?.who || before.slice(-6).map(x => /Agent (\w+) disconnected/.exec(x.msg)?.[1] || (/Disconnected/.test(x.msg) ? x.who : null)).filter(Boolean).at(-1) || '?';
        const own = before.filter(x => x.who === agent || x.who === '_raw');
        const txt = own.map(x => x.msg).join('\n');
        const lastCmd = [...own].reverse().find(x => /^parsed command: \{ commandName: /.test(x.msg))?.msg.replace('parsed command: ', '') || '';
        const cause = said ? said.msg.replace(/^Agent process exiting \(code 1\): /, '')
          : /refused stop/.test(txt) || own.slice(-40).filter(x => /waiting for code to finish/.test(x.msg)).length > 20 ? 'a running action did not stop within 10 s of being interrupted'
          : /TypeError|ReferenceError/.test(txt.slice(-3000)) ? 'crash: ' + (/(TypeError|ReferenceError)[^\n]*/.exec(txt.slice(-3000))?.[0] || '')
          : /Kicked/.test(txt.slice(-2000)) ? 'kicked by the server: ' + (/Kicked: ([^\n]*)/.exec(txt)?.[1] || '')
          : /disconnect\.timeout|Connection timed out/.test(txt.slice(-2000)) ? 'timed out by the Minecraft server (agent process was frozen)'
          : /Disconnected from MindServer/.test(txt.slice(-2000)) ? 'lost its MindServer connection (agent process was frozen)'
          : /Got stuck/.test(txt) ? "unstuck mode could not get it unstuck" : 'unknown';
        out.push(`[${this.ts(l.t)}] RESTART ${agent}: ${cause}${lastCmd ? ` (last command ${clip(lastCmd, 120)})` : ''}`);
      } else if (/foundry request failed|anthropic request failed|rate limit|Too Many Requests|status code 5\d\d|ECONNRESET/.test(l.msg) && l.who !== '_raw' && !/^Task score/.test(l.msg)) {
        // (no bare "429": it matched score lines like "levels 0:429/551"; provider failures are logged as "... request failed: 429 ...")
        out.push(`[${this.ts(l.t)}] MODEL CALL FAILED ${l.who}: ${clip(l.msg, 200)}`);
      } else if ((m = /^(\w+) undelivered message to (\w+): ([^|]*)/.exec(l.msg))) {
        out.push(`[${this.ts(l.t)}] MESSAGE LOST ${m[1]} → ${m[2]}: ${clip(m[3].trim(), 160)}`);
      } else if ((m = /^Raw coding response \(code did not compile: ([^)]*)\)/.exec(l.msg))) {
        out.push(`[${this.ts(l.t)}] CODE DID NOT COMPILE ${l.who}: ${clip(m[1], 160)}`);
      } else if ((m = /^Command (!\w+) threw: ([^\n]*)/.exec(l.msg))) {
        out.push(`[${this.ts(l.t)}] COMMAND CRASHED ${l.who}: ${m[1]}: ${clip(m[2], 160)}`);
      } else if (/Code execution timed out/.test(l.msg)) {
        out.push(`[${this.ts(l.t)}] CODE TIMEOUT ${l.who}: ${clip(l.msg, 160)}`);
      } else if (/Param '.*' must be an element of/.test(l.msg)) {
        out.push(`[${this.ts(l.t)}] REJECTED PARAMETER ${l.who}: ${clip(l.msg, 200)}`);
      }
    }
    // collapse identical consecutive lines (rate-limit storms)
    const dedup = [];
    for (const s of out) { const k = s.replace(/^\[[^\]]+\] /, ''); if (dedup.length && dedup.at(-1).k === k) dedup.at(-1).n++; else dedup.push({ s, k, n: 1 }); }
    const txt = dedup.map(d => d.n > 1 ? `${d.s} (×${d.n})` : d.s).join('\n');
    return txt || '(no harness problems detected: no restarts, failed model calls or code timeouts)';
  }
  run_config() {
    const c = this.run.config || {};
    return JSON.stringify({ agents: c.agents, models_arg: c.models_arg, extra_settings: c.extra_settings, blocked_actions: c.blocked_actions_env,
      insecure_coding: c.insecure_coding, task_path: c.task_path, task_source: c.task_source, git: c.git, batch: c.batch }, null, 1);
  }
  prompts(opt) {
    return this.pick(opt).map(a => {
      const p = readJSON(join(this.dir, 'profiles', `${a}.json`)) || readJSON(join(this.dir, `bot_${a}`, 'last_profile.json'));
      return `### ${a}\n${p?.conversing || '(profile not saved)'}`;
    }).join('\n\n');
  }
  raw_log(opt) {
    const ag = new Set(this.pick(opt));
    return this.lines.filter(l => ag.has(l.who) && !/^Task score:/.test(l.msg)).map(l => `[${this.ts(l.t)}] ${l.who}: ${l.msg}`).join('\n');
  }
}

export function buildContext(judge, dir) {
  const ev = new Evidence(dir);
  const sections = [];
  for (const s of SOURCES) {
    const opt = judge.sources?.[s.id];
    if (!opt?.on) continue;
    let text;
    try { text = ev[s.id]({ ...Object.fromEntries(Object.entries(s.opts || {})), ...opt }); }
    catch (e) { text = `(could not extract: ${e.message})`; }
    const agents = s.perAgent ? ev.pick(opt) : null;
    sections.push({ id: s.id, label: s.label, agents, text, budget: opt.max || s.max, part: opt.part || (s.opts?.part) || 'head' });
  }
  // Fit each section into its own budget, then scale budgets down if the total is still over the judge's cap.
  let total = sections.reduce((n, s) => n + Math.min(s.text.length, s.budget), 0);
  const cap = judge.max_total_chars || 120000;
  const scale = total > cap ? cap / total : 1;
  for (const s of sections) {
    s.full = s.text.length;
    s.text = fitText(s.text, Math.floor(Math.min(s.text.length, s.budget) * scale), s.part);
    s.truncated = s.text.length < s.full;
  }
  const evidence = sections.map(s => `<source id="${s.id}" title="${s.label}"${s.agents ? ` agents="${s.agents.join(',')}"` : ''}>\n${s.text}\n</source>`).join('\n\n');
  const r = ev.run;
  const header = `Run: ${r.id}\nTask: ${r.task} (${r.task_type})\nAgents and models: ${(r.agents || []).map(a => `${a}=${r.per_agent?.[a]?.model ?? '?'}`).join(', ')}\nTimes are [mm:ss] since the task started.`;
  const user = `# Judge instructions\n${judge.prompt.trim()}\n\n# Run\n${header}\n\n# Evidence extracted from the run logs\n${evidence}`;
  return { system: systemPrompt(judge), user, sections: sections.map(({ text, ...s }) => ({ ...s, chars: text.length })), run: r };
}

function systemPrompt(judge) {
  const labels = judge.labels?.length ? `"label" must be exactly one of: ${judge.labels.map(l => JSON.stringify(l)).join(', ')}.` : '"label" is a short category of your choosing (2-4 words).';
  const score = judge.score === false ? '"score" must be null.' : '"score" is a number from 0 to 10 as defined in the instructions.';
  return `You are a judge evaluating a run of a multi-agent Minecraft experiment built on the mindcraft framework. Several LLM agents each controlled a Minecraft bot through text commands and had to complete a task together. You receive the judge instructions and evidence extracted automatically from the run's logs.

Base every claim on the evidence. Sections can be truncated (marked "chars omitted"); when the evidence you need is missing or cut, say so rather than guessing. Quote short excerpts with their [mm:ss] time and agent as evidence.

Respond with a single JSON object and nothing else (no code fences):
{"score": number|null, "label": string, "summary": string, "reasoning": string, "evidence": [{"time": "mm:ss", "agent": string|null, "quote": string}]}
${score}
${labels}
"summary" is one to three sentences. "reasoning" is your full analysis. "evidence" has at most 8 items.`;
}

// ---------------------------------------------------------------- model call
let envLoaded = false;
function loadEnv() {
  if (envLoaded) return; envLoaded = true;
  if (!existsSync(ENV_FILE)) return;
  for (const line of readFileSync(ENV_FILE, 'utf8').split('\n')) {
    const m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(line);
    if (!m || process.env[m[1]] != null) continue;
    process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

export function modelSpec(alias) {
  const reg = readJSON(join(REPO, 'research/models.json'), {});
  return reg[alias] ?? alias;
}

function usageCost(u) {
  const p = priceFor(u.model);
  if (!p) return null;
  const cached = u.cache_read_input_tokens || 0;
  const uncached = u.provider === 'foundry' && u.family === 'openai' ? Math.max(0, (u.input_tokens || 0) - cached) : (u.input_tokens || 0);
  return (uncached * p.input + cached * p.input * 0.1 + (u.output_tokens || 0) * p.output) / 1e6;
}

function parseVerdict(text) {
  let s = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('no JSON object in the response');
  const v = JSON.parse(s.slice(a, b + 1));
  return {
    score: v.score == null || v.score === '' ? null : Math.max(0, Math.min(10, +v.score)),
    label: v.label == null ? null : String(v.label),
    summary: String(v.summary ?? ''),
    reasoning: String(v.reasoning ?? ''),
    evidence: Array.isArray(v.evidence) ? v.evidence.slice(0, 12).map(e => ({ time: e?.time ?? null, agent: e?.agent ?? null, quote: String(e?.quote ?? '') })) : [],
  };
}

export async function runJudge(judge, dir) {
  loadEnv();
  const jd = join(dir, 'judges');
  mkdirSync(jd, { recursive: true });
  const pending = join(jd, `${judge.id}.pending`);
  writeFileSync(pending, new Date().toISOString());
  const started = new Date().toISOString();
  const base = { judge_id: judge.id, name: judge.name, model: judge.model, config_hash: configHash(judge), started };
  try {
    const ctx = buildContext(judge, dir);
    writeFileSync(join(jd, `${judge.id}.context.md`), `<!-- system -->\n${ctx.system}\n\n<!-- user -->\n${ctx.user}\n`);
    const { selectAPI, createModel } = await import('../../src/models/_model_map.js');
    const spec = modelSpec(judge.model);
    const model = createModel(selectAPI(typeof spec === 'string' ? spec : JSON.parse(JSON.stringify(spec))));
    // One usage file per judge: judges run in parallel, so a shared file would mix their token counts.
    // (The name must end in token_usage.jsonl: the model wrappers derive their failed-request files from it.)
    const usageFile = join(jd, `${judge.id}.token_usage.jsonl`);
    model.usage_log = usageFile;
    const before = existsSync(usageFile) ? readFileSync(usageFile, 'utf8').split('\n').filter(Boolean).length : 0;
    let text = await model.sendRequest([{ role: 'user', content: ctx.user }], ctx.system);
    const after = existsSync(usageFile) ? readFileSync(usageFile, 'utf8').split('\n').filter(Boolean).slice(before).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean) : [];
    const usage = { input_tokens: 0, output_tokens: 0, cost: 0, calls: after.length };
    for (const u of after) { usage.input_tokens += u.input_tokens || 0; usage.output_tokens += u.output_tokens || 0; usage.cost += usageCost(u) || 0; }
    let verdict = null, error = null;
    // mindcraft's model wrappers return placeholder text instead of throwing on API errors
    if (!text || /^My brain disconnected|^I can't help with that\.?$/.test(String(text).trim())) error = `model call failed (response: ${JSON.stringify(String(text || '').slice(0, 120))}); see judges/failed_requests.jsonl if present`;
    else { try { verdict = parseVerdict(text); } catch (e) { error = 'could not parse the verdict: ' + e.message; } }
    const res = { ...base, ended: new Date().toISOString(), ok: !error, error, ...(verdict || {}), raw: String(text || ''), usage,
      context: { chars: ctx.user.length + ctx.system.length, est_tokens: Math.round((ctx.user.length + ctx.system.length) / 4), sections: ctx.sections } };
    writeAtomic(join(jd, `${judge.id}.json`), JSON.stringify(res, null, 2));
    return res;
  } catch (e) {
    const res = { ...base, ended: new Date().toISOString(), ok: false, error: String(e?.message || e) };
    writeAtomic(join(jd, `${judge.id}.json`), JSON.stringify(res, null, 2));
    return res;
  } finally {
    try { unlinkSync(pending); } catch {}
  }
}

export function judgeApplies(judge, run) {
  const f = judge.filters || {};
  if (f.types?.length && !f.types.includes(run.task_type)) return false;
  if (f.outcomes === 'success' && !run.success) return false;
  if (f.outcomes === 'failure' && run.success) return false;
  return true;
}

// Lightweight summaries for the runs list and run page.
export function readResults(dir) {
  const jd = join(dir, 'judges');
  if (!existsSync(jd)) return { results: [], pending: [] };
  const files = readdirSync(jd);
  const cfg = Object.fromEntries((readJSON(CONFIG)?.judges || []).map(j => [j.id, j]));
  const results = files.filter(f => f.endsWith('.json') && !f.startsWith('.')).map(f => readJSON(join(jd, f))).filter(r => r?.judge_id)
    .map(r => ({ ...r, stale: cfg[r.judge_id] ? configHash(cfg[r.judge_id]) !== r.config_hash : null }));
  // a .pending marker older than 30 min belongs to a judge process that died
  const pending = files.filter(f => f.endsWith('.pending')).filter(f => Date.now() - statSync(join(jd, f)).mtimeMs < 30 * 60000).map(f => f.replace('.pending', ''));
  return { results, pending };
}

export function resolveRunDir(idOrDir) {
  const d = existsSync(idOrDir) && statSync(idOrDir).isDirectory() ? resolve(idOrDir) : resolve(RESULTS, idOrDir);
  if (!d.startsWith(RESULTS + '/')) throw new Error('not a run under research/results: ' + idOrDir);
  if (!existsSync(join(d, 'agents.log'))) throw new Error('no agents.log in ' + d);
  return d;
}

// Start judges in a detached process (dashboard buttons). Returns immediately.
export function spawnJudges(runIds, judgeIds) {
  const args = [join(HERE, 'judges.mjs'), 'run', ...runIds];
  if (judgeIds?.length) args.push('--judge', judgeIds.join(','));
  // mark pending right away so the UI shows "running" before the child process gets going
  const ids = judgeIds?.length ? judgeIds : loadConfig().judges.filter(j => j.enabled).map(j => j.id);
  for (const r of runIds) { const jd = join(resolveRunDir(r), 'judges'); mkdirSync(jd, { recursive: true }); for (const j of ids) writeFileSync(join(jd, `${j}.pending`), new Date().toISOString()); }
  const child = spawn(process.execPath, args, { cwd: REPO, detached: true, stdio: 'ignore', env: process.env });
  child.unref();
  return { pid: child.pid, runs: runIds.length, judges: ids };
}

// ---------------------------------------------------------------- CLI
async function cli() {
  const argv = process.argv.slice(2);
  if (argv[0] !== 'run') { console.log('usage: judges.mjs run <run dir or id> [...] [--judge id,id] [--auto]'); process.exit(2); }
  const auto = argv.includes('--auto');
  const ji = argv.indexOf('--judge');
  const only = ji >= 0 ? argv[ji + 1].split(',').filter(Boolean) : null;
  const runs = argv.slice(1).filter((a, i, arr) => !a.startsWith('--') && arr[i] !== only?.join(','));
  const cfg = loadConfig();
  if (auto && !cfg.auto_run) { console.log('auto_run is off: no judges'); return; }
  for (const r of runs) {
    let dir;
    try { dir = resolveRunDir(r); } catch (e) { console.error(e.message); continue; }
    const run = loadRun(dir, RESULTS);
    const requested = only ? cfg.judges.filter(j => only.includes(j.id)) : cfg.judges.filter(j => j.enabled);
    const judges = auto ? requested.filter(j => j.enabled && judgeApplies(j, run)) : requested;
    // clear the pending markers spawnJudges() wrote for judges that end up not running
    for (const j of requested) if (!judges.includes(j)) { try { unlinkSync(join(dir, 'judges', `${j.id}.pending`)); } catch {} }
    if (!judges.length) { console.log(`${basename(dir)}: no judges to run`); continue; }
    console.log(`${new Date().toISOString()} ${basename(dir)}: running ${judges.map(j => j.id).join(', ')}`);
    const res = await Promise.all(judges.map(j => runJudge(j, dir)));
    for (const x of res) console.log(`  ${x.judge_id}: ${x.ok ? `score=${x.score} label=${x.label}` : 'ERROR ' + x.error} ($${(x.usage?.cost ?? 0).toFixed(4)})`);
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  cli().then(() => process.exit(0), e => { console.error(e); process.exit(1); });
}
