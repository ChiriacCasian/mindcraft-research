# Collaboration failures: hard2.0x2-crafting-20261207

Batch folder: `research/results/batches/hard2.0x2-crafting-20261207/`. Runs are named by their timestamp prefix (for example `204617`). The full folder name is `20261207-<prefix>_multiagent_crafting_requires_ctable_<task>_…_num_agents_6_<model>+…`. Quotes use `<prefix>…/agents.log:<line>`.

## 1. Overview

48 runs with 6 agents each. 16 passed. All 32 failures hit the 500 s timeout (504–509 s).

| Model | chest_minecart | cyan_banner | cyan_bed | gray_wool | purple_wool | spectral_arrow | Total | Median pass time |
|---|---|---|---|---|---|---|---|---|
| Haiku 5.5 | 0/2 | 0/2 | 0/2 | 2/2 | 2/2 | 0/2 | **4/12** | 199 s |
| GPT-6-luna | 0/2 | 0/2 | 0/2 | 2/2 | 2/2 | 1/2 | **5/12** | 317 s |
| Grok | 1/2 | 0/2 | 0/2 | 2/2 | 2/2 | 0/2 | **5/12** | 290 s |
| DeepSeek | 0/2 | 0/2 | 1/2 | 1/2 | 0/2 | 0/2 | **2/12** | 339 s |
| All | 1/8 | 0/8 | 1/8 | 7/8 | 6/8 | 1/8 | **16/48** | |

- **Tasks split into easy and hard.** gray_wool and purple_wool need only 2×2 recipes, so no crafting table is needed. Those tasks produced 13 of the 16 passes. The other four tasks need the table, which only andy holds, and only 3 of their 32 runs passed. The 2×2 crafts are cyan_dye, cyan_wool, planks and sticks.
- **Message volume.** Agents sent 16,111 messages, not counting automatic replies, which is about 336 per run. On top of that came 5,869 automatic busy bounces.

| Model | Requests per run | Input tokens per run | Output tokens per run | Cache-read tokens per run (approx.) | Median latency |
|---|---|---|---|---|---|
| Haiku | 506 | 1,968k | 54.9k | 0 | 1.06 s |
| GPT | 428 | 1,138k | 63.8k | ~410k | 2.46 s |
| Grok | 531 | 1,459k | 30.6k | ~770k | 1.21 s |
| DeepSeek | 582 | 1,538k | 26.9k | ~260k | 1.01 s |

Cost was not computed because the logs carry no price data.

**Main milestone used below:** the first moment one agent's inventory held a complete ingredient set for the target. Intermediates count, and only 2×2 crafts may be missing. Every passing run reached this milestone. 21 of the 32 failures never did.

---

## 2. Top 2 collaboration failure modes (all models)

### G1. Pooling never converges on one holder (`no_single_owner`)

**Definition.** The team never gets every ingredient into one inventory.

- Several agents act as collector at the same time.
- Pairs send each other their items in crossing hand-overs, each trying to become the crafter.
- Items an agent has just received get passed on again.

As a result, stocks stay split until timeout.

| Per model | Haiku | GPT | Grok | DeepSeek | All |
|---|---|---|---|---|---|
| Failed runs | 8 | 7 | 7 | 10 | 32 |
| Failed runs where no agent ever held a complete set | 1 | 5 | 6 ¹ | 9 | **21** |
| … of which the team **jointly still held a complete set** at timeout | 0 | 5 | 4 | 7 | **16** |
| Crossing-swap episodes (A→B and B→A within 60 s) | 2 | 1 | 17 | 10 | 30 |
| Forwarded gives (re-giving an item just received), per run | 2.0 | 3.1 | 10.3 | 3.2 | |

¹ Includes Grok `200719`, which completed the set 5 s before timeout.

**Did it cost runs? Yes. This is the largest single cause in the batch.** In 16 failed runs the materials existed and only the hand-over was missing. Haiku avoided this mode, pooling at one agent in 7 of its 8 hard runs, but then failed on the table (see MS1).

**Examples**

