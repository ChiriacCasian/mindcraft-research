// Waits until every launcher job whose batch label starts with "<batch>/" is finished, then files the runs:
// runs whose preflight failed go to batches/_invalid_preflight-<batch>, every other run to batches/<batch>.
// Unlike run_chain.mjs it finds jobs by label, so retried jobs (new ids) are filed too.
//   BATCH=solo-20261228 node research/profiling/file_batch_by_label.mjs
import { readFileSync, existsSync, mkdirSync, renameSync, writeFileSync, appendFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const REPO = join(dirname(fileURLToPath(import.meta.url)), '../..');
const RES = join(REPO, 'research/results');
const BATCH = process.env.BATCH; if (!BATCH) throw new Error('BATCH is required');
const LOG = join(RES, 'batches', `chain-${BATCH}.log`);
const log = m => { const l = `[${new Date().toISOString()}] ${m}`; console.log(l); appendFileSync(LOG, l + '\n'); };
const state = async () => (await (await fetch('http://localhost:8099/api/launcher/state')).json());
const sleep = ms => new Promise(r => setTimeout(r, ms));
let last = '';
for (;;) {
  const s = await state().catch(() => null);
  if (s) {
    const mine = s.jobs.filter(j => String(j.batch || '').startsWith(BATCH + '/'));
    const c = k => mine.filter(j => j.status === k).length;
    const line = `filer: queued ${c('queued')}, running ${c('running')}, done ${c('done')}, failed ${c('failed')}, cancelled ${c('cancelled')}${s.config.paused ? ' (queue paused)' : ''}`;
    if (line !== last) { log(line); last = line; }
    if (mine.length && mine.every(j => ['done', 'failed', 'cancelled'].includes(j.status))) {
      const put = (run, dest) => {
        const src = join(RES, 'runs', run); if (!existsSync(src)) return false;
        const d = join(RES, 'batches', dest); mkdirSync(d, { recursive: true });
        if (!existsSync(join(d, 'batch.json'))) writeFileSync(join(d, 'batch.json'), JSON.stringify({ name: dest, created: new Date().toISOString() }, null, 2));
        renameSync(src, join(d, run)); return true;
      };
      let ok = 0, bad = 0;
      for (const j of mine) {
        if (!j.run_id) continue;
        const cfgf = join(RES, 'runs', j.run_id, 'run_config.json');
        const cfg = existsSync(cfgf) ? JSON.parse(readFileSync(cfgf, 'utf8')) : {};
        if (cfg.outcome === 'preflight failed') bad += put(j.run_id, `_invalid_preflight-${BATCH}`);
        else ok += put(j.run_id, BATCH);
      }
      log(`filer: filed ${ok} runs into batches/${BATCH}; ${bad} preflight-failed runs into batches/_invalid_preflight-${BATCH}`);
      process.exit(0);
    }
  }
  await sleep(30000);
}
