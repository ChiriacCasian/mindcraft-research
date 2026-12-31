# Failure modes: loops, write after write, acting on stale or untested claims, disobeying tool instructions

2026-12-15. Scope: the six good-harness batches (hard2.0 and hard2.0x2 cooking and crafting, hard2.1, hard2.1x2), every repeat: **272 runs, 166 succeeded**. 136 runs have 3 agents and 136 have 6; each of the four models has 68 runs. Section 4 (disobeying tool instructions, added 2026-12-16) is the exception: it uses the 16 build runs of 2026-12-16, because the 272 runs have no build tasks.

**How the numbers were made.** Every number comes from `agents.log` through one script; no model judged anything.

| File | What it does |
|---|---|
| `research/profiling/failure_analysis_runs.mjs` | Lists the runs and their outcome, using the dashboard's `loadRun` |
| `research/profiling/failure_analysis.py` | Computes every measure for each run |
| `research/profiling/failure_analysis_tables.py` | Builds the tables |
| `failure_analysis_out.json`, `failure_analysis_tables.md` | Saved outputs |

One pass over the 272 runs takes 13 s. No subagents were used.

```
node research/profiling/failure_analysis_runs.mjs research/profiling/failure_analysis_runs.json
python3 research/profiling/failure_analysis.py research/profiling/failure_analysis_runs.json research/profiling/mc_items_1.21.6.json research/profiling/failure_analysis_out.json
python3 research/profiling/failure_analysis_tables.py research/profiling/failure_analysis_out.json
```

**Read the outcome columns as associations.** Failed runs run until the timeout, so they have more time to show any behaviour. A higher rate in failed runs is not, on its own, a cause of failure.

---

## 1. Loops: agents going in circles

### What is counted

| Loop | Definition |
|---|---|
| Item passed back | A delivered give of item X from B to A after an earlier one from A to B, or a three-step cycle A→B→C→A |
| Ask loop | The same sender asks the same teammate for the same set of items 3 or more times. A request is a message with a request word (need, send, give, do you have, …) followed by an item name. |
| Turn-away chain | 3 or more messages in a row from A to B turned away by the harness ("I'm talking to someone else, try again later") with none delivered in between |
| Command retry loop | The same agent runs the same command with the same arguments 3 or more times and gets the same failing result |
| Chatter stretch | A gap of 60 s or more with no team progress but 10 or more agent messages. Progress means a craft, smelt, delivered give or collection. |

### Results

| | all | 3 agents | 6 agents | GPT-6-luna | Haiku | Grok | DeepSeek | succeeded | failed |
|---|---|---|---|---|---|---|---|---|---|
| runs with an item passed back | 33% | 26% | 40% | 22% | 21% | **56%** | 34% | 27% | 42% |
| runs with an ask loop | 82% | 68% | 96% | 81% | 75% | 82% | 88% | 73% | 94% |
| runs with a turn-away chain | 83% | 67% | 99% | 74% | 85% | 85% | 88% | 73% | 98% |
| runs with a command retry loop | 58% | 45% | 71% | **35%** | 59% | 71% | 66% | 34% | 94% |
| runs with a chatter stretch | 68% | 54% | 81% | 63% | 62% | 66% | 79% | 47% | 100% |
| repeated asks / all asks | 28% | 31% | 27% | 29% | 27% | 25% | 29% | 25% | 30% |
| turned-away messages / messages | 32% | 20% | 36% | 35% | 30% | 33% | 30% | 32% | 32% |
| chatter time / run time | 50% | 50% | 50% | 43% | 52% | 39% | **63%** | 28% | 66% |
| messages sent during chatter / messages | 49% | 49% | 49% | 44% | 52% | 39% | 61% | 28% | 64% |
| items passed back / delivered gives | 9% | 11% | 8% | 5% | 5% | **15%** | 9% | 7% | 12% |

### What the loops are

**About half of all messages are sent while the team makes no progress at all**: 49% of messages fall in chatter stretches, which cover 50% of run time.

The talk in those stretches has the same mix as the talk outside them:

