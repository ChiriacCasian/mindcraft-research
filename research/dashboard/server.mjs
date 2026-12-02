// Post-run analysis dashboard for mindcraft research runs.
//   node research/dashboard/server.mjs   ->  http://localhost:8099
import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join, resolve, basename } from 'path';
import { existsSync } from 'fs';
import { findRuns, loadRun, priceFor } from './parse.mjs';
import { launcherRouter, activeRunIds } from './launcher.mjs';
import { judgesRouter } from './judges-api.mjs';
import { batchesRouter, runSummaries, batchOf, batchName, liveStatus } from './batches.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(here, '..', 'results');
const PORT = +(process.env.PORT || 8099);
const app = express();

// judge results are attached outside the parse cache: they change after the run's own files stop changing
app.get('/api/runs', (req, res) => res.json(runSummaries(ROOT)));

app.get('/api/run', (req, res) => {
  const id = String(req.query.id || '');
  let dir = resolve(ROOT, id);
  if (!dir.startsWith(ROOT + '/')) return res.status(400).json({ error: 'bad id' });
  // a run moved into (or out of) a batch since the link was made: find it by its folder name
  if (!existsSync(join(dir, 'agents.log'))) dir = findRuns(ROOT).find(d => basename(d) === basename(id)) || dir;
  try { const { dir: _d, ...run } = loadRun(dir, ROOT); const b = batchOf(run.id); res.json(liveStatus({ ...run, batch_id: b, batch_name: batchName(b) }, activeRunIds().has(basename(dir)))); }
  catch (e) { res.status(404).json({ error: String(e) }); }
});

// $ per 1M tokens (input / output) for the given model names: /api/prices?m=a,b
app.get('/api/prices', (req, res) => {
  const ms = String(req.query.m || '').split(',').map(x => x.trim()).filter(Boolean).slice(0, 200);
  res.json(Object.fromEntries(ms.map(m => [m, priceFor(m)])));
});

app.use('/api/launcher', launcherRouter());
app.use('/api/judges', judgesRouter(ROOT));
app.use('/api/batches', batchesRouter(ROOT));
app.use(express.static(join(here, 'public')));
app.listen(PORT, 'localhost', () => console.log(`run dashboard: http://localhost:${PORT}  (results: ${ROOT})`));
