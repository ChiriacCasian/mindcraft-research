// Run launcher: browse task files, configure a run (task overrides, per-agent models, mindcraft
// settings) and queue it. A scheduler starts queued jobs on free slots via research/run_task.sh,
// respecting a global parallel limit and per-model concurrency caps (API rate limits).
import express from 'express';
import { spawn, spawnSync } from 'child_process';
import { createHash } from 'crypto';
import net from 'net';
import { existsSync, mkdirSync, openSync, closeSync, readFileSync, readdirSync, statSync, writeFileSync, renameSync } from 'fs';
import { dirname, join, relative, resolve } from 'path';
import { fileURLToPath } from 'url';
import { priceFor } from './parse.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(here, '..', '..');
const STATE_FILE = join(here, 'launcher_state.json');
const JOB_LOGS = join(here, 'job_logs');
const OVERRIDES = join(here, 'task_overrides');
const AGENT_NAMES = ['andy', 'jill', 'bob', 'alex', 'kate', 'sam'];
const TASK_ROOTS = ['tasks', 'research/tasks', 'research/dashboard/task_overrides'];
const BLUEPRINT_CMDS = ['!checkBlueprint', '!checkBlueprintLevel', '!getBlueprint', '!getBlueprintLevel'];
const ALWAYS_BLOCKED = ['!stfu']; // run_task.sh blocks these in every run; not offered in the picker
mkdirSync(JOB_LOGS, { recursive: true }); mkdirSync(OVERRIDES, { recursive: true });

const readJSON = (f, d = null) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return d; } };
const writeAtomic = (f, s) => { writeFileSync(f + '.tmp', s); renameSync(f + '.tmp', f); };

// ---------------- tasks ----------------
const fileCache = new Map(); // rel path -> { mtime, data }
function loadTaskFile(rel) {
  const abs = resolve(REPO, rel);
  if (!TASK_ROOTS.some(r => abs.startsWith(resolve(REPO, r) + '/')) || !abs.endsWith('.json')) throw new Error('task file outside task folders');
  const mtime = statSync(abs).mtimeMs;
  const c = fileCache.get(rel);
  if (c && c.mtime === mtime) return c.data;
  const data = JSON.parse(readFileSync(abs, 'utf8'));
  fileCache.set(rel, { mtime, data });
  return data;
}
const isTask = v => v && typeof v === 'object' && !Array.isArray(v) && ('goal' in v || 'agent_count' in v) && 'type' in v;
function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'node_modules') walk(p, out); }
    else if (e.name.endsWith('.json') && statSync(p).size < 30e6) out.push(p);
  }
  return out;
}
function taskFiles() {
  const out = [];
  for (const root of TASK_ROOTS) for (const abs of walk(resolve(REPO, root))) {
    const rel = relative(REPO, abs);
    let data; try { data = loadTaskFile(rel); } catch { continue; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) continue;
    const tasks = Object.values(data).filter(isTask);
    if (!tasks.length) continue;
    out.push({ file: rel, count: tasks.length, types: [...new Set(tasks.map(t => t.type))], agents: [...new Set(tasks.map(t => t.agent_count || 1))].sort() });
  }
  return out.sort((a, b) => a.file.localeCompare(b.file));
}
function blueprintInfo(bp) {
  if (!bp) return null;
  const levels = bp.levels || [];
  let blocks = 0; const mats = {};
  for (const l of levels) for (const row of l.placement || []) for (const b of row) if (b && b !== 'air') { blocks++; mats[b] = (mats[b] || 0) + 1; }
  return { levels: levels.length, blocks, materials: mats };
}
function taskSummary(id, t) {
  const goal = typeof t.goal === 'string' ? t.goal : Object.values(t.goal || {})[0] || '';
  return { id, type: t.type, agent_count: t.agent_count || 1, timeout: t.timeout ?? null, target: t.target ?? null,
    has_blueprint: !!t.blueprint, goal: String(goal).slice(0, 220), has_models: !!t.models };
}