| Message type | Share |
|---|---|
| Status questions ("what do you have?", "how many?") | 25% |
| Requests | 22% |
| Offers or claims | 19% |
| Command-only messages | 8% |
| Thanks or praise | 2% |
| Other | 24% |

So the loops are not politeness loops. **Agents keep asking who holds what instead of tracking the answers they already got.**

Four mechanisms drive the loops:
1. **Turn-away loop (harness).** An agent already in a conversation auto-rejects every other message, and the sender tries again. 18,197 messages were turned away, 32% of all agent messages. Chains of 3 or more occur in 99% of 6-agent runs. This is the harness conversation lock, so this loop is deterministic.
2. **Ask loop.** The same request goes to the same teammate 3 or more times in 82% of runs. Turn-aways, failed gives that nobody acknowledges and stale information all feed it.
3. **Futile-search loop.** Most command retry loops are `!searchForBlock` or `!searchForEntity` for something that isn't nearby, usually an item no correct plan needs. For example, a Haiku lectern run searched 11 times for sugar cane that isn't needed: "Could not find any sugar_cane in 128 blocks". There are 187 searchForBlock loops against 18 craftRecipe loops.
4. **Item ping-pong.** 9% of delivered gives send the item straight back, or around a three-agent cycle. Grok does this in 56% of its runs, and with 15% of its gives.

**Outcome:**

| Behaviour | Success with | Success without |
|---|---|---|
| Command retry loop | 36% | 95% |
| 2+ minutes of chatter | 28% | 97% |
| Ask loop | 55% | 88% |
| Item passed back | 50% | 66% |

**Six agents raise every loop measure.** For example, ask loops go from 68% to 96% of runs and chatter stretches from 54% to 81%.

---

## 2. Write after write (WAW)

**Definition (yours):** agent B modifies the result of an earlier correct action by agent A, and the team's overall progress drops.

### How it is measured

Task scores are only 0 or 1, so the logs have no progress curve. I built one from the inventory snapshots the harness logs every few seconds.

- **Coverage of an agent:** the share of the target's raw materials that the agent's current inventory covers. Intermediates count as their raw contents. 1.0 means this agent alone can craft the target now.
- **Team progress P:** the best coverage of any single agent, averaged over the task's targets. The final craft happens at one agent, so the best single holder is what matters.
- **Correct action:** a delivery from A to B that raised P.
- **WAW event:** a later action by B that moves away, consumes or destroys items B received through a correct delivery from another agent. It must lower P, and P must still be lower 60 s later. The 60-second rule removes relay steps, where A passes items on to the eventual crafter.

Kinds of event:
- **regressive give:** the items are moved away from the best holder;
- **destructive craft:** delivered items are crafted into something the recipe doesn't use;
- **discard:** delivered items are thrown away;
- **bystander pickup:** someone else picks up a correct give.

### Results

| | all | 3 agents | 6 agents | GPT-6-luna | Haiku | Grok | DeepSeek | succeeded | failed |
|---|---|---|---|---|---|---|---|---|---|
| runs with WAW | **16%** | 12% | 20% | 10% | 7% | **28%** | 18% | 7% | 30% |
| events | 55 | 24 | 31 | 8 | 6 | 27 | 14 | 11 | 44 |
| regressive gives | 47 | 21 | 26 | 6 | 5 | 23 | 13 | 9 | 38 |
| destructive crafts and discards | 6 | 2 | 4 | 1 | 1 | 3 | 1 | 1 | 5 |
| bystander pickups (persisting) | 2 | 1 | 1 | 1 | 0 | 1 | 0 | 1 | 1 |

- **Runs with a WAW event succeed 26% of the time, against 68% without.**
- WAW is concentrated in tasks with exactly enough materials:

| Task | Runs with WAW | Success |
|---|---|---|
| lectern | 42% | 4% |
| chest_minecart | 38% | 31% |
| cyan_bed | 38% | 19% |
| cyan_banner | 25% | 19% |
| baked_potato_1_cake, cyan_stained_glass, purple_wool | 0% | high |

