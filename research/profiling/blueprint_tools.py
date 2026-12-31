#!/usr/bin/env python3
"""How agents use the four blueprint commands in build tasks, per run, model and agent.

  python3 blueprint_tools.py <out.json> <run_dir> [<run_dir> ...]

Commands: !getBlueprint (level start corners), !getBlueprintLevel(n) (the block grid of level n), !checkBlueprintLevel(n)
(live list of wrong blocks on level n), !checkBlueprint (the same for every level).

Per call: who, when, which level, what came back (from the logged result: "complete", a fix list with its size, "does not
exist"), whether anything in that scope changed in the world since the same agent's previous identical call (if not, the
call is redundant), and what the agent did next (its next non-query command, and whether it placed a block before its next
blueprint call). Per run: the per-level score timeline (agent 0's "Task score" lines), the final per-level gaps, and
"already at" results inside the agent's own code (attempts to place a block that was already there, i.e. stale lists).
Confusion signals: calls for levels the blueprint does not have, wrong blocks that match the blueprint one level up or down,
or the transposed grid, and messages that question the blueprint. Result sizes come from the agents' history files.
"""
import json, re, sys, os, glob, collections, ast
from datetime import datetime

LINE = re.compile(r'^\[(\S+?)Z\] \[(\w+)\] (.*)$')
CMD = re.compile(r"parsed command: \{ commandName: '(![A-Za-z]+)', args: \[(.*)\] \}")
BP = ('!getBlueprint', '!getBlueprintLevel', '!checkBlueprintLevel', '!checkBlueprint')
QUERIES = set(BP) | {'!inventory', '!nearbyBlocks', '!stats', '!entities', '!craftable', '!savedPlaces', '!getCraftingPlan', '!help'}
TALK = {'!startConversation', '!endConversation'}
MODEL = {'claude-haiku-5-5': 'Haiku', 'deepseek-flash': 'DeepSeek', 'gpt-luna': 'GPT-6-luna', 'grok-fast': 'Grok'}
ts = lambda s: datetime.fromisoformat(s.replace('Z', '')).timestamp()
CONFUSED = re.compile(r"(blueprint|level \d+|getBlueprint|checkBlueprint)[^.!?\n]{0,80}(confus|unclear|doesn'?t make sense|not sure|which (way|axis|direction)|orientation|rotat|flipp|mirror|transpos|row|column|does not exist|doesn'?t exist|wrong level|offset)", re.I)


def blueprint_of(cfg):
    path = cfg['task_path']; tid = cfg['task']
    bp = json.load(open(path))[tid]['blueprint']
    return ast.literal_eval(bp) if isinstance(bp, str) else bp


