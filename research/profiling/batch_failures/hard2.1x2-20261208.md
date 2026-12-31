# Collaboration failures in batch hard2.1x2-20261208 (6-agent crafting)

Run IDs are short. Section 5 maps each ID to its folder under `research/results/batches/hard2.1x2-20261208/`. Line numbers refer to that run's `agents.log`.

## 1. Overview

48 runs: 4 models × 4 tasks × 3 repeats, 6 agents per team. 18 passed. All 30 failures hit the 500 s timeout, so their durations are 503–508 s.

| Model | cyan_stained_glass | dark_prismarine | polished_granite | lectern | Total | Mean pass duration |
|---|---|---|---|---|---|---|
| GPT-6-luna | 3/3 | 3/3 | 0/3 | 0/3 | 6/12 | 280 s |
| Haiku 5.5 | 3/3 | 1/3 | 0/3 | 0/3 | 4/12 | 251 s |
| Grok | 3/3 | 3/3 | 0/3 | 0/3 | 6/12 | 238 s |
| DeepSeek | 1/3 | 1/3 | 0/3 | 0/3 | 2/12 | 413 s |

Milestones in passed runs, in seconds after self-prompting started:

- **Full recipe held by one agent:** Haiku 87–331, GPT 124–352, Grok 114–236, DeepSeek 196 and 299.
- **First completed give, median over all runs:** Haiku 12, GPT 41, Grok 48, DeepSeek 116.

Tokens per run (all 6 agents):

| Model | Requests | Input | Output | Cache read (% of input) | Mean latency | Rough LLM-wait share |
|---|---|---|---|---|---|---|
| GPT-6-luna | 422 | 1.13 M | 63 k | 37% | 2.5 s | ~45% |
| Haiku 5.5 | 505 | 1.96 M | 54 k | 0% | 1.2 s | ~23% |
| Grok | 489 | 1.39 M | 29 k | 54% | 1.3 s | ~28% |
| DeepSeek | 618 | 1.67 M | 30 k | 16% | 1.2 s | ~26% |

The LLM-wait share is requests × mean latency ÷ (6 × run duration). It is rough because requests overlap. Cost was not computed.

## 2. Top 2 collaboration failure modes (all models)

### 2.1 The pool never converges on one crafter (`no_single_owner`, with competing or shifting hubs)

**Definition.** The required ingredients exist in the team, but they are never held by one agent who also has crafting-table access. This happens in three ways:

- Several agents act as collectors.
- Items are spread out while agents count them.
- An agent who has the full set hands it on, or waits, instead of crafting.

**How often.** Every one of the 18 passes had the full recipe at one agent. Of the 30 failures, 26 never did. In polished_granite no agent ever held more than 3 of the 4 granite-units (granite, or a diorite + quartz pair); in 10 of the 12 runs none held more than 2. In the other 4 failures one agent did hold the full set:

- H-dark-012507 and H-dark-021408: the table stayed with andy.
- G-lect-010351: andy held everything plus the table, but his book crafts failed and he then gave logs and a book to sam.
- K-lect-015935: alex held everything. All three gives he sent toward andy's table were picked up by teammates standing next to andy.

"Competing hubs" means at least 2 agents each received at least 2 key-item gives. It appears in 23 of 30 failures and 9 of 18 passes.

| Model | Failed runs | Failed, never pooled at one agent | Failed, competing hubs | Passed, competing hubs |
|---|---|---|---|---|
| GPT-6-luna | 6 | 5 | 6 | 2/6 |
| Haiku 5.5 | 8 | 6 | 8 | 3/4 |
| Grok | 6 | 5 | 4 | 3/6 |
| DeepSeek | 10 | 10 | 5 | 1/2 |
| All | 30 | 26 | 23 | 9/18 |

**Did it cost runs?** Yes. This is the immediate blocker in all 12 polished_granite failures, in the 4 DeepSeek cyan and dark failures, and in both Haiku dark failures. Lectern failures also have the extra-table problem (see the runner-up below).

**Examples**

