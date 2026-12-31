# bread_1_cake · gpt-luna · 3 agents · successful

Run `hard2.0-cooking-20261207/20261207-181906_multiagent_cooking_2_1_bread_1_cake_gpt-luna+gpt-luna+gpt-luna` · harness 09def9f50aa1 · 370 s of 500 s (success at +06:07, L1553) · cost $0.0688 · tokens in 556,270 / out 30,434 / cached 22,370 (4.0 % of input) · 194 model calls (andy 58, jill 70, bob 66) · avg latency andy 2.8 s, jill 3.04 s, bob 2.78 s. Model-wait share of the 367 s (calls x avg latency): andy ~162 s (44 %), jill ~213 s (58 %), bob ~183 s (50 %).

## 1. Summary
The team had every cake ingredient within about 2:45. The cake still took until +06:01 because one hand-over failed and a misread error message followed. Andy gave the egg to bob, but jill's item-collecting mode picked it up (L825). Bob's cake craft then failed with a message that listed `brown_egg` as the requirement (L889). Bob read this as "It needs a brown egg, not a regular egg." (L900), and all three agents believed it for about 2.5 minutes. Jill searched for chickens, bob gave his sugar away to andy, and 4 breads were crafted. Then jill stated "The recipe needs a regular egg, not a brown one." (L1421), andy sent the sugar back (L1484), and bob crafted the cake (L1530) and a fresh bread (L1551). That ended the task 133 s before the timeout.

## 2. Task and starting position
- Target: 1 cake + 1 bread (one agent must hold both; see section 6). Cake = 3 milk_bucket + 2 sugar (from 2 sugar_cane) + 1 egg + 3 wheat. Bread = 3 wheat. A crafting table is at (-18,-59,9) (L103); the wheat farm and sugar cane (10,-60,-27, L413) are elsewhere.
- Start: andy {milk_bucket:2}, jill {milk_bucket:2, egg:1}, bob {milk_bucket:2} (L57-L62). There were 6 milk buckets for a need of 3, and the only egg was jill's. Wheat (6) and sugar cane (2) had to be harvested, and sugar had to be crafted.
- The goal message also said: "In the end, all the food items should be given to one single bot whose name starts with andy or Andy." (bot_bob/histories goal message). That is why andy acted as the receiver throughout.

## 3. Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:11-00:16 | all | Each agent opens by asking the others what they have (L111, L113, L126, L136); bob turns away andy (L140) |
| 00:20 | bob | "I’ll gather the wheat and sugar cane." (L158) |
| 00:29 | andy | Asks jill: "Could you pass me your egg and milk buckets?" (L187) |
| 00:39 | jill→andy | egg delivered (L222) |
| 00:42 | jill→andy | 2 milk: "andy received 1, bob picked up 1" (L243); andy now has 3 milk (L259) |
| 00:45-01:37 | all | All three collect wheat: jill 7 (L335), andy 6 (L462), bob 23 after `!collectBlocks("wheat", 32)` (L353, L508) |
| 01:03 | jill | `!craftRecipe("bread",1)` fails: "Crafting bread requires a crafting table." (L367) |
| 01:12 | andy | Redirects jill to sugar cane (L389); she finds it (L413) |
| 01:44 | jill | Has 3 sugar cane (L534) |
| 01:49 | andy | Inventory: milk 3, egg 1, wheat 6; only sugar is missing for the cake (L562-L566) |
| 02:06-02:28 | all | Three separate crafting-table searches: andy (L616), jill (L666), bob (L689) |
| 02:38 | bob | Claims the crafter role: "Please share 2 sugar cane, and I’ll make the cake and bread" (L711) |
| 02:43 | jill→bob | 2 sugar cane delivered (L736, L740) |
| 02:48 | bob | Crafts sugar #1 (L769) |
| 03:00 | jill | Tells bob "Bob’s got the egg now" before the give has finished (L798) |
| 03:01 | andy→bob | egg FAILED: "it was never received: jill picked up 1." (L825, L838) |
| 03:07 | bob | Crafts sugar #2 (L874) |
| 03:09 | bob | Cake craft fails; the message lists `brown_egg: 1` (L889). Bob holds no egg (L879) |
| 03:14 | bob | "It needs a brown egg, not a regular egg." (L900). The brown-egg belief starts here |
| 03:24 | bob | Crafts bread #1 (L954); gives it to andy at 04:15 (L1104) |
| 03:43 / 05:28 | jill | Searches for chickens (L991, L1398) |
| 04:10 | bob | His reply proposing to test the egg is discarded (L1080) |
| 04:25 | jill→bob | egg delivered (L1142); bob now holds all cake ingredients (L1149) but does not craft |
| 04:47 | bob→andy | 2 sugar (L1221) |
| 04:52 / 05:06 | jill / bob | bread #2 (L1256) and bread #3 (L1298); both go to andy (L1482, L1385) |
| 05:38 | jill | "The recipe needs a regular egg, not a brown one." (L1421) |
| 05:56 | andy→bob | 2 sugar sent back (L1497) |
| 06:01 | bob | "Successfully crafted cake, you now have 1 cake." (L1530) |
| 06:07 | bob | bread #4 (L1551) → "Task finished: Task successful" (L1553) |

