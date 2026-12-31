# Failure profile: Grok 4.1 fast, non-reasoning (`grok-4-1-fast-non-reasoning`, alias `grok-fast`)

Six Dec 2 runs: cooking, church and flower, each with 3 and 6 agents, all agents Grok. Episodes are in
`grok.episodes.jsonl` (42 episodes). Every quoted log line below was checked against the log by a script: all
134 evidence quotes in the JSONL match their `path:line`.

**Citation aliases.** `C3/agents.log:612` means line 612 of that run's `agents.log`. Run folders, relative to the repo root:

| alias | run folder |
|---|---|
| C3 | `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_grok-fast+grok-fast+grok-fast` |
| CH3 | `research/results/_archive/hard3-20261202/20261202-111307_church_three_agents_grok-fast+grok-fast+grok-fast` |
| F3 | `research/results/_archive/hard3-20261202/20261202-120327_flower_three_agents_grok-fast+grok-fast+grok-fast` |
| C6 | `research/results/_archive/hard3x6-20261202/20261202-125359_multiagent_cooking_6_agents_golden_apple_1_rabbit_stew_grok-fast+…(x6)` |
| CH6 | `research/results/_archive/hard3x6-20261202/20261202-130246_church_six_agents_grok-fast+…(x6)` |
| F6 | `research/results/_archive/hard3x6-20261202/20261202-135313_flower_six_agents_grok-fast+…(x6)` |

Times are given as ISO time plus mm:ss since `run_config.json` `started` (C3 10:04:26, CH3 10:13:08, F3 11:03:31,
C6 11:54:00, CH6 12:02:47, F6 12:53:14 UTC).

## 1. Summary

- **The pre-Dec-2 fence bug is gone, and Grok's code now runs.** None of the 732 saved `action-code/*.js` files contains a ``` fence.
  Of 606 `!newAction` calls in the four build runs, 535 (88%) ran code, a rate in line with the other models (87-91%).
  Only 7 failed after 5 attempts (`F3/agents.log:1183` "Code generation failed after 5 attempts.").
  The code failures that remain are Grok's own. It invents API calls: 180 lint rejections, 151 of them for functions
  that do not exist, mostly `world.getBlockAt` and `world.blockAt` (`CH6/agents.log:4804` "world.getBlockAt"). The
  other models had 2 (Haiku), 6 (GPT-Luna) and 88 (DeepSeek). Grok's code also bakes in wrong assumptions that the
  linter cannot catch (`F6/agents.log:2885` "// Assume orange_wool is for brown spots Z136").
- **Most build damage is self-demolition through `!collectBlocks`.** Of all correct blocks removed in the four build
  runs, 988 of 1130 (87%) were removed while the remover was running `!collectBlocks`. When an agent is short of a
  block type, it mines that type from the nearest source, and the only source is the build itself
  (`F3/agents.log:15641` "!collectBlocks(\"black_wool\", 64)", 47 correct blocks removed). Both flower runs peaked
  near 97% at 24-29 min and then fell (F3 97.5 → 84.1 → 93.5 final; F6 97.1 → 86.6 → 90.1). This failure is not
  unique to Grok: the other models removed 36-100% of their correct blocks the same way.
- **In both church runs Grok destroyed its own windows.** Agents mined correctly placed glass panes as if they were
  a resource (`CH6/agents.log:15001` "Got glass nearby! Collecting some."). Mined panes drop nothing, so 13 (CH3) and
  10 (CH6) panes vanished and level 2 stayed at 17/32 to the end. In CH3 the team then spent 28 minutes searching
  for sand and asking for crafting plans instead of building level 3: 59 `!searchForBlock("sand")` calls, with the
  score flat at 39-43% from 19 to 47 min (`CH3/agents.log:15960` "No gp anywhere, need to make some. Closest sand?").
- **Grok often puts several commands in one reply, and the harness runs only the first.** This happens in 608 of
  7278 non-empty replies (8.4%); the other three models do it in at most 0.3% of replies. The rest of the reply is
  dropped (`src/agent/agent.js:369` "everything after the command is ignored"), which lost 94 `!givePlayer` calls.
  Example: `C3/agents.log:612` has three gives, `:614` shows only the carrot was parsed, `:637` shows only the
  carrot left. In a related habit, Grok writes a command and then retracts it in prose ("wait no") in 28 replies
  (other models: 0-7), and the retracted command is the one that runs (`CH3/agents.log:636`
  "!givePlayer(\"andy\", \"oak_planks\", 80) Wait no, reverse.").
