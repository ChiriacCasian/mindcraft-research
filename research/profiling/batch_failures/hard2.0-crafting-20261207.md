# Collaboration failures: hard2.0-crafting-20261207

Batch folder: `research/results/batches/hard2.0-crafting-20261207/`. Log paths below are shell globs relative to that folder, for example `20261207-190032_*claude-haiku*/agents.log:434`. The line number is the first line of the quoted log entry.

## 1. Overview

There are 48 runs: 4 models × 6 tasks × 2 repeats, with 3 agents per team (andy, jill, bob). 29 runs passed. All 19 failures are 500 s timeouts.

**Passes per model and task**

| Model | chest_minecart | cyan_banner | cyan_bed | gray_wool | purple_wool | spectral_arrow | Total |
|---|---|---|---|---|---|---|---|
| Haiku 5.5 | 1/2 | 2/2 | 1/2 | 2/2 | 2/2 | 2/2 | **10/12** |
| GPT-6-luna | 2/2 | 1/2 | 0/2 | 2/2 | 2/2 | 2/2 | **9/12** |
| Grok fast | 0/2 | 0/2 | 1/2 | 2/2 | 2/2 | 1/2 | **6/12** |
| DeepSeek flash | 1/2 | 0/2 | 0/2 | 2/2 | 1/2 | 0/2 | **4/12** |
| All | 4/8 | 3/8 | 2/8 | 8/8 | 7/8 | 5/8 | **29/48** |

The tasks that fail are the ones that need andy's crafting table and many hand-overs (chest_minecart, cyan_banner, cyan_bed, spectral_arrow). gray_wool and purple_wool are 2×2 recipes that any agent can craft without a table.

**Time and tokens** (per run; summed over the 3 agents)

| Model | Mean duration | Median time to success | LLM calls | Input tok | Output tok | Cache-read share | Median latency | Share of agent time waiting on the model |
|---|---|---|---|---|---|---|---|---|
| Haiku | 264 s | 217 s | 151 | 572k | 18.9k | 0% | 1.1 s | 27% |
| GPT | 241 s | 132 s | 123 | 325k | 19.7k | 28% | 2.4 s | 46% |
| Grok | 317 s | 115 s | 206 | 571k | 10.8k | 52% | 1.2 s | 36% |
| DeepSeek | 398 s | 116 s | 240 | 644k | 11.5k | 14% | 1.0 s | 30% |

Haiku goes through the Anthropic API and has no prompt caching. Cost is not computed here because the logs carry no price table.

**Primary cause of each of the 19 failures**, assigned by hand from item flows and chat:

| Cause | Haiku | GPT | Grok | DeepSeek | Runs |
|---|---|---|---|---|---|
| A. Table bypass (mode 2.1) | 2 | 0 | 3 | 3 | 190032, 212909, 190841, 193003, 213154, 191650, 194521, 215101 |
| B. Herding on a phantom requirement (mode 2.2) | 0 | 3 | 1* | 3 | 190619, 191517, 211345, 212906*, 192544, 195406, 215943 |
| C. Ping-pong hand-overs, no fixed crafter (mode 3.1) | 0 | 0 | 1 | 1 | 212133 (with B), 220938 |
| Harness item loss | 0 | 0 | (1*) | 1 | 193642; 212906 also had an interrupted craft |
| Solo waste (andy crafts a 2nd table; jill crafts carpets) | 0 | 0 | 1 | 0 | 191632 |

\* 212906 has two causes: the harness interrupted a craft, and the team chased flint and feathers it did not need.

In 6 failed runs every ingredient still existed at timeout but had not been brought together: 190619, 191517, 211345, 195406, 212133, 220938.

## 2. Top 2 collaboration failure modes (all models)

### 2.1 `table_bypass`: the pooled crafter burns the team's planks on a second crafting table

*New code. It combines `budget_waste` and `no_single_owner`.*

**Definition.** The team pools ingredients at an agent who is not andy, the only table holder. When the craft says "requires a crafting table", that agent crafts a new table from the team's exactly-sized planks. It does not get andy's table, and it does not send the ingredients to andy. The target can then no longer be made, because the flat world has no trees.

