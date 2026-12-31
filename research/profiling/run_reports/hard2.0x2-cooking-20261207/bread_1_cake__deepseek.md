# bread_1_cake · deepseek · 6 agents · successful

## 1. Header
Run `hard2.0x2-cooking-20261207/20261207-185110_multiagent_cooking_6_agents_bread_1_cake_deepseek-flash+…(x6)` | harness 09def9f50aa1 | 466 s of 500 s (34 s margin) | cost $0.3229 | tokens in 1,812,484 / out 30,533 / cached 216,832 (12 % of input) | 613 model calls, 0 errors | average latency 1.28 s per call (call-weighted; andy 1.18, jill 1.09, bob 1.17, alex 1.67, kate 1.39, sam 1.22). About 784 s of model time over 6 × 466 agent-seconds, so model wait was about 28 % of agent time.

## 2. Summary
The team gathered every raw ingredient by +01:10: 16 wheat, 15 sugar cane, 6 milk buckets, and jill's egg. Bread and cake still took until +07:42 because nobody owned the pool. Andy took jill's egg in a trade (L1577, L1668) and then sent all his milk and wheat to jill, who became the crafter. By +04:05 jill held everything except the egg (L2877). Andy's egg give failed because he picked the egg back up (L2554), and the harness dropped his retry (L2609). Jill then claimed she had the egg and blamed her failed crafts on missing milk (L2975, L3115). Andy believed her over his own correct memory (L2968 vs L3356), and four or five agents spent about 3 minutes chasing a "3rd milk bucket" that did not exist. Jill finally got an egg by killing a chicken at +06:49 (L4606). She could not find a crafting table in range (L4698), got its location from alex (L4876), and crafted the cake 34 s before the timeout (L5179). Andy still had the original egg at the end (L5076).

## 3. Task and starting position
- **Target:** 1 cake + 1 bread. Cake = 3 milk_bucket + 2 sugar (from 2 sugar_cane) + 1 egg + 3 wheat. Bread = 3 wheat. From the farm that means 6 wheat and 2 sugar cane. A crafting table stands at 23,-59,7 (L196). Success was checked on jill's inventory as soon as the cake existed (L5179, L5186), so no final hand-over was needed.
- **Start (L189-L194):** andy, bob, alex, kate and sam had 1 milk_bucket each. Jill had 1 milk_bucket + 1 egg. Nobody had wheat or sugar cane. Nothing was missing from the world: milk (6) and the egg were in hand, and the wheat and cane were next to spawn.
- **Invented requirement:** alex and sam assumed the products had to go to andy: "Also, final cake and bread should go to you." (L205) and "that's who we gotta give the final items to" (L230). Every agent afterwards said "for Andy", and andy acted as the collector.
- **Andy's first plan undercounted:** "We need 3 wheat, 2 sugar cane, 1 more milk bucket, and an egg already covered." (L234), with no wheat for the bread.

