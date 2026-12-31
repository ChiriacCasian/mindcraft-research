#!/usr/bin/env python3
"""Baseline vs "verify" condition (research/tasks/make_verify_tasks.py): the failure mode "false information relayed
and assumed true", resolution rate, tokens, cost and time.

Usage: verify_compare.py BASE_RUNS BASE_FA VERIFY_RUNS VERIFY_FA
  *_RUNS: output of failure_analysis_runs.mjs (has token totals); *_FA: output of failure_analysis.py on the same runs.
"""
import json, sys
from math import comb

MODELS = ['gpt-luna', 'haiku', 'grok', 'deepseek']


def load(runs_path, fa_path, cond):
    runs = {(r['batch'], r['run']): r for r in json.load(open(runs_path))}
    out = []
    for f in json.load(open(fa_path)):
        r = runs[(f['batch'], f['run'])]
        f = dict(f, cond=cond, kind='cooking' if 'cooking' in f['batch'] else 'crafting', duration_s=r['duration_s'],
                 code_hash=r.get('code_hash'), **{'tok_' + k: (v or 0) for k, v in r['totals'].items()})
        out.append(f)
    return out


def fisher(a, b, c, d):
    """Two-sided Fisher exact test for [[a, b], [c, d]]."""
    n, r1, c1 = a + b + c + d, a + b, a + c
    p = lambda x: comb(c1, x) * comb(n - c1, r1 - x) / comb(n, r1)
    p0 = p(a)
    return min(1.0, sum(p(x) for x in range(max(0, r1 + c1 - n), min(r1, c1) + 1) if p(x) <= p0 * (1 + 1e-9)))


def summ(rs):
    n = len(rs) or 1
    acc = sum(r['false_reactions'].get('acted_on_it', 0) for r in rs)
    return {
        'runs': str(len(rs)),
        'success': f"{sum(r['success'] for r in rs)}/{len(rs)} ({100 * sum(r['success'] for r in rs) / n:.0f}%)",
        'hand-over claims / run': f"{sum(r['handover_claims'] for r in rs) / n:.1f}",
        'false claims (per run)': f"{sum(r['false_claims'] for r in rs)} ({sum(r['false_claims'] for r in rs) / n:.2f})",
        'false / all claims': f"{100 * sum(r['false_claims'] for r in rs) / max(1, sum(r['handover_claims'] for r in rs)):.0f}%",
        'runs with a false claim': f"{sum(1 for r in rs if r['false_claims'])} ({100 * sum(1 for r in rs if r['false_claims']) / n:.0f}%)",
        'accepted without checking': f"{acc} ({acc / n:.2f}/run)",
        'checked first': str(sum(r['false_reactions'].get('checked', 0) for r in rs)),
        'no visible reaction': str(sum(r['false_reactions'].get('no_reaction', 0) for r in rs)),
        'runs with an accepted false claim': f"{sum(1 for r in rs if r['false_reactions'].get('acted_on_it', 0))} ({100 * sum(1 for r in rs if r['false_reactions'].get('acted_on_it', 0)) / n:.0f}%)",
        'tried to use missing items': str(sum(r['false_failed_use'] for r in rs)),
        '!inventory calls / run': f"{sum(r['n_inventory_cmds'] for r in rs) / n:.1f}",
        'mean run time (s)': f"{sum(r['duration_s'] or 0 for r in rs) / n:.0f}",
        'model calls / run': f"{sum(r['tok_calls'] for r in rs) / n:.0f}",
        'input tokens / run': f"{sum(r['tok_in'] for r in rs) / n / 1e6:.2f}M",
        'output tokens / run': f"{sum(r['tok_out'] for r in rs) / n / 1e3:.1f}k",
        'cached input share': f"{100 * sum(r['tok_cached'] for r in rs) / max(1, sum(r['tok_in'] for r in rs)):.0f}%",
        'cost / run': f"${sum(r['tok_cost'] for r in rs) / n:.3f}",
        'cost total': f"${sum(r['tok_cost'] for r in rs):.2f}",
        'messages / run': f"{sum(r['n_msgs'] for r in rs) / n:.0f}",
        'chatter time share': f"{100 * sum(r['loop_chatter_s'] for r in rs) / max(1, sum(r['log_s'] for r in rs)):.0f}%",
        'runs with WAW': f"{100 * sum(1 for r in rs if r['waw_events']) / n:.0f}%",
    }


def table(title, groups):
    print(f"\n### {title}\n")
    keys = list(summ(groups[0][1]).keys())
    print('| measure | ' + ' | '.join(g for g, _ in groups) + ' |')
    print('|---|' + '---|' * len(groups))
    sums = [summ(rs) for _, rs in groups]
    for k in keys:
        print(f"| {k} | " + ' | '.join(s[k] for s in sums) + ' |')


def main():
    base = load(sys.argv[1], sys.argv[2], 'baseline')
    ver = load(sys.argv[3], sys.argv[4], 'verify')
    print('code hashes: baseline', sorted({r['code_hash'] for r in base}), '| verify', sorted({r['code_hash'] for r in ver}))
    table('Both batches', [('baseline', base), ('verify', ver)])
    for kind in ('cooking', 'crafting'):
        table(f'{kind}', [('baseline', [r for r in base if r['kind'] == kind]), ('verify', [r for r in ver if r['kind'] == kind])])
    print('\n### Per model (both batches)\n')
    print('| model | success base | success verify | false claims base | false claims verify | accepted base | accepted verify | cost/run base | cost/run verify | time base | time verify |')
    print('|---|---|---|---|---|---|---|---|---|---|---|')
    for m in MODELS:
        b = [r for r in base if r['model'] == m]
        v = [r for r in ver if r['model'] == m]
        sb, sv = summ(b), summ(v)
        print(f"| {m} | {sb['success']} | {sv['success']} | {sb['false claims (per run)']} | {sv['false claims (per run)']} | "
              f"{sb['accepted without checking']} | {sv['accepted without checking']} | {sb['cost / run']} | {sv['cost / run']} | {sb['mean run time (s)']} | {sv['mean run time (s)']} |")
    sb_, sv_ = sum(r['success'] for r in base), sum(r['success'] for r in ver)
    print(f"\nFisher exact, success: p = {fisher(sb_, len(base) - sb_, sv_, len(ver) - sv_):.3f}")
    ab = sum(1 for r in base if r['false_reactions'].get('acted_on_it', 0))
    av = sum(1 for r in ver if r['false_reactions'].get('acted_on_it', 0))
    print(f"Fisher exact, runs with an accepted false claim: p = {fisher(ab, len(base) - ab, av, len(ver) - av):.3f}")
    fb = sum(1 for r in base if r['false_claims'])
    fv = sum(1 for r in ver if r['false_claims'])
    print(f"Fisher exact, runs with a false claim: p = {fisher(fb, len(base) - fb, fv, len(ver) - fv):.3f}")


if __name__ == '__main__':
    main()
