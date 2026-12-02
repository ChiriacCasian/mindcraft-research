// AI judges: settings page (#/judges) and the judges panel on run pages.
const JAPI = '/api/judges';
const japi = async (u, body, method) => {
  const r = await fetch(JAPI + u, body === undefined && !method ? {} : { method: method || 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body ?? {}) });
  const j = await r.json(); if (!r.ok) throw new Error(j.error || r.statusText); return j;
};
const J = { cfg: null, saved: '', sel: null, models: [], runs: [], sources: [], agentNames: [], preview: null, previewRun: '', bulk: { q: '', missing: true, scope: 'this' } };
const J_TYPES = [['techtree', 'crafting'], ['construction', 'construction'], ['cooking', 'cooking']];
const jflash = (m, bad) => (typeof flash === 'function' ? flash(m, bad) : alert(m));
const abbr = name => String(name || '?').split(/[\s_-]+/).filter(Boolean).map(w => w[0].toUpperCase()).join('').slice(0, 3);
const scoreCls = s => s == null ? '' : s >= 7 ? 'ok' : s >= 4 ? 'warn' : 'bad';

// ================= settings page =================
async function renderJudges() {
  $('#crumb').textContent = 'AI judges';
  $('#app').innerHTML = '<div class="panel muted">Loading judges…</div>';
  try {
    const [cfg, models, runs] = await Promise.all([japi('/config'), japi('/models'), fetch('/api/runs').then(r => r.json())]);
    J.sources = cfg.sources; J.agentNames = cfg.agent_names;
    J.cfg = { auto_run: cfg.auto_run, judges: cfg.judges.map(({ hash, ...j }) => j) };
    J.saved = JSON.stringify(J.cfg); J.models = models;
    J.runs = runs.filter(r => !r.error && r.status !== 'running').sort((a, b) => String(b.started || '').localeCompare(String(a.started || '')));
    if (!J.sel || !J.cfg.judges.some(j => j.id === J.sel)) J.sel = J.cfg.judges[0]?.id || null;
    if (!J.previewRun) J.previewRun = J.runs.find(r => !/(^|\/)_/.test(r.id))?.id || '';
    drawJudges();
  } catch (e) { $('#app').innerHTML = `<div class="panel bad">Could not load judges: ${esc(e.message)}</div>`; }
}
const dirty = () => JSON.stringify(J.cfg) !== J.saved;
const curJudge = () => J.cfg.judges.find(j => j.id === J.sel);
const priceOf = alias => J.models.find(m => m.alias === alias)?.price;

function drawJudges() {
  const j = curJudge();
  $('#app').innerHTML = `
    <div class="panel"><h2>AI judges ${tip('j.page')} <span class="hint">LLM evaluators that read a finished run and return a score, label and explanation</span>
      <span style="flex:1"></span>
      <label class="chk"><input type="checkbox" id="j-auto" ${J.cfg.auto_run ? 'checked' : ''}> run automatically at the end of every run</label> ${tip('j.auto')}
      <button class="btn primary" id="j-save" ${dirty() ? '' : 'disabled'}>${dirty() ? 'save changes' : 'saved'}</button>
      ${dirty() ? '<button class="btn ghost" id="j-discard">discard</button>' : ''}</h2>
      <p class="note">Results are stored in each run's <span class="mono">judges/</span> folder and shown on the run page, where every report has a ⟳ button to run it again (that also works for older runs).</p>
    </div>
    <div class="judges-grid">
      <div class="panel j-list">
        <h2>Judges <span style="flex:1"></span><button class="btn sm" id="j-add">+ new judge</button></h2>
        ${J.cfg.judges.map(x => `<div class="j-item ${x.id === J.sel ? 'on' : ''}" data-sel="${esc(x.id)}">
            <div><b>${esc(x.name)}</b> ${x.enabled ? '' : '<span class="chip">off</span>'}</div>
            <div class="note mono">${esc(x.id)} · ${esc(x.model)} · ${Object.keys(x.sources || {}).length} sources${x.labels?.length ? ' · ' + x.labels.length + ' labels' : ''}</div></div>`).join('') || '<p class="muted">No judges yet.</p>'}
      </div>
      <div id="j-edit">${j ? editorHTML(j) : '<div class="panel muted">Add a judge to start.</div>'}</div>
    </div>`;
  bindJudges();
}

