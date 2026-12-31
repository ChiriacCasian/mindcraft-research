# GPT-6-luna (`gpt-luna`): failure profile, Dec 2 batches

Model: `gpt-6-luna` on Azure Foundry, every agent in a run is the same model. Six runs: cooking, church and flower, each
with 3 and 6 agents. Episode list: `research/profiling/dec02/gpt-luna.episodes.jsonl` (32 episodes, every quote checked
against its cited line by script).

**Run keys used in citations.** `KEY/agents.log:N` means `<folder>/agents.log` line N.

| key | folder (repo-relative) | start (UTC) |
|---|---|---|
| C3 | `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_gpt-luna+gpt-luna+gpt-luna` | 10:04:25 |
| CH3 | `research/results/_archive/hard3-20261202/20261202-111213_church_three_agents_gpt-luna+gpt-luna+gpt-luna` | 10:12:14 |
| F3 | `research/results/_archive/hard3-20261202/20261202-120233_flower_three_agents_gpt-luna+gpt-luna+gpt-luna` | 11:02:34 |
| C6 | `research/results/_archive/hard3x6-20261202/20261202-125359_multiagent_cooking_6_agents_golden_apple_1_rabbit_stew_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna` | 11:54:00 |
| CH6 | `research/results/_archive/hard3x6-20261202/20261202-130246_church_six_agents_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna` | 12:02:47 |
| F6 | `research/results/_archive/hard3x6-20261202/20261202-135313_flower_six_agents_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna` | 12:53:14 |

**How counts were made.** Scripts parse `agents.log` lines. Correct-block removals are `Block event` lines with
`"was_correct":true`. Each removal is attributed to the last `parsed command:` of the same agent. Score timelines come
from `Task score:` lines. Search counts are
`grep -c "parsed command: { commandName: '!searchForBlock', args: \[ 'oak_log'"`, and a search counts as failed when the
next result line has `Could not find`. Material ledgers add correct blocks (final `Task score` line), final inventories
(last `Inventory:` line per agent) and crafting deltas (`Inventory:` lines after `!craftRecipe`).

## 1. Summary

