# baked_potato_1_cake · deepseek · 6 agents · successful

## 1. Header
Run `hard2.0x2-cooking-20261207/20261207-190605_multiagent_cooking_6_agents_baked_potato_1_cake_deepseek-flash+...(x6)` · harness 09def9f50aa1 · **successful after 371 s** of 500 s (score 1, L4356) · cost **$0.2546** · tokens in 1,436,132 / out 24,193 / cached 178,688 (12.4 % of input) · **469 model calls** (no errors) · average latency per agent 1.17-1.80 s (call-weighted about 1.46 s). That makes about 687 agent-seconds of model time, roughly 31 % of the 6 x 371 agent-seconds. The rest was actions, walking and idle turns.

## 2. Summary
andy, the agent named in the goal as the final recipient, had every cake ingredient by +02:37 (L1919, L1963). His cake craft failed for lack of a crafting table (L1998). He then searched for one only within 32 blocks, twice (L2018, L2648). The table stood about 38 blocks away at the house. He spent the next 2.5 minutes trying to make a table out of wood that does not exist in the area, and sent seven requests for planks. Every one was turned away by a busy teammate (L2529-L2967). Meanwhile alex built a second pool that lacked only the egg (L2343). jill sent alex and herself after an egg she had already given away (L2857, L3111). The deadlock broke when kate, standing at the furnace, told andy "We've got a crafting table right here!" (L3451). andy walked over but then handed his egg away instead of crafting (L3808). His own next command interrupted that give, and the egg ended up in alex's inventory (L3880, L3923). alex crafted the cake (L4148) and smelted a potato (L4355), and the task ended successful. The run had 86 busy turn-aways and 32 discarded drafts.

## 3. Task and starting position
- Target: 1 baked_potato + 1 cake (header L3).
  - baked_potato = 1 potato (break farm block `potatoes`) smelted in a furnace with coal.
  - cake = 3 wheat + 2 sugar (1 sugar_cane each) + 1 egg + 3 milk_bucket, made at a crafting table.
- The goal also says "In the end, all the food items should be given to one single bot whose name starts with andy or Andy." It also says "Make sure to talk to all the agents using startConversation command" (bot_*/memory.json). These two lines explain why all five teammates opened by messaging andy, and why everyone polled everyone.
- Start (L111-L132): andy coal 2 + milk 1; jill coal 2 + milk 1; **bob coal 2 + milk 1 + egg 1 (the only egg)**; alex, kate, sam coal 1 + milk 1 each.
- Missing at start: potato, 3 wheat and 2 sugar cane (all on the farm). 3 milk and the egg had to be moved to one agent. The world-setup line in the log puts a crafting table at (-15,-59,-23) and a furnace at (-15,-59,-21) in the house, with 64 coal in each fuel slot (L207). The agents were not told where these were.

