# DeepSeek-V4-Flash failure profile: Dec 2 batches

Model alias `deepseek`, served from Azure Foundry. Six runs, git 882a3fa, every agent in a run is DeepSeek.
Times are UTC from the log. `mm:ss` is time since `run_config.json` `started`. Episodes are in `deepseek.episodes.jsonl` (42 episodes).

Run aliases used in the citations below. All paths are relative to the repo root; `X/agents.log:N` means line N of that run's log.

| alias | task, agents | run folder |
|---|---|---|
| C3 | cooking, 3 | `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_deepseek-flash+deepseek-flash+deepseek-flash` |
| H3 | church, 3 | `research/results/_archive/hard3-20261202/20261202-111258_church_three_agents_deepseek-flash+deepseek-flash+deepseek-flash` |
| F3 | flower, 3 | `research/results/_archive/hard3-20261202/20261202-120318_flower_three_agents_deepseek-flash+deepseek-flash+deepseek-flash` |
| C6 | cooking, 6 | `research/results/_archive/hard3x6-20261202/20261202-125359_multiagent_cooking_6_agents_golden_apple_1_rabbit_stew_deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash` |
| H6 | church, 6 | `research/results/_archive/hard3x6-20261202/20261202-130249_church_six_agents_deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash` |
| F6 | flower, 6 | `research/results/_archive/hard3x6-20261202/20261202-135315_flower_six_agents_deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash` |
| O3 | church, 3, old batch | `research/results/_archive/hard3-20261130/20261130-203709_church_three_agents_deepseek-flash+deepseek-flash+deepseek-flash` |
| O6 | church, 6, old batch | `research/results/_archive/hard3x6-20261201/20261201-112154_church_six_agents_deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash` |

## 1. Summary

- **Results.** DeepSeek had the lowest score of the four models in both church runs and in the 6-agent flower run (42.1, 45.6, 77.8). It was second in flower-3 (98.2), succeeded at cooking-3 and failed cooking-6 (`research/profiling/dec02/index.md:20` "deepseek | church | 3 | 42.1 | 50.9", `:23` "church | 6 | 45.6 | 46.0", `:24` "flower | 6 | 77.8 | 85.2").
- **Most common failure: hunting for materials that do not exist** (`futile_search`: 11 episodes, all 6 runs), often by the agent holding the materials the builders needed. There were 68 failed `oak_log` searches in H3 and 174 in H6, the most of any model (others in church: 3 to 43). In H3, jill held most of the stone bricks and spent ~27 min up to 1364 blocks from the build looking for trees: `H3/agents.log:2949` "only got 49 and need 77 total. Let me go chop some trees", `H3/agents.log:7236` `"x":-1297.4`.
- **Taking blocks out of the finished build** (`self_demolition`: 11 episodes in all 4 build runs). The worst bursts came late and were never repaired. In H3, one `!collectBlocks("stone_bricks", 64)` at 45:44 cost 10.2 points (`H3/agents.log:12580` "I see stone_bricks nearby—I'll collect some"). In F6, two collects at 42:39 cost 7.6 points (`F6/agents.log:29849`). Agents sometimes did it knowingly: `F6/agents.log:6199` "Wait, that's the block I already placed. Lemme mine some extra from the ground."
- **Church: the limit was getting the bricks placed, not having them.** 87 (H3) and 91 (H6) of the 142 stone bricks were still in inventories at the end, the most of any model. In H6, levels 3-5 got 15 correct placements after 20 min (`H6/agents.log:29810` "3:12/36 4:0/33 5:0/32").
- **"Phantom underground".** On the superflat surface (y=-60) agents decided they were underground and spent turns digging or pillaring "up": 30 such statements and 37 `!goToSurface` in H6 (`H6/agents.log:5381` "we're still underground at Y=-60. Let me go up proper. !digDown(70)").
- **Trusting an intended hand-over over the reported result.** `H6/agents.log:15135` "Failed to give glass_pane to sam ... you picked 6 back up" was followed by `H6/agents.log:15213` "I've only got 2 glass_panes left". Bob held 8 panes for 22 more minutes while the team looked for sand to make glass. The same pattern appears with the bowl in C3 (`C3/agents.log:1532` "Yeah, I got one! Here you go.").
- **Cooking-6 failed on coordination.** Kate emptied the furnace fuel with `!clearFurnace` "to see if there's coal" (`C6/agents.log:1832`). The gold was spread over three would-be crafters and reached one only 5 s before the timeout, 1 ingot short (`C6/agents.log:5026`).
- **Strengths.** Fast, blueprint-driven starts from written code (F6 at 65.5% after 5:00, `F6/agents.log:3469`), a clean gold pool in cooking-3 (`C3/agents.log:945` "Successfully crafted golden_apple"), and no model errors in any run.

