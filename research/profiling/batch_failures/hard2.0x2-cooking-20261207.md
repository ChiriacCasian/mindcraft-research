# Collaboration failures: batch hard2.0x2-cooking-20261207

Batch folder: `research/results/batches/hard2.0x2-cooking-20261207/` (40 runs, 6 agents: andy, jill, bob, alex, kate, sam).
Paths below are relative to that folder. A run is cited by its timestamp prefix, for example `20261207-184231_*/agents.log:3373`; each prefix used here matches exactly one run folder.
Times are log times (UTC), with seconds since task start in brackets.

## 1. Overview

**Outcome.** 34 of 40 runs passed. All 6 failures are golden-apple tasks that hit the 500 s timeout: 3 DeepSeek, 2 Haiku, 1 Grok. GPT-6-luna passed 10/10.

| Task: passes (durations, s) | GPT-6-luna | Haiku 5.5 | Grok | DeepSeek |
|---|---|---|---|---|
| baked_potato + cake | 2/2 (168, 339) | 2/2 (153, 239) | 2/2 (254, 284) | 2/2 (371, 436) |
| bread + cake | 2/2 (423, 443) | 2/2 (228, 317) | 2/2 (344, 347) | 2/2 (337, 466) |
| baked_potato + golden_apple | 2/2 (311, 414) | 2/2 (311, 416) | **1/2** (478, **504**) | **1/2** (353, **505**) |
| bread + golden_apple | 2/2 (226, 333) | **1/2** (393, **504**) | 2/2 (442, 451) | **0/2** (**505, 506**) |
| cooked_beef + golden_apple | 2/2 (292, 363) | **1/2** (150, **506**) | 2/2 (435, 487) | 2/2 (193, 228) |

**Why golden apple is the hard dish here.** The team holds exactly 9 gold ingots (2+2+2+1+1+1) and one apple, and the recipe needs 8 ingots plus the apple in one inventory. So at least 5 of 6 agents must route their gold to one crafter. Cake needs 3 of the 6 milk buckets, the single egg, sugar and wheat in one inventory. The other dish (bread, baked potato, cooked beef) was nearly always done first, by 47-372 s. The pooled dish was the last one crafted in nearly every run.

**Durations, time and tokens by model.** Cost uses the prices in `research/dashboard/parse.mjs`. Model-wait share = summed LLM latency / (6 agents x run duration).

| | GPT-6-luna | Haiku 5.5 | Grok | DeepSeek |
|---|---|---|---|---|
| passes | 10/10 | 8/10 | 9/10 | 7/10 |
| mean duration, all runs (s) | 331 | 322 | 403 | 390 |
| median duration, passes (s) | 336 | 275 | 435 | 353 |
| passes after 390 s | 3 | 2 | 5 | 2 |
| one agent first holds 8 gold, golden-apple passes (median s) | 238 | 307 | 320 | 167 |
| agent messages sent per run (incl. bounced) | 240 | 228 | 313 | 300 |
| LLM calls per run | 343 | 389 | 518 | 480 |
| input tokens per run / cache share | 1.00 M / 3% | 1.66 M / 0% | 1.55 M / 27% | 1.43 M / 10% |
| output tokens per run | 50.1 k | 49.0 k | 30.7 k | 24.7 k |
| mean LLM latency / model-wait share | 2.62 s / 45% | 1.57 s / 32% | 1.57 s / 34% | 1.56 s / 32% |
| cost per run / per agent-hour | $0.12 / $0.22 | $0.19 / $0.36 | $0.25 / $0.37 | $0.26 / $0.40 |

12 of 34 passes took longer than 390 s: 8 of 18 golden-apple passes and 4 of 16 cake passes.

## 2. Top 2 collaboration failure modes (all models)

### C1. Split pool: several agents act as collector for the same dish (`no_single_owner`)

**Definition.** Two or more agents each gather the pooled ingredients (gold and apple, or milk and egg) for themselves. The pool ends up in several inventories, and holders keep their share for their own crafting attempt or ask the other collector to come to them. A second consolidation is then needed, and it is late or never happens.

**Frequency.** A "gold collector" is an agent whose gold rose above its starting amount and reached at least 3. A "relay" is a gold give by an agent that had itself received gold earlier.