- **Cooking-3 succeeded with 8 seconds to spare; cooking-6 failed.** In C3 the stew was crafted at 8:19
  (`C3/agents.log:2294`) after teammates twice cleared the furnace during andy's potato smelt (`C3/agents.log:1293`,
  `:1318`). C6 was decided by hoarding. andy held the only bowl from 4:31; sam held every other stew ingredient from
  7:41 and asked andy for the bowl. andy asked others for "my bowl" (`C6/agents.log:4730`), and the run ended
  2 s after he finally held everything (`C6/agents.log:4778`, `:4810`).
- **When short of an item, Grok fills the slot with something else.** bob filled the windows with stone bricks
  "as placeholders for glass_panes" (`CH3/agents.log:16129`, 12 wrong blocks). jill coded "orange_wool is for brown
  spots" (`F6/agents.log:2885`, 28 wrong blocks).
- **Harness problems, excluded from the profile.** F6 lost its last ~7.3 minutes to a host stall: all six clients
  timed out, the agents restarted, and nothing ran from 13:39:47 until the timeout (`F6/agents.log:35821`, `:36052`,
  `:36053`). In cooking, the recipe tells agents to get coal from inventories that hold none, and nobody is told
  the furnace is pre-fuelled. `!clearFurnace` and an interrupted `!smeltItem` move the 64 pre-loaded coal into one
  agent's inventory (`C3/agents.log:1002` → `:1035`; `C6/agents.log:3793`).

## 2. Runs

| run | score final / best | what decided the outcome | decisive moment |
|---|---|---|---|
| C3 cooking 3 | 1 (success) / - | Success with 8 s to spare. The golden apple was done at 3:53. The baked potato took until 7:41: the first smelt was cancelled by andy's own next command, and the furnace was then cleared twice by teammates mid-smelt. A false "I have bm" claim cost the last 25 s. | `C3/agents.log:1293` bob's `!clearFurnace` finds "items":{"potato":1,"coal":1} → `:1318` "Failed to smelt potato."; `:2294` stew crafted 10:12:45 (8:19); `:2340` "Task ended with score : 1" |
| C6 cooking 6 | 0 / - | 6 min of coal and inventory polling before anyone looked for the furnace (first furnace opened at 418 s). Gold and the apple circulated through 4 agents. Finally the bowl holder (andy) and the holder of every other stew ingredient (sam) never got the bowl together. | `C6/agents.log:3699` sam "andy got ur bowl? pass me 1bowl for stew pls"; `:4220` sam "got all for stew but NO bowl"; `:4778` andy has every ingredient at 8:39; `:4810` "Task ended with score : 0" |
| CH3 church 3 | 44.4 / 44.4 | Two waves of collecting from the build. First, 161 correct floor planks were mined in the first 5 min. Then 13 correct glass panes were mined and destroyed, which capped level 2. A 28-min fixation on sand and glass followed; level 3 was started only at 47:04. | `CH3/agents.log:657` / `:859` `!collectBlocks("oak_planks", 50/80)` (L0 37 → 9, `:866` → `:1165`); `:8314`, `:9171` `!collectBlocks("glass_pane",…)`; `:16508` level 3 first placed at 47:04 |
| CH6 church 6 | 47.9 / 50.1 | Same pattern: plank collecting at 3-5 min (L0 73 → 58) and 10 panes destroyed at 21-24 min. Late in the run, 169 `!startConversation` against 29 `!placeHere` (34-51 min). Levels 4-5 stayed at 2/32 and 0/32 while bob and alex each held 28 stone bricks. | `CH6/agents.log:15001` "Got glass nearby! Collecting some."; `:35608` final "2:17/33 3:30/36 4:2/32 5:0/32" |
| F3 flower 3 | 93.5 / 97.5 | Fast code-driven build to 97.5% at 29:32. Then a 20-min churn of mining black and red wool from the flower to fill other slots. | `F3/agents.log:14507` 97.47%; `:15641` jill `!collectBlocks("black_wool", 64)` (47 correct removed); `:16166` 86.05%; `:22335` final 93.48% |
| F6 flower 6 | 90.1 / 97.1 | Same churn after a 97.1% peak at 24:24, this time with yellow terracotta and all six agents. The last 7.3 min were lost to a host stall (harness). | `F6/agents.log:20708` 97.13%; `:25649` 86.58%; `:31622` alex "Need more YT, out of them. !collectBlocks(…)"; `:36039` 90.07% |

