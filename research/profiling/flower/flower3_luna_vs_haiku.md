# Flower, 3 agents: GPT-6-luna vs Haiku (Dec 2 runs)

Same task (`flower_three_agents`, `research/tasks/hard3.json`), same code (git 882a3fa), same starting inventories,
separate Minecraft servers (ports 55920 and 55919, line 2 of each log), started 8 s apart. Only the model differs.

| alias | run folder (repo-relative; `agents.log` inside) | start (UTC) | result |
|---|---|---|---|
| FL | `research/results/_archive/hard3-20261202/20261202-120233_flower_three_agents_gpt-luna+gpt-luna+gpt-luna` | 11:02:34 | 100% at 11:36, 679 s |
| FH | `research/results/_archive/hard3-20261202/20261202-120225_flower_three_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5` | 11:02:26 | best 99.8% at 17:46, final 97.1% at timeout (3006 s) |

`FL:123` = line 123 of FL's `agents.log`. mm:ss are measured from `run_config.json` `started`, as in `data.json`.
Shared numbers (calls, tokens, cost, metrics, per-minute timeline) are from `research/profiling/flower/data.json`
(keys `luna_3`, `haiku_3`).

**How counts were made.** Small scripts (kept outside the repo) over `agents.log`:
- Block counts: every `Block event:` line, attributed to the agent's last `parsed command:` line. "Unique" removals merge
  the same block broken by two agents in the same second (5 such duplicates in FH, 0 in FL).
- World state at time t: replay `Block event` place/break lines up to t over the blueprint. The replay reproduces the
  logged scores exactly (FH final: 540 correct + 5 stray = 540/556 = 97.122%; FL final 551/551).
- Purple ledger: replayed world state + the last `Inventory:` line of each agent, per minute. It is conserved at 73 ±1
  (inventory lines lag by about a second) for the whole FH run.
- Command counts: `grep -c "parsed command: { commandName: '!x'"`; action durations: `bot_*/actions.jsonl` (end - start).
- Message topics: `[main] a sending message to b:` lines, excluding `(auto)` and empty ones; first line of each message.

**Task facts (checked).** The blueprint has two levels. Level 0 (y=-60, origin -124,-60,133) is a 29x19 picture of 551
blocks; level 1 (y=-59) is all air. Inventories hold exactly the 551 blocks (purple 73 = 73 purple cells). A
7-wide yellow "stem" (x -111..-105) runs through the red, magenta and purple rows (z 142-148). The score is
`correct / (551 + blocks standing in air cells)`, so every stray block on level 1 both costs a cell and raises the
denominator (`construction_tasks.js` `validate()`, `explainLevelDifference()`).

## Summary