**Frequency.** It happened in 8 runs: Haiku 2/12, GPT 0/12, Grok 3/12, DeepSeek 3/12.
- All 8 runs failed, which is 8 of the 19 failures.
- None of the 29 passing runs crafted a table.
- In 3 other runs a non-holder hit the same error and turned to andy's table instead, and all 3 passed. In Haiku 212600, jill walked to andy. In Haiku 211642 and DeepSeek 221817, a table craft failed for lack of planks and the agent then asked andy.
- Andy had told the crafter about his table in 3 of the 8 runs (190841, 193003, 215101). In 2 more, the crafter announced the table craft to andy himself and andy did not stop it (191650, 194521).

**Did it cost the run?** Yes, in all 8. Each table used 4 planks: all of the cyan_bed wood (3 needed), or half of the chest (8 needed). No wood was left in any of these runs.

**Examples**
1. `20261207-190032_*claude-haiku*/agents.log:409`, `:434`, `:495` (Haiku, cyan_bed), 18:01:42–18:01:59Z
   > Crafting cyan_bed requires a crafting table.
   > jill full response to bob: ""Don't have one. Crafting it from planks.
   > jill full response to bob: ""Table used all 4 planks, so I'm short 3. Asking the team.

   Jill was the pooled crafter. She never asked andy for his table, so she spent the bed's only wood and the run was lost 70 s in.
2. `20261207-191650_*deepseek*/agents.log:500`, `:545` (DeepSeek, cyan_bed), 18:19:21Z and 18:19:33Z
   > jill full response to andy: ""I need a crafting table first. Let me make one real quick. !craftRecipe("crafting_table", 1)""
   > andy full response to jill: ""Sounds good! I have an extra crafting table if you need one. Let me know once the bed's ready.""

   The table holder offered his table 11 s after jill had already crafted one. Information about who holds the table arrived too late, and the bed became impossible.
3. `20261207-213154_*grok*/agents.log:521`, `:555` (Grok, chest_minecart), 20:33:40Z and 20:33:45Z
   > bob full response to jill: ""!craftRecipe("crafting_table", 1) Got 8 planks now, crafting table first then chest!
   > You do not have the resources to craft a chest. It requires: oak_planks: 8.

   Bob held all 8 planks of the chest because of the ping-pong in 3.1. He turned 4 of them into a table, so the chest could not be built.

### 2.2 `phantom_requirement_herd`: the team adopts an unchecked "we still need X" and forages instead of pooling

*New code. It combines `untested_belief`, `futile_search` and `task_derailment`.*

**Definition.** One agent says the team still lacks an item it does not need. The claim comes either from the model's prior ("dye only works on white wool") or from the crafting-plan tool ("missing 2 lapis_lazuli"). Teammates accept it without comparing it with the pooled inventory or trying a test craft. Two or more agents then search for the same item while the ingredients they already hold stay spread out.

**Frequency.** A run counts when ≥2 agents searched for or attacked the same target before any irreversible waste happened. This happened in 24/48 runs:

| | Haiku | GPT | Grok | DeepSeek |
|---|---|---|---|---|
| Runs with herding before any waste | 6/12 | 7/12 | 3/12 | 8/12 |
| ...of which lost | 0 | 3 | 2 | 6 |
| Forage commands before any waste (all runs) | 127 | 107 | 82 | 244 |
| Primary cause of a failure | 0 | 3 | 1 | 3 |

Herd targets were sheep or white wool (wool tasks), lapis ore, spiders, cobwebs, cows, skeletons, cactus, chickens and gravel.
- The white-wool claim comes from the models. The planning tool prints the correct `cyan_dye + black_wool -> cyan_wool`.
- The lapis claims come from the tool: 64 getCraftingPlan outputs named lapis_lazuli (Grok 31, DeepSeek 21, GPT 8, Haiku 4), and DeepSeek ran 23 lapis-ore searches.

Haiku herded as often as the others but lost none of those runs. Its teams pooled first and test-crafted. For example, in `20261207-211642_*claude-haiku*/agents.log:173` andy says "we should pool everything into one person". At `:591` jill says "Wait, I was wrong. Dye works on any wool".

**Did it cost the run?** It was the primary cause of 7 failures and a co-cause of 2 more (212133, 215101). In 4 of the 7 primary cases (190619, 191517, 211345, 195406) every ingredient still existed at timeout, so the herding time was the loss. DeepSeek 215943's first hand-over came 432 s into a 500 s run, and 195406's at 290 s. The median first hand-over across all runs is about 23 s.