1. G-gran-003359/agents.log:1533 and :1940
   - 23:37:19, jill to bob: "I’ve got 1 quartz and 1 diorite to contribute. I’ll pass them over so we can pool the ingredients."
   - 23:38:20, sam to jill: "I’m coordinating materials for polished granite: we need 4 cobblestone and 7 quartz, or 4 granite."
   - Bob and sam both collected; kate then sent her pair to sam (:2063). The run ended with granite and diorite spread across jill, kate and sam, and no agent ever held more than 2 of the 4 units.

2. D-dark-024254/agents.log:3355
   - 01:49:25, andy to sam: "I've got 3 shards right here. So you have 1, I have 3, that makes 4 total. We just need the ink sac now."
   - All 8 shards still existed (at the end andy had 3, bob 3, alex 1, sam 1). The team counted only the two speakers, concluded it was short, and kept searching for water and squid. The best single agent ever held 4 of the 9 items.

3. H-dark-021408/agents.log:3014
   - 01:18:32, sam to kate: "Yeah Kate, go for it. I still need 5 prismarine shards and 1 ink sac. Holler if you find any and I'll get the crafting going."
   - Sam had held 8 shards and the black dye since 01:17:57 (:2696) but did not know it. The pool moved to kate (:3669–3676), and the table reached her at 01:22:30 (:4460), 13 s before the timeout.

### 2.2 One agent's planner shortfall is relayed as the team's need (new code `relayed_phantom_need`; related to `futile_search` and `stale_secondhand_info`)

**Definition.** !getCraftingPlan works from the asking agent's own inventory and names raw items nobody holds:

- cobblestone for granite;
- sugar_cane, rabbit_hide and dark_oak_log for lectern;
- ink_sac for dark prismarine;
- lapis_lazuli for cyan glass.

The tool is at fault for that (see section 4). The collaboration failure is how teams handled it: agents broadcast the shortfall as "we need X", teammates repeat it, the team searches for X, and real ingredients are held back. Nobody sums what teammates already said they hold. In polished_granite, 4 agents each held 1 diorite + 1 quartz from the start, which is exactly enough for the 4 granite.

**How often.** At least 3 agents relayed a tool-named phantom item in all 48 runs.

| Model | Phantom-item messages per 100 (all tasks) | Phantom searches per run | polished_granite: phantom messages per 100 | Granite runs that crafted any granite | Lectern phantom searches per run |
|---|---|---|---|---|---|
| GPT-6-luna | 26.0 | 3.6 | 37.5 | 2/3 | 5.0 |
| Haiku 5.5 | 49.7 | 21.2 | 62.1 | 0/3 | 33.7 |
| Grok | 68.4 | 19.7 | 84.1 | 1/3 | 26.3 |
| DeepSeek | 38.2 | 19.8 | 50.0 | 1/3 | 34.0 |

**Did it cost runs?**

- **polished_granite:** plausibly decisive. In 8 of 12 runs no granite was crafted at all, although every holder could craft one immediately.
- **lectern:** contributing. All 9 paper and 3 leather existed, yet teams searched for sugar cane and rabbits.
- **cyan and dark:** not decisive. Teams passed despite the phantom talk.

GPT relays the least, crafts granite most often, and still fails on pooling (2.1).

**Examples**

1. H-gran-003111/agents.log:2076
   - 23:34:20, andy to alex: "Alex, I've got 2 quartz and 2 diorite, no stone. Bob's holding off on the diorite and quartz until we find cobble."
   - Two holders froze their real ingredients while waiting for a nonexistent requirement. Haiku crafted no granite in any of its 3 runs.

2. D-gran-013916/agents.log:1212
   - 00:41:21, bob to andy: "Sure, let's team up! I've got 1 diorite and 1 quartz too. We need 4 cobblestone and 7 quartz total. Wanna go find some stone together?"
   - The team went digging for stone. All 4 diorite were used up as blocks while agents moved and dug (:1218, :1231, :1440, :2149), so the task became impossible.

