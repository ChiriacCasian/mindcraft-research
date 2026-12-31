#!/usr/bin/env python3
"""Tables for research/project/analysis/failure_modes.md from the per-run output of failure_analysis.py.
Usage: failure_analysis_tables.py FA_JSON"""
import json, sys, collections

d = json.load(open(sys.argv[1]))
MODELS = ['gpt-luna', 'haiku', 'grok', 'deepseek']


def groups():
    yield 'all', d
    for n in (3, 6):
        yield f'{n} agents', [r for r in d if r['agents'] == n]
    for m in MODELS:
        yield m, [r for r in d if r['model'] == m]
    yield 'succeeded', [r for r in d if r['success']]
    yield 'failed', [r for r in d if not r['success']]


def pct(a, b):
    return f"{100 * a / b:.0f}%" if b else '-'


def runs_with(rs, f):
    return pct(sum(1 for r in rs if f(r)), len(rs))


def ratio(rs, a, b):
    return pct(sum(r[a] for r in rs), sum(r[b] for r in rs))


def table(title, cols):
    print(f"\n### {title}\n")
    print('| group | runs | ' + ' | '.join(c[0] for c in cols) + ' |')
    print('|---|---|' + '---|' * len(cols))
    for g, rs in groups():
        print(f"| {g} | {len(rs)} | " + ' | '.join(c[1](rs) for c in cols) + ' |')


def assoc(title, feats):
    print(f"\n### {title}: success rate with and without\n")
    print('| measure | runs with | success with | success without |')
    print('|---|---|---|---|')
    for name, f in feats:
        w = [r for r in d if f(r)]
        wo = [r for r in d if not f(r)]
        print(f"| {name} | {len(w)} | {pct(sum(r['success'] for r in w), len(w))} | {pct(sum(r['success'] for r in wo), len(wo))} |")


loop_back = lambda r: r['loop_items_back'] + r['loop_items_cycle3'] > 0
table('Loops: share of runs with at least one', [
    ('items passed back', lambda rs: runs_with(rs, loop_back)),
    ('same ask 3+ times', lambda rs: runs_with(rs, lambda r: r['loop_ask_loops'] > 0)),
    ('turned away 3+ in a row', lambda rs: runs_with(rs, lambda r: r['loop_turnaway_chains3'] > 0)),
    ('same failing command 3+', lambda rs: runs_with(rs, lambda r: r['loop_cmd_retry_loops'] > 0)),
    ('chatter stretch', lambda rs: runs_with(rs, lambda r: r['loop_chatter_s'] > 0)),
])
table('Loops: volume', [
    ('repeated asks / asks', lambda rs: ratio(rs, 'loop_repeat_requests', 'n_requests')),
    ('near-duplicate msgs / msgs', lambda rs: ratio(rs, 'loop_dup_msgs', 'n_msgs')),
    ('turned away / msgs', lambda rs: ratio(rs, 'n_turned', 'n_msgs')),
    ('retry-loop calls / cmds', lambda rs: ratio(rs, 'loop_cmd_retry_calls', 'n_cmds')),
    ('chatter time / run time', lambda rs: ratio(rs, 'loop_chatter_s', 'log_s')),
    ('msgs in chatter / msgs', lambda rs: ratio(rs, 'loop_chatter_msgs', 'n_msgs')),
    ('items passed back / delivered gives', lambda rs: pct(sum(r['loop_items_back'] + r['loop_items_cycle3'] for r in rs), sum(r['gives_ok'] for r in rs))),
])

table('Write after write (an agent undoes a teammate\'s progress-making action)', [
    ('runs with WAW', lambda rs: runs_with(rs, lambda r: r['waw_events'] > 0)),
    ('events', lambda rs: str(sum(r['waw_events'] for r in rs))),
    ('regressive give', lambda rs: str(sum(r['waw_by_kind'].get('give', 0) for r in rs))),
    ('destructive craft/discard', lambda rs: str(sum(r['waw_by_kind'].get('craftRecipe', 0) + r['waw_by_kind'].get('discard', 0) + r['waw_by_kind'].get('smeltItem', 0) for r in rs))),
    ('bystander pickup', lambda rs: str(sum(r['waw_by_kind'].get('pickup', 0) for r in rs))),
    ('progress lost (sum dP)', lambda rs: f"{sum(r['waw_dP_sum'] for r in rs):.1f}"),
    ('self-regressions', lambda rs: str(sum(r['selfreg_events'] for r in rs))),
    ('drops made good in 60 s', lambda rs: str(sum(r['transient_drops'] for r in rs))),
    ('harness craft losses', lambda rs: str(sum(r['craft_loss_events'] for r in rs))),
])
table('Plan overrides and harness reply overwrites (related, not counted as WAW)', [
    ('runs with crafter-claim conflict', lambda rs: runs_with(rs, lambda r: r['waw_claim_conflicts'] > 0)),
    ('conflicts (blind)', lambda rs: f"{sum(r['waw_claim_conflicts'] for r in rs)} ({sum(r['waw_claim_conflicts_blind'] for r in rs)})"),
    ('replies overwritten', lambda rs: str(sum(r['waw_reply_discarded'] + r['waw_reply_superseded'] for r in rs))),
    ('commands lost for good', lambda rs: str(sum(r['waw_cmds_lost'] for r in rs))),
    ('gives lost for good', lambda rs: str(sum(r['waw_gives_lost'] for r in rs))),
])

