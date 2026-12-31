"""Builds failure_modes.md: one section per failure mode with definition, how it was measured, and evidence.
Evidence = (a) episodes from the per-model analysts (<model>.episodes.jsonl; quotes already script-checked), and
(b) hand-picked log lines listed in MANUAL below. Every quote printed here is re-read from the cited log line now,
so a citation that does not resolve fails the build.   Usage: python3 build_failure_modes.py"""
import json, glob, os, re, collections

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
MODELS = ['gpt-luna', 'haiku', 'grok', 'deepseek']
NAMES = {'gpt-luna': 'GPT-6-luna', 'haiku': 'Haiku', 'grok': 'Grok', 'deepseek': 'DeepSeek'}
RUNGLOB = {'gpt-luna': 'gpt-luna', 'haiku': 'claude-haiku-5-5', 'grok': 'grok-fast', 'deepseek': 'deepseek-flash'}
TASKGLOB = {'cooking3': ('hard3-20261202', 'multiagent_cooking_2_1'), 'cooking6': ('hard3x6-20261202', 'multiagent_cooking_6'),
            'church3': ('hard3-20261202', 'church_three'), 'church6': ('hard3x6-20261202', 'church_six'),
            'flower3': ('hard3-20261202', 'flower_three'), 'flower6': ('hard3x6-20261202', 'flower_six')}

def run_dir(model, task):
    b, t = TASKGLOB[task]
    hits = glob.glob(f'{REPO}/research/results/batches/{b}/*_{t}*_{RUNGLOB[model]}+*')
    assert len(hits) == 1, (model, task, hits)
    return os.path.relpath(hits[0], REPO)

_cache = {}
def line_text(path, n):
    if path not in _cache: _cache[path] = open(os.path.join(REPO, path), errors='replace').read().split('\n')
    L = _cache[path]
    assert 0 < n <= len(L), (path, n)
    t = re.sub(r'^\[[^\]]*T([0-9:]+)\.\d+Z\] ', r'\1 ', L[n - 1]).strip()
    return t[:260] + ('…' if len(t) > 260 else '')

