# Flower, 6 agents: GPT-6-luna vs Haiku 5.5

Same task (`flower_six_agents`, `research/tasks/hard3x6.json`), same code (git 882a3fa), same starting inventories,
six agents of one model each. GPT-6-luna finished at 100% after 24:22. Haiku ended at 96.6% when the Mac slept (best 97.8%).

## Sources, windows and how counts were made

| alias | file |
|---|---|
| `L6` | `research/results/_archive/hard3x6-20261202/20261202-135313_flower_six_agents_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna/agents.log` |
| `H6` | `research/results/_archive/hard3x6-20261202/20261202-135030_flower_six_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log` |
| `data` | `research/profiling/flower/data.json` (keys `luna_6`, `haiku_6`) |

- **Clock.** mm:ss counts from `run_config.json` `started`: L6 12:53:14Z, H6 12:50:31Z. The H6 window stops at the
  sleep, 13:37:41Z (47:10). Everything below is cut there unless marked "data" (whole run). Only 16 of Haiku's
  3,405 token records fall after the sleep, so whole-run token totals hardly differ.
- **Scores.** From `Task score` lines (agent 0 logs every change).
- **Block replay.** I replayed every `Block event` in order: a place sets the cell, a break clears it. If a break hits
  a cell the replay already shows as empty, I count it as a duplicate (several agents mining the same block). Unique
  correct removals leave out the duplicates. Each event is credited to the agent's last `parsed command` before it.
- **Material ledger.** For each colour: unaccounted = starting total (task file) − correct cells − blocks of that colour
  in wrong cells − the six agents' latest `Inventory: now`. Inventory lines lag by up to 2 s, so single snapshots can be
  a few blocks off. I report medians of 10-s snapshots.
- **Task facts (checked).** The blueprint is one 20×30 layer: 551 blocks at y=-60 plus 49 air cells. Level 1 (y=-59)
  is all air, and any block placed there adds one mismatch to the score's denominator. Air-on-air cells are skipped
  (`construction_tasks.js:226`), and score = matches / (matches + mismatches) (`construction_tasks.js:30-31`).
  The six inventories hold exactly the 551 blocks, with no spares. Orange wool is 58, split 29/29 between Jill and Kate.
  Yellow wool is 49, split 25/24 between Andy and Alex.

## Summary

- **The decisive difference is material, not effort: Haiku lost 10 orange wool at 09:11, and 100% became impossible.**
  Jill's give to Bob failed: "Discarded 10 orange_wool." / "Failed to give orange_wool to bob, it was never received;
  it is still on the ground near you." (`H6:7290-7291`). The stack was never picked up. Unaccounted orange has a
  median of 0 before 09:00 and a median of 10 over all 194 snapshots from 15:00 to 47:10. That also holds at the last
  snapshot: 41 in place, 6 held, 11 unaccounted. GPT-6-luna never lost a block: every colour has a median of 0
  unaccounted, and it finished 551/551 (`L6:13121` "Task ended with score : 100").
- **The first wrong step was a misused tool; standing still would very likely have saved the wool.** The pickup
  mode collects items within 8 blocks after 2 s idle (`modes.js` `item_collecting`). Told the wool was on the ground,
  Jill replied "Give failed, the wool is on the ground by me. I'll pick it back up and try again." and ran
  `!collectBlocks("orange_wool", 10)` (`H6:7359`, `:7363`). That command mines placed blocks, and it took 10
  correct orange out of the build. Her idle-time pickup mode then started walking to the stack, but her own next
  `!givePlayer` cancelled it (`H6:7823`, `:7827` "PathStopped"). She said twice more that the stack was on the
  ground (`H6:8351`, `H6:8394`) and mined the build again (`H6:8398`).
- **A second permanent loss: a magenta block on top of the build was never removed.** Andy's `!placeHere` put
  magenta at y=-59 (`H6:10747` `"level":1,"expected":"air"`). He noticed it ("Wrong spot, it landed at -101, -59, 147.", `H6:10783`)
  but then checked only level 0, which does not report it (`H6:10788` "[31 fixes … place orange_wool x30, place
  magenta_wool x1]"). From then on the ceiling was 540/552 = 97.83%. Haiku reached exactly that at 38:42 (`H6:32753`
  "97.82608695652173% | levels 0:540/551 1:0/1").
