"""Lead condition vs baseline: resolution, the direction failure mode, WAW, tokens and time.
python3 compare.py runs.json fa_out.json dir_out.json  (pairs: baseline batch -> lead batch, from PAIRS)"""
import json, sys, collections, statistics as st, re, bisect
from scipy.stats import fisher_exact
from scipy.stats.contingency import crosstab
import numpy as np
sys.path.insert(0, '/Users/user/IdeaProjects/mindcraft/research/profiling')
sys.path.insert(0, '/Users/user/IdeaProjects/mindcraft/research/profiling/lead_experiment')
import failure_analysis as fa, direction as D

PAIRS = json.loads(sys.argv[4]) if len(sys.argv) > 4 else {}
runs = json.load(open(sys.argv[1]))
FA = {(r['batch'], r['run']): r for r in json.load(open(sys.argv[2]))}
DI = {(r['batch'], r['short'], r['model'], r['rep']): r for r in json.load(open(sys.argv[3]))}
for r in runs:
    r['fa'] = FA[(r['batch'], r['run'])]
    r['di'] = DI[(r['batch'], r['short'], r['model'], r['rep'])]

def cmh(strata):
    """Cochran-Mantel-Haenszel test over 2x2 tables [[a,b],[c,d]] (rows: lead, baseline; cols: pass, fail)."""
    num = den = 0.0; mh_n = mh_d = 0.0
    for a, b, c, d in strata:
        n = a + b + c + d
        if n < 2:
            continue
        r1, c1 = a + b, a + c
        e = r1 * c1 / n
        v = r1 * (c + d) * c1 * (b + d) / (n * n * (n - 1)) if n > 1 else 0
        num += a - e; den += v
        mh_n += a * d / n; mh_d += b * c / n
    from scipy.stats import chi2
    stat = (abs(num) - 0.5) ** 2 / den if den else float('nan')
    return stat, 1 - chi2.cdf(stat, 1) if den else float('nan'), (mh_n / mh_d if mh_d else float('inf'))

def pct(x, n): return f"{x}/{n} ({100 * x / max(1, n):.0f}%)"

def flow(r):
    """Give direction for one run: share asked by receiver, away from better holder, to eventual crafter."""
    td = r['task_def']; tgt = td['target']; targets = dict(tgt) if isinstance(tgt, dict) else {tgt: td.get('number_of_target', 1)}
    snaps = collections.defaultdict(list); gives = []; msgs = []
    for raw in open(r['dir'] + '/agents.log', errors='replace'):
        m = fa.LINE.match(raw.rstrip('\n'))
        if not m: continue
        t, who, txt = fa.ts(m.group(1)), m.group(2), m.group(3)
        if who == 'main':
            mm = re.match(r'(\w+) sending message to (\w+): (.*)$', txt)
            if mm: msgs.append((t, mm.group(1), mm.group(2), mm.group(3)))
            continue
        if txt.startswith('Inventory: '):
            try: snaps[who].append((t, {fa.norm(k): v for k, v in json.loads(txt[11:]).get('now', {}).items()}))
            except Exception: pass
        mm = re.match(r'(\w+) received (\w+)\.$', txt)
        if mm and mm.group(1) != who: gives.append((t, who, mm.group(1)))
    REQ = re.compile(r"\b(give|send|pass|toss|hand|bring)\b[^.!?]{0,40}\b(me|my way)\b|\bcan (i|you) (have|get|give|send|pass)|\bneed (your|the|that|those|it|them)\b|\bgimme\b|\bpls (give|send|pass)|\bshare\b")
    def inv(a, t):
        L = snaps.get(a, []); T = [x[0] for x in L]; i = bisect.bisect_left(T, t - 4) - 1
        return L[i][1] if i >= 0 else {}
    def cov(s): return sum(1.0 if s.get(tg, 0) >= q else fa.coverage(tg, q, s) for tg, q in targets.items()) / len(targets)
    E = r['di']['E']; c = collections.Counter()
    for (t, a, b) in gives:
        ca, cb = cov(inv(a, t)), cov(inv(b, t))
        c['gives'] += 1; c['down'] += ca > cb + 1e-9; c['toE'] += b == E
        c['asked'] += any(fr == b and to == a and t - 90 <= tm <= t and REQ.search(D.strip(tx).lower()) for (tm, fr, to, tx) in msgs)
    return c

