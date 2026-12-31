# gray_wool · haiku · 6 agents · successful

Run folder: `hard2.0x2-crafting-20261207/20261207-195142_multiagent_crafting_requires_ctable_gray_wool_1_with_plan__depth_2_num_agents_6_claude-haiku-5-5+...` | harness 09def9f50aa1 | duration 148 s (limit 500 s) | cost $0.076 | tokens in 666,554 / out 18,706 / cached 0 | model calls 174 | avg latency ~1.20 s (call-weighted mean of the per-agent averages: kate 0.98 s to bob 1.60 s). Model time is about 209 agent-seconds of the 6 x 148 = 888 agent-seconds (~24 %); the rest went on actions (walking, searching, fighting), stays and idle time.

## Summary
All three leaf items were in the team at t=0: andy had the ink_sac, jill the bone_meal, bob the black_wool. Jill had the correct crafting plan at +00:12 and offered to make the gray dye at +00:19. Bob had guessed that gray wool is "black wool and white wool" (L195). He turned down jill's offer with "Gray dye alone won't do it, we need a white wool from a sheep" (L350). From about +00:25 to +01:33 andy, jill, bob, sam and alex hunted sheep for white wool that the recipe never uses, and from +01:20 to +02:23 four agents searched for squid for an ink sac that was already with kate. Kate started with nothing. She read the crafting plan at +00:45 and asked for exactly the three items. Andy gave her the ink sac (+01:10), and after andy passed on what kate needed (L1052), jill sent her the bone meal (+01:54) and the black wool. That black wool came from a sheep jill had killed. Jill's first black-wool give was cut off by her own next command (L1258), which cost about 13 s on the critical path. Kate made all four crafts and finished at +02:25.

## Task and starting position
- Target: 1 gray_wool. The task is labelled "requires crafting table" and reports no missing items.
- Ingredient tree from the plan (L250-253, the same at L620-623 and L1304-1307): ink_sac -> black_dye; bone_meal -> white_dye; black_dye + white_dye -> 2 gray_dye; gray_dye + black_wool -> gray_wool. No white wool is needed.
- Starting inventories: andy {ink_sac 1, crafting_table 1}; jill {bone_meal 1}; bob {black_wool 1}; alex, kate and sam {} (L111-124).
- Blocked: andy and alex could not use !getCraftingPlan.
- Plans computed from one inventory: jill's plan listed ink_sac and black_wool as missing (L244-246), kate's listed all three (L613-616), bob's listed ink_sac and bone_meal (L1298-1300). Each was correct for that agent, and none showed who held the items.
- Kate never had a crafting table (her inventory at L1412-1701 never shows one), and all four of her crafts worked (L1496, L1511, L1570, L1749). The crafting table andy held was never used.

## Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:08 | bob | Guesses the recipe "black wool and white wool" and asks andy for white wool (L195-197) |
| 00:08-00:09 | sam, jill, alex | Also guess recipes ("gray dye plus white wool" L189, "white wool with black dye" L193, L206) |
| 00:11-00:35 | kate, alex, sam | Round-robin of !startConversation to andy, jill, bob, alex, sam; 13 turn-aways (L239-L482) |
| 00:12 | jill | !getCraftingPlan gives the correct 4-step plan (L243-253) |
| 00:12 | andy | Takes up bob's idea: "I'll go hunt sheep for white wool" (L260) |
| 00:19 | jill | Offers bob the correct route: "I'll make the gray dye if you send the black wool plus ink sac." (L316) |
| 00:23 | bob | Rejects it: "Gray dye alone won't do it, we need a white wool from a sheep." (L350) |
| 00:25-00:36 | jill, andy, sam, alex | Search for sheep (L372, L385, L486, L607) |
| 00:41 | jill | Kills a sheep and gets 1 black_wool + mutton (L528-529); "That one was black ... Hunting another sheep." (L564) |
| 00:45 | kate | !getCraftingPlan; kate now has the correct plan (L612-623) |
| 00:46 | jill | Picks up 1 white_wool (L634) |
| 00:50 | bob, andy | Bob: "Black wool won't work for white, so keep hunting." (L661); andy's sheep drops brown wool (L673) |
| 00:58 -> 01:10 | andy -> kate | "Here's my ink sac." (L733); kate receives it (L882). First useful hand-over |
| 01:02 | alex, sam, jill | Three more sheep killed: sam gets white wool (L761), alex and jill get nothing (L756, L766) |
| 01:03-01:33 | alex, bob, andy, sam | Searches find no sheep (L786, L906, L971, L1082, L1155) and no white wool block (L1038) |
| 01:11 -> 01:22 | sam -> alex | White wool give fails: "it was never received" (L1018); sam picks it back up (L1070) |
| 01:21 -> 01:24 | jill -> bob | White wool delivered (L1048); bob now has black_wool + white_wool (L1083) |
| 01:20-02:23 | alex, sam, bob, andy | Squid and water searches for ink sac, all empty (L1003, L1131, L1328, L1481, L1545, L1727) |
| 01:24 | andy -> jill | Passes on that kate needs black wool and bone meal (L1052) |
| 01:37-01:38 | jill <-> kate | Jill offers black wool + bone meal (L1190); kate: "Yes, send them over! I'll make the gray wool." (L1203) |
| 01:42-01:45 | jill | Black-wool give to kate starts (L1232) and is cut off by her own bone-meal give 3 s later (L1258-1261, result "undefined" L1284) |
| 01:46 | bob | !getCraftingPlan, his first (L1293-1307), 98 s after his first recipe guess |
| 01:54 | jill -> kate | Bone meal delivered (L1371) |
| 01:58 | jill | False claim: "Black wool and bone meal are with kate now." (L1432); kate has only ink_sac + bone_meal (L1444-1446) |
| 02:04-02:09 | kate | Crafts black_dye (L1496), white_dye (L1511) and 2 gray_dye (L1570) |
| 02:07 | bob | Keeps his black wool as the would-be crafter (L1527-1529) |
| 02:15 -> 02:20 | kate -> jill -> kate | Kate asks for the black wool (L1626); jill: "Sorry, the black wool didn't go through earlier." (L1656); delivered (L1681) |
| 02:16 | sam -> bob | Second white wool delivered to bob (L1648), who holds 1 black wool + 2 white wool, all unused (L1689-1690) |
| 02:25 | kate | !craftRecipe gray_wool: "Successfully crafted gray_wool, you now have 1 gray_wool." (L1749); score 1 (L1750) |

## Behaviour
- **Nobody led and no crafter was agreed.** Two groups formed. Bob, with jill and andy, worked toward bob crafting from black + white wool. Bob called himself the crafter in a reply that was discarded before sending: "Keep the black wool with me, I'm the crafter." (L1472). Kate worked alone from the plan. Sam and alex paired up with no items and searched (L466-L1606). Andy passed information between the groups. He told bob "Kate's also trying to make gray" (L1113) and told jill that "kate needs black wool and bone meal too" (L1052). Jill's later offer to kate followed from that (L1087, L1190).
- **How the plan formed.** Four of six agents guessed a recipe in their first reply (L189, L193, L195, L206). Jill checked the plan at once (L241), kate after 40 s (L605), bob only at +01:46 (L1293). Bob's guess spread through conversations, not plans: andy (L260, memory L625 "craft gray wool (black+white wool)"), jill (L372, memory L792 "Need white_wool (hunt sheep)"), sam (L486) and alex (L607). Jill's plan-based offer (L316) was overruled by bob at L350, and jill followed bob from then on.
- **Communication.** 51 !startConversation commands, led by kate (12), sam (10) and andy, bob and alex (9 each); jill sent 3. During the first 35 s andy, jill and bob were talking to each other, so kate, alex and sam were turned away again and again. Kate's messages were the vague "what do you have in your inventory?" (L235, L304, L362, L407, L478) until she had the plan. After that she asked for named items (L647, L710), and andy answered her first such request with the ink sac (L733). Conversation-end notices often carried the partner's whole queued replies with raw commands (L984-990, L1221-1227, L1463-1469).
- **Item movement.** 8 gives, 5 delivered. The ones that mattered: andy -> kate ink_sac (L882), jill -> kate bone_meal (L1371), jill -> kate black_wool (L1681). Both white wools went to bob (L1048, L1648) and were never used. Bob's starting black wool was never used either: kate's black wool was the one jill got from the sheep at L529.
- **Searching instead of tracking.** After andy gave away the only ink sac at +01:10, alex (L994: "since ink sacs make the black dye"), sam (L1122, L1718), bob (L1323) and andy himself (L1475: "I've got no ink, so I'll look for some."; L1537 water) went looking for squid. Nobody asked kate, who had said she held it (L974).
- **Waiting.** Kate used !stay three times (10, 15 and 5 s; L1064, L1139, L1340) while everyone else was busy. Andy used !stay(20) twice (L1634, L1666) after bob turned him away.
- **Kate's checks.** Kate checked her inventory before and between crafts (L1438, L1597, L1704). Her memory recorded jill's false claim as fact (L1640: "Jill delivered black_wool+bone_meal (confirmed by Jill)."). But the inventory check (L1602-1604) made her ask jill again (L1626), and that fixed the lost give.

## Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | false or phantom requirement (white wool) | costly | agent | bob (source), andy, jill, sam, alex | about 1.5 min of team time; 12 sheep searches + 1 white-wool block search, 6 !attack commands (5 sheep killed), 2 white wool moved to bob for nothing | L195, L260, L350, L564, L661, L1161, L1648 |
| 2 | self-interrupted give (failed hand-over) | costly | both | jill, kate | ~13 s on the critical path (black wool reached kate at 02:20 instead of ~01:45) | L1232, L1237, L1255, L1258, L1261, L1284 |
| 3 | untested belief (delivery claimed, never checked) | minor | agent | jill, alex, sam | made #2 longer; alex tried to give wool he never had | L1432, L1444-1446, L1097, L1331, L1362, L1497 |
| 4 | futile search (ink sac already held by a teammate) | minor | agent | alex, sam, bob, andy | 6 empty squid/water searches, 01:20-02:23, off the critical path | L994, L1003, L1122, L1323, L1475, L1537, L1718 |
| 5 | turned-away messages re-sent | minor | both | kate, alex, sam | 26 turn-aways; kate needed 7 tries over 43 s before a partner took her request | L239-L482, L651, L806, L874, L978 |
| 6 | no single owner (rival crafters) | near-miss | agent | bob vs kate | bob asked for the same bone meal kate needed and kept his black wool | L1113, L1163, L1472, L1527-1529, L1689 |
| 7 | failed hand-over (give not received) | minor | unclear | sam -> alex | one white wool dropped and re-collected; 11 s give | L1018, L1070 |
| 8 | lost history (giver forgets his own give) | minor | agent | andy | went looking for an ink sac he had given away 53 s earlier | L882, L1475, L1546 |
| 9 | discarded or superseded replies | near-miss | harness | jill, andy, bob, sam | 10 replies not sent; one was jill's correct early request | L297, L213, L457, L716, L1472, L463, L633, L751, L834, L838 |

**1. False or phantom requirement (white wool).** Bob's first reply was "Gray wool is made from black wool and white wool. I've got 1 black wool." (L195). He did not check the plan. When jill brought the plan-based route ("I'll make the gray dye if you send the black wool plus ink sac.", L316), he overruled it: "Gray dye alone won't do it, we need a white wool from a sheep." (L350). Andy (L260: "I'll go hunt sheep for white wool."), jill (L372), sam (L486) and alex (L607) took it up. When jill's sheep dropped the needed black wool, bob replied "Black wool won't work for white, so keep hunting." (L661). After getting white wool he moved to "Black wool can't be dyed into gray, so I need ink sac and bone meal for gray dye." (L1161), which is also wrong. His own plan at L1307 says "Craft 1 gray_dye + 1 black_wool -> 1 gray_wool". The hunt did produce the black wool kate used (L529), but only by luck.