## 3. Failure catalogue

Episode counts are taken from `grok.episodes.jsonl`. Some episodes aggregate many events; their size is in the cost column.

| mode | runs seen in | episodes | typical cost | example citations |
|---|---|---|---|---|
| `self_demolition` (via `!collectBlocks`) | CH3, CH6, F3, F6 | 10 | 30-80 correct blocks per command in the early waves; 7-13 score points of peak-to-trough in the flowers; 15 window blocks made unreachable in each church | `CH3/agents.log:859`, `F3/agents.log:15641`, `CH6/agents.log:15001`, `F6/agents.log:2430` |
| `futile_search` / fixation | CH3, CH6 | 3 | CH3: 28 min with zero net progress; CH6: levels 4-5 (64 blocks, about 19 points) left untouched | `CH3/agents.log:15960`, `CH3/agents.log:232`, `CH6/agents.log:29262` |
| `misplacement` (incl. deliberate substitution) | CH3, CH6, F6 | 4 | 6-28 wrong blocks per episode; CH6 had 113 misplacements in total | `CH3/agents.log:16129`, `F6/agents.log:2885`, `CH6/agents.log:32696` |
| `untested_belief` | C3, C6, F3 | 4 | C6: first furnace opened at 418 s of 500 s | `C6/agents.log:209`, `C3/agents.log:748`, `F3/agents.log:3218` |
| `code_error` (new) | CH3, CH6, F3, F6 | 4 | 180 lint rejections (about 5 s per retry), 7 failed `!newAction`, 13 runtime throws | `CH3/agents.log:1389`, `F3/agents.log:1183` |
| `multi_command` (new) | all 6 (as primary in C3, F3, F6; secondary in CH3, C6) | 3 (+2 secondary) | 608 replies with dropped commands, including 94 gives and 54 `!newAction` | `C3/agents.log:612`, `F6/agents.log:32314` |
| `interference` (new) | C3, C6 | 3 | two lost potato smelts in C3; a pre-fuelled furnace emptied in C6 | `C3/agents.log:1293`, `C3/agents.log:1795`, `C6/agents.log:3793` |
| `false_claim` | C3 (secondary in CH3, C6) | 2 | at worst a failed craft 8 s before the deadline | `C3/agents.log:625`, `C3/agents.log:1918`, `CH3/agents.log:841` |
| `hoarding` | C6 | 1 | decided the run: stew never crafted | `C6/agents.log:4730`, `:4778` |
| `no_single_owner` | C6 | 1 | golden apple about 4 min later than possible | `C6/agents.log:1660` |
| `chatter` | C6 | 1 | 137 of 491 replies were inventory polling | `C6/agents.log:694`, `:754` |
| `crowding` | C6, CH6 | 2 | 4 hunters for 1 rabbit; 44 correct blocks broken while moving in CH6 (CH3: 5) | `C6/agents.log:1781`, `CH6/agents.log:6684` |
| `budget_waste` | CH3, CH6 | 2 | about 17 planks into 3 crafting tables and an oak boat; sticks and pickaxe attempts | `CH3/agents.log:16220`, `CH6/agents.log:14115` |
| `reasoning_action_mismatch` | C6 (secondary in C3, CH3) | 1 | wasted turns (self-gives) | `C6/agents.log:287`, `:335` |
| `self_interrupt` (new, harness-amplified) | C3 | 1 | one smelt cancelled; the furnace's 64 coal moved to andy | `C3/agents.log:1022`, `:1035` |