table('Phantom requirements', [
    ('runs with phantom pursuit cmd', lambda rs: runs_with(rs, lambda r: r['phantom_cmds'] > 0)),
    ('phantom items / requested items', lambda rs: ratio(rs, 'phantom_req_items', 'req_items')),
    ('of which planner listed first', lambda rs: ratio(rs, 'phantom_req_planner', 'phantom_req_items')),
    ('phantom pursuit cmds', lambda rs: str(sum(r['phantom_cmds'] for r in rs))),
    ('of which planner listed first', lambda rs: ratio(rs, 'phantom_cmds_planner', 'phantom_cmds')),
    ('time in phantom cmds / run time', lambda rs: ratio(rs, 'phantom_cmd_s', 'log_s')),
])

R = ['ok', 'bystander_pickup', 'item_not_held', 'no_result', 'to_self', 'picked_back_up', 'too_close', 'never_received', 'recipient_not_found', 'partial', 'other']
table('Hand-overs: outcome of every give attempt', [
    ('attempts', lambda rs: str(sum(r['give_attempts'] for r in rs))),
    ('failed (excl. to self)', lambda rs: ratio(rs, 'give_failed', 'give_attempts')),
] + [(k, (lambda k: lambda rs: str(sum(r['give_reasons'].get(k, 0) for r in rs)))(k)) for k in R[1:]])
table('Hand-overs: what the giver did after a failure (item-not-held excluded)', [
    ('failures', lambda rs: str(sum(r['give_fail_then_claim'] + r['give_fail_then_retry'] + r['give_fail_then_silent'] for r in rs))),
    ('claimed delivery', lambda rs: str(sum(r['give_fail_then_claim'] for r in rs))),
    ('retried within 90 s', lambda rs: str(sum(r['give_fail_then_retry'] for r in rs))),
    ('neither', lambda rs: str(sum(r['give_fail_then_silent'] for r in rs))),
])

table('False information relayed and assumed true (hand-over claims checked against the logs)', [
    ('hand-over claims', lambda rs: str(sum(r['handover_claims'] for r in rs))),
    ('false', lambda rs: f"{sum(r['false_claims'] for r in rs)} ({ratio(rs, 'false_claims', 'handover_claims')})"),
    ('runs with a false claim', lambda rs: runs_with(rs, lambda r: r['false_claims'] > 0)),
    ('recipient acted on it first', lambda rs: str(sum(r['false_reactions'].get('acted_on_it', 0) for r in rs))),
    ('recipient checked first', lambda rs: str(sum(r['false_reactions'].get('checked', 0) for r in rs))),
    ('no reaction', lambda rs: str(sum(r['false_reactions'].get('no_reaction', 0) for r in rs))),
    ('told a third agent', lambda rs: str(sum(r['false_told_third'] for r in rs))),
    ('tried to use it, told it lacked it', lambda rs: str(sum(r['false_failed_use'] for r in rs))),
])
FC = collections.Counter()
for r in d:
    FC.update(r['false_causes'])
print('\nFalse claims by cause: ' + ', '.join(f'{k} {v}' for k, v in FC.most_common()))

assoc('Outcome', [
    ('items passed back', loop_back),
    ('same ask 3+ times', lambda r: r['loop_ask_loops'] > 0),
    ('same failing command 3+', lambda r: r['loop_cmd_retry_loops'] > 0),
    ('chatter stretch >= 2 min total', lambda r: r['loop_chatter_s'] >= 120),
    ('any WAW event', lambda r: r['waw_events'] > 0),
    ('WAW regressive give', lambda r: r['waw_by_kind'].get('give', 0) > 0),
    ('crafter-claim conflict', lambda r: r['waw_claim_conflicts'] > 0),
    ('phantom pursuit >= 5 cmds', lambda r: r['phantom_cmds'] >= 5),
    ('3+ failed gives', lambda r: r['give_failed'] >= 3),
    ('harness craft loss', lambda r: r['craft_loss_events'] > 0),
    ('false hand-over claim', lambda r: r['false_claims'] > 0),
    ('false claim acted on', lambda r: r['false_reactions'].get('acted_on_it', 0) > 0),
])

print('\n### Per task\n')
print('| task | runs | success | WAW runs | phantom items/asks | top phantom asks | failed gives |')
print('|---|---|---|---|---|---|---|')
by = collections.defaultdict(list)
for r in d:
    by[r['short']].append(r)
for t, rs in sorted(by.items()):
    top = collections.Counter()
    for r in rs:
        for k, v in r['phantom_req_top']:
            top[k] += v
    print(f"| {t} | {len(rs)} | {pct(sum(r['success'] for r in rs), len(rs))} | {runs_with(rs, lambda r: r['waw_events'] > 0)} | "
          f"{ratio(rs, 'phantom_req_items', 'req_items')} | {', '.join(f'{k} {v}' for k, v in top.most_common(3))} | {ratio(rs, 'give_failed', 'give_attempts')} |")
