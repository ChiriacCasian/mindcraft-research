// Batches = folders that group run folders (mounted at /api/batches by server.mjs).
//   research/results/runs/<run>             unbatched runs (where run_task.sh writes)
//   research/results/batches/<name>/<run>   a batch; batches/<name>/batch.json holds { name, created }
//   research/results/_<name>/...            older quarantine folders: excluded batches (also any batch whose name starts with "_")
// Moving a run = renaming its folder (logs, judge reports and all go with it); its run id (path) changes.
import express from 'express';
import { existsSync, readdirSync, statSync, mkdirSync, renameSync, rmSync, writeFileSync, readFileSync } from 'fs';
import { join, resolve, basename, dirname } from 'path';
import { findRuns, loadRun, summary } from './parse.mjs';
import { readResults } from './judges.mjs';
import { activeRunIds } from './launcher.mjs';

const NAME_RE = /^[A-Za-z0-9_][A-Za-z0-9 ._-]{0,79}$/;
const readJSON = (f, d = null) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return d; } };

// batch id of a run id: "batches/<name>" · "runs" (unbatched) · top-level folder ("_legacy", ...)
export function batchOf(id) {
  const p = String(id).split('/');
  if (p[0] === 'batches' && p.length >= 3) return p.slice(0, 2).join('/');
  return p.length > 1 ? p[0] : 'runs';
}
export const batchName = b => b === '*' ? 'All runs' : b === 'runs' ? 'Unbatched runs' : b.startsWith('batches/') ? b.slice(8) : b;
export const isExcludedBatch = b => /(^|\/)_/.test(b);

// A run the launcher is still running is "running" even when its log has been quiet for a while (the parser only
// sees the log: no line for 2 min reads as finished).
export function liveStatus(run, launcherRunning) {
  if (!launcherRunning || run.status === 'running') return run;
  return { ...run, status: 'running', outcome: !run.outcome || run.outcome === 'unknown' ? 'running' : run.outcome };
}

// Per-run summary for the lists: the parse summary + judge results (with their cost) + batch id.
export function runSummaries(root) {
  const judgeSummary = d => readResults(d).results.map(r => ({ id: r.judge_id, name: r.name, score: r.score ?? null, label: r.label ?? null, ok: r.ok, stale: r.stale, cost: r.usage?.cost ?? 0 }));
  const active = activeRunIds();
  const runs = findRuns(root).map(d => {
    const id = d.slice(root.length + 1);
    try { return liveStatus({ ...summary(loadRun(d, root)), judges: judgeSummary(d), batch_id: batchOf(id) }, active.has(basename(d))); }
    catch (e) { return { id, error: String(e), batch_id: batchOf(id) }; }
  });
  runs.sort((a, b) => String(b.started || '').localeCompare(String(a.started || '')));
  return runs;
}