3. D-lect-021659/agents.log:2508
   - 01:19:59, jill to kate: "Hey Kate, can you help grab sugar cane for paper? We need 5 more. Also any leather from rabbits?"
   - The team held all 9 paper at the end (andy 6, kate 1, sam 2), so the request sent a teammate looking for sugar cane on a superflat world.

**Runner-up: a duplicate crafting table bypasses the table holder (`budget_waste`).** In 6 of the 12 lectern runs an agent crafted its own table from the scarce planks instead of using andy's. That leaves 8 planks where 9 are needed, so the run cannot succeed. By model:

- Haiku: 1 (002034).
- GPT: 2 (002046; 015323, where bob and kate each crafted one).
- Grok: 1 (002234).
- DeepSeek: 2 (012155, 021659).

For example, at G-lect-002046/agents.log:590 (23:22:03) jill says "I need a crafting table first, then I can make the slabs. !craftRecipe("crafting_table", 1)" while andy held the only table. It is ranked below 2.2 because it is fatal but limited to one task. No lectern run reached a bookshelf.

## 3. Top 2 model-specific collaboration failure modes

| Metric | Haiku 5.5 | GPT-6-luna | Grok | DeepSeek |
|---|---|---|---|---|
| **3.1 Late hand-over** | | | | |
| Median first completed give (s) | 12 | 41 | 48 | **116** |
| Gives completed in first 120 s, per run | 5.0 | 3.5 | 4.2 | **1.1** |
| Runs with no give in first 120 s | 0/12 | 1/12 | 2/12 | **4/12** |
| Give attempts per 100 messages | 4.4 | 4.0 | 6.0 | **2.9** |
| "Do you have / got any" questions per 100 messages | 25.6 | 36.1 | 10.0 | 40.3 |
| cyan + dark passes | 4/6 | 6/6 | 6/6 | **2/6** |
| **3.2 Waiting with !stay** | | | | |
| !stay per 100 replies | **11.0** (534) | 0 | 0 | 0.4 (22) |
| Share of agent-time spent in !stay | **15.2%** | 0% | 0% | 0.6% |
| **Runners-up** | | | | |
| Chained-command notices per 100 replies | 0.04 | 0.03 | **14.4** | 1.0 |
| Chained commands repeated after the first notice | 0 | 0 | **611** | 18 |
| Replies lost to public chat per 100 messages | **7.9** | 0.5 | 1.7 | 2.8 |
| Second-hand inventory claims per 100 messages (% wrong) | 1.3 (20%) | **7.5 (31%)** | 0.9 (23%) | 2.0 (23%) |

### 3.1 DeepSeek counts the pool before anyone hands over (new code `census_before_pooling`; related to `ask_instead_of_track`)

**Definition.** Each agent frames the need as its own ("I need 7 more shards"). It polls teammates and keeps running team totals, which are often wrong, instead of sending items to one crafter. Hand-overs start late and stay rare.

**How often.** See the table: first give at 116 s against 12–48 s for the others, and 1.1 completed gives in the first 2 minutes against 3.5–5.0.

**Did it cost runs?** Plausibly, in DeepSeek's 4 cyan and dark failures, where the other models lost only 2 of 18 runs (both Haiku). In 3 of those 4 no agent ever held more than 5 of the 9 units.

**Examples**

1. D-dark-005303/agents.log:400
   - 23:53:44, jill to sam: "I only have 1 shard. So we've got like 4 shards between us all so far. Let me check with Bob."
   - Four agents were each asking the others for shards to craft themselves. The shards ended split between alex (5 + dye), sam (2) and andy (1 + table).

2. D-dark-024254/agents.log:747
   - 01:44:17, andy to alex: "Alex you said you got 1 shard, right? Any chance you have an extra one? We're stuck at 7."
   - The census left out jill's shard: the team had 8. No give had completed yet; the first came at 177 s.

3. D-cyan-013034/agents.log:399
   - 00:31:16, alex to bob: "I only have 1 glass. So we have 3 glass total. We need cyan dye now. Let me check with others about the dye."
   - The team kept counting while the glass stayed spread out. The first give came at 110 s. At the end the glass was split between sam (5) and kate (2), and the run failed.

