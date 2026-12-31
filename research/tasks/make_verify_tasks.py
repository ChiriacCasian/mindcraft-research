"""Experimental condition "verify": every agent is told to check claims and beliefs about items before acting on them.

Tests one failure mode, "acting on stale or untested claims" (research/project/analysis/failure_modes.md, section 3,
merged with stale second-hand information, false beliefs about one's own items and untested rules), in isolation.
Builds <name>_verify.json from a baseline task file. Everything except `goal` is copied unchanged; the same text is
appended to every agent's goal, and the harness appends its usual collaboration text after it.

This is a prompt condition, not a harness fix: never use these files as the baseline.

    python3 research/tasks/make_verify_tasks.py research/tasks/hard2.0x2_cooking.json research/tasks/hard2.0x2_crafting.json
"""
import json, sys
from pathlib import Path

VERIFY = """

CHECKING CLAIMS AND BELIEFS: Do not act on a claim or belief about items until you have checked it, and check again when it may be out of date.
- Your own items: before you say you have something, promise it, or give it, check your inventory (shown in your prompt, or run !inventory).
- What teammates tell you: when a teammate says they gave or sent you something, check your inventory before you thank them, tell others you have it, or craft with it; if it is not there, tell them it did not arrive. When a teammate says another agent holds or received something, do not repeat it as fact or plan around it until that agent confirms it.
- Old information: what a teammate held earlier may have changed. Before you rely on it, confirm it with them.
- Rules and recipes: before you act on a belief about what an item needs or what a command requires, check it against what the game tells you, such as command results and recipe information. If the game says otherwise, drop the belief.
"""


def main(paths):
    for p in map(Path, paths):
        tasks = json.loads(p.read_text())
        out = {}
        for tid, t in tasks.items():
            t = dict(t)
            assert isinstance(t['goal'], str), f'{tid}: baseline goal must be a single string'
            t['goal'] = t['goal'] + VERIFY
            t['condition'] = 'verify-claims-beliefs'
            out[tid] = t
        dst = p.with_name(p.stem + '_verify.json')
        dst.write_text(json.dumps(out, indent=2) + '\n')
        print(f'{dst}: {len(out)} tasks')


if __name__ == '__main__':
    main(sys.argv[1:])