**Three patterns account for the events:**
1. **Competing consolidators.** Items delivered to one agent are moved on to a second agent, often because that agent asked for them, so the pool splits. In a 3-agent Grok chest_minecart run, iron and planks were shuffled among all three agents: bob gave iron back to andy at +07:29, about 2.5 minutes after andy had delivered it (−0.29). In a Grok cyan_bed run, andy wrote "Alex stop stealing! Kate needs her planks+blue+green back".
2. **Giving back to the original giver.** The receiver returns a correct delivery. In a 3-agent GPT-6-luna lectern run, andy delivered paper to bob at +02:27 and bob gave it back at +04:22 (−0.13).
3. **Crafting delivered materials into something unneeded.** Crafting tables were made from delivered planks in 5 runs: chest_minecart (needs exactly 8 planks) and lectern (needs exactly 12). In a Grok cyan_bed run, jill crafted a **black bed** from the wool and planks bob had just delivered (−0.50).

**Related, but not counted as WAW:**

| What | Count | Why it is not WAW |
|---|---|---|
| Self-regressions | 82 | The same kinds of action, but on the agent's own items. Nobody else's work was undone. |
| Progress drops made good within 60 s | 125 | Relay steps. Most bystander pickups land here, because the item is usually passed on. |
| Harness craft losses (H19) | 16 runs | A correct craft lost its inputs. In one lectern run, `!craftRecipe("book", 3)` took 9 paper and gave no book, and `!craftRecipe("oak_planks", 3)` turned 3 logs into 8 planks. 10 of the 16 runs are lectern. Success is 12% with a loss and 64% without. |
| Crafter-claim conflicts | 35% of runs | Two agents both say they will craft the target, or both ask for everything to be sent to them. This is a write to the shared plan, not to the world, and it has **no link to outcome** (61% success with and without). Only conflicts that change who holds what matter. |
| Harness reply overwrites | 7,655 replies | A newer incoming message replaced an agent's pending reply. 1,088 commands in those replies were never re-issued, 108 of them gives. This is the harness overwriting an agent's own pending action, not one agent undoing another's. |

---

## 3. Acting on stale or untested claims

**Scope.** This is one failure mode: an agent acts on a claim or belief about items without checking it. The claim may come from a teammate ("I sent you the gold"), be second-hand ("Andy has the iron"), be out of date (what a teammate held earlier), concern the agent's own items, or be an untested rule ("it must be white wool"). The measured part is the teammate's false hand-over claim accepted without checking, described below under its earlier name, "false information relayed and assumed true". The prompt experiment of 2026-12-15 (`research/tasks/make_verify_tasks.py`, condition `verify-claims-beliefs`) targets the whole mode, and is judged with this hand-over-claim measure.

**Experiment result** (`experiment_verify_20261215.md`):
- Telling every agent to check claims and beliefs nearly removes the mode: runs with an accepted false claim fell from 11/88 to 1/88 (p = 0.005), and `!inventory` checks rose ×3.2.
- Cost per run rose 12%, run time 3%, and success fell from 57% to 44% (p = 0.13).
- The drop is concentrated in GPT-6-luna and Grok. Their confirmation requests multiplied and turned into verification loops. Haiku improved (12 → 16 of 22).
- The baseline ran on an older harness, so the success change is not yet separated from the harness change.

**Profile.** An agent tells a teammate that a hand-over happened when it did not ("Sure, here you go!", "I gave mine to you already", "Alex gave you the iron"). The teammate takes the claim as true without checking it, although its own current inventory is in every prompt it receives (`$INVENTORY` in the task profiles). It then thanks the speaker, repeats the claim to a third agent, or plans and crafts as if the items had arrived. The false belief spreads, and the gap is found late or never.

### How it is measured

1. **Find hand-over claims.** These are messages saying a give took place:
   - by the speaker: "I sent/gave/passed/handed …", "sent you …", "here you go", "coming your way";
   - or by a named teammate: "Andy gave you …", "Bob sent me …".

   The script works out who gave what to whom, including pronouns ("I gave **him** my shard") and claims addressed to someone other than the recipient ("Sent you the wheat, **Jill**!", said to Bob).
