// Launcher page (#/launch): pick a task, edit it, configure agents/models/settings, queue runs.
// Uses helpers defined in index.html ($, esc, fmtDur, fmtCost, fmtTime, shortModel, uniq, refreshTimer).
const API = '/api/launcher';
const jget = async u => { const r = await fetch(API + u); const j = await r.json(); if (!r.ok) throw new Error(j.error || r.statusText); return j; };
const jpost = async (u, body, method = 'POST') => { const r = await fetch(API + u, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) }); const j = await r.json(); if (!r.ok) throw new Error(j.error || r.statusText); return j; };
const clone = o => JSON.parse(JSON.stringify(o ?? null));
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('launch.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('launch.' + k, JSON.stringify(v)); } catch {} } };

// research/tasks/focus.json: the focus tasks with the cake inventory fixed and longer timeouts (same as run_batch.sh)
const FOCUS = [
  ['research/tasks/focus.json', 'multiagent_crafting_cake_fixed_inventory__depth_0', 'cake'],
  ['research/tasks/focus.json', 'multiagent_crafting_compass_partial_plan_requires_ctable__depth_0', 'compass'],
  ['research/tasks/focus.json', 'church_three_agents', 'church ×3'],
];
// Mindcraft settings exposed in the form (anything else goes in the extra JSON box).
const SETTING_FIELDS = [
  ['max_messages', 'num', 'messages kept in context'], ['num_examples', 'num', 'few-shot examples in prompt'],
  ['relevant_docs_count', 'num', 'code docs in prompt (-1 = all)'], ['max_commands', 'num', 'consecutive commands per response (-1 = no limit)'],
  ['code_timeout_mins', 'num', 'max minutes for generated code (-1 = none)'], ['spawn_timeout', 'num', 'seconds allowed to spawn'],
  ['block_place_delay', 'num', 'ms between block placements in code'], ['show_command_syntax', ['full', 'shortened', 'none'], 'command docs detail'],
  ['base_profile', ['survival', 'assistant', 'creative', 'god_mode'], 'base behaviour profile'], ['language', 'text', 'translate chat to/from'],
  ['narrate_behavior', 'bool', 'chat automatic actions'], ['chat_bot_messages', 'bool', 'agent-to-agent messages also in public chat'],
  ['chat_ingame', 'bool', 'responses shown in Minecraft chat'], ['load_memory', 'bool', 'load memory from previous session'],
  ['log_all_prompts', 'bool', 'log every full prompt to file'], ['allow_vision', 'bool', 'screenshots to vision model'],
];

let L = {
  files: [], file: store.get('file', FOCUS[2][0]), tasks: [], q: '', type: '', agents: '', sel: null, task: null, draft: null,
  models: [], settings: null, runs: [], openLog: null, preview: null, err: null,
  form: { mode: 'per', agents: [], sweep: [], repeats: 1, batch: '', slot: '', insecure: true, blocked: 'default', blockedCustom: '', extra: {}, extraJSON: '{}' },
};

async function renderLaunch(params = new URLSearchParams()) {
  $('#crumb').innerHTML = 'configure and queue runs';
  $('#app').innerHTML = `
    <div class="launch-grid">
      <div class="l-left"><div class="panel" id="l-browser"><h2>Tasks</h2><p class="muted">Loading…</p></div><div class="panel" id="l-past" style="display:none"></div></div>
      <div id="l-config"><div class="panel muted">Select a task on the left.</div></div>
    </div>
    <div class="panel" id="l-queue"><h2>Queue</h2></div>`;
  [L.files, L.models, L.settings, L.commands, L.runs] = await Promise.all([jget('/task-files'), jget('/models'), jget('/settings'), jget('/commands').catch(() => []), fetch('/api/runs').then(r => r.json()).then(rs => rs.filter(r => !String(r.id).startsWith('_') && !String(r.id).includes('/_')))]);
  if (!L.files.some(f => f.file === L.file)) L.file = L.files[0]?.file;
  if (params.get('clone')) await loadClone(params.get('clone'));
  else if (params.get('task') && L.files.some(f => f.file === params.get('file'))) {
    // opened from a task link (e.g. the task x model grid): that task, with its file, selected; the rest is up to you
    await loadFile(params.get('file'), false);
    if (L.tasks.some(t => t.id === params.get('task'))) await selectTask(params.get('task'));
    else flash(`Task ${params.get('task')} is not in ${params.get('file')}`, true);
  }
  else { if (params.get('task')) flash(`Task file ${params.get('file')} not found`, true);
    await loadFile(L.file, false); const last = store.get('task', null); if (last && last.file === L.file && L.tasks.some(t => t.id === last.id)) await selectTask(last.id); else if (L.tasks.length === 1) await selectTask(L.tasks[0].id); }
  drawBrowser(); drawQueue();
  refreshTimer = setInterval(drawQueue, 3000);
}

// ---------------- task browser ----------------
async function loadFile(file, draw = true) {
  L.file = file; store.set('file', file);
  L.tasks = await jget('/tasks?file=' + encodeURIComponent(file));
  if (draw) drawBrowser();
}
function drawBrowser() {
  const el = $('#l-browser'); if (!el) return;
  const groups = {};
  for (const f of L.files) { const d = f.file.split('/').slice(0, -1).join('/'); (groups[d] ??= []).push(f); }
  const rows = L.tasks.filter(t => !L.q || (t.id + ' ' + t.goal + ' ' + JSON.stringify(t.target)).toLowerCase().includes(L.q.toLowerCase()));
  el.innerHTML = `<h2>Tasks ${tip('l.tasks')} <span class="hint">${rows.length} of ${L.tasks.length} in this file</span></h2>
    <div class="filters">
      <span class="muted">quick ${tip('l.quick')}</span>${FOCUS.map(([f, id, l]) => `<button class="btn sm" data-focus="${esc(f)}|${esc(id)}">${esc(l)}</button>`).join('')}
    </div>
    <div class="filters">
      <select id="lb-file" style="max-width:100%;flex:1">${Object.entries(groups).map(([d, fs]) => `<optgroup label="${esc(d)}">${fs.map(f => `<option value="${esc(f.file)}" ${f.file === L.file ? 'selected' : ''}>${esc(f.file.split('/').pop())} — ${f.count} tasks, ${esc(f.types.join('/'))}, ${f.agents.join('/')} agents</option>`).join('')}</optgroup>`).join('')}</select>
    </div>
    <div class="filters">
      <input type="search" id="lb-q" placeholder="search all task files: id / goal / target…" value="${esc(L.q)}" style="flex:1">
    </div>
    <div class="scroll" style="max-height:560px;overflow-y:auto"><table class="tasks" id="t-tasks">
      <tr><th>task</th><th>type</th><th class="num">agents</th><th class="num">timeout</th><th>target</th><th class="num">past runs</th></tr>
      ${rows.map(t => { const past = L.runs.filter(r => r.task === t.id).length; return `<tr class="click ${t.id === L.sel ? 'sel' : ''}" data-id="${esc(t.id)}">
        <td class="wrap" title="${esc(t.goal)}">${wrapTask(t.id)}</td><td>${esc(t.type)}</td><td class="num">${t.agent_count}</td>
        <td class="num">${t.timeout ?? '–'}</td><td class="wrap muted">${esc(t.has_blueprint ? 'blueprint' : typeof t.target === 'object' ? JSON.stringify(t.target) : t.target ?? '')}</td>
        <td class="num">${past || ''}</td></tr>`; }).join('') || '<tr><td colspan="6" class="muted">no tasks match</td></tr>'}
    </table></div>
    <div id="lb-other"></div>`;
  // Matches in other task files, for the search box or the task column's filter (whichever has text).
  (TBL.tasks ??= { sort: null, dir: 1, filters: {} }).onApply = (active, shown) => {
    const colQ = (active.find(([ci]) => +ci === 0) || [])[1] || '';
    crossSearch((L.q || colQ).trim(), shown);
  };
  smartTable($('#t-tasks'), 'tasks');
  $('#lb-file').onchange = e => { L.q = ''; if (TBL.tasks) TBL.tasks.filters = {}; loadFile(e.target.value); };
  $('#lb-q').oninput = e => { L.q = e.target.value; drawBrowser(); const i = $('#lb-q'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); };
  el.querySelectorAll('tr.click').forEach(tr => tr.onclick = () => selectTask(tr.dataset.id));
  el.querySelectorAll('[data-focus]').forEach(b => b.onclick = async () => { const [f, id] = b.dataset.focus.split('|'); if (f !== L.file) await loadFile(f); await selectTask(id); });
}

let crossTimer = null, crossLast = '';
function crossSearch(q, shownHere) {
  const el = $('#lb-other'); if (!el) return;
  clearTimeout(crossTimer);
  if (q.length < 2) { el.innerHTML = ''; crossLast = ''; return; }
  crossTimer = setTimeout(async () => {
    let hits = [];
    try { hits = await jget('/search?q=' + encodeURIComponent(q)); } catch {}
    const others = hits.filter(h => h.file !== L.file);
    crossLast = q;
    el.innerHTML = !others.length ? (shownHere ? '' : '<p class="note">No task matches in any other task file either.</p>')
      : `<h3 style="margin:10px 0 4px">${shownHere ? 'Also' : 'Found'} in other task files <span class="hint">${others.length}${others.length >= 80 ? '+' : ''} · click to open</span></h3>
        <table class="tasks">${others.map(h => `<tr class="click" data-xfile="${esc(h.file)}" data-xid="${esc(h.id)}"><td class="wrap">${wrapTask(h.id)}</td><td class="muted wrap">${esc(h.file)}</td><td>${esc(h.type)}</td><td class="num">${h.agent_count}</td><td class="num">${h.timeout ?? '–'}</td></tr>`).join('')}</table>`;
    el.querySelectorAll('[data-xfile]').forEach(tr => tr.onclick = async () => {
      L.q = ''; if (TBL.tasks) TBL.tasks.filters = {};
      await loadFile(tr.dataset.xfile); await selectTask(tr.dataset.xid);
    });
  }, 250);
}

async function selectTask(id, keepForm = false) {
  L.sel = id; L.preview = null; L.err = null;
  store.set('task', { file: L.file, id });
  L.task = await jget(`/task?file=${encodeURIComponent(L.file)}&id=${encodeURIComponent(id)}`);
  L.draft = clone(L.task.def);
  if (!keepForm) {
    const n = L.draft.agent_count || 1;
    const prev = L.form.agents;
    const taskModels = Array.isArray(L.draft.models) ? L.draft.models : L.draft.models && typeof L.draft.models === 'object' ? Object.keys(L.draft.models).sort().map(k => L.draft.models[k]) : null;
    L.form.agents = Array.from({ length: n }, (_, i) => {
      const alias = taskModels?.[i] || prev[i]?.alias || prev[0]?.alias || 'claude-haiku-5-5';
      return prev[i]?.alias === alias ? prev[i] : { alias, spec: specFor(alias) };
    });
  }
  drawBrowser(); drawConfig();
}
const specFor = alias => clone(L.models.find(m => m.alias === alias)?.spec ?? alias);
const modelOf = spec => typeof spec === 'string' ? spec : spec?.model;
const priceTxt = alias => { const p = L.models.find(m => m.alias === alias)?.price; return p ? `$${p.input}/$${p.output}` : ''; };

async function loadClone(id) {
  try {
    const c = await jget('/clone?id=' + encodeURIComponent(id));
    if (!L.files.some(f => f.file === c.task_file)) throw new Error('task file not found: ' + c.task_file);
    await loadFile(c.task_file, false);
    L.form.agents = c.agents; L.form.mode = 'per'; L.form.extra = c.extra_settings || {}; L.form.extraJSON = '{}';
    for (const k of Object.keys(L.form.extra)) if (!SETTING_FIELDS.some(f => f[0] === k)) { const x = JSON.parse(L.form.extraJSON); x[k] = L.form.extra[k]; delete L.form.extra[k]; L.form.extraJSON = JSON.stringify(x, null, 1); }
    L.form.insecure = c.insecure_coding;
    if (c.blocked_actions) { const user = c.blocked_actions.filter(b => !(L.settings.blueprint_cmds.includes(b) && L.tasks.find(t => t.id === c.task_id)?.type !== 'construction')); L.form.blocked = user.length ? 'custom' : 'none'; L.form.blockedCustom = user.join(', '); }
    await selectTask(c.task_id, true);
    if (c.def) { L.draft = clone(c.def); drawConfig(); }
    flash(`Loaded configuration of run ${id}`);
  } catch (e) { flash('Could not load run: ' + e.message, true); await loadFile(L.file, false); }
}
function flash(msg, bad) { const d = document.createElement('div'); d.className = 'toast' + (bad ? ' bad' : ''); d.textContent = msg; document.body.appendChild(d); setTimeout(() => d.remove(), 4000); }

// ---------------- config ----------------
const isPerAgent = o => o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).length > 0 && Object.keys(o).every(k => /^\d+$/.test(k));
function changedKeys() {
  const a = L.task.def, b = L.draft;
  return uniq([...Object.keys(a), ...Object.keys(b)]).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
}
function drawConfig() {
  const el = $('#l-config'); if (!el || !L.task) return;
  const d = L.draft, n = d.agent_count || 1, bp = L.task.blueprint, names = L.settings.agent_names;
  const goalPer = isPerAgent(d.goal), invPer = isPerAgent(d.initial_inventory) || d.initial_inventory == null;
  const blockedPer = isPerAgent(d.blocked_actions) || d.blocked_actions == null;
  el.innerHTML = `
    <div class="panel"><h2>${esc(L.task.id)} ${tip('l.overview')} <span class="hint">${esc(L.file)}</span></h2>
      <div><span class="chip">${esc(d.type)}</span><span class="chip">${n} agent${n > 1 ? 's' : ''}</span>
      ${bp ? `<span class="chip">blueprint: ${bp.levels} levels, ${bp.blocks} blocks</span>` : ''}
      ${d.target ? `<span class="chip">target: ${esc(typeof d.target === 'object' ? JSON.stringify(d.target) : d.target)}</span>` : ''}
      <span id="l-modified"></span></div>
      ${bp ? `<details style="margin-top:6px"><summary class="muted">blueprint materials</summary><div style="margin-top:6px">${Object.entries(bp.materials).sort((x, y) => y[1] - x[1]).map(([m, c]) => `<span class="chip">${esc(m)} ${c}</span>`).join('')}</div></details>` : ''}
    </div>

    <div class="panel"><h2>Task <span class="hint">edits are saved as a separate override file; the original task file is never changed</span>
        <span style="flex:1"></span><button class="btn sm" id="l-reset">reset to original</button> ${tip('l.reset')}</h2>
      <div class="form-grid">
        <label><span>timeout (s) ${tip('l.timeout')}</span><span><input type="number" min="10" step="10" data-path="timeout" data-kind="num" value="${esc(d.timeout ?? '')}" placeholder="300 (default)" style="width:110px">
          ${[300, 600, 1000, 1800, 3600].map(s => `<button class="btn sm" data-timeout="${s}">${s % 60 ? s + 's' : (s / 60) + 'm'}</button>`).join('')}</span></label>
        <label><span>agent count ${tip('l.agentcount')}</span><span><input type="number" value="${n}" disabled style="width:70px"> <span class="note">change it in the raw JSON (goals/inventories must match)</span></span></label>
        ${'number_of_target' in d ? `<label><span>number of target ${tip('l.numtarget')}</span><input type="number" min="1" data-path="number_of_target" data-kind="num" value="${esc(d.number_of_target)}" style="width:90px"></label>` : ''}
        ${'target' in d && !bp ? `<label><span>target ${tip('l.target')}</span><input type="text" data-path="target" data-kind="${typeof d.target === 'string' ? 'text' : 'json'}" value="${esc(typeof d.target === 'string' ? d.target : JSON.stringify(d.target))}"></label>` : ''}
        <label class="span2"><span>conversation starter ${tip('l.conversation')}</span><textarea data-path="conversation" data-kind="text" rows="2">${esc(d.conversation ?? '')}</textarea></label>
        ${goalPer ? Array.from({ length: n }, (_, i) => `<label class="span2"><span>goal · ${esc(names[i])} (agent ${i}) ${i === 0 ? tip('l.goal') : ''}</span><textarea data-path="goal.${i}" data-kind="text" rows="2">${esc(d.goal?.[i] ?? '')}</textarea></label>`).join('')
          : `<label class="span2"><span>goal (all agents) ${tip('l.goal')}</span><textarea data-path="goal" data-kind="text" rows="2">${esc(d.goal ?? '')}</textarea></label>`}
      </div>
      <h3>Starting inventories ${tip('l.inventory')} ${invPer ? '' : '<span class="hint">(shared format)</span>'}</h3>
      <div class="inv-grid">${invPer ? Array.from({ length: n }, (_, i) => invEditor(String(i), names[i], d.initial_inventory?.[i] || {})).join('') : invEditor(null, 'all agents', d.initial_inventory || {})}</div>
      <h3>Per-agent blocked actions ${tip('l.blockedper')} <span class="hint">pick commands an agent can't use; hover a chip for what it does</span></h3>
      <div class="pick-grid">${blockedPer ? Array.from({ length: n }, (_, i) => `<div class="pick-wrap"><div class="pick-lab"><b>${esc(names[i])}</b> <span class="muted">#${i}</span></div>${cmdPicker('blocked_actions.' + i, d.blocked_actions?.[i] || [])}</div>`).join('')
        : `<div class="pick-wrap span2"><div class="pick-lab"><b>all agents</b></div>${cmdPicker('blocked_actions', d.blocked_actions || [])}</div>`}</div>
      <details style="margin-top:10px" id="l-raw-d"><summary>raw task JSON ${tip('l.raw')} <span class="hint">everything else (recipes, missing_items, agent_count, …); blueprint not shown and kept as is</span></summary>
        <textarea id="l-raw" rows="16" spellcheck="false" class="mono">${esc(JSON.stringify(d, null, 2))}</textarea>
        <div class="filters"><button class="btn" id="l-raw-apply">apply JSON</button><span id="l-raw-err" class="bad"></span></div>
      </details>
    </div>

    <div class="panel"><h2>Agents & models ${tip('l.models')}
        <span class="seg"><button data-mode="per" class="${L.form.mode === 'per' ? 'on' : ''}">per agent</button><button data-mode="sweep" class="${L.form.mode === 'sweep' ? 'on' : ''}">sweep models</button></span></h2>
      ${L.form.mode === 'per' ? `
        <div class="filters"><label>set all to ${modelSelect('l-all', '', true)}</label> ${tip('l.setall')} <span class="note">custom model ${tip('l.custom')}</span></div>
        <table class="models"><colgroup><col style="width:90px"><col style="width:34%"><col style="width:90px"><col></colgroup><tr><th>agent</th><th>model</th><th>price / 1M in·out ${tip('l.price')}</th><th>model spec ${tip('l.spec')} <span class="hint">click to edit params (max_tokens, temperature, …)</span></th></tr>
        ${L.form.agents.slice(0, n).map((a, i) => `<tr><td><b>${esc(names[i])}</b> <span class="muted">#${i}</span></td><td>${modelSelect('l-m' + i, a.alias)}</td><td class="muted">${priceTxt(a.alias)}</td>
          <td><details><summary class="muted mono spec-sum">${esc(JSON.stringify(a.spec).slice(0, 90))}</summary><textarea data-spec="${i}" rows="6" class="mono" spellcheck="false">${esc(JSON.stringify(a.spec, null, 2))}</textarea><span class="bad" id="l-spec-err${i}"></span></details></td></tr>`).join('')}
        </table>` : `
        <p class="note">One run per checked model, with every agent on that model.</p>
        <div class="checks">${L.models.map(m => `<label class="chk"><input type="checkbox" data-sweep="${esc(m.alias)}" ${L.form.sweep.includes(m.alias) ? 'checked' : ''}> ${esc(m.alias)} <span class="muted">${esc(m.provider)} · ${priceTxt(m.alias)}</span></label>`).join('')}</div>`}
    </div>

    <div class="panel"><h2>Run options</h2>
      <div class="form-grid">
        <label><span>repeats ${tip('l.repeats')}</span><input type="number" min="1" max="100" id="l-repeats" value="${L.form.repeats}" style="width:80px"></label>
        <label><span>batch label ${tip('l.batch')}</span><input type="text" id="l-batch" value="${esc(L.form.batch)}" placeholder="auto: ui-&lt;time&gt;"></label>
        <label><span>slot ${tip('l.slot')}</span><select id="l-slot"><option value="">auto (first free)</option>${Array.from({ length: 18 }, (_, i) => `<option ${String(i + 1) === String(L.form.slot) ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label>
        <label><span>code execution ${tip('l.insecure')}</span><span><label class="chk"><input type="checkbox" id="l-insecure" ${L.form.insecure ? 'checked' : ''}> allow agents to write & run code (!newAction)</label></span></label>
        <div class="span2 fg"><span>global blocked actions ${tip('l.blocked')}</span><span>
          ${[['default', `settings default (${(L.settings.defaults.blocked_actions || []).join(', ') || 'none'})`], ['none', 'none (unblock blueprint commands)'], ['custom', 'custom list for all agents:']].map(([v, l]) => `<label class="chk"><input type="radio" name="l-blk" value="${v}" ${L.form.blocked === v ? 'checked' : ''}> ${esc(l)}</label>`).join('')}</span>
          ${cmdPicker('__global', globalBlocked(), L.form.blocked !== 'custom')}
          <span class="note">${(L.settings.always_blocked || []).join(', ')} always blocked in every run${d.type !== 'construction' ? '; blueprint commands always stay blocked for non-construction tasks' : ''}</span></div>
      </div>
      <h3>Mindcraft settings ${tip('l.settings')} <span class="hint">empty = default from settings.js; changed values are highlighted</span></h3>
      <div class="form-grid settings">${SETTING_FIELDS.map(([k, kind, help]) => settingField(k, kind, help)).join('')}</div>
      <details style="margin-top:8px"><summary>extra settings JSON ${tip('l.extra')} <span class="hint">any other key from settings.js, merged last</span></summary>
        <textarea id="l-extra" rows="4" class="mono" spellcheck="false">${esc(L.form.extraJSON)}</textarea><span class="bad" id="l-extra-err"></span></details>
    </div>

    <div class="panel launch-bar">
      <div id="l-summary"></div>
      <div class="filters" style="margin:8px 0 0"><button class="btn" id="l-preview">preview (dry run)</button>${tip('l.preview')}<button class="btn primary" id="l-queue-btn">add to queue</button><span id="l-err" class="bad"></span></div>
      ${L.preview ? `<pre class="mono preview">${esc(L.preview)}</pre>` : ''}
    </div>`;
  bindConfig();
  updateModified(); updateSummary(); drawPast();
}

function drawPast() {
  const el = $('#l-past'); if (!el || !L.task) return;
  const rs = L.runs.filter(r => r.task === L.task.id);
  el.style.display = '';
  el.innerHTML = `<h2>Past runs ${tip('l.past')} <span class="hint">${esc(L.task.id)}</span></h2>
    ${rs.length ? `<div class="scroll" style="max-height:420px;overflow-y:auto"><table id="t-past">
      <tr><th>started</th><th>models</th><th class="num">score</th><th class="num">peak at</th><th class="num">cost</th><th data-nosort data-nofilter></th></tr>
      ${rs.map(r => `<tr class="click" data-id="${esc(r.id)}"><td data-v="${esc(r.started || '')}">${fmtTime(r.started)}</td><td>${modelChips(r.models)}</td>
        <td class="num ${outcomeCls(r)}" data-v="${pct(r) ?? ''}" title="${esc(r.outcome)}">${fmtScore(r)}</td>
        <td class="num" data-v="${r.peak_s ?? ''}" title="time from start until the run reached its best score / succeeded">${fmtDur(r.peak_s)}</td>
        <td class="num" data-v="${r.totals?.cost ?? ''}">${fmtCost(r.totals?.cost)}</td>
        <td><a href="#/launch?clone=${encodeURIComponent(r.id)}" title="load this run's configuration into the form">load</a></td></tr>`).join('')}
    </table></div>` : '<p class="note">No runs of this task yet (excluded runs in research/results/_* are not counted).</p>'}`;
  smartTable($('#t-past'), 'past');
  el.querySelectorAll('tr.click').forEach(tr => tr.onclick = e => { if (!e.target.closest('a')) location.hash = '#/run/' + encodeURIComponent(tr.dataset.id); });
}

function invEditor(idx, label, inv) {
  return `<div class="inv" data-inv="${idx ?? ''}"><div class="inv-h"><b>${esc(label)}</b>${idx != null ? ` <span class="muted">#${idx}</span>` : ''} <span class="muted">${Object.keys(inv).length} items</span></div>
    <table>${Object.entries(inv).map(([k, v]) => invRow(k, v)).join('')}</table>
    <button class="btn sm" data-inv-add>+ item</button></div>`;
}
const invRow = (k, v) => `<tr><td><input type="text" class="inv-k" value="${esc(k)}" placeholder="minecraft:item_name"></td><td><input type="number" class="inv-v" min="0" value="${esc(v)}" style="width:70px"></td><td><button class="btn sm ghost" data-inv-del title="remove">✕</button></td></tr>`;

function modelSelect(id, cur, blank) {
  const groups = {};
  for (const m of L.models) (groups[m.provider] ??= []).push(m);
  const known = L.models.some(m => m.alias === cur);
  return `<select id="${id}">${blank ? '<option value="">—</option>' : ''}${Object.entries(groups).map(([g, ms]) => `<optgroup label="${esc(g)}">${ms.map(m => `<option value="${esc(m.alias)}" ${m.alias === cur ? 'selected' : ''}>${esc(m.alias)}${m.alias !== m.deployment ? ' · ' + esc(m.deployment) : ''}</option>`).join('')}</optgroup>`).join('')}
    ${!blank && cur && !known ? `<option selected value="${esc(cur)}">${esc(cur)} (custom)</option>` : ''}<option value="__custom">custom model string…</option></select>`;
}

function settingField(k, kind, help) {
  const def = L.settings.defaults[k], v = L.form.extra[k], changed = k in L.form.extra;
  const lab = `<span>${esc(k)} ${tip('set.' + k, help)}</span>`;
  if (kind === 'bool') return `<label class="${changed ? 'changed' : ''}">${lab}<select data-set="${k}" data-kind="bool"><option value="">default (${def})</option><option value="true" ${v === true ? 'selected' : ''}>true</option><option value="false" ${v === false ? 'selected' : ''}>false</option></select></label>`;
  if (Array.isArray(kind)) return `<label class="${changed ? 'changed' : ''}">${lab}<select data-set="${k}" data-kind="text"><option value="">default (${esc(def)})</option>${kind.map(o => `<option ${v === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
  return `<label class="${changed ? 'changed' : ''}">${lab}<input type="${kind === 'num' ? 'number' : 'text'}" data-set="${k}" data-kind="${kind}" value="${esc(v ?? '')}" placeholder="${esc(def)}"></label>`;
}

// ---- command picker (blocked actions) ----
const globalBlocked = () => L.form.blockedCustom.split(',').map(s => s.trim()).filter(Boolean);
const getPath = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj);
function cmdPicker(path, list, disabled = false) {
  const cons = L.draft?.type === 'construction';
  const desc = n => L.commands.find(c => c.name === n)?.description || 'unknown command (not in this mindcraft version)';
  const isBp = n => L.settings.blueprint_cmds.includes(n);
  const opt = c => `<option value="${esc(c.name)}" ${!cons && isBp(c.name) ? 'disabled' : ''}>${esc(c.name)} — ${esc(c.description.slice(0, 70))}${c.description.length > 70 ? '…' : ''}${!cons && isBp(c.name) ? ' (always blocked here)' : ''}</option>`;
  const avail = L.commands.filter(c => !list.includes(c.name));
  return `<div class="cmdpick ${disabled ? 'off' : ''}" data-pick="${esc(path)}">
    <div class="cmd-chips">${list.map(c => `<span class="chip cmd-chip" title="${esc(desc(c))}">${esc(c)}<button type="button" class="x" data-rm="${esc(c)}" ${disabled ? 'disabled' : ''} title="unblock">✕</button></span>`).join('') || '<span class="muted">nothing blocked</span>'}</div>
    <select data-add ${disabled ? 'disabled' : ''}><option value="">+ block a command…</option>
      <optgroup label="Actions (do something)">${avail.filter(c => c.kind === 'action').map(opt).join('')}</optgroup>
      <optgroup label="Queries (get information)">${avail.filter(c => c.kind === 'query').map(opt).join('')}</optgroup></select></div>`;
}
function setBlocked(path, list) {
  if (path === '__global') { L.form.blockedCustom = list.join(', '); return; }
  const orig = getPath(L.task.def, path);
  setPath(L.draft, path, list.length || orig ? list : undefined);   // don't create keys the task didn't have
  if (L.draft.blocked_actions && !Object.keys(L.draft.blocked_actions).length && L.task.def.blocked_actions === undefined) delete L.draft.blocked_actions;
  syncRaw();
}
function bindPicker(box) {
  const path = box.dataset.pick;
  const cur = () => path === '__global' ? globalBlocked() : (getPath(L.draft, path) || []);
  const redraw = list => { const t = document.createElement('div'); t.innerHTML = cmdPicker(path, list, box.classList.contains('off')); const nb = t.firstElementChild; box.replaceWith(nb); bindPicker(nb); };
  box.querySelector('[data-add]').onchange = e => { const v = e.target.value; if (!v) return; const list = [...cur(), v]; setBlocked(path, list); redraw(list); };
  box.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const list = cur().filter(c => c !== b.dataset.rm); setBlocked(path, list); redraw(list); });
}

function setPath(obj, path, val) {
  const ks = path.split('.'); let o = obj;
  for (const k of ks.slice(0, -1)) { if (o[k] == null || typeof o[k] !== 'object') o[k] = {}; o = o[k]; }
  const last = ks.at(-1);
  if (val === undefined) delete o[last]; else o[last] = val;
}
function syncRaw() { const r = $('#l-raw'); if (r && document.activeElement !== r) r.value = JSON.stringify(L.draft, null, 2); updateModified(); updateSummary(); }
function updateModified() {
  const ch = changedKeys(); const el = $('#l-modified'); if (!el) return;
  el.innerHTML = ch.length ? `<span class="chip warn-chip">modified: ${esc(ch.join(', '))}</span>${tip('l.modified')}` : '';
}

function bindConfig() {
  const el = $('#l-config');
  // task fields
  el.querySelectorAll('[data-path]').forEach(inp => inp.oninput = () => {
    const kind = inp.dataset.kind, raw = inp.value; let v;
    if (kind === 'num') v = raw === '' ? undefined : +raw;
    else if (kind === 'list') v = raw.split(',').map(s => s.trim()).filter(Boolean);
    else if (kind === 'json') { try { v = JSON.parse(raw); inp.classList.remove('invalid'); } catch { inp.classList.add('invalid'); return; } }
    else v = raw;
    setPath(L.draft, inp.dataset.path, v); syncRaw();
  });
  el.querySelectorAll('[data-timeout]').forEach(b => b.onclick = () => { L.draft.timeout = +b.dataset.timeout; el.querySelector('[data-path=timeout]').value = b.dataset.timeout; syncRaw(); });
  $('#l-reset').onclick = () => { L.draft = clone(L.task.def); drawConfig(); };
  // inventories
  const readInv = box => { const o = {}; box.querySelectorAll('tr').forEach(tr => { const k = tr.querySelector('.inv-k').value.trim(); const v = tr.querySelector('.inv-v').value; if (k) o[k] = v === '' ? 0 : +v; }); return o; };
  el.querySelectorAll('[data-inv]').forEach(box => {
    const commit = () => { const idx = box.dataset.inv; const inv = readInv(box); if (idx === '') L.draft.initial_inventory = inv; else setPath(L.draft, 'initial_inventory.' + idx, inv); box.querySelector('.inv-h .muted:last-child').textContent = `${Object.keys(inv).length} items`; syncRaw(); };
    box.oninput = commit;
    box.onclick = e => {
      if (e.target.matches('[data-inv-add]')) { box.querySelector('table').insertAdjacentHTML('beforeend', invRow('', 1)); box.querySelector('table tr:last-child .inv-k').focus(); }
      else if (e.target.matches('[data-inv-del]')) { e.target.closest('tr').remove(); commit(); }
    };
  });
  // raw JSON
  $('#l-raw-apply').onclick = () => {
    try { const v = JSON.parse($('#l-raw').value); if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('must be an object');
      L.draft = v; const n = v.agent_count || 1;
      while (L.form.agents.length < n) L.form.agents.push(clone(L.form.agents[0] || { alias: 'claude-haiku-5-5', spec: 'claude-haiku-5-5' }));
      drawConfig(); $('#l-raw-d').open = true;
    } catch (e) { $('#l-raw-err').textContent = e.message; }
  };
  // models
  el.querySelectorAll('.seg [data-mode]').forEach(b => b.onclick = () => { L.form.mode = b.dataset.mode; drawConfig(); });
  const pick = (alias, i) => {
    if (alias === '__custom') { alias = prompt('Model string (any mindcraft model, e.g. "claude-sonnet-5-5" or "openai/gpt-5")'); if (!alias) return drawConfig(); }
    L.form.agents[i] = { alias, spec: specFor(alias) };
  };
  if ($('#l-all')) $('#l-all').onchange = e => { if (!e.target.value) return; for (let i = 0; i < (L.draft.agent_count || 1); i++) pick(e.target.value, i); drawConfig(); };
  L.form.agents.forEach((_, i) => { const s = $('#l-m' + i); if (s) s.onchange = e => { pick(e.target.value, i); drawConfig(); }; });
  el.querySelectorAll('[data-spec]').forEach(t => t.oninput = () => {
    const i = +t.dataset.spec;
    try { L.form.agents[i].spec = JSON.parse(t.value); $('#l-spec-err' + i).textContent = ''; t.closest('details').querySelector('summary').textContent = JSON.stringify(L.form.agents[i].spec).slice(0, 90); }
    catch { $('#l-spec-err' + i).textContent = 'invalid JSON'; }
  });
  el.querySelectorAll('[data-sweep]').forEach(c => c.onchange = () => { L.form.sweep = [...el.querySelectorAll('[data-sweep]:checked')].map(x => x.dataset.sweep); updateSummary(); });
  // run options
  $('#l-repeats').oninput = e => { L.form.repeats = Math.max(1, +e.target.value || 1); updateSummary(); };
  $('#l-batch').oninput = e => { L.form.batch = e.target.value.trim(); };
  $('#l-slot').onchange = e => { L.form.slot = e.target.value; };
  $('#l-insecure').onchange = e => { L.form.insecure = e.target.checked; };
  el.querySelectorAll('.cmdpick').forEach(bindPicker);
  el.querySelectorAll('[name=l-blk]').forEach(r => r.onchange = () => {
    L.form.blocked = r.value; const g = el.querySelector('[data-pick="__global"]'); const off = r.value !== 'custom';
    g.classList.toggle('off', off); g.querySelectorAll('select, button').forEach(x => x.disabled = off);
  });
  el.querySelectorAll('[data-set]').forEach(inp => inp.oninput = inp.onchange = () => {
    const k = inp.dataset.set, kind = inp.dataset.kind, raw = inp.value;
    if (raw === '') delete L.form.extra[k];
    else L.form.extra[k] = kind === 'num' ? +raw : kind === 'bool' ? raw === 'true' : raw;
    inp.closest('label').classList.toggle('changed', k in L.form.extra);
  });
  $('#l-extra').oninput = e => { L.form.extraJSON = e.target.value; try { const v = JSON.parse(e.target.value || '{}'); if (typeof v !== 'object' || Array.isArray(v)) throw 0; $('#l-extra-err').textContent = ''; } catch { $('#l-extra-err').textContent = 'must be a JSON object'; } };
  $('#l-preview').onclick = () => submit(true);
  $('#l-queue-btn').onclick = () => submit(false);
}

function variants() {
  const n = L.draft.agent_count || 1;
  return L.form.mode === 'sweep' ? L.form.sweep.map(a => Array(n).fill(a)) : [L.form.agents.slice(0, n).map(a => a.alias)];
}
function updateSummary() {
  const el = $('#l-summary'); if (!el) return;
  const vs = variants(), total = vs.length * L.form.repeats;
  const past = vs.map(v => { const key = uniq(v.map(a => modelOf(specFor(a)))).sort().join('|');
    const rs = L.runs.filter(r => r.task === L.task.id && uniq(r.models || []).sort().join('|') === key && r.totals?.cost != null);
    return rs.length ? rs.reduce((s, r) => s + r.totals.cost, 0) / rs.length : null; });
  const known = past.filter(x => x != null);
  const est = known.length === vs.length ? known.reduce((a, b) => a + b, 0) * L.form.repeats : null;
  const ch = changedKeys();
  el.innerHTML = `<b>${total} run${total === 1 ? '' : 's'}</b> = ${vs.length} model config${vs.length === 1 ? '' : 's'} × ${L.form.repeats} repeat${L.form.repeats === 1 ? '' : 's'}
    · timeout ${L.draft.timeout ?? 300}s${ch.length ? ` · <span class="warn">task modified (${esc(ch.join(', '))})</span>` : ''}
    ${est != null ? ` · est. cost ≈ <b>${fmtCost(est)}</b> ${tip('l.estimate')}` : ''}
    ${vs.length ? `<div style="margin-top:4px">${vs.map(v => `<span class="chip">${esc(uniq(v).join(' + '))}</span>`).join('')}</div>` : '<div class="bad">pick at least one model to sweep</div>'}`;
}

async function submit(preview) {
  $('#l-err').textContent = '';
  let extraJSON; try { extraJSON = JSON.parse(L.form.extraJSON || '{}'); } catch { $('#l-err').textContent = 'extra settings JSON is invalid'; return; }
  const n = L.draft.agent_count || 1;
  const body = {
    task_file: L.file, task_id: L.task.id, task_def: L.draft, repeats: L.form.repeats, batch: L.form.batch || undefined, slot: L.form.slot || undefined,
    insecure_coding: L.form.insecure, extra_settings: { ...L.form.extra, ...extraJSON },
    blocked_actions: L.form.blocked === 'default' ? null : L.form.blocked === 'none' ? [] : L.form.blockedCustom.split(',').map(s => s.trim()).filter(Boolean),
  };
  if (L.form.mode === 'sweep') { if (!L.form.sweep.length) { $('#l-err').textContent = 'pick models to sweep'; return; } body.sweep = L.form.sweep.map(a => ({ alias: a, spec: specFor(a) })); }
  else body.agents = L.form.agents.slice(0, n);
  const btn = preview ? $('#l-preview') : $('#l-queue-btn'); btn.disabled = true;
  try {
    if (preview) {
      const r = await jpost('/preview', body);
      L.preview = `${r.sample.ok ? 'OK' : 'FAILED'} · ${r.jobs} run(s) would be queued; first one:\n\n${r.sample.output.trim()}\n\nper-agent model specs:\n${JSON.stringify(r.sample.profiles, null, 1)}\n\nrun_config:\n${JSON.stringify({ ...r.sample.config, task_def: r.sample.config?.task_def ? '…' : undefined }, null, 1)}`;
      drawConfig();
    } else {
      const r = await jpost('/jobs', body);
      flash(`Queued ${r.added.length} run(s)`); drawQueue();
      $('#l-queue').scrollIntoView({ behavior: 'smooth' });
    }
  } catch (e) { $('#l-err').textContent = e.message; }
  finally { btn.disabled = false; }
}

// ---------------- queue ----------------
let queueBusy = false;
async function drawQueue() {
  const el = $('#l-queue'); if (!el || queueBusy) return;
  if (el.contains(document.activeElement) && document.activeElement.matches('input, select')) return; // don't clobber typing
  queueBusy = true;
  try {
    const s = await jget('/state');
    const c = s.config, jobs = s.jobs.slice().reverse();
    const running = s.jobs.filter(j => j.status === 'running').length, queued = s.jobs.filter(j => j.status === 'queued').length;
    const deployments = uniq(L.models.map(m => m.deployment));
    const elapsed = j => j.started ? ((j.ended ? Date.parse(j.ended) : Date.now()) - Date.parse(j.started)) / 1000 : null;
    const stCls = { queued: 'muted', running: 'warn', done: 'ok', failed: 'bad', cancelled: 'muted' };
    const result = j => j.score != null ? (j.task_type === 'construction' ? `${(+j.score).toFixed(1)}%` : j.score >= 1 ? 'pass' : 'fail') : '';
    el.innerHTML = `<h2>Queue ${tip('q.queue')} <span class="hint">${running} running · ${queued} queued · runs start automatically on free slots</span>
        ${c.paused && queued ? `<span class="chip warn">paused: ${queued} queued run${queued > 1 ? 's' : ''} won't start until you click ▶ resume queue</span>` : ''}</h2>
      <div class="filters" style="align-items:center">
        <label>max parallel ${tip('q.parallel')} <input type="number" id="q-par" min="1" max="20" value="${c.max_parallel}" style="width:60px"></label>
        <label>slots ${tip('q.slots')} 1–<input type="number" id="q-slot" min="1" max="18" value="${c.max_slot}" style="width:60px"></label>
        <button class="btn ${c.paused ? 'primary' : ''}" id="q-pause">${c.paused ? '▶ resume queue' : '⏸ pause queue'}</button>${tip('q.pause')}
        <button class="btn" id="q-clear">clear finished</button>
        <span class="slots">${tip('q.slotchips')}${s.slots.map(x => `<span class="slot ${x.job ? 'busy' : x.external ? 'ext' : ''}" title="slot ${x.slot}: ${x.job ? 'job ' + x.job : x.external ? 'ports in use by another process' : 'free'}">${x.slot}</span>`).join('')}</span>
      </div>
      <details ${store.get('capsOpen', false) ? 'open' : ''} id="q-caps-d"><summary>per-model concurrency caps ${tip('q.caps')} <span class="hint">max simultaneous runs using a model (rate limits); empty = no cap</span></summary>
        <div class="form-grid caps">${deployments.map(dp => `<label>${esc(dp)}<input type="number" min="1" data-cap="${esc(dp)}" value="${c.model_caps?.[dp] ?? ''}" placeholder="∞"></label>`).join('')}</div></details>
      <div class="scroll"><table id="t-queue">
        <tr><th>job</th><th>status ${tip('q.status')}</th><th>task</th><th>models</th><th>batch</th><th class="num">slot</th><th>started</th><th class="num">time</th><th>result</th><th data-nosort data-nofilter>links ${tip('q.links')}</th><th data-nosort data-nofilter>${tip('q.actions')}</th></tr>
        ${jobs.map(j => `<tr>
          <td class="muted">${esc(j.id)}${j.repeat ? ` <span class="chip">${esc(j.repeat)}</span>` : ''}</td>
          <td class="${stCls[j.status] || ''} wrap">${esc(j.status)}${j.cancel_requested && j.status === 'running' ? ' (stopping)' : ''}${j.preflight_failed ? ' · preflight' : ''}${j.status === 'queued' && j.wait ? `<div class="note">waiting: ${esc(j.wait)}</div>` : ''}</td>
          <td class="wrap">${esc(j.task_id)}${j.task_source ? ' <span class="chip warn-chip" title="modified task">mod</span>' : ''}${j.timeout ? ` <span class="muted">${j.timeout}s</span>` : ''}</td>
          <td>${uniq(j.agents.map(a => a.alias)).map(a => `<span class="chip">${esc(a)}</span>`).join('')}</td>
          <td class="muted">${esc(j.batch || '')}</td><td class="num">${j.slot ?? (j.slot_req ? `(${j.slot_req})` : '')}</td>
          <td data-v="${esc(j.started || '')}">${fmtTime(j.started)}</td><td class="num" data-v="${elapsed(j) ?? ''}">${fmtDur(elapsed(j))}</td>
          <td>${esc(result(j))} <span class="muted">${esc(j.status === 'running' ? '' : j.outcome || '')}</span></td>
          <td>${j.status === 'running' && j.slot ? `<a href="http://localhost:${8080 + j.slot}" target="_blank">live</a> · ` : ''}${j.run_id ? `<a href="#/run/${encodeURIComponent('runs/' + j.run_id)}">analyze</a> · ` : ''}<a href="#" data-log="${j.id}">log</a></td>
          <td class="actions">${j.status === 'queued' ? `<button class="btn sm ghost" data-move="${j.id}|1" title="run earlier">▲</button><button class="btn sm ghost" data-move="${j.id}|-1" title="run later">▼</button>` : ''}
            ${j.status === 'running' || j.status === 'queued' ? `<button class="btn sm" data-cancel="${j.id}">${j.status === 'running' ? 'stop' : 'cancel'}</button>` : `<button class="btn sm" data-retry="${j.id}">run again</button><button class="btn sm ghost" data-del="${j.id}">✕</button>`}</td></tr>
          ${L.openLog === j.id ? `<tr class="child"><td colspan="11"><pre class="mono preview" id="q-log">loading…</pre></td></tr>` : ''}`).join('') || '<tr><td colspan="11" class="muted">nothing queued yet</td></tr>'}
      </table></div>`;
    smartTable($('#t-queue'), 'queue');
    const cfg = body => jpost('/config', body).then(drawQueue).catch(e => flash(e.message, true));
    $('#q-par').onchange = e => cfg({ max_parallel: +e.target.value });
    $('#q-slot').onchange = e => cfg({ max_slot: +e.target.value });
    $('#q-pause').onclick = () => cfg({ paused: !c.paused });
    $('#q-clear').onclick = () => jpost('/clear-finished').then(drawQueue);
    $('#q-caps-d').ontoggle = e => store.set('capsOpen', e.target.open);
    el.querySelectorAll('[data-cap]').forEach(i => i.onchange = () => { const caps = {}; el.querySelectorAll('[data-cap]').forEach(x => { if (x.value) caps[x.dataset.cap] = +x.value; }); cfg({ model_caps: caps }); });
    el.querySelectorAll('[data-cancel]').forEach(b => b.onclick = () => { if (confirm('Stop this run?')) jpost(`/jobs/${b.dataset.cancel}/cancel`).then(drawQueue); });
    el.querySelectorAll('[data-retry]').forEach(b => b.onclick = () => jpost(`/jobs/${b.dataset.retry}/retry`).then(() => { flash('Queued again'); drawQueue(); }));
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => jpost(`/jobs/${b.dataset.del}`, null, 'DELETE').then(drawQueue));
    // The table is shown newest first, so "up" (run earlier) swaps with the previous entry in the stored order.
    el.querySelectorAll('[data-move]').forEach(b => b.onclick = () => { const [id, dir] = b.dataset.move.split('|'); jpost(`/jobs/${id}/move`, { dir: -dir }).then(drawQueue); });
    el.querySelectorAll('[data-log]').forEach(a => a.onclick = e => { e.preventDefault(); L.openLog = L.openLog === a.dataset.log ? null : a.dataset.log; queueBusy = false; drawQueue(); });
    if (L.openLog && $('#q-log')) { const { lines } = await jget(`/jobs/${L.openLog}/log`); const p = $('#q-log'); p.textContent = lines.join('\n') || '(empty)'; p.scrollTop = p.scrollHeight; }
    const badge = $('#nav-badge'); if (badge) badge.textContent = running ? `${running} running` : '';
  } catch (e) { el.innerHTML = `<h2>Queue</h2><p class="bad">${esc(e.message)}</p>`; }
  finally { queueBusy = false; }
}