- **Both teams churned in the same way; only one churn could end.** Both took the short colour back out of the
  build with `!collectBlocks`: GPT-6-luna 23 times on yellow (204 unique correct yellow removed), Haiku 97 times on
  orange (630 unique correct orange removed). Each team converged as soon as collecting paused for about two minutes.
  GPT-6-luna went from 532 to 551 in 107 s after its last removal (`L6:12060` → `L6:13121`). Haiku's longest pause
  (136 s, 36:29-38:45) took it from 492 to 540, its ceiling. The check still listed orange gaps, and 1.5 s later
  Kate restarted: "Found some orange wool here. Collecting it." (`H6:32767`).
- **Organisation set up the loss.** GPT-6-luna placed only its own colours and gave nothing before 90%. The first
  `!givePlayer` came at 09:40 (`L6:5267`), and Bob's first instruction was "placing only matching black_wool,
  red_wool, and purple_wool blocks from my inventory" (`L6:611`). Haiku pooled materials toward Bob as the builder
  ("Bob builds L0", `H6:5506`). The first give was intercepted by a bystander ("sam picked up 47", `H6:507`). Haiku
  ran 120 `!givePlayer` against GPT-6-luna's 14. Of Haiku's 108 gives with a reported outcome, 41 did not reach the
  receiver as intended.
- **Haiku was 3.5 minutes slower to 90%.** GPT-6-luna: 50% at 03:58, 90% at 06:43 (`L6:2069`, `L6:3751`). Haiku:
  07:40 and 10:16 (`H6:5676`, `H6:8461`). Both reached 538/551 (97.6%): GPT-6-luna at 07:53, Haiku at 11:52 (`L6:4463`,
  `H6:10114`).
- **Cost.** GPT-6-luna spent $0.58 (1,235 calls, 5.4 M input tokens). Haiku spent $2.60 to the sleep (3,389 calls,
  23.3 M input, no prompt caching). Per block correct at the end, that is $0.00106 against $0.00487. Haiku's calls
  were 4× faster (1.4 s against 5.7 s), so it waited on the model 28% of the time against 80%. Much of its own time
  went to `!stay` (13% of agent-time) and to mining the build (12%).

## 1. Timeline

| milestone | GPT-6-luna | Haiku |
|---|---|---|
| 50% | 03:58 (`L6:2069` 276/551) | 07:40 (`H6:5676` 277/551) |
| 90% | 06:43 (`L6:3751` 496/551) | 10:16 (`H6:8461` 496/551) |
| 97.6% (538) | 07:53 (`L6:4463`) | 11:52 (`H6:10114`) |
| best before the endgame | 98.9% (545) at 11:25 (`L6:6301`) | 97.6% (538) at 11:52 |
| lowest after 97.6% | 91.1% (502) at 14:52 (`L6:7911`) | 88.8% (490/552) at 29:37 (`H6:24203`) |
| best | 100% at 24:22 (`L6:13121`) | 97.8% (540/552) at 38:42 (`H6:32753`) |
| end of window | 100% | 96.6% (533/552) at 47:09 (`H6:38908`) |
| time-weighted correct blocks after 90% | 529.8 over 17.5 min | 516.1 over 36.9 min |

Net correct blocks gained per minute, minutes 1-6 (change in the per-minute maximum of `Task score`): GPT-6-luna 41,
112, 124, 70, 84, 95. Haiku 18, 59, 20, 25, 51, 39, then 101, 56, 81, 69 in minutes 7-10.

**Divergence 1, pace (00:30-07:00).** GPT-6-luna agents each wrote one "only my colours" placement action (§2). Haiku
spent its first minutes trading and pooling (40 `!givePlayer` before 90%). By 03:59 the scores were 277 against 97
blocks.

**Divergence 2, material (09:11, irreversible).** Haiku dropped 10 orange (`H6:7290-7291`). The ledger shows them
missing from 09:10 onward (median 10 unaccounted, 15:00-47:10). Minecraft removes dropped items after 5 minutes, so
the loss was permanent from about 14:11. A second, smaller loss followed at 12:44: the magenta on level 1 (`H6:10747`).

**Divergence 3, endgame (after 97.6%).** Both teams then churned the short colour for a long time (§4). GPT-6-luna's
churn ended 22:35 and it finished 107 s later. Haiku's churn ran until the sleep. Its score swung between 88.8% and
97.8% around the ceiling.

## 2. Organisation

