# Collaboration failures: batch hard2.0-cooking-20261207

Batch folder: `research/results/batches/hard2.0-cooking-20261207/` (40 runs, 3 agents: andy, jill, bob).
Paths below are relative to that folder and use the run-folder prefix, for example `20261207-181912…deepseek-flash/agents.log:1560`.
Each run prefix maps to exactly one folder in the batch. Times are log times (UTC), with seconds since task start in brackets.

## 1. Overview

**Outcome.** 39 of 40 runs passed. The only failure is DeepSeek bread+cake, repeat 1 (`20261207-181912`), which hit the 500 s timeout.
The checker passes a run only when one agent holds both dishes (`checkItemForSingleAgent`), so the final hand-over is part of the task.

| Task (passes / runs) | GPT-6-luna | Haiku 5.5 | Grok | DeepSeek | median s |
|---|---|---|---|---|---|
| baked_potato + cake | 2/2 (273, 289 s) | 2/2 (203, 244) | 2/2 (170, 453) | 2/2 (201, 409) | 259 |
| baked_potato + golden_apple | 2/2 (76, 235) | 2/2 (227, 375) | 2/2 (134, 310) | 2/2 (129, 259) | 231 |
| bread + cake | 2/2 (370, 438) | 2/2 (128, 137) | 2/2 (248, 263) | **1/2** (125, **505 timeout**) | 256 |
| bread + golden_apple | 2/2 (110, 271) | 2/2 (84, 381) | 2/2 (113, 226) | 2/2 (121, 331) | 174 |
| cooked_beef + golden_apple | 2/2 (82, 174) | 2/2 (97, 117) | 2/2 (158, 398) | 2/2 (294, 312) | 166 |

**Durations and milestones by model.** Milestones are medians over runs, measured from the "Successfully crafted/smelted" lines.

| | GPT-6-luna | Haiku 5.5 | Grok | DeepSeek |
|---|---|---|---|---|
| median / mean / max duration (s) | 253 / 232 / 438 | **170** / 199 / 381 | 237 / 247 / 453 | 277 / 269 / 505 |
| runs > 300 s / > 400 s | 2 / 1 | 2 / 0 | 3 / 1 | 4 / 2 |
| first dish crafted (median s) | 125 | 99 | 115 | 108 |
| second dish crafted (median s) | 265 | 165 | 191 | 217 |
| task end (median s) | 248 | 165 | 233 | 272 |
| delivered agent messages per run | 70 | 61 | 88 | 94 |
| LLM calls per run | 113 | 108 | 158 | 153 |
| input / output tokens per run | 333k / 16.8k | 464k / 12.8k | 476k / 8.5k | 451k / 7.3k |
| cache-read share of input tokens | 1% | 0% | 27% | 10% |
| median / p90 model latency (s) | 2.6 / 4.6 | 1.2 / 1.8 | 1.2 / 2.0 | 1.1 / 2.0 |
| share of agent time waiting on the model | 48% | 29% | 37% | 31% |

The overall median duration is 231 s. Eleven runs took more than 300 s, and four took more than 400 s, which is within 100 s of the timeout.
Cost is not computed here because no price table was used.
The time from the second dish to the task end is the hand-over to a single holder. M1 gives the per-run numbers.

## 2. Top 2 collaboration failure modes (all models)

### C1. No single owner: contested crafter and split pooling (`no_single_owner`)

**Definition.** Before a dish exists, two or more agents act as its crafter, or its ingredients are sent to two or more different agents.
Gold and the apple then end up with different people, items get relayed, and dishes are made twice.

**Frequency.** 27 of 40 runs.

| per model (10 runs each) | GPT | Haiku | Grok | DeepSeek | all |
|---|---|---|---|---|---|
| runs with C1 (either signal) | 8 | 4 | 9 | 6 | 27 |
| ≥2 agents tried to craft or smelt the same dish before it existed | 4 | 3 | 6 | 4 | 17 |
| ingredients of one dish sent to ≥2 different agents | 7 | 2 | 6 | 6 | 21 |
| extra dishes crafted (runs) | 4 (2) | 3 (3) | 5 (4) | 5 (3) | 17 (12) |
| gold/apple gives per golden-apple run (2–3 are enough) | 4.2 | 4.0 | 7.2 | 6.0 | 5.3 |