def summarize(label, rs):
    n = len(rs)
    if not n: return
    s = sum(r['success'] for r in rs)
    succ_t = sorted(r['duration_s'] for r in rs if r['success'])
    f = collections.Counter()
    for r in rs: f.update(flow(r))
    m = lambda k: st.mean(r['di'][k] for r in rs if r['di'].get(k) is not None) if any(r['di'].get(k) is not None for r in rs) else float('nan')
    first60 = sum(1 for r in rs if r['di']['t_first_nom_E'] is not None and r['di']['t_first_nom_E'] <= 60)
    conv = [r['di']['t_converge'] for r in rs if r['di']['t_converge'] is not None]
    agent_s = sum(r['duration_s'] * r['agents'] for r in rs)
    row = dict(
        runs=n, passed=pct(s, n), median_success_s=(st.median(succ_t) if succ_t else None),
        crafter_named_60s=pct(first60, n), team_agreed=f"{100 * len(conv) / n:.0f}% (median {st.median(conv):.0f}s)" if conv else '0%',
        agents_know_crafter=f"{100 * m('reach_E'):.0f}%", final_agree_on_crafter=f"{100 * m('final_agree_E'):.0f}%",
        mem_names_crafter=f"{100 * m('mem_role_share'):.0f}%", gives_asked=f"{100 * f['asked'] / max(1, f['gives']):.0f}%",
        gives_away_from_better_holder=f"{100 * f['down'] / max(1, f['gives']):.0f}%", gives_to_crafter=f"{100 * f['toE'] / max(1, f['gives']):.0f}%",
        waw_runs=pct(sum(r['fa']['waw_events'] > 0 for r in rs), n), waw_events=sum(r['fa']['waw_events'] for r in rs),
        tables_crafted=sum(r['fa']['waw_tables_crafted'] for r in rs), phantom5_runs=pct(sum(r['fa']['phantom_cmds'] >= 5 for r in rs), n),
        chatter_share=f"{100 * sum(r['fa']['loop_chatter_s'] for r in rs) / max(1, sum(r['fa']['log_s'] for r in rs)):.0f}%",
        msgs_per_run=f"{st.mean(r['fa']['n_msgs'] for r in rs):.0f}", turned_away=f"{100 * sum(r['fa']['n_turned'] for r in rs) / max(1, sum(r['fa']['n_msgs'] for r in rs)):.0f}%",
        give_fail=f"{100 * sum(r['fa']['give_failed'] for r in rs) / max(1, sum(r['fa']['give_attempts'] for r in rs)):.0f}%",
        cost=f"${sum(r['cost'] for r in rs):.2f}", cost_per_run=f"${sum(r['cost'] for r in rs) / n:.3f}", cost_per_pass=f"${sum(r['cost'] for r in rs) / max(1, s):.2f}",
        calls_per_run=f"{sum(r['llm_calls'] for r in rs) / n:.0f}", input_M=f"{sum(r['input_tokens'] for r in rs) / 1e6:.1f}",
        output_M=f"{sum(r['output_tokens'] for r in rs) / 1e6:.2f}", cached=f"{100 * sum(r['cached_tokens'] for r in rs) / max(1, sum(r['input_tokens'] for r in rs)):.0f}%",
        s_per_call=f"{sum(r['latency_s'] for r in rs) / max(1, sum(r['llm_calls'] for r in rs)):.2f}", wait_share=f"{100 * sum(r['latency_s'] for r in rs) / max(1, agent_s):.0f}%",
        run_hours=f"{sum(r['duration_s'] for r in rs) / 3600:.2f}")
    return row

def table(rows, cols):
    keys = list(next(iter(rows.values())).keys())
    print('| measure | ' + ' | '.join(cols) + ' |'); print('|---' * (len(cols) + 1) + '|')
    for k in keys: print(f'| {k} | ' + ' | '.join(str(rows[c][k]) for c in cols) + ' |')

for base, lead in PAIRS.items():
    B = [r for r in runs if r['batch'] == base]; L = [r for r in runs if r['batch'] == lead]
    print(f'\n## {base}  vs  {lead}\n')
    rows = {'baseline': summarize('baseline', B), 'lead': summarize('lead', L)}
    table(rows, ['baseline', 'lead'])
    # per model and per task pass rates
    print('\n| stratum | baseline | lead |\n|---|---|---|')
    for key in ('model', 'short'):
        for v in sorted({r[key] for r in B + L}):
            b = [r for r in B if r[key] == v]; l = [r for r in L if r[key] == v]
            print(f"| {v} | {pct(sum(r['success'] for r in b), len(b))} | {pct(sum(r['success'] for r in l), len(l))} |")
    strata = []
    for (t, mo) in {(r['short'], r['model']) for r in B + L}:
        l = [r for r in L if r['short'] == t and r['model'] == mo]; b = [r for r in B if r['short'] == t and r['model'] == mo]
        strata.append((sum(r['success'] for r in l), sum(not r['success'] for r in l), sum(r['success'] for r in b), sum(not r['success'] for r in b)))
    stat, p, orr = cmh(strata)
    ls, ln = sum(r['success'] for r in L), len(L); bs, bn = sum(r['success'] for r in B), len(B)
    print(f"\nFisher (pooled): p={fisher_exact([[ls, ln - ls], [bs, bn - bs]])[1]:.4f}; CMH over task x model: chi2={stat:.2f} p={p:.4f} common OR={orr:.2f}")
    print('harness:', {r['code_hash'] for r in B}, '->', {r['code_hash'] for r in L})