## 4. Timeline
| +mm:ss | agent | event (L) |
|---|---|---|
| 00:11 | all | Five agents open conversations with andy at once. Bob is turned away and andy's own opening reply is discarded (L216, L219) |
| 00:14-01:10 | alex, kate, sam, bob, jill | Parallel harvest. Wheat: alex 7 (L440), kate 3 (L563), sam 3 (L867), bob 3 (L1226). Cane: kate 4 (L651), jill 5 (L699), alex 4 (L841) |
| 01:01-01:33 | andy | Writes kate's gives into his own reply. Two self-gives fail (L756, L1040), then he gives his own milk to kate (L1109) |
| 01:15 | jill | Crafts 2 sugar at 23,-59,7 (L929) |
| 01:20-01:51 | kate, bob → andy | 3 wheat (L978), 2 cane (L1012), kate returns andy's milk (L1242), bob's milk (L1308). Andy has 2 milk, 3 wheat, 2 cane (L1328) |
| 02:01 | bob → jill | 2 wheat. The give fails, "you picked 2 back up" (L1433), after jill had already said "Thanks Bob! Got the wheat." (L1405) |
| 02:19-02:37 | andy ↔ jill | Andy: "How about you pass me the egg?" (L1577). Jill gives the egg (L1668). Andy gives 1 milk (L1740), and 1 wheat a round later (L1798) |
| 02:40 | jill | "Now I've got everything - 3 wheat, 2 sugar, 1 egg, and 3 milk." (L1836). Her inventory: 1 wheat, 2 sugar, 2 milk, no egg (L1820) |
| 02:49-03:20 | alex, bob | Alex drinks his milk to free a bucket for bob (L1935). Bob milks a cow (L2175) and gives the milk to andy (L2292) |
| 02:56 | andy | "Sounds good Jill, go ahead! … I'll wait here with the egg." (L1997) |
| 03:12-03:20 | andy → jill | 2 wheat (L2182), 1 milk (L2263). Jill: 3 milk, 3 sugar, 3 wheat (L2270) |
| 03:24 | jill | **Bread crafted** (L2338), using all her wheat. Kate makes surplus bread #2 at 03:29 (L2379), alex #3 at 03:54 (L2688) |
| 03:30 | jill | Cake fail #1 (L2405). Andy had just said "Yep, I gave you the egg earlier too!" (L2383) |
| 03:35-03:39 | jill, andy | "I don't have the egg! … Could you pass it again?" (L2469). Andy's inventory shows egg 1 (L2492): "I actually still have the egg!" (L2518) |
| 03:42 | andy | Egg give fails: "you picked 1 back up." (L2554) |
| 03:45 | jill | "Got the egg! Now let me craft that cake." Cake fail #2 (L2595, L2602) |
| 03:47 | andy | Retry dropped: "superseded by a newer message from jill (reply not sent, !givePlayer not run)" (L2609). Jill moves on to wheat (L2610) |
| 03:53-04:13 | bob, alex, andy | Wheat chase. Andy forwards bob's wheat before it arrives and the give fails (L2713). Alex gives jill 3 (L2857), andy gives 3 (L2959) |
| 04:05 | jill | 3 milk, 3 sugar, 3 wheat, bread. **Only the egg missing** (L2877) |
| 04:12-04:15 | jill | Cake fail #3 (L2952): "Hmm, looks like I lost the milk buckets somewhere." (L2975), while holding 3 milk (L2974). The phantom milk chase starts |
| 04:14-04:52 | andy | Memory: "I have 1 egg in inventory … Still need to successfully give egg to Jill." (L2968). Speech: "I gave her my egg earlier too." (L3012). Then: "She said she has 1 egg. So the egg is covered." (L3356) |
| 04:52-04:55 | jill | Cake fail #4 (L3374). "Hmm, I've got 3 milk, 3 sugar, 6 wheat, but no egg." (L3404) |
| 04:58-06:12 | jill | Asks alex, sam, kate, bob, andy and alex again for an egg. The ask to andy (L3906) is turned away (L3910). She hunts chickens (L3811, L4290, L4330) |
| 05:16-06:22 | bob, sam, alex, andy | Third-milk quest: chest (L3750), iron at 64/32/128 blocks (L3877, L4033, L4088), digDown (L3996), sam's iron (L4315), alex's cow (L4420), andy's chest (L4858) |
| 05:36-05:55 | andy, sam | Set up a second cake pool at 28,-59,9 (L3792, L4048) |
| 06:43 | andy → jill | "Hey Jill, do you have the egg for the cake?" Turned away (L4562, L4566) |
| 06:49 | jill | "Picked up 2 items (1 chicken, 1 egg)." (L4606) |
| 06:56 | bob | "Got the egg! What do you need from me" (L4689). Bob holds dirt and seeds (L4325) |
| 06:57 | jill | "Could not find any crafting_table in 64 blocks." (L4698), from (-30.5,-38.5) (L4661), about 70 blocks from the table |
| 07:13-07:34 | alex, jill | "Andy is at a crafting table at 28,-59,9." (L4876). Jill arrives at 07:34 (L5055) |
| 07:36-07:39 | jill, andy | Jill asks permission (L5079). Andy: "Yes, please craft both and give them to me!" (L5132) |
| 07:42 | jill | **Cake crafted** (L5179). "Task ended with score : 1" (L5186) |