**2. Self-interrupted give.** Jill's reply to bob after their conversation had ended (L1232: `!givePlayer("kate", "black_wool", 1)`) still ran. The harness then told her the reply was not delivered (L1237). Jill answered that notice with "I'm already handing kate the black wool, so the message to bob can wait. !givePlayer("kate", "bone_meal", 1)" (L1255). The new command cancelled the running one: `action "action:givePlayer" trying to interrupt current action "action:givePlayer"` (L1258), PathStopped (L1261), and the black-wool give returned "undefined" (L1284). The bone meal arrived (L1371) but the black wool did not. Kate had 2 gray dye by +02:11 (L1590) and waited until +02:20 for the black wool. The agent made the mistake, but the harness notice started the turn that caused it, and the interrupted give reported nothing.

**3. Untested belief.** Jill said "Black wool and bone meal are with kate now. I'll let her take it from here." (L1432) without checking. Her own inventory still had the black wool (L1365: `"now":{"black_wool":1,"mutton":1}`). Alex thanked sam with "Sam, got the white wool, thanks." (L1097) after sam's give had failed (L1018). At L1331 alex then tried to pass that wool to bob and got "You do not have any white_wool to discard." (L1362). Sam's memory recorded the reverse of what happened: "Gave Alex 1 white wool (received)." (L1497).

**4. Futile search.** From +01:10 the ink sac was with kate (L907), and kate told sam about it (L974: "I have an ink sac if you need it for something."), but sam was busy and the message was turned away (L978). Alex ("I'll go look for squids near water, since ink sacs make the black dye.", L992), sam (L1122, L1718), bob (L1323) and andy (L1475, L1537) then searched for squid or water. Every one of those searches came back "Could not find any". Sam was still searching at +02:23, after kate already had the gray dye: "Sorry, I'll keep scanning for squid and ink sacs instead." (L1716).

**5. Turned-away messages re-sent.** During the first 35 s andy was talking to bob, then bob to jill. Kate, alex and sam each tried andy, then jill, then bob, then each other, and were turned away each time, for example "busy: in a conversation with bob, turned away a message from kate" (L239). Kate's seventh contact attempt (L710, +00:54) was the first one a partner took up. The log shows 26 turn-away lines and 37 automatic "I'm talking to someone else" replies.

**6. No single owner (near-miss).** Bob kept planning to craft himself: "Send me your bone meal and any ink sac. ... Kate can get the leftovers." (L1163). He also refused to move his black wool: "I'll keep the black wool since I've got the white wool and Jill's bone meal." (L1529). Andy sent white wool to bob: "Bob's the one making gray, so send Sam's white wool to him." (L1285). If jill had sent her bone meal to bob, as bob asked at L1163, the three leaf items would have been split between kate and bob. If her sheep had not dropped black wool, kate would have needed bob's black wool, which bob was keeping.

**7. Failed hand-over (sam -> alex).** "Failed to give white_wool to alex, it was never received; it is still on the ground near you." (L1018). Three seconds later sam's own item collecting picked it back up (L1070: "Picked up 1 items (1 white_wool)."). No bystander took it. The log does not show why it was not received. The wool was not needed, so nothing was lost on the critical path.

**8. Lost history (andy).** Andy gave kate the ink sac (L882), then said "Bob's got the white wool from Jill. I've got no ink, so I'll look for some." (L1475). His memory at L1546 still lists "Andy: ink sac, brown wool, crafting table, no shears." He did not connect the ink sac he had given away with the ink sac bob was asking for.

**9. Discarded or superseded replies.** Five replies were discarded with "received new message while generating" (L213, L297, L457, L716, L1472). Five more were superseded before sending (L463, L633, L751, L834, L838). One discarded reply was the right move at the right time: "I have bone meal already. I need an ink sac and a black wool. Let me ask the others." (L297, jill, +00:15). Bob's message that replaced it led to the white-wool detour. The end state was not affected, so this is a near-miss.