- **The decisive moment is FH 18:34.** At 17:46 Haiku had 550/551 (`FH:8776` "levels 0:550/551"). The missing cell was
  purple at (-112,-60,147), and the last purple wool existed: Jill gave it to Bob (`FH:8925` "Sending my purple to Bob
  for his spot."). Bob walked "to" the cell (`FH:9039` "You have reached at -112, -60, 147.") and used `!placeHere`
  (`FH:9052`). The block landed on level 1 (`FH:9064` `"x":-111,"y":-59,"z":147 ... "expected":"air"`). His fix,
  `!collectBlocks("purple_wool", 1)` (`FH:9085` "I'll grab the misplaced wool back"), mined a correct purple instead
  (`FH:9097` `"x":-114,"y":-60,"z":147 ... "was_correct":true`). From then on the 73 purple could no longer cover the 73
  purple cells. Level-1 strays grew to 5 and were never cleared (final replay).
- **GPT-6-luna never placed by hand.** It used 0 `!placeHere` against Haiku's 15 (data.json `cmd_counts`). Every one
  of its 23 `!newAction` calls named exact coordinates or blueprint runs, and it closed the last gaps the same way
  (`FL:3807` "Place blue_wool at (-117,-60,151), ... only if each spot is air."), reaching 100% at 11:36 (`FL:3878`).
- **Both models mined the build; only Haiku failed to put it back.** Luna's Bob removed 28 correct blocks
  (`FL:2842` "I don’t have any blue wool yet; I’ll gather it ... !collectBlocks("blue_wool", 20)"). All 28 cells were refilled by
  coordinate code by 11:36. Haiku removed 189 unique correct blocks, 166 of them after its best score, mostly
  through 40 `!collectBlocks("purple_wool")` calls (`FH:16249` "Purple wool is right here under me, so I'll mine some
  instead of hunting dye.").
- **Bulk phase: Luna had two builders, Haiku one.** By 90%, Luna's Andy and Bob had placed 259 and 235 blocks. By its
  90%, Haiku's Jill had placed 420 of 521. Andy gave everything away and then hunted sheep from 02:17 to 17:48 (`FH:781`
  "Try asking bob, or I can go look for sheep to shear."), placing nothing between 01:14 and 20:42. 50% came at
  4:53 vs 6:42, and 90% at 8:22 vs 15:37 (`FL:1655`, `FL:2853`, `FH:2909`, `FH:7922`).
- **Haiku wrote row fills from an imagined layout; Luna transcribed the blueprint.** Bob's code filled "X -123..-95 ...
  Z 147..149 (87 blocks)" (`FH:2042`) and put 7 purple on the yellow stem (`FH:2200`). Those 7 purple stayed there for
  12 min while every check listed them (`FH:4859` "replace purple_wool->yellow_wool x7, place purple_wool x7"). Bob
  instead asked for purple and then hunted dye (`FH:4881`, `FH:7598` "Purple dye can be crafted from blue dye and red
  dye."). Luna's Bob coded the exact runs (`bot_bob/action-code/0.js`: `addRuns('purple_wool', 147, [[1,12],[20,29]])`).
- **Haiku cost 7.9x more and ran 4.4x longer (50.1 vs 11.6 min) without finishing, although each call was 4x faster.** Luna: 226 calls, 1.55M input
  tokens, $0.16, 5.9 s per call. Haiku: 1,881 calls, 11.26M input tokens, $1.27, 1.5 s per call (data.json). Haiku spent
  $0.61 to reach its best score and $0.66 more afterwards while the score fell 2.7 points (`token_usage.jsonl`, cut at
  17:46).
- **Harness effects made Haiku's mistakes easier to make, but they are not the cause.** `!goToCoordinates` echoes the
  target as "reached" when the bot is up to `closeness`+1 blocks away. Bob was told he had reached (-112,-60,147)
  (`FH:9039`) but stood in cell (-111,-59,147), the cell `!placeHere` then used (`FH:9067`).
  `!collectBlocks` cannot target one block and does not say which block it took (`FH:21219` "Got one. Next stray is at
  -111, -59, 148" after mining a correct block, `FH:21190`). Level checks never show strays on other levels. Luna was hit
  by a code-injection bug that turned `if/else` into "always else" and overwrote all 10 brown cells (`FL:701`/`FL:704`).

## 1. Timeline

| milestone | GPT-6-luna | Haiku |
|---|---|---|
| first correct block | 01:43 Bob (`FL:405`) | 01:11 Andy (`FH:441`) |
| 50% | 04:53 (`FL:1655`) | 06:42 (`FH:2909`) |
| 90% | 08:22 (`FL:2853`) | 15:37 (`FH:7922`) |
| best | 100% at 11:36 (`FL:3878`) | 99.8% (550/551) at 17:46 (`FH:8776`) |
| final | 100% (`FL:3879` "Task ended with score : 100") | 97.1% = 540/556 (`FH:25305`) |

Score at the end of selected minutes (data.json `timeline_per_minute`):

| min | 2 | 4 | 6 | 8 | 9 | 10 | 11 | 12 | 14 | 15 | 17 | 20 | 25 | 28 | 30 | 34 | 40 | 45 | 50 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Luna | 15.8 | 53.4 | 77.5 | 91.7 | 94.9 | 96.7 | 100 | | | | | | | | | | | | |
| Haiku | 13.1 | 32.1 | 54.4 | 74.4 | 77.9 | 75.3 | 77.9 | 84.4 | 84.4 | 94.4 | 99.8 | 98.9 | 98.9 | 96.8 | 93.9 | 98.0 | 97.5 | 98.2 | 97.1 |

Longest stretches without a new best (from `Task score` lines): Luna 64 s at the start (00:39-01:43), then never more
than 48 s. Haiku had 145 s (09:39-12:04, `FH:4047`-`FH:6172`) and 148 s (12:42-15:10, `FH:6501`-`FH:7803`), and then
33 min after its best.

**Where the runs diverged.** There are three steps.
1. **Minutes 3-4 (bulk speed).** Luna placed 156 correct blocks in minute 4 alone (data.json), with two code builders
   running in parallel. Haiku placed 71, almost all by Jill. Haiku was about 2 min behind at 50%.
2. **Minutes 9-15 (stalls).** Luna went from 92% to 100%. Haiku went from 77.9% to 94.4% with two stalls. In the first
   (09:39-12:04), Jill's `!collectBlocks("red_wool")` "off the ground" mined 20 correct red (`FH:4089`, score 78.2 to
   75.3), and her row fills overwrote the yellow stem twice. In the second (12:42-15:10), the only builder spent her turns
   handing 5 magenta to idle Andy (`FH:6738`, give failed `FH:6840`), while Bob and Andy searched for dye.
3. **18:34 (terminal).** The last purple went to level 1 (`FH:9064`). After that, Haiku never held 550 correct again.

**Regressions.** Luna had two small dips: the harness-caused brown overwrite (02:41-03:12, 10 blocks, `FL:701`-`FL:884`)
and Bob's collect (07:54-09:09, 28 blocks). Neither lowered the best score for long. Haiku's are larger:
- 09:54-10:30, red collect: 78.2 to 75.3 (`FH:4146`, `FH:4240`).
- 18:34-28:00: 547-550 correct with 1-2 strays.
- 28:04-30:43, purple churn: 98.9 down to 93.5 (`FH:17348` "93.51351351351352%").
- 31:00-50:16: oscillation between 94.6 and 98.2, ending at 97.1.

## 2. Organisation

**Who did what** (data.json `per_agent`; placements and removals from `Block event` lines; gives = `!givePlayer` commands):

| | placed ok | placed wrong | correct removed | `!givePlayer` | msgs sent | role in practice |
|---|---|---|---|---|---|---|
| Luna Andy | 308 | 10 (harness bug) | 10 (same bug) | 0 | 21 | builder: terracotta, green, yellow, blue, magenta |
| Luna Jill | 19 | 0 | 0 | 3 | 56 | gave her wool away, then checker and fixer |
| Luna Bob | 262 | 0 | 28 | 1 | 22 | builder: black, red, purple, orange; endgame refills |
| Haiku Andy | 94 | 1 | 46 | 18 | 320 | gave everything away by 01:52, sheep and dye hunt until 17:48, then the purple churn |
| Haiku Jill | 478 | 17 | 118 | 16 | 249 | main builder (420 of the 521 correct placements before 90%) |
| Haiku Bob | 163 | 9 | 30 | 22 | 375 | purple and blue builder; dye hunt 14:30-28:30 |

**Pooling.**
- *Luna.* Jill pooled into Andy within 13 s (`FL:294`, `FL:310`, `FL:331` "Here’s the brown wool too."). Her orange
  went to Bob by accident, and Bob placed it: `FL:305` "Failed to give orange_wool to andy, it was never received: bob
  picked up 58." Bob kept his own colours and started at 00:59 (`FL:274` "Place every black_wool, red_wool, and
  purple_wool block required by the blueprint using my inventory."). The result was two builders with complementary
  colours, both working by 02:09.
- *Haiku.* Andy shipped his whole inventory to Jill: 88 terracotta, 87 blue, 10 green and 49 yellow between 00:38 and
  01:52 (`FH:244`, `FH:456` "Sending what I have. !givePlayer("jill", "blue_wool", 87)"). He then had nothing to build
  with. Bob spent 00:59-04:52 trying to hand black, red and purple to Jill. He was turned away while others were in
  conversation ("Both of them are tied up. I'll try again in a bit.", `FH:702`) and his drops were not picked up
  (`FH:1062` "Looks like the wool is dropping on the ground instead of transferring"). He placed his first block at 05:04.
  Haiku issued 56 `!givePlayer` commands; I classified about 21 results as failed or partial ("never received", "still on
  the ground", "too close"; first result line after each give). Luna issued 4, and 1 went to a bystander.

**Blueprint use.**
- Luna's two builders each read the full level matrix once (`!getBlueprintLevel(0)`, `FL:154` Bob, `FL:206` Andy) and
  transcribed it into code (section 3). All three ran 26 `!checkBlueprintLevel` and 1 `!checkBlueprint` in 11.6 min.
- Haiku ran 156 `!checkBlueprintLevel` (all with argument 0 after 01:31) and 5 `!checkBlueprint`; Jill, the main builder,
  never called `!getBlueprintLevel`. Haiku checked often but acted on the checks less precisely (sections 3 and 4).
- Haiku's level-1 belief went stale. "Level 1 is done" (`FH:333`, 00:52, true then) stayed in Bob's memory to the last
  minute (`FH:25120` "L1 done."), while 1-5 strays stood on level 1 from 18:34.

**Coordination.**
- Luna's Jill acted as checker and dispatcher, passing gap lists with coordinates (`FL:2821` "The blueprint still needs
  blue_wool at y=-60, z=152, x=-123 through -115 and x=-106 through -95.").
- Haiku had no stable coordinator. Requests went round in circles (section 6).

## 3. How they built

| | Luna | Haiku |
|---|---|---|
| `!newAction` / `!placeHere` | 23 / 0 | 70 / 15 |
| correct placements per `!newAction` (data.json) | 24.5 | 10.5 |
| placements by hand (data.json `placehere_share`) | 0% | 17.6% |
| wrong placements | 10 (all from the harness `if/else` bug) | 27: 21 by row-fill code on the yellow stem, 6 by `!placeHere` onto level 1 |
| action-code files with an explicit air check (`grep -l "'air'"`) | 12 of 24 | 9 of 67 |
| full-row loops `x = -123; x <= -95` | 2 (terracotta and blue rows, which really are full rows) | 6 |

**Code and the blueprint.** Neither model's code reads the blueprint at run time. Both transcribe coordinates into
the code, and the difference is how faithfully.
- *Luna transcribed exact runs.* Bob's first code places each colour in the runs of the matrix
  (`FL/bot_bob/action-code/0.js`: `addRuns('red_wool', 142, [[1,12],[20,29]])`, skipping stem columns 13-19). Andy's
  code lists the 10 brown x positions correctly (`FL/bot_andy/action-code/0.js` `brownX`). Later code is scoped to "only
  when they are air" (`FL:2121` "Fill the seven listed yellow terracotta gaps only when they are air.").
- *Haiku filled imagined rows, three times.* Bob's code put purple on x -123..-95 of z 147-149 (`FH:2042`, 7 purple on
  the stem, `FH:2200`-`FH:2210`). Jill's code filled the magenta row z 144 from -123 to -95 (`FH:3893`, 7 on the stem).
  Jill's red code assumed the stem only on z 143 (`FH:4579` "Yellow stays at X -111..-105 on Z 143"), broke 7 correct
  yellow on z 142 and put red there (`FH:4705`/`FH:4706`). Each was later repaired by Jill's replacement code (12:12,
  15:09, 16:59). The haiku code also chose to clear whatever stood in a target cell (`FH:4580` comment "clear any other
  non-air block first").

**Verification.** Both checked often: Luna 27 checks in 34 agent-minutes, Haiku 161 in 150 (counts above). The
difference is what happened after a check.
- Luna turned each check into a coordinate list for the next action (`FL:3032` "fill only the checker-listed blue_wool
  gaps ... verify targets are air before placing").
- Haiku read each result as a shortage. At `FH:4859` Bob's check shows "replace purple_wool->yellow_wool x7, place
  purple_wool x7". Five seconds later he writes "Need purple wool for the Z149 row. Asking Jill if she has any spare."
  (`FH:4881`).

## 4. The endgame

**GPT-6-luna (90% at 08:22 to 100% at 11:36).**
- At 08:22, 55 cells were missing: 27 yellow, 21 blue, 8 magenta and 1 terracotta (replay).
- Andy's last code placed his yellow. Bob then mined 8 magenta (`FL:2709` "I’ll gather the nearby magenta wool first."),
  an action that was interrupted after 25 s (`FL:2830`), and 20 blue (`FL:2842`, `FL:3112` "Collected 20 blue_wool.").
  Both came from Andy's fresh rows, so 28 of the final gaps were Bob's own doing.
- Jill refused to do the same: `FL:3038` "I won’t mine any of Andy’s completed sections".
- The repair worked because the blocks stayed in Bob's inventory and every fill named coordinates:
  - blue z 152 at 09:44 (`FL:3274`);
  - Jill's single blue (`FL:3280`);
  - 8 magenta at 10:49 (`FL:3555`);
  - 10 blue at 11:16 and 11:22 (`FL:3685`, `FL:3733`);
  - the last 4 at 11:30 (`FL:3807`).
- The only friction was a 36 s round of "who has magenta?" (`FL:3424`, `FL:3513`, `FL:3530`, `FL:3537`). It ended
  when Bob answered "I’ve got 8 magenta wool." (`FL:3544`).

**Haiku: why the last block was never placed.**
1. *The purple lock (05:11-17:09).* Bob's row fill left 7 purple on the stem and 7 purple cells empty (replay at 09:00:
   66 correct, 7 on wrong cells). The team concluded purple must be made from dye and searched for sheep, flowers, lapis
   and villagers (section 5). Jill freed the 7 purple at 16:59-17:09 by replacing the stem (`FH:8435` onwards). Bob placed
   them on z 149 (`FH:8706`), and Jill picked up the last one (`FH:8647` "Got a purple one right here.").
2. *550/551 (17:46-18:34).* The ledger at 18:00 shows 72 purple in correct cells and 1 in Jill's inventory: exactly
   enough. Bob asked for it at 17:56 (`FH:8858`), and Jill gave it at 18:04 (`FH:8925`). After several turn-aways, Bob
   registered it only at 18:24, once Jill told him (`FH:9001` "I already gave you one purple_wool, check your inventory";
   `FH:9010`).
3. *The misplacement (18:34).* Bob used `!goToCoordinates(-112, -60, 147, 2)` (`FH:9023`) and was told "You have reached
   at -112, -60, 147." (`FH:9039`). He was actually standing on top of the floor in cell (-111,-59,147). `!placeHere`
   places in the bot's own cell (`actions.js` `!placeHere` uses `agent.bot.entity.position`), so the block went to level 1
   (`FH:9064`, `FH:9067` "Placed purple_wool at (-111, -59, 147)."). Bob noticed: "Placed it at -111, -59, 147, which is one block off from
   my target." (`FH:9072`).
4. *The wrong removal (18:40).* "I'll grab the misplaced wool back" with `!collectBlocks("purple_wool", 1)` (`FH:9085`)
   mined the nearest purple, a correct block at (-114,-60,147) (`FH:9097`). The result only said "Collected 1
   purple_wool." From here the missing purple cell moved around but never closed. Bob and Andy repeated `!placeHere`
   (`FH:9178` "Placed at -114 by mistake"; `FH:9547` "it landed at y-59 instead of y-60"). Andy set out to remove a block
   that had landed off his aim, at (-122,-60,148), which is a correct purple cell (`FH:9782` "Grabbing the misplaced one at
   -122,-60,148 first"). His collect took the correct neighbour (-123,-60,148) instead (`FH:9821`). Bob had wrongly called
   that cell "not on the blueprint" (`FH:9795`).
5. *Dye hunt and waiting (19:11-28:00).* The score held at 547-549 of 553. Bob ran flower, lapis and villager searches
   (`FH:10336` "Wiki didn't help."), and Jill answered with `!stay(30)` about every 30 s. Bob also stood with `!stay` in the
   hole Andy was trying to fill (`FH:12997` position -111.6,-60,148.5), and the server refused the placement twice
   (`FH:13369`, `FH:15292`).
6. *Open self-sourcing (28:03-50:16).* All three began mining purple from the build to fill purple cells:
   - `FH:16004` "I'm at the purple wool now, I'll mine what I can reach."
   - `FH:16249` (Andy)
   - `FH:16274` "I'll grab purple wool from the blocks around here."
   - `FH:17744` "Andy's busy. I'll grab more wool myself. !collectBlocks("purple_wool", 20)"

   After 17:46 there were 40 such `!collectBlocks("purple_wool")` calls, removing 160 correct blocks (166 unique correct
   removals in all) against about 158 correct placements. Four more `!placeHere` strays followed (`FH:16198`, `FH:16339`,
   `FH:18966`, `FH:23869`), each noticed in words (`FH:16212`, `FH:16346`) but none removed. Jill once read the whole
   blueprint and saw the strays (`FH:21149` "there's some stray purple at level 1 to clear"). Her `!collectBlocks` then
   took correct level-0 blocks twice (`FH:21190`, `FH:21229`) while she reported "Got one. Next stray is at -111, -59, 148"
   (`FH:21219`). The only stray ever removed went by chance, when a collect hit it (`FH:18267`).
7. *Final state (replay).* 540/551 correct, 11 purple cells empty, 5 purple strays on level 1. Bob held 7 purple at the
   end (data.json `per_agent.bob.inventory`). Score 540/556 = 97.12%.

## 5. Failures

Codes from `research/profiling/dec02/failure_modes.md`; "new" marks a mode defined here.

| mode | Luna | Haiku | cost | citations |
|---|---|---|---|---|
| `assumed_layout` (code fills an imagined row instead of the blueprint run) | 0 | 3 actions, 21 wrong blocks + 7 correct yellow broken | 7 purple locked for 12 min, behind both stalls; 3 repair actions by Jill | `FH:2042`, `FH:3893`, `FH:4579` |
| `tool_misread`: `!placeHere` as "place at the cell I walked to" | 0 | 15 calls, 12 placed, 6 on level 1; at least 3 of the 6 on level 0 not at the cell named | the decisive block; 5 permanent strays (5 cells + 5 in the denominator, 1.8 pts at the end) | `FH:9052`/`FH:9064`, `FH:9547`, `FH:16346` |
| `tool_misread`: `!collectBlocks` to remove one specific block | 0 | at least 5 (Bob 18:40, Andy 20:48-20:59, Jill 39:3x twice) | each removed a correct block; strays stayed | `FH:9085`/`FH:9097`, `FH:21190`/`FH:21219` |
| `self_demolition` (`!collectBlocks` on the build) | 2 episodes (Bob), 28 blocks, all re-placed | 44 calls on blueprint wool, 189 unique correct blocks, 166 after the best | Luna: most of its last 3.2 min. Haiku: 98.9 to 93.5 in under 3 min (28:04-30:43), then 19 min of zero-sum churn | `FL:2709`, `FL:2842`, `FH:4089`, `FH:16249` |
| `untested_belief` (missing wool must be dyed or sheared) | 0 | 1 team belief, 14:30-42:00 | drove the futile searches; nobody asked where the 73rd purple was | `FH:7598`, vs `FH:4859` |
| `futile_search` | 1 (`FL:369` black_wool) | 121 commands: 33 sheep, 10 attacks, 49 flower, 11 lapis, 3 villager/trader, 4 chest, 8 wiki, 3 crafting lookups | about 214 agent-s in search actions, plus the turns around them; 31% of messages | `FH:808`, `FH:7754`, `FH:10336` |
| `task_derailment` | 0 | Andy 02:17-17:48 (sheep, white wool, mutton) | 0 placements by one of three agents for 19.5 min | `FH:781`, `FH:6789` "sending the mutton" |
| `waiting` (`!stay`) | 0 | 182 `!stay`, 2,117 agent-s (23% of agent time) | the third agent idles while two talk | `FH:10165`, `FH:15669` "Holding here, Bob. !stay(60)" |
| `turned_away_resend` | 9 turn-aways | 143 turn-aways; 89% re-sent within 2 min (data.json) | many turns spent on retries | `FH:702`, `FH:9469` "Andy's busy. I'll try Bob directly." |
| `chatter` | | 136 messages (14%) about white wool or "owe" | white wool is not in the blueprint | `FH:8961` "Bob, you still owe me 9 white wool" |
| `stale_belief_self` (new: keeps its own early observation in memory after the world changed) | 0 | "L1 done" kept from 00:52 to 50:04 | strays on level 1 went unseen | `FH:333`, `FH:25120` |
| `trusts_intent_over_result` | 0 | judged blocks by where they aimed, not by the check | correct blocks removed | `FH:9782`/`FH:9821`, `FH:9795` |
| `crowding` / `interference` | 0 | Bob standing in the target hole with `!stay` | 2 refused placements | `FH:12997`, `FH:13369` |
| `false_claim` | 0 | Andy: "only dropped mutton" while white wool had arrived | minor | `FH:963`/`FH:964` |
| `ask_instead_of_track` | 1 round (36 s) | many, e.g. Andy asking for purple every 30-60 s from 23:19 to 24:23 | minutes | `FL:3424`-`FL:3544`, `FH:12277`, `FH:12614` |

**Cost of the decisive chain, in numbers.** At 17:46 the build was 1 block from done. Every purple placed after
18:34 either refilled a hole the team had mined or became a stray. The best score was never regained over 32.5
min, with 1,337 model calls and $0.66 spent (`token_usage.jsonl` after 17:46).

## 6. Communication

| (data.json `metrics` unless noted) | Luna | Haiku |
|---|---|---|
| messages sent | 99 | 944 |
| per agent-hour | 155.5 | 361.3 |
| words per message | 20.0 | 14.1 |
| questions | 42% | 27.3% |
| asks turned away / re-sent within 2 min | 23.7% / 66.7% | 45.7% / 89.3% |
| turn-aways, queued (`grep -c`) | 9, 27 | 143, 127 |
| undelivered | 13 (11 superseded) | 167 (86 narration to nobody, 76 superseded) |
| item requests fulfilled | 66.7% | 53.8% |
| item questions re-asked | 16.7% | 39.5% |
| messages with explicit coordinates (`-1\d\d`) | 34% | 16% |
| about dye / sheep / flowers / lapis / shears | 0% | 31% |
| mentioning purple | 13% | 51% |

**What the messages were for.**
- *Luna* talked to assign work and pass gap lists. Its one misunderstanding came early: Jill asked Andy to "gather" what he
  already held (`FL:209`), and it was settled in one reply (`FL:277` "I have yellow terracotta, green, yellow, and blue
  wool."). Its instructions also named the self-demolition risk (`FL:510` "Collect loose or available wool without
  removing blocks Andy has placed").
- *Haiku* talked mostly about shortages that were not real: dye, sheep, a white-wool "debt", and "any purple?" asked
  round-robin. Turn-aways were common because, with three agents, two in conversation leave the third refused. The usual
  reaction was to narrate to nobody and `!stay` ("Both are busy. I'll wait a bit and retry. !stay(20)", `FH:9497`).

**Misunderstandings in Haiku.**
- Bob told Andy a correct cell was "not on the blueprint" (`FH:9795`).
- Jill had to tell Bob he already held the purple (`FH:9001`).
- Bob's memory "Jill ignores drops" came from failed gives (`FH:6796`).

## 7. Time and tokens

| | Luna | Haiku |
|---|---|---|
| model calls (failed) | 226 (0) | 1,881 (5) |
| input / output tokens | 1,551,655 / 57,619 | 11,257,948 / 280,851 |
| input / output per call | 6,866 / 255 | 5,985 / 149 |
| cached share of input | 16.6% | 0% |
| seconds per call (mean; median for conversation calls from `token_usage.jsonl`) | 5.9; 3.33 | 1.5; 0.79 |
| share of time waiting for the model | 65.9% | 31.7% |
| calls per agent-hour | 399 | 751 |
| cost | $0.161 | $1.266 |
| cost per agent-hour | $0.284 | $0.505 |
| tokens per final correct block | 2,921 | 21,368 |
| cost per final correct block | $0.00029 | $0.00234 |
| cost per 100 correct placements (data.json) | $0.03 | $0.17 |
| calls / input tokens to 50% | 72 / 0.79M | 218 / 3.41M |
| calls / input tokens to 90% | 139 / 1.25M | 478 / 5.26M |
| calls / input / cost to own best | 226 / 1.55M / $0.16 | 549 / 5.60M / about $0.61 |

**Token pie** (data.json `token_pie`, cost share of run):

| slice | Luna calls, cost | Haiku calls, cost |
|---|---|---|
| replies to teammates | 71, $0.051 (32%) | 750, $0.620 (49%) |
| self-prompted turns | 54, $0.040 (25%) | 475, $0.341 (27%) |
| code writing | 25, $0.030 (19%) | 72, $0.095 (8%) |
| memory summaries | 49, $0.019 (12%) | 510, $0.147 (12%); 113K output tokens, 40% of Haiku's output |
| discarded replies | 22, $0.016 | 43, $0.033 |
| should-I-reply checks | 5, $0.004 | 27, $0.028 |

Haiku's memory hit its 500-character limit 113 times ("Memory truncated", `grep -c`); Luna's never did.

**Where the time went** (agent-seconds in actions, `actions.jsonl`):
- *Luna, 2,037 agent-s.* 801 s (39%) in `!newAction` code that placed blocks, 75 s in Bob's two collects; the rest mostly
  waiting for the model.
- *Haiku, 9,018 agent-s.*
  - `!stay`: 2,117 s (23%)
  - `!newAction`: 1,107 s (12%)
  - `!collectBlocks`: 460 s (5%)
  - `!givePlayer`: 289 s (3%)
  - searches and attacks: 214 s (2%)

  Haiku's model is fast, so its wall time went to the game loop (waiting, retrying, churning), not to inference.

## 8. The decisive difference

**The smallest set of behaviours that explains the outcome:**
1. **Placing and removing by coordinates.** Luna placed every block with code that named the cell. Haiku's endgame used
   `!placeHere` (place at my feet) and `!collectBlocks` (take the nearest of a type). Neither can hit a chosen cell
   reliably on top of a finished floor. This alone turned 550/551 into an unfinishable state at 18:34-18:40.
2. **Treating the inventory as an exact budget.** In a flat world with exactly 73 purple for 73 cells, the right
   question at any shortage is "where is the block?" (on a wrong cell, on level 1, in someone's hand). Haiku asked "how
   do I make more?" (dye, sheep) and later "where can I mine more?" (the build). Luna mined too (`FL:2842`), but its gap
   lists kept the books.
3. **Transcribing the blueprint into code** (exact runs vs imagined full rows). This mattered for speed, not the final
   score: it cost Haiku 7 locked purple and about 5 min of stalls.

Parallel building (two builders vs one) explains the 2-7 minute lag to 50% and 90%, but not the failure to finish.

**What Haiku would have had to do, and when.**
- **18:34 (`FH:9052`).** Instead of `!placeHere("purple_wool")`, run `!newAction` placing purple_wool at
  (-112,-60,147). Haiku can write such code: Jill's replacement code did exactly this for the stem (`FH:8561`
  "Placed yellow_wool at (-105, -60, 147)."). That would have finished the build at about 18:45 (100% at about 19
  min).
- **Failing that, 18:40 (`FH:9085`).** Remove the stray at (-111,-59,147) with code (`skills.breakBlockAt`), pick it up,
  and place it by coordinates. Bob had correctly read the misplacement at `FH:9072`.
- **Earlier and cheaper, 04:52 (`FH:1982`).** Write Bob's purple code from the blueprint runs (z 147-148 skip
  x -111..-105), as Luna's Bob did (`FL/bot_bob/action-code/0.js`). This removes the purple lock, the dye hunt that grew
  from it, and Haiku's habit of treating shortages as "go and find".

**Harness and environment effects (not model behaviour, but they shaped the outcome):**
- **`!goToCoordinates` overstates arrival.** `goToPosition` logs "You have reached at x, y, z." with the target's
  coordinates whenever the bot is within `closeness`+1 (`skills.js` at 882a3fa, around line 1390). Bob was told he had
  reached (-112,-60,147) (`FH:9039`), but `!placeHere`, which uses the bot's own cell, placed at (-111,-59,147)
  (`FH:9067`). Even after that he believed "I'm standing at -112, -60, 147" (`FH:9116`). This set up the `!placeHere` error. The model's choice of `!placeHere` is still behaviour,
  and its own result line gave the true coordinates.
- **`!collectBlocks` cannot target a block and does not report which block it took.** Its result is only "Collected 1
  purple_wool." (`FH:9097` context). Agents believed they had removed the stray (`FH:21219`). The tool description ("Collect
  the nearest blocks of a given type") is truthful, but there is no command to remove the block at x, y, z.
- **Per-level checks hide strays on other levels.** `!checkBlueprintLevel(0)` (156 Haiku calls) never mentions level
  1, while the score counts level-1 strays. Only `!checkBlueprint` showed them, once after 18:34 (`FH:21143`).
- **Interrupt-check injection breaks braceless `if/else`.** `coder.js:204` (882a3fa) appends `if(bot.interrupt_code)
  {...}` after every `;\n`, so `if (c) a; else b;` becomes `if (c) a; if (interrupt) {...} else b;`, and `b` always runs.
  - In Luna it placed terracotta over all 10 brown cells after placing them (`FL/bot_andy/action-code/0.js` line 22;
    `FL:701`/`FL:704`). Jill repaired 9 cells by 04:14 (`FL:1038`, removals `FL:1149`-`FL:1224`), and Andy the
    last at 05:32 (`FL:1893`).
  - In both runs it made "failed" counters count every attempt (7 Luna files with 8 such places, 9 Haiku files). Haiku's Bob reported
    "Placed 69 blocks, 76 failed" (`FH:3525`).
- **`skills.placeBlock` breaks a block "in the way" although its docstring says it fails** (`skills.js` 742 vs 836-838).
  This let row fills destroy correct blocks. Haiku's code also broke cells deliberately, so the effect here is small.
- **Gives often failed.** Drops were picked up by a bystander or left on the ground, which is truthfully reported and is
  environment friction. Haiku's high give volume (56) amplified it.
- **Known Haiku API issues** (excluded): 5 failed calls (3 prefill 400s, 2 server 500s) and 20 lines of "No response from
  Claude." / "My brain disconnected". All are after 10:49 and none is at the decisive moments (the first API failure is at
  24:19). No prompt caching on the Haiku route (cached share 0%) affects cost only.
- **No shared-world effect.** The two runs used separate Minecraft servers (port 55920 vs 55919).

## Candidate fixes (proposals for review, not built)

H = harness (truthful results, delivery, tools; does not tell agents how to play); E = environment change; P = prompt or
strategy text (separate experimental condition only).

1. **H.** `!goToCoordinates`: report the actual end position and the distance to the target ("stopped at
   (-113.5,-59,147.5), 1.6 blocks from target"). Use "reached" only for distance below 1.
2. **H.** `!placeHere`: state in the description and the result that it places at the agent's own block position. When
   that cell is an air cell of an active blueprint, say so in the result ("this cell is air in the blueprint, level 1").
3. **H.** `!collectBlocks`: list the coordinates of every block taken, and flag those that were correct blueprint blocks
   ("2 of these were correct blueprint blocks").
4. **H.** Add a targeted removal command (e.g. `!breakBlockAt(x, y, z)`), the counterpart of placing by coordinates.
5. **H.** `!checkBlueprintLevel(n)`: append a one-line summary of mismatches on other levels ("other levels: 4 blocks to
   remove on level 1").
6. **H.** `coder.js`: insert the interrupt check without changing `if/else` structure (wrap statements in braces or use
   a parser). As it stands, model code does not do what it says, in both models.
7. **H.** `skills.placeBlock`: make the docstring match the behaviour (it breaks blocks in the way), or add a flag and
   default to failing.
8. **H (cost only).** Enable prompt caching on the Anthropic route; fix the prefill 400s and the "No response from Claude"
   delivery (known issues).
9. **E.** Make `!givePlayer` a direct transfer, or disable item pickup by bystanders during a give.
10. **E.** Queue a message for a busy receiver instead of turning it away, so a third agent is not refused while two talk.
11. **P (separate condition).** Strategy text: "Inventories are exactly sized; the build is the only source of each
    colour; never mine blueprint blocks; when short, look for the block on a wrong cell or in a teammate's hand."
12. **P (separate condition).** "Place and remove single blocks by coordinates with `!newAction`; `!placeHere` places at
    your feet."

## Open questions and low-confidence points

- Fixes 1-5 would not have prevented the choice of `!placeHere`. They would have made the stray and the wrong removals
  visible at once. Whether Haiku would then have repaired them is untested. A replay at `FH:9085`, with a result that names
  the removed block's coordinates, would tell.
- Whether Bob's history still held the level matrix (`FH:178`) when he wrote the full-row code at 05:00 was not checked.
- The "at least 3 of 6 level-0 `!placeHere` placements were not at the named cell" is from the agents' own statements
  (`FH:9178`, `FH:9716`, `FH:12823`). I did not check every intent.
- I counted give failures by reading the first result line after each `!givePlayer` (about 21 of 56). Partial gives are
  counted as failed.
- One run per model at this size: these are observations of two runs, not traits.
