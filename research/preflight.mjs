// Preflight: one tiny request per distinct model in the given profiles, made after loading the
// agent's module graph (so the environment matches the real agent process). Exit 1 on any failure.
//   node research/preflight.mjs profile1.json [profile2.json ...]
import { readFileSync } from 'fs';
await import('../src/agent/agent.js');
const { selectAPI, createModel } = await import('../src/models/_model_map.js');
const seen = new Set(); let bad = 0;
for (const f of process.argv.slice(2)) {
  const spec = JSON.parse(readFileSync(f, 'utf8')).model;
  const key = JSON.stringify(spec); if (seen.has(key)) continue; seen.add(key);
  const name = typeof spec === 'string' ? spec : spec.model;
  try {
    const m = createModel(selectAPI(structuredClone(spec)));
    const out = await m.sendRequest([{ role: 'user', content: 'Reply with exactly: pong' }], 'You are a connectivity test.');
    const ok = /pong/i.test(out || '');
    console.log(`preflight ${name}: ${ok ? 'ok' : 'FAILED -> ' + JSON.stringify(out)}`);
    if (!ok) bad++;
  } catch (e) { console.log(`preflight ${name}: FAILED -> ${e.message}`); bad++; }
}
process.exit(bad ? 1 : 0);