**Cost.** The median duration was 271 s in the 27 runs with C1 and 128 s in the other 13. Longer runs have more chances to show it, so this is an association, not a measured cost.
Some flagged runs were deliberate relays that still finished fast (GPT `182534`: 76 s).
The clear costs are in the golden-apple runs: Grok's slowest (398 s, 14 gold/apple gives), GPT's 271 s run against 110 s for the other repeat, and DeepSeek's 312 s run.

**Examples.**

1. `20261207-203853…grok-fast/agents.log:1232`, 19:43:21 (251 s), and `:1310`, 19:43:35 (264 s)
   > andy sending message to bob: I got 6g +1apple +1beef. Give me all to craft here! !givePlayer("bob", "gold_ingot", 6)
   > bob sending message to andy: Andy no need, I craft. Already gave beef. Gimme your 6g + apple, I'll make golden apple for you.

   Andy asks for everything while giving his gold away, and Bob claims the crafter role at the same moment.
   At `:1447` and `:1452` (19:44:06, 295 s), Bob sends 8 gold to Jill while Andy sends the apple to Bob, so the two ingredients cross in opposite directions.
   The golden apple was crafted only at 389 s, in a 398 s run.

2. `20261207-201810…gpt-luna/agents.log:187`, 19:19:05 (29 s)
   > We’ve got enough gold between us—Jill has the apple and 3 gold, you have 3, and I have 3. I’ll pass you mine

   Andy pools his gold with Bob, who is not the apple holder. Bob holds 6 gold for about 115 s while Jill repeatedly asks for "5 more gold".
   At `:606` (138 s), Bob is still saying "I’m at the crafting table with 6 gold. Jill, I’ll bring 5 gold over". The golden apple came at 265 s; the other repeat of this task finished in 110 s.

3. `20261207-211118…deepseek-flash/agents.log:276`, 20:12:34 (57 s), and `:299`, 20:12:37 (60 s)
   > [jill] parsed command: { commandName: '!givePlayer', args: [ 'bob', 'apple', 1 ] }
   > bob sending message to andy: … Let me give you my gold so you can combine with jill.

   Jill sends the apple to Bob at the same moment Bob sends his gold to Andy, so the apple and the gold split.
   At `:621` (101 s), Andy believes he has everything: "Plus the apple you gave me earlier. I'm set for the golden apple!" The apple reached him only at `:1189` (199 s), and the golden apple came at 242 s.

### C2. Untracked team state: rework and re-acquisition of what the team already has (`stale_secondhand_info`, `lost_history`, `ask_instead_of_track`)

**Definition.** An agent works toward a dish or ingredient that already exists in the team: its own finished dish, a teammate's dish, or an egg or milk a teammate holds.
The cause is that state was never shared, or it was shared and then forgotten.

**Frequency.** 17 of 40 runs.

| per model | GPT | Haiku | Grok | DeepSeek | all |
|---|---|---|---|---|---|
| runs with craft/smelt/gather for a dish ≥15 s after that dish first existed | 3 | 3 | 4 | 6 | 16 |
| such rework commands | 7 | 6 | 10 | 24 | 47 |
| cake runs hunting chickens or cows for an egg or milk the team held (brown-egg hunts excluded, see M2) | 0 | 1 | 1 | 3 | 5 |
| runs with either signal | 3 | 3 | 4 | 7 | 17 |

**Cost.** This mode caused the only failed run, and it accounts for most of DeepSeek's 409 s run.
The median duration was 289 s in the 17 runs with C2 and 137 s in the other 23.

**Examples.**