**GPT-6-luna: everyone places their own colours, with no coordinator.** All six read the blueprint in the first
minute (`!getBlueprint` ×6, `!getBlueprintLevel` ×4). Each then issued a colour-filtered placement action. Examples: Bob,
"placing only matching black_wool, red_wool, and purple_wool blocks from my inventory. Leave all other positions
untouched." (`L6:611`). Sam, "place only black_wool, red_wool, and purple_wool from my inventory … Match the blueprint
exactly" (`L6:750`). Kate, "place my orange_wool only in matching blueprint cells … Don't overwrite correct blocks."
(`L6:995`). Up to 90%, every one of the 520 correct placements was a colour the agent started with, and no
`!givePlayer` ran: the first came at 09:40 (`L6:5267`).

**Haiku: pool materials toward one builder.** In its first act, Andy gave his 47 yellow terracotta to Bob
(`H6:453`). Sam intercepted it (`H6:507` "sam picked up 47"). Jill's orange to Bob went to Kate twice (`H6:1205`
"kate picked up 10", `H6:1375` "kate picked up 9"). Jill's memory names the plan: "Bob builds L0 at (-110,-60,138)"
(`H6:5506`). Up to 90%, Bob placed 237 of 541 correct blocks (44%). Only 51% of placements were of the agent's own
starting colours. Jill placed 10, all orange, and spent her time fetching for Bob.

Per agent, whole window (block replay; gives = `<x> received` lines vs all give outcomes; messages = `[main] <a>
sending message` lines that are not auto-replies):

| agent | GPT-6-luna placed ok / wrong | removed correct (unique) | `!collectBlocks` | gives ok/tried | msgs | Haiku placed ok / wrong | removed correct (unique) | `!collectBlocks` | gives ok/tried | msgs |
|---|---|---|---|---|---|---|---|---|---|---|
| andy | 194 / 0 | 91 | 10 | 0/0 | 74 | 201 / 1 | 106 | 16 | 7/11 | 270 |
| jill | 97 / 0 | 22 | 2 | 3/5 | 77 | 145 / 0 | 178 | 29 | 11/20 | 294 |
| bob | 142 / 0 | 16 | 3 | 2/3 | 89 | 313 / 0 | 154 | 26 | 13/25 | 276 |
| alex | 156 / 1 | 28 | 3 | 0/0 | 85 | 208 / 1 | 87 | 7 | 5/8 | 311 |
| kate | 100 / 13 | 38 | 2 | 2/2 | 85 | 254 / 2 | 35 | 7 | 11/16 | 326 |
| sam | 107 / 0 | 38 | 5 | 3/4 | 100 | 76 / 0 | 102 | 22 | 20/28 | 279 |
| **total** | **796 / 14** | **233** | **25** | **10/14** | **510** | **1,197 / 4** | **662** | **107** | **67/108** | **1,756** |