### 3.2 Haiku waits on teammates with !stay, often while holding what the team needs (`waiting`)

**Definition.** After a busy bounce, or after promising to "hold" items, a Haiku agent blocks itself with !stay instead of handing over or crafting. In 191 of the 285 Haiku replies that contain !stay, the reply also gives a reason such as wait, hold, hang, busy or ping. Andy, who holds the only crafting table, issued 139 of the 528 stay actions (26%, against 17% if evenly spread).

**How often.** 11.0 !stay per 100 replies and 15.2% of agent-time, against 0–0.6% for the other models.

**Did it cost runs?** The rate per minute is similar in Haiku passes (5.7 stays/min) and failures (6.4/min), so it is a constant drag rather than a run-killer by itself. It plausibly cost both Haiku dark failures (examples 2 and 3) and kept Haiku's granite pool frozen (example 1).

**Examples**

1. H-gran-003111/agents.log:3637–3639
   - 23:37:19, andy: "Sounds good, Kate. I'll stay put here and hold the diorite and quartz." followed by "!stay(120)".
   - The agent with 2 diorite, 2 quartz and the table parked for 2 minutes. No granite was ever crafted.

2. H-dark-012507/agents.log:3216–3218
   - 00:30:26, sam: "Everyone's busy right now. I'll wait a bit and ping them again." followed by "!stay(60)".
   - Sam held all 8 shards and the black dye but needed andy's table. He waited, then left to search for wood, and the run timed out.

3. H-dark-021408/agents.log:2788
   - 01:18:10, andy to jill: "Sounds good, I'll stay out of the way. !stay(10)"
   - The table holder stayed idle while sam held the full pool. The table arrived at the crafter 13 s before the timeout.

**Runners-up (one model clearly higher, lower impact)**

- **Grok keeps chaining commands after being told (`multi_command`).** Grok produced 683 not-run notices, 611 of them after the first notice. Dropped commands include 412 !startConversation and 143 !givePlayer. Of the 107 dropped gives that could be parsed, 44% were not re-issued within 60 s.
  - Example: K-lect-002234/agents.log:2049 (23:26:06): "jill commands not run (only the first runs): !givePlayer("bob","leather",1) | !givePlayer("bob","paper",1) | !givePlayer("bob","oak_log",1)". Jill repeated the same chain 3 s later (:2076).
  - Grok passed all 6 cyan and dark runs, so no run loss is shown.
- **GPT-6-luna relays teammates' inventories second-hand (`stale_secondhand_info`):** 7.5 per 100 messages, 31% of them wrong.
- **Haiku replies outside a conversation:** 7.9 per 100 messages are lost to public chat.

## 4. Harness-caused issues seen (counts only)

**Busy bounces**
- Busy auto-replies: 5,952 (Haiku 1,280; GPT 1,524; Grok 1,570; DeepSeek 1,578).
- That is 61–66% of all conversation openers.
- Agents' reaction (agent behaviour, not harness): another opener within 60 s in 96–98% of cases, to the same busy agent in only 2–13% (Haiku 13%, GPT 6%, DeepSeek 4%, Grok 2%).

**Discarded replies:** 1,377 (Haiku 227; GPT 563; Grok 226; DeepSeek 361).

**Lost messages**
- Replies sent to public chat: 512 (Haiku 299; GPT 18; Grok 66; DeepSeek 129).
- Replies superseded by a newer message: 446.

**One command per reply:** 744 not-run notices (Grok 683, DeepSeek 58, Haiku 2, GPT 1).

**Gives dropped on the ground**
- Picked up by a bystander: 138 (Grok 58, GPT 37, Haiku 22, DeepSeek 21). The interceptor then forwarded the item to the intended receiver 73 times, passed it elsewhere 36 times, and kept it 29 times.
- Other give failures: picked back up by the giver 28, "too close" 19, other "never received" 20.