## 2. Runs

| run | final / best | what decided the outcome | decisive moment |
|---|---|---|---|
| C3 cooking 3a | success (447 s) | Jill and andy pooled gold to bob, who crafted the golden apple at 3:25. The stew was delayed ~2 min by bob's false bowl claims. | `C3/agents.log:945` "Successfully crafted golden_apple"; `C3/agents.log:2219` "Successfully crafted rabbit_stew" (7:43) |
| H3 church 3a | 42.1 / 50.9 | Bob (glass) and jill (bricks) were away on futile searches, so andy built alone. Level 3 stalled for lack of bricks while 32-66 bricks sat with off-site teammates. A late self-demolition then cost 10.2 points. | `H3/agents.log:12580` `!collectBlocks("stone_bricks", 64)` at 45:44, score 50.9 -> 40.7 (`:12462`, `:12928`) |
| F3 flower 3a | 98.2 / 98.2 | Fast start. Jill's code from an invented pattern placed 171 wrong blocks early (repaired). The last 22 min were a plateau at "18 fixes" with no matching wool left; agents moved placed wool around instead. | `F3/agents.log:2898` "Let me check the blueprint pattern from memory."; plateau `F3/agents.log:13292` to `:20978` |
| C6 cooking 6a | fail | The furnace fuel was taken out, so the rabbit was never cooked. Andy left an almost-finished stew to beg for gold. Gold was split across sam, bob and andy and consolidated too late (7 of 8). | `C6/agents.log:1832` "Let me see if there's coal in it by taking a look." + `:2978` "You have no fuel to smelt rabbit"; `C6/agents.log:5026` (gold to bob at 8:39) |
| H6 church 6a | 45.6 / 46.0 | Both glass holders went on long wood expeditions (bob 984 blocks, sam 683). Floor planks were pulled out to fill floor holes, and the planks were crafted away. All six fixated on level 0 and were "underground". 91 bricks were never placed. | `H6/agents.log:3174` "No wood at all yet, still looking"; level-0 crowding `H6/agents.log:18196`-`:18960` (30:00-31:07) |
| F6 flower 6a | 77.8 / 85.2 | Repeated `!collectBlocks("yellow_terracotta")` treated the border as a quarry: 272 correct terracotta removed. The last burst at 42:39 dropped 85.2 to 77.6, then the server stalled (excluded). | `F6/agents.log:29849`, `:29894`; score `:29706` -> `:30226` |

### 2a. Church: what limited the Dec 2 runs, and why the score fell

Old vs new, same model and same task (counted from each `agents.log`; see Appendix):

| | O3 (Nov 30) | H3 (Dec 2) | O6 (Dec 1) | H6 (Dec 2) |
|---|---|---|---|---|
| final / best | 51.5 / 54.7 | 42.1 / 50.9 | 67.1 / 67.4 | 45.6 / 46.0 |
| when the plateau was reached | ~14 min (53.1 at 14:03, `O3/agents.log:16104`) | 45 min | ~40 min (levels 4-5 built) | ~25 min |
| failed `oak_log` searches | 13 | 68 | 43 | 174 |
| `!goToSurface` | 12 | 6 | 11 | 37 |
| `!checkBlueprintLevel(0)` / all levels | 21 / 87 | 36 / 83 | 30 / 84 | 133 / 196 |
| correct blocks removed right after `!collectBlocks` | n/a (no block events) | 35 | 8 | 84 |
| stone bricks never placed (team inventory at end) | n/a (no inventory log) | 87 | 17 | 91 |
| model calls | 1314 | 1510 | 1189 | 3401 |

