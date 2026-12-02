// Sortable + filterable tables.
//   smartTable(tableEl, id)  — call after every render. Sort/filter state is kept per id, so tables that
//   re-render (queue refresh, home auto-refresh) keep their sort and filters.
// Header cell options: data-nosort, data-nofilter. Body cell sort value: data-v (else its text).
// Rows with class "child" stay attached to the row above (e.g. an expanded log row).
// Rows with a single colspan cell (empty-state rows) are left alone.
const TBL = {};

// Turns displayed values into numbers: 39.9% · $0.02 · 1.51M · 16m 44s · 4.5s · 2/3 · 133 (+1 err) · ISO dates.
function cellNum(s) {
  s = String(s ?? '').trim();
  if (!s || /^[–\-·]$/.test(s)) return null;
  if (/^\d{4}-\d\d-\d\dT/.test(s)) { const t = Date.parse(s); return isNaN(t) ? null : t; }
  let m = /^(?:(\d+(?:\.\d+)?)h\s*)?(?:(\d+(?:\.\d+)?)m(?![a-zA-Z])\s*)?(?:(\d+(?:\.\d+)?)s)?$/.exec(s);
  if (m && (m[1] || m[2] || m[3])) return (+(m[1] || 0)) * 3600 + (+(m[2] || 0)) * 60 + (+(m[3] || 0));
  m = /^(\d+)\s*\/\s*(\d+)(?:\s|$)/.exec(s);
  if (m && +m[2] > 0) return +m[1] / +m[2];
  m = /^([<>]?)\s*(-?)\$?(\d+(?:,\d{3})*(?:\.\d+)?)\s*([kKM%])?(?![\w.])/.exec(s);
  if (m) { let v = +(m[2] + m[3].replace(/,/g, '')); if (m[4] === 'k' || m[4] === 'K') v *= 1e3; if (m[4] === 'M') v *= 1e6; return v; }
  return null;
}