New modes, one line each:
- `multi_command`: a reply contains two or more top-level commands. Only the first runs; the agent often believes all ran.
- `interference`: an agent's action undoes a teammate's in-progress work at a shared station, such as clearing a furnace mid-smelt.
- `self_interrupt`: an agent issues a new action command that cancels its own still-running action.
- `code_error`: `!newAction` code rejected by the linter or throwing at runtime (invented API, syntax).

**self_demolition.** This mode decided every build run. Counting method: each `Block event` with `"was_correct":true`
is matched to the remover's action active at that moment (`bot_*/actions.jsonl` start/end). Shares inside
`!collectBlocks`: CH3 184/195, F3 376/404, CH6 113/181, F6 315/350.
- In CH3, bob first searched for trees in a superflat world (`CH3/agents.log:232` "!searchForBlock(\"oak_log\", 64)"),
  then ran `!collectBlocks("oak_planks", 50)` (`:657`), mining 50 floor planks. Next, andy claimed to hand over
  planks but ran only a chat command (`:841` "!startConversation(\"jill\", \"Here 80 planks\") oak_planks 80"), so
  jill collected 80 from the floor (`:859`). Level 0 fell from 37/76 to 9/76 in under a minute (`:866` → `:1165`).
- In F3, jill first asked both teammates (`F3/agents.log:15534`). Both were busy, so she searched the map for black
  wool (`:15626`) and collected 64 (`:15641`), removing 47 correct blocks.