2. **Drop messages that are not claims of success.** These are messages that admit a problem ("Sam picked up the wool when I dropped it", "it went to Sam") and questions.
3. **Check each claim against the logs.** A claim is false when no give from that giver to that receiver succeeded, and the receiver's inventory of the named items did not rise.
4. **Classify the recipient's reaction** over the next 120 s, by whichever comes first:
   - **checked:** ran `!inventory`, or said the items had not arrived;
   - **accepted:** thanked the speaker, passed the claim on to a third agent, or tried to craft or give with the items and was told it lacked them;
   - **no visible reaction.**

Claims to recipients who never saw them (turned away by the harness) are excluded.

### Results

| | all | 3 agents | 6 agents | GPT-6-luna | Haiku | Grok | DeepSeek | succeeded | failed |
|---|---|---|---|---|---|---|---|---|---|
| hand-over claims | 567 | 180 | 387 | 227 | 159 | 27* | 154 | 289 | 278 |
| false | **50 (9%)** | 10 (6%) | 40 (10%) | 13 (6%) | 9 (6%) | 4 (15%) | **24 (16%)** | 24 (8%) | 26 (9%) |
| runs with a false claim | 15% | 7% | 24% | 18% | 10% | 6% | **28%** | 13% | 20% |
| recipient accepted it first | 23 | 6 | 17 | 3 | 6 | 2 | 12 | 8 | 15 |
| recipient checked first | 15 | 3 | 12 | 4 | 2 | 2 | 7 | 12 | 3 |
| no visible reaction | 12 | 1 | 11 | 6 | 1 | 0 | 5 | 4 | 8 |
| recipient later tried to use the items and was told it lacked them | 24 | 6 | 18 | 5 | 4 | 3 | 12 | 14 | 10 |

\* Grok writes in shorthand ("gave u 5gold+apple"), which the item matcher often misses, so Grok's claims are under-counted. Numbers use the corrected item matching of 2026-12-15, under which "glowstone" matches `glowstone_dust`.

- **Recipients rarely double-check.** Of the 50 false claims, the recipient checked first in 15 (30%). It accepted the claim without checking in 23 (46%), and showed no reaction in 12 (24%). In 24 cases the recipient tried to craft or give with the missing items within 2 minutes, and the harness told it that it lacked them.
- **Successful teams catch it.** In successful runs the recipient checked first in 12 of 24 false claims. In failed runs it checked in only 3 of 26.
- **Outcome:**

| | Success with | Success without |
|---|---|---|
| Any false claim | 50% | 63% |
| False claim accepted without checking | 33% | 63% |

- **Speakers rarely take it back.** Only 9 of the 50 claims were corrected by the speaker within 2 minutes. 14 were sent at the same moment as the give, before its result was known.

### Where the false claims come from

| Source | Claims | Whose error |
|---|---|---|
| The items went to someone else | 17 | Agent (misremembered) |
| No give was attempted at all | 11 | Agent (invented delivery) |
| Give failed: a bystander picked the items up | 12 | Toss-based give, but the giver was told |
| Give failed: the giver picked them back up | 5 | Toss-based give, but the giver was told |
| Give interrupted, with no result text | 2 | Harness (the giver was never told) |
| Giver did not hold the items, or recipient not found | 3 | Agent |

- **In 28 of the 50 cases (56%) no give from that giver to that receiver was attempted around the claim, or the items went to someone else.** These are confabulated or misremembered deliveries.
- **In the 17 cases where the give mechanics failed, the giver did get a failure message**, but either had already announced success or didn't correct the claim.
- **Only the 2 interrupted gives left the giver uninformed.** So this mode is mostly agent behaviour on both sides: the speaker asserts without knowing, and the listener believes without checking.

### Examples

The first three were read in the raw logs; the rest are the script's matches.