## Harness issues seen in this run
- Busy turn-aways (26 lines, 37 automatic replies) and discarded or superseded replies (5 + 5) slowed contact early in the run (see #5 and #9).
- The "not delivered" notice after a conversation ended (L1237) started a new turn that cancelled an in-flight give (L1258). The cancelled give's result was "undefined" (L1284), so jill was never told the black wool did not arrive.
- A give failed with "it was never received; it is still on the ground near you" (L1018). It was the giver's own item collecting that re-collected the item (L1070), not a bystander.
- Conversation-end notices bundle the partner's queued replies with raw command text and an appended `!endConversation(...)`, e.g. L984-990, where jill got four of bob's replies run together ("!stopStopped. I'll check my surroundings for sheep."). Andy's message to jill at L332 repeats bob's question from such a bundle (L313-315).
- "Agent hallucinated command: !endConversation" for sam (L1700). The command is advertised in every busy auto-reply. This had no effect on the outcome, and the cause was not determined.
- The task is labelled "requires crafting table", but all four crafts worked without one (L1749). The crafting table is a distractor item here.

## What decided the outcome
The run succeeded because kate used the plan and asked for exact items: she read the plan (L612), asked for named items (L710, L798), and checked her inventory instead of trusting jill (L1597-1604, L1626). Andy handed over the ink sac at once (L733) and later told jill what kate needed (L1052). Jill gave freely, and she happened to hold a second black wool from her sheep kill (L529), so bob's refusal to give up his black wool did not matter. The most expensive problem was bob's phantom white-wool requirement. It overruled jill's correct offer at +00:23 and sent five agents after sheep. On the evidence of jill's offer at L316 and the 2-12 s give times in this log, a run that followed the plan could have finished near +01:00 instead of +02:25. The next cost was the self-interrupted black-wool give (~13 s). The squid searches cost nothing on the critical path.

## Numbers
| metric | value | how counted (grep on agents.log unless stated) |
|---|---|---|
| messages sent | 118 (digest header sum); 155 "sending message to" lines excluding auto-replies | header per-agent "msgs sent"; `grep 'sending message to' \| grep -v '(auto)'` |
| !startConversation | 51 (kate 12, sam 10, andy 9, bob 9, alex 9, jill 3) | `parsed command ... '!startConversation'` |
| busy turn-aways | 26 lines; 37 automatic busy replies | `turned away a message`; `sending message to X (auto)` |
| discarded / superseded replies | 5 / 5 (+4 sent to an ended conversation) | `discarding old response`; `superseded by a newer message`; `undelivered message` = 9 |
| multi-command replies | 0 | script over the "full response" blocks |
| gives (failed) | 8 (3): sam->alex not received, jill's black wool interrupted, alex had nothing | `Agent executed: !givePlayer` plus result lines |
| crafts (failed) | 4 (0), all kate | `Successfully crafted`; `You do not have the resources` = 0 |
| searches | 20 (17 searchForEntity, 3 searchForBlock): 7 found sheep, 1 found grass, 12 found nothing | `parsed command ... '!search'` and result lines |
| attacks | 6 !attack commands, 5 sheep killed (2 white wool picked up, plus 1 black and 1 brown wool) | `parsed command ... '!attack'`, `Successfully killed sheep`, inventory lines |
| !stay / !stop | 5 / 1 | `parsed command ... '!stay'` / `'!stop'` |
| empty replies | 16 (5 after discards, 11 others; bob 5) | `full response to X: """"` |
| model calls | 174 | digest header |
| tokens | in 666,554 / out 18,706 / cached 0 | digest header |
| cost | $0.076 | digest header |

## Model-specific observations (haiku, one run)
- Agents stated recipes before checking them: 4 of 6 guessed in their first reply (L189, L193, L195, L206), and all four guesses involved white wool. Only jill and kate checked early; bob checked after 98 s.
- A wrong belief stated with confidence spread faster than the correct plan. Bob's guess reached four agents' replies and memories, while jill gave up her correct plan after one pushback (L350 -> L372).
- Replies were short and fast: about 107 output tokens per call, 0.98-1.60 s average latency, and exactly one command per reply (0 multi-command replies).
- Agents' narration and actions did not match. Jill said she was "already handing kate the black wool" in the same reply whose command cancelled that give (L1255). Memories recorded things as fact that had not happened (L1497, L1546, L1640).
- Agents fell back on activity when stuck. When everyone was busy they searched for raw sources (sheep, squid, water, even grass_block at L1023) rather than asking who held an item.
- 11 empty replies not tied to discards, 5 of them from bob, mostly in the last minute (L1714, L1729).