In Haiku, Jill and Sam removed more correct blocks than they placed. Items thrown by gives (`Discarded N` lines):
GPT-6-luna 52, Haiku 924, of which 521 were orange (about 9 times the team's 58).

Blueprint checks: GPT-6-luna ran 119 `!checkBlueprintLevel(0)` and 14 `!checkBlueprint` (5.5 per minute). Haiku ran
358 `!checkBlueprintLevel(0)` and 9 `!checkBlueprint` (7.8 per minute). Twice Haiku passed a z-coordinate as the level
(`!checkBlueprintLevel(141)`, `(140)`). Only the full `!checkBlueprint` shows level 1. Haiku ran it twice after 12:44
(`H6:16332` "remove magenta_wool x1", `H6:38554`), and nobody acted on it.

## 3. How they built

- **Almost all by code in both runs.** Crediting each placement to the last command: GPT-6-luna 786 of 796 correct
  placements came from `!newAction` and 1 from `!placeHere`. Haiku made 1,095 from `!newAction` and 67 more while a
  `!newAction` ran in the background during a `!startConversation`. Only 5 came from `!placeHere`.
- **Placements per action.** Before 90%: GPT-6-luna 520 correct from 29 `!newAction` (17.9 each), Haiku 541 from 46
  (11.8 each). Over the whole window both made about 6.9 per action (data `placed_per_code` 6.8 and 6.9).
- **Accuracy.** GPT-6-luna had 14 wrong placements of 810 (1.7%), all from one action by Kate. Her instruction said
  "only in matching cells … Don't overwrite correct blocks" (`L6:995`). The code instead looped over every x of rows
  144-146 (`L6:2711`). `skills.placeBlock` broke the yellow wool "in the way" and put magenta there (`L6:2388` break
  yellow, `L6:2389` place magenta with `"expected":"yellow_wool"`). That broke 14 correct yellow and seeded the
  team's yellow shortage. Haiku had 4 wrong of 1,201 (0.3%), all from `!placeHere`: 4 of its 9 `!placeHere`
  placements were wrong. One was the permanent level-1 magenta (`H6:10747`).
- **Code and the blueprint.** Neither model's code read the blueprint object. 0 of 111 (GPT-6-luna) and 0 of 155
  (Haiku) action files touch `agent.task` or the blueprint; coordinates were typed in from the text the agent had
  read. Code that checks the block first (`blockAt`): 27 of 111 files and 61 of 155.
- **Checking in the endgame.** GPT-6-luna's late actions name exact cells ("place yellow wool at (-111, -60, 146),
  (-110, -60, 147), and (-107, -60, 148)", `L6:12811`). Haiku also worked from `!checkBlueprintLevel(0)` lists, but
  with an orange shortage that never closed, no list could ever be satisfied.

## 4. The endgame (after 90%)

### What each team did

After 90%, block replay plus command counts:

| | GPT-6-luna (06:43-24:22, 17.6 min) | Haiku (10:16-47:10, 36.9 min) |
|---|---|---|
| correct placements / unique correct removals | 276 / 219 | 656 / 616 |
| net blocks | +55 (496 → 551) | +37 (496 → 533) |
| commands | 461 | 1,533 |
| `!collectBlocks` on the short colour | 23 yellow (first 08:11, last 22:15) | 97 orange (07:35 to 46:29, about 2.5 per minute) |
| `!givePlayer` | 14 | 80 |
| `!stay` | 0 | 186 |
| searches | 12 (sheep 6, dandelion 2, sunflower 1, yellow_wool 3) | 90 (sheep 42, orange_wool 21, chest 15, magenta_wool 5, orange_tulip 5, other 2) |
| messages (non-auto) | 423, 74% mention yellow | 1,423, 67% mention orange |

### GPT-6-luna: churn on a conserved colour, then convergence

- **Where the shortage came from.** It came from position, not from a missing block. Kate's code broke 14 yellow (§3).
  Agents without yellow then took it from the build. Andy, at 08:11: "I don't have any in my inventory, but I'll
  collect some yellow wool now. !collectBlocks("yellow_wool", 2)" (`L6:4570`).
- **How bad it got.** At 13:00 only yellow was missing. At 14:09-14:26 Jill, Kate and Sam asked for 21, 25 and 25
  yellow (`L6:7656`, `L6:7715`, `L6:7786`). By 15:00 all 49 yellow cells were empty, and all 49 wool sat in five
  inventories (ledger: an10, ji13, bo6, ka11, sa9). The score fell to 91.1% (`L6:7911`).
- **Why it could end.** Yellow was never lost: median 0 unaccounted, from -5 to +9 (inventory lag). Even Bob's failed
  give at 22:35, "still on the ground near you" (`L6:12067`), was picked up (0 unaccounted at 24:00). Whenever
  collecting stopped, the wool people held covered exactly the gaps.
- **How it closed the last gaps.** The last correct removal came at 22:35 (`L6:12060`, from Andy's
  `!collectBlocks("yellow_wool", 10)`, `L6:11962`). In the next 107 s nobody collected. Agents without wool asked
  for it instead: Andy, "I'm out of wool. Jill, could you spare six yellow wool…" (`L6:12752`). Jill searched for sheep,
  harmless though futile (`L6:13001`). Agents who held wool placed it in cells named by coordinate (`L6:12811`). Sam
  gave his last wool to Andy (`L6:12850`), and Andy placed the final block: "Place Sam's donated wool in one of the
  three confirmed remaining Level 0 gaps" (`L6:13040`). The run ended at 100% at 24:22 (`L6:13121`).
- **It was not insight.** GPT-6-luna's memories at 21:28 still planned to "gather" yellow ("Andy will gather 14",
  `L6:11570`). In the last minutes they did not, perhaps by chance (see §8).

### Haiku: churn on a colour the team no longer had