function smartTable(table, id) {
  if (!table || !table.rows.length) return;
  const st = TBL[id] ??= { sort: null, dir: 1, filters: {} };
  const head = table.rows[0];
  const ths = [...head.cells];
  const all = [...table.rows].slice(1);
  const groups = [], statics = [];
  for (const r of all) {
    if (r.classList.contains('child') && groups.length) { groups.at(-1).rows.push(r); continue; }
    if (r.cells.length === 1 && r.cells[0].colSpan > 1) { statics.push(r); continue; }
    const vals = [...r.cells].map(c => { const text = (c.dataset.v ?? c.textContent).trim(); return { text, low: text.toLowerCase(), num: cellNum(text), shown: c.textContent.trim() }; });
    groups.push({ rows: [r], vals, idx: groups.length });
  }
  const parent = (groups[0] || { rows: [head] }).rows[0].parentNode;

  // column kinds: numeric (most values parse) · select (few distinct text values) · text
  const cols = ths.map((th, ci) => {
    const vs = groups.map(g => g.vals[ci]).filter(v => v && v.text !== '' && !/^[–\-·]$/.test(v.text));
    const nums = vs.filter(v => v.num != null).length;
    const numeric = vs.length > 0 && nums >= 0.8 * vs.length;
    const date = vs.length > 0 && vs.every(v => /^\d{4}-\d\d-\d\dT/.test(v.text)); // sorts by time, filters by shown text
    const distinct = [...new Set(vs.map(v => v.shown))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const select = !numeric && distinct.length >= 2 && distinct.length <= 15;
    // Nothing to filter when every row has the same value (e.g. a file with only construction tasks).
    return { numeric, date, select, distinct, nosort: 'nosort' in th.dataset, nofilter: 'nofilter' in th.dataset || distinct.length <= 1 };
  });

  ths.forEach((th, ci) => {
    const col = cols[ci];
    const lab = document.createElement('div'); lab.className = 'th-lab';
    while (th.firstChild) lab.appendChild(th.firstChild);
    const ind = document.createElement('span'); ind.className = 'sort-ind'; lab.appendChild(ind);
    th.appendChild(lab);
    th.classList.add('smart');
    if (!col.nosort) {
      th.classList.add('sortable');
      th.onclick = e => {
        if (e.target.closest('.th-f')) return;
        if (st.sort !== ci) { st.sort = ci; st.dir = col.numeric ? -1 : 1; }       // numbers: biggest first
        else if (st.dir === (col.numeric ? -1 : 1)) st.dir = -st.dir;              // second click: reverse
        else st.sort = null;                                                         // third click: original order
        apply(true);
      };
    }
    if (col.nofilter) return;
    const f = document.createElement('div'); f.className = 'th-f';
    const cur = st.filters[ci] ?? '';
    if (col.select) {
      const opts = col.distinct.includes(cur) || !cur ? col.distinct : [...col.distinct, cur];
      f.innerHTML = `<select><option value="">all</option>${opts.map(v => `<option ${v === cur ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>`;
    } else {
      const numF = col.numeric && !col.date;
      f.innerHTML = `<input type="search" placeholder="${numF ? '>, <, a..b' : 'filter'}" value="${esc(cur)}" title="${numF ? 'e.g. >10  <=5  =3  !=0  10..20  >5m  <$0.10  >=40%  (or plain text)' : 'text (case-insensitive) · !text excludes · a|b either'}">`;
    }
    const inp = f.firstChild;
    let timer;
    inp.oninput = inp.onchange = () => { clearTimeout(timer); timer = setTimeout(() => { st.filters[ci] = inp.value; apply(false); }, groups.length > 800 ? 150 : 40); };
    inp.onclick = e => e.stopPropagation();
    th.appendChild(f);
  });

  let cap = table.querySelector(':scope > caption.tbl-cap');
  if (!cap) { cap = document.createElement('caption'); cap.className = 'tbl-cap'; table.prepend(cap); }

  function match(v, f, col) {
    if (!v) return false;
    if (col.select) return v.shown === f;
    f = f.trim(); if (!f) return true;
    if (col.date) return v.shown.toLowerCase().includes(f.toLowerCase());
    let m = /^(>=|<=|!=|>|<|=)\s*(.+)$/.exec(f);
    if (m) {
      const x = cellNum(m[2]); if (x == null) return v.low.includes(f.toLowerCase());
      if (v.num == null) return false;
      return { '>': v.num > x, '<': v.num < x, '>=': v.num >= x, '<=': v.num <= x, '=': v.num === x, '!=': v.num !== x }[m[1]];
    }
    m = /^(.+?)\s*\.\.\s*(.+)$/.exec(f);
    if (m) { const a = cellNum(m[1]), b = cellNum(m[2]); if (a != null && b != null) return v.num != null && v.num >= a && v.num <= b; }
    const neg = f.startsWith('!'); const alts = (neg ? f.slice(1) : f).toLowerCase().split('|').map(s => s.trim()).filter(Boolean);
    const hit = alts.some(a => v.low.includes(a) || v.shown.toLowerCase().includes(a));
    return neg ? !hit : hit;
  }

  function apply(reorder) {
    const active = Object.entries(st.filters).filter(([ci, f]) => f !== '' && f != null && cols[ci] && !cols[ci].nofilter);
    let shown = 0;
    for (const g of groups) {
      const ok = active.every(([ci, f]) => match(g.vals[ci], f, cols[ci]));
      for (const r of g.rows) r.style.display = ok ? '' : 'none';
      if (ok) shown++;
    }
    if (reorder) {
      const ci = st.sort, col = cols[ci];
      const order = groups.slice();
      if (ci != null && col) order.sort((a, b) => {
        const x = a.vals[ci], y = b.vals[ci];
        if (col.numeric) {
          if (x?.num == null && y?.num == null) return a.idx - b.idx;
          if (x?.num == null) return 1; if (y?.num == null) return -1;      // blanks always last
          return (x.num - y.num) * st.dir || a.idx - b.idx;
        }
        return (x?.text || '').localeCompare(y?.text || '', undefined, { numeric: true, sensitivity: 'base' }) * st.dir || a.idx - b.idx;
      });
      else order.sort((a, b) => a.idx - b.idx);
      for (const g of order) for (const r of g.rows) parent.appendChild(r);
      for (const r of statics) parent.appendChild(r);
    }
    ths.forEach((th, i) => {
      th.querySelector('.sort-ind').textContent = st.sort === i ? (st.dir > 0 ? ' ▲' : ' ▼') : '';
      th.classList.toggle('sorted', st.sort === i);
      th.classList.toggle('filtered', active.some(([ci]) => +ci === i));
    });
    const showCap = groups.length > 6 || active.length || st.sort != null;
    cap.style.display = showCap ? '' : 'none';
    cap.innerHTML = `<span class="muted">${active.length ? `${shown} of ${groups.length}` : groups.length} rows</span>
      ${active.length ? '<button class="btn sm ghost" data-clear-f>✕ clear filters</button>' : ''}${st.sort != null ? '<button class="btn sm ghost" data-clear-s>✕ clear sort</button>' : ''} ${tip('tbl.help')}`;
    cap.querySelector('[data-clear-f]')?.addEventListener('click', () => {
      st.filters = {}; table.querySelectorAll('.th-f input, .th-f select').forEach(i => { i.value = ''; }); apply(false);
    });
    cap.querySelector('[data-clear-s]')?.addEventListener('click', () => { st.sort = null; apply(true); });
    if (typeof st.onApply === 'function') st.onApply(active, shown); // optional per-table hook (e.g. cross-file task search)
  }
  apply(true);
}
