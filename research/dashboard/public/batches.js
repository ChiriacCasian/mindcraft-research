// Batches (home page): one quick-view card per batch folder; plus the run actions shared by the batch page and
// the run page: move runs into a batch, delete runs, rename / delete a batch.
const BAPI = '/api/batches';
const bapi = async (u, body) => {
  const r = await fetch(BAPI + u, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {});
  const j = await r.json(); if (!r.ok) throw new Error(j.error || r.statusText); return j;
};
const bflash = (m, bad) => (typeof flash === 'function' ? flash(m, bad) : alert(m));
const batchHref = id => '#/batch/' + encodeURIComponent(id);
const fmtSpan = (a, b) => {
  if (!a) return '–';
  const d = x => new Date(x).toLocaleDateString([], { month: 'short', day: 'numeric' });
  const t = x => new Date(x).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (!b || b <= a) return `${d(a)}, ${t(a)}`;
  return d(a) === d(b) ? `${d(a)}, ${t(a)} → ${t(b)}` : `${d(a)}, ${t(a)} → ${d(b)}, ${t(b)}`;
};
const costTxt = c => !c ? '$0' : fmtCost(c);
const plural = (n, w, p = w + 's') => `${n} ${n === 1 ? w : p}`;

const TRASH = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></svg>';
const canDeleteBatch = b => b && (b.kind === 'batch' || b.kind === 'excluded');

function batchCard(b) {
  const empty = !b.runs, del = canDeleteBatch(b);
  return `<div class="bcard-wrap${del ? ' deletable' : ''}"><a class="bcard ${b.kind}" href="${batchHref(b.id)}">
    <div class="bc-top"><span class="bc-name">${esc(b.name)}</span>
      ${b.running ? `<span class="chip warn-chip"><span class="live-dot"></span>${b.running} running</span>` : ''}
      ${b.kind === 'all' ? `<span class="chip">every batch</span>` : ''}</div>
    <div class="bc-date">${empty ? `empty${b.created ? ' · created ' + fmtTime(b.created) : ''}` : fmtSpan(b.first_start, b.last_end)}</div>
    <div class="bc-cost">${empty ? '–' : costTxt(b.cost)}${empty ? '' : ` <span class="note">runs ${costTxt(b.cost_runs)} · judges ${costTxt(b.cost_judges)}</span>`}</div>
    <div class="bc-stats"><span><b>${b.runs}</b> ${b.runs === 1 ? 'run' : 'runs'}</span>${empty ? '' : `<span class="${b.passed ? 'ok' : 'muted'}"><b>${b.passed}</b> passed</span><span><b>${b.tasks}</b> ${b.tasks === 1 ? 'task' : 'tasks'}</span>`}</div>
    <div class="bc-models">${b.models.map(m => `<span class="chip">${esc(shortModel(m))}</span>`).join('')}</div>
  </a>${del ? `<button class="bc-del" data-id="${esc(b.id)}" aria-label="delete batch ${esc(b.name)}" ${b.running ? 'disabled title="runs are still running in this batch: delete it once they have finished"' : 'title="delete batch…"'}>${TRASH}</button>` : ''}</div>`;
}

// Asks what deleting a batch means: "delete" (the batch and its runs), "keep" (runs go back to Unbatched) or null (cancel).
function batchDeleteDialog(b) {
  return new Promise(resolve => {
    let d = document.getElementById('bdel');
    if (!d) { d = document.createElement('dialog'); d.id = 'bdel'; document.body.appendChild(d); }
    const n = b.runs, excl = b.kind === 'excluded';
    d.innerHTML = `<form method="dialog">
      <h3>Delete ${excl ? 'excluded folder' : 'batch'} “${esc(b.name)}”?</h3>
      <div class="note">${n ? `${plural(n, 'run')} · ${costTxt(b.cost)} · ${fmtSpan(b.first_start, b.last_end)}` : 'This batch has no runs.'}</div>
      ${n ? `<button value="delete" class="btn danger choice"><b>Delete the ${excl ? 'folder' : 'batch'} and its ${plural(n, 'run')}</b><span>The run folders (logs, scores, AI judge reports) are removed from disk. This cannot be undone.</span></button>
      <button value="keep" class="btn choice"><b>Keep the runs</b><span>Only the ${excl ? 'folder' : 'batch'} goes away; its runs move to Unbatched runs${excl ? ' and count again in All runs' : ''}.</span></button>`
        : `<button value="delete" class="btn danger choice"><b>Delete the empty batch</b></button>`}
      <div class="bdel-row"><button value="" class="btn" autofocus>Cancel</button></div>
    </form>`;
    d.returnValue = '';
    d.onclick = e => { if (e.target === d) d.close(''); }; // click on the backdrop
    d.onclose = () => resolve(d.returnValue || null);
    d.showModal();
  });
}
// Runs the dialog and the chosen action; resolves true when something changed. Errors are thrown to the caller.
async function deleteBatch(b) {
  const how = await batchDeleteDialog(b);
  if (how === 'keep') { await bapi('/ungroup', { id: b.id }); bflash(`“${b.name}” removed, ${plural(b.runs, 'run')} moved to Unbatched runs`); return true; }
  if (how === 'delete') { const res = await bapi('/delete-batch', { id: b.id }); bflash(`Deleted “${b.name}”${res.deleted ? ` and its ${plural(res.deleted, 'run')}` : ''}`); return true; }
  return false;
}