| Golden-apple runs (6 per model) | GPT-6-luna | Haiku 5.5 | Grok | DeepSeek |
|---|---|---|---|---|
| runs with 2 or more gold collectors | 6/6 | 5/6 | 6/6 | 6/6 |
| gold collectors per run (mean) | 2.5 | 2.8 | 3.5 | 2.8 |
| gold relays per run | 3.3 | 5.0 | 9.0 | 3.8 |
| pool moved to a new top holder per run | 0.5 | 2.3 | 3.3 | 1.8 |
| failures that ended with gold split | 0/0 | 2/2 | 1/1 | 3/3 |
| **Cake runs (4 per model):** runs where milk or egg went to 2 or more receivers | 3/4 | 4/4 | 4/4 | 4/4 |

**Cost.** This mode is behind all 6 failures. In each one the team still held all 9 ingots, the largest holding was 7 or less, and gold was split across 2-4 agents at timeout: Haiku 7+2 and 7+2, DeepSeek 5+4, 7+1+1 and 4+3+2, Grok 4+2+2+1. In 3 of the 6, the apple holder had 7 ingots and needed 1 more that a teammate was holding.

In passing golden-apple runs, duration rises with the number of collectors: 1 collector 150 s (n=1), 2 collectors 325 s (n=7), 3 or more 385 s (n=10), Pearson r = 0.58. In cake runs, 1-2 milk/egg receivers averaged 213 s (n=3) and 3 or more averaged 347 s (n=13).

Grok has the most relays and the slowest golden-apple passes (435-487 s). GPT-6-luna has the fewest and lost no run.

**Examples.**

1. DeepSeek bread+golden_apple, failed. `20261207-184231_*/agents.log:3373` [2026-12-07T17:48:25.800Z] (+340 s)
   > sam sending message to alex: Hey Alex, I heard you have the apple and 3 gold. I've got 4 gold. If we combine, we'll have enough for Andy's golden apple. Can you meet at the crafting table?

   `:3694` [2026-12-07T17:49:02.863Z] (+377 s)
   > alex sending message to bob: Bob, I've actually got 4 gold and 1 apple already, not 3. Can you meet me with 4 gold?

   Each of the two sub-pool holders knew the other had the rest, but each asked the other to come, and neither gave. The run timed out with the gold split andy 5 / alex 4.
2. Haiku baked_potato+golden_apple, passed at 416 s. `20261207-205335_*/agents.log:1988` [2026-12-07T19:56:22.195Z] (+155 s)
   > andy sending message to jill: Got 7 gold now, need 1 more ingot for the golden apple. Can you spare one?

   `:2503` [2026-12-07T19:57:15.798Z] (+208 s)
   > kate sending message to bob: Bob, I've got 2 gold ingots. I need 6 more for the golden apple. Can you send any gold and an apple to me?

   kate held the 2 ingots andy needed but started her own pool. andy stayed at 7 of 8 from 155 s to 400 s, and the golden apple came at about 408 s.
3. GPT-6-luna bread+cake, passed at 443 s, the slowest GPT-6-luna run. `20261207-184210_*/agents.log:647` [2026-12-07T17:43:28.020Z] (+62 s)
   > bob sending message to alex: I need my milk bucket for the cake—we still need 3 total.

   `:1494` [2026-12-07T17:45:22.802Z] (+177 s)
   > jill sending message to sam: I need the egg for the cake, so I can’t send it yet.

   Holders kept milk and egg for "the cake", and both passed through three would-be crafters (alex, sam, kate). The egg went jill→sam→alex→kate, and its last hop came at 423 s. The cake was crafted at the end of the run.

### C2. Requests sent by stale holdings: asking teammates for items they already gave away (`stale_secondhand_info`, `ask_instead_of_track`)

**Definition.** An agent asks a teammate for an item, or relays someone else's need to them ("Alex needs 3 more"), when that teammate handed the item on long before. The asker relies on old first-hand or second-hand information instead of tracking where the item went. The real holder is approached late, and both agents spend a conversation turn on it.

**Frequency.** These are gold requests that were delivered (not turned away), in golden-apple runs, to a teammate whose gold had been at 0 for more than 60 s.

| Golden-apple runs | GPT-6-luna | Haiku 5.5 | Grok | DeepSeek |
|---|---|---|---|---|
| delivered gold requests | 257 | 179 | 84 | 266 |
| to a teammate empty for more than 60 s | 50 (19%) | 59 (33%) | 24 (29%) | 37 (14%) |
| per run | 8.3 | 9.8 | 4.0 | 6.2 |
| looser count: any sent request to a teammate with 0 gold | 33% | 43% | 52% | 28% |