1. `20261207-181912…deepseek-flash/agents.log:1560`, 17:24:58 (325 s). This is the failed run.
   > andy sending message to jill: Nice, got 3 wheat. Now I just need 2 more sugarcane for the cake sugar.

   Andy crafted the cake at 244 s (`:1268`, `"now":{"cake":1,…}`). After this message he spent the rest of the run gathering for a second cake.
   Bob joined him at `:1713` (349 s): "I have bread ready, 2 milk, 3 wheat. Need an egg and sugar or sugar cane from you to finish the cake."
   When the timeout hit, Andy held the cake plus 3 wheat (enough for bread), and Jill held a bread.
   Earlier, Bob hunted chickens from 37 s to 209 s for an egg that Jill had reported to Andy at 46 s. Andy never passed this on, and Bob kept being turned away: at `:959` he says "Andy, Jill keeps rebuffing me."

2. `20261207-181906…gpt-luna/agents.log:1285`, 17:24:25 (304 s)
   > bob full response to system: ""I’ll make the bread while Jill checks for the egg. !craftRecipe("bread", 1)""

   Bob had already crafted a bread and given it to Andy at `:1091` (251 s). Jill also crafted one at `:1238` (289 s).
   The team made 4 breads in a 370 s run whose cake was still blocked (see M2).

3. `20261207-181650…claude-haiku-5-5/agents.log:1839`, 17:23:16 (368 s)
   > Andy, bob here. Still have 4 wheat for you. Ping me when you're free and I'll hand it over for the bread.

   Bob had given those 4 wheat to Andy at `:1469` (296 s). From 191 s on, he mostly sat in `!stay` loops re-offering wheat while Andy, who held all the ingredients, searched for a crafting table.

## 3. Top 2 model-specific collaboration failure modes

### M1. DeepSeek: finished dishes stay split and the final hand-over stalls

**Definition.** Both dishes exist in the team, but they are not brought into one inventory.
The holder of one dish waits to be asked, the other agent rebuilds instead of accepting it, or the requester runs `!givePlayer` with **its own name**, meaning "you give me". That give fails with "You cannot give items to yourself."

| per model | GPT | Haiku | Grok | DeepSeek |
|---|---|---|---|---|
| hand-over lag: second dish crafted → task end, summed over 10 runs (s) | 23 | 13 | 155 | **485** |
| runs with hand-over lag > 30 s | 0 | 0 | 1 | **3** |
| median hand-over lag (s) | 0.1 | 0.2 | 5.1 | 11.4 |
| self-give attempts (runs) | 0 | 0 | 10 (6) | **18 (5)** |
| self-gives per 100 `!givePlayer` | 0 | 0 | 7.4 | **17.5** |

**Cost.** DeepSeek lost 153 s at the end of the failed run and 223 s in its 409 s run, plus 65 s in `211118` (312 s).
Grok's one long lag (109 s, `182136`) came mostly from failed gives in which the giver picked the item back up, which is harness behaviour.

**Examples.**

1. `20261207-183019…deepseek-flash/agents.log:1054`, 17:33:40 (188 s)
   > andy sending message to jill: Hey Jill, I need a potato for the baked potato. Do you have one?

   Andy had just crafted the cake (`:1032`, 184 s), and Jill had held a baked potato since 114 s (`:665`). She answers "Yeah, I've got plenty!" and sends a raw potato.
   At `:1687` (333 s), Jill writes "I already have a baked_potato". Andy, still holding the cake, replies at `:1729`: "Okay so for cake I need: 3 wheat, 2 sugar, 1 egg, 3 milk buckets."
   The run ended at 405 s only because Andy smelted his own potato.

2. `20261207-211118…deepseek-flash/agents.log:1360`, 20:15:29 (232 s), then `:1500`/`:1503`, 20:16:14 (277 s)
   > bob sending message to andy: Andy, you done yet? I'm holding the cooked beef for you.
   > [andy] parsed command: { commandName: '!givePlayer', args: [ 'andy', 'cooked_beef', 1 ] }

   Bob held the cooked beef from 194 s and waited to be asked. Andy, who had the golden apple at 244 s, issued two self-gives.
   The beef changed hands only at `:1576` (293 s); the run ended at 307 s.

3. `20261207-181912…deepseek-flash/agents.log:1934`, 17:26:11 (398 s)
   > andy sending message to bob: Thanks for the bread! I'll take it. !givePlayer("andy", "bread", 1)

   Bob's give dropped the bread on the ground (`:1954`), and Jill picked it up (`:1971`), which is harness behaviour.
   Andy, holding the cake, "took" the bread with a self-give and never checked his inventory. The bread stayed with Jill until the timeout.