- **07:35, the churn starts with no shortage at all.** At 07:30, 52 orange were placed and Alex held the other 6,
  exactly enough for the 6 empty orange cells (ledger: 0 unaccounted). Jill, out of orange and fetching for Bob,
  searched for orange (`H6:5521`). The search returned a block in the build
  ("Found orange_wool at (-99, -60, 140)", `H6:5526`), and she mined 8: "Found orange wool here. Grabbing some."
  (`H6:5555`, `:5557`). Alex once avoided this: "Found orange wool at Z140, but it's probably part of the build, so I
  won't mine it." (`H6:10705`).
- **09:11, the stack is lost.**
  1. Jill collected 10 orange from the build and set out to give them to Bob: "Bob needs orange, so I'll drop them to
     him." (`H6:7046`).
  2. Bob was running a `!newAction` (`H6:6976`). The pickup mode runs only when an agent is idle, so he could not
     receive. The stack stayed on the ground (`H6:7290-7291`).
  3. Jill mined 10 more from the build to "pick it back up" (`H6:7359`).
  4. Her own pickup mode then started for the stack, and her next give cancelled it (`H6:7823`, `:7827`).
  5. The second give also failed (`H6:8100`). Kate picked up 10 (`H6:8161`), and 10 stayed on the ground.
  6. Jill knew where they were: "The 10 orange are on the ground near me. Picking them up." (`H6:8394`). She mined
     the build a third time (`H6:8398`).
- **12:44, the level-1 magenta.** It was never removed (§Summary). From here the best possible score was 540/552.
- **13:00-47:10, zero-sum orange moves.**
  - Every check listed orange gaps. Empty-handed agents asked around, waited, searched for sheep or tulips (`H6:34630`
    "Could not find any orange_tulip in 128 blocks.") or collected from the build.
  - Several agents mined the same blocks at once: about 105 duplicate break events, for example Bob, Jill, Sam and
    Alex all breaking (-112, -60, 140) within 20 ms (`H6:11958`-`11961`).
  - In the one quiet stretch (36:29-38:45) the team reached the ceiling, and Kate resumed mining 1.5 s later
    (`H6:32753`, `H6:32767`).
- **Nobody checked the team total.** I found no reply or memory comparing the team's orange (placed + held) with the 58 the
  blueprint needs (grep of replies and memories for "total" or "count" near "orange": no such comparison). So nobody
  could find out that the goal was out of reach.
- **The 3-agent run is different.** The brief asks why the 3-agent Haiku run stuck at 550/551. That run is not part of
  this pair. It is covered in `research/profiling/dec02/haiku.md` (F3 row: a `!placeHere` misplacement at 550/551,
  then a correct block mined).

### Is "collect from the build" more frequent in Haiku?

Per decision, no. I took every command issued by an agent holding none of the short colour after 90%. GPT-6-luna made
208 such commands, 20 of them (9.6%) collecting yellow from the build. Haiku made 890, 45 of them (5.1%) collecting
orange; it also issued 134 `!stay` (15.1%) and 375 conversation starts (42.1%).

Haiku made more than four times as many of these decisions. Its endgame was twice as long, it made more calls per
minute (12.0 against 8.4 per agent), and the orange gap never closed, so every decision met an open gap.

## 5. Failures

Codes from `research/profiling/dec02/failure_modes.md`, plus two new ones.

