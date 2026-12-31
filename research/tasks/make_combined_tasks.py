"""Experimental condition "combined": the team-lead role (make_lead_tasks.py) and the inbox channel (settings.conversation_mode = "inbox", passed as an extra setting by the
batch, not stored here) together.

Builds <name>_combined.json from a baseline task file. Everything except `goal` is copied unchanged. Each agent's goal is
the original goal sentence, then its role text (lead or member); the harness appends its usual collaboration text after it.
The claim-checking text (make_verify_tasks.py) was part of this condition until 2026-12-28 and was removed: the prompt
fix did more harm than good (experiment_verify_20261215.md).

Role texts:
- crafting (techtree) tasks: LEAD_ROLE and MEMBER_ROLE from make_lead_tasks.py, unchanged;
- construction and cooking tasks: the same texts with the crafting-specific parts replaced (the blueprint or the
  recipes instead of !getCraftingPlan and the crafting tree). The lead is jill (agent 1) in every task, as in the lead
  condition.

This is a strategy condition, not a harness fix: never use these files as the baseline.

    python3 research/tasks/make_combined_tasks.py research/tasks/hard3.json research/tasks/hard3x6.json research/tasks/hard2.0x2_crafting.json
"""
import json, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from make_lead_tasks import NAMES, LEAD, LEAD_ROLE, MEMBER_ROLE   # noqa: E402

LEAD_ROLE_CONSTRUCTION = LEAD_ROLE.replace(
    "- First, find out what every agent holds and work out the full crafting tree with !getCraftingPlan: each intermediate item, the quantities, and any workstation a step needs.\n"
    "- Decide which agent performs each craft, including the final one, and where each required item must go. Tell every agent its assignment directly, by name.\n"
    "- Keep track of who holds what and which steps are done. Update it from teammates' reports and your own checks, not from assumptions.\n",
    "- First, find out what every agent holds and read the blueprint with !getBlueprintLevel and !checkBlueprint: each level, the blocks it needs, and the quantities.\n"
    "- Decide which agent builds each part of the structure (for example a level or a set of blocks) and who gathers each missing material. Tell every agent its assignment directly, by name.\n"
    "- Keep track of who holds what and which parts are done. Update it from teammates' reports and your own checks with !checkBlueprint, not from assumptions.\n")

LEAD_ROLE_COOKING = LEAD_ROLE.replace(
    "- First, find out what every agent holds and work out the full crafting tree with !getCraftingPlan: each intermediate item, the quantities, and any workstation a step needs.\n"
    "- Decide which agent performs each craft, including the final one, and where each required item must go. Tell every agent its assignment directly, by name.\n",
    "- First, find out what every agent holds and work out from the recipes in your goal what each dish needs: each ingredient, the quantities, and any furnace or crafting table a step needs.\n"
    "- Decide which agent makes each item, and make sure every finished item reaches the agent your goal names. Tell every agent its assignment directly, by name.\n")

MEMBER_ROLE_CONSTRUCTION = MEMBER_ROLE.replace('decides the plan: who crafts what and where each item goes.',
                                               'decides the plan: who builds which part and who gathers which materials.')
MEMBER_ROLE_COOKING = MEMBER_ROLE.replace('decides the plan: who crafts what and where each item goes.',
                                          'decides the plan: who makes what and where each item goes.')

ROLES = {
    'techtree': (LEAD_ROLE, MEMBER_ROLE),
    'construction': (LEAD_ROLE_CONSTRUCTION, MEMBER_ROLE_CONSTRUCTION),
    'cooking': (LEAD_ROLE_COOKING, MEMBER_ROLE_COOKING),
}
for k, (lr, mr) in ROLES.items():   # every replacement must have taken effect
    if k != 'techtree':
        assert lr != LEAD_ROLE and mr != MEMBER_ROLE, f'{k}: role text replacement failed'


def combined_goals(goal, n, task_type):
    assert isinstance(goal, str), 'baseline goal must be a single string'
    lead_role, member_role = ROLES[task_type]
    lead = NAMES[LEAD]
    return {str(i): goal + (lead_role if i == LEAD else member_role.format(lead=lead)) for i in range(n)}


def main(paths):
    for p in map(Path, paths):
        tasks = json.loads(p.read_text())
        out = {}
        for tid, t in tasks.items():
            t = dict(t)
            t['goal'] = combined_goals(t['goal'], t['agent_count'], t['type'])
            t['condition'] = f'combined: lead={NAMES[LEAD]} + inbox channel (setting)'
            out[tid] = t
        dst = p.with_name(p.stem + '_combined.json')
        dst.write_text(json.dumps(out, indent=2) + '\n')
        print(f'{dst}: {len(out)} tasks ({", ".join(sorted({t["type"] for t in out.values()}))}), lead {NAMES[LEAD]}')


if __name__ == '__main__':
    main(sys.argv[1:])
