#!/usr/bin/env python3
"""Markdown tables from comm_channel_analysis.py output. Usage: python3 comm_channel_tables.py [comm_channel_out.json]"""
import json, sys, os, collections, statistics as st

HERE = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'comm_channel_out.json')))
BATCHES = ['hard2.0-cooking-20261207', 'hard2.0-crafting-20261207', 'hard2.1-20261208',
           'hard2.0x2-cooking-20261207', 'hard2.0x2-crafting-20261207', 'hard2.1x2-20261208']


def pct(a, b):
    return f'{100 * a / b:.0f}%' if b else '–'


def stats(rs):
    msgs = sum(r['msgs'] for r in rs); starts = sum(r['starts'] for r in rs)
    F = [f for r in rs for f in r['fates']]
    got = [f for f in F if f['delivered_after'] is not None]
    never = [f for f in F if f['delivered_after'] is None and f['left_s'] >= 60]
    C = collections.Counter(); T = collections.defaultdict(lambda: [0, 0, 0.0])
    for r in rs:
        C.update(r['calls'])
        for k, v in r['tok'].items():
            for i in range(3):
                T[k][i] += v[i]
    calls = sum(C.values()); cost = sum(v[2] for v in T.values())
    forced = [x for r in rs for x in r['forced']]
    Rc = collections.Counter(); [Rc.update(r['reactions']) for r in rs]
    return dict(
        runs=len(rs), msgs=msgs, starts=starts, turned=len(F), per100=100 * len(F) / msgs,
        of_starts=pct(sum(f['was_start'] for f in F), starts),
        phantom=pct(sum(bool(f['phantom']) for f in F), len(F)),
        got=pct(len(got), len(F)), delay=st.median([f['delivered_after'] for f in got]) if got else float('nan'),
        never=pct(len(never), len(F)), redirect=pct(sum(f['redirected'] for f in F), len(F)),
        forced=len(forced), forced_per100=100 * len(forced) / starts if starts else 0, forced_live=pct(forced.count('live dialogue'), len(forced)),
        ta_calls=pct(C['turn-away notice'], calls), ta_cost=pct(T['turn-away notice'][2], cost), ta_usd=T['turn-away notice'][2],
        end_calls=pct(C['other conversation end'], calls), mem_calls=pct(C['memory'], calls), cost=cost, calls=calls,
        mem_busy=pct(sum(r['mem_busy'] for r in rs), sum(r['mem_updates'] for r in rs)),
        gridlock=sum(r['gridlock'] for r in rs) / len(rs),
        team=pct(sum(r['team_addr'] for r in rs), msgs), third=pct(sum(r['third_addr'] for r in rs), msgs),
        pubchat=sum(r['undel'].get('no open conversation: reply went to public chat', 0) for r in rs),
        superseded=sum(r['undel'].get('superseded (reply discarded)', 0) for r in rs),
        react=Rc,
    )


def table(groups):
    cols = [('runs', 'Runs'), ('msgs', 'Model messages'), ('turned', 'Turn-aways'), ('per100', 'per 100 messages'),
            ('of_starts', 'Openings turned away'), ('phantom', 'Phantom busy'), ('got', 'Got through later'),
            ('delay', 'Median delay (s)'), ('never', 'Never got through'), ('redirect', 'Wrote to another agent within 30 s'),
            ('forced_per100', 'Forced ends per 100 openings'), ('forced_live', 'Forced ends that cut a live dialogue'),
            ('ta_calls', 'Model calls on turn-away notices'), ('ta_cost', 'Cost share'), ('mem_busy', 'Memory notes saying someone is busy'),
            ('gridlock', 'Gridlock episodes per run')]
    out = ['| Group | ' + ' | '.join(c[1] for c in cols) + ' |', '|---|' + '---|' * len(cols)]
    for name, rs in groups:
        s = stats(rs)
        cells = []
        for k, _ in cols:
            v = s[k]
            cells.append(f'{v:.1f}' if isinstance(v, float) else str(v))
        out.append(f'| {name} | ' + ' | '.join(cells) + ' |')
    return '\n'.join(out)


by_batch = [(b, [r for r in R if r['batch'] == b]) for b in BATCHES]
print('### By batch\n')
print(table(by_batch + [('**3 agents**', [r for r in R if r['agents'] == 3]), ('**6 agents**', [r for r in R if r['agents'] == 6]), ('**all**', R)]))
print('\n### By model and team size\n')
groups = []
for m in ['gpt-luna', 'haiku', 'grok', 'deepseek']:
    for n in (3, 6):
        groups.append((f'{m}, {n}', [r for r in R if r['model'] == m and r['agents'] == n]))
print(table(groups))
for n in (3, 6, None):
    s = stats([r for r in R if n is None or r['agents'] == n])
    tot = sum(s['react'].values())
    print(f"\nagents={n or 'all'}: reactions to a turn-away notice: " + ', '.join(f'{k} {100 * v / tot:.0f}%' for k, v in s['react'].most_common()))
    print(f"  turn-away notice calls cost ${s['ta_usd']:.2f} of ${s['cost']:.2f}; conversation-end calls {s['end_calls']}; memory calls {s['mem_calls']}; "
          f"team-address {s['team']}, third-agent address {s['third']}; replies only in public chat {s['pubchat']}; replies discarded {s['superseded']}")
