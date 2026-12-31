#!/usr/bin/env python3
"""Removals of correctly placed blueprint blocks in construction runs, per run and per condition.

  python3 build_removals.py out.json none=<batch dir> orchestrator=<batch dir> [label=<batch dir> ...]

Block events follow the dashboard's rules (research/dashboard/parse.mjs): a "place" that reads back as air is ignored,
and a break of the same position by another agent within 2 s is one dig, credited to the first agent.
- owner: the agent that last placed a correct block at that position (teammate's block vs own block);
- cmd: the last command the removing agent started before the removal (approximate attribution);
- restored_s: seconds until the position was placed correctly again (None = never, by the end of the run);
- t90: first time the run's best score reached 90%.
Non-construction runs in the batch are skipped. Used for failures_and_fixes.md C1 ("Fix tested") and C4.
"""
import json, re, os, sys, statistics as st
from datetime import datetime

LINE = re.compile(r'^\[(\d{4}-\d\d-\d\dT[\d:.]+)Z\] \[(\w+)\] (.*)$')
ts = lambda s: datetime.fromisoformat(s).timestamp()


def analyse(d, batch, cond):
    cfg = json.load(open(os.path.join(d, 'run_config.json')))
    if (cfg.get('task_def') or {}).get('type') != 'construction':
        return None
    t0 = None
    owner, lastbreak, curcmd, ev, score = {}, {}, {}, [], []
    for raw in open(os.path.join(d, 'agents.log'), errors='replace'):
        m = LINE.match(raw.rstrip('\n'))
        if not m:
            continue
        t, who, msg = ts(m.group(1)), m.group(2), m.group(3)
        if t0 is None:
            t0 = t
        mm = re.match(r"^parsed command: \{ commandName: '(!\w+)'", msg)
        if mm:
            curcmd[who] = mm.group(1)
            continue
        mm = re.match(r'Task score: ([\d.]+)%', msg)
        if mm:
            score.append((t - t0, float(mm.group(1))))
            continue
        if not msg.startswith('Block event: '):
            continue
        try:
            b = json.loads(msg[13:])
        except Exception:
            continue
        pos = (b['x'], b['y'], b['z'])
        if b['op'] == 'place':
            if b.get('block') == 'air':
                continue
            ev.append(dict(t=t - t0, agent=who, op='place', ok=bool(b.get('correct')), pos=pos))
            if b.get('correct'):
                owner[pos] = who
        else:
            prev = lastbreak.get(pos)
            if prev and prev[1] != who and t - prev[0] < 2:
                continue
            lastbreak[pos] = (t, who)
            o = owner.pop(pos, None) if b.get('was_correct') else None
            ev.append(dict(t=t - t0, agent=who, op='break', ok=bool(b.get('was_correct')), pos=pos, block=b.get('block'),
                           level=b.get('level'), owner=o, cmd=curcmd.get(who, '?')))
    rem = [e for e in ev if e['op'] == 'break' and e['ok']]
    for e in rem:
        later = next((x for x in ev if x['op'] == 'place' and x['ok'] and x['pos'] == e['pos'] and x['t'] > e['t']), None)
        e['restored_s'] = round(later['t'] - e['t']) if later else None
    best, tl = 0, []
    for (t, s) in sorted(score):
        best = max(best, s)
        tl.append((t, best))
    return dict(batch=batch, cond=cond, run=os.path.basename(d), task=cfg['task'].split('_')[0], agents=cfg['agent_count'],
                model=cfg['models_arg'].split(',')[0], code=cfg.get('code_hash'),
                dur=cfg.get('duration_s') or (ev[-1]['t'] if ev else 1), final=cfg.get('score'), best=best,
                t90=next((t for t, s in tl if s >= 90), None),
                placed_ok=sum(1 for e in ev if e['op'] == 'place' and e['ok']),
                placed_wrong=sum(1 for e in ev if e['op'] == 'place' and not e['ok']),
                collect_calls=sum(1 for l in open(os.path.join(d, 'agents.log'), errors='replace') if "commandName: '!collectBlocks'" in l),
                removals=[{k: e[k] for k in ('t', 'agent', 'owner', 'block', 'level', 'cmd', 'restored_s')} for e in rem])


def summary(rs):
    rem = [e for r in rs for e in r['removals']]
    ok = sum(r['placed_ok'] for r in rs)
    back = [e['restored_s'] for e in rem if e['restored_s'] is not None]
    n = max(1, len(rem))
    return dict(runs=len(rs), removed=len(rem), per_run=round(len(rem) / max(1, len(rs))),
                per_hour=round(len(rem) / (sum(r['dur'] for r in rs) / 3600)), per_100_correct=round(100 * len(rem) / max(1, ok), 1),
                teammate=sum(1 for e in rem if e['owner'] and e['owner'] != e['agent']), own=sum(1 for e in rem if e['owner'] == e['agent']),
                never_put_back=len(rem) - len(back), median_put_back_s=st.median(back) if back else None,
                collect_share=round(sum(1 for e in rem if e['cmd'] == '!collectBlocks') / n, 2),
                collect_calls_per_run=round(sum(r['collect_calls'] for r in rs) / max(1, len(rs)), 1),
                mean_final=round(st.mean(r['final'] or 0 for r in rs), 1) if rs else None)


if __name__ == '__main__':
    out = []
    for arg in sys.argv[2:]:
        cond, path = arg.split('=', 1)
        path = path.rstrip('/')
        for r in sorted(os.listdir(path)):
            if r.startswith('2026'):
                x = analyse(os.path.join(path, r), os.path.basename(path), cond)
                if x:
                    out.append(x)
    json.dump(out, open(sys.argv[1], 'w'))
    for cond in dict.fromkeys(r['cond'] for r in out):
        rs = [r for r in out if r['cond'] == cond]
        print(cond, json.dumps(summary(rs)))
        for task in sorted({r['task'] for r in rs}):
            print('  ', task, json.dumps(summary([r for r in rs if r['task'] == task])))
