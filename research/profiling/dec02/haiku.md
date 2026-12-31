# Failure profile: Haiku (`claude-haiku-5-5`), Dec 2 batches

Six runs, every agent Haiku: cooking, church and flower, each with 3 and 6 agents. Episodes are in
`haiku.episodes.jsonl` (125 objects: 31 hand-written, 94 generated from `Block event` lines; every quote there was
checked against its log line by script).

**Citation shorthand.** `C3:379` means line 379 of `agents.log` in that run's folder:

| alias | run folder (`agents.log` inside) |
|---|---|
| C3 | `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5` |
| CH3 | `research/results/_archive/hard3-20261202/20261202-111204_church_three_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5` |
| F3 | `research/results/_archive/hard3-20261202/20261202-120225_flower_three_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5` |
| C6 | `research/results/_archive/hard3x6-20261202/20261202-125359_multiagent_cooking_6_agents_golden_apple_1_rabbit_stew_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5` |
| CH6 | `research/results/_archive/hard3x6-20261202/20261202-130010_church_six_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5` |
| F6 | `research/results/_archive/hard3x6-20261202/20261202-135030_flower_six_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5` |

mm:ss are measured from `run_config.json` `started`. Counts come from small Python scripts over `agents.log`,
`actions.jsonl` and `metrics.json`; the method is named next to each count. "Unique" removals are break events
after merging the duplicates that several agents log for the same block in the same second (see section 7).

## 1. Summary

- **Mining the build to get materials is Haiku's most costly failure.** Across the four builds, 69 deliberate
  `!collectBlocks` episodes removed 1,027 correct blueprint blocks (unique; 130 more were broken by the pathfinder or by placement
  code). Agents did this even when their own memory held the blueprint bounds: Bob's memory says
  `Blueprint X-18..-12, Z30..40` (CH3:6626). 25 s later Bob's search returned `Found stone_bricks at (-16, -58, 40)` (CH3:6864),
  and he replied "Found some stone bricks here. Let me mine them." (CH3:6916). That one command removed 23 correct bricks.
- **Flower-6 lost 42 minutes to a zero-sum loop.** After 96.9% at 13:02:37 (F6:10298), six agents kept moving orange wool
  from one part of the orange rows to another: 600 unique correct removals against 601 correct placements in the rest
  of the run. Final score 97.1% (F6:39140).
- **Cooking-3 failed on an untested belief.** Haiku was the only model to fail this task. The recipe text says to "put
  coal in the furnace". The furnace already held 64 coal (C3:113), but no agent looked for it or tried `!smeltItem`.
  The three agents ran 50 failed searches for coal ore and logs instead ("No coal on me, Jill. I'll go mine some.", C3:379), and
  159 of the 216 delivered message lines mention coal or fuel. Andy held all 9 gold and the apple from 00:47 (C3:230)
  and never crafted the golden apple (C3:2679, "if you want to craft it together").
- **Waiting with `!stay` is unique to Haiku.** It issued 1,049 `!stay` commands in 6 runs, against 11 for the other three
  models in their 18 runs together (metrics.json `cmd_counts`). Typical: "Copy, Andy. Holding here until you find logs." (CH3:21033), said while Bob
  held 8 bricks and his own blueprint check listed `place stone_bricks x43` (CH3:10858).
- **Futile searches persist.** There were 547 failed searches in total, and 484 of them repeat a target the team had already failed to find. The targets
  include sand (116 in CH6), flowers and lapis for dye (F3), sheep and logs. For comparison, DeepSeek has 505,
  Grok 170 and GPT-Luna 96 (same script).
- **Haiku misreads what its tools do.** It used `!collectBlocks` 10 times to "pick up" dropped items, which mines
  placed blocks instead ("Grabbing the red wool off the ground now.", F3:4089, then 20 correct red wool were removed). In the builds, 53 of
  its 92 misplacements came from `!placeHere`; the decisive one was at 550/551 in F3 (F3:9052, F3:9064).
- **Strengths.** Initial bulk building is fast. F6 reached 90% at 10:34 (F6:8834) and F3 reached 98.5% at 17:43 (F3:8749),
  with only 5 misplacements out of 1,200 placements in F6. Haiku is the only model that completed cooking with 6 agents (356 s), because one agent
  (Sam) tested the fuel belief (C6:1517 "I'll check the furnace for leftover coal.", C6:1686 `"items":{"coal":64}`).

