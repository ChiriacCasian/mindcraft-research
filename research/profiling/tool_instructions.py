#!/usr/bin/env python3
"""Failure mode "Disobeying tool instructions", measured on !placeHere in build tasks.

!placeHere's description, which every agent sees in its command list, says: "Place a given block in the current location.
Do NOT use to build structures, only use for single blocks/torches." In a build task, using it to place blueprint blocks
goes against that instruction. The alternative is !newAction (the model writes code that places blocks at coordinates).

  python3 tool_instructions.py <out.json> --build <run_dir> ... --other <run_dir> ...

--build: construction runs. Per model: executed !placeHere and !newAction actions (actions.jsonl), what each !placeHere
  action produced (from its own output and the "Block event" records logged during it), accuracy of placed blueprint
  blocks by tool, and model commands spent per correct block.
--other: cooking/crafting runs, where one-block !placeHere use (a crafting table, a furnace) is the intended use.

Logging only reads files. "Block event" records exist only for positions inside the blueprint grid of a level, so a block
placed outside the build area is found from the action's output ("Placed X at (x, y, z)") instead.
"""
import json, re, sys, os, glob, collections
from datetime import datetime

LINE = re.compile(r'^\[(\S+?)Z\] \[(\w+)\] (.*)$')
CMD = re.compile(r"parsed command: \{ commandName: '(![A-Za-z]+)'")
ts = lambda s: datetime.fromisoformat(s.replace('Z', '')).timestamp()
MODEL = {'claude-haiku-5-5': 'Haiku', 'deepseek-flash': 'DeepSeek', 'gpt-luna': 'GPT-6-luna', 'grok-fast': 'Grok'}


def model_of(d):
    return MODEL.get(json.load(open(os.path.join(d, 'run_config.json')))['models_arg'].split(',')[0], '?')


def actions(d, labels):
    out = []
    for f in glob.glob(os.path.join(d, 'bot_*', 'actions.jsonl')):
        ag = f.split('bot_')[-1].split(os.sep)[0]
        for l in open(f):
            try:
                a = json.loads(l)
            except ValueError:
                continue
            if a.get('label') in labels and a.get('start') and a.get('end'):
                out.append(dict(ag=ag, label=a['label'], s=ts(a['start']), e=ts(a['end']) + 0.3, out=a.get('output') or '', ev=[]))
    return out