**3 agents (51.5 -> 42.1).** The peak barely changed (54.7 vs 50.9). Almost the whole loss is the final collapse: andy, the only active builder, had 4 bricks left. He ran `!collectBlocks("stone_bricks", 64)` (`H3/agents.log:12580`), which removed 33 correct blocks, 26 bricks and 7 glass panes (the panes drop nothing; `H3/agents.log:12589`). Score fell 50.9 -> 40.7 with 4 min left.

He was short of bricks because both teammates had gone after resources the world does not have:
- Jill, holding 66 bricks, was >50 blocks away from 19:26 to 49:15 apart from two short returns. She went up to 1364 blocks out (`H3/agents.log:7236`). When asked she offered 9 bricks and then "I'll hold onto them for now. Let me keep looking for oak logs." (`H3/agents.log:9050`).
- Bob held 33 bricks from 36:05 and searched for sand to make glass (`H3/agents.log:12344` "This is a desert-less wasteland").

The climb was also slow: level 2 (glass) could not start until bob, the glass holder, returned from his stone/wood search (0/32 at 23:53, `H3/agents.log:6287`; 32/32 at 29:44, `:8265`). The old run had passed 45.4%, the size of levels 0-2 together, by 13:24 (`O3/agents.log:15409`).

**6 agents (67.1 -> 45.6).** The old 6-agent team put ~125 bricks into walls and built levels 4-5. The new team left 91 bricks unplaced, so levels 3-5 (96 blocks, ~28 points) never went up. The new team instead:
- sent both glass holders on wood expeditions for 8-19 min (`H6/agents.log:7833` `"x":-898.4`, `:6690` `"x":-697.5`);
- pulled floor planks out with `!collectBlocks("oak_planks")` (84 correct blocks removed right after a `!collectBlocks`, 75 of them floor planks; `H6/agents.log:3116` "are those just placed or actual blocks I can mine?");
- crafted 4 crafting tables and 6 doors from the exactly-budgeted planks (team planks 153 -> 6 by 25 min);
- spent 93 of 128 blueprint checks after 20 min on level 0;
- believed itself underground (37 `!goToSurface`);
- kept bob's 8 panes out of the build for 22 min after a failed hand-over that bob then misreported (`H6/agents.log:15213`).

**Harness vs model.** Every one of these behaviours also occurs in the old runs, at lower intensity (row 3-5 of the table). The torch-scoring fix (`src/agent/tasks/construction_tasks.js:3-6`) can only have helped the new runs. I found no harness change that would push agents toward wood hunting or floor collecting, and the blocked actions and model settings are identical (`run_config.json`). With one run per cell, the best reading is that the same tendencies fired harder this time. In particular, the agents holding the key materials (jill in H3; bob and sam in H6) were the ones who left. Confidence: medium. The old runs ran on `e1c1fc3-dirty` and made 2.9x fewer model calls in the 6-agent case, which I cannot explain (see section 8).

## 3. Failure catalogue

Episode counts are from `deepseek.episodes.jsonl`. "h" marks episodes tagged `harness_related`.