def analyse(d):
    cfg = json.load(open(os.path.join(d, 'run_config.json')))
    bp = blueprint_of(cfg)
    levels = {l['level']: l for l in bp['levels']}
    nlev = len(levels)
    model = MODEL.get(cfg['models_arg'].split(',')[0], '?')
    cond = 'combined' if 'combined' in os.path.basename(os.path.dirname(os.path.abspath(d))) else 'baseline'
    rows = []
    for raw in open(os.path.join(d, 'agents.log'), errors='replace'):
        m = LINE.match(raw.rstrip('\n'))
        if m:
            rows.append((ts(m.group(1)), m.group(2), m.group(3)))
    t0, t_end = rows[0][0], rows[-1][0]

    calls = []            # blueprint calls
    cmds = collections.defaultdict(list)   # agent -> [(t, cmd)]
    world = []            # (t, level) of every block placed/broken in the blueprint grid (any agent)
    placed_by = collections.defaultdict(list)   # agent -> [t] of its own placements
    wrong = []            # wrong placements (block not matching), for confusion checks
    timeline = []         # (t, score, {level: (ok, total)})
    msgs = []
    pending = {}          # agent -> call waiting for its result lines
    for i, (t, ag, rest) in enumerate(rows):
        c = CMD.search(rest)
        if c:
            name, args = c.group(1), c.group(2)
            cmds[ag].append((t, name))
            if name in BP:
                lv = None
                if name in ('!getBlueprintLevel', '!checkBlueprintLevel'):
                    mm = re.search(r'-?\d+', args)
                    lv = int(mm.group(0)) if mm else None
                calls.append(dict(t=t, ag=ag, cmd=name, level=lv, result=None, fixes=None))
                pending[ag] = calls[-1]
            continue
        if rest.startswith('Agent executed: !') and ag in pending:
            call = pending.pop(ag)
            body = [rest] + [r for (tt, aa, r) in rows[i + 1:i + 40] if aa == ag and abs(tt - t) < 0.01]
            text = '\n'.join(body)
            if 'does not exist' in text:
                call['result'] = 'no such level'
            elif 'requires the following fixes' in text:
                call['result'] = 'fixes'
                mm = re.search(r'\[(\d+) fixes', text)
                call['fixes'] = int(mm.group(1)) if mm else len(re.findall(r'^(Place|Remove|Replace)', text, re.M)) or \
                    len(re.findall(r'(Place|Remove the|Replace the) ', text))
                kinds = collections.Counter(re.findall(r'(place|remove|replace) [a-z_>-]+ x(\d+)', text))
                call['removes'] = sum(int(n) for (k, _), n in kinds.items() if k == 'remove') if kinds else len(re.findall(r'Remove the', text))
            elif 'is complete' in text or 'is correct' in text:
                call['result'] = 'complete'
            else:
                call['result'] = 'blueprint text'
            continue
        if rest.startswith('Block event: '):
            e = json.loads(rest[len('Block event: '):])
            world.append((t, e['level']))
            if e['op'] == 'place':
                placed_by[ag].append(t)
                if not e.get('correct') and e.get('block') not in ('air', None, 'unknown'):
                    wrong.append(e)
            continue
        if rest.startswith('Task score: ') and '| levels' in rest:
            sc = float(re.search(r'Task score: ([\d.]+)', rest).group(1))
            lv = {int(a): (int(b), int(c_)) for a, b, c_ in re.findall(r'(\d+):(\d+)/(\d+)', rest)}
            timeline.append((t, sc, lv))
            continue
        mm = re.match(r'(\w+) sending message to (\w+): (.*)', rest) if ag == 'main' else None
        if mm:
            msgs.append((t, mm.group(1), mm.group(3)))

    # redundancy: nothing in this call's scope changed since the same agent's previous identical call
    last = {}
    for c in calls:
        key = (c['ag'], c['cmd'], c['level'])
        prev = last.get(key)
        if c['cmd'] in ('!checkBlueprintLevel', '!checkBlueprint') and prev is not None:
            changed = any(prev < t <= c['t'] and (c['level'] is None or lv == c['level']) for t, lv in world)
            c['redundant'] = not changed
        elif c['cmd'] in ('!getBlueprint', '!getBlueprintLevel') and prev is not None:
            c['redundant'] = True      # static text: a repeat returns exactly what the agent already has
        else:
            c['redundant'] = False
        last[key] = c['t']

    # what the agent did next
    for c in calls:
        nxt = [n for (t, n) in cmds[c['ag']] if t > c['t'] and n not in QUERIES]
        c['next'] = nxt[0] if nxt else None
        later_bp = [x['t'] for x in calls if x['ag'] == c['ag'] and x['t'] > c['t']]
        until = later_bp[0] if later_bp else t_end
        c['placed_before_next_call'] = any(c['t'] < t <= until for t in placed_by[c['ag']])

    # confusion: wrong blocks that match the blueprint one level off, or the transposed grid
    by_y = {l['coordinates'][1]: l for l in bp['levels']}
    def expected_at(x, y, z):
        l = by_y.get(y)
        if not l:
            return None
        r = z - l['coordinates'][2]; col = x - l['coordinates'][0]
        if 0 <= r < len(l['placement']) and 0 <= col < len(l['placement'][0]):
            return l['placement'][r][col]
        return None
    conf = collections.Counter()
    for e in wrong:
        conf['wrong_placements'] += 1
        if e['block'] in (expected_at(e['x'], e['y'] - 1, e['z']), expected_at(e['x'], e['y'] + 1, e['z'])):
            conf['matches_level_above_or_below'] += 1
        l = by_y.get(e['y'])
        if l:
            r = e['z'] - l['coordinates'][2]; col = e['x'] - l['coordinates'][0]
            # transposed reading: the agent took the grid's column as the z offset and the row as the x offset
            if 0 <= col < len(l['placement']) and 0 <= r < len(l['placement'][0]) and l['placement'][col][r] == e['block']:
                conf['matches_transposed_grid'] += 1
    # chance level for "matches the transposed grid": how often a random cell of the same level holds that block
    # (kept simple: share of the level's cells holding the placed block type)
    chance = []
    for e in wrong:
        l = by_y.get(e['y'])
        if l:
            cells = [b for row in l['placement'] for b in row]
            chance.append(cells.count(e['block']) / len(cells))
    conf['transposed_chance_rate_x1000'] = round(1000 * sum(chance) / len(chance)) if chance else 0
    conf['no_such_level_calls'] = sum(1 for c in calls if c['result'] == 'no such level')
    conf['confused_messages'] = sum(1 for _, _, m in msgs if CONFUSED.search(m))

    # "already at": the agent's code tried to place a block where the same block already was (a stale list)
    already = 0; code_runs = 0
    for f in glob.glob(os.path.join(d, 'bot_*', 'actions.jsonl')):
        for l in open(f):
            try:
                a = json.loads(l)
            except ValueError:
                continue
            if a.get('label') == 'action:newAction':
                code_runs += 1
                already += len(re.findall(r' already at ', a.get('output') or ''))

    # result sizes, from the history files (full text the agent received)
    size = collections.defaultdict(list)
    hist_chars = 0
    for f in glob.glob(os.path.join(d, 'bot_*', 'histories', '*.json')):
        h = json.load(open(f))
        for k, x in enumerate(h):
            hist_chars += len(str(x.get('content')))
            if x.get('role') != 'assistant' or k + 1 >= len(h):
                continue
            mm = re.search(r'!(getBlueprintLevel|checkBlueprintLevel|getBlueprint|checkBlueprint)\b', str(x.get('content')))
            if mm and h[k + 1].get('role') == 'system':
                size['!' + mm.group(1)].append(len(str(h[k + 1].get('content'))))

    final = timeline[-1] if timeline else (t_end, None, {})
    reach = {}
    for frac in (0.5, 0.75, 0.9):
        hit = next((t for t, sc, _ in timeline if sc >= frac * 100), None)
        reach[f'{int(frac * 100)}'] = round(hit - t0) if hit else None
    level_done = {}
    for t, sc, lv in timeline:
        for k, (ok, tot) in lv.items():
            if ok == tot and tot > 0 and k not in level_done:
                level_done[k] = round(t - t0)
    first_call = {}
    for c in calls:
        if c['level'] is not None and c['level'] not in first_call:
            first_call[c['level']] = round(c['t'] - t0)
    agent_hours = len({c['ag'] for c in calls} | set(cmds)) * (t_end - t0) / 3600
    return dict(run=os.path.basename(d), model=model, condition=cond, task=cfg['task'].split('_')[0],
                levels=nlev, duration_s=round(t_end - t0), agent_hours=round(agent_hours, 2),
                final_score=final[1], final_levels={k: list(v) for k, v in final[2].items()}, reach_s=reach,
                level_done_s=level_done, first_call_s=first_call,
                calls=[{k: v for k, v in c.items() if k != 't'} | {'t': round(c['t'] - t0)} for c in calls],
                confusion=dict(conf), already_at=already, code_runs=code_runs,
                result_chars={k: sum(v) for k, v in size.items()}, history_chars=hist_chars,
                confused_examples=[m[:200] for _, _, m in msgs if CONFUSED.search(m)][:8])


