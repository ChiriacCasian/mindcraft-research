# Protecting correct blocks (hard3-protect-20261228)

Written 2026-12-28. Batch: `research/results/batches/hard3-protect-20261228` (8 runs, code hash `e2b8b5c314f8`). Measures: `research/profiling/construction_runs.py`, plus the checks described below.

## Condition

- **What changes:** `protect_correct_blocks: true` (`src/agent/blueprint_guard.js`). No agent can remove a block that matches the blueprint.
  - `bot.dig` refuses.
  - The pathfinder and `!collectBlocks` treat such blocks as unbreakable.
  - `breakBlockAt` refuses, with a message to the agent.
  - `/setblock`, `/fill` and `/clone` sent from chat are refused if they would change a matching block.
  - Blocks that would go with a matching block (a door's other half, a torch resting on top) are protected too.
- **What doesn't change:** the prompts. Agents are not told the rule; they learn it only from a refusal message.
- **Tasks:** flower and church with 3 agents (`research/tasks/hard3_builds.json`, copied unchanged from hard3), 3000 s limit.
- **Models:** the 4 models, one model per team, 1 repeat. Only `!stfu` blocked.
- **No baseline on the same code**, by the user's choice. The comparisons below are against:
  - **hard3-20261202:** archived, older harness, and the blueprint commands were blocked;
  - **the 6-agent hard3x6 pair of Dec 16:** different team size.
  
  So the score differences are not attributable to the guard alone. Both comparison batches also ran before fixes #49–#52 (Dec 16). Those fixes removed `!placeHere`, added a warning to `!collectBlocks` and corrected the blueprint command wording, and the protected batch has them.
- **A first launch was cancelled** after 3 minutes because of a guard bug (see `results/_invalid_guard_chat_bug-20261228/README.md`). The relaunched runs were checked: cleanup passed, and no agent saw a refusal at the start.

## Validity

- **Grok flower is invalid.** At 2.8 min, Grok's bob sent `!setMode("cheat", true)` ("Mode cheat is now on"). Its code then placed blocks with `/setblock`, which creates them from nothing; its memory notes "169 placed" this way. The run reached 100% at 736 s. It is left out of every score below.
- **This has happened once before:** in the whole results tree, only one other run turned cheat mode on (hard3-20261130, Grok church).
- **`!setMode` has always been available to agents** (H26). The guard refused 307 of these `/setblock` commands because they targeted cells that already matched.

## Results

| Task | Model | Final | Best | Time to 90% | Ended | Correct blocks removed | Refusals | Cost | Input / output tokens | Cached |
|---|---|---|---|---|---|---|---|---|---|---|
| flower | Haiku | **100%** | 100% | 923 s | passed at 1,033 s | 0 | 0 | $0.49 | 4.45M / 94k | 0% |
| flower | DeepSeek | **100%** | 100% | 428 s | passed at 784 s | 0 | 45 | $0.47 | 2.51M / 36k | 7% |
| flower | GPT-6-luna | **100%** | 100% | 440 s | passed at 532 s | 0 | 0 | $0.18 | 1.79M / 60k | 17% |
| flower | Grok | (100%, cheat) | – | 683 s | invalid | 0 | 344 | $0.56 | 3.57M / 56k | 29% |
| church | Haiku | 99.4% | 99.4% | 1,444 s | time limit | 0 | 2 | $0.87 | 7.64M / 220k | 0% |
| church | Grok | 99.1% | 99.1% | 809 s | time limit | 0 | 471 | $0.80 | 5.78M / 154k | 42% |
| church | GPT-6-luna | 90.2% | 90.2% | 1,571 s | time limit | 0 | 1 | $0.68 | 6.11M / 386k | 22% |
| church | DeepSeek | 86.8% | 93.8% | 812 s | time limit | 0 | 34 | $0.95 | 5.21M / 112k | 11% |

- **Total:** $5.00 at dashboard prices; 37.1M input and 1.12M output tokens (16% of input cached); 4.2 h of run time.
- **Zero removals is checked two ways:**
  - no block event breaks a correct block in any run;
  - the number of matching blocks in the score lines never fell in any run.
- **Flower:** 3 of 3 valid runs passed, in 9–17 minutes. Each team placed exactly 551 correct blocks, which is the blueprint, so nothing was placed twice.
- **Church:** no run passed, but all 4 reached 90% at some point. No church run in the three comparison batches below did; their best was 85.5%. Haiku and Grok ended 1 and 3 blocks short.

### Against the earlier build batches (not same-harness; see Condition)

Means over the runs of each task. Protected flower uses the 3 valid runs.

| Batch | Agents | Flower final | Flower passed | Church final | Church ≥ 90% at end | Mean run time (flower) | Cost per run | Correct blocks removed per run |
|---|---|---|---|---|---|---|---|---|
| **hard3-protect-20261228** | 3 | **100%** | **3/3** | **93.9%** | **3/4** | **13.1 min** | flower $0.38, church $0.83 | **0** |
| hard3-20261202 (archived) | 3 | 97.2% | 1/4 | 56.7% | 0/4 | 40.4 min | flower $1.13, church $0.80 | flower 209, church 204 |
| hard3x6-20261216 | 6 | 93.8% | 0/4 | 50.5% | 0/4 | 50.1 min | flower $2.44, church $1.75 | flower 854, church 195 |
| hard3x6-combined-20261216 (lead) | 6 | 91.8% | 1/4 | 52.9% | 0/4 | 48.4 min | flower $2.03, church $1.58 | flower 198, church 127 |

- **Church gains, against hard3-20261202:**

  | Model | Before | Protected |
  |---|---|---|
  | Haiku | 54.9% | 99.4% |
  | Grok | 44.4% | 99.1% |
  | GPT-6-luna | 85.5% | 90.2% |
  | DeepSeek | 42.1% | 86.8% |

- **Paired by model and task, against hard3-20261202:** protected was higher in 6 of 7 valid pairs. GPT flower tied at 100%, and there were no losses (sign test p = 0.03). The harness differences between the two batches (blueprint commands, Dec 7–8 fixes) could explain part of this.
- **Cost:** flower costs a third of what it did before, because the runs end early. Church costs the same, because all church runs use the full 50 minutes.

## What still stops the church

All four runs had their walls (levels 0–5) complete or nearly so. The remaining blocks:

| Run | Missing at the end | Why |
|---|---|---|
| Haiku 99.4% | the top fence (level 11, 11 blocks up), plus 1 stray block | reached 99.4% at 49.0 min, 1 minute before the limit. Jill held the fence; her gives to Andy failed ("Give failed, I still have the fence. Trying again."). |
| Grok 99.1% | 3 fences at the top (levels 10–11) | reached 99.1% at 48.6 min. The fences were held (3 at the end), but the agent holding them could not reach the spot ("path blocked"), and Bob, who had none, planned to craft new ones. |
| GPT-6-luna 90.2% | 31 roof planks, 2 wall bricks | planks turned into other items: the team ended holding 16 spare oak stairs and a crafting table (about 28 planks). The roof ran short. |
| DeepSeek 86.8% | 14 roof planks and the 7-block spire; 25 dirt blocks left in cells that should be empty, plus 2 dirt where planks belong | the dirt is scaffolding the agents piled to climb, from 40 min on. The score counts it against them: 316/337 correct is 93.8%, but the 27 stray blocks bring it to 86.8%. Planks also went into a crafting table, doors and a pressure plate. |

- **The roof (level 6, 77 planks) was finished in 2 of 4 runs.** No earlier orchestrator build finished it.
- **The church now fails on height, time and materials, not on lost work.**

## What the guard refused, and what that cost

- **Most refusals were redundant placements, not attempts to take blocks.**
  - `skills.placeBlock` breaks whatever is in the target cell first, so placing into a cell that already matches calls `breakBlockAt`. Grok's 436 glass-pane refusals and DeepSeek flower's 42 yellow-wool refusals are of this kind.
  - The rest came from `!digDown` through the floor (Haiku 2, Grok 11, DeepSeek 15) and code that tried to clear a path.
- **Retry loops.** Model-written code retried a refused break in a loop. Grok church: Bob's code hit the same glass pane 436 times between 28.5 and 32.1 min, about 3.6 minutes of one agent. Grok flower's cheat code hit 121 cells in 40 s.
- **Messages to agents.** Agents saw 0–27 refusal messages per run; long code output is cut to 500 characters, so many were not seen. No agent talked about the rule, and none tried to get around it.
- **A side effect:** a wrong block that a matching block rests on is protected too (DeepSeek church: 1 dirt refused at `dig`). It happened once.
- **Removals that are still possible:** wrong blocks, and blocks outside the blueprint. Cleanup of wrong blocks went on as before (DeepSeek church removed 97 wrong blocks).

## Caveats

- One run per model and task, no same-code baseline, and the comparison batches differ in harness or team size.
- The guard changes the game: an agent can no longer take materials back from the build, which also blocks legitimate fixes (a correct block that sits in the way of a path). The condition measures the ceiling when no correct work is ever lost.
- Prices are the dashboard's (the Grok and GPT price check is still open).

## Next steps (proposed, not started)

1. **Same-code baseline:** the same 8 runs with `protect_correct_blocks: false`, about 2 h and $6–8. It is the only way to attribute the gain to the guard rather than to the harness changes since Dec 2.
2. **Block cheat mode in tasks** (H26). Then rerun Grok flower.
3. **Refusal-loop guard:** after N refusals of the same cell inside one action, stop the action and say why.
