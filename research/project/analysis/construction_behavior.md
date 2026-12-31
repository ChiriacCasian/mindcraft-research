# Construction runs: how behaviour changed with lead + claim checking + inbox

2026-12-16. Two 6-agent build tasks, flower and church, from **hard3x6-20261216** (plain baseline: lock channel, no added prompts) and **hard3x6-combined-20261216** (lead role for jill, claim-checking text, inbox channel). There is one run per model and condition, so 16 runs, each about 50 minutes, all on code hash 8e3a1cbc59dd. With one run per cell, model-level differences are anecdotes; the patterns below hold across most of the eight pairs.

**Numbers:** `research/profiling/construction_runs.py` (block events, scores, commands, messages, tokens per run and agent). Removals were attributed to the command running at the time.

**Block events:** "break" events come from real digging. "Place" events that read back as air (failed or not yet visible) are counted separately and are neither right nor wrong.

## Per run

| Task | Model | Cond. | Final | 10 / 20 / 30 / 40 / 50 min | 3rd agent's first block | Correct / wrong placements | Teammates' correct blocks removed | Jill's share of blocks | Jill's messages | !inventory | Calls | Cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| flower | Haiku | base | 97.1 | 83 / 97 / 97 / 100 / 100 | 82 s | 1172 / 46 | 528 | 16% | 292 | 110 | 4013 | $2.82 |
| flower | Haiku | upgr | 94.8 | 76 / 90 / 98 / 98 / 98 | 55 s | 620 / 68 | 59 | 20% | 1137 | 188 | 3220 | $2.04 |
| flower | DeepSeek | base | 86.2 | 55 / 57 / 68 / 78 / 88 | 38 s | 1198 / 95 | 586 | 16% | 330 | 18 | 3049 | $2.79 |
| flower | DeepSeek | upgr | 83.3 | 59 / 75 / 78 / 78 / 84 | 102 s | 764 / 106 | 200 | 1% | 799 | 105 | 3393 | $2.46 |
| flower | GPT-6-luna | base | 97.8 | 82 / 94 / 99 / 99 / 99 | 74 s | 1861 / 8 | 1165 | 15% | 219 | 166 | 2834 | $1.40 |
| flower | GPT-6-luna | upgr | **100 (pass)** | 0 / 9 / 87 / 100 / – | 1204 s | 552 / 0 | 1 | 11% | 1049 | 172 | 2142 | $1.14 |
| flower | Grok | base | 93.9 | 91 / 94 / 95 / 95 / 95 | 86 s | 1121 / 121 | 485 | 12% | 366 | 217 | 3901 | $2.73 |
| flower | Grok | upgr | 89.3 | 74 / 83 / 88 / 99 / 99 | 119 s | 871 / 52 | 274 | 4% | 764 | 300 | 3175 | $2.50 |
| church | Haiku | base | 43.0 | 43 / 43 / 47 / 47 / 48 | 112 s | 286 / 39 | 112 | 9% | 187 | 45 | 3660 | $1.90 |
| church | Haiku | upgr | **70.1** | 34 / 35 / 35 / 73 / 73 | 353 s | 316 / 25 | 60 | 42% | 1094 | 198 | 2960 | $1.69 |
| church | DeepSeek | base | 46.0 | 39 / 42 / 44 / 50 / 50 | 77 s | 285 / 27 | 103 | 20% | 207 | 20 | 2866 | $1.70 |
| church | DeepSeek | upgr | 42.2 | 32 / 32 / 51 / 51 / 51 | 132 s | 279 / 64 | 112 | 6% | 656 | 75 | 2980 | $1.76 |
| church | GPT-6-luna | base | **72.4** | 39 / 54 / 64 / 64 / 73 | 107 s | 562 / 35 | 249 | 26% | 242 | 115 | 3239 | $1.41 |
| church | GPT-6-luna | upgr | 53.3 | 26 / 34 / 40 / 48 / 53 | 1099 s | 360 / 7 | 162 | 8% | 825 | 241 | 2523 | $1.18 |
| church | Grok | base | 40.5 | 31 / 31 / 34 / 42 / 42 | 105 s | 346 / 109 | 173 | 16% | 345 | 140 | 4014 | $2.00 |
| church | Grok | upgr | 46.0 | 40 / 40 / 43 / 46 / 47 | 65 s | 276 / 66 | 100 | 7% | 974 | 305 | 3234 | $1.69 |

The timed columns are the best score reached so far. "Final" is the end score, which can be lower when blocks are removed late. Mean final score: 72.1 (base) vs 72.4 (upgraded).

## What changed

