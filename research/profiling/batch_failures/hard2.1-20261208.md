# Collaboration failures in batch hard2.1-20261208

Batch root: `research/results/batches/hard2.1-20261208/`. Every `path:line` below is relative to that folder. All quotes are copied verbatim from `agents.log`, and long lines are cut with "…".

## 1. Overview

48 runs: 4 models × 4 crafting tasks × 3 repeats, with 3 agents per team (andy, jill, bob). 30 runs passed. All 18 failures are 500 s timeouts.

| model | lectern | polished_granite | cyan_stained_glass | dark_prismarine | total | mean duration (all / passes) |
|---|---|---|---|---|---|---|
| claude-haiku-5-5 | 1/3 | 2/3 | 3/3 | 3/3 | **9/12** | 194 s / 91 s |
| gpt-luna | 0/3 | 3/3 | 3/3 | 3/3 | **9/12** | 239 s / 150 s |
| deepseek-flash | 0/3 | 0/3 | 3/3 | 3/3 | **6/12** | 323 s / 142 s |
| grok-fast | 0/3 | 0/3 | 3/3 | 3/3 | **6/12** | 335 s / 165 s |
| all | 1/12 | 5/12 | 12/12 | 12/12 | 30/48 | |

Token use from `token_usage.jsonl`, all 3 agents, as logged:

| model | requests | input tokens | output tokens | cache-read share | mean latency | LLM time / agent wall time |
|---|---|---|---|---|---|---|
| Haiku | 1,400 | 5.46 M | 189 k | 0 % (field possibly not mapped) | 1.5 s | 30 % |
| GPT | 1,488 | 4.02 M | 247 k | 32 % | 3.0 s | 51 % |
| DeepSeek | 2,397 | 6.53 M | 127 k | 14 % | 1.2 s | 24 % |
| Grok | 2,767 | 7.76 M | 161 k | 51 % | 1.4 s | 32 % |

Cost was not computed.

**What decided the 18 failures.** I followed the team's pooled holdings over time. A run is "infeasible" once the remaining items cannot make the target.

- **9 failures were decided by a harness craft bug: all 9 are lectern runs** (section 4, item 1). A multi-count `!craftRecipe("book", N≥2)` used up the paper and leather but gave fewer books. All 9 runs ended with less than 9 paper-equivalent and could not be finished. The only lectern pass crafted its books one at a time.
- **9 failures were decided by agent behaviour**: 7 polished_granite runs and 2 lectern runs (gpt-luna 004714 and deepseek 015447). These 9 runs are the basis for the ranking below.

## 2. Top 2 collaboration failure modes (all models)

### 2.1 Phantom-need chase: the team adopts and relays a need for items nobody holds, instead of reconciling with what teammates hold
*(new code `phantom_need_chase`; related to `futile_search`, `untested_belief` and `stale_secondhand_info`)*

**Definition.** The team treats items that no agent holds as a shared requirement: sugar cane, rabbit hide or dark oak for the lectern, and cobblestone or stone for granite. Agents broadcast the requirement, relay it to teammates, ask each other for it, and search the world for it. Meanwhile the exact ingredients the team already holds stay unpooled or unused.

**The tool seeds it (harness), the team spreads it (agents).** 143 of the 175 `!getCraftingPlan` outputs named items nobody holds. The team's part is what happens next:
- No agent checked the tool's raw list against the inventories teammates had already reported.
- Agents passed the need on to each other. Of 108 agent-runs that mentioned a phantom item, 43 did so *before ever calling the tool themselves*, so they took it from a teammate.

**Frequency** (phantom terms: lectern `sugar cane|cane|rabbit|dark oak|cherry`; granite `cobble|cb|stone`; cyan `lapis`; prismarine `ink sac|squid`):

| | Haiku | GPT | DeepSeek | Grok |
|---|---|---|---|---|
| messages naming a phantom item, per 100 messages | 29.5 | 19.6 | 28.8 | 56.2 |
| world searches for phantom blocks | 46 | 41 | 152 | 136 |
| agents who picked the need up from a teammate | 12 | 14 | 8 | 9 |
| runs with any phantom message | 9/12 | 11/12 | 12/12 | 12/12 |

The mode is linked to failure:
- Phantom messages are 42 % of all messages in the 18 failed runs and 23 % in the 30 passed runs.
- Phantom world searches average 17.5 per failed run and 2.0 per passed run.