# family, code, definition, analyst codes mapped to it, measured-by text, manual evidence [(model, task, [lines], note)]
MODES = [
 ('A. Handling materials', 'self_demolition', 'Removes correctly placed blueprint blocks, mostly by !collectBlocks on a material whose nearest source is the build itself.', ['self_demolition'],
  'All four models, all 16 build runs. Unique correct blocks removed per correct block placed: GPT-6-luna 0.06-0.67, Haiku 0.26-0.55, Grok 0.41-0.55, DeepSeek 0.27-0.52 ([corrected_build_metrics.txt](corrected_build_metrics.txt)). Most removals happen inside !collectBlocks (GPT-6-luna 74-93% per build, Haiku 89%, Grok 87%). Church glass panes destroyed (of 30): Haiku 26, GPT-6-luna 24, Grok 23, DeepSeek 9; the false "Collected N glass_pane" result (fixed 2026-12-07) fed these loops.', []),
 ('A. Handling materials', 'budget_waste', 'Crafts, drops or consumes items when the inventory holds exactly what the blueprint needs, so completion becomes impossible.', ['budget_waste'],
  'All four models (analyst episodes). GPT-6-luna church-3: the whole final gap (49 blocks) is 34 planks crafted into unneeded stairs plus 15 destroyed panes.', []),
 ('A. Handling materials', 'misplacement', 'Places a wrong block or at wrong coordinates.', ['misplacement'],
  'Blocks placed wrong: GPT-6-luna 1.7-3.4%, Haiku 0.4-8.8%, Grok 4.6-21.2%, DeepSeek 11.2-24.8% (placements that left air excluded). DeepSeek and Grok place by hand (!placeHere 517 and 598 times; GPT-6-luna 4).', []),
 ('A. Handling materials', 'substitution', 'Fills a slot with a material it holds instead of the one it lacks ("placeholder").', [],
  'Grok only (analyst finding; 2 runs, both tasks).', [('grok', 'church3', [16129], ''), ('grok', 'flower6', [2885], '')]),
 ('A. Handling materials', 'futile_search', 'Searches for things this flat world does not have (logs, sand, ore, sheep), or repeats a search that already failed.', ['futile_search'],
  'Failed searches per agent-hour: Haiku 31.7, DeepSeek 31.5, Grok 10.2, GPT-6-luna 8.1 ([cross_model_counts.txt](cross_model_counts.txt)). Haiku: 484 of its 522 failed searches repeat a target the team had already failed to find.', []),
 ('A. Handling materials', 'wandering', 'Goes far from the work area while holding items the team needs.', ['wandering'], 'Haiku, DeepSeek, GPT-6-luna (analyst episodes).', []),
 ('A. Handling materials', 'hoarding', 'Holds what a teammate needs and does not hand it over or say so (MAST: information withholding).', ['hoarding', 'information_withholding'], 'All four models (analyst episodes).', []),
 ('A. Handling materials', 'no_single_owner', 'Nobody becomes the one who collects the parts and crafts; several agents pursue the same goal in parallel.', ['no_single_owner', 'role_collision'],
  'All four models in 6-agent cooking (analyst episodes).', []),
 ('A. Handling materials', 'interference', 'Undoes or interrupts a teammate\'s step in progress (e.g. clears a furnace mid-smelt).', ['interference', 'self_interrupt'], 'Grok and DeepSeek (analyst episodes).', []),

 ('B. Beliefs and checking', 'untested_belief', 'Acts on an assumption it could cheaply check.', ['untested_belief', 'defer_without_check'],
  'All four models. In cooking, the coal hunts are partly task-induced: the rabbit-stew recipe says to get coal from inventories that hold none, while the furnace holds 64.', []),
 ('B. Beliefs and checking', 'stale_secondhand_info', 'Acts on, or passes on, a belief about what a teammate holds or has done that was true earlier but no longer is; includes relayed hearsay ("Alex says you have gold").', [],
  'Study: [stale_and_partial.md](stale_and_partial.md). 28-34% of requested items go to an agent who used to hold the item but no longer does (all four models). Second-hand statements about a teammate\'s items are wrong 45% of the time (15 of 33) against 22% for first-hand ones (20 of 89); 31 of the 33 are in 6-agent teams.',
  [('haiku', 'cooking6', [3862, 3881], 'relayed claim; the teammate had already given the gold away'), ('haiku', 'cooking6', [3010], 'relayed claim, stale'), ('haiku', 'cooking6', [1436], 'relayed claim, never true'), ('deepseek', 'church6', [24786], 'relayed claim')]),
 ('B. Beliefs and checking', 'phantom_underground', 'Reads the flat surface (y=-60) as underground and digs or climbs to "get out".', [],
  '!goToSurface: DeepSeek 45, Grok 34, GPT-6-luna 9, Haiku 0; replies saying "underground": DeepSeek 20, others 2 each ([cross_model_counts.txt](cross_model_counts.txt)).', [('deepseek', 'church6', [5381], '')]),
 ('B. Beliefs and checking', 'trusts_intent_over_result', 'States that an action happened (a give, an item in hand) when the result said otherwise.', [],
  'DeepSeek (analyst finding, 3 runs).', [('deepseek', 'church6', [15135, 15213], 'the give failed; the agent then misreports its own count')]),
 ('B. Beliefs and checking', 'false_claim', 'Asserts inventory, world state or progress that the logs contradict.', ['false_claim'],
  'All four models (analyst episodes). Own-inventory statements checked by script are mostly true (91-100%), so false claims are about state that changed, other agents, or progress.', []),
 ('B. Beliefs and checking', 'tool_misread', 'Uses a command for something it does not do.', [],
  'Haiku: !collectBlocks used to "pick up" dropped items (mines placed blocks instead); 53 of its 92 misplacements come from !placeHere used as if it placed at a chosen spot.', [('haiku', 'flower3', [4089], '!collectBlocks to pick up items'), ('haiku', 'flower3', [9052, 9064], '!placeHere lands on the wrong level')]),
 ('B. Beliefs and checking', 'no_verification', 'Does not check the result (inventory, blueprint, target), or checks and draws the wrong conclusion.', ['no_verification', 'incorrect_verification'], 'All four models (analyst episodes).', []),

 ('C. Talking and coordinating', 'partial_resolution', 'A message asks one agent for several things; some are handled and the rest are dropped without a refusal.', [],
  'Study: [stale_and_partial.md](stale_and_partial.md). Rare as a request type (36 multi-item requests vs 354 single-item), but only 14 of 36 were fully given, 7 partly, 15 not at all. Grok has 4 of the 7 partial cases. Not caused by the one-command-per-reply rule (no partial case had several gives in one reply).',
  [('grok', 'flower3', [12148], 'only the red wool was given'), ('grok', 'flower6', [10445], 'the receiver held all four; only brown wool was given'), ('gpt-luna', 'cooking3', [514], 'gold only'), ('haiku', 'cooking6', [2032], 'carrot and mushroom, no gold'), ('deepseek', 'flower3', [3042, 3057, 3071, 3129], 'answered with a counter-request; asked again')]),
 ('C. Talking and coordinating', 'turned_away_resend', 'A question or request reaches an agent busy in another conversation, is turned away automatically, and the sender re-sends it instead of waiting or asking someone else.', [],
  'Questions and requests turned away: 26-52% depending on model and team size; 50-87% of those re-sent to the same agent within 2 min ([communication.md](communication.md)). The turn-away itself is how Mindcraft works; the re-send loop is the behaviour.', [('haiku', 'flower3', [21822, 21899, 22127, 22228, 22323], 'five requests in 55 s, all turned away')]),
 ('C. Talking and coordinating', 'ask_instead_of_track', 'Asks teammates one by one instead of acting on what its own memory already says.', [],
  'GPT-6-luna: 112 of 174 conversation openers in 6-agent cooking are "do you have / can you spare". "Do you have" questions are 11-23% of all messages across models and roughly double from 3 to 6 agents.', [('gpt-luna', 'cooking6', [3166, 2976], 'memory says Alex has the bowl; asks someone else')]),
 ('C. Talking and coordinating', 'waiting', 'Blocks itself with !stay instead of doing another useful step.', ['idle'],
  'Haiku only: 1,049 !stay in 6 runs, against 11 for the other three models together.', [('haiku', 'church3', [21033], ''), ('haiku', 'church6', [16918], '')]),
 ('C. Talking and coordinating', 'multi_command', 'Puts several commands in one reply; only the first one runs.', ['multi_command'],
  'Replies with 2+ commands: Grok 7.7%, others 0.1-0.3%.', [('grok', 'cooking3', [612, 614], 'three gives written, one parsed')]),
 ('C. Talking and coordinating', 'self_retraction', 'Writes a command, then retracts it in prose ("wait no"); the command still runs.', [],
  'Grok 28 replies, others 0-7 (analyst count).', [('grok', 'church3', [636], '')]),
 ('C. Talking and coordinating', 'crowding', 'Several agents work the same cells or level while other work waits.', ['crowding'], 'All four models with 6 agents (analyst episodes).', []),
 ('C. Talking and coordinating', 'lost_history', 'Forgets or contradicts what was said or agreed.', ['lost_history'], 'All four models (analyst episodes).', [('grok', 'church6', [11653, 11660, 11964], 'asks again the agent who just said no')]),
 ('C. Talking and coordinating', 'ignored_input', 'Ignores or dismisses a teammate\'s message or request.', ['ignored_input'], 'Analyst episodes.', []),
 ('C. Talking and coordinating', 'chatter', 'Conversation that crowds out action.', ['chatter'], 'Analyst episodes.', []),
 ('C. Talking and coordinating', 'step_repetition', 'Repeats a step that already failed or was already done.', ['step_repetition'], 'Analyst episodes.', []),
 ('C. Talking and coordinating', 'reasoning_action_mismatch', 'Says it will do one thing and does another.', ['reasoning_action_mismatch'], 'Analyst episodes.', []),
 ('C. Talking and coordinating', 'task_derailment', 'Drifts to work that does not serve the goal.', ['task_derailment'], 'Analyst episodes.', []),
 ('C. Talking and coordinating', 'over_constraint', 'Refuses useful work because of a self-imposed rule ("reserved for level 10").', ['over_constraint'], 'GPT-6-luna, one run (low confidence).', []),

 ('D. Writing code', 'invented_api', 'Calls functions that do not exist.', ['code_error'],
  'Lint errors: Grok 180 (151 for invented functions), DeepSeek 88, GPT-6-luna 6, Haiku 2.', [('grok', 'church6', [4804], '')]),
 ('D. Writing code', 'assumed_layout', 'Writes bulk-placement code from an imagined pattern instead of the blueprint it just read.', [],
  'DeepSeek and Grok (analyst findings).', [('deepseek', 'flower3', [2898], '171 wrong blocks followed'), ('grok', 'flower6', [2885], '28 wrong blocks')]),
]