1. **The team stops mining its own build.**
   - In the baseline, agents short of a material run `!collectBlocks` on it. The nearest blocks of that material are in the structure, often placed minutes earlier by a teammate.
   - In the baseline flowers, 84–97% of all removals of teammates' correct blocks came from `!collectBlocks` (60–86% in the churches): yellow terracotta in three of the four baseline flowers, and orange and yellow wool in Haiku's.
   - GPT-6-luna's baseline flower took 1,051 yellow terracotta from teammates' work in 82 `!collectBlocks` runs. It placed 1,861 correct blocks for a flower of about 560, and plateaued at 99% with 16 terracotta still missing. Agents asked each other for terracotta ("I'm out of terracotta. Sam or Kate, can someone bring me more?") while mining it out of the floor.
   - Upgraded runs removed far fewer teammate blocks in 7 of 8 pairs (flower −44% to −100%; church −35% to −46%, except DeepSeek, +9%). GPT-6-luna's upgraded flower removed 1 block and placed 552 for 100%.
   - The lead split the work by what each agent held ("I'll ... split the work by material"), so builders placed their own colours instead of hunting for others'. In GPT-6-luna's flower, nobody collected and nobody gave.

2. **The lead stops building and coordinates.**
   - Jill sent 2.1–5.9× more messages in every upgraded run (656–1,137 against 187–366).
   - Her share of placed blocks fell in 6 of 8 runs, to as little as 1%. Haiku's lead was the exception: she built as much or more while coordinating (flower 16 → 20%, church 9 → 42%).
   - Assignments became concrete, by agent, colour and count, for example (GPT-6-luna, 22.5 min): "Sam, place all 29 listed black wool gaps and your 22 red wool gaps. Bob, place the remaining 6 red gaps. Andy, place the one yellow terracotta at (-112,-60,137) ... Kate, place the five brown gaps".

3. **Planning before building, and a stall caused by the lead text.**
   - The construction lead text (my adaptation of the crafting one) told jill to read each level's blocks and quantities with `!getBlueprint`. That command returns only each level's start coordinates: the layout printing is commented out in `construction_tasks.js` `explain()`.
   - GPT-6-luna's lead called it 100 times in the flower and 74 times in the church ("That only returned the level start coordinates, not the block requirements"). She kept the team on hold ("Nobody build until I've checked both levels"), so the third agent placed its first block after 20 and 18 minutes instead of 1–2.
   - The flower still finished at 100% at 43 minutes, the only pass, because execution after the plan was clean (0 wrong placements). The church lost those 18 minutes and ended at 53% instead of 72%.
   - DeepSeek's lead also looped (22 and 24 calls) and placed her own first church block at 31 minutes, but her teammates built on their own meanwhile. Grok's and Haiku's leads called it 1–5 times.

4. **Claim checking shows up as inventory checks.** `!inventory` rose in all 8 pairs (team totals, e.g. DeepSeek flower 18 → 105, Haiku church 45 → 198, Grok church 140 → 305), for example "Checking my inventory before I count anything." (Haiku church lead).

5. **The inbox changes the traffic.**
   - Messages per run rose 1.4–2.1 times (2,470–3,039 against 1,272–1,986), and 390–790 sends per run went to several agents at once.
   - No message was refused; the baseline refused 52% of conversation openings.
   - Most of the extra traffic runs through jill.

6. **Cost and effort.** Model calls fell in 6 of 8 pairs (−19% to −24%); DeepSeek's rose (+4% and +11%). Cost per run fell in 7 of 8 (−8% to −28%); DeepSeek's church rose 4%. Teams reached about the same scores with fewer placements: flower −22% to −70%.

7. **Outcome.**
   - **Flower:** the upgraded condition produced the only pass (GPT-6-luna). The other three models ended 2–5 points lower. Their peaks were similar (Haiku 99.5 → 98, DeepSeek 88 → 84, Grok 95 → 98.7), but the upgraded Grok flower dropped from 98.7% (33 min) to 89% at the end: 146 of its 204 removals of teammates' magenta wool came after minute 30.
   - **Church:** Haiku 43 → 70, Grok 40.5 → 46, DeepSeek 46 → 42, GPT-6-luna 72 → 53, the last because of the stall in point 3.
   - **The church limit is materials in both conditions:** runs end missing oak planks, stone bricks and glass panes in quantities nobody holds.

## Consequences

- **The combined condition's construction text has a false instruction** (`!getBlueprint` for quantities). It caused the GPT-6-luna stall and should be fixed before any rerun: point the lead to `!getBlueprintLevel` (layout) and `!checkBlueprint` (what is missing, with counts).
- **Harness:** `!getBlueprint` is described as "Get the blueprint for the building" but returns only level coordinates. This is the same commented-out code that leaves the construction goal's "blueprint below" empty. Either make the description true or restore the layout.
- **The anti-harvesting effect is the clearest behavioural change**, and it comes from material-aware assignment, not from any rule against mining. Excluding placed blueprint blocks from `!collectBlocks` (tracker #4) would remove the same loop directly, as an environment change.