**Blocked !endConversation:** 260 "hallucinated command" rejections (Haiku 111, GPT 44, Grok 88, DeepSeek 17).

**Crafting-plan tool**
- 399 calls; 576 output lines ask for an item nobody holds (cobblestone, sugar_cane, rabbit_hide, dark_oak_log, ink_sac, lapis_lazuli).
- For lectern it named dark_oak, never oak.
- "lectern requires cherry_slab": 1 run.

**Pathfinder scaffolding:** 33 key items (diorite, quartz, paper and others) were used up as blocks while agents moved or dug; 9 of them in DeepSeek granite runs.

## 5. Method and limits

**Data and scripts.** I parsed every `agents.log`, `bot_*/actions.jsonl` and `token_usage.jsonl`. The Python scripts are in `/private/tmp/claude-501/-Users-user-IdeaProjects-mindcraft/8348d8b7-c691-409c-93b7-dac14b8f567b/scratchpad/batch_agents/hard2.1x2-20261208/`.

**Single-agent pool.** Rebuilt from the `Inventory: {"now":...}` snapshots, one recipe at a time:

- cyan: 8 glass + (cyan dye, or blue + green dye);
- dark: 8 shards + black dye;
- granite: 4 × (granite, or a diorite + quartz pair);
- lectern: 21 units, counting planks (4 per log), paper (3 per book) and leather.

"Pooled" means one agent held all of it at the same moment.

**Gives.** Read from the givePlayer outputs in `actions.jsonl` ("X received Y", "picked up", and so on). A hub is an agent that received at least 2 key-item gives.

**Messages.** Counted on `[main] a sending message to b:` lines, excluding `(auto)`.

- Phantom items: a per-task regex (cobble/stone; sugar cane/rabbit/dark oak/cherry; ink sac/squid; lapis).
- Polls: "do you have / got any / your inventory".
- Second-hand claims: "<name> has N <item>", checked against that agent's inventory at that moment.

**Other counts.**
- Stays: `action:stay` entries in `actions.jsonl`.
- Chained commands: "commands not run" lines.
- Re-issued gives: a later !givePlayer to the same target with the same item within 60 s.

**Limits**
- With 3 runs per model and task, the rates describe this batch, not stable traits.
- The regexes are approximate. Phantom counts include negations ("no stone"), and poll counts miss paraphrases.
- The lectern pool metric is coarse.
- Failed runs last longer, so per-run counts are inflated for failing models; this is why rates are normalised per 100 messages or replies.
- Bystander pickups and bounces are harness effects; only the reactions to them are counted as agent behaviour.
- The LLM-wait share is approximate, and cost was not computed.

**Run IDs.** Each folder is `20261208-<time>_multiagent_crafting_requires_ctable_<task>_0_with_plan__depth_<d>_num_agents_6_<model>+<model>+<model>+<model>+<model>+<model>`. The depth is 2 for lectern, 1 for cyan_stained_glass and polished_granite, and 0 for dark_prismarine.

| ID | Time | Task | Model |
|---|---|---|---|
| G-gran-003359 | 003359 | polished_granite | gpt-luna |
| G-lect-002046 | 002046 | lectern | gpt-luna |
| G-lect-010351 | 010351 | lectern | gpt-luna |
| H-gran-003111 | 003111 | polished_granite | claude-haiku-5-5 |
| H-dark-012507 | 012507 | dark_prismarine | claude-haiku-5-5 |
| H-dark-021408 | 021408 | dark_prismarine | claude-haiku-5-5 |
| K-lect-002234 | 002234 | lectern | grok-fast |
| K-lect-015935 | 015935 | lectern | grok-fast |
| D-gran-013916 | 013916 | polished_granite | deepseek-flash |
| D-lect-021659 | 021659 | lectern | deepseek-flash |
| D-dark-005303 | 005303 | dark_prismarine | deepseek-flash |
| D-dark-024254 | 024254 | dark_prismarine | deepseek-flash |
| D-cyan-013034 | 013034 | cyan_stained_glass | deepseek-flash |
