// HTTP API for the AI judges (mounted at /api/judges by server.mjs).
import express from 'express';
import { readFileSync, existsSync } from 'fs';
import { join, resolve } from 'path';
import { SOURCES, loadConfig, saveConfig, buildContext, spawnJudges, readResults, resolveRunDir, modelSpec, configHash } from './judges.mjs';
import { priceFor } from './parse.mjs';

export { readResults };

export function judgesRouter(root) {
  const r = express.Router();
  r.use(express.json({ limit: '5mb' }));
  const wrap = fn => async (req, res) => { try { res.json(await fn(req, res)); } catch (e) { res.status(400).json({ error: String(e.message || e) }); } };
  const runDir = id => { const d = resolve(root, String(id || '')); if (!d.startsWith(root + '/')) throw new Error('bad run id'); return resolveRunDir(d); };
  const modelOf = alias => { const s = modelSpec(alias); return typeof s === 'string' ? s : s?.model; };

  r.get('/config', wrap(() => {
    const cfg = loadConfig();
    return { ...cfg, judges: cfg.judges.map(j => ({ ...j, hash: configHash(j) })),
      sources: SOURCES.map(({ id, label, desc, perAgent, max, opts }) => ({ id, label, desc, perAgent, max, opts: opts || {} })),
      agent_names: ['andy', 'jill', 'bob', 'alex', 'kate', 'sam'] };
  }));
  r.put('/config', wrap(req => saveConfig(req.body)));

  // Assemble the exact context a judge would receive for a run (unsaved edits allowed), without calling a model.
  r.post('/preview', wrap(req => {
    const { judge, run_id } = req.body || {};
    if (!judge) throw new Error('judge required');
    const ctx = buildContext({ max_total_chars: 120000, ...judge, prompt: judge.prompt || '(no prompt yet)' }, runDir(run_id));
    const tokens = Math.round((ctx.user.length + ctx.system.length) / 4);
    const p = priceFor(modelOf(judge.model));
    return { system: ctx.system, user: ctx.user, sections: ctx.sections, est_tokens: tokens,
      est_cost: p ? (tokens * p.input + 1500 * p.output) / 1e6 : null, model: modelOf(judge.model) };
  }));

  // Run judges now, in a detached process. Body: { run_ids: [...], judge_ids?: [...] } (default: all enabled judges).
  r.post('/run', wrap(req => {
    const ids = (req.body?.run_ids || []).map(String);
    if (!ids.length) throw new Error('run_ids required');
    if (ids.length > 500) throw new Error('at most 500 runs per request');
    for (const id of ids) runDir(id);
    return spawnJudges(ids.map(id => runDir(id)), req.body?.judge_ids);
  }));

  r.get('/results', wrap(req => readResults(runDir(req.query.run_id))));
  r.get('/context', wrap(req => {
    const f = join(runDir(req.query.run_id), 'judges', String(req.query.judge_id).replace(/[^\w-]/g, '') + '.context.md');
    return { text: existsSync(f) ? readFileSync(f, 'utf8') : null };
  }));
  // Model choices with prices (same registry the launcher uses).
  r.get('/models', wrap(() => {
    const reg = JSON.parse(readFileSync(resolve(root, '..', 'models.json'), 'utf8'));
    return Object.entries(reg).filter(([k]) => !k.startsWith('_')).map(([alias, spec]) => {
      const m = typeof spec === 'string' ? spec : spec.model;
      return { alias, model: m, price: priceFor(m) };
    }).concat(reg['claude-haiku-5-5'] ? [] : [{ alias: 'claude-haiku-5-5', model: 'claude-haiku-5-5', price: priceFor('claude-haiku-5-5') }]);
  }));
  return r;
}