1. `204617…/agents.log:3096`, `:3122`, `:3142`, `:3394` (DeepSeek, purple_wool, 19:53:01–19:53:39, about 80–115 s before the end):
   > andy sending message to jill: Jill, it's urgent. I just need a bit of red dye for purple wool. Quick trade?
   > jill sending message to andy: Sure, catch! !givePlayer("andy", "red_dye", 1)
   > andy sending message to jill: !givePlayer("jill", "blue_dye", 1)

   Jill then says "Got the dye swap! Now let's get this wool crafted." and "I've got both colors now." (`:3394`), which is false. The two agents swapped dyes instead of one of them collecting both. At timeout andy holds red_dye and jill holds blue_dye. Every other model passed this 3-item task 2/2.

2. `202010…/agents.log:2682` and `:2769` (DeepSeek, gray_wool, 19:25:07 and 19:25:16, about 220 s before the end):
   > bob full response to andy: ""Perfect! Let me give you the white dye and white wool so you can make gray dye then gray wool.
   > andy full response to bob: ""No white dye here, but I do have the ink sac and a crafting table. Let me hand you the ink sac, you make black dye with it, then combine with your white wool.

   Both agents decided to be the giver in the same 10 s. A bystander picked up the dropped white dye (a harness effect) and kept it. At timeout bob holds black_dye and black_wool, and alex holds the white_dye. No one ever combined them.

3. `221226…/agents.log:3114` and `:3540` (GPT, chest_minecart, 21:19:41 and 21:20:55):
   > kate sending message to jill: Bob picked up Alex’s 3 oak planks intended for me.
   > bob sending message to jill: I have 4 iron and 5 planks, but no chest or minecart. We still need 1 iron and 3 planks to craft both.

   Kate is the agreed collector, but bob keeps a second stock and talks as if he were the crafter. Three planks bounce between alex, bob and andy through intercepted gives. At timeout the complete set is spread over three agents: bob has 5 planks and 4 iron, andy has 3 planks and the table, and alex has 1 iron.

### G2. A false ingredient requirement spreads through the team (`untested_belief` + `futile_search`)

**Definition.** One agent claims an item nobody holds is required:

- white wool instead of the black wool the team holds;
- lapis_lazuli instead of the blue dye teammates hold;
- logs on a map with no trees.

Teammates repeat the claim and act on it. They poll every teammate for the item and search for sheep, ore or trees. Nobody tests the craft with what they already hold.

The crafting-plan tool lists raw source items as missing in 289 of its 312 outputs (lapis_lazuli, oak_log and others) instead of the intermediates teammates hold, so the lapis and log hunts are partly caused by the tool. The white-wool claim, however, contradicts the tool. Its plans say `Craft 6 cyan_dye + 6 black_wool -> 6 cyan_wool` (45 times), and say the same for purple wool (31 times) and gray wool (33 times).

| Per model | Haiku | GPT | Grok | DeepSeek |
|---|---|---|---|---|
| "White wool is required / black wool won't work" messages per 100 messages (wool tasks) | 4.3 | 9.2 | 11.1 | 7.5 |
| Wool-task runs with 3 or more such claims | 6/8 | 7/8 | 7/8 | 7/8 |
| Failed wool-task runs where no agent ever dyed black wool | 1/4 | 3/4 | 2/4 | 6/6 |
| Failed runs where white wool or sheep made up ≥25% of the last 2 minutes of messages while the black-wool route was still open | 1 | 4 | 1 | 2 |
| Messages mentioning lapis, per 100 messages (all tasks) | 12.4 | 6.6 | 27.6 | 17.3 |

**Did it cost runs? Yes, in about 8 runs**, the ones counted in the last-two-minutes row. In each, the team still held a complete black-wool route at timeout but was hunting sheep. The claim is also very common: 51% of all messages in the batch mention items nobody holds or needs. That chatter appears at the same rate in passing runs, so on its own it is a time sink rather than a decider.

**Examples**