| mode | GPT-6-luna | Haiku | cost / evidence |
|---|---|---|---|
| `self_demolition` | 25 `!collectBlocks` on build colours, 215 unique correct removals (yellow 204, magenta 10, orange 1) | 107 `!collectBlocks`, 649 unique correct removals (orange 630, magenta 13, brown 6) | L: about 14.5 min of yellow churn (08:11-22:35), score 91-99%. H: 39.6 min of orange churn (07:35-47:10), score 88.8-97.8%. `L6:7715`, `H6:5555`, `H6:32767` |
| `tool_misread` (`!collectBlocks` used to pick up dropped items) | 0 | 6 (`H6:2401`, `:6504`, `:7359`, `:8394`, `:9833`, `:18379`) | Each mined correct blocks; the 09:12 one turned the dropped stack into a permanent loss |
| `budget_waste`, harness-related | 0 (Bob's 2 yellow on the ground at `L6:12067` were picked up) | 1 decisive: 10 orange left on the ground and never recovered (`H6:7290-7291`) | -10 blocks for the rest of the run. 100% impossible from about 14:11 |
| `misplacement` | 14, all from Kate's code (`L6:2711`) | 4, all `!placeHere`; 1 permanent on level 1 (`H6:10747`) | L: 14 correct yellow broken and the yellow shortage seeded. H: -1 block and +1 denominator |
| `no_verification` | (none found) | Andy saw the level-1 block (`H6:10783`) but checked only level 0 (`H6:10788`). `!checkBlueprint` listed "remove magenta_wool x1" twice (`H6:16332`, `:38554`) with no follow-up | Permanent: lowers the ceiling from 541/551 (98.2%) to 540/552 (97.8%) |
| `reasoning_action_mismatch` / `assumed_layout` | Kate's instruction vs code (`L6:995` vs `:2711`) | (none decisive) | See misplacement |
| `crowding` | All six on the 49 yellow cells; 15 duplicate breaks | All six on the 58 orange cells; about 105 duplicate breaks (`H6:11958`-`11961`) | |
| `futile_search` | 9 for sheep or dye flowers (plus 3 yellow_wool searches that find the build), e.g. `L6:10400` "I'll look for sheep." | 90 after 90% (sheep 42, orange_wool 21, chest 15, orange_tulip 5, …); data `failed_searches` 71 | Little time (search actions took 61 and 33 agent-seconds), but many turns and messages |
| `waiting` (`!stay`) | 0 | 221, 2,209 agent-s (13.0% of agent-time) | e.g. `H6:5257` "Everyone's busy. I'll wait a bit and retry. !stay(20)" |
| `turned_away_resend` | 28.9% of turned-away asks re-sent within 2 min (data) | 68.1% (data) | |
| `trusts_intent_over_result` | (none found) | Bob: "Got it, thanks Jill." when nothing had arrived (`H6:6127`), corrected 3 s later (`H6:6192`) | small |
| `stale_secondhand_info` | Kate asked Jill for "the yellow wool you offered" (`L6:11668`). Jill: "the 3 I had are already with you." (`L6:11693`) | (not counted) | small |
| **new: `unrecovered_drop`** | 0 | 1 | Items thrown in a failed handoff are never picked up and despawn. With exactly sized inventories this lowers the score ceiling. `H6:7291`, `:8351` |
| **new: `no_material_accounting`** | yes, but harmless (the colour was conserved) | yes, decisive | The team never compares placed + held with the blueprint total, so it chases a goal its materials can no longer reach. Evidence: the grep in §4, and the restart at the ceiling (`H6:32767`) |

## 6. Communication

| | GPT-6-luna | Haiku |
|---|---|---|
| messages (non-auto), before / after 90% | 87 / 423 (510) | 333 / 1,423 (1,756) |
| auto "I'm talking to someone else" replies | 136 | 508 |
| turned-away messages (`busy: … turned away`) | 95 | 378 |
| undelivered (`undelivered message to`) | 77 | 267 |
| replies that mention someone being busy or tied up | 4 of 830 | 366 of 2,474 |
| words per message (data) | 17.3 | 13.7 |
| messages per agent-hour (data) | 190 | 312 |
| item requests fulfilled when the receiver had the item (data) | 27.5% | 47.6% |
| promises to give that were kept (data) | 100% | 90% |

- **Purpose.** After 90%, most messages in both runs are about the short colour: 74% mention yellow in GPT-6-luna,
  67% mention orange in Haiku. GPT-6-luna's late messages name cells ("Only three yellow wool blocks remain:
  (-111,-60,146), (-110,-60,147), and (-107,-60,148)", Sam, `L6:12939`).
- **Haiku's style.** Messages are short; replies move to the next teammate when one is busy ("Kate's busy too. I'll
  try Alex.", `H6:4997`) or wait (`H6:5257`).
- **Haiku requests more and fulfils more.** It fulfilled a larger share of item requests (47.6% against 27.5%). But
  its gives often went to the wrong agent (41 of 108).
- **Misunderstandings.** Haiku, `H6:6127`/`:6192`: Bob thanked Jill for wool that never arrived. In his next reply
  he asked her to retry but issued `!givePlayer("bob", …)` to himself. GPT-6-luna, `L6:11668`/`:11693`: Kate asked Jill for wool Jill had
  already given her.

## 7. Time and tokens

From `bot_*/token_usage.jsonl`. Cost uses the dashboard's prices (`research/dashboard/parse.mjs`: $0.10/M input,
$0.50/M output for both models, cached input at 10%). The 90% split is at 06:43 and 10:16.