def summary(runs):
    out = []
    for r in runs:
        cs = r['calls']
        n = collections.Counter(c['cmd'] for c in cs)
        checks = [c for c in cs if c['cmd'] in ('!checkBlueprintLevel', '!checkBlueprint')]
        red = sum(c['redundant'] for c in checks)
        comp = sum(1 for c in checks if c['result'] == 'complete')
        placed = sum(c['placed_before_next_call'] for c in checks)
        nxt = collections.Counter(('place' if c['next'] in ('!newAction', '!placeHere') else 'talk' if c['next'] in TALK else
                                   'move' if c['next'] and c['next'].startswith('!goTo') else 'collect' if c['next'] == '!collectBlocks' else
                                   'none' if c['next'] is None else 'other') for c in checks)
        bpchars = sum(r['result_chars'].values())
        out.append(dict(task=r['task'], model=r['model'], cond=r['condition'], score=round(r['final_score'] or 0, 1),
                        calls=len(cs), per_agent_hour=round(len(cs) / r['agent_hours'], 1), mix=dict(n),
                        redundant_checks=f"{red}/{len(checks)}", checks_on_complete=comp, checks_then_placed=f"{placed}/{len(checks)}",
                        next_after_check=dict(nxt), already_at=r['already_at'], code_runs=r['code_runs'],
                        bp_share_of_history=round(bpchars / max(1, r['history_chars']), 3), confusion=r['confusion'],
                        final_levels=r['final_levels'], reach_s=r['reach_s'], level_done_s=r['level_done_s'], first_call_s=r['first_call_s']))
    return out


if __name__ == '__main__':
    runs = [analyse(d) for d in sys.argv[2:]]
    S = summary(runs)
    json.dump(dict(runs=runs, summary=S), open(sys.argv[1], 'w'), indent=1)
    for s in sorted(S, key=lambda s: (s['task'], s['model'], s['cond'])):
        print(json.dumps(s))