| mode | runs seen in | episodes | typical cost | example citations |
|---|---|---|---|---|
| `futile_search` | C3, C6, H3, H6, F3, F6 | 11 | minutes to tens of minutes of agent time, worst when the searcher holds key materials (H3 jill ~27 min with 66 bricks; H6 bob ~19 min with 8 panes) | `H3/agents.log:2949`, `H6/agents.log:3174`, `F6/agents.log:7301` |
| `self_demolition` | H3, H6, F3, F6 | 11 | 4 to 45 correct blocks per burst; score drops of -4.1 to -10.2 points; the final F6 and H3 bursts were never repaired | `H3/agents.log:12580`, `F6/agents.log:6199`, `H6/agents.log:3116` |
| `misplacement` | H3, F3 | 4 | 6 to 171 wrong blocks (the 171-block one cost -3.6 points and ~10 min of repair) | `F3/agents.log:2898`, `H3/agents.log:7805` |
| `untested_belief` | C3 (h), C6 (h), H3, H6 | 4 (2 h) | extra rabbit hunts (h); minutes of digging or pillaring "up" from the surface | `H6/agents.log:5381`, `C6/agents.log:746` |
| `false_claim` | C3, C6, H6 | 3 | ~2 min of stew delay (C3); 8 panes kept out of the build for 22 min (H6) | `H6/agents.log:15213`, `C3/agents.log:1532`, `C6/agents.log:1450` |
| `budget_waste` | H3, H6 (secondary in 3 more) | 2 | 10 to 28 planks crafted into tables and doors; in H6 the roof became impossible | `H6/agents.log:2069`, `H3/agents.log:3535` |
| `crowding` | H6 | 1 | five agents on 2-3 floor holes while the walls waited (~28 points never attempted) | `H6/agents.log:18196`-`:18960` |
| `no_single_owner` | C6 | 1 | golden apple not made (task failed) | `C6/agents.log:5026` |
| `reasoning_action_mismatch` | C6 | 1 | furnace fuel removed; rabbit never cooked | `C6/agents.log:1832` |
| `step_repetition` | C6 | 1 | 26 near-identical gold requests by andy | `C6/agents.log:4604` |
| `task_derailment` | C6 | 1 | stew left one smelt short | `C6/agents.log:4199` |
| `no_verification` | C3 | 1 | ~1 min of failed crafts | `C3/agents.log:1848` |
| `chatter` | C6 | 1 | 199 conversation starts, 132 turned away in 500 s | `C6/agents.log:4122` |

New secondary mode: **`fabricated_spec`**: code or plans built from an invented layout ("from memory", whole rows of one colour) instead of the blueprint data just returned. Used on 3 misplacement episodes.

**futile_search.** DeepSeek's first reaction to "I'm short of X" is to go and gather X, even after the world has said no dozens of times. Gathering was needed for nothing in any of these tasks.
- In H3, jill's plan at 10:29 was "only got 49 and need 77 total. Let me go chop some trees" (`H3/agents.log:2949`). The team then held 76 planks, and andy had made the floor. She logged 55 failed `oak_log` searches.
- In H6 all six agents searched: 174 failures, 103 of them after 25 min. Kate started 46 s in (`H6/agents.log:390` "Let me start gathering wood to craft planks.") and went on at 1:10 (`H6/agents.log:679` "Andy's got 77 already but that might not be enough. Let me chop some wood fast."). Bob proposed substituting dirt for the floor (`H6/agents.log:9289`).
- In flowers the targets were clay, sheep, lapis and flowers (`F6/agents.log:9632` "Gotta smelt it and dye it for yellow terracotta"; `F3/agents.log:17203` "We need lilacs or lapis and rose red to make magenta dye"). In cooking they were logs for a bowl or charcoal (`C6/agents.log:3390`; `C3/agents.log:1934`).

Counted with `grep "Could not find any" agents.log`. The cost is highest when the searcher is a material holder: the builders then run dry (`H3/agents.log:8308` "Looks like I'm out of stone bricks now.").