async function renderBatches() {
  clearInterval(refreshTimer);
  $('#crumb').textContent = 'run folders in research/results, grouped into batches';
  let bs;
  try { bs = await bapi('/'); } catch (e) { $('#app').innerHTML = `<div class="panel bad">${esc(e.message)}</div>`; return; }
  if (location.hash.slice(1).replace(/^\/?$/, '/') !== '/') return; // navigated away while loading
  const all = bs.find(b => b.id === '*'), unb = bs.find(b => b.id === 'runs');
  const batches = bs.filter(b => b.kind === 'batch'), excl = bs.filter(b => b.kind === 'excluded');
  const openExcl = $('#excl-box')?.open;
  $('#app').innerHTML = `
    <div class="panel"><h2>Batches ${tip('b.cards')} <span class="hint">${plural(batches.length, 'batch', 'batches')} · click a card for its task × model table and runs</span></h2>
      <div class="bgrid">${batches.map(batchCard).join('') || `<div class="bcard-empty note">No batches yet. Open <a href="${batchHref('runs')}">Unbatched runs</a> (or All runs), tick some runs and use “move to batch → ＋ new batch…”.</div>`}</div>
    </div>
    <div class="panel"><h2>Everything else ${tip('b.special')}</h2>
      <div class="bgrid">${[all, unb].filter(Boolean).map(batchCard).join('')}</div>
    </div>
    ${excl.length ? `<details class="panel" id="excl-box" ${openExcl ? 'open' : ''}><summary><b>Excluded</b> <span class="hint">${plural(excl.length, 'folder')} · ${plural(excl.reduce((s, b) => s + b.runs, 0), 'run')} · not counted in “All runs”</span> ${tip('home.excluded')}</summary>
      <div class="bgrid" style="margin-top:10px">${excl.map(batchCard).join('')}</div></details>` : ''}`;
  const byId = Object.fromEntries(bs.map(b => [b.id, b]));
  $('#app').querySelectorAll('.bc-del').forEach(btn => btn.onclick = async e => {
    e.preventDefault(); e.stopPropagation();
    try { if (await deleteBatch(byId[btn.dataset.id])) renderBatches(); } catch (err) { bflash(err.message, true); }
  });
  clearInterval(refreshTimer);
  if (bs.some(b => b.running)) refreshTimer = setInterval(() => { if (!document.activeElement?.closest?.('details') && !$('#bdel')?.open) renderBatches(); }, 15000);
}

// ---------- run selection (batch page runs table) ----------
const SEL = { ids: new Set(), batch: null };
const selCell = r => {
  const busy = r.status === 'running';
  return `<td class="selc" data-v=""><input type="checkbox" class="sel" data-id="${esc(r.id)}" ${SEL.ids.has(r.id) ? 'checked' : ''} ${busy ? 'disabled title="running: can be moved or deleted once it has finished"' : ''}></td>`;
};
const selHead = () => `<th data-nosort data-nofilter class="selc"><input type="checkbox" id="sel-all" title="select all rows shown (filters apply)"></th>`;

