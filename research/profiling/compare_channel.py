#!/usr/bin/env python3
"""Compare conditions (e.g. lock channel baseline vs inbox channel) batch by batch.

Inputs: one runs index per condition (failure_analysis_runs.mjs output) and the matching comm_channel_analysis.py output.
  python3 compare_channel.py <name>=<runs.json>:<comm.json> <name>=<runs.json>:<comm.json> [...] [--pairs A/B,C/D]
Each condition can hold several batches; rows are matched by the batch family (batch name without date and condition
suffix), so hard2.1x2-20261208 and hard2.1x2-inbox-20261215 are compared with each other.

Pass rates: per model, per task and pooled with a Cochran-Mantel-Haenszel test over (batch family, task, model) strata.
Read everything as this many runs allow: 48 runs per batch per condition.
"""
import json, sys, re, math, collections, statistics as st

args = [a for a in sys.argv[1:] if not a.startswith('--')]
conds = []
for a in args:
    name, files = a.split('=', 1)
    rf, cf = files.split(':')
    runs = {r['run']: r for r in json.load(open(rf))}
    comm = {c['run']: c for c in json.load(open(cf))}
    rows = []
    for k, r in runs.items():
        c = comm.get(k)
        if c is None:
            continue
        rows.append({**r, 'c': c})
    conds.append((name, rows))


def family(batch):
    # hard2.1x2-20261208, hard2.1x2-lead-20261215, hard2.1x2-inbox-20261215, hard2.1x2-combined-20261216 -> hard2.1x2
    return re.sub(r'(-(inbox|lead|verify|combined|queue))?-\d{8}$', '', batch)


def q(x, p):
    x = sorted(x)
    return x[min(len(x) - 1, int(p * (len(x) - 1) + 0.5))] if x else float('nan')


def cmh(tables):
    """tables: list of (a, b, c, d) = (cond1 pass, cond1 fail, cond2 pass, cond2 fail). Returns chi2 (cc), p, MH odds ratio."""
    num = den = 0.0
    sa = sea = sva = 0.0
    for a, b, c, d in tables:
        n = a + b + c + d
        if n < 2 or (a + c) == 0 or (b + d) == 0 or (a + b) == 0 or (c + d) == 0:
            continue
        ea = (a + b) * (a + c) / n
        va = (a + b) * (c + d) * (a + c) * (b + d) / (n * n * (n - 1))
        sa += a; sea += ea; sva += va
        num += a * d / n; den += b * c / n
    if sva == 0:
        return float('nan'), float('nan'), float('nan')
    chi2 = (abs(sa - sea) - 0.5) ** 2 / sva
    p = math.erfc(math.sqrt(chi2 / 2))
    orr = num / den if den else float('inf')
    return chi2, p, orr


