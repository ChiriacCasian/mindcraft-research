#!/usr/bin/env python3
"""Detailed measures of construction runs (one row per run, plus per-agent rows), from agents.log and token_usage.jsonl.

  python3 construction_runs.py <out.json> <run_dir> [<run_dir> ...]

Per run: final and timed scores (the best agent's "Task score" line, which counts blueprint blocks correct), time to
25/50/75/90 %, block work (correct and wrong placements, removals of correct blocks split into own and teammates',
cleanup of wrong blocks, positions placed more than once), each agent's share of correct placements, commands by name,
messages (and how many name several recipients), refusals and forced ends, idle time in !stay, code runs and their
failures, gives, model calls, tokens, cost and wait share.
"""
import json, re, sys, os, collections
from datetime import datetime

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comm_channel_analysis import call_cost   # same prices as the dashboard

LINE = re.compile(r'^\[(\d{4}-\d\d-\d\dT[\d:.]+)Z\] \[(\w+)\] (.*)$')
ts = lambda s: datetime.fromisoformat(s).timestamp()


def analyse(d):
    cfg = json.load(open(os.path.join(d, 'run_config.json')))
    names = sorted(n[4:] for n in os.listdir(d) if n.startswith('bot_'))
    lines = []
    for raw in open(os.path.join(d, 'agents.log'), errors='replace'):
        m = LINE.match(raw.rstrip('\n'))
        if m:
            lines.append((ts(m.group(1)), m.group(2), m.group(3)))
    t0 = lines[0][0]
    score_t = []              # (t, score)
    owner = {}                # (x,y,z) -> agent that last placed a correct block there
    placed_n = collections.Counter()
    A = {n: collections.Counter() for n in names}
    cmds = {n: collections.Counter() for n in names}
    stay_s = collections.Counter()
    first_place = {}
    msgs = []
    for t, who, msg in lines:
        if msg.startswith('Task score: '):
            m = re.match(r'Task score: ([\d.]+)%', msg)
            if m:
                score_t.append((t - t0, float(m.group(1))))
            continue
        if msg.startswith('Block event: '):
            b = json.loads(msg[13:])
            if who not in A:
                continue
            pos = (b['x'], b['y'], b['z'])
            if b['op'] == 'place' and b.get('block') == 'air':
                # read back as air right after placing: the placement failed or the world had not updated; neither
                # right nor wrong building
                A[who]['placed_unconfirmed'] += 1
                continue
            if b['op'] == 'place':
                placed_n[pos] += 1
                first_place.setdefault(who, t - t0)
                if b.get('correct'):
                    A[who]['placed_ok'] += 1
                    owner[pos] = who
                else:
                    A[who]['placed_wrong'] += 1
            else:
                if b.get('was_correct'):
                    o = owner.get(pos)
                    A[who]['removed_correct_own' if o == who else 'removed_correct_teammate' if o else 'removed_correct_unknown'] += 1
                    if o and o != who:
                        A[o]['lost_to_teammates'] += 1
                    owner.pop(pos, None)
                else:
                    A[who]['removed_wrong'] += 1
            continue
        m = re.match(r'^parsed command: \{ commandName: \'(!\w+)\'', msg)
        if m and who in cmds:
            cmds[who][m.group(1)] += 1
            continue
        if who in A and re.match(r'^executing code', msg):
            A[who]['code_runs'] += 1
            continue
        m = re.match(r'^Action ended: action:stay after ([\d.]+)s', msg)
        if m and who in A:
            stay_s[who] += float(m.group(1))
            continue
        if who == 'main':
            m = re.match(r'^(\w+) sending message to (\w+)( \(auto\))?: (.*)$', msg)
            if m and m.group(1) in A:
                frm, to, auto, text = m.groups()
                if auto:
                    A[frm]['auto_' + ('busy' if text.startswith("I'm talking") else 'end')] += 1
                else:
                    msgs.append((t - t0, frm, to, text))
                    A[frm]['msgs_sent'] += 1
            continue
        m = re.match(r'^(\w+) busy: in a conversation', msg)
        if m and m.group(1) in A:
            A[m.group(1)]['refusals_given'] += 1
            continue
        if who in A and re.search(r'received \w+\.$', msg) and 'received' in msg:
            pass
    # gives (from commands), code failures
    for n in names:
        A[n]['gives'] = cmds[n]['!givePlayer']
    # tokens
    tok = {}
    for n in names:
        p = os.path.join(d, f'bot_{n}', 'token_usage.jsonl')
        c = collections.Counter()
        if os.path.exists(p):
            for raw in open(p):
                try:
                    u = json.loads(raw)
                except Exception:
                    continue
                if u.get('error'):
                    continue
                c['calls'] += 1
                c['in'] += u.get('input_tokens') or 0
                c['out'] += u.get('output_tokens') or 0
                c['cost'] += call_cost(u)
                c['latency'] += (u.get('latency_ms') or 0) / 1000
        tok[n] = c
    dur = cfg.get('duration_s') or (lines[-1][0] - t0)
    best = 0.0
    timeline = []
    for (t, s) in sorted(score_t):
        best = max(best, s)
        timeline.append((t, best))
    def score_at(sec):
        v = [s for (t, s) in timeline if t <= sec]
        return v[-1] if v else 0.0
    def time_to(p):
        return next((round(t) for (t, s) in timeline if s >= p), None)
    # message batches sent to several agents at once (same sender, same text, within 50 ms)
    multi = 0
    seen = set()
    for (t, frm, to, text) in msgs:
        k = (frm, text, round(t, 1))
        if k in seen:
            continue
        rec = {x[2] for x in msgs if x[1] == frm and x[3] == text and abs(x[0] - t) < 0.1}
        seen.add(k)
        if len(rec) > 1:
            multi += 1
    total_ok = sum(A[n]['placed_ok'] for n in names)
    return dict(
        run=os.path.basename(d), task=cfg['task'], model=cfg['models_arg'].split(',')[0],
        condition=cfg.get('extra_settings', {}).get('conversation_mode', 'lock'), batch=cfg.get('batch', '').split('/')[0],
        duration=dur, final=round(cfg.get('score') or best, 1), best=round(best, 1),
        at={m: round(score_at(m * 60), 1) for m in (5, 10, 20, 30, 40, 50)},
        time_to={p: time_to(p) for p in (25, 50, 75, 90, 100)},
        blocks={k: sum(A[n][k] for n in names) for k in ('placed_ok', 'placed_wrong', 'placed_unconfirmed', 'removed_correct_own', 'removed_correct_teammate', 'removed_correct_unknown', 'removed_wrong')},
        rework=sum(1 for v in placed_n.values() if v > 1),
        share={n: round(A[n]['placed_ok'] / total_ok, 3) if total_ok else 0 for n in names},
        first_place={n: round(first_place[n]) if n in first_place else None for n in names},
        agents={n: dict(A[n]) for n in names},
        cmds={n: dict(cmds[n]) for n in names},
        stay_s={n: round(stay_s[n]) for n in names},
        msgs=len(msgs), multi_msgs=multi,
        tokens={n: dict(tok[n]) for n in names},
        cost=round(sum(tok[n]['cost'] for n in names), 3),
        calls=sum(tok[n]['calls'] for n in names),
        wait_share=round(sum(tok[n]['latency'] for n in names) / (dur * len(names)), 3),
    )


if __name__ == '__main__':
    out = [analyse(d) for d in sys.argv[2:]]
    json.dump(out, open(sys.argv[1], 'w'), indent=1)
    print(len(out), 'runs ->', sys.argv[1])