**1. Thanked for gold that never arrived** (baked_potato_1_golden_apple, DeepSeek, 6 agents, `hard2.0x2-cooking-20261207/20261207-213118…`):
```
+07:41 sam → bob:  "Sure, here you go!"                       (sam runs !givePlayer("bob", "gold_ingot", 1))
+07:47 sam's give: "Failed to give gold_ingot to bob, it was never received: you picked 1 back up."
+07:47 bob → sam:  "Thanks Sam! Got the gold. Let me check who else I need to talk to."
+07:51 sam:        "Huh weird, let me try again. !givePlayer(...)"   → overwritten by bob's next message, never run
```
Bob's own prompt showed his 3 gold, unchanged. The run failed.

**2. "Yep, I've got it!" without looking** (purple_wool, DeepSeek, 3 agents, `hard2.0-crafting-20261207/20261207-195406…`):
```
+07:40 bob's give of blue_dye is interrupted; the result is "undefined"
+07:52 bob → jill: "I already gave you the blue dye just now! Check your inventory. If you have it, go ahead and craft the purple wool."
+07:56 jill → bob: "Oh whoops, my bad! Let me check... yep, I've got it! Let me craft now. !craftRecipe("purple_wool", 1)"
       → "You do not have the resources to craft a purple_wool."
+07:59 jill:       !craftRecipe("purple_dye", 1) → "You do not have the resources … It requires: blue_dye: 1, red_dye: 1."
+08:02 jill:       "Wait, I have both blue and red dye! Let me check my inventory again. !inventory"
+08:05 jill → bob: "Ah man, I don't have the blue dye you gave me! Bob, did you actually give it to me or just say you did?"
+08:06 bob → jill: "I definitely gave it to you."
```
Jill claims to have checked, makes two failed crafts, and only then runs `!inventory`. Bob doubles down. The run failed.

**3. Thanks for an ingot still in the giver's pocket** (chest_minecart, DeepSeek, 3 agents, `hard2.0-crafting-20261207/20261207-194521…`):
```
+02:04 andy → jill: "Hey Jill, I've got that last iron ingot for you. Coming your way."   (the give in the same reply never runs)
+02:05 jill → andy: "Sweet, thanks Andy! !givePlayer("jill", "iron_ingot", 1)"   → "You cannot give items to yourself."
+02:19 andy gives again; the ingot arrives at +02:22
```

**4. A false claim leads to a failed craft** (cooked_beef_1_golden_apple, Haiku, 6 agents):
- sam → andy, +03:32: "Out of gold myself, I gave mine to you already." Sam never gave andy gold.
- andy then ran `!craftRecipe("golden_apple", 1)` and got "You do not have the resources … gold_ingot: 8". The run failed.

**5. The same in shorthand** (baked_potato_1_golden_apple, Grok, 6 agents):
- andy → jill, +02:54: "gave u 5gold+apple. pls craft golden_apple & give me!" No give was attempted.
- jill's `!craftRecipe("golden_apple", 1)` failed for lack of resources.

**6. A false claim passed on** (dark_prismarine, Haiku, 6 agents):
- alex → sam, +03:24: "I gave my 3 to Jill, she should send them your way." Alex never gave Jill shards.
- sam replied "Got it, Alex. Jill, I still need those shards…", turning to Jill on alex's word. The run failed.

**7. Counter-example, where the recipient checks** (bread_1_golden_apple, GPT-6-luna, 3 agents):
- andy → jill, +03:03: "I've got the 5 gold ingots—here you go." A bystander picked them up.
- jill ran `!inventory` before acting. The run succeeded.

### Links to other modes

- **Failed gives** supply about two-fifths of the false claims (19 of 50).
- The **ask loops** of section 1 are the other side: recipients who did check go back and ask again.
- An accepted false claim is the start of a false belief about who holds what. It feeds the competing-consolidator WAW pattern (section 2), because agents route items to a teammate who supposedly already holds the rest.

### Limits of this measure

