# bread_1_cake · gpt-luna · 6 agents · successful

Run folder `hard2.0x2-cooking-20261207/20261207-184210_multiagent_cooking_6_agents_bread_1_cake_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna` · harness 09def9f50aa1 · **443 s of 500 s (57 s to spare)** · cost $0.164 · tokens in 1,367,866 / out 71,130 / cached 93,036 (6.8 % of input) · 468 model calls, no errors · average latency 2.50-3.13 s per agent (2.65 s weighted). Waiting on the model took about 1,239 s of the 2,658 agent-seconds (calls × latency summed over agents), about 47 %.

## Summary
All six agents started with one milk bucket each and jill also had the egg. Wheat and sugar cane came from the farm, and the whole ingredient set existed somewhere on the team by about +01:51. The cake was still only crafted at +07:15. For the first four minutes nobody owned the pool: jill, sam, bob, kate and later alex each asked for items to be sent to themselves. Jill held on to the egg ("I need to keep the egg for the cake", L898), and agents kept asking each other where the crafting table was until andy found it at +02:37 (L1347). Kate became the crafter by consensus around +04:16 (L2017). After that, four of the gives made at the table failed because a bystander's or the giver's own item-collecting mode picked the items up (L2260, L2371, L2512, L2600). Then andy appointed alex as a second crafter (L2742) and sam gave the egg to alex instead of kate (L3047). Alex passed the egg on to kate at +07:08 (L3286), and kate crafted the cake 7 s later (L3328).

## Task and starting position
- Target: 1 cake + 1 bread (L3-4). Cake = 3 wheat + 2 sugar (from 2 sugar cane, 1 cane makes 1 sugar) + 1 egg + 3 milk buckets. Bread = 3 wheat. Recipes were given in the task. The crafting table was at (-1, -59, -11) (L1347).
- The goal text in the agents' prompt also says: "In the end, all the food items should be given to one single bot whose name starts with andy or Andy." (from `bot_sam/histories/12-7-2026_6-43-21PM.json`; the digest goal text cuts this sentence off). The run was scored a success with the cake and bread still in kate's inventory (L3328, L3374), so this hand-off to andy did not count toward the score. It still shaped behaviour: 90 of 121 "Memory updated" lines contain "for Andy" or "to Andy".
- Start (L111-L127): andy, bob, alex, kate and sam each had milk_bucket 1. jill had milk_bucket 1 and egg 1.
- What had to be made: all 6 wheat and 2 sugar cane had to be farmed, and the 2 sugar crafted. Milk (6 on the team, 3 needed) and the egg (1) were already in inventories. They only had to be moved to one agent.
- What was gathered: wheat: kate 6 (L677, +01:05), sam 6 (L790), bob 2, jill 2, so 16 against 6 needed. Sugar cane: jill 6 (L1020), bob 6 (crafted 2 into sugar at L1853), kate 2, so 14 against 2 needed.

## Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:12-00:13 | all | All six open a conversation in the same second: alex, kate, bob and sam to andy, andy to jill, jill to bob (L203-L223). A burst of busy turn-aways follows. |
| 00:13 | sam | Promises andy "I’ll give the finished food to you." (L220) |
| 00:20 | bob | Plans to "milk the nearby cows for the last bucket" although 6 buckets exist (L295) |
| 00:48-01:05 | kate | !searchForBlock wheat (L514), collects 6 wheat (L677) |
| 01:04 / 01:21 | bob | Refuses milk to alex (L642), then gives it (L749, received L777) |
| 01:18-01:51 | jill | Sugar cane 4, then 6 (L753, L1020). Sam already has wheat 6 (L790). Every ingredient now exists on the team. |
| 01:36 | jill | Refuses the egg to alex: "I need to keep the egg for the cake" (L898) |
| 02:05 | andy | !getCraftingPlan cake, computed from andy's own inventory: missing 2 milk, 2 sugar cane, 1 egg, 3 wheat (L1130-L1137) |
| 02:09-02:15 | kate→jill | Gives 4 wheat (L1155, L1188), which leaves kate with 2 |
| 02:17-02:38 | alex→sam | Gives 2 milk: only 1 arrives (L1249). The retry fails because alex picks it back up (L1357). |
| 02:33-02:37 | andy | Searches for and finds the crafting table at (-1, -59, -11) (L1320, L1347) |
| 02:53 | sam | Falsely says he has "three milk buckets" (L1463). He has 2. |
| 02:59 / 03:10 | jill→sam | Refuses the egg again (L1489), then gives it to sam (L1544, received L1588 at +03:18) |
| 03:20-03:29 | andy→bob | The milk give is interrupted by andy's own next command (L1641-L1644). The milk drops and kate picks it up (L1661). |
| 03:58 | bob | Crafts 2 sugar (L1853), then holds it for 3 min |
| 04:05 | jill→kate | Gives 1 milk (L1934). Kate now has milk 3, wheat 2, sugar cane 2 (L1955). |
| 04:16-05:04 | jill, andy, alex | Kate is named crafter (L2017, L2055, L2263, L2356). Bob still asks sam to send items to him (L2219). |
| 04:51 | sam→kate | 2 milk fail: "alex picked up 2" (L2260) |
| 05:05 | sam→kate | Egg fails: "you picked 1 back up" (L2371). Sam keeps the egg for 90 s. |
| 05:24 | alex→kate | Gives 3 milk (L2482). Kate has 6 milk (L2513). |
| 05:26 / 05:37 | bob, sam→kate | Both wheat gives fail: "sam picked up 2" (L2512), "alex picked up 2" (L2600) |
| 05:57 | andy | Asks alex: "Please take over crafting if Kate hasn’t started yet" (L2742). Alex accepts (L2779). |
| 05:58 | jill→kate | Gives 6 wheat (L2756). Kate has wheat 8 (L2764). |
| 06:09 / 06:13 | kate | Crafts sugar (L2831) and bread (L2880) |
| 06:18-06:41 | kate | Asks bob, andy and sam for the egg (L2913, L2961, L3073) |
| 06:27-06:37 | sam→alex | Malformed give (L2985). Then gives 6 wheat (L3007) and the egg (L3047) to alex. |
| 06:42 | bob→kate | Gives 2 sugar that kate no longer needs (L3081, L3112) |
| 07:05 / 07:08 | alex→kate | Gives the egg (L3251, received L3286) |
| 07:12 / 07:15 | kate | Her first cake reply is discarded (L3309). Re-issued, she crafts the cake (L3328). |
| 07:19 | - | Task ended, score 1 (L3374) |

## Behaviour
- **Leadership.** No one led early. The prompt names andy as the recipient, so andy acted as a hub: he got the most incoming requests at the start (L203-L222) and was turned away the fewest times (10). He gathered nothing and never held an ingredient other than his milk. His useful moves were finding the table (L1347) and directing others. His late order for alex to "take over crafting" (L2742) split the pool again.
- **How the plan formed.** No explicit plan was made. Each agent kept its own count and asked for items to come to itself: jill asked kate for 4 wheat (L1112), sam asked alex for 2 milk (L1168), bob asked jill for "the egg and your two milk buckets" (L1549) and sam for wheat (L1577), and kate asked sam for "the egg, three milk buckets, and enough wheat" (L1783). Kate won because she ended up holding the milk: andy's dropped bucket (L1661) and jill's give (L1934) put 3 milk in her inventory. From +04:16, jill, andy and alex relayed "Kate is crafting" (L2017, L2263, L2356).
- **Communication.** There were 325 non-automatic messages, spread evenly: alex 62 received, sam 58, kate 58, jill 55, bob 50, andy 42. The busiest pairs were bob→alex (16), sam↔alex (15 each way) and andy→jill (14). Of the 263 commands, 204 were !startConversation, so most turns opened a new one-to-one conversation instead of acting. There were 114 busy turn-aways (kate 25, sam 22, alex 21, jill 21, bob 15, andy 10), 58 discarded replies and 12 undelivered messages.
- **Item movement.** There were 19 give attempts. 11 arrived in full, 1 arrived in part, 6 failed and 1 was malformed. Items went the long way round: the egg went jill → sam → (bounced back to sam) → alex → kate. Milk went bob → alex → sam (1 of 2) → (picked up by alex) → alex → kate. Wheat went kate → jill (4), then jill → kate (6).
- **Crafting.** Kate made the sugar, bread and cake. Bob crafted 2 sugar at +03:58 (L1853) that was not used.
- **Searching and gathering.** There were 9 searches: wheat 4, sugar cane 3, crafting table 2. Four agents gathered in parallel, which produced 16 wheat and 14 sugar cane. Gathering was fast (done by about +01:51). It was not the bottleneck.
- **Reasoning seen in the log.** Several agents held items for the shared recipe without being the crafter, e.g. bob: "I need my milk bucket for the cake—we still need 3 total." (L642), and sam: "exactly enough for the cake and bread, so I can’t spare any" (L1463). Agents did notice failed gives when the harness told them: sam said "the egg transfer bounced back to me" (L2379), and bob told sam "Looks like you picked up the 2 wheat I tried giving Kate" (L2523). They answered by talking, not by giving again.

## Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | Failed hand-over (picked up by a bystander or by the giver) | costly | harness | alex, sam, bob → kate | egg reached kate 2 min 3 s after the first try; wheat about 30 s late; 1 milk stuck with alex | L1249, L1357, L2260, L2371, L2512, L2600 |
| 2 | No single owner / pool never converges | costly | agent | all; andy, alex late | no crafter until about +04:16; the second crafter (+05:57) pulled the egg away for about 30 s | L1112, L1168, L1549, L1577, L1783, L2219, L2742, L3047, L3106 |
| 3 | Hold-and-wait (egg) | costly | agent | jill, sam | jill held the egg until +03:10; sam held it 90 s after the bounce, 6 blocks from kate | L898, L1489, L2371, L2446, L2736-L2928 |
| 4 | Asking instead of tracking | costly | agent | all | table asked about from +01:07 to +02:33; repeated egg and milk questions | L694, L1071, L1112, L1269, L2403, L2736, L2791, L2856, L2913, L2961 |
| 5 | Turned-away messages re-sent (conversation congestion) | costly | both | all | 114 turn-aways, 58 discards, 12 undelivered; the table location reached kate late | L203-L223, L1376-L1377, L1409-L1413 |
| 6 | Untested belief / stale second-hand information (wrong inventory claims) | minor | agent | sam, alex, kate, bob | extra rounds of messages; wrong totals relayed | L794, L1269, L1302, L1463, L1577, L1682, L1752 |
| 7 | False or phantom requirement (milk scarcity) | minor | agent | bob, kate, sam | many "third milk bucket" exchanges; kate ended with 6 milk | L295, L642, L1071, L1752, L2513 |
| 8 | Items passed back and forth / duplicate work | minor | agent | kate, jill, bob | 4+6 wheat moved; sugar crafted twice; 14 cane for 2 | L1155, L2732, L1853, L2831, L3081, L2811 |
| 9 | Give interrupted by self-prompt (coined: the agent's own next command cancels an in-flight give) | near-miss | harness | andy | milk dropped; by chance kate picked it up | L1591, L1641-L1648, L1661, L1904 |
| 10 | Crafting reply discarded | near-miss | harness | kate | about 3 s | L3309, L3320, L3328 |
| 11 | Malformed command | minor | agent | sam | about 5 s | L2983, L2985, L2987 |
| 12 | Copied invalid command (coined: `!endConversation` imitated from busy auto-replies) | minor | both | alex, bob, sam, jill | 6 wasted turns | L794, L808, L1382, L1425, L1617, L3040 |

**1. Failed hand-over.** Every failed give in this run happened with several agents standing close together. The first two were alex giving milk to sam: "Gave milk_bucket to sam only partly: sam received 1, you picked 1 back up." (L1249), then "Failed to give milk_bucket to sam, it was never received: you picked 1 back up." (L1357). At the table: "Failed to give milk_bucket to kate, it was never received: alex picked up 2." (L2260), "Failed to give egg to kate, it was never received: you picked 1 back up." (L2371), "Failed to give wheat to kate, it was never received: sam picked up 2." (L2512), and "Failed to give wheat to kate, it was never received: alex picked up 2." (L2600). Because of the egg bounce at +05:05, the cake was not crafted until +07:15. Kate already had milk and sugar ready by +06:09.

**2. No single owner.** Until +04:16, each agent requested the pool for itself. Jill asked "Could you pass me 4 wheat" (L1112). Bob asked "Can you bring me the egg and your two milk buckets there?" (L1549). Kate asked sam "Can you pass me the egg, three milk buckets, and enough wheat" (L1783). After the consensus on kate, andy reopened the question with "Please take over crafting if Kate hasn’t started yet, then give me the cake and bread." (L2742). Alex then asked sam: "Can you bring me the 6 wheat and egg so I can craft both?" (L2948). He also asked kate for her milk: "Can you bring me 3 milk buckets for the cake?" (L3106). Sam gave the egg to alex (L3047). Alex corrected course at L3176: "get Sam’s egg to Kate".

**3. Hold-and-wait (egg).** Jill kept the egg without being the crafter: "I need to keep the egg for the cake, but thanks for helping with milk!" (L898), and again "I need the egg for the cake, so I can’t send it yet." (L1489). After the egg bounced back to sam at +05:05, sam did not try the give again. He said "please pick up the egg and wheat I drop" (L2446), which is not what the bounce means. He then asked kate, jill, bob and alex what they held (L2736, L2791, L2856, L2928) and finally gave the egg to alex at +06:35 (L3022).

**4. Asking instead of tracking.** Agents asked about the crafting table repeatedly, e.g. kate: "Do you know where the crafting table is?" (L1071), before andy ran a search at +02:33. Late in the run, sam asked "Do you have the milk buckets or sugar cane for the cake" (L2791) when kate had held 6 milk since L2513. Alex asked "do you still need me to bring them?" (L2403). Kate asked bob "Do you have an egg for the cake?" (L2913) after sam had told her twice that he had it (L2379, L2446).

**5. Congestion and turn-aways.** At +00:12, four agents opened conversations with andy within one second (L203-L222). Andy's message giving kate the table location was first superseded (L1377). His re-send was turned away: "kate busy: in a conversation with sam, turned away a message from andy" (L1413). Kate learned the location from jill at +03:57 (L1835: "Kate, Sam says the table is at (-1, -59, -11)."). In total: 114 turn-aways, 58 discarded replies and 12 undelivered messages.

**6. Wrong inventory claims.** Sam: "I have three milk buckets now, and six wheat" (L1463). He had 2 milk and later corrected himself: "Turns out I only have two milk buckets" (L1752, in a discarded reply). Kate passed the 3-milk claim on to andy (L1682). Alex: "it looks like the transfer didn’t stick" (L1302), but sam had received 1 (L1249). Kate, after giving 4 of her 6 wheat away: "I only had 2 wheat, so I may have come up short." (L1269). Bob: "I have 2 wheat and need 4 total for cake and bread." (L1577); the true total is 6. Only 9 of 263 commands were !inventory.

**7. Phantom milk scarcity.** All six agents had a milk bucket, but the talk treated the "third bucket" as scarce. Bob planned to "milk the nearby cows for the last bucket" (L295) and refused alex: "I need my milk bucket for the cake—we still need 3 total." (L642). Kate said "you and I have two between us, so we still need one more" (L1071). The result was over-delivery: kate held 6 milk (L2513).

**8. Back-and-forth and duplicates.** Kate gave jill 4 wheat (L1155), and jill later gave kate 6 (L2732). Bob crafted 2 sugar at +03:58 (L1853) and kate crafted 2 more at +06:09 (L2831). Bob then sent his sugar anyway (L3081), and jill sent 6 unneeded sugar cane (L2811). Kate ended with sugar 4, sugar_cane 6 and milk 6 (L3286).

**9. Interrupted give.** Andy started "!givePlayer("bob", "milk_bucket", 1)" (L1591). His self-prompt loop started (L1604) and produced a !startConversation (L1639), and the give ended: "Action ended: action:givePlayer after 7.7s, interrupted" (L1643). The milk left andy (L1648) and kate picked it up (L1661). Andy never learned where it went: "I checked, but I don’t have a milk bucket in my inventory." (L1904). This happened to help, because kate became the crafter.

**10-12. Small losses.** Kate's first "!craftRecipe("cake", 1)" was in a reply discarded when alex's message arrived (L3309); she re-issued it 3 s later (L3320). Sam wrote `!givePlayer("alex", "wheat", 6")`, which returned "Command !givePlayer was given 0 args, but requires 3 args." (L2985). Agents copied the `!endConversation("x")` that ends every busy auto-reply, which returned "Agent hallucinated command: !endConversation" 6 times (e.g. L794). Sam saved "`!endConversation` is not a valid command." to memory (L1664).

## Harness issues seen in this run
- **Item-collecting mode takes given items.** The bystander's or the giver's own item_collecting mode picked up given items in 5 "Failed to give" lines and 1 partial give (L1249, L1357, L2260, L2371, L2512, L2600). Agents were told the result each time.
- **A self-prompt cancelled a running give.** Andy's self-prompt loop started while his give was running (L1591, L1604). Its next command interrupted the give, and the tossed milk went to a third agent (L1643-L1661). The give's result was "undefined" (L1644), so andy got no failure message.
- **Busy turn-aways and discards.** 114 turn-aways, 58 "discarding old response" (one of them contained the cake craft, L3309) and 12 undelivered messages.
- **Auto-replies teach an invalid command.** Busy auto-replies end with `!endConversation("x")`, which is not a valid command, and agents imitated it 6 times.
- **Crafting plan from one inventory.** The plan was computed from andy's inventory alone and listed items teammates held (L1133-L1137). It had no visible effect in this run.
- **Scoring ignores the delivery instruction.** Success was scored without the hand-off to andy that the prompt asks for (L3328, L3374).

## What decided the outcome
The run succeeded because three things lined up by about +05:30. First, every agent had moved to the table at (-1, -59, -11), so gives no longer needed walking. Second, three agents had named kate as crafter (L2017, L2263, L2356). Third, kate already held 6 milk (L2513). After that, two direct gives got through (jill's 6 wheat at L2756 and alex's egg at L3286), and kate crafted sugar, bread and cake within about 1 min 10 s of the last input. The margin was 57 s.

What cost the most time:
1. No crafter until +04:16. Ingredients were complete by about +01:51, and agents spent the time requesting items for themselves and asking where the table was.
2. Failed gives at the table, from +04:51 to +05:37.
3. The egg detour. It bounced at +05:05, sat with sam for 90 s, went to alex as a second crafter at +06:37, and reached kate at +07:08.

With one owner named at the start and the first egg give retried, the run could plausibly have finished around +05:00.

## Numbers
| metric | value | how counted (raw agents.log) |
|---|---|---|
| messages sent | 325 | `grep 'sending message' \| grep -v '(auto)'`; a spoken text and its !startConversation count separately |
| busy turn-aways | 114 | `grep -c 'turned away a message'`; plus 53 automatic `!endConversation` notices (167 `(auto)` lines) |
| discarded replies | 58 | `grep -c 'discarding old response'` (sam 15, andy 10, jill 9, kate 9, alex 8, bob 7) |
| undelivered messages | 12 | `grep -c 'undelivered message'` |
| gives (failed) | 19 attempts: 11 full, 1 partial, 6 failed, 1 malformed | 18 `parsed command … '!givePlayer'` + 1 malformed (L2983); 5 `Failed to give` + andy's interrupted give (L1643) |
| crafts (failed) | 5 (1) | `parsed command … '!craftRecipe'`: 4 `Successfully crafted`; 1 `You do not have the resources` (bread after the task ended, L3357) |
| searches | 9 | `!searchForBlock`: wheat 4, sugar cane 3, crafting table 2 |
| collect / move / inventory | 8 / 8 / 9 | `!collectBlocks` (3 interrupted), `!goToCoordinates` (3 interrupted), `!inventory` |
| !stay or waiting commands | 0 | no `!stay`/wait command was parsed |
| conversation commands | 204 of 263 commands | `!startConversation` parsed commands |
| invalid `!endConversation` | 6 | `grep -c 'hallucinated command'` |
| model calls | 468 | digest header |
| tokens | in 1,367,866 / out 71,130 / cached 93,036 | digest header |
| cost | $0.164 | digest header |

## Model-specific observations (one run, gpt-luna)
- **Talk over action.** 204 of 263 commands opened a conversation. Many replies pair a spoken line with a !startConversation to someone else (e.g. L1549, L1577), so one turn sends two messages.
- **Polite, inventory-rich messages that are often wrong.** Agents restate what they and others hold in almost every message, but rarely check: only 9 !inventory calls, and several wrong counts (L1463, L1269, L1577).
- **Reserving items for the shared recipe.** Agents who were not crafting still kept items for it ("I need to keep the egg for the cake", L898; "I can’t spare any", L1463).
- **Copying command text from auto-replies.** Agents copied `!endConversation` from the auto-replies 6 times. One agent wrote the lesson into memory (L1664).
- **Fast noticing of failures, but no retry.** Agents saw failed gives right away (L2379, L2523) and reacted by messaging rather than giving again.
- **Following the prompt's delivery rule.** Agents kept to the prompt's "give everything to andy" instruction until the end. Even at the last step kate said she would "bring both to Andy" (L3320).
- **Cheap and quick.** Average latency was 2.5-3.1 s and the run cost $0.164 in total. Agents rarely went silent: the longest gap between two replies of one agent was 27 s (bob, during a collect).