function editorHTML(j) {
  const n = J.cfg.judges.filter(x => x.id === j.id).length;
  const p = priceOf(j.model);
  const estTok = Math.round(j.max_total_chars / 4);
  return `
    <div class="panel"><h2>${esc(j.name)} <span class="hint mono">${esc(j.id)}</span><span style="flex:1"></span>
        <button class="btn sm" id="j-dup">duplicate</button><button class="btn sm" id="j-del">delete</button></h2>
      <div class="form-grid">
        <label><span>name</span><input type="text" data-f="name" value="${esc(j.name)}"></label>
        <label><span>id ${tip('j.id')}</span><input type="text" data-f="id" value="${esc(j.id)}" class="mono"></label>
        <label><span>model ${tip('j.model')}</span><select data-f="model">${J.models.map(m => `<option value="${esc(m.alias)}" ${m.alias === j.model ? 'selected' : ''}>${esc(m.alias)}${m.price ? ` · $${m.price.input}/$${m.price.output}` : ''}</option>`).join('')}</select></label>
        <label><span>enabled ${tip('j.enabled')}</span><span><label class="chk"><input type="checkbox" data-f="enabled" ${j.enabled ? 'checked' : ''}> run automatically and with "run all judges"</label></span></label>
        <label><span>score ${tip('j.score')}</span><span><label class="chk"><input type="checkbox" data-f="score" ${j.score !== false ? 'checked' : ''}> ask for a 0–10 score</label></span></label>
        <label><span>labels ${tip('j.labels')}</span><input type="text" data-f="labels" value="${esc((j.labels || []).join(', '))}" placeholder="free label (empty)"></label>
        <label><span>only task types ${tip('j.types')}</span><span>${J_TYPES.map(([v, l]) => `<label class="chk"><input type="checkbox" data-type="${v}" ${(j.filters?.types || []).includes(v) ? 'checked' : ''}> ${l}</label>`).join('')}</span></label>
        <label><span>only outcomes ${tip('j.outcomes')}</span><select data-f="outcomes">${[['all', 'all runs'], ['failure', 'failed runs'], ['success', 'successful runs']].map(([v, l]) => `<option value="${v}" ${(j.filters?.outcomes || 'all') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label><span>context budget (chars) ${tip('j.budget')}</span><span><input type="number" min="2000" step="10000" data-f="max_total_chars" value="${j.max_total_chars}" style="width:120px"> <span class="note">≈ ${Math.round(estTok / 1000)}k tokens${p ? ` · at most ≈ ${fmtCost((estTok * p.input + 1500 * p.output) / 1e6)} per run` : ''}</span></span></label>
        <label class="span2"><span>prompt ${tip('j.prompt')} <span class="note">what to judge and how to score/label it; the output format and the evidence are added automatically</span></span>
          <textarea data-f="prompt" rows="12" class="mono">${esc(j.prompt)}</textarea></label>
      </div>
      ${n > 1 ? '<p class="bad">Two judges share this id; change one.</p>' : ''}
    </div>
    <div class="panel"><h2>Context ${tip('j.sources')} <span class="hint">what is injected into this judge's prompt; per-agent sources can be limited to some agents</span></h2>
      <table class="j-src"><colgroup><col style="width:27%"><col style="width:27%"><col style="width:10%"><col></colgroup>
        <tr><th>source</th><th>agents</th><th>max chars</th><th>options</th></tr>
        ${J.sources.map(s => sourceRow(j, s)).join('')}
      </table>
    </div>
    <div class="panel"><h2>Try it ${tip('j.preview')}</h2>
      <div class="filters"><label>run <select id="j-prun" style="max-width:520px">${J.runs.slice(0, 400).map(r => `<option value="${esc(r.id)}" ${r.id === J.previewRun ? 'selected' : ''}>${esc(fmtTime(r.started))} · ${esc(r.task)} · ${esc(uniq(r.models || []).map(shortModel).join('+'))} · ${esc(r.outcome || '')}</option>`).join('')}</select></label>
        <button class="btn" id="j-prev">preview context</button>
        <button class="btn primary" id="j-runone" title="runs the saved version of this judge">run on this run</button>
        <a class="btn sm" id="j-open" href="#/run/${encodeURIComponent(J.previewRun)}">open run</a></div>
      <div id="j-prev-out">${J.preview ? previewHTML(J.preview) : ''}</div>
    </div>
    <div class="panel"><h2>Run on many runs ${tip('j.bulk')}</h2>
      <div class="filters">
        <label>runs matching <input type="search" id="j-bq" value="${esc(J.bulk.q)}" placeholder="task, model, batch or id (empty = all)" style="width:280px"></label>
        <label class="chk"><input type="checkbox" id="j-bmiss" ${J.bulk.missing ? 'checked' : ''}> only runs without a current result</label>
        <label>judges <select id="j-bscope"><option value="this" ${J.bulk.scope === 'this' ? 'selected' : ''}>this judge</option><option value="enabled" ${J.bulk.scope === 'enabled' ? 'selected' : ''}>all enabled judges</option></select></label>
        <label class="chk"><input type="checkbox" id="j-bexcl"> include excluded runs (<span class="mono">_</span> folders)</label>
        <button class="btn primary" id="j-bgo">run</button> <span id="j-bcount" class="note"></span>
      </div>
    </div>`;
}

function sourceRow(j, s) {
  const v = j.sources?.[s.id] || {};
  const on = !!v.on;
  const agents = v.agents?.length ? v.agents : null;
  const opts = Object.entries(s.opts || {}).map(([k, d]) => {
    const val = v[k] ?? d;
    if (typeof d === 'boolean') return `<label class="chk"><input type="checkbox" data-src="${s.id}" data-opt="${k}" ${val ? 'checked' : ''} ${on ? '' : 'disabled'}> ${k === 'received' ? 'include messages sent to them' : k}</label>`;
    if (k === 'part') return `<label>keep <select data-src="${s.id}" data-opt="part" ${on ? '' : 'disabled'}>${['head', 'tail', 'middle'].map(p => `<option ${val === p ? 'selected' : ''}>${p}</option>`).join('')}</select></label>`;
    return `<label>${k.replace(/_/g, ' ')} <input type="number" min="50" step="50" data-src="${s.id}" data-opt="${k}" value="${val}" style="width:80px" ${on ? '' : 'disabled'}></label>`;
  }).join(' ');
  return `<tr class="${on ? '' : 'off'}">
    <td><label class="chk"><input type="checkbox" data-src="${s.id}" data-opt="on" ${on ? 'checked' : ''}> <b>${esc(s.label)}</b></label> <span class="i" data-tip="${esc(s.desc)}">i</span></td>
    <td>${s.perAgent ? `<span class="agent-pick">${J.agentNames.map(a => `<button type="button" class="ab ${!agents || agents.includes(a) ? 'on' : ''}" data-src="${s.id}" data-agent="${a}" ${on ? '' : 'disabled'}>${a}</button>`).join('')}</span> <span class="note">${agents ? '' : 'all'}</span>` : '<span class="note">run-wide</span>'}</td>
    <td><input type="number" min="200" step="1000" data-src="${s.id}" data-opt="max" value="${v.max || s.max}" style="width:90px" ${on ? '' : 'disabled'}></td>
    <td>${opts}</td></tr>`;
}

function previewHTML(p) {
  return `<div class="note" style="margin:8px 0">≈ <b>${Math.round(p.est_tokens / 1000)}k</b> input tokens${p.est_cost != null ? ` · ≈ <b>${fmtCost(p.est_cost)}</b> per run with ${esc(p.model)}` : ''}</div>
    <table class="j-sec"><tr><th>source</th><th class="num">chars sent</th><th class="num">available</th><th></th></tr>
    ${p.sections.map(s => `<tr><td>${esc(s.label)}${s.agents ? ` <span class="note">${esc(s.agents.join(', '))}</span>` : ''}</td><td class="num">${s.chars.toLocaleString()}</td><td class="num">${s.full.toLocaleString()}</td><td>${s.truncated ? '<span class="warn">truncated</span>' : ''}</td></tr>`).join('')}</table>
    <details style="margin-top:8px"><summary>full prompt sent to the judge</summary><pre class="j-ctx">${esc('SYSTEM:\n' + p.system + '\n\nUSER:\n' + p.user)}</pre></details>`;
}

function bindJudges() {
  const j = curJudge();
  const redraw = () => { const y = window.scrollY; drawJudges(); window.scrollTo(0, y); };
  $('#j-auto').onchange = e => { J.cfg.auto_run = e.target.checked; redraw(); };
  $('#j-save').onclick = async () => {
    try { const c = await japi('/config', J.cfg, 'PUT'); J.cfg = c; J.saved = JSON.stringify(c); if (!c.judges.some(x => x.id === J.sel)) J.sel = c.judges[0]?.id; jflash('Judges saved'); redraw(); }
    catch (e) { jflash('Not saved: ' + e.message, true); }
  };
  $('#j-discard') && ($('#j-discard').onclick = () => { J.cfg = JSON.parse(J.saved); redraw(); });
  document.querySelectorAll('[data-sel]').forEach(el => el.onclick = () => { J.sel = el.dataset.sel; J.preview = null; redraw(); });
  $('#j-add').onclick = () => {
    let id = 'new-judge', k = 2; while (J.cfg.judges.some(x => x.id === id)) id = `new-judge-${k++}`;
    J.cfg.judges.push({ id, name: 'New judge', enabled: false, model: 'opus', score: true, labels: [], filters: { types: [], outcomes: 'all' }, max_total_chars: 120000,
      prompt: 'Describe what this judge should evaluate, how to score it from 0 to 10, and (optionally) which label to pick.',
      sources: { task: { on: true }, outcome: { on: true }, conversation: { on: true } } });
    J.sel = id; J.preview = null; redraw();
  };
  if (!j) return;
  const edit = el => {
    const f = el.dataset.f;
    if (f === 'enabled' || f === 'score') j[f] = el.checked;
    else if (f === 'labels') j.labels = el.value.split(',').map(s => s.trim()).filter(Boolean);
    else if (f === 'outcomes') j.filters = { ...(j.filters || {}), outcomes: el.value };
    else if (f === 'max_total_chars') j.max_total_chars = +el.value || 120000;
    else if (f === 'id') { const nid = el.value.trim(); j.id = nid; J.sel = nid; }
    else j[f] = el.value;
  };
  document.querySelectorAll('#j-edit [data-f]').forEach(el => {
    const live = el.tagName === 'TEXTAREA' || el.type === 'text' || el.type === 'number';
    el.oninput = () => { edit(el); if (!live) redraw(); else { $('#j-save').disabled = !dirty(); $('#j-save').textContent = dirty() ? 'save changes' : 'saved'; } };
    el.onchange = () => { edit(el); redraw(); };
  });
  document.querySelectorAll('#j-edit [data-type]').forEach(el => el.onchange = () => {
    j.filters = { ...(j.filters || {}), types: [...document.querySelectorAll('#j-edit [data-type]:checked')].map(x => x.dataset.type) }; redraw();
  });
  document.querySelectorAll('#j-edit [data-src][data-opt]').forEach(el => el.onchange = () => {
    const sid = el.dataset.src, opt = el.dataset.opt;
    j.sources = j.sources || {};
    const v = j.sources[sid] = j.sources[sid] || {};
    if (opt === 'on') { if (el.checked) v.on = true; else delete j.sources[sid]; }
    else if (el.type === 'checkbox') v[opt] = el.checked;
    else if (el.type === 'number') v[opt] = +el.value;
    else v[opt] = el.value;
    J.preview = null; redraw();
  });
  document.querySelectorAll('#j-edit [data-agent]').forEach(el => el.onclick = () => {
    const v = j.sources[el.dataset.src];
    const cur = v.agents?.length ? v.agents.slice() : J.agentNames.slice();
    const a = el.dataset.agent;
    const next = cur.includes(a) ? cur.filter(x => x !== a) : [...cur, a];
    if (!next.length) return jflash('Keep at least one agent, or switch the source off', true);
    if (next.length === J.agentNames.length) delete v.agents; else v.agents = J.agentNames.filter(x => next.includes(x));
    J.preview = null; redraw();
  });
  $('#j-dup').onclick = () => {
    const c = JSON.parse(JSON.stringify(j)); let id = j.id + '-copy', k = 2; while (J.cfg.judges.some(x => x.id === id)) id = `${j.id}-copy${k++}`;
    c.id = id; c.name = j.name + ' (copy)'; c.enabled = false; J.cfg.judges.push(c); J.sel = id; redraw();
  };
  $('#j-del').onclick = () => { if (!confirm(`Delete judge "${j.name}"? Existing reports in runs stay on disk.`)) return; J.cfg.judges = J.cfg.judges.filter(x => x !== j); J.sel = J.cfg.judges[0]?.id; redraw(); };
  $('#j-prun').onchange = e => { J.previewRun = e.target.value; J.preview = null; $('#j-open').href = '#/run/' + encodeURIComponent(J.previewRun); $('#j-prev-out').innerHTML = ''; };
  $('#j-prev').onclick = async () => {
    $('#j-prev-out').innerHTML = '<p class="muted">Building context…</p>';
    try { J.preview = await japi('/preview', { judge: j, run_id: J.previewRun }); $('#j-prev-out').innerHTML = previewHTML(J.preview); }
    catch (e) { $('#j-prev-out').innerHTML = `<p class="bad">${esc(e.message)}</p>`; }
  };
  $('#j-runone').onclick = async () => {
    if (dirty()) return jflash('Save your changes first: runs use the saved judges', true);
    try { await japi('/run', { run_ids: [J.previewRun], judge_ids: [j.id] }); jflash('Judge started; opening the run'); location.hash = '#/run/' + encodeURIComponent(J.previewRun); }
    catch (e) { jflash(e.message, true); }
  };
  const bulkRuns = () => {
    const q = J.bulk.q.toLowerCase(), excl = $('#j-bexcl')?.checked;
    const ids = J.bulk.scope === 'this' ? [j.id] : J.cfg.judges.filter(x => x.enabled).map(x => x.id);
    return J.runs.filter(r => (excl || !/(^|\/)_/.test(r.id)) && (!q || JSON.stringify([r.id, r.task, r.models, r.batch]).toLowerCase().includes(q))
      && (!J.bulk.missing || ids.some(id => !(r.judges || []).some(x => x.id === id && x.ok && !x.stale))));
  };
  const count = () => { const n = bulkRuns().length; const p = priceOf(j.model); $('#j-bcount').textContent = `${n} run${n === 1 ? '' : 's'}${p && J.bulk.scope === 'this' ? ` · at most ≈ ${fmtCost(n * (j.max_total_chars / 4 * p.input + 1500 * p.output) / 1e6)}` : ''}`; };
  $('#j-bq').oninput = e => { J.bulk.q = e.target.value; count(); };
  $('#j-bmiss').onchange = e => { J.bulk.missing = e.target.checked; count(); };
  $('#j-bscope').onchange = e => { J.bulk.scope = e.target.value; count(); };
  $('#j-bexcl').onchange = count;
  count();
  $('#j-bgo').onclick = async () => {
    if (dirty()) return jflash('Save your changes first: runs use the saved judges', true);
    const runs = bulkRuns(); if (!runs.length) return jflash('No runs match', true);
    const ids = J.bulk.scope === 'this' ? [j.id] : J.cfg.judges.filter(x => x.enabled).map(x => x.id);
    if (!confirm(`Run ${ids.length} judge(s) on ${runs.length} run(s)? They run one run at a time in the background.`)) return;
    try { const r = await japi('/run', { run_ids: runs.map(x => x.id), judge_ids: ids }); jflash(`Started: ${r.runs} runs × ${r.judges.length} judges`); }
    catch (e) { jflash(e.message, true); }
  };
}

// ================= run page panel =================
// The panel is only rebuilt when its content changes (polling while judges run would otherwise re-render it every
// few seconds, collapsing opened sections and shifting the page). JR[runId] keeps the last content and which
// sections are open, so the run page's own 15 s refresh can redraw it at the same height straight away.
let judgePoll = null;
const JR = {};
function judgesPlaceholder(runId) {
  const c = JR[runId];
  return c ? `<div class="panel" id="run-judges" data-key="${esc(c.key)}">${c.html}</div>` : '<div class="panel" id="run-judges"><h2>AI judges</h2><p class="muted">Loading…</p></div>';
}
async function drawRunJudges(runId) {
  const el = $('#run-judges'); if (!el) return;
  clearTimeout(judgePoll);
  let cfg, res;
  try { [cfg, res] = await Promise.all([japi('/config'), japi('/results?run_id=' + encodeURIComponent(runId))]); }
  catch (e) { el.innerHTML = `<h2>AI judges</h2><p class="bad">${esc(e.message)}</p>`; return; }
  if (!el.isConnected) return;
  const poll = () => { if (res.pending.length) judgePoll = setTimeout(() => { if (location.hash === '#/run/' + encodeURIComponent(runId)) drawRunJudges(runId); }, 4000); };
  const key = JSON.stringify([cfg.judges.map(j => [j.id, j.enabled, j.name, j.model, j.hash]), res.results.map(r => [r.judge_id, r.ended, r.ok, r.stale]), res.pending]);
  if (el.dataset.key === key && el.dataset.bound === '1') return poll();
  const st = JR[runId] ??= { open: new Set(), ctx: new Set() };
  const byId = Object.fromEntries(res.results.map(r => [r.judge_id, r]));
  const rows = cfg.judges.filter(j => j.enabled || byId[j.id] || res.pending.includes(j.id))
    .concat(res.results.filter(r => !cfg.judges.some(j => j.id === r.judge_id)).map(r => ({ id: r.judge_id, name: r.name + ' (deleted judge)', model: r.model, removed: true })));
  const card = j => {
    const r = byId[j.id], pending = res.pending.includes(j.id);
    const status = pending ? '<span class="chip warn">running…</span>' : !r ? '<span class="chip">not run yet</span>'
      : !r.ok ? `<span class="chip bad" title="${esc(r.error)}">error</span>` : r.stale ? `<span class="chip warn" title="the judge's prompt, model or context changed since this report">outdated</span>` : '';
    const head = `<div class="jr-head"><b>${esc(j.name)}</b> <span class="note mono">${esc(r?.model || j.model)}</span> ${status}
      ${r?.ok && r.score != null ? `<span class="jr-score ${scoreCls(r.score)}">${(+r.score).toFixed(r.score % 1 ? 1 : 0)}<small>/10</small></span>` : ''}
      ${r?.ok && r.label ? `<span class="chip jr-label">${esc(r.label)}</span>` : ''}
      <span style="flex:1"></span>
      ${r ? `<span class="note">${esc(fmtTime(r.ended))}${r.usage ? ' · ' + fmtCost(r.usage.cost) : ''}</span>` : ''}
      ${j.removed || pending ? '' : `<button class="btn sm" data-jrun="${esc(j.id)}" title="${r ? 'run this judge again on this run' : 'run this judge on this run'}">${r ? '⟳ refresh' : '▶ run judge'}</button>`}</div>`;
    if (!r) return `<div class="jr">${head}</div>`;
    if (!r.ok) return `<div class="jr">${head}<p class="bad mono" style="white-space:pre-wrap">${esc(r.error)}</p>${r.raw ? `<details><summary class="muted">raw response</summary><pre class="j-ctx">${esc(r.raw)}</pre></details>` : ''}</div>`;
    const trunc = (r.context?.sections || []).filter(s => s.truncated).map(s => s.id);
    return `<div class="jr">${head}
      <p class="jr-sum">${esc(r.summary)}</p>
      <details data-jd="${esc(j.id)}" ${st.open.has(j.id) ? 'open' : ''}><summary class="muted">reasoning, evidence and context</summary>
        <div class="jr-reason">${esc(r.reasoning).replace(/\n/g, '<br>')}</div>
        ${r.evidence?.length ? `<table class="jr-ev">${r.evidence.map(e => `<tr><td class="mono">${esc(e.time || '')}</td><td><b>${esc(e.agent || '')}</b></td><td>${esc(e.quote)}</td></tr>`).join('')}</table>` : ''}
        <p class="note">${r.context ? `≈ ${Math.round(r.context.est_tokens / 1000)}k tokens in · ${(r.usage?.output_tokens ?? 0).toLocaleString()} out` : ''}${trunc.length ? ` · truncated: ${esc(trunc.join(', '))}` : ''}
          · <a href="#" data-jctx="${esc(j.id)}">show the exact context sent</a></p>
        <pre class="j-ctx" id="jctx-${esc(j.id)}" hidden></pre>
      </details></div>`;
  };
  const html = `<h2>AI judges ${tip('run.judges')} <span style="flex:1"></span>
      <button class="btn sm" id="jr-all" ${res.pending.length ? 'disabled' : ''}>⟳ run all enabled judges</button> <a class="btn sm" href="#/judges">configure</a></h2>
    ${rows.length ? rows.map(card).join('') : '<p class="muted">No judges enabled. <a href="#/judges">Configure judges</a>.</p>'}`;
  st.key = key; st.html = html;
  el.innerHTML = html; el.dataset.key = key; el.dataset.bound = '1';
  el.querySelectorAll('details[data-jd]').forEach(d => d.ontoggle = () => { d.open ? st.open.add(d.dataset.jd) : st.open.delete(d.dataset.jd); });
  const start = async ids => {
    try { await japi('/run', { run_ids: [runId], judge_ids: ids }); drawRunJudges(runId); }
    catch (e) { jflash(e.message, true); }
  };
  el.querySelectorAll('[data-jrun]').forEach(b => b.onclick = () => start([b.dataset.jrun]));
  $('#jr-all') && ($('#jr-all').onclick = () => start(cfg.judges.filter(j => j.enabled).map(j => j.id)));
  el.querySelectorAll('[data-jctx]').forEach(a => a.onclick = async ev => {
    ev.preventDefault();
    const pre = $('#jctx-' + CSS.escape(a.dataset.jctx));
    if (!pre.hidden) { pre.hidden = true; st.ctx.delete(a.dataset.jctx); return; }
    const r = await japi(`/context?run_id=${encodeURIComponent(runId)}&judge_id=${encodeURIComponent(a.dataset.jctx)}`);
    pre.textContent = r.text || '(context file not found)'; pre.hidden = false; st.ctx.add(a.dataset.jctx);
  });
  // re-show context boxes that were open before the rebuild
  for (const id of st.ctx) el.querySelector(`[data-jctx="${CSS.escape(id)}"]`)?.click();
  poll();
}

// compact chips for the runs table
function judgeChips(r) {
  return (r.judges || []).filter(x => x.ok).map(x => `<span class="chip jchip ${x.stale ? 'stale' : ''}" title="${esc(x.name)}${x.label ? ': ' + esc(x.label) : ''}${x.stale ? ' (outdated)' : ''}">${esc(abbr(x.name))}${x.score != null ? ` <b class="${scoreCls(x.score)}">${(+x.score).toFixed(x.score % 1 ? 1 : 0)}</b>` : ''}${x.label && x.score == null ? ` ${esc(String(x.label).slice(0, 10))}` : ''}</span>`).join('');
}