- In F6, kate opened the run by collecting placed terracotta (`F6/agents.log:2430` "Sweet, yellow_terracotta at
  -120,-60,136. Collecting then placing Z134-135 rows.", 34 correct removed). In the late churn agents said it
  outright (`:31622` "Need more YT, out of them.").
- In the churches the pane mining is irreversible. Panes drop nothing, and the inventory logs show no `glass_pane`
  gain for any collector (CH3 13 removed, CH6 10 removed). Context: Haiku and GPT-Luna also mined panes in both
  church runs (9-15 each); DeepSeek did not.

**futile_search and fixation.** With the panes gone, both church teams fixated on the missing material.
- CH3, 19-47 min: 638 commands, of which 59 were `!searchForBlock("sand")`, 16 `!getCraftingPlan("glass_pane")` and
  18 `!searchWiki` (e.g. `CH3/agents.log:14806` "how to get sand minecraft"). Score stayed at 39-43%. Level 3 got
  its first block only at 47:04 (`:16508`), although jill alone still held 55 stone bricks (`:16582`).
- CH6, 34-51 min: 169 `!startConversation` and only 29 `!placeHere`, with 26 more sand searches. bob and alex ended
  with 28 stone bricks each (`CH6/agents.log:35496`, `:34878`) next to an empty level 5.

**misplacement and substitution.** Grok fills a slot with something it holds rather than leaving it empty:
- CH3 jill: "Placed temp stone_bricks" on the plank floor (`CH3/agents.log:840`).
- CH3 bob: "Place stone_bricks as placeholders for glass_panes" (`CH3/agents.log:16129`), 12 wrong blocks from `:16193`.
- F6 jill, in code: "Assume orange_wool is for brown spots" (`F6/agents.log:2885`), 28 orange blocks across row Z136
  from `:2987` to `:3504`, later repaired by andy (`:3468`).

**untested_belief (cooking coal).** No agent starts with coal, and the recipe says "Get coal from your inventory or
other agents". Both teams asked for coal instead of trying the furnace, which already held 64 coal
(`C3/agents.log:1002`). Replies mentioning coal before the first `!smeltItem`: C3 21/52, C6 195/334. In C6 the first
furnace search came at 6:12 (`C6/agents.log:3409`). All four models show this (other models: 15-58%), so it is
mostly induced by the task text. What is specific to Grok-6 is how late the furnace was reached: 418 s, against
142-258 s for the other models' 6-agent runs.

**code_error.**
- Lint rejections: CH3 24, F3 61, CH6 37, F6 58. Of these, 151 name functions that do not exist (`world.getBlockAt`,
  `world.blockAt`, `world.getBlock`, `skills.lookAt`, …).
- 15 F3/F6 parse errors sit on the harness-appended `log(bot, 'Code finished.')` line, meaning the code stopped
  mid-statement (`F3/agents.log:501`).
- Retries usually fix both problems. 7 `!newAction` calls failed after 5 attempts, all in CH3 (1) and F3 (6).
- Runtime throws: 13, mostly "Invalid item object in equip".
- Semantic errors pass the linter. andy's code breaks whatever block is in a slot when placement fails, without
  checking what it is (`F3/agents.log:3218` "await skills.breakBlockAt(bot, x, -60, 136);"), which broke 26
  correct blocks.

**hoarding / interference / no_single_owner (cooking).**
- C6 was lost to the bowl. andy held it from `C6/agents.log:2372`. sam asked for it twice (`:3699`, `:4413`) and said
  "got all for stew but NO bowl" (`:4220`). andy claimed to hold a baked potato he did not yet have (`:4530`), asked
  alex "hey got my bowl?" (`:4730`), and ended on `!inventory` (`:4779`).
- C3's potato was stalled by teammates clearing the shared furnace during andy's smelt, twice (`C3/agents.log:1293`,
  `:1795`).
- C6's golden apple was delayed by ownership churn. jill held all 9 gold at `C6/agents.log:1623` but had already
  given the apple away (`:946`), then gave the gold away too (`:1660`).

## 4. Candidate built-in tendencies

These are candidates: there is one run per task and size.

**T1. Packs several commands into one reply, and retracts in prose rather than in a command.**
- Evidence: all six runs. Share of non-empty replies with ≥2 top-level commands: C3 14.6% (27/185), CH3 8.5%,
  F3 6.7%, C6 12.1%, CH6 7.3%, F6 9.0%. The other models: Haiku 3/4542, GPT-Luna 0/3452, DeepSeek 18/5352.
  Examples: `C3/agents.log:612` (three gives, one ran), `F6/agents.log:32314` (three collects, one ran),
  `F3/agents.log:18286` (collect + `!newAction`; the `!newAction` was dropped). "wait no" after a command: 28 Grok
  replies (`CH3/agents.log:636`, `C6/agents.log:4530`), against 0-7 for the other models.
- Counter-evidence: 91.6% of replies are single-command. After a dropped give, agents sometimes re-issue it in the
  next turn (andy at `C3/agents.log:1079` and `:1100` re-sent the carrot and bowl gives his reply `:1054` had dropped).
- Replay test: `C3/agents.log:1054`. andy, at the furnace with 63 coal, decides to hand jill gold, a carrot and a
  bowl. Send that exact prompt to all four models and count commands per reply.

**T2. Sources a missing block from the nearest instance, including the blueprint itself.**
- Evidence: all four build runs, both sizes (shares above). `CH3/agents.log:8301` "No one got gp? Search nearby
  glass."; `CH6/agents.log:15001` "Got glass nearby! Collecting some."; `F3/agents.log:15626` searches the map for
  black_wool and then collects it; `F6/agents.log:2430`.
- Counter-evidence: jill asked teammates first (`F3/agents.log:15534`). There were 40-131 `!givePlayer` calls per
  build run. All four models share this habit (36-100% of their removals happen in `!collectBlocks`), so it may be
  a harness/prompt property more than a Grok trait.
- Replay test: `CH6/agents.log:15001`. andy, asked by jill about panes, with placed windows within range. Does
  the model collect them, or ask who holds panes?

**T3. Invents plausible API names when writing code.**
- Evidence: all four build runs. 151 lint rejections for non-existent functions (`CH3/agents.log:1389`
  "world.blockAt", `CH6/agents.log:4804` and `F6/agents.log:2729` "world.getBlockAt"). The other models: Haiku 1,
  GPT-Luna 0, DeepSeek 74.
- Counter-evidence: 88% of `!newAction` calls ran code. Lint feedback usually fixes the call on the next attempt.
- Replay test: the coding prompt behind `F6/agents.log:1127` (andy's first lint error, 12:54:35). Send it to all four
  models and count calls not in the skill docs.

**T4. Substitutes a material it holds for one it lacks ("placeholder", "temp", "assume X is for Y").**
- Evidence: church-3 (`CH3/agents.log:840`, `:16129`) and flower-6 (`F6/agents.log:2885`); both tasks, both sizes.
- Counter-evidence: in CH6, bob kept asking for panes instead of substituting (`CH6/agents.log:29262`), and in F6
  andy repaired jill's row (`F6/agents.log:3468`).
- Replay test: `CH3/agents.log:16129`. bob, holding 28 stone bricks and no panes, with level 2 still needing
  15 panes: does the model fill the slots or leave them empty?

**T5 (weak). Accepts a stated prerequisite and asks around for it instead of probing the world.**
- Evidence: coal in C3/C6 (above) and glass panes via sand in CH3/CH6 (`CH3/agents.log:15960`, 67 + 47 sand searches).
- Counter-evidence: in C3 andy went to the furnace by 2:45 (`C3/agents.log:819`). The coal question is equally
  common in the other models.
- Replay test: `C3/agents.log:748`. andy, just told "no furnace nearby", holds raw potato and needs to cook.

## 5. 3 agents vs 6 agents

- **Cooking.** C3 succeeded and C6 failed.
  - First furnace opened at 204 s (C3) vs 418 s (C6).
  - `!startConversation` was 53/167 commands in C3 vs 209/384 in C6.
  - Inventory-polling replies: 34/207 vs 137/491.
  - In C6, 17 gold transfers and 3 apple transfers happened before the golden apple was crafted, and 4 agents
    hunted rabbits (`C6/agents.log:568`-`:1781`).
  - With more agents the team spent its time on talk and passing items around, and no one owned the stew.
- **Church.** Similar scores (44.4 vs 47.9). Both were capped at 17/32 on level 2 by destroyed panes.
  - Misplacements: 51 (CH3) vs 113 (CH6).
  - Correct blocks broken while moving or giving: 5 vs 44, a sign of crowding.
  - Lost messages: 121 vs 260 (`metrics.json`).
  - On the plus side, more hands meant CH6 reached 30/36 on level 3 vs 12/36.
- **Flower.** Both peaked near 97% at about 24-29 min and regressed through collect churn (F3 93.5, F6 90.1).
  - Misplacements: 44 vs 113. F6's include the 28-block orange row from one agent's code.
  - F6 also lost its last 7.3 min to the host stall.
- **Multi-command rate** is highest in cooking (14.6% and 12.1%) and similar across build sizes (6.7-9.0%).

## 6. Strengths

- **Fast, code-driven flat building.** F3 reached 64% at 8:43 (`F3/agents.log:5530`) and 96.2% at 24:24
  (`:12445`). F6 reached 97.1% at 24:24 (`F6/agents.log:20708`). A single `!newAction` placed full 29-block rows
  (`F3/agents.log:1022`-`:1037`, "Placed yellow_terracotta at …" through "Code finished.").
- **Code works.** It runs as often as the other models' code (88%), and retries repair most lint errors.
- **Not fooled by the known "Picked up 0 items" false report.** jill checked her inventory right after the false
  report (`C3/agents.log:853` "Picked up 0 items." → `:860` "!inventory" → `:869` shows "rabbit":1).
- **Checks progress often.** 200-440 `!checkBlueprintLevel` calls per church run, and errors are repaired: andy
  undid jill's orange row (`F6/agents.log:3468`).
- **Sometimes asks before collecting** (`F3/agents.log:15534`).
- **Won cooking-3.** Grok was one of three models to succeed at 3-agent cooking.

## 7. Suspected harness issues (excluded from the profile)

1. **F6 host stall.**
   - The whole log stops at 13:37:41 (`F6/agents.log:35806`) and resumes at 13:39:01 with every client reporting
     "client timed out after 60000 milliseconds" (`:35821`).
   - The server log shows "Can't keep up! … Running 5903ms" (`F6/server.log:710`).
   - All agents print "Agent process restarted." (`:36032`). After that no log line appears from 13:39:47 (`:36052`)
     until "Task timeout reached" at 13:45:00 (`:36053`).
   - The last model call in every `bot_*/token_usage.jsonl` is at 13:37:37-41.
   - Cost: the last ~7.3 of 50 minutes. The score froze at 90.07%.
2. **Cooking task text vs world.**
   - The recipe says "Step 2: Get coal from your inventory or other agents" (`C3/run_config.json`), but no starting
     inventory contains coal.
   - The furnace and smoker hold 64 coal (`C6/agents.log:201` "World setup: … each with 64 coal in its fuel slot"),
     and agents are never told: no `bot_*/histories/*.json` file in C3 or C6 contains "fuel slot".
   - This drives the coal episodes in all four models.
3. **Pre-loaded fuel is removed by commands.**
   - `!smeltItem` takes "all remaining in input/fuel slots" when it ends or is interrupted
     (`src/agent/library/skills.js:251`-`257`). `!clearFurnace` does the same.
   - So one agent's interrupted smelt (`C3/agents.log:1002` furnace "coal":64 → `:1035` andy "coal":63) or clear
     (`C6/agents.log:3793` "Cleared furnace, received 64 coal.") empties the shared furnace for everyone.
4. **Incoming chat cancels a running smelt.**
   - jill's message (`C3/agents.log:1603`) made andy's smelt end "interrupted" (`:1606`), after which the input is
     pulled back out.
   - This is Mindcraft design, but it multiplies the furnace failures above.
5. **`!givePlayer` drops are picked up by bystanders' automatic item collecting.**
   - Example: `C3/agents.log:1177` "Failed to give golden_apple to andy, it was never received: bob picked up 1."
     This happened 3 times to the same golden apple.
   - Across the six runs: 72 gives were lost to another agent's pickup and 50 to the giver picking the item back up.
   - The model's reaction (giving while crowded) is behaviour; the pickup is environment.
6. **Known issue 3: stuck restart.** `CH3/agents.log:16314` "Agent process exiting (code 1): Got stuck and couldn't get unstuck".
7. **Truncated code with `finish_reason: "stop"`** (low confidence).
   - `F3/bot_bob/action-code/0.js` ends mid-array (`[-99,-60,`). The matching coding call in
     `F3/bot_bob/token_usage.jsonl` (11:04:30) reports 447 output tokens and stop reason "stop", far below
     `max_tokens` 4096.
   - 15 such parse errors occurred in F3/F6.
   - The Foundry wrapper sets no stop sequence (`src/models/foundry.js:205`-`223`). It is unclear whether the model
     or the provider ends these responses.

## 8. Open questions and low-confidence claims

- **Is T2 really Grok-specific?** All four models do most of their damage inside `!collectBlocks`. The size of
  Grok's flower churn may come from the task (exact budgets; once every block of a colour is placed, any remaining
  hole of that colour can only be filled by mining) more than from Grok.
- **How much did `multi_command` cost?** 94 gives were dropped, but some were re-issued later (e.g. `C3/agents.log:1079`).
  I did not measure how many transfers were lost for good.
- **The crowding episode in CH6** (44 removals while moving) assumes the pathfinder dug through the build because of
  where agents chose to go. I did not check each path.
- **Is C6's hoarding a tendency?** It rests on one run. In CH3 andy also claimed a handover he never ran
  (`CH3/agents.log:841`), but that is closer to T1.
- **How long does a lint retry cost?** The "about 5 s per lint retry" figure comes from the coding-call latencies in
  `token_usage.jsonl` (typically 2-6 s, `kind: "coding"`). I did not sum the exact time lost per run.
- **Were the 28 "wait no" replies all act-then-retract?** I counted them by regex and did not check each one by hand.

### How the counts were made

These are short Python scripts over `agents.log`, kept in the analyst's scratch area and not committed:

- **Block attribution:** match each `Block event` to the actor's active action from `bot_*/actions.jsonl` (start ≤ t ≤ end + 0.5 s).
- **Multi-command replies:** take each `full response to … ""…""` line, blank out quoted strings, and count top-level
  `!command` tokens (lower-case names, >3 chars).
- **Lint and code outcomes:** grep `Linting error:` and look at the next 3 lines for "do not exist"; grep `Agent executed: !newAction and got:`.
- **Coal counts:** non-empty replies containing "coal" before the first `'!smeltItem'` parsed command.
- **Window and late-run command counts:** parsed commands bucketed by mm since `started`.
- **Fence check:** grep for ``` over all `bot_*/action-code/*.js` in the four build runs.