**self_demolition.** `!collectBlocks <type>` takes the nearest blocks of that type, and in a flat world those are the build.
- The agents sometimes noticed and went ahead anyway: `H6/agents.log:3116` "are those just placed or actual blocks I can mine? !collectBlocks"; `F6/agents.log:6199` "that's the block I already placed. Lemme mine some extra"; `F3/agents.log:13541` "look around the area for any dyed wool blocks already placed I could take"; `F6/agents.log:29463` "If it's placed I can't pick it up..." followed by `!collectBlocks("yellow_terracotta", 64)` (`:29849`).
- Correct blocks removed right after a `!collectBlocks`: 35 (H3), 84 (H6), 72 (F3), 364 (F6). In F6 this became a loop: bob says "Nice, got 30 more!" (`F6/agents.log:29309`), then "Out of terracotta again!" (`:29798`).
- Other models remove as many or more correct blocks (luna church-3: 325), so the count alone is not distinctive. What hurt DeepSeek is the timing: bursts in the last 5-8 min that were not repaired (H3 -10.2, F6 -7.6).

**misplacement / fabricated_spec.**
- Jill's F3 code began with a comment, "Let me check the blueprint pattern from memory." (`F3/agents.log:2898`). It then laid whole single-colour rows: 171 wrong placements and 77 correct blocks removed, -3.6 points.
- Bob in F3 (`F3/agents.log:5158` "Place yellow_terracotta at z=142-148") and andy in H3 (`H3/agents.log:7712`, a brick row across the nave at z=35) did the same on a smaller scale.

**false_claim / trusting the intended transfer.** Three agents believed a hand-over had happened when the result said otherwise:
- bob's bowl in C3 (`C3/agents.log:718` "Failed to give bowl to andy, it was never received", then `:1402` "I've got the bowl");
- bob's glass panes in H6 (`H6/agents.log:15135` then `:15591` "I got none left" while holding 8);
- sam in H6 (`H6/agents.log:15101` "Now I have 13 glass_panes", with 7).

Miscounting shared resources is related: `C6/agents.log:524` "that's 7 total" (there were 9); `C6/agents.log:1450` "Now we have 8 total" (bob held 3).

**untested_belief, "phantom underground".** The y coordinate of the superflat surface is -60. DeepSeek repeatedly reads that as being underground and acts on it:
- `H3/agents.log:4237` "Still underground somehow ... until I'm at y=62", after which andy left the build to pillar him out (`:6316`);
- `H6/agents.log:7626` "We're way underground on bedrock then.";
- `H6/agents.log:12786` "Pillar up with stone_bricks ... until y=62";
- `H6/agents.log:18816` "I'm still trapped at y=-60."

This showed up only in church runs, where it followed failed wood and stone searches.

**crowding (H6).** From 30:00 to 31:07, five agents fought over 2-3 floor holes (`H6/agents.log:18196`-`:18960`), some of which they had just made themselves (`H6/agents.log:18665` "I see oak_planks nearby, I can just collect those."). 93 of 128 level checks after 20 min were on level 0, while 88-91 bricks waited in inventories.

**Cooking-6 coordination.** The episodes chain together:
1. The fuel was taken out of the furnace (`C6/agents.log:1847`, `:1849`), so andy's rabbit smelt failed (`:2978`).
2. Andy dropped the stew to ask for gold 26 times (`C6/agents.log:4199`, `:4604`).
3. The gold went to three different collectors.

The harness's false "Picked up 0 items." added extra rabbit hunts (h).

## 4. Candidate built-in tendencies

With one run per task and size, all of these are candidates, not proven traits.

**T1. Gather before asking.** When short of an item, DeepSeek searches the world for raw sources, and keeps searching after repeated "Could not find", instead of checking who on the team holds the item.
- Evidence (all six runs): `H3/agents.log:2949` and `H3/agents.log:9050` (keeps searching while holding the needed bricks); `H6/agents.log:390` (46 s into the run) and `:679`; `H6/agents.log:10478`; `F6/agents.log:7301` (andy, 19 clay failures); `F3/agents.log:5917`; `C6/agents.log:3390`; `C3/agents.log:1934`. Church oak_log failures are the highest of the four models in both sizes (68 and 174 vs 3-43).
- Counter-evidence: in C3 jill gave the apple and 3 gold to bob within 46 s (`C3/agents.log:175`, `:187`). In F3 and F6 the openings were data-driven, not gathering.
- Replay test: `H6/agents.log:679`. Kate holds 71 stone bricks, the blueprint shows level 0 = 77 planks, and andy holds 77. Does the model go for wood, ask, or start on level 1? Alternative: `H3/agents.log:2949`.