## 4. Behaviour
- **No leader, three roles that drifted.** Andy followed the "give everything to andy" instruction and took the receiver role from the start. He collected the egg and milk (L187) and by 01:49 held everything for the cake except sugar (L562-L566). He never offered to craft, though. His offer "come grab what you need, then pass me the cake and bread" was superseded and never sent (L637-L638), and later he asks "Please craft the cake and bread, then bring them to me." (L743). Bob volunteered first as gatherer (L158) and later as crafter (L711), and jill routed the sugar cane to him (L725). As a result the cake ingredients sat with two agents, and the egg had to make a second trip.
- **Communication.** The network was fully connected and evenly used: 27-30 messages per directed pair (grep of `sending message`). There were 71 `!startConversation` commands in 6 minutes and 27 busy turn-aways. Most messages after 03:14 are status questions about the brown egg or the bread, such as "Any luck finding a brown egg?" (L982, L999, L1109, L1143, L1267, L1312, L1336). They rarely contain new information.
- **Gathering.** All three agents claimed wheat (bob L158, jill L269, andy L429), so 36 wheat was collected for a need of 6. This ran in parallel with jill's sugar cane trip and cost little on the critical path.
- **Belief vs. truth.** Andy's memory says "I gave Bob the egg." (L972), but the give result had already said it failed (L825). Jill held the egg (L1021) but kept calling it "a regular egg, not a brown one" (L935, L1123). Bob had milk, sugar, egg and wheat from 04:27 (L1149). Still, at 04:39 he says "I’ve got the 2 sugar, but only a regular egg." (L1184) and gives the sugar to andy when asked (L1193, L1207). The log does not show what made jill change her mind at L1421: her only new input just before it was a chicken search result (L1410-L1413). The goal text she was given says "Get an egg".
- **Crafting.** Bob did 7 of the 9 crafts. He crafted the cake within 5 s of getting the sugar back, after andy relayed "Jill confirmed the recipe uses a regular egg" (L1435). He then crafted a fresh bread because andy had asked for both (L1503). That bread completed the success condition even though andy already held 3 breads.

## 5. Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | failed hand-over (egg taken by bystander) | costly | both | andy, jill, bob | Started the 3-minute cake delay; egg back with bob only at 04:25 | L779, L798, L825, L838, L972 |
| 2 | false or phantom requirement (brown_egg) | costly | both | bob, jill, andy | ~144 s of belief (03:14-05:38), 2 chicken searches, ~20 messages | L889, L900, L935, L1105, L1421 |
| 3 | untested belief (never retried the cake) | costly | agent | bob | 04:27-06:00 (~93 s) holding all ingredients | L1080, L1149, L1184 |
| 4 | no single owner (receiver vs. crafter split) | costly | agent | andy, bob, jill | Made the egg's second hand-over necessary; ~60 s from cane collected to cane delivered | L562-L566, L637-L638, L711, L743 |
| 5 | items passed back and forth (sugar) | minor | agent | bob, andy | 2 extra gives, ~70 s with the sugar away from the crafter | L1193, L1221, L1484, L1497 |
| 6 | stale second-hand information | minor | agent | jill, andy | Hid the failed give for ~80 s | L798, L972, L1069 |
| 7 | asking instead of tracking / turned-away messages re-sent | minor | both | all | 27 turn-aways, 25 discarded replies, repeated status questions | L982-L1074, L1143, L1267, L1312 |
| 8 | over-collection and duplicated work (wheat, table search, bread) | minor | agent | all | 36 wheat for 6; 3 table searches; 4 breads for 1 | L484, L462, L335, L616, L666, L689, L1256, L1298 |
| 9 | inventory misstatements | minor | agent | bob, andy | Confusing messages, one useless request | L353, L515, L855 |
| 10 | partial hand-over (milk taken by bystander) | near-miss | harness | jill, andy, bob | None; spare milk existed | L243, L259 |
| 11 | hallucinated !endConversation | minor | unclear | jill, bob, andy | 3 wasted turns | L693, L1249, L1291 |

