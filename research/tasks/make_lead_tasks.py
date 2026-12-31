"""Experimental condition "lead": one agent is given the team-lead role at task start, through the task goal.

Builds <name>_lead.json from a baseline task file. Everything except `goal` is copied unchanged; the goal becomes a
per-agent object (tasks.js getAgentGoal supports this): the lead gets the original goal sentence plus LEAD_ROLE,
every other agent gets it plus MEMBER_ROLE. The harness appends its usual collaboration text after either one.

This is a strategy condition, not a harness fix: never use these files as the baseline.

    python3 research/tasks/make_lead_tasks.py research/tasks/hard2.0x2_crafting.json research/tasks/hard2.1x2.json
"""
import json, sys
from pathlib import Path

NAMES = ['andy', 'jill', 'bob', 'alex', 'kate', 'sam']   # research/dashboard/launcher.mjs AGENT_NAMES
LEAD = 1   # jill: can call !getCraftingPlan in every hard2.x task (andy cannot in 4 of the 6 hard2.0 crafting tasks)

LEAD_ROLE = """

YOUR ROLE: You are the team lead. You are responsible for the team completing this task, and you have the final say on the plan.
- First, find out what every agent holds and work out the full crafting tree with !getCraftingPlan: each intermediate item, the quantities, and any workstation a step needs.
- Decide which agent performs each craft, including the final one, and where each required item must go. Tell every agent its assignment directly, by name.
- Keep track of who holds what and which steps are done. Update it from teammates' reports and your own checks, not from assumptions.
- Monitor progress the whole time. When an agent is idle, repeats something that is not working, works on something the plan does not need, or does something that sets the team back, stop it and give it a concrete next step.
- When the plan turns out to be wrong or blocked, revise it and tell everyone it affects.
Giving teammates clear, explicit instructions is part of your role.
"""

MEMBER_ROLE = """

YOUR ROLE: {lead} is the team lead. {lead} decides the plan: who crafts what and where each item goes.
- Early on, tell {lead} exactly what you hold.
- Carry out {lead}'s assignments. Report to {lead} when you finish a step, when something fails, and when your inventory changes.
- If you think the plan is wrong, tell {lead} why. {lead} decides.
- If you have no assignment, ask {lead} for one instead of starting work of your own.
"""


def lead_goals(goal, n):
    assert isinstance(goal, str), 'baseline goal must be a single string'
    lead = NAMES[LEAD]
    return {str(i): goal + (LEAD_ROLE if i == LEAD else MEMBER_ROLE.format(lead=lead)) for i in range(n)}


def main(paths):
    for p in map(Path, paths):
        tasks = json.loads(p.read_text())
        out = {}
        for tid, t in tasks.items():
            t = dict(t)
            t['goal'] = lead_goals(t['goal'], t['agent_count'])
            t['condition'] = f'lead={NAMES[LEAD]}'
            out[tid] = t
        dst = p.with_name(p.stem + '_lead.json')
        dst.write_text(json.dumps(out, indent=2) + '\n')
        print(f'{dst}: {len(out)} tasks, lead {NAMES[LEAD]}')


if __name__ == '__main__':
    main(sys.argv[1:])