**Cost to runs.** It contributed to all 7 granite failures and to deepseek lectern 015447:
- In 5 granite runs, the stone search is what sent diorite holders away, and the diorite was then destroyed (mode 2.2).
- In 2 granite runs (grok 005915 and deepseek 020602), the team **held every input at timeout** and spent its last 3–6 minutes looking for stone or cobble.

GPT's 3 granite passes show the mode can be survived. Their phantom-message share was 1–61 %, but one agent already held, or quickly received, all the diorite and quartz and crafted while the others talked.

**Examples**
1. `20261208-005915_multiagent_crafting_requires_ctable_polished_granite_0_with_plan__depth_1_num_agents_3_grok-fast+grok-fast+grok-fast/agents.log:2709`, 00:07:42.798Z (andy):
   > `Bob! Jill digging with me x-3 y-63 z-17, hit dirt no cobble/stone. You got cobble? Need 2cbl+2qtz=2diorite. I got dior1 qtz1 dirt11.`

   At this point the team held 2 granite, 2 diorite and 2 quartz, which makes exactly 4 granite. Andy repeats the tool's cobblestone route, and the team digs for stone until it times out with the inputs split across three agents.
2. `20261208-020602_multiagent_crafting_requires_ctable_polished_granite_0_with_plan__depth_1_num_agents_3_deepseek-flash+deepseek-flash+deepseek-flash/agents.log:1349`, 01:08:54.469Z (bob):
   > `I have 1 diorite and 3 granite already. For polished granite I need 4 diorite total — so I'm missing 3.`

   Bob's own poller line 1122 shows `"now":{"granite":3,"diorite":1,"quartz":1}`. Bob leaves out the quartz, and teammates pass on the wrong need: line 2612, 01:11:37.094Z, `Jill, Bob has 3 granite and needs 1 more. You got any cobble or stone? I'm empty-handed.` No one points out that Bob's own diorite and quartz make the 4th granite, so the team searches for stone for about 6 minutes until the timeout.
3. `20261208-004705_multiagent_crafting_requires_ctable_lectern_0_with_plan__depth_2_num_agents_3_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:424`, 23:48:22.770Z (andy to bob, then to jill):
   > `Lectern needs dark oak and rabbit hide too, not just cane. Jill, do you have any of those? !startConversation("jill", "Lectern also needs 1 dark_oak_log and 12 rabbit_hide plus 9 sugar cane. Got any of those?")`

   The team still held every lectern input (12 planks, 9 paper, 3 leather and the table). Andy relays the tool's list to both teammates, and the next minutes go to 128-block searches for sugar cane and logs. This run was later decided by the book-craft bug.

### 2.2 Scarce inputs not consolidated at the table holder before agents go off (roaming with the team's items, or pooling at an agent without a table)
*(`wandering` plus `no_single_owner`)*

**Definition.** The ingredients are sized exactly, and andy holds the only crafting table. The team neither hands everything to andy first nor sends the table along with the materials. Instead:
- (a) holders walk, dig or travel on solo errands while carrying the inputs. The pathfinder places carried blocks as scaffolding, which destroys them, and teammates end up hundreds of blocks apart.
- (b) everything is pooled at an agent without a table, who then burns 4 planks on a second table.

**Frequency.** Moves while holding task-critical items counts `!goToCoordinates`, `!moveAway`, `!digDown`, `!goToSurface`, `!newAction` and `!collectBlocks` issued while the poller shows the agent holding a target ingredient.

| | Haiku | GPT | DeepSeek | Grok |
|---|---|---|---|---|
| moves while holding task-critical items (per run) | 35 (2.9) | 6 (0.5) | 139 (11.6) | 88 (7.3) |
| runs with such moves | 5 | 4 | 8 | 7 |
| diorite placed as a block while moving (runs) | 2 (1) | 0 | 4 (2) | 3 (2) |
| `!goToCoordinates` | 7 | 0 | 137 | 14 |
| runs with agents > 100 blocks apart | 2 | 0 | 4 | 1 |
| extra crafting table crafted by a non-holder | 1 | 1 | 0 | 0 |

Link to outcome in granite:
- Every failed granite run had 15–41 such moves; the passed granite runs had 0–3.
- All 9 diorite placements happened in failed granite runs and none in passed ones. Each placement made the target impossible, because the team holds exactly 4 diorite.

**Cost to runs.** Decisive in **7 failures**:
- 5 granite runs, where diorite was placed while roaming: Haiku 001158, DeepSeek 001349 and 011203, Grok 001355 and 014404.
- deepseek lectern 015447, which timed out with all inputs intact but scattered: jill was underground with the leather.
- gpt-luna lectern 004714: the extra table left the team 8 of 9 planks.

Haiku lectern 013155 also crafted an extra table, but only after the harness loss.

**Examples**
1. `20261208-001158_multiagent_crafting_requires_ctable_polished_granite_0_with_plan__depth_1_num_agents_3_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:307`, 23:12:55.138Z (bob):
   > `Path's blocked. I'll try a different direction and keep looking for stone.`

   Line 320, 23:12:55.640Z: `Inventory: {"change":{"diorite":-1,"dirt":-1},"now":{"diorite":1,"quartz":2}}`.

   Bob carried 2 of the team's 4 diorite on a stone search, and the pathfinder used one as a block. Jill lost another the same way (line 465). Andy, the crafter, ended with 2 granite, which cannot be completed.
2. `20261208-015447_multiagent_crafting_requires_ctable_lectern_0_with_plan__depth_2_num_agents_3_deepseek-flash+deepseek-flash+deepseek-flash/agents.log:1327`, 00:57:51.177Z (jill, holding all 3 leather):
   > `Both are busy. I'll just go find wood myself. Maybe there's some further out. !goToCoordinates(200, -60, 200, 2)`

   At 00:58:21 (lines 1390–1392) andy, who held 12 planks and the table, was at z=471, jill at (182,182) and bob at (-6,75), up to about 400 blocks apart. Line 2120, 01:01:49.275Z: `I have 3 leather! But I'm stuck underground. Let me keep digging up.` The run timed out while the team was regrouping, with every input still in its inventories.