def build_run(d):
    acts = actions(d, ('action:placeHere', 'action:newAction'))
    by_ag = collections.defaultdict(list)
    for a in acts:
        by_ag[a['ag']].append(a)
    gotos = collections.Counter()      # !goToCoordinates commands directly before a !placeHere, per agent
    last_cmd = {}
    last_goto = {}                     # agent -> (time, [x, y, z, closeness?]) of its latest !goToCoordinates
    ph_cmds = collections.defaultdict(list)   # agent -> [(time, goto or None)] for each !placeHere command
    score = None
    breaks = []                        # (time, x, y, z) of every block removed inside the blueprint grid
    for raw in open(os.path.join(d, 'agents.log'), errors='replace'):
        m = LINE.match(raw)
        if not m:
            continue
        t, ag, rest = m.groups()
        c = CMD.search(rest)
        if c:
            if c.group(1) == '!goToCoordinates':
                g = re.search(r'args: \[(.*)\] \}', rest)
                try:
                    last_goto[ag] = (ts(t), [float(v) for v in g.group(1).split(',')]) if g else None
                except ValueError:
                    last_goto[ag] = None
            if c.group(1) == '!placeHere':
                lg = last_goto.get(ag)
                ph_cmds[ag].append((ts(t), lg if lg and ts(t) - lg[0] < 120 else None))
            if c.group(1) == '!placeHere' and last_cmd.get(ag) == '!goToCoordinates':
                gotos[ag] += 1
            if c.group(1) not in ('!checkBlueprintLevel', '!checkBlueprint', '!getBlueprint', '!getBlueprintLevel', '!inventory'):
                last_cmd[ag] = c.group(1)
            continue
        if rest.startswith('Task ended with score'):
            mm = re.search(r'score : ([\d.]+)', rest)
            if mm:
                score = max(score or 0, float(mm.group(1)))
        if rest.startswith('Block event: {"op":"break"'):
            e = json.loads(rest[len('Block event: '):])
            breaks.append((ts(t), e['x'], e['y'], e['z']))
            continue
        if not rest.startswith('Block event: {"op":"place"'):
            continue
        x = ts(t)
        for a in by_ag.get(ag, []):
            if a['s'] <= x <= a['e']:
                a['ev'].append(json.loads(rest[len('Block event: '):]))
                break
    r: dict = dict(model=model_of(d), task='flower' if 'flower' in d else 'church', run=os.path.basename(d), score=score,
             condition='combined' if 'combined' in os.path.basename(os.path.dirname(os.path.abspath(d))) else 'baseline',
             placeHere=0, newAction=0, gotos_before_placeHere=sum(gotos.values()),
             outcome=collections.Counter(), placed=collections.Counter(), correct=collections.Counter(),
             offset=collections.Counter(), closeness=collections.Counter())
    for a in acts:
        tool = 'placeHere' if a['label'] == 'action:placeHere' else 'newAction'
        r[tool] += 1
        evs = [e for e in a['ev'] if e.get('block') not in (None, 'air', 'unknown')]
        r['placed'][tool] += len(evs)
        r['correct'][tool] += sum(1 for e in evs if e['correct'])
        if tool != 'placeHere':
            continue
        if evs:
            e = evs[0]
            kind = 'correct' if e['correct'] else 'empty_cell' if e['expected'] == 'air' else 'wrong_block'
            r['outcome'][kind] += 1
            # where the block landed relative to the coordinates the agent last walked to (if it walked within 120 s)
            g = next((g for tc, g in ph_cmds.get(a['ag'], []) if abs(tc - a['s']) < 2), None)
            if g and len(g[1]) >= 3:
                gx, gy, gz = (int(v // 1) for v in g[1][:3])
                r['offset']['on_target' if (e['x'], e['y'], e['z']) == (gx, gy, gz) else 'one_off_sideways' if e['y'] == gy and max(abs(e['x'] - gx), abs(e['z'] - gz)) == 1
                            else 'further_sideways' if e['y'] == gy else 'wrong_height'] += 1
                r['closeness'][f"{g[1][3]:g}" if len(g[1]) >= 4 else 'default (2)'] += 1
            if kind == 'empty_cell':   # a block where the blueprint wants air: was it removed later, or still there at the end?
                removed = any(b[0] > a['s'] and b[1:] == (e['x'], e['y'], e['z']) for b in breaks)
                r['outcome']['empty_cell_removed_later' if removed else 'empty_cell_never_removed'] += 1
        elif 'Placed ' in a['out']:
            r['outcome']['outside_area'] += 1
        else:
            r['outcome']['nothing'] += 1
    return r


def other_runs(dirs):
    c = collections.defaultdict(collections.Counter)
    for d in dirs:
        m = model_of(d)
        c[m]['runs'] += 1
        for raw in open(os.path.join(d, 'agents.log'), errors='replace'):
            k = CMD.search(raw)
            if k and k.group(1) in ('!placeHere', '!newAction'):
                c[m][k.group(1)[1:]] += 1
    return {m: dict(v) for m, v in c.items()}


def spearman(pairs):
    """Spearman rho of (x, y) pairs and a two-sided exact permutation p (all orderings; fine for 8 runs)."""
    import itertools
    def ranks(v):
        o = sorted(range(len(v)), key=lambda i: v[i]); r = [0.0] * len(v); i = 0
        while i < len(o):
            j = i
            while j + 1 < len(o) and v[o[j + 1]] == v[o[i]]:
                j += 1
            for k in range(i, j + 1):
                r[o[k]] = (i + j) / 2 + 1
            i = j + 1
        return r
    def rho(a, b):
        n = len(a); ma, mb = sum(a) / n, sum(b) / n
        num = sum((x - ma) * (y - mb) for x, y in zip(a, b))
        den = (sum((x - ma) ** 2 for x in a) * sum((y - mb) ** 2 for y in b)) ** 0.5
        return num / den
    rx, ry = ranks([p[0] for p in pairs]), ranks([p[1] for p in pairs])
    r0 = rho(rx, ry)
    perms = list(itertools.permutations(ry))
    p = sum(1 for q in perms if abs(rho(rx, list(q))) >= abs(r0) - 1e-12) / len(perms)
    return {'rho': round(r0, 3), 'p': round(p, 4), 'n': len(pairs)}


def main():
    out = sys.argv[1]
    args = sys.argv[2:]
    build = args[args.index('--build') + 1: args.index('--other') if '--other' in args else None]
    other = args[args.index('--other') + 1:] if '--other' in args else []
    runs = [build_run(d) for d in build]
    per = {}
    for m in MODEL.values():
        rs = [r for r in runs if r['model'] == m]
        if not rs:
            continue
        agg: dict = dict(runs=len(rs), placeHere=sum(r['placeHere'] for r in rs), newAction=sum(r['newAction'] for r in rs),
                   gotos_before_placeHere=sum(r['gotos_before_placeHere'] for r in rs),
                   outcome=dict(sum((r['outcome'] for r in rs), collections.Counter())),
                   placed=dict(sum((r['placed'] for r in rs), collections.Counter())),
                   correct=dict(sum((r['correct'] for r in rs), collections.Counter())))
        agg['placeHere_share'] = agg['placeHere'] / max(1, agg['placeHere'] + agg['newAction'])
        per[m] = agg
    res = dict(per_model=per, per_run=[{**r, 'outcome': dict(r['outcome']), 'placed': dict(r['placed']), 'correct': dict(r['correct']),
                                         'offset': dict(r['offset']), 'closeness': dict(r['closeness'])} for r in runs],
               other_tasks=other_runs(other))
    res['spearman_placeHere_share_vs_score'] = {t: spearman([(r['placeHere'] / max(1, r['placeHere'] + r['newAction']), r['score']) for r in runs if r['task'] == t])
                                                for t in ('flower', 'church')}
    res['offset'] = dict(sum((r['offset'] for r in runs), collections.Counter()))
    res['closeness'] = dict(sum((r['closeness'] for r in runs), collections.Counter()))
    json.dump(res, open(out, 'w'), indent=1)
    for m, a in per.items():
        o = a['outcome']; n = a['placeHere']
        acc = {k: (a['correct'].get(k, 0) / a['placed'][k] if a['placed'].get(k) else None) for k in ('placeHere', 'newAction')}
        print(f"{m:11} placeHere {n:4} newAction {a['newAction']:4} share {a['placeHere_share']:.0%} | outcomes {o} | "
              f"accuracy placeHere {acc['placeHere']} newAction {acc['newAction']} | placed {a['placed']} correct {a['correct']} | gotos {a['gotos_before_placeHere']}")
    print('other tasks:', res['other_tasks'])
    print('offset of placed !placeHere blocks vs the last !goToCoordinates target:', res['offset'])
    print('closeness asked in that walk:', res['closeness'])
    print('Spearman (placeHere share vs final score), rho and exact permutation p:', res['spearman_placeHere_share_vs_score'])
    for r in sorted(runs, key=lambda r: (r['task'], r['model'], r['run'])):
        n = r['placeHere'] + r['newAction']
        print(f"  {r['task']:6} {r['model']:11} {r['condition']:8} score {r['score']:5.1f} placeHere share {r['placeHere'] / max(1, n):.0%} ({r['placeHere']}/{n})")


if __name__ == '__main__':
    main()