## 4. Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:15 | sam, kate, alex, bob, jill | All five open with `!startConversation("andy", ...)` (L219-L242). andy discards his own draft (L248). |
| 00:18-00:45 | all | Round-robin "what do you have?" questions. 15 busy turn-aways (L286-L552). |
| 00:36-01:20 | all | Farming: sam, andy and bob collect 14 potatoes (L656, L633, L690). kate and alex get wheat, jill and bob get sugar cane. |
| 01:22 | jill to andy | First hand-over: 4 sugar cane (L1100-L1101, L1131). |
| 01:33 | kate to jill | kate's reply contains two commands, and the unintended `!givePlayer` wheat runs (L1157-L1159, L1215). |
| 01:40-01:45 | bob to andy | Egg give fails twice: "too close" (L1279), then "jill picked up 1" (L1322). |
| 02:02 | jill to andy | jill passes the egg she picked up on to andy (L1514). |
| 02:04 | kate to bob | 2 milk fail to reach bob: "andy picked up 2" (L1541). andy now has 3 milk (L1566). |
| 02:37 | andy | Collects 3 wheat himself (L1944) and crafts 2 sugar (L1963). **andy holds every cake ingredient.** |
| 02:41 | andy | "Crafting cake requires a crafting table." (L1998) |
| 02:44-03:42 | andy | crafting_table search with radius 32, twice (L2018, L2648). Tries to craft a table and planks (L2059, L2342) and hunts for logs (L2092, L2098, L2445). |
| 03:01 | sam | Baked potato #1 (L2191) at the house furnace, found with radius 64 (L2031). |
| 03:10 | alex | 3 milk, 3 wheat and 4 sugar cane; no egg (L2343). This is the second pool. |
| 03:25-04:09 | andy | 7 requests for a crafting table or planks. All are turned away (L2529, L2565, L2669, L2757, L2838, L2912, L2967). |
| 03:49 | jill | Baked potato #2 (L2722). |
| 03:59-04:24 | jill, alex | jill claims an egg she no longer has (L2857). The two meet. The give fails: "You do not have any egg to discard." (L3111) |
| 04:52-04:54 | andy, kate | andy: "I've got an egg. Do any of you have a crafting table..." (L3439). kate: "We've got a crafting table right here!" (L3451) |
| 05:07 / 05:41 | alex / bob | Sugar crafted for the 2nd and 3rd time (L3600, L4024). |
| 05:09 | sam | crafting_table search with radius 64 finds (-15,-59,-23) (L3608). |
| 05:19 | andy | Reaches kate's spot by the table (L3748). |
| 05:24-05:32 | andy, alex | andy gives the egg to kate (L3808). His next command interrupts the give (L3880). The egg shows up in alex's inventory (L3923). |
| 05:51 | alex | "Successfully crafted cake, you now have 1 cake." (L4148) |
| 06:07 | alex | Baked potato #3 (L4355). "Task ended with score : 1" (L4356). andy never received any food. |

## 5. Behaviour
**Leadership.** No agent took charge, and none was handed the job of crafting. The goal names andy as the final recipient, so every agent first messaged andy (L219-L242). Within seconds, all six were busy or being turned away. The prompt line "talk to all the agents" showed up as a polling loop. Each turned-away agent moved on to the next name with the same question, e.g. sam L338, kate L344, alex L368, jill L408 ("Got any potatoes, wheat, sugar cane...?"). After about 40 s every agent gave up on talking and went to farm on its own. Variants of this line recur 18 times: "Everyone's busy. I'll just check the farm for wheat myself." (andy L1780).

**How the plan formed.** No shared plan formed, only local ones. andy acted on "give all to andy" and gathered for himself: potatoes (L533), wheat (L1780). He also traded with jill (L1008). By +02:11 he wrote "I have 3 milk buckets, 1 egg, 4 sugar cane. Need 3 wheat." (L1640). alex started a pool when sam offered sugar cane and milk (L1588, L1608). bob later pushed jill as the crafter (L2873, L3041). kate then asked alex to bring everything to her (L3453), and jill called her "the hub" (L4233). sam set up at the table and asked bob for sugar cane (L3618). At +05:50 four agents had gathered near the table, each with part of the plan (L4110, L4115, L4132).

**Communication pattern.** Agents sent 267 messages and produced 127 automatic replies. Turn-aways went both ways: per receiver, alex 18, jill 17, kate 16, bob 14, sam 14, andy 7. Per sender, andy 18, alex 16, jill 14, bob 13, sam 13, kate 12. andy was turned away more than anyone, and that blocked his request for a table. The 32 discarded drafts included bob's first egg give to andy (L1224). Many conversations ended before a reply arrived: 20 replies went only to public chat (e.g. L1596, L3247). Some status messages came back late, inside "Conversation ... ended with message" bundles (L1427-L1437).

