// Runs every task in a task file once per model, one model at a time (that model's tasks in parallel),
// through the dashboard launcher so the runs show up in the queue and dashboard. Stops everything at a deadline.
//
//   TASK_FILE=research/tasks/hard5.json MODELS=claude-haiku-5-5,gpt-luna BATCH=hard5 DEADLINE_MIN=180 \
//     node research/run_sequence.mjs
//   node research/run_sequence.mjs --stop <batch>     cancel all of that batch's jobs and pause the launcher
//
// A model's round is only started if it can finish before the deadline (longest task timeout + 4 min).
// research/results/batches/<batch>.log gets one line per event.
import { readFileSync, appendFileSync, mkdirSync } from 'fs';
import { spawn } from 'child_process';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const API = 'http://localhost:8099/api/launcher';
const TERMINAL = ['done', 'cancelled', 'failed'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async (path, body) => {
  const r = await fetch(API + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {});
  const j = await r.json(); if (!r.ok) throw new Error(`${path}: ${j.error || r.status}`); return j;
};
let LOG = null;
const log = msg => { const line = `[${new Date().toISOString()}] ${msg}`; console.log(line); if (LOG) appendFileSync(LOG, line + '\n'); };

async function stopBatch(batch, why) {
  log(`STOP (${why}): pausing the launcher and cancelling every unfinished job of ${batch}`);
  await api('/config', { paused: true }).catch(e => log('pause failed: ' + e.message));
  const st = await api('/state');
  const mine = st.jobs.filter(j => String(j.batch || '').startsWith(batch) && !TERMINAL.includes(j.status));
  for (const j of mine) { await api(`/jobs/${j.id}/cancel`, {}).catch(e => log(`cancel ${j.id} failed: ${e.message}`)); log(`cancelled ${j.id} ${j.task_id}`); }
  // The launcher SIGTERMs each run's process group and SIGKILLs it after 10s; make sure nothing survives.
  await sleep(15000);
  for (const j of mine) if (j.pid) { try { process.kill(-j.pid, 'SIGKILL'); log(`killed process group ${j.pid}`); } catch {} }
}

if (process.argv[2] === '--stop') {
  const batch = process.argv[3]; if (!batch) throw new Error('usage: --stop <batch>');
  mkdirSync(join(REPO, 'research/results/batches'), { recursive: true });
  LOG = join(REPO, 'research/results/batches', batch.replace(/\//g, '_') + '.log');
  await stopBatch(batch, 'requested');
  process.exit(0);
}

const TASK_FILE = process.env.TASK_FILE;
const MODELS = (process.env.MODELS || '').split(',').filter(Boolean);
const BATCH = process.env.BATCH || `seq-${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')}`;
const DEADLINE = Date.now() + (+process.env.DEADLINE_MIN || 180) * 60000;
if (!TASK_FILE || !MODELS.length) throw new Error('TASK_FILE and MODELS are required');
mkdirSync(join(REPO, 'research/results/batches'), { recursive: true });
LOG = join(REPO, 'research/results/batches', BATCH + '.log');

// Keep the Mac awake while the batch runs: idle sleep freezes every run while task timeouts keep counting
// wall-clock time (on 2026-11-25 the Mac slept ~15 min at a time and invalidated two rounds).
// caffeinate -w exits by itself when this process ends.
if (process.platform === 'darwin') {
  spawn('caffeinate', ['-i', '-s', '-w', String(process.pid)], { detached: true, stdio: 'ignore' }).unref();
}

const tasks = JSON.parse(readFileSync(join(REPO, TASK_FILE), 'utf8'));
const ids = Object.keys(tasks);
const roundMin = Math.max(...ids.map(id => tasks[id].timeout || 300)) / 60 + 4;
const models = await api('/models');
log(`batch ${BATCH}: ${ids.length} tasks x ${MODELS.length} models, deadline ${new Date(DEADLINE).toISOString()}, round needs ~${roundMin.toFixed(0)} min`);
await api('/config', { paused: false });

let stopped = false;
const onDeadline = setTimeout(async () => { stopped = true; await stopBatch(BATCH, 'deadline reached'); log('done (deadline)'); process.exit(0); }, DEADLINE - Date.now());

for (const alias of MODELS) {
  const leftMin = (DEADLINE - Date.now()) / 60000;
  if (leftMin < roundMin) { log(`SKIP ${alias}: ${leftMin.toFixed(0)} min left, a round needs ~${roundMin.toFixed(0)}`); continue; }
  const m = models.find(x => x.alias === alias); if (!m) { log(`SKIP ${alias}: not in research/models.json`); continue; }
  const jobIds = [];
  for (const id of ids) {
    const r = await api('/jobs', { task_file: TASK_FILE, task_id: id, agents: Array.from({ length: tasks[id].agent_count || 1 }, () => ({ alias, spec: m.spec })),
      repeats: 1, batch: `${BATCH}/${alias}`, insecure_coding: true, blocked_actions: [] });
    jobIds.push(...r.added);
  }
  log(`ROUND ${alias}: queued ${jobIds.join(', ')}`);
  const seen = {};
  for (;;) {
    if (stopped) break;
    const st = await api('/state').catch(() => null);
    if (st) {
      const js = st.jobs.filter(j => jobIds.includes(j.id));
      for (const j of js) if (TERMINAL.includes(j.status) && !seen[j.id]) {
        seen[j.id] = true;
        log(`DONE ${alias} ${j.task_id} | ${j.outcome ?? j.status} | ${j.duration_s ?? '?'}s | run ${j.run_id ?? '-'}`);
      }
      if (js.length && js.every(j => TERMINAL.includes(j.status))) break;
    }
    await sleep(15000);
  }
  log(`ROUND ${alias} finished`);
}
clearTimeout(onDeadline);
log('ALL ROUNDS FINISHED');
process.exit(0);
