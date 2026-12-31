import { loadRun } from '/Users/user/IdeaProjects/mindcraft/research/dashboard/parse.mjs';
import { readdirSync, readFileSync, writeFileSync } from 'fs';
const root = '/Users/user/IdeaProjects/mindcraft/research/results';
// Batches: comma-separated list as the 2nd argument; default = the six good-harness batches.
const B = process.argv[3] ? process.argv[3].split(',') : ['hard2.0-cooking-20261207','hard2.0x2-cooking-20261207','hard2.0-crafting-20261207','hard2.0x2-crafting-20261207','hard2.1-20261208','hard2.1x2-20261208'];
const fam = m => /haiku/i.test(m)?'haiku':/luna/i.test(m)?'gpt-luna':/grok/i.test(m)?'grok':/deepseek/i.test(m)?'deepseek':m;
const out = [];
for (const b of B) {
  const runs = readdirSync(`${root}/batches/${b}`).filter(x => /^2026/.test(x)).sort();
  const seen = {};
  for (const r of runs) {
    const cfg = JSON.parse(readFileSync(`${root}/batches/${b}/${r}/run_config.json`, 'utf8'));
    const model = fam(cfg.models_arg.split(',')[0]);
    const key = `${cfg.task}|${model}`; seen[key] = (seen[key] || 0) + 1;
    const run = loadRun(`${root}/batches/${b}/${r}`, root);
    const short = cfg.task.replace(/^multiagent_crafting_requires_ctable_/, '').replace(/_\d_with_plan.*/, '').replace(/^multiagent_cooking_(6_agents_|2_1_)/, '');
    out.push({ batch: b, run: r, dir: `${root}/batches/${b}/${r}`, task: cfg.task, short, model, rep: seen[key], agents: cfg.agent_count, success: run.success, duration_s: cfg.duration_s ?? run.duration_s, task_def: cfg.task_def,
      code_hash: cfg.code_hash, totals: { cost: run.totals.cost, in: run.totals.input_tokens, out: run.totals.output_tokens, cached: run.totals.cached_tokens, calls: run.totals.llm_calls } });
  }
}
writeFileSync(process.argv[2], JSON.stringify(out));
console.log(out.length, out.filter(r=>r.success).length);
process.exit(0);