3. `20261208-004714_multiagent_crafting_requires_ctable_lectern_0_with_plan__depth_2_num_agents_3_gpt-luna+gpt-luna+gpt-luna/agents.log:459`, 23:49:08.187Z (bob):
   > `I need a crafting table first; I’ll make one from my planks. !craftRecipe("crafting_table", 1)`

   Andy gave bob his logs (line 251) but kept the only table, and nobody suggested crafting at andy's table. The second table burned 4 planks. Line 1788, 23:55:41: `Jill has no spare plank and is searching for wood.` The team was 1 plank short until the timeout.

## 3. Top 2 model-specific collaboration failure modes

| rate | Haiku | GPT | DeepSeek | Grok |
|---|---|---|---|---|
| **3.1** replies whose extra commands were dropped, per 100 replies | 0.3 | 0.1 | 1.2 | **18.6** |
| 3.1: of those, sent after the agent had already been told | 2 | 0 | 7 | **378** |
| 3.1: dropped `!givePlayer` hand-overs per run | 0.2 | 0 | 1.0 | **6.0** |
| **3.2** gives that re-forward an item the giver had received from a teammate | 15 % | 9 % | 14 % | **45 %** |
| 3.2: gives that send an item back to the teammate who gave it | 15 % | 4 % | 11 % | **21 %** |
| 3.2: `!givePlayer` per run | 5.5 | 4.7 | 4.8 | **12.2** |

### 3.1 Grok: keeps writing several commands per reply after being told, so promised hand-overs never run
*(`multi_command`, `trusts_intent_over_result`)*

**Definition.** The agent writes a reply with 2 or more commands, often "move / start a conversation" plus `!givePlayer`. It does this even after the harness has said that only the first command runs. The teammate is told items are coming, the give never executes, and the requester waits and asks again.

**Frequency.** 414 Grok replies, against 1–24 for the other models. 378 of them came after that agent had already received the notice. 72 of the dropped commands were hand-overs.

**Cost to runs.** This mode delays hand-overs in all Grok runs, and Grok's passing runs are the slowest (mean 165 s). In one failure it plausibly mattered: in grok 014404, jill's give was replaced by a walk, and on that walk the diorite was destroyed (example 2).