export function batchesRouter(root) {
  const r = express.Router();
  r.use(express.json({ limit: '1mb' }));
  const wrap = fn => async (req, res) => { try { res.json(await fn(req, res)); } catch (e) { res.status(400).json({ error: String(e.message || e) }); } };
  const BATCHES = join(root, 'batches'), RUNS = join(root, 'runs');

  const runDir = id => {
    const d = resolve(root, String(id || ''));
    if (!d.startsWith(root + '/') || !existsSync(join(d, 'agents.log'))) throw new Error('not a run: ' + id);
    return d;
  };
  const batchDir = id => {
    const b = String(id || '');
    const d = resolve(root, b);
    const ok = b === 'runs' || (b.startsWith('batches/') && dirname(d) === BATCHES) || (dirname(d) === root && !['runs', 'batches'].includes(basename(d)));
    if (!ok || !d.startsWith(root + '/')) throw new Error('not a batch: ' + id);
    if (existsSync(d) && !statSync(d).isDirectory()) throw new Error('not a batch folder: ' + id); // e.g. the driver logs in batches/
    return d;
  };
  const checkName = n => {
    n = String(n || '').trim();
    if (!NAME_RE.test(n) || n === '.' || n === '..') throw new Error('batch name: letters, digits, space, . _ - (max 80, not starting with . or -)');
    return n;
  };
  // A run folder that something may still write into: the run itself, or judges working on it.
  const busy = d => {
    if (activeRunIds().has(basename(d))) return 'still running (launcher job)';
    let run; try { run = loadRun(d, root); } catch { run = null; }
    if (run?.status === 'running') return 'still running';
    const recent = (f, ms) => { try { return Date.now() - statSync(f).mtimeMs < ms; } catch { return false; } };
    if (run && !run.config?.ended && recent(join(d, 'agents.log'), 10 * 60000)) return 'not finished and active in the last 10 min (may still be running)';
    if (readResults(d).pending.length || recent(join(d, 'judges', 'judge.log'), 60000)) return 'AI judges are still working on it';
    return null;
  };
  const freeName = (parent, name) => { let n = name, k = 1; while (existsSync(join(parent, n))) n = `${name}-${++k}`; return n; };

  // Batch cards: one per batch folder (empty ones too), with run counts, time span, pass counts and cost.
  r.get('/', wrap(() => {
    const runs = runSummaries(root);
    const ids = new Set(runs.map(x => x.batch_id));
    if (existsSync(BATCHES)) for (const e of readdirSync(BATCHES, { withFileTypes: true })) if (e.isDirectory()) ids.add('batches/' + e.name);
    ids.add('runs');
    // "*" = all runs outside excluded folders (the cross-batch view)
    return ['*', ...ids].map(id => {
      const rs = runs.filter(x => !x.error && (id === '*' ? !isExcludedBatch(x.batch_id) : x.batch_id === id));
      const meta = id.startsWith('batches/') ? readJSON(join(root, id, 'batch.json'), {}) : {};
      const ends = rs.map(x => x.started && x.duration_s != null ? new Date(Date.parse(x.started) + x.duration_s * 1000).toISOString() : x.started).filter(Boolean).sort();
      const starts = rs.map(x => x.started).filter(Boolean).sort();
      const runCost = rs.reduce((s, x) => s + (x.totals?.cost || 0), 0);
      const judgeCost = rs.reduce((s, x) => s + (x.judges || []).reduce((a, j) => a + (j.cost || 0), 0), 0);
      return {
        id, name: id === '*' ? 'All runs' : batchName(id), kind: id === '*' ? 'all' : id === 'runs' ? 'unbatched' : isExcludedBatch(id) ? 'excluded' : 'batch',
        created: meta.created || null, first_start: starts[0] || null, last_end: ends.at(-1) || null,
        runs: rs.length, running: rs.filter(x => x.status === 'running').length, passed: rs.filter(x => x.success).length,
        tasks: [...new Set(rs.map(x => x.task))].length, models: [...new Set(rs.flatMap(x => x.models || []))].sort(),
        cost_runs: runCost, cost_judges: judgeCost, cost: runCost + judgeCost,
      };
    }).sort((a, b) => String(b.last_end || b.created || '').localeCompare(String(a.last_end || a.created || '')));
  }));

  // Move runs into a batch: { ids: [run ids], to: "<batch id>" | null, new_name?: "<name>" } (to "runs" = unbatched).
  r.post('/move', wrap(req => {
    const { ids = [], to, new_name } = req.body || {};
    const dirs = ids.map(runDir);
    if (!dirs.length) throw new Error('no runs given');
    const blocked = dirs.map(d => [d, busy(d)]).filter(([, why]) => why);
    if (blocked.length) throw new Error('not moved, ' + blocked.map(([d, why]) => `${basename(d)}: ${why}`).join('; '));
    let dest;
    if (new_name != null) {
      const n = checkName(new_name);
      dest = join(BATCHES, n);
      if (existsSync(dest)) throw new Error(`a batch named "${n}" already exists`);
      mkdirSync(dest, { recursive: true });
      writeFileSync(join(dest, 'batch.json'), JSON.stringify({ name: n, created: new Date().toISOString() }, null, 2));
    } else {
      dest = batchDir(to);
      if (dest !== RUNS && !existsSync(dest)) throw new Error('no such batch: ' + to);
      mkdirSync(dest, { recursive: true });
    }
    const moved = [];
    for (const d of dirs) {
      if (dirname(d) === dest) { moved.push({ from: d.slice(root.length + 1), to: d.slice(root.length + 1) }); continue; }
      const target = join(dest, freeName(dest, basename(d)));
      renameSync(d, target);
      moved.push({ from: d.slice(root.length + 1), to: target.slice(root.length + 1) });
    }
    return { batch: dest.slice(root.length + 1), moved };
  }));

  // Permanently delete run folders: { ids: [run ids] }.
  r.post('/delete-runs', wrap(req => {
    const dirs = (req.body?.ids || []).map(runDir);
    const blocked = dirs.map(d => [d, busy(d)]).filter(([, why]) => why);
    if (blocked.length) throw new Error('nothing deleted, ' + blocked.map(([d, why]) => `${basename(d)}: ${why}`).join('; '));
    for (const d of dirs) rmSync(d, { recursive: true, force: true });
    return { deleted: dirs.map(d => d.slice(root.length + 1)) };
  }));

  // Rename a batch folder: { id, name }. Top-level folders stay top-level, batches/ ones stay in batches/.
  r.post('/rename', wrap(req => {
    const src = batchDir(req.body?.id);
    if (src === RUNS) throw new Error('the unbatched runs folder cannot be renamed');
    const n = checkName(req.body?.name);
    const dst = join(dirname(src), n);
    if (dst === src) return { id: src.slice(root.length + 1) };
    if (existsSync(dst)) throw new Error(`"${n}" already exists`);
    const blocked = findRuns(src).map(d => [d, busy(d)]).filter(([, why]) => why);
    if (blocked.length) throw new Error('not renamed, ' + blocked.map(([d, why]) => `${basename(d)}: ${why}`).join('; '));
    renameSync(src, dst);
    const meta = join(dst, 'batch.json');
    if (existsSync(meta)) writeFileSync(meta, JSON.stringify({ ...readJSON(meta, {}), name: n }, null, 2));
    return { id: dst.slice(root.length + 1) };
  }));

  // Remove a batch: its runs go back to the unbatched runs folder (nothing is deleted except the empty batch folder).
  r.post('/ungroup', wrap(req => {
    const src = batchDir(req.body?.id);
    if (src === RUNS) throw new Error('the unbatched runs folder cannot be removed');
    const dirs = findRuns(src);
    const blocked = dirs.map(d => [d, busy(d)]).filter(([, why]) => why);
    if (blocked.length) throw new Error('not removed, ' + blocked.map(([d, why]) => `${basename(d)}: ${why}`).join('; '));
    mkdirSync(RUNS, { recursive: true });
    for (const d of dirs) renameSync(d, join(RUNS, freeName(RUNS, basename(d))));
    const left = findRuns(src).length;
    if (!left) rmSync(src, { recursive: true, force: true });
    return { moved: dirs.length, removed: !left };
  }));

  // Delete a batch and every run in it, permanently: { id }. Only batches/<name> and the top-level _ folders.
  r.post('/delete-batch', wrap(req => {
    const src = batchDir(req.body?.id);
    const rel = src.slice(root.length + 1);
    if (src === RUNS || !(rel.startsWith('batches/') || basename(src).startsWith('_'))) throw new Error('not a batch folder: ' + rel);
    if (!existsSync(src) || !statSync(src).isDirectory()) throw new Error('no such batch: ' + rel);
    const dirs = findRuns(src);
    const blocked = dirs.map(d => [d, busy(d)]).filter(([, why]) => why);
    if (blocked.length) throw new Error('nothing deleted, ' + blocked.map(([d, why]) => `${basename(d)}: ${why}`).join('; '));
    rmSync(src, { recursive: true, force: true });
    return { id: rel, deleted: dirs.length };
  }));

  return r;
}