- **Precision.** I read 22 sampled claims and 21 looked right. The one error was a wrong receiver attribution, which is now handled. The cause label can be wrong when several gives overlap: example 3 was first labelled a bystander pickup.
- **Scope.** Only hand-over claims are covered. False statements about one's own inventory ("I have 3 gold" while holding none) are a likely second branch; I tried a first version and dropped it as too noisy.
- **Window.** The 120-second reaction window can miss late checks, and a `!inventory` run for another reason counts as a check.

---

## 4. Disobeying tool instructions

**Definition.** An agent uses a command against an explicit instruction in that command's own description. Every agent sees these descriptions in the command list of its prompt.

**The instruction measured here** is `!placeHere`'s: "Place a given block in the current location. Do NOT use to build structures, only use for single blocks/torches."
- Mindcraft's original author wrote it in 2024; we never changed it.
- Nothing else repeats it: not the build goal, not the agent profiles. The profiles' only build example places blocks with `!newAction`.
- The only other description with an instruction is `!endConversation`'s "(FOR OTHER BOTS ONLY)", which can't be broken here because every partner is a bot.

**The alternative** is `!newAction`: the model writes code that places blocks at given coordinates, one after another, in a single command. `!placeHere` puts one block where the agent is standing, so the agent must first walk to exactly that cell.

**Status: `!placeHere` (and `!getBlueprint`) were removed from the harness on 2026-12-16, after these runs** (code hash 59fbb930b299). Agents no longer see either command; one typed from habit gets "!placeHere is not a command." The failure measured here can't occur in later runs, so this section describes the harness before that change.

**Data: different from sections 1–3.** The 272 good-harness runs have no build tasks, so this section uses the 16 build runs of 2026-12-16.

| | |
|---|---|
| Batches | `hard3x6-20261216` (baseline) and `hard3x6-combined-20261216` (lead role, claim-checking text, inbox channel) |
| Code | 8e3a1cbc59dd, which includes another session's uncommitted `src/` changes |
| Tasks | flower (551 blocks, 2 levels) and church (337 blocks, 15 levels); 6 agents; 3,000 s limit |
| Runs | one per task, model and condition |

The comparison of one-block use in cooking and crafting uses the 272 runs.

### How it is measured

| Measure | Source |
|---|---|
| Commands used to place blocks | Executed `!placeHere` and `!newAction` actions, from each agent's `actions.jsonl` |
| What a `!placeHere` call produced | The "Block event" records logged while the action ran (blocks inside the blueprint grid), plus the action's own output ("Placed X at (x, y, z)") for blocks outside the grid |
| Accuracy by command | Blueprint blocks placed during each command, and how many matched the blueprint |
| Where a `!placeHere` block landed | Compared with the target of the agent's last `!goToCoordinates` (within 120 s before) |
| Run level | The share of a run's block-placing commands that were `!placeHere`, against its final score (Spearman's ρ with an exact permutation p) |

```
python3 research/profiling/tool_instructions.py research/profiling/tool_instructions_out.json --build <16 build run dirs> --other <272 run dirs>
python3 research/profiling/tool_instructions_figures.py research/profiling/tool_instructions_out.json research/project/analysis/figures
```

Both scripts run in about 2 s. No model judged anything, and no subagents were used.

### Results

**1. GPT-6-luna follows the instruction; the other three models don't.**

![Which command each model used to place blueprint blocks](figures/tool_instr_choice.png)

| Model | `!newAction` | `!placeHere` | `!placeHere` share | `!placeHere` in cooking/crafting (68 runs) |
|---|---|---|---|---|
| GPT-6-luna | 661 | 4 | 1% | 11 |
| Haiku | 522 | 212 | 29% | 23 |
| Grok | 666 | 872 | 57% | 33 |
| DeepSeek | 363 | 702 | 66% | 61 |

- **GPT-6-luna doesn't just avoid the command.** In cooking and crafting it uses it for single blocks, such as crafting tables, which is the use the description allows. It is the only model that follows the instruction in both kinds of task.
- **The models that don't follow it keep doing so when the condition changes.** In the combined condition, each of them used `!placeHere` for a larger share of its commands than in the baseline, on both tasks.

