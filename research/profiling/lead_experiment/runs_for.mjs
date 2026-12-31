// Like research/profiling/failure_analysis_runs.mjs, but for the batches given on the command line.
//   node runs_for.mjs out.json batchA batchB ...
import { loadRun } from '/Users/user/IdeaProjects/mindcraft/research/dashboard/parse.mjs';
import { readdirSync, readFileSync, writeFileSync } from 'fs';
const root = '/Users/user/IdeaProjects/mindcraft/research/results';
const fam = m => /haiku/i.test(m) ? 'haiku' : /luna/i.test(m) ? 'gpt-luna' : /grok/i.test(m) ? 'grok' : /deepseek/i.test(m) ? 'deepseek' : m;
const [outFile, ...B] = process.argv.slice(2);
const out = [];
for (const b of B) {
  const runs = readdirSync(`${root}/batches/${b}`).filter(x => /^2026/.test(x)).sort();
  const seen = {};
  for (const r of runs) {
    const dir = `${root}/batches/${b}/${r}`;
    const cfg = JSON.parse(readFileSync(`${dir}/run_config.json`, 'utf8'));
    const model = fam(cfg.models_arg.split(',')[0]);
    const key = `${cfg.task}|${model}`; seen[key] = (seen[key] || 0) + 1;
    const run = loadRun(dir, root);
    const short = cfg.task.replace(/^multiagent_crafting_requires_ctable_/, '').replace(/_\d_with_plan.*/, '').replace(/^multiagent_cooking_(6_agents_|2_1_)/, '');
    const pa = Object.values(run.per_agent || {});
    const sum = k => pa.reduce((s, p) => s + (p[k] || 0), 0);
    out.push({ batch: b, run: r, dir, task: cfg.task, short, model, rep: seen[key], agents: cfg.agent_count, success: run.success,
      duration_s: cfg.duration_s ?? run.duration_s, task_def: cfg.task_def, code_hash: cfg.code_hash, outcome: cfg.outcome,
      condition: cfg.task_def?.condition || 'baseline',
      cost: sum('cost'), input_tokens: sum('input_tokens'), output_tokens: sum('output_tokens'), cached_tokens: sum('cached_tokens'),
      llm_calls: sum('llm_calls'), latency_s: pa.reduce((s, p) => s + (p.avg_latency_s || 0) * (p.llm_calls || 0), 0) });
  }
}
writeFileSync(outFile, JSON.stringify(out));
console.log(out.length, out.filter(r => r.success).length);
process.exit(0);