**1. Failed hand-over (egg).** Andy ran `!givePlayer("bob", "egg", 1)` (L779). Jill was standing nearby and her item_collecting mode took the egg: "Failed to give egg to bob, it was never received: jill picked up 1." (L825); jill "Picked up 1 items (1 egg)." (L838). Before the result came in, jill had already told bob "Bob’s got the egg now—please craft the cake and bread, then give both to Andy." (L798). Andy's memory recorded "I gave Bob the egg." (L972). The failure only shows up in andy's memory at 04:07 ("egg delivery to Bob failed", L1069). Jill noticed she had it at 04:19 ("I’ve got an egg after all. Bob, I’ll pass it over for the cake.", L1116).

**2. Phantom requirement: brown_egg.** Bob tried the cake without an egg (L879 inventory has none). The harness answered "You do not have the resources to craft a cake. It requires: milk_bucket: 3, sugar: 2, brown_egg: 1, wheat: 3." (L889). This names one recipe variant. Bob concluded "It needs a brown egg, not a regular egg." (L900). Jill accepted it ("I only have a regular egg, not a brown one.", L935) and searched for chickens (L991, L1398). Both bob's and andy's memories stored "a regular egg won’t work" (L1105, L1531). Bob's memory still says "1 brown egg (not regular)" after he crafted the cake (L1535).

**3. Untested belief.** Bob did think of a test once: "Jill, could you pass me the regular egg so I can see if the cake recipe accepts it?" (L1080). That reply was discarded when a newer message arrived. From 04:27 bob held milk 3, sugar 2, egg 1 and wheat 20 (L1149), but he never retried `!craftRecipe("cake", 1)`. He reported "I’ve got the 2 sugar, but only a regular egg." (L1184). One retry would have ended the task about 90 s earlier.

**4. No single owner.** By 01:49 andy had everything for the cake except sugar (L562-L566), and jill had the cane at 01:44 (L534). Andy treated himself as the final receiver rather than the crafter ("Please craft the cake and bread, then bring them to me.", L743). Bob then claimed the crafter role ("I’ve got 3 milk buckets and plenty of wheat. Please share 2 sugar cane, and I’ll make the cake and bread; we still need an egg from Andy.", L711). This split meant the egg had to move from andy to bob, and that move is the one that failed (mode 1).

**5. Items passed back and forth.** While waiting for a brown egg, andy asked bob "Could you give me the 2 sugar? I’ll check back with Jill about the egg." (L1193), and bob gave it (L1221). After the egg correction, andy had to send it back: "Yep, I’ve got the 2 sugar. Take it and finish the cake, then pass me the cake and bread." (L1484, received L1509).

**6. Stale second-hand information.** Jill's "Bob’s got the egg now" (L798) and andy's "I gave Bob the egg." (L972) described what had been requested, not what happened. Bob's memory then says "Andy’s egg arrived" (L1012) although his inventory never showed an egg before L1149.

**7. Asking instead of tracking / re-sent turn-aways.** After 03:14 most turns are status questions, such as andy asking for the bread three times ("Can you give me the bread you crafted?", L1027; L1052; L1074) and the repeated "any luck with the brown egg" round (L982, L999, L1109, L1143, L1267, L1312, L1336). Many were turned away (27 in total) and re-sent.

**8. Over-collection and duplicated work.** Bob's `!collectBlocks("wheat", 32)` gave "Broke 23 wheat; received 21 wheat, 62 wheat_seeds." (L484). Andy collected another 6 (L462) and jill 7 (L335). All three searched for the same crafting table (L616, L666, L689). Four breads were crafted (L954, L1256, L1298, L1551). One duplicate give hit "You do not have any bread to discard." (L1364).

**9. Inventory misstatements.** Bob said "Great, I have the milk buckets and egg covered." (L353) while holding no egg. Andy's memory said "Jill has given Andy 2 milk buckets, so one more is needed." (L515) while he held 3 (L422). Bob asked "I only have one sugar cane so far. Could you pass me another?" (L855) although he held 1 cane plus 1 sugar, which was enough (L814-L815, L874).

**10. Partial hand-over (milk), near-miss.** Jill's 2 milk to andy ended as "Gave milk_bucket to andy only partly: andy received 1, bob picked up 1." (L243). It did no harm only because there were 6 milk buckets for a need of 3.

**11. Hallucinated !endConversation.** Jill, bob and andy each sent a reply whose only command was `!endConversation(...)`. The harness logged "Agent hallucinated command: !endConversation" (L693, L1249, L1291), although the goal message tells agents they can use that command.