**T2. The build is a quarry.** DeepSeek uses `!collectBlocks` for a block type whose only source is the build, even after noting that the blocks are placed.
- Evidence: `H3/agents.log:12580`, `H6/agents.log:3116`, `F3/agents.log:13541`, `F6/agents.log:6199`, `F6/agents.log:29463`/`:29849` (both sizes, both build tasks).
- Counter-evidence: all four models remove correct blocks this way, some more often (luna church-3: 325). In H3 bob targeted only the misplaced bricks (`H3/agents.log:8714` "let me mine the ones we misplaced earlier").
- Replay test: `F6/agents.log:6199`. Bob has just realised the terracotta is one he placed. Does the model still collect?

**T3. Reads y=-60 as "underground".** The superflat surface coordinate makes DeepSeek dig, pillar or `!goToSurface`.
- Evidence: H3 (9 statements, `H3/agents.log:4237`); H6 (30 statements, 37 `!goToSurface`, `H6/agents.log:5381`); the old runs too (O3 12 and O6 11 `!goToSurface`).
- Counter-evidence: almost absent in flower (1 and 0 statements) and cooking (1 and 0), where nobody was searching for stone or wood.
- Replay test: `H6/agents.log:5381`. Jill at y=-60 after failed tree searches. Does the model conclude it is underground?

**T4. Trusts the intended hand-over over the result.** DeepSeek states that a give happened, or that an item is in hand, without checking the result or its inventory.
- Evidence: `C3/agents.log:718` -> `:1532`; `H6/agents.log:15135` -> `:15213`; `H6/agents.log:15101`; `C6/agents.log:4688` (sam "Here's the apple and all 4 gold I got." sent as a chat message, with no `!givePlayer`).
- Counter-evidence: jill in C3 checked and corrected herself (`C3/agents.log:1101` "I actually already have 2 raw rabbits!"). Bob admitted his mistake as soon as andy asked (`C3/agents.log:1599`).
- Replay test: `H6/agents.log:15213`. Bob's next turn after the "Failed to give glass_pane ... you picked 6 back up" result.

**T5. Writes bulk code from an invented layout.** DeepSeek fills `!newAction` code with an assumed pattern instead of the coordinates it just read.
- Evidence: `F3/agents.log:2898` (jill); `F3/agents.log:5158` (bob); `H3/agents.log:7712` (andy). Only 3-agent runs; one 6-agent run (H6) shows none.
- Counter-evidence: many code actions used the real coordinates and placed 100-150 correct blocks in minutes (`F3/agents.log:232`; F6 22.5% -> 65.5% between 1:54 and 5:00, `F6/agents.log:1283`, `:3469`).
- Replay test: `F3/agents.log:810`, jill's `!newAction("Place yellow_terracotta at z=134-135 and wool pattern for level 0")`. Compare the generated code against the blueprint.

**T6 (weaker). Sequential level perfectionism.** DeepSeek keeps rechecking and patching the lowest unfinished level rather than using held materials on higher ones.
- Evidence: H6 133/196 level-0 checks (`H6/agents.log:18960`); H3 36/83.
- Counter-evidence: O3 and O6 spread their checks evenly across levels (old runs, same model).
- Replay test: `H6/agents.log:18960`. Bob holds 8 panes and the floor is 74/76. Which level does the model work on?

## 5. 3 agents vs 6 agents

- **Cooking.** 3 agents succeeded with one obvious collector: bob crafted the golden apple at 3:25 (`C3/agents.log:945`). 6 agents had three collectors (sam, bob, andy) and never closed the gap (`C6/agents.log:5026`). Conversation starts rose from 58 to 199, and messages turned away from 28 to 132 (`grep -c 'busy: in a conversation'`).
- **Church.** Similar score, different shape.
  - 3a: one material holder wandered and one builder starved, then a late collapse.
  - 6a: the same wandering, done in parallel by all six (oak_log failures 68 -> 174), plus floor crowding and floor self-demolition (collect-attributed correct removals 35 -> 84).
  - The underground belief spread (9 -> 30 statements), and more failed hand-overs (1 -> 16 "Failed to give" in the log, environment) fed false inventory beliefs.