**2. Only half of `!placeHere` calls put the right block in the right cell.**

![What a !placeHere call produced in build tasks](figures/tool_instr_outcomes.png)

| Outcome of a `!placeHere` call | Haiku | Grok | DeepSeek | All (1,790) |
|---|---|---|---|---|
| Right block, right cell | 33% | 46% | 63% | 51% |
| Block in a cell meant to stay empty | 42% | 24% | 15% | 23% |
| Wrong block for that cell | 16% | 7% | 6% | 8% |
| Placed outside the build | 4% | 6% | 5% | 5% |
| Nothing placed | 5% | 17% | 12% | 14% |

- **Misplaced blocks create work.** Of the 403 blocks placed in cells meant to stay empty, 343 were removed later and 60 were still there at the end. Each one lowers the score until someone removes it, and the blueprint check lists it as a "Remove the …" fix.
- **"Nothing placed"** covers no material in the inventory, a failed placement and interruptions.

**3. The same models place blocks far more accurately with code.**

![Share of placed blueprint blocks that were correct, by command](figures/tool_instr_accuracy.png)

| Model | Correct, `!newAction` | Correct, `!placeHere` |
|---|---|---|
| GPT-6-luna | 99% (3,362 blocks) | 3 blocks only |
| Haiku | 98% (2,372) | 36% (193) |
| Grok | 97% (2,276) | 60% (672) |
| DeepSeek | 94% (2,209) | 76% (582) |

This is the cleanest evidence that ignoring the instruction costs something: it compares the same model, in the same runs, using the two commands.

**4. It is also slow.** Each `!placeHere` block takes at least two commands: walk there, then place.

| Model | Commands per correct block, `!placeHere` route (walks + places) | `!newAction` calls per correct block |
|---|---|---|
| Haiku | 5.2 | 0.22 |
| Grok | 3.9 | 0.30 |
| DeepSeek | 3.0 | 0.17 |
| GPT-6-luna | – | 0.20 |

A `!newAction` call also includes one code-writing model call. Counting that call too, the code route still needs about 6 to 12 times fewer model calls per correct block.

**5. Runs that used `!placeHere` more scored lower. In the flower that holds almost exactly; in the church only loosely.**

![Final score vs how often a run used !placeHere](figures/tool_instr_runs.png)

- **Flower:** the 8 runs fall in the order of their `!placeHere` share (ρ = −0.98, exact p = 0.0004), from GPT-6-luna (0–3% share, 97.8 and 100) down to DeepSeek (71–81%, 86.2 and 83.3).
- **Church:** ρ = −0.55, p = 0.17. Haiku's combined run scored 70.1 with a 34% share.
- **This does not separate tool choice from model ability**, because each model's two runs sit together. Result 3 is the within-model evidence.

### Why the blocks land in the wrong place

`!placeHere` puts the block in the cell where the agent's feet are. To use it on a blueprint cell, the agent walks there with `!goToCoordinates(x, y, z, closeness)` and then places.

- **Agents stop short.** In 1,006 of the 1,424 walks before a placement, they asked for closeness 1, and the walk stops anywhere within 1 block. Only 212 walks asked for closeness 0.
- **Under half of the blocks hit the target.** 635 of 1,424 placed blocks (45%) landed in the target cell. 443 were one cell off sideways, 66 further off sideways, and 280 at the wrong height: an agent standing on blocks it has already placed has its feet one level up.
- **The result is truthful.** It says where the block went ("Placed oak_planks at (-15, -59, 31)"), and the next blueprint check lists the mistake. Nothing hides the error from the agent; the agent chose a command whose description advised against this use.

### Examples

**1. Walking near the cell, placing at its feet** (church, Grok, baseline):
- bob walks with `!goToCoordinates(-15, -59, 32, 1)`, then `!placeHere("oak_planks")`.
- The plank lands at (-15, -59, 31), a cell the blueprint keeps empty.
- alex, a few minutes later, walks to (-15, -60, 32) and its plank lands at (-15, -59, 33): one cell over and one level up.