// Options for "move to": unbatched, every batch, excluded folders, new batch; never the batch the runs are in.
function moveOptions(batches, current) {
  const o = b => `<option value="${esc(b.id)}">${esc(b.name)}${b.runs ? ` (${b.runs})` : ''}</option>`;
  const normal = batches.filter(b => b.kind === 'batch' && b.id !== current), excl = batches.filter(b => b.kind === 'excluded' && b.id !== current);
  return `<option value="">move to batch…</option><option value="__new">＋ new batch…</option>
    ${current !== 'runs' ? `<option value="runs">Unbatched runs</option>` : ''}
    ${normal.length ? `<optgroup label="batches">${normal.map(o).join('')}</optgroup>` : ''}
    ${excl.length ? `<optgroup label="excluded">${excl.map(o).join('')}</optgroup>` : ''}`;
}

// Moves or deletes runs; resolves to the server's answer (null when cancelled).
async function moveRuns(ids, to, newName) {
  const res = await bapi('/move', newName != null ? { ids, new_name: newName } : { ids, to });
  bflash(`Moved ${plural(res.moved.length, 'run')} to ${res.batch === 'runs' ? 'Unbatched runs' : res.batch.replace(/^batches\//, '')}`);
  return res;
}
async function deleteRuns(ids, labels) {
  const list = labels.slice(0, 8).join('\n') + (labels.length > 8 ? `\n… and ${labels.length - 8} more` : '');
  if (!confirm(`Permanently delete ${plural(ids.length, 'run')}?\n\nThe run folders (logs, scores, AI judge reports) are removed from disk. This cannot be undone.\n\n${list}`)) return null;
  const res = await bapi('/delete-runs', { ids });
  bflash(`Deleted ${plural(res.deleted.length, 'run')}`);
  return res;
}

// Wires the checkboxes of a runs table and the action bar above it. reload() redraws the page after a change.
function bindRunSelection(table, bar, runs, batches, current, reload) {
  if (SEL.batch !== current) { SEL.ids.clear(); SEL.batch = current; }
  const byId = Object.fromEntries(runs.map(r => [r.id, r]));
  for (const id of [...SEL.ids]) if (!byId[id]) SEL.ids.delete(id); // deleted or moved since
  const boxes = () => [...table.querySelectorAll('input.sel')];
  const shownBoxes = () => boxes().filter(cb => !cb.disabled && cb.closest('tr').style.display !== 'none');
  const sync = () => {
    const shown = shownBoxes(), on = shown.filter(cb => SEL.ids.has(cb.dataset.id)).length;
    const all = $('#sel-all'); if (all) { all.checked = shown.length > 0 && on === shown.length; all.indeterminate = on > 0 && on < shown.length; }
    const n = SEL.ids.size, hidden = n - on;
    if (!n) { bar.innerHTML = `<span class="note">Tick runs to move them into a batch or delete them.</span> ${tip('b.select')}`; return; }
    bar.innerHTML = `<b>${plural(n, 'run')} selected</b>${hidden > 0 ? ` <span class="note">(${hidden} hidden by filters)</span>` : ''}
      <select id="sel-move">${moveOptions(batches, current)}</select>
      <input type="text" id="sel-new" placeholder="new batch name" hidden maxlength="80">
      <button class="btn sm primary" id="sel-go" disabled>move</button>
      <button class="btn sm danger" id="sel-del">delete…</button>
      <button class="btn sm ghost" id="sel-clear">clear selection</button> ${tip('b.select')}`;
    const mv = $('#sel-move'), nn = $('#sel-new'), go = $('#sel-go');
    const ready = () => { go.disabled = !mv.value || (mv.value === '__new' && !nn.value.trim()); };
    mv.onchange = () => { nn.hidden = mv.value !== '__new'; if (!nn.hidden) nn.focus(); ready(); };
    nn.oninput = ready;
    nn.onkeydown = e => { if (e.key === 'Enter' && !go.disabled) go.click(); };
    go.onclick = async () => {
      go.disabled = true;
      try { await moveRuns([...SEL.ids], mv.value, mv.value === '__new' ? nn.value.trim() : null); SEL.ids.clear(); reload(); }
      catch (e) { bflash(e.message, true); ready(); }
    };
    $('#sel-del').onclick = async () => {
      const ids = [...SEL.ids];
      try { if (await deleteRuns(ids, ids.map(id => { const r = byId[id]; return `${fmtTime(r?.started)}  ${r?.task}  ${uniq((r?.models || []).map(shortModel)).join(' + ')}`; }))) { SEL.ids.clear(); reload(); } }
      catch (e) { bflash(e.message, true); }
    };
    $('#sel-clear').onclick = () => { SEL.ids.clear(); boxes().forEach(cb => { cb.checked = false; }); sync(); };
  };
  for (const cb of boxes()) cb.onchange = () => { cb.checked ? SEL.ids.add(cb.dataset.id) : SEL.ids.delete(cb.dataset.id); sync(); };
  // clicking anywhere in the checkbox cell toggles it (and never opens the run)
  table.querySelectorAll('td.selc').forEach(td => td.onclick = e => { e.stopPropagation(); const cb = td.querySelector('input'); if (e.target !== cb && !cb.disabled) { cb.checked = !cb.checked; cb.onchange(); } });
  const all = $('#sel-all');
  if (all) { all.onclick = e => e.stopPropagation(); all.onchange = () => { for (const cb of shownBoxes()) { cb.checked = all.checked; all.checked ? SEL.ids.add(cb.dataset.id) : SEL.ids.delete(cb.dataset.id); } sync(); }; }
  TBL[table.dataset.tbl] && (TBL[table.dataset.tbl].onApply = () => sync()); // filters change what "select all" covers
  sync();
}