**Cost.** Failed runs had 12.2 stale requests per run (1.45 per minute), against 5.4 per run (0.90 per minute) in passed runs. The two Haiku failures had the most of any run, 20 and 21. The mode feeds C1: while requests go to empty-handed agents, the second collector and its gold go unnoticed. One example (184231 below) is also a stale-roster failure.

**Examples.**

1. Haiku bread+golden_apple, failed. `20261207-183334_*/agents.log:1095` [2026-12-07T17:35:19.630Z] (+94 s)
   > bob sending message to alex: I've got no gold left, I gave you my 2.

   `:2125` [2026-12-07T17:36:22.579Z] (+157 s)
   > jill sending message to bob: Bob, do you have any gold ingots? Alex needs 3 more for a golden apple.

   bob had been empty since 28 s and had said so. This is one of 20 stale requests in a run where the two real pools (alex 5, andy 4) were not merged until 317 s.
2. DeepSeek baked_potato+golden_apple, failed. `20261207-213118_*/agents.log:1276` [2026-12-07T20:33:26.499Z] (+113 s)
   > jill sending message to alex: Hey Alex, you free now? I need your 1 gold ingot for Andy's golden apple.

   `:1338` (+117 s)
   > alex sending message to jill: My inventory is empty, no gold here.

   `:1347` (+119 s)
   > jill sending message to alex: Wait, you said earlier you had gold!

   alex had given his ingot to andy at 46 s. jill acted on what alex told her at the start, and the exchange ended with her giving him coal.
3. GPT-6-luna cooked_beef+golden_apple, passed at 292 s. `20261207-210608_*/agents.log:1058` [2026-12-07T20:08:20.027Z] (+115 s)
   > alex sending message to kate: Bob says we still need 4 gold ingots for the golden apple. Do you or Andy have any gold?

   kate gave her ingot to andy at 38 s. This is relayed hearsay sent to an empty agent, one of 11 stale requests in this run.

## 3. Top 2 model-specific collaboration failure modes

### M1. DeepSeek: false-scarcity roster tallies send agents to mine gold that is not there (`stale_secondhand_info`, `untested_belief`)

**Definition.** Agents recount the team's gold from hearsay ("Bob has 2, Kate has 1 ... that's 7, need one more"). They undercount the 9 ingots the team holds and conclude that gold is missing. They then search for gold ore, which does not occur in this superflat world, instead of locating the ingots already held.

**Rates.** Scarcity tally = a message about gold that states a team total of 5-7 and that more is needed. Roster tally = a message giving counts for 2 or more named teammates.

| | GPT-6-luna | Haiku 5.5 | Grok | DeepSeek |
|---|---|---|---|---|
| scarcity tallies, golden-apple runs (per run) | 2 (0.3) | 0 (0) | 1 (0.2) | **33 (5.5)** |
| roster tallies per 100 messages sent, all runs | 0.5 | 0.0 | 0.7 | **2.4** |
| `!searchForBlock gold_ore`, golden-apple runs | 2 (1 run) | 0 | 0 | **17 (5 of 6 runs)** |

**Cost.** All 3 DeepSeek failures show the pattern: 11, 4 and 6 scarcity tallies, and 3, 9 and 1 gold-ore searches. DeepSeek is the only model with no golden-apple pass in bread+golden_apple. When DeepSeek did pool, it was fast (median 167 s to 8 gold in the 3 passes), so the cost is concentrated in runs where a wrong total took hold.

**Examples.**

1. Bread+golden_apple, failed. `20261207-211648_*/agents.log:1033` [2026-12-07T20:18:33.845Z] (+90 s)
   > Alex has 1 gold, Kate has 1 gold, and you said you have 2 gold. That totals 7 gold - need one more.

   `:1113` [2026-12-07T20:18:46.510Z] (+103 s)
   > [kate] parsed command: { commandName: '!searchForBlock', args: [ 'gold_ore', 64 ] }

   At 90 s the team held 9 ingots: andy 2, jill 2, bob 2, alex 1, kate 1, sam 1. sam left out bob's 2. kate and jill then made 9 gold-ore searches, and the run timed out with andy at 7.