## 5. Behaviour
- **Leadership.** Nobody led. Alex and sam cast andy as the recipient (L205, L230), so kate and bob fed andy (L978, L1012, L1308). Meanwhile jill built her own pool (sugar at L929, wheat and milk requests at L967, L1407). Andy's trade broke both pools apart. He offered "1 milk bucket and 1 wheat" for the egg, "That way we both get what we need." (L1577). Then andy said he would craft (L1850), conceded crafting to jill (L1997), and sent her his milk and wheat but kept the egg. Jill became the crafter because ingredients piled up with her, not because anyone agreed to it. Later partial pools formed around kate (bread, 2 sugar, 1 milk; L3157, L4363: "Jill and I are waiting at the crafting table."), alex (2 sugar, bread; L4124) and andy with sam (L3792).
- **Communication.** There were 192 `!startConversation` calls covering all 30 ordered pairs. The most frequent were alex→jill 12, kate→bob 10, sam→alex 9 and bob→kate 9. Of these, 117 (61 %) were turned away as busy. Jill was the agent most often turned to and so most often busy: 27 turn-aways. The content was mostly round-robin polling ("do you have milk or an egg?") from +00:11 to +07:00. No agent kept a ledger. Holdings were learned second-hand, and claims were relayed: "Jill already has one egg she said." (L3530).
- **Item movement.** 23 gives: 16 arrived, 2 were picked back up by the giver (L1433, L2554), 2 were self-gives (L756, L1040), and 3 tried to give items the giver no longer had (L1889, L2713, L2803). Items moved in loops: andy's milk went to kate and back (L1109, L1242), and the egg went from jill to andy and stayed there (L1668, L5076).
- **Crafting.** 16 craft attempts, 9 successes: jill 4 (sugar ×2, bread, cake), kate 2, alex 2, andy 1. Of the 7 failures, 5 lacked resources (jill's bread and 4 cakes) and 2 lacked a table (sam L1932, kate L2197).
- **Why they did it.** The log shows agents reporting what they expected rather than what their inventories said. Jill announced "1 egg" right after giving it away (L1836) and later believed andy had given the egg to her: "And we had an egg from Andy earlier." (L2075). That is why her request to andy at L2077 asked for wheat and milk but not the egg. Andy's memory knew he still had the egg (L2968, L3035, L3222), but his replies followed jill's words (L3356). The milk chase came from jill's misdiagnosis, which alex relayed: "Jill needs the 3 milk buckets back to craft the cake." (L2995). Andy then built a plan around it (L3130, L3583). The idle agents fell back on folklore. Jill reasoned "wait, chickens drop eggs regularly in Minecraft." (L3809), and there were 10 chicken attacks in all.

## 6. Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | Failed hand-over never repaired (egg) | costly (near-fatal) | both | andy, jill | about 2:45 on the critical path (kit complete +04:05, egg +06:49) | L2554, L2609, L2610, L2968, L5076 |
| 2 | Stale second-hand information overrides own state | costly | agent | andy, sam, kate, alex | the only egg stayed with andy until the end | L3115, L3356, L3459, L3530, L4216 |
| 3 | False or phantom requirement ("3rd milk bucket") | costly | agent | jill, alex, andy, bob, sam | 4-5 agents from +04:15 to +07:11, plus bob's chest/iron/dig quest | L2945, L2975, L2995, L3130, L3583, L4088, L4216 |
| 4 | Untested belief (claiming before checking) | costly | agent | jill, bob | 4 failed cake crafts; jill claimed an egg she had given away | L1405, L1836, L2075, L2595, L2776, L3115, L4689 |
| 5 | No single owner / pool never converges | costly | agent | andy, jill, kate, alex, sam | egg split from the kit at +02:26; 4 partial pools | L1577, L1850, L1997, L3614, L3792, L4363 |
| 6 | Turned-away request not re-sent | costly | both | andy, jill | the two direct egg requests each bounced once and were never repeated | L3906, L3910, L4562, L4566 |
| 7 | Asking instead of tracking | costly | agent | all | 192 conversation starts, 117 turned away, the same questions for 7 min | L3036, L3263, L4611, L4626 |
| 8 | Futile search | minor | agent | bob, sam, alex, andy, jill | 8 "Could not find"; 10 chicken attacks gave 1 egg; alex drank a milk | L1935, L3750, L3877, L4088, L4315, L4858 |
| 9 | Items passed back and forth | minor | agent | andy, kate, bob | 3 extra gives, about 20 s | L1109, L1242, L2713, L2803 |
| 10 | Role confusion: writing a teammate's commands | minor | agent | andy | 2 self-gives; milk given away | L749, L756, L1040, L1102 |
| 11 | Misreported own inventory | minor | agent | kate, sam, bob, alex | wrong plans, one empty give | L726, L1177, L1589, L1799, L1889 |
| 12 | Multi-command reply | minor | both | andy, sam, bob | 7 replies, extra commands silently dropped | L749, L1693, L2025, L3530, L4160, L4229 |
| 13 | Duplicate production | minor | agent | jill, kate, alex, andy | 3 breads, 8 sugar for 1 + 2 needed; jill's bread used the cake wheat | L2338, L2379, L2688, L2610 |
| 14 | Phantom item adopted from a relayed message | near-miss | both | bob, kate | bob and kate waited at a table for an egg that did not exist | L4685, L4687, L4689, L4748 |
| 15 | Table out of range plus permission round at the end | near-miss | agent | jill | about 45 s against a 34 s margin | L4698, L4876, L5055, L5079, L5132 |

**1. Failed hand-over never repaired.** Andy's give ended "Failed to give egg to jill, it was never received: you picked 1 back up." (L2554). He noticed and retried: "Hmm, it didn't go through properly. Let me try again." The retry was dropped as "superseded by a newer message from jill (reply not sent, !givePlayer not run)" (L2609). The newer message changed the subject: "Ugh, now I'm missing wheat. I used the 3 wheat to make bread earlier." (L2610). Andy never sent the egg again, although his memory kept saying "Still have 1 egg to give." (L3222). Andy reached jill at +04:13 (L2957) while carrying the egg, but he gave her only wheat.

**2. Stale second-hand information overrides own state.** Asked whether she was ready, jill told andy "I have 6 wheat, 3 sugar, 2 sugar cane, 1 egg, and 1 bread already. Just missing the 3 milk buckets." (L3115). Her inventory had no egg and 3 milk (L2974). Andy's memory at L2968 was right, yet he concluded "Hold on, I already gave Jill my egg earlier! She said she has 1 egg. So the egg is covered." (L3356). His memory was then rewritten to "I gave her wheat & egg earlier." (L3459). Sam ("Jill already has one egg she said.", L3530) and andy ("Jill has the egg. So we just need that 3rd milk bucket.", L4216) passed the claim on.

**3. Phantom "3rd milk bucket".** Jill brought up milk even before fail #3: "I already gave the milk buckets to Andy earlier, remember?" (L2945). After the fail she wrote "Hmm, looks like I lost the milk buckets somewhere. Andy, can you pass back the 3 milk buckets?" (L2975) while holding milk_bucket 3 (L2974). Alex relayed this (L2995). Andy asked alex "Jill needs 3 milk buckets for the cake. I have 1, you got the other 2?" (L3130) and sent bob to a cow (L3583). Bob found no chest and no iron: "Could not find any iron_ore in 128 blocks." (L4088). Jill realised "I already have 3 in my inventory!" at +04:49, but that reply went only to public chat (L3326).

**4. Untested belief.** Jill acknowledged items before they arrived or after she had given them away: "Thanks Bob! Got the wheat." came before the failed give (L1405, L1433), and "Now I've got everything - 3 wheat, 2 sugar, 1 egg, and 3 milk." came right after she gave the egg to andy (L1836 vs L1820). She also said "Got the egg! Now let me craft that cake." after andy's give had failed (L2595, L2602) and told alex "Yeah, I've got the egg!" (L2776). Her memory flipped the direction of the trade: "And we had an egg from Andy earlier." (L2075). Bob claimed "Got the egg!" with only dirt and seeds (L4689).

**5. No single owner.** The trade at L1577 moved the egg away from the agent who was assembling the cake. Andy first said "Now I've got the egg—let me go craft that cake and bread." (L1850), then "I'll wait here with the egg." (L1997) while feeding jill everything else. Kate proposed parallel cakes: "you and Jill can make your cake, I'll make mine with what I've got." (L3614). Andy set up a meeting point of his own: "Let's all meet at the nearest crafting table once Bob's done." (L3792).

**6. Turned-away request not re-sent.** Only one exchange in each direction would have ended the deadlock, and both bounced. Jill asked "Hey Andy, do you have an egg I can borrow? Need it to bake you a cake!" (L3906), and andy, busy with sam, turned her away (L3910). Andy asked "Hey Jill, do you have the egg for the cake?" (L4562), and jill, busy with bob, turned him away (L4566). Neither tried again. Jill instead asked alex, sam, kate and bob, none of whom had an egg (L3421, L3522, L3573, L3624, L4039).

**7. Asking instead of tracking.** Nobody read an inventory to settle a question. Questions went around instead, e.g. kate at +04:21 "Bob, do you have an egg or an extra milk bucket?" (L3036) and andy at +06:49 "Bob, any luck with the iron or bucket?" (L4626). 117 of 192 conversation starts were turned away.

**8. Futile search.** Bob wanted to milk a cow while 6 buckets existed. Alex drank his milk to free a bucket for him (L1910: "I do! I only have a milk bucket right now, not an empty one"; "Consumed milk_bucket." L1935), so the milk count stayed at 6. Later searches came from mode 3: chests (L3750, L4858), iron (L3877, L4033, L4088, L4315) and "Guess I'll dig down for iron. Just need enough for one bucket." (L3887). Of the 10 chicken attacks only one produced an egg (L4606).

**9. Items passed back and forth.** Andy gave his milk to kate (L1109), and kate gave it back 10 s later (L1242). Andy forwarded bob's 3 wheat before they arrived, "You do not have any wheat to discard." (L2713). Bob then retried a give of wheat he no longer had (L2803).

**10. Role confusion.** Andy answered kate's offer with kate's own commands: `!givePlayer("andy", "wheat", 3) !givePlayer("andy", "sugar_cane", 2) …` (L749). The result was "You cannot give items to yourself." (L756), and again at L1040. He apologised ("Haha right, sorry!", L789), then wrote "Kate, could you give me the milk bucket? !givePlayer("kate", "milk_bucket", 1)" (L1102), which gave his own milk away.

**11. Misreported own inventory.** Kate: "I've got 1 milk bucket, 4 wheat, and 4 sugar cane" (L726); she had 3 wheat (L651). Sam: "I have 1 milk bucket and 6 wheat total." (L1177); he had 3 (L867). Bob: "I have 1 wheat left" (L1589); he had 3 (L1302). Alex: "Go for it, Bob! I have an empty bucket actually" (L1799), and the give then failed with "You do not have any bucket to discard." (L1889).

**12. Multi-command reply.** 7 replies held two or more commands. Only the first ran, and this harness version does not say so. Andy's "One milk bucket and one wheat." (L1693) delivered only the milk. Jill answered "Got the milk! Still waiting on that wheat though." (L1769), which cost a round trip. Sam's milk give to kate (L2025) never ran.

**13. Duplicate production.** Three agents made bread (L2338, L2379, L2688) and five crafted sugar (8 in total). Jill's bread used her only wheat, which triggered the wheat chase after fail #2 (L2610). Wheat was plentiful, so the cost was time, not material.

**14. Phantom item adopted from a relayed message.** Bob's conversation-end notice from jill contained jill's next message to kate: "Scored an egg. I've got everything now." (L4685, L4687). Bob replied "Got the egg! What do you need from me" (L4689), told kate "Hey Kate, I've got the egg." (L4748) and walked to kate's table (L4817). This happened after jill already had a real egg, so it did not change the outcome. Before L4606 it could have stalled the egg search.

**15. Table out of range at the end.** Jill had crafted at 23,-59,7 three times (L929, L1976, L2338) but searched from about 70 blocks away: "Could not find any crafting_table in 64 blocks." (L4698). Her ask to bob was discarded (L4731) and her ask to andy was turned away (L4774). Alex answered at +07:13 (L4876). Once at the table she spent another round asking andy's permission, "Want me to craft it all now and give it to you?" (L5079), and waited for "Yes, please craft both and give them to me!" (L5132). The cake landed with 34 s to spare.

## 7. Harness issues seen in this run
- **Give recovered by the giver's own item collection:** 2 of 23 gives (bob's wheat L1433, andy's egg L2554). The second one started failure mode 1.
- **Replies dropped when a newer message arrives:** 34 "discarding old response" events during generation (e.g. andy's opening L219, jill's table question L4731). 9 more finished replies were "superseded", and in all 9 a command did not run (L1005, L1076, L1370, L2186, L2358, L2609, L4532, L4648, L4652). L2609 dropped andy's egg retry. L1076 dropped kate's milk give to andy, which preceded andy's misdirected give at L1102.
- **Busy turn-aways:** 117 of 192 conversation starts, including both direct egg requests (L3910, L4566).
- **Undelivered replies:** 16 replies went to public chat because no conversation was open, including jill's correction "I already have 3 in my inventory!" (L3326) and alex's bucket offer (L1802).
- **Extra commands dropped silently:** 7 multi-command replies (see mode 12).
- **Failed-craft message lists the whole recipe, not the missing item:** "It requires: milk_bucket: 3, sugar: 2, brown_egg: 1, wheat: 3." (L2405, L2602, L2952, L3374). After fail #3 jill guessed milk (L2975) when only the egg was missing. The message names `brown_egg`, but jill held no egg of any kind at any of the failures. It is ambiguous whether the wording contributed.
- **Conversation-end notices concatenate the partner's later output, including messages to third agents** (L1192, L1375, L4685-L4687). Bob's false "Got the egg!" (L4689) followed one of these.
- **Parser:** "Command !startConversation was given 0 args" 5 times when a space preceded `)` or `)` was missing (L2156, L3086, L4242, L4559, L4996). Model retries: "LLM hallucinated message as another bot" 3 times (L1013, L1033, L2797). Rejected commands: `!plantSeeds` (L3519) and `!endConversation` (L3535, L4165).
- **Actions aborted by incoming conversation:** bob's goToPlayer (PathStopped, L1049) and his digDown ("Digging aborted", L3932).

## 8. What decided the outcome
The run succeeded because gathering was fast and redundant: all raw materials were in hand by +01:10. Andy also routed his milk and wheat to jill, so jill had the full non-egg kit at +04:05 (L2877). A chicken kill gave her an egg at +06:49 (L4606), and alex supplied the table location at +07:13 (L4876).

The largest cost was the egg chain, about 2 min 45 s on the critical path:
1. Andy traded for the only egg (L1577).
2. His give failed because he picked the egg back up (L2554).
3. The harness dropped his retry (L2609).
4. Jill claimed to hold the egg (L3115).
5. Andy believed her over his own memory (L3356).
6. Jill blamed the failure on milk (L2975), and the team chased a third milk bucket.
7. The direct egg requests in both directions were turned away and never repeated (L3910, L4566).

Without this chain, the cake was possible at jill's third attempt (+04:12), about 3.5 minutes earlier. The second cost was pool churn before the bread (+01:10 to +03:24): andy's self-gives, the milk loop and the trade. The third was the end-game table search and permission round, about 45 s against a 34 s margin. The run nearly timed out.

## 9. Numbers
| metric | value | how counted (raw agents.log) |
|---|---|---|
| messages sent | 382 (andy 67, jill 67, bob 75, alex 58, kate 59, sam 56) + 176 automatic | `[main] X sending message to` without / with `(auto)` |
| conversation starts | 192 (30 of 30 ordered pairs) | `parsed command: { commandName: '!startConversation'` |
| busy turn-aways | 117 (jill received 27) | `turned away a message` |
| discarded / superseded replies | 34 / 9 (all 9 with a command not run) | `discarding old response` / `superseded by a newer message` |
| undelivered to public chat | 16 | `undelivered message to` (25) minus superseded (9) |
| empty replies | 78 (34 right after a discard, 44 other) | `full response to X: """"` |
| gives (failed) | 23 (7): 2 picked back up, 2 self-give, 3 nothing to give | parsed `!givePlayer`; `received X.` = 16; `Failed to give`, `cannot give items to yourself`, `to discard` |
| crafts (failed) | 16 (7): 5 missing resources, 2 no table | parsed `!craftRecipe`; `Successfully crafted` = 9 |
| searches | 37: 23 searchForBlock (6 table, 5 cane, 4 wheat, 4 iron, 2 chest, 2 other), 14 searchForEntity (11 chicken, 3 cow); 8 "Could not find" | parsed commands |
| chicken attacks → eggs | 10 → 1 | parsed `!attack`; `Picked up.*egg` |
| !stay / waiting | 2 `!stay` (L4918, L5111) | parsed commands |
| multi-command replies | 7 | script over full responses, ≥2 known `!commands` |
| model calls / tokens / cost | 613 / in 1.81 M, out 30.5 k, cached 217 k / $0.3229 | digest header |

## 10. Model-specific observations (deepseek, this run only)
- Replies were short and cheap: about 50 output tokens per call, 1.1-1.7 s latency, about $0.0005 per call. 44 replies (7 % of calls) were empty without any discard.
- The agents chattered all-to-all, mostly short "Let me check with X" polls. No agent built a ledger or proposed a single owner. The same "who has milk/egg" questions recurred from the first to the last minute.
- They often stated outcomes before checking: "Got the wheat", "Got the egg!", "Now I've got everything". They also misreported their own counts (kate, sam, bob, alex).
- Stored memory and speech diverged. Andy's memory was correct while his replies were wrong (L2968 vs L3012, L3356). In the end another agent's claim overwrote his memory (L3459).
- Andy wrote commands meant for a teammate into his own reply (L749, L1034). The model seemed unsure whose turn it was to act.
- Under uncertainty the agents improvised side quests from Minecraft knowledge instead of re-checking state: chickens for eggs (L3809), iron and digging for a bucket (L3887), a mooshroom milked with a bowl (L4609).