// ---------------- models & settings ----------------
function models() {
  const reg = readJSON(join(REPO, 'research/models.json'), {});
  const list = Object.entries(reg).filter(([k]) => !k.startsWith('_')).map(([alias, spec]) => {
    const deployment = typeof spec === 'string' ? spec : spec.model;
    return { alias, spec, deployment, provider: typeof spec === 'object' && spec.api === 'foundry' ? 'Azure Foundry' : 'direct', price: priceFor(deployment) };
  });
  // Direct-API models that are known to work with this setup (keys in the env file).
  for (const m of ['claude-haiku-5-5', 'claude-sonnet-5-5', 'claude-opus-5-5'])
    if (!list.some(x => x.alias === m)) list.push({ alias: m, spec: m, deployment: m, provider: 'Anthropic API', price: priceFor(m) });
  return list;
}
// Agent commands, parsed from mindcraft's own definitions (src/agent/commands/actions.js, queries.js).
let commandsCache = null;
function commands() {
  if (commandsCache) return commandsCache;
  const out = [];
  for (const [f, kind] of [['src/agent/commands/actions.js', 'action'], ['src/agent/commands/queries.js', 'query']]) {
    const src = readFileSync(join(REPO, f), 'utf8');
    const re = /name:\s*(['"])(![\w]+)\1,\s*description:\s*(['"`])((?:\\.|(?!\3).)*)\3/gs;
    let m; while ((m = re.exec(src))) out.push({ name: m[2], kind, description: m[4].replace(/\\(.)/g, '$1') });
  }
  return (commandsCache = out.filter(c => !ALWAYS_BLOCKED.includes(c.name)));
}
let settingsCache = null;
async function settingsDefaults() {
  if (settingsCache) return settingsCache;
  const mod = await import(join(REPO, 'settings.js') + '?t=' + Date.now());
  settingsCache = { ...mod.default };
  return settingsCache;
}

// ---------------- state ----------------
const DEFAULT_CONFIG = { max_parallel: 6, max_slot: 8, paused: false, model_caps: { 'DeepSeek-V4-Flash': 2 } };
let state = readJSON(STATE_FILE, null) || { config: DEFAULT_CONFIG, jobs: [], seq: 0 };
state.config = { ...DEFAULT_CONFIG, ...state.config };
const save = () => writeAtomic(STATE_FILE, JSON.stringify(state, null, 1));
const alive = pid => { if (!pid) return false; try { process.kill(pid, 0); return true; } catch { return false; } };
const portBusy = port => new Promise(res => {
  const s = net.connect({ port, host: '127.0.0.1' });
  const done = v => { s.destroy(); res(v); };
  s.once('connect', () => done(true)); s.once('error', () => done(false)); s.setTimeout(400, () => done(false));
});
const jobModels = j => [...new Set((j.agents || []).map(a => typeof a.spec === 'string' ? a.spec : a.spec?.model).filter(Boolean))];

function readRunInfo(job) {
  const log = join(JOB_LOGS, job.id + '.log');
  if (!existsSync(log)) return;
  const txt = readFileSync(log, 'utf8');
  if (!job.run_id) job.run_id = /=== \[slot \d+\] (\S+)/.exec(txt)?.[1] || null;
  if (/preflight failed/.test(txt)) job.preflight_failed = true;
  if (job.run_id) {
    const cfg = readJSON(join(REPO, 'research/results/runs', job.run_id, 'run_config.json'));
    if (cfg) { job.outcome = cfg.outcome ?? job.outcome; job.score = cfg.score ?? job.score; job.duration_s = cfg.duration_s ?? job.duration_s; }
  }
}

// One scheduling pass at a time: tick() awaits port checks, so two overlapping passes (the 3s interval plus
// the tick() each POST /jobs triggers) could both see a job as queued and start it twice in the same slot.
let ticking = null;
function tick() {
  if (!ticking) ticking = tickOnce().finally(() => { ticking = null; });
  return ticking;
}
async function tickOnce() {
  let dirty = false;
  for (const j of state.jobs.filter(j => j.status === 'running')) {
    readRunInfo(j);
    if (!alive(j.pid)) {
      j.status = j.cancel_requested ? 'cancelled' : j.preflight_failed ? 'failed' : 'done';
      j.ended = new Date().toISOString(); dirty = true;
      if (j.status === 'cancelled' && j.run_id) {
        const f = join(REPO, 'research/results/runs', j.run_id, 'run_config.json');
        const cfg = readJSON(f);
        if (cfg && !cfg.ended) writeAtomic(f, JSON.stringify({ ...cfg, ended: j.ended, outcome: 'cancelled', score: null }, null, 2));
      }
    }
  }
  // Each queued job carries the reason it is still waiting (shown in the queue), so a stuck queue explains itself.
  const setWait = (j, why) => { if (j.wait !== why) { j.wait = why; dirty = true; } };
  const queuedJobs = state.jobs.filter(j => j.status === 'queued');
  if (state.config.paused) for (const j of queuedJobs) setWait(j, 'the queue is paused: click "▶ resume queue" in the queue panel');
  else {
    const running = state.jobs.filter(j => j.status === 'running');
    const used = new Set(running.map(j => j.slot));
    for (const j of queuedJobs) {
      if (running.length >= state.config.max_parallel) { setWait(j, `all ${state.config.max_parallel} parallel runs in use ("max parallel")`); continue; }
      const caps = state.config.model_caps || {};
      const capped = jobModels(j).find(m => caps[m] != null && running.filter(r => jobModels(r).includes(m)).length >= caps[m]);
      if (capped) { setWait(j, `model limit: ${capped} already has ${caps[capped]} run(s) going`); continue; }
      let slot = null;
      const candidates = j.slot_req ? [j.slot_req] : Array.from({ length: state.config.max_slot }, (_, i) => i + 1);
      for (const s of candidates) {
        if (used.has(s)) continue;
        if (await portBusy(55916 + s) || await portBusy(8080 + s)) continue; // a CLI run is using it
        slot = s; break;
      }
      if (slot == null) { setWait(j, j.slot_req ? `slot ${j.slot_req} is busy` : 'no free slot (all busy or their ports in use)'); continue; }
      delete j.wait;
      start(j, slot); used.add(slot); running.push(j); dirty = true;
    }
  }
  if (dirty) save();
}

function start(j, slot) {
  const log = join(JOB_LOGS, j.id + '.log');
  const fd = openSync(log, 'a');
  const env = {
    ...process.env, TASK_PATH: j.task_path, TASK_ID: j.task_id, SLOT: String(slot), BATCH: j.batch || '',
    MODELS: j.agents.map(a => a.alias).join(','), MODEL_SPECS: JSON.stringify(j.agents.map(a => a.spec)),
    EXTRA_SETTINGS: JSON.stringify(j.extra_settings || {}), INSECURE_CODING: j.insecure_coding === false ? '0' : '1',
  };
  if (j.task_source) env.TASK_SOURCE = j.task_source;
  if (j.blocked_actions) env.BLOCKED_ACTIONS = JSON.stringify(j.blocked_actions); else delete env.BLOCKED_ACTIONS;
  delete env.DRY_RUN;
  const child = spawn('bash', ['research/run_task.sh'], { cwd: REPO, env, detached: true, stdio: ['ignore', fd, fd] });
  child.unref(); closeSync(fd);
  Object.assign(j, { status: 'running', slot, pid: child.pid, started: new Date().toISOString() });
}

function cancel(j) {
  if (j.status === 'queued') { j.status = 'cancelled'; j.ended = new Date().toISOString(); return; }
  if (j.status !== 'running') return;
  j.cancel_requested = true;
  try { process.kill(-j.pid, 'SIGTERM'); } catch {}
  setTimeout(() => { if (alive(j.pid)) try { process.kill(-j.pid, 'SIGKILL'); } catch {} }, 10000);
}

// ---------------- job creation ----------------
function buildJobs(body) {
  const { task_file, task_id } = body;
  const data = loadTaskFile(task_file);
  const orig = data[task_id];
  if (!isTask(orig)) throw new Error(`task ${task_id} not found in ${task_file}`);
  let task_path = task_file, task_source = null, def = orig;
  if (body.task_def) { // edited task (blueprint is never sent to the browser; keep the original's)
    def = { ...body.task_def };
    if (orig.blueprint && !def.blueprint) def.blueprint = orig.blueprint;
    const { blueprint: _a, ...cmpA } = def, { blueprint: _b, ...cmpB } = orig;
    if (JSON.stringify(cmpA) !== JSON.stringify(cmpB)) {
      const s = JSON.stringify({ [task_id]: def }, null, 2);
      const h = createHash('sha1').update(s).digest('hex').slice(0, 8);
      const f = join(OVERRIDES, `${task_id.slice(0, 80)}__${h}.json`);
      if (!existsSync(f)) writeFileSync(f, s);
      task_path = relative(REPO, f); task_source = task_file;
    }
  }
  const n = def.agent_count || 1;
  if (n > AGENT_NAMES.length) throw new Error(`task needs ${n} agents; profiles exist for ${AGENT_NAMES.length}`);
  const variants = body.sweep?.length ? body.sweep.map(m => Array.from({ length: n }, () => m)) : [body.agents];
  const repeats = Math.max(1, Math.min(100, +body.repeats || 1));
  const batch = body.batch || `ui-${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')}`;
  const jobs = [];
  for (const agents of variants) {
    if (!agents || agents.length < n) throw new Error(`need a model for each of the ${n} agents`);
    for (const a of agents.slice(0, n)) if (!a?.alias || !a.spec) throw new Error('every agent needs a model');
    const label = [...new Set(agents.slice(0, n).map(a => a.alias))].join('+');
    for (let r = 0; r < repeats; r++) jobs.push({
      id: `j${++state.seq}`, created: new Date().toISOString(), status: 'queued',
      task_file, task_id, task_type: def.type, task_path, task_source, agent_count: n,
      agents: agents.slice(0, n).map((a, i) => ({ name: AGENT_NAMES[i], alias: a.alias, spec: a.spec })),
      extra_settings: body.extra_settings || {}, insecure_coding: body.insecure_coding !== false,
      blocked_actions: Array.isArray(body.blocked_actions) ? body.blocked_actions : null,
      batch: body.sweep?.length || repeats > 1 ? `${batch}/${label}` : batch, slot: null, slot_req: body.slot ? +body.slot : null,
      repeat: repeats > 1 ? `${r + 1}/${repeats}` : null, timeout: def.timeout ?? null,
    });
  }
  return jobs;
}

function dryRun(job) {
  const env = { ...process.env, DRY_RUN: '1', TASK_PATH: job.task_path, TASK_ID: job.task_id, SLOT: '0',
    MODELS: job.agents.map(a => a.alias).join(','), MODEL_SPECS: JSON.stringify(job.agents.map(a => a.spec)),
    EXTRA_SETTINGS: JSON.stringify(job.extra_settings || {}), INSECURE_CODING: job.insecure_coding ? '1' : '0' };
  if (job.task_source) env.TASK_SOURCE = job.task_source;
  if (job.blocked_actions) env.BLOCKED_ACTIONS = JSON.stringify(job.blocked_actions); else delete env.BLOCKED_ACTIONS;
  const r = spawnSync('bash', ['research/run_task.sh'], { cwd: REPO, env, encoding: 'utf8', timeout: 30000 });
  const out = (r.stdout || '') + (r.stderr || '');
  const dir = /DRY_RUN: (\S+)/.exec(out)?.[1];
  const config = dir ? readJSON(join(dir, 'run_config.json')) : null;
  const profiles = dir ? Object.fromEntries(readdirSync(join(dir, 'profiles')).map(f => [f, readJSON(join(dir, 'profiles', f))?.model])) : null;
  return { ok: r.status === 0, output: out, config, profiles };
}

// Run folder names (RUN_ID) of jobs the launcher is running right now: their folders must not be moved or deleted.
export function activeRunIds() {
  return new Set(state.jobs.filter(j => j.status === 'running' && alive(j.pid) && j.run_id).map(j => j.run_id));
}

// ---------------- routes ----------------
export function launcherRouter() {
  const r = express.Router();
  r.use(express.json({ limit: '20mb' }));
  const wrap = fn => async (req, res) => { try { res.json(await fn(req, res)); } catch (e) { res.status(400).json({ error: String(e.message || e) }); } };
  r.get('/task-files', wrap(() => taskFiles()));
  // Search every task file (not the generated override copies) by id, goal or target.
  r.get('/search', wrap(req => {
    const q = String(req.query.q || '').trim().toLowerCase();
    if (q.length < 2) return [];
    const out = [];
    for (const f of taskFiles()) {
      if (f.file.startsWith('research/dashboard/task_overrides/')) continue;
      for (const [id, t] of Object.entries(loadTaskFile(f.file))) {
        if (!isTask(t)) continue;
        const hay = (id + ' ' + (typeof t.goal === 'string' ? t.goal : JSON.stringify(t.goal || '')) + ' ' + JSON.stringify(t.target ?? '')).toLowerCase();
        if (hay.includes(q)) out.push({ file: f.file, id, type: t.type, agent_count: t.agent_count || 1, timeout: t.timeout ?? null });
        if (out.length >= 80) return out;
      }
    }
    return out;
  }));
  r.get('/tasks', wrap(req => Object.entries(loadTaskFile(String(req.query.file))).filter(([, t]) => isTask(t)).map(([id, t]) => taskSummary(id, t))));
  r.get('/task', wrap(req => {
    const t = loadTaskFile(String(req.query.file))[String(req.query.id)];
    if (!isTask(t)) throw new Error('task not found');
    const { blueprint, ...def } = t;
    return { id: req.query.id, file: req.query.file, def, blueprint: blueprintInfo(blueprint) };
  }));
  r.get('/models', wrap(() => models()));
  r.get('/commands', wrap(() => commands()));
  r.get('/settings', wrap(async () => ({ defaults: await settingsDefaults(), blueprint_cmds: BLUEPRINT_CMDS, always_blocked: ALWAYS_BLOCKED, agent_names: AGENT_NAMES })));
  r.get('/state', wrap(async () => {
    const slots = [];
    for (let s = 1; s <= state.config.max_slot; s++) {
      const job = state.jobs.find(j => j.status === 'running' && j.slot === s);
      slots.push({ slot: s, job: job?.id || null, external: !job && (await portBusy(55916 + s) || await portBusy(8080 + s)) });
    }
    return { config: state.config, jobs: state.jobs, slots };
  }));
  r.post('/config', wrap(req => {
    const c = req.body || {};
    state.config = { ...state.config,
      ...(c.max_parallel != null && { max_parallel: Math.max(1, Math.min(20, +c.max_parallel)) }),
      ...(c.max_slot != null && { max_slot: Math.max(1, Math.min(18, +c.max_slot)) }), // slot 19 would take dashboard port 8099
      ...(c.paused != null && { paused: !!c.paused }),
      ...(c.model_caps && { model_caps: Object.fromEntries(Object.entries(c.model_caps).filter(([, v]) => v !== '' && v != null).map(([k, v]) => [k, Math.max(1, +v)])) }) };
    save(); return state.config;
  }));
  r.post('/preview', wrap(req => { const jobs = buildJobs(req.body); state.seq -= jobs.length; return { jobs: jobs.length, sample: dryRun(jobs[0]) }; }));
  r.post('/jobs', wrap(req => { const jobs = buildJobs(req.body); state.jobs.push(...jobs); save(); tick(); return { added: jobs.map(j => j.id) }; }));
  const find = id => { const j = state.jobs.find(j => j.id === id); if (!j) throw new Error('no such job'); return j; };
  r.post('/jobs/:id/cancel', wrap(req => { cancel(find(req.params.id)); save(); return { ok: true }; }));
  r.post('/jobs/:id/retry', wrap(req => {
    const j = find(req.params.id);
    const copy = { ...j, id: `j${++state.seq}`, created: new Date().toISOString(), status: 'queued' };
    for (const k of ['pid', 'started', 'ended', 'run_id', 'outcome', 'score', 'duration_s', 'cancel_requested', 'preflight_failed']) delete copy[k];
    copy.slot = null;
    state.jobs.push(copy); save(); return { id: copy.id };
  }));
  r.post('/jobs/:id/move', wrap(req => { // reorder queued jobs: dir -1 up / +1 down
    const i = state.jobs.findIndex(j => j.id === req.params.id); const d = +req.body.dir;
    const k = i + d; if (i < 0 || k < 0 || k >= state.jobs.length) return { ok: false };
    [state.jobs[i], state.jobs[k]] = [state.jobs[k], state.jobs[i]]; save(); return { ok: true };
  }));
  r.delete('/jobs/:id', wrap(req => {
    const j = find(req.params.id); if (j.status === 'running') throw new Error('cancel it first');
    state.jobs = state.jobs.filter(x => x !== j); save(); return { ok: true };
  }));
  r.post('/clear-finished', wrap(() => { state.jobs = state.jobs.filter(j => j.status === 'queued' || j.status === 'running'); save(); return { ok: true }; }));
  r.get('/jobs/:id/log', wrap(req => {
    const j = find(req.params.id); const f = join(JOB_LOGS, j.id + '.log');
    const lines = existsSync(f) ? readFileSync(f, 'utf8').split('\n') : [];
    return { lines: lines.slice(-300) };
  }));
  // Load a past run's configuration back into the launcher form.
  r.get('/clone', wrap(req => {
    const dir = resolve(REPO, 'research/results', String(req.query.id));
    if (!dir.startsWith(resolve(REPO, 'research/results') + '/')) throw new Error('bad id');
    const cfg = readJSON(join(dir, 'run_config.json'));
    if (!cfg) throw new Error('run has no run_config.json');
    const file = cfg.task_source || cfg.task_path;
    let def = null;
    try { const t = loadTaskFile(cfg.task_path)[cfg.task]; if (t) { const { blueprint, ...d } = t; def = d; } } catch {}
    if (!def && cfg.task_def) def = cfg.task_def;
    const aliases = String(cfg.models_arg || '').split(',');
    const reg = models();
    const agents = (cfg.agents || []).map((a, i) => {
      const alias = aliases[aliases.length === 1 ? 0 : i] || reg.find(m => m.deployment === (a.model?.model ?? a.model))?.alias || String(a.model?.model ?? a.model);
      return { alias, spec: a.model };
    });
    let blocked = null;
    try { if (cfg.blocked_actions_env && cfg.blocked_actions_env !== 'default') blocked = JSON.parse(cfg.blocked_actions_env); } catch {}
    return { task_file: file, task_id: cfg.task, def, agents, extra_settings: cfg.extra_settings || {}, insecure_coding: cfg.insecure_coding !== false, blocked_actions: blocked };
  }));
  return r;
}

// Recover jobs whose runner died while the dashboard was down, then keep scheduling.
for (const j of state.jobs) if (j.status === 'running' && !alive(j.pid)) { readRunInfo(j); j.status = 'done'; j.ended ??= new Date().toISOString(); }
save();
setInterval(() => tick().catch(e => console.error('launcher tick:', e)), 3000);