**Examples**
1. `20261207-215943_*deepseek*/agents.log:240`, `:249` (DeepSeek, cyan_banner), 21:00:33Z and 21:00:34Z
   > So our combined stuff is: blue_dye:3, green_dye:3, black_wool:6, oak_log:1. We're just missing 2 lapis lazuli to make enough blue dye.
   > bob full response to jill: ""On it! !searchForBlock("lapis_lazuli_ore", 64)""

   Jill's own total was enough for the banner. She trusted the tool's per-agent "missing" list instead, and bob went mining. No item changed hands until 432 s and the run timed out.
2. `20261207-195406_*deepseek*/agents.log:123`, `:133`, `:386` (DeepSeek, purple_wool, the easiest task), 18:54:33–18:55:31Z
   > Need white wool + red + blue dye to craft purple wool. Can either of you grab white wool from sheep?
   > jill full response to bob: ""Good idea! I'll go find some sheep. !searchForBlock("sheep", 64)""
   > Let me try hunting cows for leather instead—maybe we can trade with a villager.

   Each speculative source (sheep, string, spiders, cows, villagers) was endorsed and followed. Blue dye, red dye and wool were never in one inventory, though the target is just two 2-ingredient crafts, and the run was lost.
3. `20261207-212133_*grok*/agents.log:479` (Grok, cyan_banner), 20:23:05Z
   > bob full response to andy: ""Perfect andy, now black_wool x4 cyan_dye x2. Need white_wool x6 for cyan_wool crafts.

   Bob held the exact inputs for cyan wool, yet announced a white-wool requirement. The team then hunted sheep and passed wool around (see 3.1). Everything was still present at timeout.

## 3. Top 2 model-specific collaboration failure modes

| Rate | Haiku | GPT | Grok | DeepSeek |
|---|---|---|---|---|
| **3.1** Boomerang gives per run (item handed back to the agent it came from) | 0.33 (4) | 0.25 (3) | **3.75 (45)** | 1.0 (12) |
| **3.1** Boomerang gives per 100 give commands | 5.1 | 4.7 | **30** | 15 |
| **3.1** Runs with ≥3 boomerangs (lost) | 0 | 0 | **6 (5)** | 3 (3) |
| **3.1** Replies whose dropped 2nd+ command was a give, per 100 replies | 0.07 | 0 | **1.8 (36)** | 0.22 (5) |
| **3.2** "Black wool can't be dyed / won't work" claims per 100 replies (wool tasks) | 0.6 (6) | **2.1 (20)** | 0.1 (1) | 0.1 (1) |
| **3.2** Wool-task runs with that claim (lost) | 5/8 (0) | **7/8 (3)** | 1/8 (0) | 1/8 (0) |
| **3.2** Sheep search/attack commands, wool tasks | 84 | **95** | 30 | 51 |

### 3.1 Grok: `ping_pong_handover`, items shuttle back and forth because no crafter is fixed

*New code. It combines `no_single_owner`, `reasoning_action_mismatch` and `multi_command`.*

**Definition.** Several agents claim the crafter role in turn, or ask for items while giving theirs away. The same item goes A→B→A, or ends up with a third agent. Grok replies often carry several commands, or a `!givePlayer` written inside a message string, so the promised give never runs.

**Frequency.** Grok issued 150 give commands (12.5 per run, against 5.3–6.7 for the other models). 45 of them sent an item back to the agent it came from. Rates for all models are in the table above.

**Did it cost the run?** 5 of the 6 Grok runs with ≥3 boomerangs failed. In 212133 every banner ingredient existed at timeout but was split between jill and bob. In 213154 and 190841 the crafter role flipped to bob, who then crafted a table from the planks he held (2.1). Each give also drops items on the ground, which adds 22 failed gives for Grok against 6–11 for the others (section 4).

**Examples**
1. `20261207-213154_*grok*/agents.log:219`, `:262`, `:288` (Grok, chest_minecart), 20:32:36–20:32:52Z
   > Bob can you give me 3 iron_ingots? !givePlayer("bob", "iron_ingot", 3) No, wait bob give to me? Wait wrong.
   > Jill give me 1 iron if you got it from bob? Bob we need 1 oak_log, got any? !givePlayer("jill", "iron_ingot", 1)
   > Andy here's 1 ingot back if u need.

   Jill gave away the iron she was asking for, andy gave iron while asking for iron, and jill sent it back. The iron then moved four more times, and the chest never got all 8 planks.