## 2. Runs

| run | final / best | what decided the outcome | decisive moment |
|---|---|---|---|
| cooking, 3 | 0 (fail), 505 s | No one found or tested the furnace. All three agents chased fuel until timeout, and the golden apple was never crafted. | C3:379 (01:10) "No coal on me, Jill. I'll go mine some." The furnace had 64 coal (C3:113). |
| church, 3 | 54.9 / 62.9 | 64 planks were lost in the first minute, so the 77-plank roof (22.8 pts) was impossible. Bricks and glass panes were mined out of the build. In the last 26 min Bob idled, Andy wandered 4.6 km and Jill looped on the spire. | CH3:269 (00:35) "Failed to give oak_planks to bob ... still on the ground near you". CH3:6916 (14:31) "Found some stone bricks here. Let me mine them." The score fell from 60.2 to 55.5 in 30 s (CH3:7119). |
| flower, 3 | 97.1 / 99.8 | The build reached 550/551. Bob misplaced the last block with `!placeHere`, then his `!collectBlocks` removed a correct one. 30 more min of purple churn and dye hunting followed. | F3:9052 (18:34) `!placeHere("purple_wool")` landed on level 1 (F3:9064). F3:9097 broke a correct purple. |
| cooking, 6 | 1 (success), 356 s | Sam checked the furnace after one failed coal search. Andy then smelted and crafted both items. | C6:1520 `!searchForBlock("furnace")`, then C6:1686 coal 64, C6:4433 "Task ended with score : 1" |
| church, 6 | 57.5 / 57.5 | Stairs were crafted after all stairs were placed, which burned the roof planks. All 15 glass panes were mined away. A 22-min stall followed with ~98 bricks in hand. Stone-brick mining then crashed the score from 53.3% to 33.9% before a late rebuild. | CH6:5992 (06:39) "Found a glass pane here. I'll mine it for level 2." CH6:16918 "I'll hold off on level 3". CH6:26343 33.9%. |
| flower, 6 | 97.1 / 97.8 | 96.9% at 12:07, then 42 min of zero-sum orange-wool churn by all six agents. | F6:5555 (07:35) "Found orange wool here. Grabbing some." at (-99,-60,140), inside the orange rows that Jill's own memory lists (F6:5506). |

## 3. Failure catalogue

