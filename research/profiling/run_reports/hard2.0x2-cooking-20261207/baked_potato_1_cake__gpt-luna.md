# baked_potato_1_cake · gpt-luna · 6 agents · successful

Run folder `hard2.0x2-cooking-20261207/20261207-185401_multiagent_cooking_6_agents_baked_potato_1_cake_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna` · harness 09def9f50aa1 · 339 s of 500 s (score 1 at +05:35, L2642) · cost $0.1327 · tokens in 1,076,069 / out 51,592 (31,981 reasoning) / cached 7,498 (0.7 %) · 355 model calls (265 conversation, 90 memory summaries) · average latency 2.69 s (per agent 2.45-3.01 s). Model time added up to 953 s (683 s conversation, 270 s memory), about 49 % of the six agents' ~322 s of active time each.

## Summary
The team succeeded with 161 s to spare, but slowly. Every cake input except the third milk bucket reached jill by +02:50, yet the cake was crafted only at +05:27. Nobody led. The six agents spent most calls asking each other about inventories: 150 `!startConversation`, 92 of them turned away as busy, and 109 mentioning the egg. Jill took the cake on her own initiative. Andy (the recipient named in the goal) sent her the egg and milk, but one bucket bounced back to him (L1499). His re-send of the last bucket was dropped when jill's next message arrived, and he never re-issued it (L1531). The failed-craft message then listed `brown_egg` (L1525). Jill read that as "needs a brown egg" (L1558), which started ~80 s of brown-egg questions until alex's two buckets arrived at +04:14. A further 71 s went on finding the crafting table. The baked potato was never on the critical path, but three agents claimed it and two potatoes were baked.

## Task and starting position
- **Target:** 1 baked_potato + 1 cake, delivered to andy. The goal text in every agent's memory says "In the end, all the food items should be given to one single bot whose name starts with andy or Andy" (bot_*/memory.json).
- **baked_potato:** 1 potato (farm block `potatoes`), smelted in a furnace with coal. World setup placed a furnace at (-22,-59,-10) with 64 coal in its fuel slot, and a crafting table at (-22,-59,-12) (L207).
- **cake:** 3 wheat + 2 sugar (from 2 sugar cane) + 1 egg + 3 milk buckets, at a crafting table. The final craft used `sugar:-2, milk_bucket:-3, wheat:-3, egg:-1` (L2594), so the ordinary egg was valid.
- **Starting inventories (L111-132):** andy coal 2, milk 1 · jill coal 2, milk 1 · **bob coal 2, milk 1, egg 1** · alex coal 1, milk 1 · kate coal 1, milk 1 · sam coal 1, milk 1.
- Coal (9) and milk (6, 3 needed) were plentiful, and bob held the only egg. Potato, wheat and sugar cane had to be harvested, and sugar crafted. Nothing was missing from the world.

## Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:13-00:14 | all | Everyone opens a conversation: 5 agents message andy, andy messages jill (L215-229). Bob already says "I’ve got coal, one milk bucket, and an egg." (L219). |
| 00:18 | jill | Three turn-aways at jill in 0.3 s (L271, L280, L290). |
| 00:44 | alex | First farm action: `!searchForBlock("potatoes")` (L478). His status to andy goes undelivered (L479). |
| 00:52 | kate | 4 potatoes (L558). She then picks up the drops of bob's and jill's harvests, which "received nothing" (L611, L631, L734, L739). |
| 01:34 | bob→andy | Egg handed over (L874). Jill collects 3 wheat (L890). |
| 01:42 | bob→andy | 1 milk handed over. Andy now has egg 1, milk 2 (L944, L955). |
| 01:51 / 01:59 | sam, jill | Sam collects 2 sugar cane (L1013), jill 4 (L1082, L1095). |
| 02:04 | kate→sam | Potato give fails: "bob picked up 1" (L1136). |
| 02:07 | alex | 3 more wheat, a duplicate of jill's (L1184). |
| 02:14 | jill | States the cake needs, de facto taking the role (L1244). |
| 02:38 | bob | `!smeltItem` fails: no furnace nearby (L1417). |
| 02:40 | andy→jill | Egg handed over (L1431). Jill crafts 2 sugar (L1440). |
| 02:42-02:48 | andy→jill | The 2-milk give is superseded once (L1451) and re-issued (L1475). The result: "jill received 1, you picked 1 back up." (L1499). Jill has 2 milk (L1505). |
| 02:53 | jill | Cake craft fails; the message lists `brown_egg` (L1525). Andy's give of his last milk is superseded and not run (L1531). |
| 02:56 | jill | "Looks like the recipe needs a brown egg, not a regular egg." (L1558). |
| 03:02 | kate | Her smelt is interrupted by sam's message (L1603). The furnace closes empty (L1602), and kate's coal goes from 1 to 64 (L1616). |
| 03:12 | bob | Baked potato #1 (L1669). It stays in his inventory to the end (L2410). |
| 03:23 | kate→sam | Milk give fails: "alex picked up 1" (L1735). |
| 03:41-03:51 | jill | `!craftable` shows only sugar (L1849-1853). She asks for "a brown egg and one more milk bucket" (L1916). |
| 04:03 | andy | Delegates the milk to alex: "your 2 cover the cake" (L2001). |
| 04:14 | alex→jill | 2 milk handed over (L2080). Jill now holds every input, with 4 milk (L2103). |
| 04:31 | jill | "Crafting cake requires a crafting table." (L2213) |
| 04:35 | jill | Her table search is interrupted by andy's message after 2.3 s (L2247). |
| 04:39 | sam | Baked potato #2 (L2271). |
| 04:55 | bob | Crafts 2 sugar toward a second cake (L2391). |
| 05:17 | sam→andy | Baked potato handed over, after jill told him to (L2452, L2522). |
| 05:21-05:27 | jill | Re-issues the table search (L2536), finds the table (L2561) and crafts the cake (L2584). |
| 05:35 | jill→andy | Cake handed over (L2641). "Task ended with score : 1" (L2642). |

## Behaviour
- **Leadership.** Nobody led. Within 5 s, kate ("I’m coordinating the cake and baked potato.", L221), jill ("I’ll coordinate ingredients first.", L229) and bob ("I’m coordinating cake and baked potato.", L267) all claimed coordination. Andy gave orders to different agents and followed none up. He told alex "Please collect 1 potato, 3 wheat, and 2 sugar cane, then pass them to me." (L614). He told sam "Bring both items to me here when they’re ready, please." (L1258). In the end he supplied jill (L1372). Roles came from whoever declared one first.
- **Communication.** It was all-to-all and nearly uniform. The 150 conversation openings cover all 30 directed pairs (2-7 each). Targets: jill 28, alex 27, bob 25, kate 24, andy 23, sam 23. Andy opened the most (30). 61 % of openings were turned away as busy, so most conversations lasted one exchange. A common move was to answer the current partner and open a conversation with a third agent in the same reply. That closed the first conversation: kate's reply at L273 ended andy's conversation at L307.
- **What was asked.** Nearly every message was a status or inventory question. Bob announced the egg at L219 and L338, and kate relayed it at L414. Even so, andy asked jill "Could you check whether anyone has an egg?" (L438). Jill then asked bob, kate and sam in turn (L464, L543, L600), and all three turned her away. After the egg and milk had moved to andy, sam asked bob "Can you provide the other two milk buckets and an egg for the cake?" (L1443).
- **How items moved.** There were 10 gives: 7 complete, 1 partial, 2 lost to bystanders. The cake inputs converged on jill via andy (egg L1431, milk L1499) and alex (milk L2080). Alex's 2 buckets were his own plus kate's bucket intercepted at L1735. So one failed give ended up helping. The potato went sam→andy (L2522).
- **Why jill stalled.** She said "I’ve got the cake ingredients now." (L1518) while holding 2 milk (L1505). That followed andy's "Sending the two milk buckets now." (L1475), so she trusted the announcement rather than her inventory. She read the failure as an egg problem (L1558). Her memory recorded "Cake crafting failed because the recipe needs a brown egg, not a regular egg." (L1883). Only at +03:46 did she also name the milk shortfall: "I’m still missing one milk bucket for the cake." (L1884, discarded), then L1916.
- **Why andy did not finish the milk.** His memory kept the task alive: "remember to hand over the milk buckets" (L1637), "Still deliver her two more milk buckets" (L1736, a wrong count) and "Milk delivery to Jill is still incomplete." (L1915). His replies, however, chased the brown egg (L1610, L1692, L1820). His 1 bucket stayed with him to the end (L2533).
- **Baked potato.** Bob baked the potato he had picked up from kate's failed give (L1150, L1669). He then announced it rather than handing it over (L1685, L2011) and started gathering a second cake's wheat and sugar (L2349, L2391, L2426). Sam baked his own potato (L2271). He gave it to andy only after jill said "Please give the baked potato to Andy." (L2452).

## Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | False or phantom requirement ("brown egg") | costly | both | jill, andy, alex | 14 brown-egg openings; jill's and andy's attention diverted from the real shortfall (milk) for ~80 s | L1525, L1558, L1610, L1883, L2153, L2594 |
| 2 | Dropped command never retried (andy's last milk) | costly | both | andy | third milk delayed from ~+02:55 to +04:14 | L1530-1531, L1637, L1736, L1915, L2001 |
| 3 | Failed hand-over (partial give, bystander pickups) | costly | harness | andy, kate, jill, sam | jill one milk short; 1 potato and 1 milk diverted | L1499, L1136, L1735 |
| 4 | Untested belief (crafting without checking inputs or table) | costly | agent | jill | 2 failed crafts on the critical path | L1505, L1518, L2208, L2213 |
| 5 | Interrupted action not resumed | costly | both | jill, kate | jill's table search stopped from +04:35 to +05:21 (46 s); kate's smelt never retried | L2247, L2272, L2536, L1603 |
| 6 | Asking instead of tracking | costly | agent | all | 150 openings, 109 about the egg; 44 s before the first farm action | L219, L338, L438, L464, L1443 |
| 7 | Turned-away messages re-sent | costly | both | all | 92 turn-aways, 40 discarded replies, 15 superseded replies | L271, L280, L290, L2350, L2354 |
| 8 | No single owner (baked potato) | minor | agent | kate, bob, sam, andy | 5 smelt attempts, 2 baked potatoes for 1 | L1215, L1242, L1258, L1291, L1417, L2000 |
| 9 | Hold-and-wait (finished item not delivered) | minor | agent | bob | baked potato held from +03:12 to the end | L1669, L1685, L2011, L2426, L2410 |
| 10 | Stale second-hand information | minor | agent | kate, alex, sam, bob | wrong status relayed; 4 sugar cane collected after the cake | L1322, L2260, L1967, L2541, L2608, L2621, L1704 |
| 11 | Duplicate work (no division of labour) | minor | both | all | ~20 potatoes, 9 wheat, 5 sugar for 1/3/2; 3 harvests yielded nothing | L611, L734, L1321, L1184, L1907, L2391 |
| 12 | Interrupted smelt empties the furnace | near-miss | harness | kate, bob | the furnace lost its 64 coal; bob refuelled it | L1580, L1602-1603, L1606-1607, L1616 |
| 13 | Message sent outside a conversation | minor | agent | alex | 1 status update to andy lost | L479, L482 |

**1. False or phantom requirement ("brown egg").** Jill's first cake attempt failed because she had 2 of 3 milk buckets (L1505). The harness answered "You do not have the resources to craft a cake. It requires: milk_bucket: 3, sugar: 2, brown_egg: 1, wheat: 3." (L1525). It names one recipe variant and does not say which input is short. Jill concluded "Looks like the recipe needs a brown egg, not a regular egg." (L1558). Andy passed it on ("Jill says the cake needs a brown egg. Do you have one?", L1610), and alex answered "No brown egg here." (L1967). In total, 14 conversation openings asked for a brown egg. Jill grew unsure ("I’m unsure whether my egg works", L2153) but never tested the belief. She simply tried again with the same egg once milk arrived, and it worked (L2594).

**2. Dropped command never retried (new name: a reply whose command was discarded because a newer message arrived, and which the agent never re-issued).** Andy's reply after the failed craft was right: "I’ve got one milk bucket left—sending it now." (L1530). The harness logged it as "superseded by a newer message from jill (reply not sent, !givePlayer not run)" (L1531). The newer message was jill's "I’ve got the cake ingredients now." His memory still listed the debt (L1637, L1736, L1915), but his replies moved on to the brown egg. At +04:03 he delegated instead: "I’ve got 1 milk bucket, so your 2 cover the cake." (L2001). His earlier 2-milk give had been superseded the same way (L1451) and was re-issued only because jill asked again (L1467, L1475).

**3. Failed hand-over.** Andy's give of 2 buckets ended "Gave milk_bucket to jill only partly: jill received 1, you picked 1 back up." (L1499). That left jill short and caused the L1525 failure. Kate's potato for sam was lost: "Failed to give potato to sam, it was never received: bob picked up 1." (L1136). That potato became bob's baked potato (L1166, L1669). Kate's milk for sam was lost too: "Failed to give milk_bucket to sam, it was never received: alex picked up 1." (L1735). Kate's memory then recorded the opposite: "I gave Sam the milk bucket" (L1978).

**4. Untested belief.** Jill said "I’ve got the cake ingredients now." (L1518) with 2 milk in her inventory line (L1505). Later, holding everything, she said "I have the cake ingredients, so I’ll craft it now." (L2208, +04:31) about 14 blocks from the table (her position 5 s later, L2251). The result was "Crafting cake requires a crafting table." (L2213). The table was 2 blocks from the furnace the team had been using since +02:55 (L207, L1553).

**5. Interrupted action not resumed.** Jill's `!searchForBlock("crafting_table", 64)` (L2229) ended with "Action ended: action:searchForBlock after 2.3s, interrupted" (L2247) when andy's message arrived. She answered andy with "I’m finding a crafting table now" (L2272), but that reply ran a `!startConversation`, not the search. She re-issued the search only at L2536 (+05:21), after conversations with andy and sam. Kate's smelt was likewise interrupted by sam's message (L1603), and she never retried it. Her memory then said "potato is baking at the furnace (-22, -59, -10)" (L1978).

**6. Asking instead of tracking.** Bob had announced the egg twice (L219, L338) before andy asked jill "Could you check whether anyone has an egg?" (L438). Jill spent the next 15 s asking bob, kate and sam (L464, L543, L600). The first 44 s held only questions, and the first farm action came at L478. Even late in the run, sam asked bob "Can you provide the other two milk buckets and an egg for the cake?" (L1443), a minute after bob had given both away (L874, L944).

**7. Turned-away messages re-sent.** 92 of the 150 openings were refused, e.g. "busy: in a conversation with alex, turned away a message from bob" (L271), one of three at jill within 0.3 s (L271, L280, L290). The sender usually tried someone else or the same agent again later. In 40 cases an agent threw away the reply it was generating because a newer message arrived ("received new message while generating, discarding old response", e.g. L282, L332). Andy's direct request to bob, "Is the baked potato ready? Please pass it to me when it is." (L2350), was itself turned away (L2354).

**8. No single owner of the baked potato.** Sam said "I’m making the baked potato and cake." (L1215). Kate said "I’m baking a potato now." (L1242) and "I’ve got plenty of potatoes, so I’ll bake one" (L1273). Bob said "I have the potato and coal, so I’ll handle baking it." (L1291). Andy, separately, told sam to bring both items (L1258). The five smelt attempts went like this: bob far from the furnace (L1417), kate interrupted (L1603), bob succeeded (L1669), sam far from the furnace (L2000), and sam succeeded (L2271).

**9. Hold-and-wait.** Bob's baked potato (L1669) was never given to andy. He wrote "Potato’s baked. Andy, are you able to provide any cake ingredients, especially an egg or milk bucket?" (L1685), then "I have the baked potato, wheat, and sugar. Can you provide three milk buckets and an egg for the cake?" (L2426). He was collecting for a cake of his own. Sam's potato made this harmless.

**10. Stale second-hand information.** Kate's "Jill is gathering wheat" (first at L909) was repeated 26 times in messages and memories. Jill had held 3 wheat since +01:35 (L891). At +04:39 kate still asked "How’s the wheat coming? We still need three milk buckets and an egg for the cake" (L2260). Alex wrote "so we still need one more milk bucket and 2 sugar cane for the cake" (L1967), although jill had had sugar since L1440. His memory still read "still need brown egg and 2 sugar cane" at +05:31 (L2608), and he collected 4 sugar cane after the cake existed (L2621). Six seconds after baking, bob's memory said "Baking is blocked: no furnace nearby; find one before cooking the potato." (L1704).

**11. Duplicate work.** Potatoes were harvested by kate, alex, bob, jill and sam, wheat by jill, alex and bob (L890, L1184, L2349), and sugar crafted by jill twice and bob once (L1440, L1907, L2391). Three harvests yielded "received nothing" because a nearby agent's item collection took the drops: bob (L611, kate L631), jill (L734, kate L739) and alex ("Broke 2 sugar_cane; received nothing.", L1321; kate L1300, bob L1311).

**12. Interrupted smelt empties the furnace (near-miss).** Kate's smelt opened the furnace with `{"coal":64}` (L1580). It was interrupted (L1603), the furnace closed with `{}` (L1602), and kate's coal went from 1 to 64 (L1616). Bob found it empty (L1606) and "Added 1 coal to furnace fuel." (L1607). Every agent carried coal, so nothing was lost here.

**13. Message sent outside a conversation.** Alex's update "Andy has a milk bucket, and Bob has an egg and milk bucket…" never reached andy: "you were not in a conversation with andy, so your reply only went to public chat" (L479). The harness told him so (L482).

## Harness issues seen in this run
- **Bystander pickup and partial gives.** Two gives were lost to bystander item collection (L1136, L1735), and one was half reclaimed by the giver (L1499). Harvest drops were taken the same way (L611/L631, L734/L739, L1321).
- **Failed-craft message names one recipe variant (`brown_egg`) and not the short input (milk)** (L1525).
- **Replies dropped on new messages.** 40 "discarding old response" and 15 "superseded" replies whose command was not run, among them andy's last milk give (L1531). Kate's self-prompted `!craftRecipe("sugar", 2)` (raw L2040) was also never parsed or run.
- **Incoming messages interrupt running actions:** kate's smelt (L1603) and jill's table search (L2247). The interrupted smelt left the furnace empty (L1602, L1616).
- **`!endConversation` rejected.** The goal text says agents "can even end current conversation with any agent using endConversation command", yet sam's and andy's use was rejected as "Agent hallucinated command: !endConversation" (L1724, L1931).
- **92 busy turn-aways**, plus 2 "queued message from kate until idle (both busy)" (L2123-2124).

## What decided the outcome
It succeeded because jill kept the cake role from +02:14 to the end, andy routed the egg and milk to her (L1372, L1475), and alex closed the milk gap at andy's request (L2001, L2080). The ingredients were abundant (6 milk for 3, coal everywhere), so the lost items in #3 and #11 never left the team short. Sam delivered the potato independently (L2522).

Most of the time went to the cake's last mile:
1. **One milk short, +02:50 to +04:14 (84 s).** The partial give (L1499), andy's dropped re-send (L1531) and the brown-egg detour (L1558) kept anyone from noticing the real shortfall.
2. **Crafting table, +04:16 to +05:27 (71 s).** Jill crafted away from the table (L2213), her search was interrupted (L2247), and she then spent ~40 s in conversations with andy and sam before searching again (L2536).

Before that came 44 s of questions with no farm action. The two last-mile delays (155 s) roughly equal the 161 s of slack left at the end.

## Numbers
| metric | value | how counted (raw agents.log) |
|---|---|---|
| messages sent | 234 (andy 44, jill 40, bob 36, alex 36, kate 41, sam 37) | `[main] X sending message to` = 353 minus 119 `(auto)` busy replies; matches digest header |
| `!startConversation` | 150 (109 mention "egg", 14 "brown") | `commandName: '!startConversation'` |
| busy turn-aways | 92 | `turned away a message` |
| discarded replies | 40 (+15 superseded, command not run) | `discarding old response`; `superseded by a newer message` |
| gives (failed) | 10 (2 failed, 1 partial) | `parsed command ... '!givePlayer'`; `Failed to give`; `only partly` |
| crafts (failed) | 6 (2): sugar ×3 ok, cake ×1 ok; resources ×1, table ×1 | `'!craftRecipe'`; `Successfully crafted`; `You do not have the resources`; `requires a crafting table` |
| smelts (failed) | 5 (3): 2 ok, 2 "no furnace nearby", 1 interrupted | `'!smeltItem'`; `Successfully smelted`; `There is no furnace nearby`; L1603 |
| searches | 13 (potatoes 4, sugar_cane 3, furnace 3, crafting_table 2, wheat 1) | `'!searchForBlock'` by first argument |
| collectBlocks | 12 (3 "received nothing") | `'!collectBlocks'`; `received nothing` |
| `!stay` / waiting commands | 0 | no `!stay` or `!wait` in parsed commands |
| `!inventory` / `!craftable` | 4 / 1 | parsed commands |
| multi-command replies | 0 | `full response` lines with two `!cmd(` |
| interrupted actions | 5 (2 mattered: L1603, L2247) | `Action ended: .*interrupted` |
| model calls | 355 (265 conversation, 90 memory) | digest header; `kind` in bot_*/token_usage.jsonl |
| tokens in / out / cached | 1,076,069 / 51,592 / 7,498 | digest header |
| model time | 953 s (683 conversation, 270 memory) | sum of `latency_ms` in token_usage.jsonl |
| cost | $0.1327 | digest header |

## Model-specific observations (gpt-luna, this run only)
- Replies were short and cheap: about 3,030 input and 145 output tokens per call, 62 % of the output being reasoning tokens, and almost no cache hits (0.7 %).
- Talking far outweighed doing: 150 of 202 parsed commands were `!startConversation`. A typical reply was a one-line status plus a question to a third agent.
- Agents announced roles ("I’ll bake one", "I’ll handle baking it", "I’m coordinating…") without checking whether someone else had already claimed them.
- Jill took the failed-craft message literally and turned it into a new requirement. She did not compare it with her own milk count, although her inventory line showed it (L1505).
- Agents seldom checked their own state: 4 `!inventory` and 1 `!craftable` in 355 calls. They never put more than one command in a reply.
- Memory summaries carried stale or wrong facts forward: bob's "Baking is blocked" after baking (L1704), and kate's "potato is baking" and "I gave Sam the milk bucket" (L1978).
- Two agents followed the prompt's suggestion to use `!endConversation` and were rejected (L1724, L1931).