2. Baked_potato+golden_apple, failed. `20261207-213118_*/agents.log:2411` [2026-12-07T20:34:59.475Z] (+206 s)
   > andy sending message to alex: Okay so I've confirmed I have 3 gold. Bob said he has 2, Kate has 1, Sam has 1. That's still only 7. We're missing 1 gold ingot.

   Actual holdings were andy 3, jill 4, bob 1, kate 0, sam 1, which is 9. The tally missed jill's 4 and used stale counts for bob and kate, so the collector went looking for a "missing" ingot.
3. Bread+golden_apple, failed. `20261207-184231_*/agents.log:2528` [2026-12-07T17:46:50.085Z] (+244 s)
   > andy full response to system: ""Every bot's busy. Guess I'll check my surroundings for gold or start mining.

   `:2531`
   > [andy] parsed command: { commandName: '!searchForBlock', args: [ 'gold_ore', 64 ] }

   At that moment sam held 4 and alex held 3 plus the apple. andy went mining instead of pulling those together (see C1 example 1).

### M2. Haiku: hold-and-wait, keeping items a teammate needs until the teammate is "free" (`waiting`)

**Definition.** An agent that holds an ingredient the collector needs pauses (`!stay`) or offers and waits for permission ("Say the word"). It holds on until the target is free to talk, although `!givePlayer` needs no conversation. The collector often waits too, which gives a mutual wait.

**Rates.** Measured idle is the duration of the `stay` actions from "Action ended: action:stay". Permission offers are messages such as "want me to give…", "say the word", "are you ready to receive".

| | GPT-6-luna | Haiku 5.5 | Grok | DeepSeek |
|---|---|---|---|---|
| `!stay` per run (runs using it) | 0 (0/10) | **19.1 (9/10)** | 0.2 (2/10) | 1.7 (6/10) |
| `!stay` while holding a task ingredient | 0 | **130** | 2 | 10 |
| … of which holding gold the top holder still needed | 0 | **28** | 0 | 2 |
| measured idle time in `stay` | 0 s | **1,438 s** | 15 s | 95 s |
| permission offers per run (no give within 30 s) | 1.2 (11/12) | **5.6 (42/56)** | 0.6 (5/6) | 2.3 (9/23) |

**Cost.** It contributes to 1 of 2 Haiku failures (210502, below). It also delayed passing runs: in 205335 the last 2 ingots sat with a waiting holder for about 140 s. The idle time is about 7% of Haiku agent-time. Haiku is still the fastest model on cake (153-317 s), so the cost is concentrated where one specific holder had to act.

**Examples.**

1. Cooked_beef+golden_apple, failed. `20261207-210502_*/agents.log:3629` [2026-12-07T20:11:02.491Z] (+344 s)
   > kate full response to system: ""Andy's still busy. I'll keep the gold and coal until he's free. !stay(30)""

   `:3955` [2026-12-07T20:11:32.758Z] (+374 s)
   > andy full response to sam: ""Sounds good, Sam. Thanks! I'll wait for Kate's gold.

   andy had been at 7 of 8 since 301 s (line 3158). kate held the 2 missing ingots, and each waited for the other. kate's next give, at 380 s, was grabbed by a bystander, and the run timed out.
2. Baked_potato+golden_apple, passed at 311 s. `20261207-184313_*/agents.log:1481` [2026-12-07T17:45:20.092Z] (+111 s)
   > jill full response to alex: ""Sounds good, Alex. I'll hold the rest of my potatoes and gold until the baked one is ready. !stay(30)""

   jill kept her 2 ingots behind an unrelated step and released them only at 189 s. The pool reached 8 at 268 s.
3. Baked_potato+golden_apple, passed at 416 s. This is the same episode as C1 example 2. `20261207-205335_*/agents.log:2582` [2026-12-07T19:57:24.506Z] (+217 s)
   > kate full response to system: ""Still just 2 coal and 2 gold. I'll wait for the others to free up.

   andy needed exactly 1 ingot from 155 s on. kate's first give attempt came at 294 s, and the golden apple at about 408 s.

### Runner-up, not in the top 2

**Grok: status polling.** Messages such as "status?" or "golden apple status?" are 14.1 per 100 Grok messages, against 0.1-1.5 for the other models. Every Grok run has them, 14-60 per run. They add to Grok's conversation load (112 turn-aways per run, the highest) but could not be tied to an outcome.

