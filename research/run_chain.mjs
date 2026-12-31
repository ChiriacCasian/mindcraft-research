// Queues several batches into the dashboard launcher at once, interleaved by repeat (repeat 1 of every batch, then
// repeat 2, ...), waits until every job is finished, then files each batch's runs into research/results/batches/<batch>.
// Every job uses the same settings as the hard2.x baselines (insecure coding, blueprint commands and !stfu blocked).
//
//   CHAIN=lead-20261215 MODELS=claude-haiku-5-5,gpt-luna,grok-fast,deepseek-flash [EXTRA_SETTINGS='{"conversation_mode":"inbox"}'] \
//   BATCHES='[{"batch":"hard2.0x2-crafting-lead-20261215","task_file":"research/tasks/hard2.0x2_crafting_lead.json","repeats":2}, ...]' \
//     node research/run_chain.mjs
//
// The launcher (dashboard, port 8099) runs the jobs; if this script dies, the jobs still finish and only the filing
// step is missing. research/results/batches/chain-<CHAIN>.log gets the progress.
import { readFileSync, appendFileSync, mkdirSync } from 'fs';
import { spawn } from 'child_process';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'http://localhost:8099/api';
const TERMINAL = ['done', 'cancelled', 'failed'];
// BLOCKED_ACTIONS='["!stfu"]' for chains with construction tasks: run_task.sh still blocks the blueprint commands in every
// non-construction task, so this matches the earlier batches (construction runs blocked only !stfu).
const BLOCKED = process.env.BLOCKED_ACTIONS ? JSON.parse(process.env.BLOCKED_ACTIONS)
  : ['!checkBlueprint', '!checkBlueprintLevel', '!getBlueprint', '!getBlueprintLevel', '!stfu'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async (path, body) => {
  const r = await fetch(BASE + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {});
  const j = await r.json(); if (!r.ok) throw new Error(`${path}: ${j.error || r.status}`); return j;
};

const CHAIN = process.env.CHAIN || new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
const MODELS = (process.env.MODELS || '').split(',').filter(Boolean);
const BATCHES = JSON.parse(process.env.BATCHES || '[]');
// Optional mindcraft settings for every job, e.g. EXTRA_SETTINGS='{"conversation_mode":"inbox"}' (recorded in run_config.json).
const EXTRA = JSON.parse(process.env.EXTRA_SETTINGS || '{}');
if (!MODELS.length || !BATCHES.length) throw new Error('MODELS and BATCHES are required');
mkdirSync(join(REPO, 'research/results/batches'), { recursive: true });
const LOG = join(REPO, 'research/results/batches', `chain-${CHAIN}.log`);
const log = msg => { const line = `[${new Date().toISOString()}] ${msg}`; console.log(line); appendFileSync(LOG, line + '\n'); };

if (process.platform === 'darwin') spawn('caffeinate', ['-i', '-s', '-w', String(process.pid)], { detached: true, stdio: 'ignore' }).unref();

const specs = Object.fromEntries((await api('/launcher/models')).map(m => [m.alias, m.spec]));
for (const a of MODELS) if (!specs[a]) throw new Error(`model ${a} not in research/models.json`);

// queue
const jobs = {};   // batch -> job ids
const maxRep = Math.max(...BATCHES.map(b => b.repeats));
for (let rep = 1; rep <= maxRep; rep++) {
  for (const b of BATCHES) {
    if (rep > b.repeats) continue;
    const tasks = JSON.parse(readFileSync(join(REPO, b.task_file), 'utf8'));
    let n = 0;
    for (const tid of Object.keys(tasks)) {
      for (const alias of MODELS) {
        const agents = Array.from({ length: tasks[tid].agent_count || 1 }, () => ({ alias, spec: specs[alias] }));
        // a batch entry may override the chain-wide settings ("extra_settings", "blocked_actions"), e.g. a plain baseline
        // queued in the same chain as a condition
        const r = await api('/launcher/jobs', { task_file: b.task_file, task_id: tid, agents, repeats: 1, batch: `${b.batch}/${alias}`,
          insecure_coding: true, blocked_actions: b.blocked_actions ?? BLOCKED, extra_settings: b.extra_settings ?? EXTRA });
        (jobs[b.batch] = jobs[b.batch] || []).push(...r.added); n += r.added.length;
      }
    }
    log(`repeat ${rep}: ${b.batch}: queued ${n} jobs`);
  }
}
const all = Object.values(jobs).flat();
log(`queued ${all.length} jobs in total`);

// wait
let last = '';
for (;;) {
  const st = await api('/launcher/state').catch(() => null);
  if (st) {
    const mine = st.jobs.filter(j => all.includes(j.id));
    const c = s => mine.filter(j => j.status === s).length;
    const line = `queued ${c('queued')}, running ${c('running')}, done ${c('done')}, failed ${c('failed')}, cancelled ${c('cancelled')}`;
    if (line !== last) { log(line); last = line; }
    if (mine.length === all.length && mine.every(j => TERMINAL.includes(j.status))) break;
  }
  await sleep(30000);
}

// file
log('all jobs finished; filing runs into batch folders');
const st = await api('/launcher/state');
for (const [batch, ids] of Object.entries(jobs)) {
  const runIds = st.jobs.filter(j => ids.includes(j.id) && j.run_id).map(j => `runs/${j.run_id}`);
  if (!runIds.length) { log(`${batch}: no runs to file`); continue; }
  try {
    const r = await api('/batches/move', { ids: runIds, new_name: batch });
    log(`${batch}: filed ${r.moved.length} runs into ${r.batch}`);
  } catch (e) { log(`${batch}: filing failed: ${e.message}`); }
}
log('done');
process.exit(0);