def summary(rows):
    n = len(rows)
    passed = [r for r in rows if r['success']]
    C = [r['c'] for r in rows]
    msgs = sum(c['msgs'] for c in C); starts = sum(c['starts'] for c in C)
    turned = sum(c['turned'] for c in C)
    calls = collections.Counter(); cost_by = collections.Counter()
    for c in C:
        calls.update(c['calls'])
        for k, v in c['tok'].items():
            cost_by[k] += v[2]
    tot_calls = sum(calls.values()); tot_cost = sum(cost_by.values())
    heard = [h for c in C for h, l in zip(c['heard'], c['msg_left']) if l >= 60]
    heard_ok = [h for h in heard if h is not None]
    undel = collections.Counter(); [undel.update(c['undel']) for c in C]
    batches = [b for c in C for b in c.get('inbox_batches', [])]
    dur = [r['duration_s'] for r in rows]
    wait = sum(c['latency_s'] for c in C) / sum(r['duration_s'] * r['agents'] for r in rows)
    return dict(
        runs=n, passed=len(passed), rate=len(passed) / n if n else float('nan'),
        t_success_med=st.median([r['duration_s'] for r in passed]) if passed else float('nan'),
        t_success_p75=q([r['duration_s'] for r in passed], .75) if passed else float('nan'),
        dur_mean=st.mean(dur),
        cost=sum(r['totals']['cost'] for r in rows), cost_run=st.mean([r['totals']['cost'] for r in rows]),
        cost_pass=sum(r['totals']['cost'] for r in rows) / len(passed) if passed else float('nan'),
        calls_run=st.mean([r['totals']['calls'] for r in rows]),
        in_run=st.mean([r['totals']['in'] for r in rows]) / 1e6, out_run=st.mean([r['totals']['out'] for r in rows]) / 1e3,
        cached=sum(r['totals']['cached'] for r in rows) / max(1, sum(r['totals']['in'] for r in rows)),
        in_per_min=sum(r['totals']['in'] for r in rows) / sum(r['duration_s'] for r in rows) * 60 / 1e3,
        wait_share=wait,
        msgs_run=msgs / n, msgs_per_min=msgs / sum(dur) * 60,
        turned_run=turned / n, turned_pct_starts=sum(c['turned_starts'] for c in C) / max(1, starts),
        forced_run=sum(len(c['forced']) for c in C) / n,
        phantom=sum(1 for c in C for f in c['fates'] if f['phantom']) / n,
        notice_calls=(calls['turn-away notice'] + calls['other conversation end'] + calls['undelivered notice'] + calls['wait reminder']) / max(1, tot_calls),
        notice_cost=(cost_by['turn-away notice'] + cost_by['other conversation end'] + cost_by['undelivered notice'] + cost_by['wait reminder']) / max(1e-9, tot_cost),
        turnaway_calls=calls['turn-away notice'] / max(1, tot_calls),
        memory_calls=calls['memory'] / max(1, tot_calls),
        should_respond=calls['should_respond'] / n,
        heard_med=st.median(heard_ok) if heard_ok else float('nan'), heard_p90=q(heard_ok, .9),
        never_heard=1 - len(heard_ok) / max(1, len(heard)),
        superseded=undel.get('superseded (reply discarded)', 0) / n,
        pubchat=(undel.get('no open conversation: reply went to public chat', 0) + undel.get('conversation ended: reply went to public chat', 0)) / n,
        discards=sum(c['discards'] for c in C) / n,
        mem_busy=sum(c['mem_busy'] for c in C) / max(1, sum(c['mem_updates'] for c in C)),
        gridlock=sum(c['gridlock'] for c in C) / n,
        team_addr=sum(c['team_addr'] for c in C) / max(1, msgs), third_addr=sum(c['third_addr'] for c in C) / max(1, msgs),
        batch_n=len(batches), batch_size=st.mean([b[0] for b in batches]) if batches else float('nan'),
        batch_multi=sum(1 for b in batches if b[1] > 1) / len(batches) if batches else float('nan'),
        batch_targets_multi=sum(1 for b in batches if b[2] > 1) / len(batches) if batches else float('nan'),
        inbox_wait_med=st.median([b[3] for b in batches]) if batches else float('nan'),
        inbox_wait_p90=q([b[3] for b in batches], .9) if batches else float('nan'),
    )