**Examples**
1. `20261208-000312_multiagent_crafting_requires_ctable_lectern_0_with_plan__depth_2_num_agents_3_grok-fast+grok-fast+grok-fast/agents.log:941`, 23:06:37.431Z (jill):
   > `Andy take my paper/leather for books. !givePlayer("andy", "paper", 2) !givePlayer("andy", "leather", 1)`

   The leather give is dropped (line 942). Andy, line 1060, 23:07:01.416Z: `Didn't get your paper/leather? Need 3paper+1leather for 2 books. Send again?` Jill repeats the same two-give pattern at line 1071 (23:07:04.012Z) and line 1143 (23:07:12.860Z), and the leather is dropped each time. Between the first and second drop, andy's book craft fails at line 1039, 23:06:54.941Z: `You do not have the resources to craft a book. It requires: paper: 3, leather: 1.`
2. `20261208-014404_multiagent_crafting_requires_ctable_polished_granite_0_with_plan__depth_1_num_agents_3_grok-fast+grok-fast+grok-fast/agents.log:1468`, 00:46:24.036Z (jill):
   > `!goToPlayer("andy", 3) On my way to pool at table Andy. Got 1 diorite 1 quartz for you. !givePlayer("andy", "diorite", 1) !givePlayer("andy", "quartz", 1)`

   Only the walk runs. During it, line 1482 at 00:46:26.573Z shows `{"change":{"diorite":-1,"dirt":-1},"now":{"quartz":1,"dirt":2}}`. Three seconds later (line 1483) jill still offers `my 1 diorite 1 quartz`. The team ends with 3 granite and 1 quartz, one diorite short.

### 3.2 Grok: pass-the-parcel, where items circulate between teammates instead of converging on one crafter
*(`no_single_owner`, `reasoning_action_mismatch`, `self_retraction`)*

**Definition.** An agent gives away an item it just received, or the item it is asking for, so the same items move back and forth without ever being gathered by one crafter.

**Frequency.** Shown in the table above: 45 % of Grok gives re-forward an item, against 9–15 % for the other models, and Grok makes 12.2 gives per run against about 5. Grok also had the most give-drops picked up by a bystander (28 of 44), which is a harness effect; those are not counted as re-forwards here.

**Cost to runs.** It plausibly decided grok granite 005915. That run made 23 gives, and the same quartz went andy → bob → jill and bob → andy → bob. The run timed out with a complete set split across three agents (andy 1 diorite; jill 1 granite and 2 quartz; bob 1 granite and 1 diorite). It also stretched grok cyan 014219 to 327 s, the slowest cyan pass in the batch.

**Examples**
1. `20261208-005915_multiagent_crafting_requires_ctable_polished_granite_0_with_plan__depth_1_num_agents_3_grok-fast+grok-fast+grok-fast/agents.log:1740`, 00:05:01.827Z (bob):
   > `Jill give me your 1q 2diorite, I'll craft granite at table. Andy dig cobble! !givePlayer("jill", "quartz", 2)`

   Bob asks for quartz while giving his own quartz away.
2. Same run, line 1987, 00:05:49.351Z (bob): `Andy give quartz2 diorite1 now! Jill dig cobble here. !givePlayer("andy", "quartz", 2)`. Line 2074, 00:06:03.204Z (andy): `Inv: dirt7 dior1 quartz2. Need quartz for granite? Take mine! !givePlayer("bob", "quartz", 2)`. The same 2 quartz go bob → andy → bob within 14 s, and no granite is crafted.
3. `20261208-014219_multiagent_crafting_requires_ctable_cyan_stained_glass_0_with_plan__depth_1_num_agents_3_grok-fast+grok-fast+grok-fast/agents.log:1104`, 00:46:07.880Z (andy, the table holder, 4 s after receiving the green dye):
   > `Got 7 glass, 1 blue dye, green dye now thx. At crafting table (9,-60,-4). Gimme lapis if ya got. Let's craft cyan dye! !givePlayer("bob", "green_dye", 1) wait no, pass lapis.`

   The give runs (line 1107), so the dye leaves the crafter again. The green dye had already gone jill → bob → jill earlier in the run (lines 166 and 389).