2. `20261207-212133_*grok*/agents.log:549`, `:1169`, `:1404` (Grok, cyan_banner), 20:23:23–20:26:31Z
   > bob full response to jill: ""!givePlayer("jill", "cyan_dye", 2) Andy, pass white_wool/logs if ya got. All pool to me for crafts?
   > !givePlayer("bob", "cyan_wool", 2) Bob take my 2 cyan wool, craft more when u get dye!
   > !givePlayer("jill", "cyan_wool", 2) Got 2 cyan wool for you, craft away!

   Bob asked for everything to be pooled with him while giving his dye to jill. The cyan wool then went jill→bob→jill within 51 s. The run ended with the banner's inputs split between the two.
3. `20261207-190841_*grok*/agents.log:911` (Grok, cyan_bed), 18:11:57Z
   > What's cyan wool recipe? !getCraftingPlan("cyan_bed", 1) !givePlayer("andy",

   Only `!getCraftingPlan` ran, so the plank hand-over bob announced never happened. Jill then passed her 3 cyan wool to bob, which flipped the crafter role again. Bob, still holding his 4 planks, crafted a table from them (2.1).

### 3.2 GPT: `false_rule_spread`, a confident "black wool can't be dyed" is adopted by the whole team

*New code. It combines `untested_belief` and `stale_secondhand_info`. It is GPT's main route into 2.2.*

**Definition.** A GPT agent states as fact that black wool cannot be dyed, so the team "needs white wool". Teammates repeat the rule and go sheep hunting without one test craft, even though the cyan or purple dye and the black wool are in hand. The crafting-plan tool shows the black-wool recipe, but GPT called it only 13 times in 12 runs.

**Frequency.** GPT made 20 such claims in 7 of its 8 wool-task runs, 2.1 per 100 replies. Haiku made 0.6 per 100 replies and Grok and DeepSeek 0.1 (see the table).

**Did it cost the run?** All 3 GPT failures trace to it. Haiku made the claim in 5 runs and lost none, because Haiku agents corrected it by test-crafting (see 2.2).
- 191517 and 211345 ended with every ingredient present.
- In 190619 the gathered white wool was crafted into a white_bed, which used the planks. The team then never tried dyeing that bed with the cyan dye jill could still make. Grok 211600 passed by dyeing a bed, so that route would have worked.

**Examples**
1. `20261207-191517_*gpt-luna*/agents.log:1139`, `:1153` (GPT, cyan_banner), 18:20:10Z and 18:20:12Z
   > Black wool can’t be dyed cyan, so we need six white wool (or sheep) for the banner.
   > bob full response to jill: ""Got it—the recipe needs white wool. I’ll keep searching for sheep and check with Andy too.

   Bob accepted the rule within 2 s. All three agents spent the remaining ~4.5 minutes on sheep searches, and the team ended with 6 black wool, 4 cyan dye, a blue and green dye pair, and sticks never brought together.
2. `20261207-190619_*gpt-luna*/agents.log:261`, `:955`, `:1041` (GPT, cyan_bed), 18:07:45–18:11:18Z
   > Black wool can’t be dyed cyan, so we still need three white wool and three planks.
   > I have three white wool now, so no more is needed. I’ll craft the bed and dye it cyan. !craftRecipe("white_bed", 1)
   > You do not have the resources to craft a cyan_bed. It requires: cyan_wool: 3, oak_planks: 3.

   The false rule became the plan: hunt sheep, then craft a white bed. That used the 3 planks, and the dye-the-bed step was never completed.
3. `20261207-211345_*gpt-luna*/agents.log:294` (GPT, cyan_bed), 20:14:55Z
   > I only had one black wool, and black won’t work for cyan anyway. I’ll look for white wool. !searchForEntity("sheep", 64)

   Jill restated the rule after handing over her dye. The claim was repeated 10 times in this run, the first cyan wool was crafted only at 20:21:45Z, and the bed's inputs were still split at timeout.

*Runner-up, not ranked: DeepSeek "forage before pooling".* In 4/12 DeepSeek runs no item changed hands in the first 90 s, and 3 of them were lost. GPT had 1/12 (passed), Grok 1/12 (lost) and Haiku 0/12. Foraging made up 35% of DeepSeek's commands, against Haiku 25%, GPT 16% and Grok 16%. This overlaps heavily with 2.2, so it is not listed as a separate mode.

## 4. Harness-caused issues seen (counts only)