| | GPT-6-luna | Haiku (to 47:10) |
|---|---|---|
| model-call records | 1,235 | 3,389 (whole run 28 failed: 14 connection, 13 prefill 400, 1 500) |
| input / output tokens | 5.36 M / 253 k (166 k reasoning) | 23.31 M / 528 k |
| cached share of input | 16.4% | 0% |
| input / output per call | 4,341 / 205 | 6,878 / 156 |
| input per call before 90% | 9,424 | 14,972 |
| mean latency | 5.69 s | 1.39 s |
| calls per agent-minute | 8.4 | 12.0 |
| share of agent-time waiting for the model | 79.9% | 27.8% |
| cost before / after 90% | $0.210 / $0.373 | $1.098 / $1.497 |
| total cost | $0.584 | $2.595 |
| net blocks gained after 90% | +55 | +37 |
| cost per final correct block | $0.00106 (551) | $0.00487 (533) |
| input tokens per final correct block | 9,730 | 43,734 |
| cost per 100 correct placements (data) | $0.07 | $0.22 |

**Token pie** (data, whole run, cost share):

| slice | GPT-6-luna | Haiku |
|---|---|---|
| Replies to teammates | $0.194 (33%), 377 calls | $1.130 (44%), 1,202 calls |
| Self-prompted turns | $0.152 (26%) | $0.782 (30%) |
| Memory summaries | $0.077 (13%), 299 calls | $0.303 (12%), 914 calls |
| Code writing | $0.084 (14%), 119 calls | $0.231 (9%), 174 calls |
| Discarded replies | $0.073 (13%), 137 calls | $0.107 (4%), 87 calls |
| Should-I-reply checks | $0.003 | $0.039, 51 calls |

**Where the time went** (`bot_*/actions.jsonl`, agent-seconds in each action type, out of 6 × wall time):

- GPT-6-luna: `!newAction` 21.8%, `!collectBlocks` 6.6%, `!givePlayer` 1.1%.
- Haiku: `!stay` 13.0%, `!newAction` 12.8%, `!collectBlocks` 12.1%, `!givePlayer` 2.9%.

GPT-6-luna was mostly waiting for its slow model (80%) and still built faster. Haiku's fast calls went into talk,
waiting, and mining its own build.

## 8. The decisive difference

**The smallest set of differences that explains the outcome:**

1. **A material loss Haiku could not recover from (09:11, `H6:7290-7291`), plus one stray block on level 1 (12:44,
   `H6:10747`).** Together they lower the reachable maximum to 540/552 = 97.8%. Haiku reached exactly that
   (`H6:32753`). GPT-6-luna lost nothing.
2. **A shared habit that turns any shortage into churn.** Both models use `!collectBlocks` on the build when short
   (`L6:4570`, `H6:5555`). With the colour conserved, the churn ends as soon as collecting pauses; GPT-6-luna went
   from 532 to 551 in 107 s. With a real deficit it cannot end, because every check shows a gap and every empty-handed
   agent is a potential collector (`H6:32767`).
3. **The organisation that made the loss likely.** Haiku pooled materials through 120 gives into busy receivers
   (§2). GPT-6-luna built from its own inventories, made 14 gives, and all its material came back.

**Evidence that the ceiling, not effort, decided it.** In its longest pause in removals, Haiku converged as fast as
GPT-6-luna did: 492 → 540 in 136 s. GPT-6-luna went 532 → 551 in 98-107 s. Same dynamics, different ceiling.

**What Haiku would have had to do, and when:**

- **09:12 (`H6:7359`).** Do not run `!collectBlocks` to "pick it back up". Stay idle or walk back to the drop, so the
  pickup mode can grab the stack, which was within reach. Its pickup mode was in fact starting at 13:00:14 when Jill's own
  `!givePlayer` interrupted it (`H6:7823`). She restated the stack's location at 13:00:41 and 13:00:43 (`H6:8351`,
  `H6:8394`). The window lasted about 5 minutes.
- **12:46 (`H6:10783`).** Andy saw the level-1 magenta. He needed to remove it, or run `!checkBlueprint` instead of
  the level-0 check.
- **From the start (`H6:453`).** Place own colours instead of funnelling them to Bob. That would have avoided most of
  the 108 give outcomes, 41 of which missed the receiver.
- **Any time after 12:44.** Count the team's orange (placed + held) against 58. That would have shown the gap could
  not close and stopped the self-mining. The 136-s pause shows how close the team got to its ceiling when it stopped.