// Header of a batch page: rename / remove (batch folders), plus the batch's numbers.
function batchHeader(b, kpis) {
  const own = b && b.kind !== 'all' && b.kind !== 'unbatched';
  return `<div class="panel"><h2>${esc(b?.name || '?')} ${b?.kind === 'excluded' ? '<span class="chip">excluded</span>' : ''}
      <span class="hint">${b?.runs ? fmtSpan(b.first_start, b.last_end) : 'no runs'}${b?.id && b.id !== '*' ? ` · research/results/${esc(b.id)}` : ''}</span><span style="flex:1"></span>
      ${own ? `<button class="btn sm" id="b-rename">rename</button><button class="btn sm danger" id="b-delete">delete batch…</button> ${tip('b.manage')}` : ''}</h2>
    <div class="kpis" style="margin:0">${kpis}</div></div>`;
}
function bindBatchHeader(b) {
  $('#b-rename') && ($('#b-rename').onclick = async () => {
    const n = prompt('New name for this batch (letters, digits, space, . _ -; a name starting with _ makes it an excluded batch):', b.name);
    if (n == null || !n.trim() || n.trim() === b.name) return;
    try { const res = await bapi('/rename', { id: b.id, name: n.trim() }); bflash('Renamed'); location.hash = batchHref(res.id); }
    catch (e) { bflash(e.message, true); }
  });
  $('#b-delete') && ($('#b-delete').onclick = async () => {
    try { if (await deleteBatch(b)) location.hash = '#/'; } catch (e) { bflash(e.message, true); }
  });
}

// Run page: move this run / delete it.
async function runManage(run) {
  const box = $('#run-manage'); if (!box) return;
  if (run.status === 'running') { box.innerHTML = ''; return; }
  let batches = []; try { batches = await bapi('/'); } catch {}
  box.innerHTML = `<select id="rm-move" class="sm">${moveOptions(batches, run.batch_id)}</select><input type="text" id="rm-new" placeholder="new batch name" hidden maxlength="80" style="width:150px">
    <button class="btn sm" id="rm-go" hidden>move</button><button class="btn sm danger" id="rm-del">delete run…</button>`;
  const mv = $('#rm-move'), nn = $('#rm-new'), go = $('#rm-go');
  const doMove = async () => {
    try { const res = await moveRuns([run.id], mv.value, mv.value === '__new' ? nn.value.trim() : null); location.hash = '#/run/' + encodeURIComponent(res.moved[0].to); }
    catch (e) { bflash(e.message, true); }
  };
  mv.onchange = () => { const isNew = mv.value === '__new'; nn.hidden = go.hidden = !isNew; if (isNew) nn.focus(); else if (mv.value) doMove(); };
  go.onclick = () => nn.value.trim() && doMove();
  nn.onkeydown = e => { if (e.key === 'Enter') go.click(); };
  $('#rm-del').onclick = async () => {
    try { if (await deleteRuns([run.id], [`${fmtTime(run.started)}  ${run.task}  ${run.id}`])) location.hash = batchHref(run.batch_id); }
    catch (e) { bflash(e.message, true); }
  };
}