1. `214919…/agents.log:269` (20:49:52) and `:3311` (20:57:18, 41 s before the end) (GPT, cyan_banner):
   > bob sending message to andy: I don’t have wool besides one black wool, so we’ll need to find white wool or sheep.
   > kate sending message to jill: !startConversation("jill", "I have five black wool, but no white/cyan wool, string, or banner. Black wool can’t be dyed cyan, so we still need six white wool or another route.

   Bob's claim in the first minute became team belief. At timeout the team held 6 black wool, 6 cyan dye, sticks and the table, yet 71 of the last 93 messages were about wool, sheep or string.

2. `230615…/agents.log:801` (22:07:38) and `:858` (22:07:43) (DeepSeek, purple_wool):
   > andy full response to jill: ""Wait, we need white wool for purple wool, not black. Purple wool is purple dye + white wool.
   > andy full response to bob: ""I don't have any wool at all, just dye. I'll give you the purple dye—you find white wool, then craft it.

   From line 898 (22:07:48, 425 s before the end) bob held purple_dye and black_wool, which is the whole recipe. He never tried the craft, and 65 of the last 75 messages were about white wool or sheep. The run was lost on a task the other models passed 6/6.

3. `194257…/agents.log:3394` and `:3775` (Haiku, cyan_banner, 18:48:36 and 18:49:10):
   > [kate] Inventory: {"change":{"cyan_dye":2},"now":{"black_wool":6,"green_dye":1,"blue_dye":1,"oak_log":1,"cyan_dye":4}}
   > kate full response to system: ""Thanks Jill. Still need white wool and lapis for the banner.

   Kate held every banner ingredient but went on asking for white wool (no tool told her this) and lapis (named by the tool). The team followed: 84 of the last 113 messages were about white wool or sheep. The run also hits MS1, because kate never had the table.

---

## 3. Top 2 model-specific collaboration failure modes

| Rate | Haiku | GPT | Grok | DeepSeek |
|---|---|---|---|---|
| **MS1:** hard runs where a non-table agent held a complete set and the table never reached it (run lost) | **6/8** | 1/8 | 1/8 | 0/8 |
| MS1: hubs that crafted their own table and destroyed the exactly-sized planks | **3** | 0 | 0 | 0 |
| MS1: `!stay` commands per run | **37.2** | 0.0 | 0.1 | 0.8 |
| **MS2:** search, gather or travel commands by an agent carrying task items, per run | 9.7 | 7.3 | 6.6 | **44.9** |
| MS2: same, as % of all commands | 3.2 | 2.9 | 2.0 | **13.4** |
| MS2: `goToCoordinates` per run | 2.2 | 0.0 | 0.8 | **15.7** |

### MS1. Haiku: crafter and crafting table never meet (new code `crafter_table_split`; related: `hoarding`, `budget_waste`, `waiting`)

**Definition.** The team pools every ingredient at one agent other than andy, while andy keeps the only crafting table. Neither the table nor the stack ever moves.

- The hub asks teammates for planks or "a table" instead of asking andy.
- Andy says he has "only a crafting table" and then parks with `!stay`.
- In 3 runs the hub crafted its own table from the exactly-sized planks, which made the target impossible.

**Frequency.** Haiku reached a complete set at a non-table agent in 7 of 8 hard runs, the best pooling of any model. The table reached the hub in only 1 of those 7. In the 6 losses the hub had 109–343 s left after becoming ready (median 200 s), and nobody attempted to give it the table.

The other models handled the same situation better:
- GPT hit it in 3 runs and handed the table over in all 3. One hand-over was intercepted by a bystander (`200449`, run lost). One run passed (`195633`, table delivered within 27 s).
- Grok hit it once (`195840`), and the table was passed back and forth 4 times.
- Crafting-table gives attempted, all runs: Haiku 2, GPT 4, Grok 12, DeepSeek 2.

**Did it cost runs? Yes: 6 of Haiku's 8 hard-task losses.** Haiku passed 0 of 8 table tasks.

**Examples**

1. `213952…/agents.log:2479`, `:2512`, `:2525` (cyan_bed, 20:43:56–20:43:59, 268 s before the end):
   > alex full response to andy: ""I need a crafting table. Placing one now.
   > alex full response to andy: ""I'll craft one from planks.
   > [alex] Successfully crafted crafting_table, you now have 1 crafting_table.

   Alex had 3 cyan wool and 4 planks (`:2460`). He said this while replying to andy, who holds the table. The new table used up all 4 planks (`:2536`), and the bed needs 3, so the run became unwinnable.

2. `221017…/agents.log:1264`, `:1265`, `:1617`, `:2269` (chest_minecart):
   > andy sending message to alex: Hey Alex, how's the chest minecart going? How many iron ingots and planks do you have? I can send my crafting table or help gather more.
   > alex busy: in a conversation with bob, turned away a message from andy
   > andy full response to system: ""Everyone's still tied up. I'll wait a bit before pinging again. !stay(30)""

   After the bounce, andy never repeated the offer and parked instead. Alex reached 8 planks and 5 iron at 21:13:28 (`:2077`), crafted a table (`:2156`), and reported "Crafting table took 4 planks, so I'm down to 4." (`:2269`). The chest became impossible 318 s before the end.

3. `214828…/agents.log:6145` (20:56:09) and `:6526` (20:56:40) (cyan_banner):
   > kate sending message to bob: Bob, any luck finding sheep for the cyan wool or logs for planks? I've got 6 cyan wool ready, just need a crafting table.
   > andy sending message to sam: I've got nothing but a crafting table, sorry Sam. Bob's on the logs. Let's pool everything with Kate once planks show up.

   Kate had 6 cyan wool and 4 sticks from 20:55:34 (`:5758`). She asked other teammates for planks to craft a table, and andy, who has the table, never connected it to her request. The run ended at 20:57:09.

### MS2. DeepSeek: agents holding ingredients walk off to search (`wandering` + `futile_search`)

**Definition.** Agents carrying ingredients teammates need leave to search or gather instead of handing what they hold to the collector. They look for sheep, lapis ore, oak logs, iron ore, or water for squid. This often happens right after "everyone's busy". Holdings end up scattered across the map, and later hand-overs need meet-ups at coordinates.

**Frequency.** DeepSeek issued 44.9 such commands per run, against 6.6–9.7 for the other models (4.6–6.8×). They made up 13.4% of DeepSeek's commands, against 2.0–3.2%.

**Did it cost runs? Yes.**
- In 9 of DeepSeek's 10 failures no agent ever held a complete set (G1). In 7 of those 9 the team still jointly held a complete set at timeout.
- DeepSeek was the only model to fail the easy 2×2 tasks: 3 of 4, against 0 of 12 for the other three models.

**Examples**

1. `201128…/agents.log:672`, `:684`, `:703` (cyan_banner, 19:12:39–19:12:40, about 450 s before the end):
   > andy full response to system: ""Everyone's tied up. Let me gather some white wool from sheep first, then we'll craft. !searchForBlock("white_wool", 64)""
   > bob full response to system: ""Sure, I'll search for lapis ore!
   > jill full response to system: ""Fair enough. Let me check what I can gather myself. I'll go look for some sheep nearby for white wool. !searchForEntity("sheep", 64)""

   Three holders left within 2 s of each other. Andy had 2 cyan dye, black wool and an oak log; bob and jill each had blue dye, green dye and black wool, enough dye for all 6 cyan wool between them. The team never pooled.

2. `203735…/agents.log:578`, `:586`, `:605` (chest_minecart, 19:38:43–19:38:45):
   > alex full response to system: ""Everyone's tied up. Sam, let's just use what we've got and mine the rest. I'll get some iron ore. !searchForBlock("iron_ore", 64)""
   > bob full response to system: ""Everyone's busy. I'll just find oak logs myself. !searchForBlock("oak_log", 64)""
   > jill full response to system: ""So I need 2 logs and 4 more iron. Easy enough, I can chop some trees and mine some iron. Let me start gathering.

   All three were holding planks or iron. They went looking for trees and ore on a superflat map, and at timeout the parts were spread over 5 agents.

3. `230615…/agents.log:1055` (purple_wool, 22:08:06):
   > bob full response to kate: ""No luck with Kate apparently. Let me search for sheep myself. !searchForEntity("sheep", 128)""

   From line 898, bob held purple_dye and black_wool, the entire recipe. He spent the rest of the run searching for sheep, spiders and wool, and the run was lost.

**Runners-up, not in the top 2:**
- **Grok hot-potato hand-overs.** Grok forwards items it has just received 10.3 times per run, against 2.0–3.2 for the others. It has 1.42 crossing-swap episodes per run, against at most 0.83. Its crafting table changed hands 12 times across 5 runs. 47% of Grok gives were intercepted by bystanders, against 20–29%. The interception is a harness mechanic, but the crowding around the receiver is agent behaviour: `goToPlayer` 7.8 per run. This mode shows up in 5 of Grok's 7 hard-task losses, all already counted under G1 or MS1.
- **Haiku waits after a bounce.** Haiku issued 37 `!stay` commands per run against at most 0.8 for the others, typically "Everyone's busy. I'll wait a bit and try again. !stay(30)". This plays a part in MS1.
- **Blind resend after a bounce** is not model-specific: 12–17% of bounces are followed within 20 s by a resend to the same busy agent, for every model.

---

## 4. Harness-caused issues (counts only)

| Mechanic | Haiku | GPT | Grok | DeepSeek | Total |
|---|---|---|---|---|---|
| Busy bounces ("I'm talking to someone else…") | 1,237 | 1,470 | 1,607 | 1,555 | 5,869 |
| Discarded replies ("discarding old response") | 274 | 664 | 349 | 423 | 1,710 |
| Replies sent to unread public chat ("undelivered message") | 422 | 143 | 267 | 241 | 1,073 |
| Gives intercepted by a bystander's auto-collect, out of all `!givePlayer` calls | 50/174 | 30/131 | 159/337 | 29/143 | 268/785 |
| Blocked `!endConversation` ("hallucinated command") | 97 | 47 | 61 | 17 | 222 |
| Replies with 2 or more commands, where only the first ran (single-line detection) | 0 | 1 | 402 | 28 | 431 |
| Crafting-plan outputs that list raw source items as missing (lapis_lazuli, oak_log, ink_sac, bone_meal…) | 35/37 | 65/69 | 116/125 | 73/81 | 289/312 |

**Suspected harness bug: items vanished during a crafting-table craft, 2 runs.**
- `195612:1280`/`:1343`: Haiku's 4 crafted arrows disappeared.
- `220347:3194`: GPT's 4 glowstone dust were consumed while crafting arrows.

Both teams had fixed the table split before this happened, and both runs were then lost.

---

## 5. Method and limits

**Parsing.** A Python parser read every `agents.log` line in the form `[ts] [who] text`. It classified delivered messages (`[main] a sending message to b`, with `(auto)` excluded), busy bounces, discards, undelivered messages, parsed commands, give results (`X received Y.` / `Failed to give …`), crafts, and `Inventory: {"change","now"}` snapshots. The scripts are in `/private/tmp/claude-501/-Users-user-IdeaProjects-mindcraft/8348d8b7-c691-409c-93b7-dac14b8f567b/scratchpad/batch_agents/hard2.0x2-crafting-20261207/`.

**Complete-set check (G1, MS1).** Each agent's latest `now` inventory was tested against the target, allowing for 2×2 crafts that need no table. Any non-cyan wool counts as wool, because sheep exist and black wool works.

| Target | A complete set means |
|---|---|
| cyan_bed | ≥3 cyan wool and ≥3 planks |
| cyan_banner | ≥6 cyan wool and a stick or 2 planks |
| spectral_arrow | ≥4 glowstone dust and an arrow, or flint + feather + stick |
| chest_minecart | ≥8 planks or a chest, and ≥5 iron or a minecart |
| purple_wool | purple dye (or blue + red dye) and any wool |
| gray_wool | gray dye (or black and white dye sources) and any wool |

"Team jointly held a complete set" applies the same test to the sum of all final inventories. Items lying on the ground and placed tables are not tracked, so a few borderline runs may be misclassified. Grok's andy, for example, placed his table and held no table in inventory.

**Crossing swap.** A→B and B→A gives of different items within 60 s. Episodes are de-duplicated per agent pair within 120 s.

**Forward.** A `!givePlayer` of an item type the giver had earlier received through a successful give.

**False-requirement claims (G2).** Counted with a regex over delivered messages, for example "black wool … won't/can't …", "need … white wool", "not black". It is approximate in both directions. "Last two minutes" means messages in the final 120 s of the log.

**Holder searches (MS2).** `!searchForBlock`, `!searchForEntity`, `!goToCoordinates`, `!digDown`, `!collectBlocks` and `!attack` issued while the agent's inventory held any task item. Mutton, dirt, white wool, the crafting table and similar items are excluded.

**Sample size.** With 2 repeats per model and task, the rates describe this batch only. MS1 rests on 6 of 8 Haiku hard runs against at most 1 of 8 for each other model. MS2 rests on a 4.6× gap in rate and on 3 easy-task losses. Both are clear here but are not established traits.

**Overlap.** The modes overlap. G2 often explains why G1 pooling stalled. MS2 is DeepSeek's route into G1, and Grok's hot-potato is Grok's route into G1. Each run was counted once per mode, not once overall.

**Harness separation.** Bounces, interceptions, discarded replies, public-chat replies and blocked commands are counted only in section 4. The agents' reactions to them are counted in the modes, for example andy parking after a bounce and agents asking the grabber to forward intercepted planks.