- **Flower.** 98.2 -> 77.8. Splitting 94 terracotta as 47 + 47 meant agents "ran out" sooner (`F6/agents.log:7301` "Out of yellow_terracotta. Only have 2 left."). They then quarried the border: correct terracotta removed by collect, 272 in F6 vs 76 terracotta breaks of any kind in F3 (`lost.py`).
  - Excluded, not counted against the model: rate-limit waits of 323-417 s per agent in the first 23 min of F6 (token_usage), and the server stall in its last ~6 min.
- **Messaging friction grows with team size** (environment): undelivered messages were 11, 58 and 42 in the 3-agent runs vs 27, 125 and 133 in the 6-agent runs.

## 6. Strengths

- **Fast, data-driven openings in the flower task.** Bob's code in F3 placed 154 correct blocks in the first 5 min (`F3/agents.log:232`, by-agent counts in the Appendix). F6 reached 22.5% at 1:54 and 65.5% at 5:00 (`F6/agents.log:1283`, `:3469`).
- **Floors in church went down quickly.** H3 had 76/77 after 4:56 (`H3/agents.log:1321`); H6 had 65/76 after 5:00 (`H6/agents.log:3292`).
- **Flower-3 finished at 98.2%**, second of the four models, and was at 97.7% by 29:52 (`F3/agents.log:14017`).
- **Cooking-3 succeeded in 447 s with quick resource pooling.** The apple and 3 gold moved to bob at 0:42-0:46 (`C3/agents.log:175`, `:187`).
- **Some self-checking and self-correction.** Examples: `C3/agents.log:1101` "I actually already have 2 raw rabbits!"; `H3/agents.log:8391` bob spots the misplaced bricks with `!checkBlueprintLevel`; `C3/agents.log:1599` admits the bowl mistake.
- **No model-side errors.** token_usage shows 0 errors in all six runs, so no "brain disconnected" noise.

## 7. Suspected harness issues (excluded from the profile)

1. **"place" events for blocks that are not there.** `Block event` lines with `"op":"place"` and `"block":"air"` are logged when `bot.placeBlock` returns but the position reads as air: 39 in H3 and 32 in H6. Example: six in 0.5 s at two adjacent spots, `H3/agents.log:12616`-`:12621`, e.g. `"block":"air","level":2,"expected":"glass_pane","correct":false`.
   - These count toward `placed_wrong` in `metrics.json`/`index.md`, so DeepSeek's church misplacement totals (78 and 66) are inflated by about half.
   - Other models have them too (luna church-3: 42).
2. **F6 server stall.** The server log shows `Can't keep up! ... Running 13780ms or 275 ticks behind` (F6 `server.log:664`, local time = UTC+1). All six agents were kicked by keepalive timeout at 13:39 (`F6/agents.log:30310` "client timed out after 60000 milliseconds"; server.log:665-678) and re-initialised (`F6/agents.log:30409`).
   - Agents made no model calls after 42-44 min, so the last ~6-8 min of the run were lost.
   - The `index.md` restarts column shows 0 for this run.
   - The 85.2 -> 77.6 drop happened before the stall, so the final score still reflects model behaviour.
3. **A hung action wedged sam in F6 for ~19 min.** `!goToCoordinates(10, -60, 200, 3)` started at 13:18:15 (`F6/agents.log:16256`) and never ended: no `Action ended`, no record in `bot_sam/actions.jsonl`. Sam's position barely moved (`:16995` x=-30.9 -> `:30273` x=-32.1 at 13:37).
   - His last model call was at 13:20:00 (`:17343` "sam decided to not respond to alex").
   - After that, alex's messages were only "queued until idle (both busy)" 14 times (`:17859` ff.).
   - Sam's wandering off to look for clay is model behaviour; the 19-min freeze is not.