episodes = collections.defaultdict(list)
for m in MODELS:
    for l in open(os.path.join(HERE, f'{m}.episodes.jsonl')):
        if l.strip(): e = json.loads(l); e['model'] = m; episodes[e['mode']].append(e)

def task_label(e): return f"{e['task']}, {e['agents_n']} agents"
conf_rank = {'high': 0, 'medium': 1, 'low': 2}
out = ['# Failure modes: catalogue with evidence (Dec 2 batches)', '',
       'Built by [build_failure_modes.py](build_failure_modes.py) from the four analysts\' episode files (quotes checked by script against the logs) and hand-picked log lines; every quote below was re-read from its cited line when this file was built. Paths are relative to the repo root. Episode counts are not comparable across models (the Haiku analyst generated one episode per removal burst); use the "measured" line for comparisons.', '',
       'One run per model, task and team size: the numbers describe these runs, not proven traits.', '']
toc = []
fam = None
for family, code, definition, codes, measured, manual in MODES:
    if family != fam: out += [f'## {family}', '']; fam = family
    eps = [e for c in codes for e in episodes.get(c, [])]
    per = collections.Counter(e['model'] for e in eps)
    harness = sum(1 for e in eps if e.get('harness_related'))
    out += [f'### `{code}`', '', definition, '']
    out += [f'**Measured.** {measured}', '']
    if eps:
        out += ['**Analyst episodes.** ' + ', '.join(f'{NAMES[m]} {per[m]}' for m in MODELS) + (f' ({harness} marked harness-related)' if harness else '') + '.', '']
    out += ['**Evidence.**', '']
    shown = 0; cited = set()
    for model, task, lines, note in manual:
        path = run_dir(model, task) + '/agents.log'
        cited.update((path, n) for n in lines)
        out.append(f'- {NAMES[model]}, {task[:-1]} {task[-1]} agents{": " + note if note else ""}')
        for n in lines: out.append(f'  - `{path}:{n}` {line_text(path, n)}')
        shown += 1
    for m in MODELS:
        pick = sorted([e for e in eps if e['model'] == m and not e.get('harness_related')], key=lambda e: (conf_rank.get(e.get('confidence'), 3), e['start']))[:2]
        for e in pick:
            if all((ev['path'], ev['line']) in cited for ev in e['evidence'][:2]): continue
            cited.update((ev['path'], ev['line']) for ev in e['evidence'][:2])
            out.append(f'- {NAMES[m]}, {task_label(e)} ({e.get("confidence")} confidence): {e["description"][:300]}{"…" if len(e["description"]) > 300 else ""}')
            for ev in e['evidence'][:2]:
                out.append(f'  - `{ev["path"]}:{ev["line"]}` {line_text(ev["path"], ev["line"])}')
            shown += 1
    if not shown: out.append('- none recorded yet')
    out.append('')
open(os.path.join(HERE, 'failure_modes.md'), 'w').write('\n'.join(out) + '\n')
print('modes:', len(MODES), 'lines:', len(out))