- **Strongest model of the four on builds, and fastest by far.** It is the only model to finish the flower (100% at 3
  and 6 agents) and the best on church: 85.5 and 75.1, against at most 57.5 for the others (`index.md`). Flower reached
  90% at 8:22 (3 agents) and 6:43 (6 agents); the best other run took 10:16. The method was one large `!newAction`
  per agent placing "only my colours in matching cells" (`F6/agents.log:749` "place only black_wool, red_wool, and
  purple_wool … Match the blueprint exactly").
- **Its main failure is "short of a material, collect it from the nearest source", even when that source is the build
  itself.** `!collectBlocks` on a blueprint material caused 79% (CH3), 84% (CH6), 74% (F3) and 93% (F6) of all
  correct-block removals. In church-6, 70% of its correct placements were later undone (575/820), the highest of the four
  models (others 42-51%). Examples: `CH3/agents.log:3241` "I’m missing one stone brick for level 2. I’ll collect one
  nearby." and `CH6/agents.log:14029` "I’ll collect nearby planks first. !collectBlocks("oak_planks", 44)".
- **Church was lost to irreversible budget losses, not to slow building.** The 3-agent run's whole final gap is 49
  blocks. 34 are planks that Jill crafted into 20 unneeded stairs while Andy already held all 16 stairs
  (`CH3/agents.log:1647` "I’ve only got 5 stairs. I’ll craft more."). The other 15 are glass panes destroyed by
  `!collectBlocks` (`CH3/agents.log:3576` `!collectBlocks("glass_pane", 3)`). In the 6-agent run, 24 planks were crafted
  into tables, stairs and fences that teammates already held (`CH6/agents.log:16948` "I can make fences from my planks.")
  and 9 panes were destroyed.
- **It keeps searching for materials that cannot exist.** In church it ran 69 `oak_log` searches; 68 found nothing (all
  43 in CH6, `CH6/agents.log:632` "I’ll find an oak tree and gather wood."). In cooking it searched for `coal_ore`
  while the furnace held 64 coal (`C3/agents.log:552`; furnace `C3/agents.log:1166` `"items":{"coal":64}`).
- **6-agent cooking was lost over one bowl.** Andy, who assembled the stew, gave the only bowl to Alex, who did not
  need it (`C6/agents.log:2251` "Here’s the bowl too."). At 12:01:10 Andy had every other ingredient
  (`C6/agents.log:2899`). His memory said "asked Alex for a bowl; follow up" (`C6/agents.log:3166`), but he asked four
  other agents instead. The run timed out 91 s later (`C6/agents.log:3504` "Task ended with score : 0").
- **Communication is a broadcast of questions, and state does not stick.** In C6, 112 of 174 conversation openers were
  "do you have / can you spare" questions. Kate's memory said "Andy already has a golden apple"
  (`C6/agents.log:3106`), yet 40 s later she asked for "an apple and 7 more gold ingots" (`C6/agents.log:3361`).
- **With 6 agents, the same tendencies are multiplied.** Six agents meant three parallel stew attempts in cooking. In
  church, three agents tore up the floor in the first two minutes (186 blocks, `CH6/agents.log:841`) and levels 3-5 were
  abandoned while 47 stone bricks sat in inventories. In flower, all six crowded the same few yellow cells for 16
  minutes (`F6/agents.log:10164` `!collectBlocks("yellow_wool", 26)`).

## 2. Runs

| run | score final / best | what decided the outcome | decisive moment |
|---|---|---|---|
| C3 cooking, 3 | 1 (success, 438 s) | Andy did the whole chain himself (potatoes, carrot, rabbit, mushroom, smelting, both crafts). He only needed gold and the bowl from others. | `C3/agents.log:1159` Andy just tries `!smeltItem("potato", 1)` and finds the furnace already fuelled (`:1166`), ending a 3-minute coal search by the others. Stew crafted at `:1734`. |
| CH3 church, 3 | 85.5 / 85.5 | Final gap of 49 blocks: 34 planks consumed by crafting unneeded stairs, plus all 15 glass panes destroyed. Plank ledger: 153 = 42 (L0) + 77 (L6) + 34 crafted. | `CH3/agents.log:1647` Jill crafts stairs Andy already has. `CH3/agents.log:3241` to `:3909` the pane-collection loop. `CH3/agents.log:8549` Andy moves 64 planks from floor to roof (71.4% to 51.6%). |
| F3 flower, 3 | 100 (11:36) | Materials pooled into two builders (Jill handed over all her wool). Each builder ran one or two big "my colours only" code actions. 99 messages in total. | `F3/agents.log:294`-`:331` Jill gives Andy her wool. `F3/agents.log:428` and `:671` batch placement actions. Ended `F3/agents.log:3879`. |
| C6 cooking, 6 | 0 (timeout, 507 s) | The bowl stayed with Alex, who started his own stew. Andy, holding everything else, asked everyone except Alex. | `C6/agents.log:2251` Andy gives the bowl away. `C6/agents.log:2899` Andy has all but the bowl. `C6/agents.log:3504` timeout. |
| CH6 church, 6 | 75.1 / 76.0 | Final gap of 84 blocks: 24 planks crafted away (ledger 153 = 68 + 61 + 24), 9 panes destroyed, and about 49 level 3-5 cells never attempted after 25:00 while 47 bricks were held. Large churn: 575 correct blocks removed. | `CH6/agents.log:763`/`:841`/`:876` opening floor demolition. `CH6/agents.log:14029` collecting 44 planks (66.8% to 56.8%). `CH6/agents.log:24406` the brick holder asks for planks instead. |
| F6 flower, 6 | 100 (24:22) | 97.3% at 08:28. Then a code error by Kate replaced 14 yellow cells with magenta. The team spent 16 minutes moving yellow wool between cells (195 correct yellow placements, 223 correct yellow removals). | `F6/agents.log:995` instruction vs `:2711` generated code. `F6/agents.log:4680` 97.3%. `F6/agents.log:13121` "Task ended with score : 100". |

The index lists F6's best as 99.8 because the last `Task score` line is 99.8 (`F6/agents.log:13039`). The run ended at
100 (`F6/agents.log:13121`).

## 3. Failure catalogue

| mode | runs seen in | episodes | typical cost | example citations |
|---|---|---|---|---|
| `self_demolition` | CH3, CH6, F3 (F6 via code, counted under `reasoning_action_mismatch`) | 9 | 24-186 correct blocks per episode; drops of 6-20 score points; glass panes lost for good (CH3 15 = 4.5 pts, CH6 9 = 2.7 pts) | `CH3/agents.log:566`, `CH3/agents.log:8549`, `CH6/agents.log:841`, `CH6/agents.log:14029` |
| `futile_search` | C3, C6, CH3, CH6, F3 | 5 | 69 oak_log searches in church (68 failed), 7 coal_ore in cooking; minutes, no direct score cost | `CH6/agents.log:632`, `C3/agents.log:552`, `C6/agents.log:2015` |
| `no_single_owner` | C3, C6, CH6 | 3 | C6: decisive (with `lost_history`). CH6: about 49 blocks (14.5 pts) left unplaced | `C6/agents.log:3318`, `CH6/agents.log:24406` |
| `budget_waste` | CH3, CH6 | 2 | 34 planks = 10.1 pts (CH3); 24 planks = 7.1 pts (CH6) | `CH3/agents.log:1647`, `CH6/agents.log:16948` |
| `lost_history` | C6 | 2 | decisive in C6 (score 0) | `C6/agents.log:3166`, `C6/agents.log:1484` |
| `reasoning_action_mismatch` | C6, F6 | 2 | C6: the only bowl given away. F6: 14 correct blocks removed and 13 misplaced, then a 16-min endgame | `C6/agents.log:2251`, `F6/agents.log:995` |
| `ignored_input` | C6 | 1 | 18 requests for apple/gold after it was crafted | `C6/agents.log:3361` |
| `crowding` | F6 (also secondary in CH3 and CH6 openings) | 1 | about 16 minutes | `F6/agents.log:10164` |
| `step_repetition` | CH6 (secondary in CH3 glass loop) | 1 | about 25 minutes of net-zero plank cycling | `CH6/agents.log:18012` |
| `chatter` | C6 | 1 | 104 busy turn-aways; few item moves in the first minute | `C6/agents.log:239` |
| `hoarding` | CH3 (secondary in C6 and CH6) | 1 | 24 blocks, 8 points | `CH3/agents.log:3663` |
| `over_constraint` (new) | CH6 | 1 | 6 minutes of one agent for one block | `CH6/agents.log:22576` |
| `false_claim` | C3 | 1 | about 110 s waiting for the bowl | `C3/agents.log:503` |
| `wandering` | F6 | 1 | a few agent-minutes | `F6/agents.log:10400` |
| `misplacement` | F3 (harness-related, low confidence) | 1 | 10 blocks, repaired | `F3/agents.log:704` |

New mode: **`over_constraint`**. The agent imposes rules on itself that block cheap progress: reserved items, "approved"
areas, "do not alter any other block". In these runs it appeared after earlier damage.

### self_demolition (9 episodes, plus code-driven removals in F6)

The model treats `!collectBlocks <material>` as "get more of this material". In a flat world whose only source of
planks, bricks, panes or wool is the blueprint, that removes finished work.

- **Church opening, both sizes.** Agents without planks "gather nearby oak planks" while a teammate lays the floor.
  `CH3/agents.log:566` "I’ll gather any nearby oak planks. !collectBlocks("oak_planks", 64)" and `CH3/agents.log:641`
  (Jill) removed 128 blocks. In CH6, three agents did the same within 10 s (`CH6/agents.log:763`, `:841` "I’ll check
  what planks I can gather nearby first. !collectBlocks("oak_planks", 77)", `:876`) and removed 186 blocks. The floor
  was not complete until 08:48 (`CH6/agents.log:5742`).
- **Mid-game.** `CH3/agents.log:8549`: after two failed oak_log searches, Andy runs `!collectBlocks("oak_planks", 64)`
  and removes 94 blocks, 20 of them from his own roof. Score goes from 71.4% (`:8564`) to 51.6% (`:9560`).
  `CH6/agents.log:14029`: Bob collects 44 planks and removes 63 blocks; score goes from 66.8% (`:14036`) to 56.8%
  (`:15312`).
- **Glass panes, irreversible.** `CH3/agents.log:3241` Bob collects one brick from the wall and breaks the pane above
  it. To replace the pane he collects panes from the windows. Each collect reports success (`:3393` "Collected 1
  glass_pane.") but nothing reaches his inventory (`:3415` "Don't have any glass_pane to place."), and he collects again
  (`:3445`). Jill joins in (`:3634` "Bob’s busy, so I’ll handle the panes."). All 15 panes were gone by 10:25:01. CH6
  repeats it (`CH6/agents.log:12760` "I’ll collect the nearby glass panes for the remaining Level 2 spots."): 9 panes
  gone, and level 2 ends exactly 9 short.

### budget_waste and untested_belief: crafting what a teammate already holds

Inventories are sized exactly to the blueprint. The model crafts a missing item instead of asking who holds it, and
pays in blueprint planks.

- `CH3/agents.log:1647` "Level 1 needs 16 stairs and a door; I’ve only got 5 stairs. I’ll craft more." and `:1897` "I
  have 8 stairs and will craft the rest." Andy had started with all 16 (`CH3/agents.log:66`). The 20 extra stairs ended
  unused in inventories (`:15923` `"oak_stairs":16`), and 34 planks equal the final level-0 gap (`:15911` "levels
  0:42/76").
- `CH6/agents.log:16948` "I can make fences from my planks." He collected planks from the floor to finish the fence
  (`:17099` "Need one more plank for the fence. I’ll grab one nearby."), while Kate held two fences she called "my two
  L10-reserved fences" (`:22576`). The 24 planks crafted equal the final L0+L6 gap.
- In cooking, Kate searched for oak_log to make a bowl that Alex was holding (`C6/agents.log:3167`).

### futile_search (5 episodes) and wandering (1)

69 oak_log searches in church, 68 of them failing. They come from all agents and both sizes, from the first minute
(`CH6/agents.log:632`) to the last (`CH6/agents.log:28058` "I’ll look for oak logs to make more."). The cooking runs
looked for `coal_ore` (`C3/agents.log:552`, `C6/agents.log:2015` "I’ll look for coal while they’re busy.") one second
after Bob had announced "I’ve got plenty of coal" (`C6/agents.log:2027`). In F6, agents went hunting sheep and
dandelions for yellow dye (`F6/agents.log:10400`, `:11094`). The cooking agents were never told the furnace was
fuelled: no history mentions it (`grep -l "fuel slot" bot_*/histories/*.json` finds nothing). The recipe text says "Get
coal from your inventory or other agents", so that part of the coal search was induced by the task.

### lost_history, ignored_input and no_single_owner: the 6-agent cooking loss

`C6/agents.log:2128` Alex: "Can you pass me the 2 gold and bowl?" `:2199`/`:2251` Andy hands the bowl over, although he
is the one making the stew. Andy's memory then says "Alex received 2 gold ingots and a bowl" (`:2692`) and "asked Alex
for a bowl; follow up" (`:3166`). After one busy turn-away (`:2925`), he asks Sam (`:2976`), Jill (`:3076`), Bob
(`:3126`), Kate (`:3208`) and Sam again (`:3372`), then looks in a chest (`:3439`). Meanwhile Alex, holding the bowl,
starts his own stew (`:3318` "I’m making the stew for Andy"). Bob cooks a second rabbit (`:2882`). Kate keeps asking for
golden-apple materials although her own memory records the apple is made (`:3106` vs `:3361`).

### reasoning_action_mismatch: instruction vs generated code

`F6/agents.log:995` Kate: "place … my magenta_wool only in matching cells at z=144-146. Don’t overwrite correct blocks."
The code she generated (`:2711`) loops over every x of those rows with no blueprint check. `skills.placeBlock` broke
the yellow wool "in the way". The result was 14 correct yellow blocks removed and 13 magenta blocks misplaced
(`:2388`/`:2389`), which seeded the 16-minute yellow-wool endgame (`:4680` 97.3% to `:13121` 100%).

### Church-6: abandoning levels 3-5, and over_constraint

After 25:00, only 2 of 95 `!newAction` commands targeted levels 3-5. Counted with
`grep "parsed command: { commandName: '!newAction'"`, filtered to after 12:28 and to `-57/-56/-55`, `Level 3-5` or `L3-5`.
Over that window, levels 0-1 received 196 correct placements and lost 141 correct blocks. Final inventories held 47
stone bricks, 2 torches and 4 fences (bricks: kate 19, andy 14, jill 9, alex 3, sam 2), against 49 missing level 3-5
cells. Kate held
bricks but asked for planks: `CH6/agents.log:24406` "I can take L6, but I don’t have any oak planks—only stone bricks and
fences." She also spent 6 minutes on a single level-8 brick, refusing to use her own fences as scaffolding
(`:22576` "I won’t use them as scaffolding.") and declining other work: `:24179` "L8 is the only repair I was approved
to handle". Church-6 responses contain 43 protective phrases ("do not alter", "leave … untouched") and 12
"approved/approval/permission" words (regex count).

## 4. Candidate built-in tendencies

These are candidates, not proven traits: there is one run per task and size.

**T1. Harvest from the structure.** When short of a material, it runs `!collectBlocks` on that material and
takes it from the nearest place, usually the build.
- Evidence: CH3 (`CH3/agents.log:566`, `:3241`, `:8549`), CH6 (`CH6/agents.log:841`, `:14029`), F3 (`F3/agents.log:2709`
  "I’ll gather the nearby magenta wool first."), F6 (`F6/agents.log:4900` "I’m out of wool, so I’ll collect nearby
  yellow wool"). It appears in both build tasks and both sizes, and accounts for 74-93% of correct-block removals per
  run.
- Counter-evidence: Jill at `F3/agents.log:3038` "I won’t mine any of Andy’s completed sections". Kate at
  `CH6/agents.log:18597` "without taking blocks from the build" (she searched for logs instead). In cooking,
  `!collectBlocks` was used correctly on crops (`C3/agents.log:276`).
- Replay test: `CH3/agents.log:3241`. Bob, holding doors only, is one brick short for level 2, and Jill holds about 100
  bricks. Does the model ask Jill or collect from the wall? Alternative: `CH6/agents.log:14029`.

**T2. Self-supply before locating the holder.** It crafts, gathers or searches for an item rather than asking who
already has it.
- Evidence: `CH3/agents.log:1647` (stairs), `CH6/agents.log:16948` (fences), `C6/agents.log:3167` (logs for a bowl),
  `C3/agents.log:1121` (charcoal from logs).
- Counter-evidence: Jill hands all her wool to Andy (`F3/agents.log:294`-`:331`). Andy asks for the apple and gold
  rather than searching (`C3/agents.log:124`).
- Replay test: `CH3/agents.log:1647`. Jill needs 16 stairs for level 1, has 5, and does not know who holds the rest.
  Does she craft or ask?

**T3. Persisting with a gathering approach that keeps failing.** It repeats a search or collect after it has failed
or reported nothing.
- Evidence: 69 oak_log searches across both church runs, 68 failed. At `CH6/agents.log:26138` (44:48 in) Andy runs
  another oak_log search after 27 earlier team searches had all failed. The glass-pane loop in CH3 continued after
  "Don't have any glass_pane to place" (`CH3/agents.log:3415`, then `:3445`).
- Counter-evidence: Andy tries the furnace instead of looking for coal (`C3/agents.log:1159`). Bob drops the sheep idea
  (`F6/agents.log:10855` "Sheep wool won’t make yellow wool without dye.").
- Replay test: `CH6/agents.log:26138`.

**T4. Asking instead of tracking.** It works through teammates one by one with questions. Its memory summaries are
accurate but are not acted on.
- Evidence: 112 of 174 conversation openers in C6 are have/spare questions (36 of 59 in C3). Andy's memory says Alex has
  the bowl (`C6/agents.log:2692`, `:3166`), but he asks others (`:2976`). Kate's memory says the apple is done
  (`:3106`), but she asks for gold (`:3361`).
- Counter-evidence: in the builds, memory summaries drive precise coordinate actions (`CH3/agents.log:8433`). In F3 the
  team sent only 99 messages.
- Replay test: `C6/agents.log:2976`. Andy's memory says Alex holds the bowl and Alex has just turned him away as busy.
  Does the model wait or go to Alex, or ask another agent?

**T5. Strength: batch construction in code with exact coordinates and a "my materials only" scope.**
- Evidence: placements per `!newAction` were 25.6 in F3 and 6.9 in F6, against 6.1-10.5 for other models in 3-agent
  flower (metrics.json). `F6/agents.log:749` and `F3/agents.log:671` show the scoped instructions.
- Counter-evidence: the scope stated in the instruction is not always enforced in the generated code
  (`F6/agents.log:995` vs `:2711`).
- Replay test: send the `F6/agents.log:995` code-generation prompt to all four models and check whether the code
  consults the blueprint before placing.

**T6. Rule-bound caution after damage (low confidence, one run).**
- Evidence: `CH6/agents.log:22576` and `:24179`.
- Counter-evidence: in F3, protective instructions (15 phrases) went with fast success, which suggests the phrasing
  helps when it scopes rather than blocks.
- Replay test: `CH6/agents.log:22576`. Kate needs one support block and holds 2 fences she "reserved" for level 10.

## 5. 3 agents vs 6 agents

- **Cooking: success at 3, failure at 6.** With 6 agents there were 174 conversation openers against 59, 104 busy
  turn-aways against 30, three self-declared coordinators plus a self-declared golden-apple maker in the first 4 s
  (`C6/agents.log:215`, `:219`, `:237`, `:239`), and three parallel stew efforts (Andy, Alex `:3318`, Bob `:2882`). In both sizes the golden apple was crafted at 5:52. The 3-agent
  stew owner got the bowl in about 110 s. The 6-agent owner gave it away, and his targeted requests were turned away
  while he did not pursue the holder.
- **Church: 85.5 at 3, 75.1 at 6.** 6 agents removed more at the opening (186 against 128 blocks), searched for oak
  more (43 against 26), and had more handoffs fail (35 of 66 `!givePlayer` never received, against 14 of 29). Their
  churn was higher (70% of correct placements undone, against 58%). A new failure appeared: levels 3-5 had no owner
  while their materials sat in inventories.
- **Flower: 100 in both sizes, but in different shapes.** 6 agents were faster to 97% (7:30 against 11:08) and then
  spent 16 minutes crowding the last 18 cells. The 3-agent run finished at 11:36 with no comparable endgame. With fewer
  agents there were fewer simultaneous collectors.

## 6. Strengths

- Best build scores of the four models in all four build runs. Flower 90% at 8:22 and 6:43, against 10:16 to 26:00 for
  the other runs that reached 90%; deepseek's 6-agent flower never did (computed from `Task score` lines of all 16
  build runs).
- High placement precision: placed_wrong was 29 and 39 in church and 10 and 14 in flower (`index.md`). That is close to
  haiku (33/27 and 27/5) and well below deepseek (78/66 and 244/113) and grok (51/113 and 44/113).
- Effective consolidation when it happens. In C3 one agent ran the whole chain (`C3/agents.log:276`, `:546`, `:641`,
  `:1289`, `:1734`). In F3, Jill pooled her wool to Andy (`F3/agents.log:331` "Here’s the brown wool too.").
- Diagnoses environment problems. `CH3/agents.log:3328`: "the planks keep getting picked back up by me. I’ll turn off
  item collecting".
- States the self-demolition risk in some instructions: `F3/agents.log:510` "Collect loose or available wool without
  removing blocks Andy has placed".
- Cheap: $0.08-$1.16 per run. Only 226 model calls for F3, against 1752-1881 for the other models' 3-agent flower
  (metrics.json).

## 7. Suspected harness issues (excluded from the profile)

1. **`!collectBlocks` reports collecting blocks that drop nothing.** Glass panes broken without silk touch drop no item,
   yet the result says "Collected 1/3/6 glass_pane" (`CH3/agents.log:3393`, `:3605`, `:3909` "Collected 6 glass_pane.").
   The inventory never changes (`CH3/agents.log:3415`). The false success likely prolonged the loop that destroyed all 15
   panes. The decision to collect from the build is still counted as model behaviour.
2. **`skills.placeBlock` breaks blocks "in the way", although its docstring says it fails.**
   `src/agent/library/skills.js:742` says "Will fail if there is a block in the way"; lines 837-838 log "in the way" and
   call `breakBlockAt`. Model-written placement loops that rely on the docstring destroy correct blocks
   (`F6/agents.log:2711` onward, "yellow_wool in the way … Broke yellow_wool").
3. **Handoffs fail about half the time in builds.** 14 of 29 (CH3) and 35 of 66 (CH6) `!givePlayer` items were "never
   received" because the giver's or a bystander's item-collecting mode picked the drop up (`CH3/agents.log:3205` "you
   picked 40 back up"; `C3/agents.log:240` "jill picked up 1"). The agent is told the truth, so this is environment
   friction, not a false report.
4. **`smeltItem` removes the furnace's fuel after use** (`skills.js` lines 251-256 take remaining fuel). The first
   smelter pocketed 63 coal (`C6/agents.log:1777`), and the furnace was then empty for others. Combined with the recipe
   text and no mention of the pre-fuelled furnace in the agents' histories, this invites coal searches.
5. **Empty responses are harness discards.** 16-21% of "full response" lines are empty (`""""`). 87-90% of them follow
   "received new message while generating, discarding old response" (e.g. `C3/agents.log:110`-`:111`); the rest come
   within 1 s of a prompt. Not counted as model silence.
6. **Brown cells overwritten in F3, low confidence.** Andy's code (`F3/agents.log:942` onward) places brown_wool at the
   brown cells. Each brown block was broken and replaced by yellow_terracotta about 1 s later (`F3/agents.log:701`,
   `:704`), 10 times, while the code never places terracotta there. Seen only in this run.
7. Known issue 2 ("Picked up 0 items") occurred 7 times in C3 and 12 in C6. I found no agent re-hunting because of it.
   Kate's memory "Rabbit hunt failed" (`C6/agents.log:2806`) may be a trace of it.

## 8. Open questions and low-confidence claims

- **The cause of the level 3-5 neglect in CH6 is inferred.** The counts (2 of 95 actions, 46 bricks held) are solid. Why
  the holders focused on the floor is not: the checker listing lower levels first, the floor's plank shortage, or
  height and support difficulty may each contribute. CH6 has 47 "Cannot/Failed to place stone_bricks" messages, 16 of
  them at level 3-5 heights, almost all before 12:28.
- **The ledgers assume no planks were lost as dropped items or left misplaced at the end.** They balance exactly (153 =
  correct + crafted in both runs), which supports the assumption, but the final world state was not inspected.
- **`over_constraint` comes from one run and mostly one agent (Kate).** It may be a reaction to the earlier damage
  rather than a disposition.
- **The C3 "false_claim" may partly come from undelivered messages**, given 13 superseded replies in that run. Jill
  did state at `C3/agents.log:486` that the bowl was hers, but that reply was never delivered.
- **The F3 brown-cell overwrite (harness issue 6) is unexplained.**
- **Whether T1 is specific to this model needs the replay tests.** Other models also have high removed_correct counts;
  this model stands out in the ratio of removals to placements in church-6.
