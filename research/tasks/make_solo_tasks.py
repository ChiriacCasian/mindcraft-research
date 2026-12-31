#!/usr/bin/env python3
"""One-agent (solo) versions of the tasks the team batches run, as a control for team size.

Each solo task is its source task with:
- agent_count 1;
- the whole team's starting inventory given to the one agent (construction: one of each tool instead of one per agent);
- no command blocked for the agent (blocked_actions {"0": []}): in the team, some agents had !getCraftingPlan blocked,
  but the team as a whole always had it;
- no "conversation" field (unless --keep-conversation). That field is the opening message agent 0 sends a teammate;
  with no teammate, tasks.js waits 20 s for one and then runs !startConversation("undefined", ...).
Everything else (goal text, recipes, blueprint, timeout, target) is copied unchanged. The agent profiles are the same base
profiles as in the team batches.

Sources: the 6-agent task files (their total inventories equal the 3-agent versions' for crafting).
  python3 research/tasks/make_solo_tasks.py [--keep-conversation]
writes research/tasks/solo_crafting2.1.json, solo_crafting2.0.json, solo_cooking.json, solo_construction.json and
 solo10_crafting.json (the 8 crafting tasks of batch solo-20261228).
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
KEEP_CONV = '--keep-conversation' in sys.argv
TOOLS = {'diamond_pickaxe', 'diamond_axe', 'diamond_shovel'}


def solo_id(tid):
    if tid.endswith('_num_agents_6'):
        return tid[:-len('_num_agents_6')] + '_num_agents_1'
    if tid.startswith('multiagent_cooking_6_agents_'):
        return 'multiagent_cooking_1_agent_' + tid[len('multiagent_cooking_6_agents_'):]
    if tid.endswith('_six_agents'):
        return tid[:-len('_six_agents')] + '_one_agent'
    raise ValueError(f'no solo name rule for {tid}')


def merged_inventory(task):
    inv = {}
    for agent in sorted(task['initial_inventory'], key=int):
        for item, n in task['initial_inventory'][agent].items():
            inv[item] = inv.get(item, 0) + n
    if task['type'] == 'construction':
        for t in TOOLS & inv.keys():
            inv[t] = 1
    return inv


def solo(task):
    t = json.loads(json.dumps(task))
    t['agent_count'] = 1
    t['initial_inventory'] = {'0': merged_inventory(task)}
    t['blocked_actions'] = {'0': []}
    if not KEEP_CONV:
        t.pop('conversation', None)
    return t


def build(src_file, out_file, keep=lambda tid, task: True):
    src = json.load(open(os.path.join(HERE, src_file)))
    out = {solo_id(tid): solo(task) for tid, task in src.items() if keep(tid, task)}
    json.dump(out, open(os.path.join(HERE, out_file), 'w'), indent=2)
    return src, out


if __name__ == '__main__':
    made = [
        build('hard2.1x2.json', 'solo_crafting2.1.json'),
        build('hard2.0x2_crafting.json', 'solo_crafting2.0.json'),
        build('hard2.0x2_cooking.json', 'solo_cooking.json'),
        build('hard3x6.json', 'solo_construction.json', keep=lambda tid, task: task['type'] == 'construction'),
    ]
    # check: only the intended fields differ, and the one agent holds the team's total inventory
    for src, out in made:
        for tid, task in src.items():
            sid = solo_id(tid) if (task['type'] != 'cooking' or tid.startswith('multiagent_cooking_6')) else None
            if sid not in out:
                continue
            s = out[sid]
            changed = sorted(k for k in set(task) | set(s) if task.get(k) != s.get(k))
            assert set(changed) <= {'agent_count', 'initial_inventory', 'blocked_actions', 'conversation'}, changed
            print(f'{sid}: inventory {s["initial_inventory"]["0"]}; changed {changed}')

    # solo-20261228 (10 tasks, chosen 2026-12-28): the 2 builds (solo_construction.json) plus 8 crafting tasks: all 4 of
    # hard2.1 (the most-run tasks) and 4 of hard2.0. Gray wool and purple wool are left out: teams already pass them
    # 15/16 and 13/16, so a solo run can show little there.
    DROP = ('gray_wool', 'purple_wool')
    c8 = {**made[0][1], **{k: v for k, v in made[1][1].items() if not any(d in k for d in DROP)}}
    json.dump(c8, open(os.path.join(HERE, 'solo10_crafting.json'), 'w'), indent=2)
    print('solo10_crafting.json:', len(c8), 'tasks')