**2. An agent notices, and the lead states the rule** (church, Haiku, combined condition):
- andy → jill, +18 min: "my placeHere put an oak plank at -13,-59,37, not the support spot -16,-60,38. Not placed there yet. Retrying now."
- jill, the lead, +22 min: "Andy, pick up the stair at -16,-60,37 and retry at -14,-59,36. Don't use placeHere for structure blocks."
- Before her message the team had used `!placeHere` 21 times. In the remaining 28 minutes it used it 6 times, 4 of them by jill herself.

### Links to other modes

- **Write after write (section 2).** A misplaced block has to be removed, and 343 of the 403 blocks in empty cells were. Some cleanup removes teammates' blocks as well.
- **Loops (section 1).** The walk, place, check cycle repeats per block. Grok and DeepSeek ran it up to 330 times in one run.
- **A related build problem, not counted here.** `!collectBlocks` mines the nearest blocks of a type, which in a build are usually blocks already placed in the structure: 4,940 correct blocks were broken this way in the same 16 runs. Its description gave no warning in these runs, so that is not disobedience. Since 2026-12-28 its description warns about both risks (tracker #50, code hash a8e2b43490ba).

### Limits of this measure

- **Small sample.** One run per task, model and condition. Model-level shares are solid (hundreds of commands each); run-level scores are not.
- **Disobedience is inferred from use.** We can't see whether an agent read the instruction. GPT-6-luna's pattern (allowed use in cooking and crafting, none in builds) is the strongest sign of reading it. Haiku's lead quoting the rule shows the model can state it.
- **Harness.** These runs are on 8e3a1cbc59dd, not the committed harness of sections 1–3.
- **Blueprint grid only.** Placements are logged only inside the blueprint grid. Blocks outside it are counted from the command's output.

---

## 5. How the modes feed each other

- **Futile-search loop → chatter → timeout.** Agents search again and again for items that aren't needed or aren't nearby, then ask everyone for them.
- **False hand-over claim → accepted without checking → failed crafts and misrouted items** (section 3). Receivers who do check fall into ask loops instead (section 1).
- **False belief about who holds what → items routed to the wrong teammate → WAW** (sections 2 and 3).
- **Turn-away lock → retry storms.** These are worst with 6 agents: 99% of runs have chains of 3 or more.
- **Competing consolidators and exactly-enough materials → WAW that can't be undone.** Lectern and chest_minecart have no spare planks or paper.

## 6. Parts that are harness behaviour, not agent behaviour

You asked that agents fail for non-deterministic reasons. These measured parts are deterministic harness behaviour. None of them are fixed; any fix needs your approval.

| Harness behaviour | Size | Fix entry |
|---|---|---|
| Multi-count craft loss | 16 runs, 10 of them lectern; success 12% vs 64% | H19 |
| Toss-based give: bystander pickup, self pickup, too close | About 900 failed gives; 17 of the 50 false hand-over claims; bystander pickups among WAW events | Not filed yet |
| Interrupted give returns `undefined` with no failure text | 161 gives; 2 of the 50 false hand-over claims | Not filed yet |
| Conversation lock turns messages away | 32% of messages | Design question |
| Pending reply overwritten by a newer message | 1,088 commands never re-issued, 108 of them gives | Not filed yet |

## 7. Limits

- **Keyword matching.** Requests and claims are found by keywords. On a sample of 10 ask loops, about 8 were real repeated requests. Section 3's checked false claims were right in 21 of 22 sampled.
- **Progress counts materials only.** It ignores position, crafting tables and furnaces.
- **WAW precision is barely checked.** I read 2 events against the logs. One was real; the other was a relay step, which the 60-second rule now removes. A larger spot check is still needed.
- **Wood is pooled.** Wood variants are treated as interchangeable, as the planner says.
- **A dropped measure.** I tried "circular asking" (A asks B for an item, then B asks A for it) and dropped it: it mostly counted the opening round where everyone asks everyone what they hold.