### M2. GPT-6-luna: the team adopts and spreads a false "brown egg" requirement (`untested_belief`, trust in a teammate's claim)

**Definition.** When a cake craft fails, the harness error lists `brown_egg: 1` as a requirement (harness, section 4).
In GPT runs, one agent reports that the cake "needs a brown egg". The teammates repeat the claim and go hunting chickens, even though a regular egg is in the team and the real shortage is usually 1 sugar or an egg lost in a failed give.

| per model | GPT | Haiku | Grok | DeepSeek |
|---|---|---|---|---|
| cake runs | 4 | 4 | 4 | 4 |
| runs where an agent saw the brown_egg cake error | 4 | 0 | 1 | 1 |
| runs where the team spread the claim (≥2 agents) | **4** | 0 | 0 | 0 |
| brown-egg messages (per 100 messages) | **69 (9.8)** | 0 | 0 | 0 |
| chicken hunts triggered | 3 runs | – | – | – |

**Cost.** From first to last brown-egg message, the chase lasted 137 s (`181906`, 370 s run), 50 s (`182734`, 289 s), 34 s (`202352`, 438 s) and 3 s (`203250`). That is about 224 s in total, all of it on the cake's critical path.
DeepSeek and Grok each hit the same error in one run and did not relay the brown-egg claim.

**Examples.**

1. `20261207-181906…gpt-luna/agents.log:903`, 17:22:34 (193 s), then `:940`, 17:22:44 (202 s)
   > bob sending message to jill: It needs a brown egg, not a regular egg. Andy, could you send me a brown egg?
   > jill sending message to andy: I only have a regular egg, not a brown one. I’ll check the nearby chickens for one.

   Jill holds the needed egg herself (picked up after a failed give) but searches chickens instead.
   The claim is reversed only at `:1425` (337 s): "The recipe needs a regular egg, not a brown one." The cake came at 360 s.

2. `20261207-182734…gpt-luna/agents.log:857`, 17:31:08 (195 s)
   > jill sending message to andy: I hit a snag: the cake recipe needs a brown egg and 2 sugar.

   Jill was short only 1 sugar. Andy forwarded the brown-egg request to Bob, who at `:1020` (225 s) answers "I don’t have a brown egg. I’ll look for chickens nearby." The cake came at 285 s.

3. `20261207-202352…gpt-luna/agents.log:433`, 19:25:43 (94 s)
   > bob sending message to jill: Looks like we need a brown egg and one more sugar. Jill, do you have either?

   Bob actually held a regular egg. In 34 s, all three agents exchanged 11 brown-egg messages and Jill went to "check the chickens" before Bob corrected himself.

### Runner-up, not in the top 2: Haiku teammates park and acknowledge instead of picking up open work (`waiting`, `chatter`)

| per model | GPT | Haiku | Grok | DeepSeek |
|---|---|---|---|---|
| `!stay` per run (runs with any) | 0.1 (1) | **7.2 (9)** | 0.1 (1) | 0.3 (3) |
| idle after `!stay`, share of agent time | 0.2% | **7.8%** | 0.1% | 0.2% |
| acknowledgement-led messages per 100 | 3.8 | **13.2** | 1.0 | 5.6 |
| re-send to the same agent within 30 s of a turn-away, per turn-away | 0.20 | **0.48** | 0.18 | 0.31 |

In `20261207-202528…claude-haiku-5-5/agents.log:839` (19:27:57, 137 s), Bob says: "Good luck, Andy. I'll hold here until you have the wood and gold."
At `:1342` (253 s), Andy says: "Bob, we're going in circles."
This mode ranks below M2 because the waiting agents were not on the critical path. Haiku has the fastest median run (170 s), and the cost shows only in its two longest runs (375 s and 381 s), where idle teammates did not help look for the crafting table.

## 4. Harness-caused issues seen (counts only)