ROWS = [
    ('runs', 'Runs', '{:.0f}'), ('passed', 'Passed', '{:.0f}'), ('rate', 'Pass rate', '{:.0%}'),
    ('t_success_med', 'Median time to success (s)', '{:.0f}'), ('t_success_p75', '75th pct time to success (s)', '{:.0f}'),
    ('dur_mean', 'Mean run duration (s)', '{:.0f}'),
    ('cost', 'Cost', '${:.2f}'), ('cost_run', 'Cost per run', '${:.3f}'), ('cost_pass', 'Cost per pass', '${:.3f}'),
    ('calls_run', 'Model calls per run', '{:.0f}'), ('in_run', 'Input tokens per run (M)', '{:.2f}'), ('out_run', 'Output tokens per run (k)', '{:.1f}'),
    ('in_per_min', 'Input tokens per minute (k)', '{:.0f}'), ('cached', 'Cached input share', '{:.0%}'), ('wait_share', 'Wait share (model latency / agent time)', '{:.0%}'),
    ('msgs_run', 'Model messages per run', '{:.0f}'), ('msgs_per_min', 'Messages per minute', '{:.1f}'),
    ('turned_run', 'Turn-aways per run', '{:.1f}'), ('turned_pct_starts', 'Openings turned away', '{:.0%}'),
    ('forced_run', 'Forced conversation ends per run', '{:.1f}'), ('phantom', 'Phantom-busy turn-aways per run', '{:.1f}'),
    ('gridlock', 'Gridlock episodes per run', '{:.1f}'),
    ('heard_med', 'Time to be heard, median (s)', '{:.1f}'), ('heard_p90', 'Time to be heard, 90th pct (s)', '{:.1f}'), ('never_heard', 'Messages never heard (60 s+ left)', '{:.1%}'),
    ('notice_calls', 'Calls on channel notices', '{:.0%}'), ('notice_cost', 'Cost on channel notices', '{:.0%}'), ('memory_calls', 'Memory-summary calls', '{:.0%}'),
    ('should_respond', 'Should-respond calls per run', '{:.1f}'),
    ('superseded', 'Replies discarded unsent per run', '{:.1f}'), ('discards', 'Generations discarded per run', '{:.1f}'),
    ('pubchat', 'Replies only in public chat per run', '{:.1f}'),
    ('mem_busy', 'Memory notes saying someone is busy', '{:.0%}'),
    ('team_addr', 'Messages addressing the whole team', '{:.1%}'), ('third_addr', 'Messages addressing a third agent', '{:.1%}'),
    ('batch_n', 'Inbox batches', '{:.0f}'), ('batch_size', 'Messages per inbox batch', '{:.2f}'), ('batch_multi', 'Batches with 2+ senders', '{:.0%}'),
    ('inbox_wait_med', 'Inbox wait before answer, median (s)', '{:.1f}'), ('inbox_wait_p90', 'Inbox wait before answer, 90th pct (s)', '{:.1f}'),
]


def table(groups):
    S = [(name, summary(rows)) for name, rows in groups]
    out = ['| Measure | ' + ' | '.join(n for n, _ in S) + ' |', '|---|' + '---|' * len(S)]
    for k, label, fmt in ROWS:
        cells = []
        for _, s in S:
            v = s[k]
            cells.append('–' if isinstance(v, float) and math.isnan(v) else fmt.format(v))
        out.append(f'| {label} | ' + ' | '.join(cells) + ' |')
    return '\n'.join(out)


fams = sorted({family(r['batch']) for _, rows in conds for r in rows})
for fam in fams + ['all']:
    groups = [(name, [r for r in rows if fam == 'all' or family(r['batch']) == fam]) for name, rows in conds]
    if any(not g for _, g in groups):
        continue
    print(f'\n## {fam}\n')
    print(table(groups))
    # pass rates by model and task
    for key in ('model', 'short'):
        print(f'\nPass rate by {key}:')
        vals = sorted({r[key] for _, g in groups for r in g})
        print('| ' + key + ' | ' + ' | '.join(n for n, _ in groups) + ' |')
        print('|---|' + '---|' * len(groups))
        for v in vals:
            cells = []
            for _, g in groups:
                x = [r for r in g if r[key] == v]
                cells.append(f"{sum(r['success'] for r in x)}/{len(x)}" if x else '–')
            print(f'| {v} | ' + ' | '.join(cells) + ' |')
    if len(groups) >= 2:
        (n1, g1), (n2, g2) = groups[0], groups[1]
        strata = collections.defaultdict(lambda: [0, 0, 0, 0])
        for r in g2:
            s = strata[(family(r['batch']), r['short'], r['model'])]; s[0 if r['success'] else 1] += 1
        for r in g1:
            s = strata[(family(r['batch']), r['short'], r['model'])]; s[2 if r['success'] else 3] += 1
        chi2, p, orr = cmh([tuple(v) for v in strata.values()])
        print(f'\nCMH over {len(strata)} (batch, task, model) strata, {n2} vs {n1}: chi2 = {chi2:.2f}, p = {p:.3f}, MH odds ratio = {orr:.2f}')