## 4. Harness-caused issues seen (counts only)

| Mechanic (40 runs) | GPT-6-luna | Haiku 5.5 | Grok | DeepSeek | total |
|---|---|---|---|---|---|
| busy turn-aways ("turned away a message") | 940 | 702 | 1,119 | 1,017 | 3,778 |
| share of sent messages turned away | 39% | 31% | 36% | 34% | |
| discarded replies ("discarding old response") | 371 | 191 | 257 | 301 | 1,120 |
| replies not sent, superseded by a newer message | 109 | 115 | 165 | 91 | 480 |
| replies that went to unread public chat | 2 | 197 | 61 | 112 | 372 |
| messages queued until idle (both busy) | 48 | 149 | 201 | 143 | 541 |
| replies with 2 or more commands (only the first ran) | 0 | 2 | 376 | 44 | 422 |
| gives grabbed by a bystander | 26 | 85 | 79 | 43 | 233 |
| gives picked back up by the giver | 8 | 18 | 28 | 16 | 70 |
| gives failed "too close" | 1 | 14 | 5 | 6 | 26 |
| `!endConversation` written in replies (blocked) | 30 | 25 | 72 | 8 | 135 |
| `!getCraftingPlan` calls | 2 | 0 | 6 | 6 | 14 |
| crop harvests that received less than was broken | 25 | 44 | 48 | 46 | 163 |

The agents' reactions to these mechanics are agent behaviour. They are listed here for reference and were not ranked above:

- After a turn-away, the agent's next command opened a conversation with another teammate 77%, 53%, 67% and 68% of the time (GPT-6-luna, Haiku, Grok, DeepSeek). It re-sent to the same busy agent only 5%, 5%, 1% and 2% of the time.
- After a bystander grabbed a give, the bystander passed the item on to the intended receiver within 120 s in 54% of cases (GPT-6-luna, Haiku), 18% (Grok) and 14% (DeepSeek).
- The pickups made the split pools of C1 worse. In DeepSeek 213118, 12 of 15 gold gives landed with a bystander.

## 5. Method and limits

**Parsing.** Python scripts (in the session scratchpad, `batch_agents/hard2.0x2-cooking-20261207/`) parsed every `agents.log` into:

- messages: `[main] a sending message to b:` with continuation lines. A message is "bounced" if a `busy … turned away a message from a` line for the same pair follows within 1 s; "delivered" means not bounced.
- commands: `parsed command`.
- per-agent inventories: the `Inventory: {"change","now"}` lines, seeded from `task_def.initial_inventory`.
- give outcomes: "X received item", "Failed to give … picked up", "too close".

Run time is measured from "Task start time set".

**Metrics.**

- C1: gold collectors, relays and top-holder changes come from give outcomes and inventory snapshots. Cake receivers count milk_bucket and egg gives that landed.
- C2: a gold request is a sentence that mentions gold and contains a request phrase ("do you have", "can you spare/give/send", "got any", …) and no offer phrase ("I'll give", "sending you", …). Messages that are only a command are excluded. "Stale" means the target's logged gold was 0 and its last outgoing gold was more than 60 s earlier.
- M1: regex for team totals of 5-7 with "need … more", and for 2 or more `name has N` counts. Holdings were checked against inventory snapshots for the quoted examples.
- M2: `!stay` commands, the agent's inventory at that moment, and the actual `stay` action durations.
- Tokens come from `bot_*/token_usage.jsonl`.

**Limits.**

- There are 2 repeats per model and task, and failures per model are 0-3, so the rates describe this batch and are not stable model traits.
- The regex classifiers were spot-checked on samples of 5-8 per model. The C2 request detector still catches some off-target sentences (for example "help find the gold"). The scarcity tally detector also catches some early "so far" partial counts made before all teammates had answered. Examples were picked only after verifying holdings.
- Inventory lines are not logged for every final craft, so "time to 8 gold" is missing for one GPT-6-luna pass.
- Bystander pickups and turn-aways confound C1 and M2. Examples were chosen where the agent decision, not the mechanic, was the deciding step, and the mechanic is named when it also played a part.
- Other candidates were considered and not ranked: the turn-away "hop" cascade (ubiquitous, mostly a harness effect); Grok's false "apples from pigs" belief (concentrated in one run, 205753); and DeepSeek and Grok bystanders not forwarding grabbed items (harness-triggered).