**Harness and environment effects** (not model behaviour, though the model's reaction to them is):

- **Drop handling.**
  - A failed give leaves the items on the ground (`skills.js` `giveToPlayer`, `discard`), and Minecraft deletes them
    after 5 minutes.
  - The pickup mode runs only when the agent is idle (`modes.js` `item_collecting`, gated by `isIdle()` in
    `update()`). So a busy receiver never receives, and a giver's next command cancels its own pickup (`H6:7827`).
  - No command lets the model pick items up; the skill `pickupNearbyItems` is not exposed. The result line says "it is
    still on the ground near you" but not how to get it back or that it will vanish.
  - This harness design and the model's misuse of `!collectBlocks` together cost Haiku the run.
- **Bystander interception.** Six agents standing close together. 26 Haiku gives were picked up by a bystander, against
  3 for GPT-6-luna.
- **`skills.placeBlock` breaks blocks in the way.** Its docstring says it "Will fail if there is a block in the way"
  (`skills.js:788`), but it breaks the block and places (`skills.js:881-889`, "in the way at …" then `breakBlockAt`). This destroyed 14 correct yellow in
  GPT-6-luna's run (`L6:2711`, `L6:2388`) and started its yellow churn.
- **`!collectBlocks` and `!searchForBlock` don't distinguish blueprint blocks.** `!searchForBlock("orange_wool")`
  returned a block in the build (`H6:5526`). Collect results in this code counted blocks broken, not items received.
  With about 105 duplicate breaks, several agents were each told they had "Collected" the same block. The working
  tree now has a "Broke N; received …" fix.
- **`!checkBlueprintLevel(0)` cannot see level-1 strays.** Only `!checkBlueprint` lists them (`H6:16332`).
- **Haiku API failures.** 28 failed calls led to "My brain disconnected, try again." messages (e.g. `H6:690`). These
  are minor here.
- **No prompt caching for Anthropic.** Haiku's cached share is 0% against 16.4%. This affects cost only.
- **Mac sleep at 47:10.** Excluded. It does not change the conclusion: the ceiling was fixed long before.
- **Low confidence: model speed.** GPT-6-luna's slow calls (5.7 s) gave it fewer decisions per minute. That leaves
  fewer chances for a stray collect in the final window. I cannot separate this from chance with one run per model.

**Corrections to earlier profiles.** `research/profiling/dec02/haiku.md` names `F6:5555` (07:35) as the decisive moment.
Mining at 07:35 was reversible. The irreversible step was the unrecovered drop at 09:11 (`H6:7291`), together with the
level-1 block at 12:44. `research/profiling/dec02/gpt-luna.md` describes the yellow churn (195 placements, 223
removals, 07:30-23:05). By the block replay, the whole run has 273 correct yellow placements and 222 unique correct
yellow removals, and the last correct removal was at 22:35.

## Candidate fixes for what held Haiku back

These are proposals for review only; nothing has been built.

| label | fix | addresses |
|---|---|---|
| H | When a give is not received, have `giveToPlayer` pick its own stack back up before returning, or give a result that says where the stack is and that it vanishes after 5 minutes | the 09:11 loss (`H6:7291`) |
| H | Expose a pickup command (`pickupNearbyItems` already exists as a skill) | `tool_misread` (`H6:7359`) |
| H | Make delivery reliable: let the receiver's pickup mode run during an action when a give targets it, or have the giver wait until the receiver is idle | 41 of 108 Haiku gives missed the receiver |
| H | Truthful `!collectBlocks` result: say how many broken blocks were correct blueprint blocks and the score change (the working tree already reports "Broke N; received …") | `self_demolition` in both runs |
| H | `!checkBlueprintLevel(n)` adds one line when other levels have fixes, e.g. "level 1: 1 fix" | level-1 magenta (`H6:10788`) |
| H | Make `skills.placeBlock` match its docstring (fail on an occupied cell), or report that it broke a correct block | GPT-6-luna's 14 yellow (`L6:2388`) |
| H | Enable Anthropic prompt caching | Haiku cost only |
| E | Give inventories 1-2 spare blocks per colour, or stop dropped items from despawning near the build | the exact-size fragility that turned one dropped stack (plus one stray block) into a 97.8% ceiling |
| E | Protect placed blueprint blocks from `!collectBlocks` and from `!searchForBlock` results | churn in both runs |
| P | Separate condition: "place the colours you hold; do not mine the build; before collecting, compare team totals with the blueprint" | organisation and `no_material_accounting` |