**How items moved.** 9 gives arrived, out of 17 attempted. Items reached andy by jill (sugar cane L1101, egg L1514) and by accident (kate's milk, L1541). Items reached alex from sam (sugar cane L1700, milk L1737), bob (milk L2326, wheat L3258) and jill (wheat L3346). Finally the egg arrived by accident (L3923). Two misdirected gives helped the run: kate's milk landed with andy (L1541), and andy's egg landed with alex (L3923).

**Searching and duplicate work.** Everyone farmed whatever they saw. The team gathered 22 potatoes for a need of 1 (L569, L633, L656, L690, L1332, L2716). It made 3 baked potatoes (L2191, L2722, L4355) and 6 sugar (L1963, L3600, L4024). kate and sam killed chickens for an egg (L1915, L2025, L3394) that andy already held.

**Why agents did what they did.** andy's reasoning stayed fixed on making a table: "Guess I'll make one." (L2054), then "Need planks to make a crafting table. I'll chop a tree." (L2074). He never widened the table search past 32, though he widened the log search to 128 (L2422). At the table he took kate's framing ("Kate's already coordinating with Alex at the crafting table.", L3559). His memory changed from "Have all cake/baked potato ingredients. Need crafting table." (L3104) to "Waiting to deliver egg to Kate." (L3942).

## 6. Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | Futile search: crafting-table radius too small | costly | agent | andy | about 155 s (+02:44 to +05:19) of the crafter's time; success came 210 s after andy had everything | L1998, L2018, L2648, L3608 |
| 2 | False requirement: build a table from non-existent wood | costly | agent | andy | ~10 commands and 1 broken generated program (same window as #1) | L2059, L2092, L2098, L2172-L2178, L2337, L2342, L2445, L3093, L3168 |
| 3 | Turned-away messages re-sent (the help request never lands) | costly | both | andy, then all | 7 of 7 table requests turned away (+03:25 to +04:09); 86 turn-aways in the run | L2529, L2565, L2669, L2757, L2838, L2912, L2967, L2601 |
| 4 | No single owner / pool never converges (two cake pools) | costly | agent | andy, alex, jill, kate, sam, bob | alex's pool lacked only the egg from +03:10 to +05:32 | L2343, L2587, L2873, L3453, L3618, L4233 |
| 5 | Lost history plus partial answer: the crafter gives away his key item | costly | agent | andy, kate | about 30 s at the table; the cake depended on where a dropped egg landed | L3439, L3559, L3808, L3942, L4199 |
| 6 | Self-interrupted give (item lands with a bystander) | near-miss | both | andy, alex, kate | none; by luck it helped | L3808, L3880, L3901, L3923 |
| 7 | Phantom item: untested belief about own inventory | minor | agent | jill, kate, andy, sam | jill and alex spent about 25 s on an egg jill no longer had; kate and sam each lost a few commands | L2857, L3111, L3125, L2814, L3060, L2337, L575 |
| 8 | Failed hand-over | minor | both | bob, kate | egg reached andy about 25 s late; 2 milk and 3 sugar cane went astray | L1279, L1322, L1541, L3824 |
| 9 | Asking instead of tracking / stale second-hand information | minor | agent | all | ~40 s at the start; repeated "who has the milk or egg" loops | L286-L552, L2061, L2730, L3970, L4003, L4115 |
| 10 | Multi-command reply and self-retraction | minor | agent | kate, sam, jill | kate's 3 wheat went to jill by mistake; sam's 2nd give was skipped | L1157-L1159, L1215, L1227, L1608-L1609, L3080-L3081 |
| 11 | Futile search: chickens for an egg that was already delivered | minor | agent | kate, sam | about 6 commands (search, attack, entities) | L1761, L1861, L1947, L2025, L2037, L3349, L3394 |
| 12 | Duplicate production | minor | agent | sam, jill, alex, bob | 2 extra baked potatoes, 4 extra sugar, 21 extra potatoes | L2191, L2722, L4355, L1963, L3600, L4024 |
| 13 | Give addressed to self | minor | agent | alex | 2 commands | L2039, L2048, L2082, L2089 |
| 14 | Misleading failed-craft message | minor | harness | sam | 1 craft and 2 futile sugar-cane searches | L2994, L3005, L3074, L3122 |

**1. Futile search: crafting-table radius too small.** After "Crafting cake requires a crafting table." (L1998), andy searched with radius 32 twice: "Could not find any crafting_table in 32 blocks." (L2018, L2648). He was standing at the wheat field, about (7,-60,7) (L1910, L1934-L1940). The table was at (-15,-59,-23) (L207), about 38 blocks away. A radius of 64, which the team used successfully for furnaces and potatoes, would have covered it. sam found it that way: "Found crafting_table at (-15, -59, -23). Navigating..." (L3608, +05:09). andy concluded that no table existed and never retried with a wider radius.

**2. False requirement: build a table from non-existent wood.** From "no table nearby" andy went to "I must make one": "You do not have the resources to craft a crafting_table. It requires: oak_planks: 4." (L2059). Log searches failed at 32, 64 (as code) and 128 blocks ("Could not find any oak_log in 128 blocks.", L2445). His generated code called a function that does not exist (L2173-L2174). Then he stated a belief he had not checked: "I got some logs. Let me make planks and a crafting table." (L2337). The result was "You do not have the resources to craft a oak_planks. It requires: oak_log: 1." (L2342).

**3. Turned-away messages re-sent.** andy then asked for help, but every request hit a busy agent. Examples: "Bob, can you give me a crafting table or some planks? I've got all the ingredients ready." (raw L2837), turned away at L2838, and six more like it (L2529-L2967). andy's clearest status line, "I already have all the cake ingredients (3 wheat, 3 milk, 2 sugar, 1 egg) and 2 potatoes + 2 coal. I just need a crafting table to make sugar and cake." (L2601), went out with no conversation open, and no "sending message" line follows it. It got through only when kate opened a conversation with him and he answered inside it (L3439, L3451).

**4. No single owner / two cake pools.** Two cake pools grew in parallel, plus several would-be crafters. alex said "I've got all the other ingredients — 3 wheat, 4 sugar cane, 3 milk, 1 coal. Only missing the potato and an egg." (L2587). He then went to farm a potato, although sam had held a baked potato since L2191. bob named jill the crafter (L2873). kate asked alex to bring everything to her (L3453), and sam set up at the table for sugar (L3618). Nobody linked "andy has everything but a table" to "the furnace site has a table" until L3451.

**5. Lost history plus partial answer.** kate asked andy only whether he had an egg. andy answered only that: "I've got an egg. Do any of you have a crafting table or planks? I need to craft the cake." (L3439). He did not say he held everything else, so kate built a plan around alex's items. andy accepted it ("Kate's already coordinating with Alex at the crafting table.", L3559). At the table he gave the egg away: "Alright, I'm here. I'll hand you the egg. !givePlayer("kate", "egg", 1)" (L3808). Yet his inventory still held 2 sugar, 3 milk and 4 wheat (L3901). His memory had dropped the fact: "Waiting to deliver egg to Kate." (L3942) and "Need planks/table but no oak_log." (L4199), written while standing at the table.

**6. Self-interrupted give.** andy's next reply ("I've given the egg.", L3876) started a conversation while the give was still running. The log shows "Action ended: action:givePlayer after 3.5s, interrupted" (L3880). The egg left andy (L3901), and 2 s later alex's inventory shows `"egg":1` (L3923). kate never got it. This decided the run in the team's favour. Had it landed with kate, who held no other ingredients, the cake would have needed another round of hand-overs.

**7. Phantom item.** jill gave the egg to andy at +02:02 (L1514). At +03:59 she still said "I've already got the baked potato done, and I have an egg right here." (L2857). bob relayed this to alex (L2873), and alex and jill met at the potato farm. The give failed: "You do not have any egg to discard." (L3111). jill: "Oh, I had an egg but I must've dropped it or something." (L3125). The same pattern shows elsewhere. kate said "I've got a potato and coal though" (L2814), and then "You do not have enough potato to smelt." (L3060). sam: "I lost my potatoes somehow." (L575), while L569 shows potato 3.

**8. Failed hand-over.** bob's egg give to andy failed with "Failed to give egg to andy, too close." (L1279). The retry failed with "Failed to give egg to andy, it was never received: jill picked up 1." (L1322); jill was harvesting potatoes on the same spot (L1338). kate's milk give produced "Failed to give milk_bucket to bob, it was never received: andy picked up 2." (L1541). By luck andy was the agent who needed milk. bob's sugar-cane give produced "Failed to give sugar_cane to sam, it was never received: you picked 3 back up." (L3824).

**9. Asking instead of tracking / stale second-hand information.** Agents asked again for things they had already been told, or already held. alex asked andy "Just need your egg for the cake. You handing that over?" (L3970) four seconds after alex's own inventory showed the egg (L3923). andy answered "I already gave the egg to Kate." (L4003), but kate never had it. kate and jill went on asking bob about milk that andy had picked up (L2061, L2126, L2730). andy's memory stated "Bob ... gave 2 eggs" (L1741), which never happened.

**10. Multi-command reply and self-retraction.** kate wrote `!givePlayer("jill", "wheat", 3) if you want` and then took it back in prose: "Actually wait, you want my wheat? I'll just take the milk bucket first." (L1157-L1159). The first command ran (L1215), and she followed up with "Wait, I accidentally gave you wheat instead of getting milk!" (L1227). sam put two `!givePlayer` commands in one reply (L1608-L1609), and only the first ran (L1615). The milk was sent about 10 s later (L1718). jill did the same at L3080-L3081. In this harness version the agent is not told which commands were skipped.

**11. Futile chicken hunt.** kate hunted chickens for an egg from +02:21 (L1761, L1861, L1947, L2025). She stopped only after jill wrote "Hey Kate, stop! We already have an egg." (L2037, +02:47). sam repeated the hunt at +04:43 (L3349), which yielded "1 chicken" and no egg (L3395).

**12. Duplicate production.** No agent tracked what was already made. The team produced three baked potatoes (L2191, L2722, L4355), and bob crafted sugar at L4024 after andy's and alex's batches. Three more smelt attempts failed for want of a furnace or a potato (L1907, L3060, L3550). Only the last duplicate (alex's potato) mattered, because the task ended when one agent held both items.

**13. Give addressed to self.** alex asked bob for milk by writing `!givePlayer("alex", "milk_bucket", 1)` himself, twice. Both times the result was "You cannot give items to yourself." (L2048, L2089).

**14. Misleading failed-craft message.** sam had given away all his cane (L1699) and got "You do not have the resources to craft a sugar. It requires: honey_bottle: 1." (L2994). He corrected it: "Wait, that's wrong. Sugar is made from sugar cane, not honey bottle." (L3005). Two futile sugar-cane searches followed (L3074, L3122).

## 7. Harness issues seen in this run
- **Busy turn-aways (86) and auto-ended conversations (127 auto replies).** These blocked andy's 7 table requests (L2529-L2967). Starting a new conversation also silently ended the current one. andy's `!startConversation("alex")` auto-ended bob's question to andy (raw L2560), so andy's answer at L2601 went nowhere.
- **Discarded drafts (32).** One was bob's first egg give (L1224, "Alright I'm here. Let me give you what I've got. !givePlayer("andy", "egg", 1)").
- **Gives by dropping, with bystander pickup (L1322, L1541, L3824) and a "too close" failure (L1279).** A new command also cancelled andy's give in progress, and the item went to a third agent (L3880, L3923).
- **Failed-craft message names the honey_bottle variant of sugar** (L2994).
- **20 replies went only to public chat**, e.g. bob's give text at L3247 (the give itself ran, L3258). The "Conversation ... ended with message" notice sometimes bundled several of a partner's old replies, commands included, and delivered them late (L1427-L1437).
- **Scoring:** the task ended successful as soon as alex held cake and baked potato (L4180, L4355-L4356). andy, the recipient named in the goal, never received either.
- No harness issue with long silences was seen. 34 empty replies came without a preceding discard; these look like model output rather than a harness fault.

## 8. What decided the outcome
**What made it work.**
1. andy collected a complete ingredient set early (+02:37). Part of it came by luck: the 3rd milk arrived from a mis-delivered give (L1541).
2. alex built a near-complete second pool (L2343).
3. kate happened to stand at the furnace and told andy a table was there (L3451).
4. andy's interrupted egg give left the egg with alex, who had everything else (L3923). alex crafted the cake (L4148) and smelted a potato right away (L4355).

**What cost the most time.** andy's table problem, items #1-#3 in the failure table. Cake ingredients were complete at +02:37 and the cake was crafted at +05:51: 194 s. Of that, about 155 s went to andy's radius-32 searches, the wood hunt and unanswered requests. At the 32-block search (+02:44) the baked potato was 17 s away (L2191) and the furnace sat next to the table. A radius-64 search would plausibly have finished the task near +03:10 instead of +06:07. The egg hand-off at the table (#5) and the phantom egg (#7) added smaller delays.

## 9. Numbers
| metric | value | how counted (grep on agents.log) |
|---|---|---|
| messages sent by agents | 267 (andy 34, jill 44, bob 49, alex 50, kate 46, sam 44) | `sending message to` lines without `(auto)` |
| automatic replies | 127 | `(auto):` |
| busy turn-aways | 86 | `turned away a message` |
| discarded replies | 32 | `discarding old response` |
| replies not delivered | 20 | `undelivered message` |
| gives | 17 run; 9 received; 4 `Failed to give`; 2 self-gives; 1 "no egg to discard"; 1 interrupted (the egg still reached alex) | `Agent executed: !givePlayer` and the result line after it |
| crafts | 8 run; 4 succeeded (sugar x3, cake x1); 4 failed (cake without table, crafting_table, oak_planks, sugar/honey) | `Agent executed: !craftRecipe`, `Successfully crafted`, `You do not have the resources`, `requires a crafting table` |
| smelts | 6 run; 3 baked potatoes; 3 failed (no furnace x2, no potato x1) | `Agent executed: !smeltItem`, `Successfully smelted` |
| searches | 33 `!searchForBlock` (crafting_table: 2 at r32 both failed, 2 at r64 both found it) + 2 `!searchForEntity`; 8 "Could not find any" | `Agent executed: !searchForBlock`, `Could not find any` |
| !stay or waiting commands | 0 `!stay`; waiting only in prose (L2195, L3902, L4181) | `!stay` |
| empty replies | 66 (32 right after a discard, 34 standalone) | `full response to X: """"` |
| model calls | 469 | digest header |
| tokens | in 1,436,132 / out 24,193 / cached 178,688 | digest header |
| cost | $0.2546 | digest header |

## 10. Model-specific observations (deepseek, this run only)
- **Very short turns.** Output averaged about 52 tokens per call (24,193 / 469). Replies were mostly one chatty sentence plus one command, with little planning text. No agent ever wrote down a team plan.
- **Gives up on talking quickly.** The "Everyone's busy, I'll just..." pattern appeared 18 times (alex 6, jill 5). Each time the agent switched to solo gathering, which produced the large surplus of potatoes, sugar and baked potatoes.
- **Beliefs about its own inventory were often not checked**: jill's egg (L2857), kate's potato (L2814), andy's logs (L2337), sam's "lost" potatoes (L575). When an agent did run `!inventory`, it corrected itself at once (L3112, L3125).
- **Default radius 32 for the crafting table** and never widened, although the same agent used 128 for logs (L2422). Other searches used 64.
- **Command syntax slips**: commands addressed to self (L2039, L2082); a command written with a trailing space before `)` that parsed as 0 args (L2421); several commands in one reply (L1157-L1159, L1608-L1609, L3080-L3081); one generated program that called a function that does not exist (L2173-L2174).
- **34 empty replies** with no discard before them (jill 7, bob 8, kate 6, sam 6, alex 5, andy 2).
- **Memory summaries kept and invented stale facts.** andy's "Bob ... gave 2 eggs" (L1741) never happened. Later andy's memory dropped "have all ingredients" (L3942), which led directly to his giving away the egg.