| Mechanic | Haiku | GPT | Grok | DeepSeek |
|---|---|---|---|---|
| Busy agent turned a message away ("busy: in a conversation") | 215 | 227 | 289 | 344 |
| Automatic "I'm talking to someone else" replies | 319 | 420 | 546 | 549 |
| Reply discarded because a new message arrived | 74 | 169 | 106 | 156 |
| Undelivered: superseded by a newer message | 83 | 61 | 61 | 69 |
| Undelivered: went to unread public chat | 78 | 14 | 31 | 90 |
| Undelivered: conversation already ended or agent restarting | 1 | 2 | 11 | 6 |
| Messages queued until idle | 72 | 52 | 65 | 130 |
| Give failed: bystander auto-collected the drop | 2 | 9 | 10 | 6 |
| Give failed: giver re-picked the drop / too close / other | 4 | 2 | 12 | 4 |
| Replies with 2+ commands (only the first ran) | 1 | 1 | 172 | 32 |
| Blocked `!endConversation` attempts (logged as hallucinated command) | 10 | 9 | 62 | 4 |
| `!getCraftingPlan` calls / outputs naming lapis_lazuli | 13 / 4 | 13 / 8 | 77 / 31 | 53 / 21 |
| Craft interrupted by an incoming message | 1 | 1 | 1 | 0 |
| Craft output lost after the table was auto-collected by a bystander | 0 | 0 | 0 | 1 (193642, 4 arrows) |

How agents reacted to a bounce is agent behaviour. It was not a top mode here. The next command after a bounce was:

| Next command | Haiku | GPT | Grok | DeepSeek |
|---|---|---|---|---|
| Asked another agent | 32% | 51% | 39% | 45% |
| Re-sent to the busy agent | 9% | 13% | 4% | 6% |
| Waited (`!stay`) | 24% | 0% | 0% | 1% |
| Went foraging | 20% | 17% | 18% | 28% |

Haiku's 144 `!stay` commands are mostly this backoff ("Both are busy right now. I'll wait a bit and try again."). In its two failures they came after the run was already lost.

## 5. Method and limits

**Method.** Scripts are in `/private/tmp/claude-501/-Users-user-IdeaProjects-mindcraft/8348d8b7-c691-409c-93b7-dac14b8f567b/scratchpad/batch_agents/hard2.0-crafting-20261207/`. `parse.py` merges multi-line `full response` entries and tags delivered, auto and other lines; the other scripts count from that output.
- **Table bypass:** `Successfully crafted crafting_table` by a non-andy agent (`ct.py`, `reqtable.py`). I checked by hand that the planks were the target's planks. The one andy self-craft (191632) is excluded as solo waste.
- **Herding:** ≥2 agents issued `!searchForBlock`, `!searchForEntity`, `!attack` or `!collectBlocks` for the same target before the first waste event: an off-recipe craft (table, white_bed, blue_wool, carpet, chest-task sticks) or the 193642 harness loss (`herd2.py`).
- **Boomerang:** a give command of item I from Y to X after X had given I to Y, counted on commands rather than confirmed receipts (`gives.py`). Dropped give: a `!givePlayer` after the first command in a reply (`multi.py`).
- **False rule:** regex over replies for black wool with can't/cannot/won't/not plus dye/recolor/work/turn (`neg2.py`). I spot-checked the matches.
- **Failure causes and "ingredients present at timeout":** judged by hand from the last `Inventory:` line per agent and the item-flow traces (`flow.py`, `conv.py`).
- **Tokens and latency:** from `bot_*/token_usage.jsonl` (`tokens.py`).

**Limits.**
- There are 2 runs per model and task, so per-model rates rest on 12 runs (8 for wool tasks) and differences of 1–2 runs are noise.
- Regex counts miss paraphrases and include some false positives.
- The last logged inventory can be stale when items lie on the ground uncollected (192544, 215943 lost dyes or wool this way).
- Primary-cause labels are a judgment where causes overlap (212133, 212906, 215101).
- Failure-mode codes reused from `profiling/dec02/failure_modes.md`: `budget_waste`, `no_single_owner`, `untested_belief`, `futile_search`, `task_derailment`, `multi_command`, `reasoning_action_mismatch`, `stale_secondhand_info`. New codes: `table_bypass`, `phantom_requirement_herd`, `ping_pong_handover`, `false_rule_spread`.