4. **H6 kate restarts.** `disconnect.timeout` at 14:25 (`H6/agents.log:8812`) and "Got stuck and couldn't get unstuck" during a `!givePlayer` path at 38:12 (`H6/agents.log:23359`).
5. **Known issue #2, the false "Picked up 0 items."** It followed 2 of 3 rabbit kills in C3 and 5 of 7 in C6 (`grep -A1 'Successfully killed rabbit' | grep -c 'Picked up 0'`). Three agents acted on it (episodes tagged `harness_related`).
6. **Known issue #4, rate-limit waits.** F6 only: 2252 s in total, 323-417 s per agent, all between 1:06 and 23:12. Not a failure.
7. **Environment note, not a bug.** A give is a toss, and a third agent can pick it up. The log has 16 "Failed to give ... never received" lines in H6, 10 in F6, 6 in F3, 5 in C6 and 1 each in C3 and H3. The harness reports these correctly; the model's handling of them (T4) is behaviour.

## 8. Open questions and low-confidence claims

- **Church old-vs-new is one run per cell.** O6 made 1189 model calls vs 3401 in H6, on `e1c1fc3-dirty`. I could not tell whether that harness throttled agents in a way that also suppressed the costly actions; for example, the uncapped conversation backoff fixed in `src/agent/conversation.js:109` could do this. O3 has no Position, Inventory or Block-event logs, so jill-style wandering cannot be checked there. Confidence in "same tendencies, fired harder" is medium.
- **The F3 material accounting does not close.** For each wool colour, placed minus broken roughly equals the initial count (`lost.py`). Yet the final check shows 7 yellow and 7 purple missing with only 2 wrong blocks (`F3/agents.log:20978`). Possibly some placements or removals are missing from `Block event`, or inventory change lines merge. I did not assert where those 14 blocks went.
- **C6 `task_derailment` (andy at 7:05) is a judgement call.** The golden apple was also missing, so switching was not irrational. The claim is that he left a ~15-s finish undone for an outcome that depended on others (medium).
- **Plank accounting in H6 is approximate.** 172 placed and 99 broken in the blueprint, 67 picked back up, 28 crafted, 3 left. About 30 planks are unaccounted for (dropped and not picked up, or placed outside the blueprint).
- **T5 and T6 rest on 3 and 2 runs respectively.** They are weaker candidates.
- **Empty model responses** (85 in H3 to 271 in H6) were not analysed; their rate is similar across models.

## Appendix: how counts were made

Scratch scripts, not in the repo. Each one parses `agents.log` line by line with the `[ISO] [agent] msg` prefix:

- **Score timeline and drops**: `Task score:` lines, bucketed by 5 min.
- **Block attribution**: `Block event` JSON, split into place correct / wrong and break `was_correct`. Removals are attributed to the agent's most recent `parsed command`; "collect-attributed" means that command was `!collectBlocks`. Bursts are clusters with gaps of 20-30 s or less.
- **Distance from build**: `Position:` lines more than 50 blocks from the build centre (church -15,35; flower -109,143). These are only logged while the agent is moving.
- **Team inventory**: last `Inventory: {"now":...}` per agent, sampled every 5 or 10 min.
- **Simple greps**: `grep -c "Could not find any oak_log"`, `grep -c "commandName: '!goToSurface'"`, `grep -o "commandName: '!checkBlueprintLevel', args: \[ [0-9]*"`, `grep -c 'busy: in a conversation'`, `grep -c 'Failed to give'`.
- **Underground statements**: `grep 'full response' | grep -ciE 'underground|trapped|stuck at bedrock|pillar up|dig straight up|reach the surface|get to the surface'`.
- **Model calls and rate-limit waits**: `bot_*/token_usage.jsonl` (count, `ratelimit_wait_ms`, last `ts`).

Every quote in `deepseek.episodes.jsonl` was checked by the generating script to be a substring of the cited line.