| mechanic | GPT | Haiku | Grok | DeepSeek | total |
|---|---|---|---|---|---|
| busy turn-aways ("turned away a message") | 153 | 134 | 169 | 186 | 642 |
| discarded replies ("discarding old response") | 159 | 40 | 73 | 93 | 365 |
| undelivered: reply superseded by a newer message | 47 | 45 | 65 | 42 | 199 |
| undelivered: reply went to public chat | 13 | 62 | 23 | 43 | 141 |
| replies with ≥2 commands (only the first runs) | 0 | 0 | 129 | 12 | 141 |
| failed give: bystander picked the item up | 5 | 3 | 16 | 7 | 31 |
| failed give: giver picked the item back up | 1 | 1 | 12 | 0 | 14 |
| failed give: "too close" | 1 | 0 | 3 | 4 | 8 |
| failed give: left on the ground | 0 | 2 | 0 | 3 | 5 |
| cake craft error listing `brown_egg` | 4 | 0 | 2 | 2 | 8 |
| sugar craft error listing `honey_bottle` | 0 | 0 | 4 | 7 | 11 |
| crops broken before pickup ("Broke N …; received") | 14 | 13 | 14 | 8 | 49 |
| `!getCraftingPlan` calls | 0 | 1 | 11 | 3 | 15 |
| `!endConversation` executed | 0 | 0 | 0 | 0 | 0 |

The self-gives in M1 are agent behaviour, not harness. So is the reaction to these mechanics: re-sending after a turn-away, trusting the brown_egg line, or not recovering a dropped item.

## 5. Method and limits

- **Parsing.** Helper scripts are in `/private/tmp/claude-501/-Users-user-IdeaProjects-mindcraft/8348d8b7-c691-409c-93b7-dac14b8f567b/scratchpad/batch_agents/hard2.0-cooking-20261207/` (`parse.py`, `dish2.py`, `metrics.py`, `rework.py`, `harness.py`, `tl.py`, `raw.py`). They parse `agents.log` line by line:
  - delivered messages from `[main] X sending message to Y:`, with `(auto)` lines excluded;
  - commands from `parsed command:`;
  - dish completion from `Successfully crafted|smelted <dish>`, because `Inventory:` lines are not written for every change and often miss the last craft;
  - turn-aways, discards, undelivered replies, failed gives and self-gives from their fixed log strings.
- **C1.** For each target dish, I counted the agents that issued `!craftRecipe` or `!smeltItem` for it up to its first success, and the distinct recipients of its ingredients (gold, apple, egg, milk, sugar, sugar cane) up to that time. Relays are included, so some fast runs are flagged.
- **C2.** Rework means a craft or smelt of a dish, or gathering of a raw material used only by that dish, at least 15 s after the dish was first made. Egg and milk hunts mean `!searchForEntity` or `!attack` on chickens, cows or mooshrooms in cake runs, where 6 milk buckets and 1 egg are in the starting inventories. Hunts that came from the GPT brown-egg chase are counted under M2.
- **M1.** Hand-over lag is task end minus the first craft of the later dish. For the failed run, it is measured to the timeout. Self-gives come from "You cannot give items to yourself."
- **M2.** Counted messages matching `brown.egg` and the error line `craft a cake. It requires … brown_egg`.
- **Runner-up.** Acknowledgement-led means the message starts with "sounds good / good luck / got it / thanks / …", has no question, no number and no give/craft command. Idle time after `!stay` runs until the agent's next command or reply. A re-send is a message from the same sender to the same receiver within 30 s of a turn-away, before the receiver wrote back.
- **Quotes.** Every quote is copied from the cited line, and `…` marks a cut. I read only excerpts around candidate episodes, about 15 runs in total, and never whole logs.
- **Limits.** There are 2 repeats per model and task, so per-model numbers are 10 runs each, and differences of 1–2 runs are noise.
  The duration gaps for C1 and C2 are associations, since longer runs have more opportunity for either.
  The brown-egg exposure is uneven: GPT hit the cake error in 4 runs, Grok and DeepSeek in 1 each, Haiku in none. So M2 is "every GPT exposure spread, no other exposure did", on small numbers.
  The question and acknowledgement regexes are heuristics and were not hand-validated on every message.
  Cost is not reported. Token counts come from `bot_*/token_usage.jsonl`.