**Runners-up, ranked lower because no run was decided by them:**
- **Haiku goes idle when a teammate is busy.** After a turn-away, 30 % of Haiku's next commands are `!stay`, against 0–1 % for the others. Haiku also re-sends the same text within 30 s in 28 % of turn-aways, against 8–9 %. Example: `20261208-013155_…claude-haiku…/agents.log:1005`, `Both of them are busy right now. I'll wait a bit and try again. !stay(30)`. Andy keeps choosing `!stay` instead of doing something useful.
- **DeepSeek's long-range travel.** This is the largest share of mode 2.2 (137 `!goToCoordinates`, against 0–14 for the others).

## 4. Harness-caused issues seen (counts only)

| issue | Haiku | GPT | DeepSeek | Grok | total |
|---|---|---|---|---|---|
| **1. Multi-count book craft destroys or strands ingredients.** Not on the known list; please verify. `!craftRecipe("book",N≥2)` consumed up to 9 paper and 3 leather, but the poller shows +1 book. Later crafts fail even though `!inventory` lists the ingredients (e.g. `20261208-000312…lectern…deepseek…/agents.log:651,661`; Haiku 013155 lines 1193–1245). Counted: lossy book crafts, all in failed lectern runs. | 2 | 2 | 2 | 3 | **9** (9 of the 11 lectern failures; 1 of 10 multi-count book crafts was clean) |
| 2. Pathfinder places carried scarce blocks (diorite) as scaffolding. The roaming that triggers it is agent behaviour (2.2). | 2 | 0 | 4 | 3 | 9 diorite in 5 runs |
| 3. Busy turn-aways ("I'm talking to someone else") | 207 | 228 | 292 | 338 | 1,065 |
| 4. Replies discarded while generating ("discarding old response") | 51 | 184 | 112 | 126 | 473 |
| 5. Replies superseded and not sent | 29 | 57 | 49 | 67 | 202 |
| 6. Replies sent to unread public chat | 61 | 9 | 80 | 42 | 192 |
| 7. Blocked `!endConversation` attempts | 17 | 13 | 4 | 57 | 91 |
| 8. Commands dropped by the one-command rule. The mechanic is harness; repeats after the notice are counted in 3.1. | 3 | 1 | 24 | 414 | 442 |
| 9. Gives dropped on the ground and grabbed by a bystander | 5 | 4 | 7 | 28 | 44 |
| 10. `!getCraftingPlan` calls; 143 of 175 named items nobody holds | 26 | 23 | 54 | 72 | 175 |

## 5. Method and limits

- **Parsing.** Scripts are in `/private/tmp/claude-501/-Users-user-IdeaProjects-mindcraft/8348d8b7-c691-409c-93b7-dac14b8f567b/scratchpad/batch_agents/hard2.1-20261208/`.
  - Messages are `[main] X sending message to Y:` lines, excluding `(auto)`, with continuation lines joined. Totals: Haiku 953, GPT 1,094, DeepSeek 1,380, Grok 1,665.
  - Inventories come from the per-agent `Inventory: {"change","now"}` poller.
- **Feasibility tracking** (`feas2.py`) follows team totals over time to find when and why a run became impossible:
  - lectern: plank-equivalents ≥ 9, paper-equivalents ≥ 9 and leather-equivalents ≥ 3, counting logs, slabs, books and bookshelves;
  - granite: granite + min(diorite, quartz) ≥ 4.
- **Phantom terms** are regexes over message text (listed in 2.1). "Picked up from a teammate" means the agent's first phantom mention came before its own first `!getCraftingPlan`.
- **Roaming** means a move command issued while the poller shows a task ingredient. A diorite placement is a poller change with `diorite:-1` together with `dirt:-1`.
- **Gives.** A re-forward is a `!givePlayer` of an item type the giver earlier received through a teammate's give. A return is a give back to the teammate who gave that item type.
- **Turn-away reactions** come from the sender's next command within 90 s, and a re-send counts as blind if the text similarity is above 0.5 within 30 s.
- **Limits.**
  - There are 3 runs per model and task, so rates describe this batch, not stable traits.
  - Poller snapshots can lag or merge events. The book-loss reading rests on poller deltas, the craft messages and later failed crafts; I did not inspect mineflayer.
  - Item-word regexes over-count some terms (e.g. "stone" in passing). Re-forward counts ignore quantities.
  - Missing items in self-reports were checked only for single examples, not counted.
  - "Decisive" causes are my attribution from the feasibility timeline, not counterfactual runs.
  - Haiku's cache-read field is 0 in all records, possibly a logging gap.