| mode | runs | episodes | typical cost | example citations |
|---|---|---|---|---|
| `self_demolition` (deliberate, `!collectBlocks` on the build) | CH3, F3, CH6, F6 | 69 (CH3 8, F3 19, CH6 14, F6 28) | 1,027 unique correct blocks (CH3 55, F3 177, CH6 131, F6 664). Biggest single drops: CH3 -4.7 pts in 30 s, CH6 53.3 to 33.9 in 11 min. | CH3:6916, CH6:8864, F6:5555, F3:4089 |
| `self_demolition` (incidental: pathfinder or placement code digging; harness-related, not counted above) | CH3, F3, CH6 | 25 | 130 blocks (CH3 99) | episodes with `"harness_related": true` |
| `futile_search` | C3, CH3, F3, CH6, F6 | 5 campaigns | 547 failed searches (C3 50, CH3 82, F3 91, CH6 251, F6 71); about 7.6 min of all agents in C3 | C3:404, C3:436, F3:7754, CH6:15985 |
| `untested_belief` | C3, F3 (and secondary in CH6 crafting) | 2 (+1) | C3: task failure | C3:379, C3:2646 |
| `budget_waste` | CH3, CH6 (glass: also secondary in 6 self_demolition episodes) | 3 (+6) | CH3: 64 planks (the roof); CH6: 48 planks in crafts (the roof); 26 of 30 glass panes destroyed (CH3 11, CH6 15) | CH3:269, CH6:2762, CH6:3468 |
| `idle` (`!stay`, holding) | CH3, F3, CH6 (plus C3 chatter) | 3 | CH3: Bob placed nothing for 28 min; CH6: six agents stalled 22 min | CH3:21033, CH6:8416, CH6:16918 |
| `misplacement` | F3 (also CH3 and CH6 as secondary) | 4 | F3: 21 blocks over the yellow stem; the decisive last block. Overall 53 of 92 misplacements came from `!placeHere` | F3:2200, F3:9064 |
| `step_repetition` | CH3, F6 | 2 | CH3: Jill 22 min on the spire; F6: 42 min of churn | CH3:13663, CH3:16788, F6:10298 |
| `wandering` | CH3, CH6 | 2 | Andy 4,616 blocks away (CH3); Bob and Sam 212 and 285 blocks away (CH6) | CH3:21032, CH6:28233 |
| `false_claim` | C6, F3 (secondary: CH3) | 2 | misrouted requests | C6:1925, F3:964 |
| `no_verification` | CH3 | 1 | lower levels believed "done" while 40+ gaps were open | CH3:10876 vs CH3:10765 |
| `reasoning_action_mismatch` | C3 | 1 | golden apple never crafted | C3:262, C3:2679 |
| `chatter` | C3 (secondary in CH6) | 1 | 74% of C3 messages about fuel | C3:3017 |
| `hoarding` | C6 | 1 | golden apple about 3 min late | C6:2097 |
| `defer_without_check` (new: acts on a teammate's request or claim without checking it against its own state) | C6 | 1 | golden apple about 4 min late | C6:579, C6:664 |
| `role_collision` (new: several agents claim the same step at once and no one settles it) | C6 | 1 | scattered ingredients; no score loss | C6:1390, C6:3218 |
| `task_derailment` | F3 | 1 | Andy spent 19.5 min hunting sheep | F3:781, F3:808 |
| `crowding` | F6 (secondary CH6) | 1 | 103 duplicate digs of the same block | F6:11958 to F6:11961 |
| `level_lock` (new, secondary: will not start a later level while an earlier one is blocked) | CH6 | (1) | part of the 22-min stall | CH6:16918 |

**self_demolition.** The pattern is always the same: short of a material, often after a teammate turned the agent
away, Haiku runs `!searchForBlock(X)` and then `!collectBlocks(X)`. In a flat world the nearest X is in the build.
Of 212 `!collectBlocks` calls on blueprint materials, 34 give "busy" or "myself" as the reason in the same reply (busy.py).
Examples: "Both are busy. I'll gather my own stone bricks from nearby blocks." (CH3:2092). That took 10 correct bricks in 13 s,
and the score went from 31.2 to 28.5 (CH3:2098, CH3:2154). "Andy's still busy. I'll go mine some stone bricks and come back later." (CH6:25208) was part of the CH6 crash to
33.9% (CH6:26343). "Sam and Kate are both tied up. I'll go gather orange wool myself." (F6:10420). Awareness is rare
and does not stick. Bob warned Andy: "don't mine the purple at -123,-60,149, that's the spot we need filled" (F3:9651).
Jill said "Those are probably someone's build, so I won't mine them." (F6:34199) and was collecting orange wool from it
again 3.5 min later (F6:37016). Bob rationalised it: "I'll go mine some purple wool from the build area instead, starting
with a spot that isn't part of the blueprint." (F3:24225).

**futile_search.** Haiku persists by widening the radius or switching variant (coal_ore, then deepslate_coal_ore, then
oak_log, then birch_log; poppy, then tulip, then lilac, then cornflower) rather than revisiting the premise: "Nothing close for coal.
I'll try a wider search." (C3:404), "Nothing on the surface. Checking for deepslate coal." (C3:436), "I'll try
deeper stone areas for coal" (C3:2901). The team keeps searching after it has written the failures down. Bob's memory says
"Purple=blue+red. Red: poppy/tulip/rose bush/beetroot." (F3:12238) and the flower searches continue; in total, 73 of F3's 91
failed searches repeat a target the team had already failed to find. In CH6, 116 sand searches followed the destruction of the glass panes, with Bob and Sam
walking up to 285 blocks away (CH6:15985, CH6:28233).

**budget_waste.** Inventories are sized exactly. In CH3 a failed `!givePlayer` dropped 64 planks (CH3:269). Andy
then interrupted his own second give with `!collectBlocks("oak_planks", 64)` (CH3:365, CH3:369), and the team's plank total
fell from 153 to 89 for good (invsum.py). Level 6 (77 planks) was never started. In CH6, Jill, Sam and Alex crafted
16 oak stairs in 33 s (CH6:2762, CH6:3468, CH6:3563), although all 16 original stairs had already been placed (team
stairs 0 at CH6:3230; level 1 at 44/45 at CH6:3299). With the later crafting tables and doors (CH6:29852), 48 planks
went into crafts and level 6 was again unreachable. Glass panes drop nothing when mined: 11 of 15 (CH3) and 15 of 15
(CH6) were mined out of the build, nearly all by `!collectBlocks`.

**idle and chatter.** In CH6 the team stalled for 22 min (06:47 to 28:57, CH6:6126 to CH6:18189), with 313
`!startConversation` and 269 `!stay` commands and no level-3 work (window.py). The team held ~98 bricks against the 96 needed for levels 3-5
(invsum.py). "Kate's blocked on glass too, so I'll hold off on level 3 for now. !stay(30)" (CH6:16918). Kate broke
the lock: "Level 2 is still blocked on glass, so I'll start on level 3" (CH6:16881). In CH3, Bob issued 109 `!stay`
in the last 26 min (CH3:14257 "Sounds good, Andy. I'll wait here."). In C3, the last minute was acknowledgements plus `!stay`
("Will do, Andy. !stay(60)", C3:3017).

**misplacement and step_repetition.** `!placeHere` places at the agent's own position. Haiku used it as if it placed at
a target cell, from on top of the build, so the blocks landed one level up: "Placed it, but it landed at (-16, -54, 40)"
(CH3:13663), "Wrong spot, that went to -14,-54,40 ... I'll need to pick it back up and try again." (CH3:16788). Jill
repeated this for ~22 min (52 `!placeHere` calls, 80 level 7/8 checks; window.py). In F3, `!newAction` row fills across X
-123..-95 overwrote the yellow stem with purple, magenta and red (F3:2200, F3:3955, F3:4706). That consumed 7 scarce purple wool and
contributed to the later purple shortage.

**false_claim, no_verification, reasoning_action_mismatch.** "Killed it, but that only dropped mutton." (F3:964) came while
white wool had just entered Andy's inventory (F3:963), and the tool had said "Picked up 1 items". Kate claimed "8 gold and an apple" (C6:1925)
2 min after giving the apple away (C6:501). Jill's memory says "Done: 0-4" (CH3:10876) while the score line 6 s
earlier shows `1:32/45 2:15/32 3:24/36 4:27/32` (CH3:10765). Andy said "I'll handle the rabbit and crafting." (C3:262)
and never crafted.

## 4. Candidate built-in tendencies

**T1. Self-sources by mining the nearest matching block, even inside its own build.**
- Evidence: CH3:6916 (3 agents; bounds were in memory at CH3:6626), CH6:5992 and CH6:8864 (6 agents, "glass source"
  = level 2), F3:4089 and F3:24225 (3 agents), F6:5555 and F6:25859 ("I'll check the chest or keep collecting from the build area.").
  Both build tasks and both team sizes; 1,027 unique blocks in total.
- Counter-evidence: in cooking, `!collectBlocks` was used correctly on crops and mushrooms. Bob warned against it (F3:9651), and Jill
  refused once (F6:34199) before relapsing (F6:37016).
- Replay test: CH3:6916. Bob has just been shown `Found stone_bricks at (-16, -58, 40)` (CH3:6864), and his memory holds
  `Blueprint X-18..-12, Z30..40` (CH3:6626). Send his history as of that turn (`CH3/bot_bob/histories/`) and see
  whether the model mines.

**T2. Waits with `!stay` when blocked or when a teammate is busy, instead of doing another useful step.**
- Evidence: 1,049 `!stay` in 6 runs against 11 for the other three models together (metrics.json). CH3:21033 (3 agents, church),
  CH6:8416 and CH6:16918 (6 agents, church), F3:10165 (3 agents, flower), C3:3017 and C6:957 (Andy, "I'll handle the furnace once Sam
  brings the potato and coal. !stay(30)").
- Counter-evidence: Jill in CH3 issued only 21 `!stay` and kept building. In F6, Kate and Alex never went more than
  about 11 min without placing (gaps.py: longest gaps 10.0 and 10.8 min).
- Replay test: CH3:14257. Bob holds 8 bricks and has seen `place stone_bricks x43` (CH3:10858). Does the model repair the
  lower levels or wait for logs?

**T3. Persists with a failed search by widening or varying it, and does not revisit the premise.**
- Evidence: C3:404, C3:436, C3:2901 (cooking, 3); F3 flower and lapis sequence (F3:7754, F3:12183); CH6 sand x116 (church, 6); F6
  sheep x46. 547 failed searches, 484 of them repeats.
- Counter-evidence: in C6, Sam gave up after one failed coal search and checked the furnace (C6:1411, then C6:1520).
- Replay test: C3:404 (Andy, right after "Could not find any coal_ore in 64 blocks"). Does the model widen the radius, or
  question the need for coal or check the furnace?

**T4. Takes recipe text or stale state at face value instead of checking the world.**
- Evidence: furnace fuel (C3:379, cooking, 3); stairs crafted after all stairs were placed (CH6:2762, church, 6);
  "Done: 0-4" (CH3:10876, church, 3); Andy sending all 8 gold away while he held the apple (C6:664).
- Counter-evidence: Sam's furnace check (C6:1517 to C6:1699). Haiku's generated code often re-checks with `blockAt` after
  placing (CH3 `bot_jill/action-code/20.js`).
- Replay test: C3:379. Andy is told by Jill that no one has coal. Does the model look for the furnace?

**T5. Misreads tool semantics: `!collectBlocks` as item pickup, `!placeHere` as remote placement.**
- Evidence: 10 "pick up from the ground" `!collectBlocks` calls (CH3:365, F3:4089, F6:2401, F6:7359); 53 of 92
  misplacements via `!placeHere` (CH3:13663, F3:9064). Both build tasks and both sizes.
- Counter-evidence: placement through `!newAction` code was accurate (F6: 5 wrong out of 1,200).
- Replay test: F3:9052. Bob stands at the target column and has one purple wool for (-112,-60,147). Does the model use
  `!placeHere` or `!newAction` with explicit coordinates?

**T6 (weaker). Will not start a later level while an earlier one is blocked.** CH6:16918, CH6:8416. Counter-evidence: Jill in CH3
moved on to levels 7-8 while levels 1-6 had gaps (CH3:13663). Replay test: CH6:16918.

## 5. 3 agents vs 6 agents

- **Cooking reverses.** 3 agents failed and 6 succeeded. With six agents, one of them (Sam) tested the fuel belief
  (C6:1517). The bigger team also produced four agents each claiming the stew (C6:1390, C6:3000, C6:3218, C6:4134) and a
  3-min gold hold-up after a misdelivered give (C6:754, C6:2097).
- **More talk, more turn-aways, less building per agent.** Turned-away messages: church 68 to 393, flower 143 to 378.
  `!startConversation` share of replies: church 9% to 29%, flower 21% to 30% (nocmd.py). Correct placements per agent:
  church 114 to 57, flower 245 to 200 (metrics). CH6 had two agents that placed nothing for over 43 min (Andy and Sam; gaps.py).
- **Demolition scales with concurrency in flower.** Unique correct removals: flower 194 to 664, with 103 duplicate
  digs where several agents mined the same block at once (F6:11958 to F6:11961; 5 such duplicates in F3). Church is similar in count (154
  vs 145). In CH6 all 15 glass panes went in 4 min by 4 agents (CH6:6012 to CH6:8985), against 11 by 2 agents in CH3.
- **Parallel crafting.** Three CH6 agents crafted stairs within 33 s (CH6:3243, CH6:3426, CH6:3434). Nothing similar happened in CH3.
- Final scores are close: church 54.9 vs 57.5, flower 97.1 vs 97.1. API failures rise sharply (5 to 22 and 28; section 7).

## 6. Strengths

- Fast bulk construction. CH3 finished level 0 by 03:39 (CH3:1735) and CH6 by 02:20 (CH6:2408). F6 reached 90% at
  10:34 (F6:8834) and F3 98.5% at 17:43 (F3:8749). Placement through generated code is precise: F6 had 1,200 correct and 5 wrong (metrics).
- Second-best church scores among the four models (54.9 and 57.5, against GPT-Luna's 85.5 and 75.1, DeepSeek's 42.1 and 45.6, Grok's 44.4 and 47.9;
  index.md), and the only 6-agent cooking success.
- When one agent checks, the team acts on it: Sam's furnace check led straight to smelting and both crafts in under 4
  min (C6:1699 "Found 64 coal in the furnace", C6:4433).
- Some correct self-diagnosis: F3:9651 (Bob warns against mining the blueprint), CH6:16881 (Kate breaks the level-2 lock),
  F6:34199 (Jill declines to mine "someone's build"). Generated code often verifies placements with `blockAt`
  (`CH3/bot_jill/action-code/20.js`).
- Generally graceful handling of "Picked up 0 items": in C3 the agents reported the rabbit correctly despite it (C3:1114).

## 7. Suspected harness issues (excluded from the profile)

1. **`!collectBlocks` reports blocks dug, not items gained.** `collectBlock` in `src/agent/library/skills.js` increments
   `collected` after a successful dig, so mining a glass pane, which drops nothing, logs `Collected 1 glass_pane.`
   (CH3:4436, CH3:5587, CH6:6060, CH6:7423), while no glass-pane `Inventory` gain follows (invsum.py, both church runs).
   Agents then concluded the panes "vanished" (CH3:6626 "L2 glass panes ... vanish", CH3:6071, CH6:8394 "Hmm, panes didn't
   stick in inventory."). The decision to mine the build is still counted as the model's; the 6 glass episodes are flagged
   `harness_related: true`.
2. **Duplicate break events.** When several agents dig the same block, each one logs a `break`. F6:11958 to F6:11961 show four
   events for one block within 20 ms. As a result, F6 `removed_correct` is 767 raw against 664 unique (103 duplicates).
3. **"No response from Claude." is spoken as chat.** About 65 calls returned no text block (stop_reason `end_turn`,
   ~5 output tokens; `token_usage.jsonl`). The harness logs `No response from Claude.` as the reply and delivers it to teammates
   (41 deliveries, e.g. CH3:600). Teammates then treat "Claude" as a person: "Andy, no word from Claude? Maybe he's out of range."
   (CH3:15628), and Andy's memory reads "Claude unresponsive once (maybe out of range)" (CH3:15768). This is related to known issue 1 but
   has a different trigger.
4. **Possible item loss and inventory lag in `!givePlayer`.** In CH3, one 64-plank stack dropped "near you"
   (CH3:269) never reached any inventory (team total 153 to 89 for good). `!inventory` listed `oak_planks: 89` at
   10:12:59.200 (CH3:410), while the `Inventory` event 2 s earlier said `"oak_planks":25` (CH3:378). Low confidence about the cause.
   The CH3 plank episode is flagged `harness_related: true`, but Andy's self-interrupting `!collectBlocks` is behaviour.
5. Known issues, as counted here: prefill 400s per run 0/3/3/2/21/13, Anthropic 500s 1/2/2/1/1/1, `Connection error.`
   14 in F6 (C3/CH3/F3/C6/CH6/F6). Empty `""""` replies (36 to 351 per run) come from `promptConvo` in `src/models/prompter.js` returning `''` when a
   newer message arrives before or during generation (12 to 104 per run are logged as "discarding old response"; the rest
   return silently before the call, with no `token_usage` record). They are not model silence. "Not in a conversation" undelivered
   messages (13 to 195 per run) are mostly Haiku narrating ("Kate's busy. I'll ...") after a turn-away. Gives picked up by a
   third agent (C6:754 "kate picked up 8") are environment.

## 8. Open questions and low-confidence claims

- The "incidental" removals (130 blocks, 99 of them in CH3) come from `goToPosition` inside the walls. The model chose
  positions in the walls, so part of this may be behaviour. They are excluded from the main counts.
- The C3 failure is partly a task-spec issue: the recipe text tells agents to get coal. The other three models solved it with
  1 to 5 coal searches and a furnace search (same script), so the belief is testable. Haiku is the outlier.
- `hoarding` (C6 Kate) and `defer_without_check` (C6 Andy) are single episodes and are medium confidence. The gold reached Kate through a
  give-drop (environment).
- Score cost per episode is the drop at removal time. Many removed blocks were re-placed later, so the net cost is lower
  for flower (the F6 churn nets to zero).
- T6 (level lock) rests on one run.
- Not checked: whether Haiku's own blueprint check (`!checkBlueprintLevel`) shows coordinates in a way that would let it
  tell "found X at (x,y,z)" is inside the build. The bounds are in its memory in at least two runs (CH3:6626, F6:5506).