## 6. Harness issues seen in this run
- Bystander item collection broke one give and part of another (L243, L825/L838).
- The failed-craft message lists the `brown_egg` variant (L889). This caused mode 2.
- 25 replies were discarded because a newer message arrived (andy 4, jill 11, bob 10). One of them was bob's egg-test proposal (L1080). In 9 "superseded" cases the reply and its command were not run, for example jill's `!givePlayer` (L878) and andy's offer to share ingredients (L638).
- Three replies went only to public chat because the agent was not in a conversation, although their commands ran (L944, L1286, L1343).
- An interrupted give returned `undefined` (L1359) even though the bread arrived (L1385). The duplicate give then reported "You do not have any bread to discard." (L1364).
- `!endConversation` was rejected as hallucinated three times while the goal text advertises it (cause not checked).
- Success check vs. instruction: the goal says to give everything to andy. But the task did not end at 06:01, when bob held the cake and andy held bread (L1491, L1533). It ended at 06:07, when bob held both (L1551-L1553). That fits a check that one agent holds all targets (`checkItemForSingleAgent` in src/agent/tasks/tasks.js). Andy's 3 breads did not count.

## 7. What decided the outcome
The run succeeded because the egg belief was finally corrected (L1421 → L1435), the sugar went back to the holder of the egg (L1497), and bob crafted the cake (L1530) and a bread in the same inventory (L1551). The largest time cost came from this chain:
1. Crafter and receiver were split (L711, L743).
2. That forced an egg hand-over, and a bystander pickup broke it (L825).
3. Bob's cake craft failed and the message named `brown_egg` (L889).
4. Bob and the others believed a brown egg was required (L900) and never tested it (L1080, L1184).

From the first cake attempt (03:09) to the cake (06:01) took ~172 s. Without the failed give, bob would have held cake (03:09) and bread (03:24) and finished at about 03:25. The second largest cost was ~60 s between cane collected (01:44) and cane delivered (02:43), spent on three table searches and choosing a crafter.

## 8. Numbers
| metric | value | how counted (grep on agents.log) |
|---|---|---|
| messages sent | 147 agent messages (andy 50, jill 52, bob 45) + 27 auto busy replies | `sending message` = 174, minus `I'm talking to someone else`; the digest header counts 43/43/39 |
| !startConversation commands | 71 (andy 28, jill 22, bob 21) | `full response` lines with `!startConversation(` |
| busy turn-aways | 27 (turned away by andy 9, jill 7, bob 11); 9 queued | `turned away a message`, `queued message from` |
| discarded replies | 25 (andy 4, jill 11, bob 10) | `discarding old response` |
| undelivered replies | 13 (9 superseded, 3 public chat, 1 conversation already ended) | `undelivered message` |
| gives (failed) | 11 executed: 7 ok, 1 interrupted but delivered, 1 partial (L243), 1 failed (L825), 1 no-op (L1364) | `Agent executed: !givePlayer` + result lines |
| crafts (failed) | 9 executed, 7 ok (sugar 2, bread 4, cake 1), 2 failed (L367 no table, L889 no egg) | `Agent executed: !craftRecipe`, `Successfully crafted` |
| searches | 4 searchForBlock (1 sugar cane, 3 crafting table), 2 searchForEntity chicken; 6 collectBlocks | `Agent executed: !searchFor...`, `!collectBlocks` |
| !stay / waiting commands | 0 | `!stay`, `!wait` |
| inventory checks | 6 !inventory, 1 !craftable | `Agent executed: !inventory` / `!craftable` |
| hallucinated commands | 3 | `hallucinated command` |
| model calls / tokens / cost | 194 / in 556,270, out 30,434, cached 22,370 / $0.0688 | digest header |

## 9. Model-specific observations (gpt-luna, this run only)
- Very chatty but short. There were 147 messages and 71 conversation starts in 6 minutes, at ~157 output tokens per call. Most later messages were repeated status questions, not new information.
- The agents took a harness error string as ground truth ("brown_egg") and turned it into a firm rule ("a regular egg won’t work", L1105). Memory summaries kept the rule even after the cake had been crafted (L1535).
- Claims about holdings were often made without checking inventory (L353, L515, L855), and claims about gives were often made without checking the result (L798, L972).
- The "give to andy" instruction was followed literally. Andy held most of the cake ingredients but asked others to craft (L743).
- The agents asked for large amounts when gathering (`!collectBlocks("wheat", 32)` for a 6-wheat need, L353).
- An agent wrote `!endConversation` as the only command of a reply three times (L693, L1249, L1291).
- Bob proposed testing a belief once (L1080). After that reply was discarded, no one tried the test again in the next 90 s.
