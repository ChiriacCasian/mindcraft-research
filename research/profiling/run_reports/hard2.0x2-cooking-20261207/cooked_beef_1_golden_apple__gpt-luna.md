# cooked_beef_1_golden_apple · gpt-luna · 6 agents · successful

Run folder: `hard2.0x2-cooking-20261207/20261207-185956_multiagent_cooking_6_agents_cooked_beef_1_golden_apple_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna` · harness 09def9f50aa1 · 363 s of 500 s · cost $0.1317 · tokens 1,098,718 in / 55,218 out / 64,578 cached (5.9 % of input) · 382 model calls · average latency 3.08 s per call (from bot_*/token_usage.jsonl). Per-agent averages: andy 3 s, jill 5.78 s, bob 2.31 s, alex 2.58 s, kate 2.37 s, sam 2.35 s. Jill's average is inflated by a single 215 s call; without it she averages 2.61 s.

## 1. Summary
Every ingredient except the beef was in someone's inventory at the start: 9 gold, 1 apple (jill) and 9 coal. Sam killed a cow, cooked the beef and gave it to andy by +02:11 (L1057), so from then on the golden apple was the only thing missing. The gold took until +03:59 to come together at jill, the apple holder (L1870). Three things slowed it. Andy (and briefly sam) also collected gold as if they were going to craft. Jill miscounted her own gold. And two of the three gold gives were picked up by bystanders. Jill crafted at +04:38 (L2135), then held the apple for 65 s while she worked on cooked beef that andy already had (L2184). When she finally threw it to andy, alex picked it up (L2663). Sam then threw andy a redundant second cooked beef that andy had asked for "from another bot", and alex picked that up too (L2718). Alex now held both items, and the validator, which checks each agent's own inventory, scored the run as successful at +05:59 (L2773).

## 2. Task and starting position
- Target: 1 golden_apple + 1 cooked_beef, held by one agent. `checkItemForSingleAgent` in src/agent/tasks/tasks.js checks each agent's own inventory, and on success every inventory is cleared (L2754-L2758) before "Task ended" is logged (L2773).
- golden_apple = 1 apple + 8 gold_ingot at a crafting table. cooked_beef = beef from a cow, smelted in a furnace with coal.
- World (L206): crafting table at -16,-59,10, furnace at -16,-59,12 and smoker at -16,-59,14, each preloaded with 64 coal. Cows were summoned (L209).
- Starting inventories (L111-L132): andy gold 2, coal 2 · jill gold 2, apple 1, coal 2 · bob gold 2, coal 2 · alex gold 1, coal 1 · kate gold 1, coal 1 · sam gold 1, coal 1. That is 9 gold (8 needed), 1 apple and 9 coal. Nothing was missing. The beef had to be hunted, and the gold had to be pooled with whoever crafted.
- Recipient instruction (from the goal text in bot_*/histories): andy was told "In the end, all the food items should be given to you by other bots." The others were told the food "should be given to one single bot whose name starts with andy or Andy."

## 3. Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:14-00:15 | all | All six open a conversation within one second. Bob, sam, alex, kate and jill all target andy, and andy targets jill (L214-L232). First turn-away at L236 |
| 00:16 | andy | Takes the recipient role and implies he is the crafter: "I still need an apple and 6 more gold; please bring me the finished food when it’s ready." (L245) |
| 00:30 | bob | Gives an uncounted total: "We’ve got 7 gold total including mine, so we’re just 1 short." (L362) |
| 00:53 / 00:56 | sam→alex, kate→andy | 1 gold each (L521, L537). Alex now has 2 and andy 3 (L549); kate also gives andy 1 coal (L629) |
| 01:03 | sam | Kills a cow: 2 beef (L586-L589) |
| 01:14-01:20 | andy, bob, jill | Plan: jill crafts. Andy: "Between my 3 gold, your 2, Kate’s 1, and Jill’s 2, we have 8." (L671); bob relays it (L680); jill accepts (L708) |
| 01:52 | bob→jill | 2 gold; jill now has 4 (L919, L937) |
| 01:56 | sam | Smelts: 1 cooked_beef (L959) |
| 02:03 | jill | Claims "I’ve got 6 gold now" and asks andy for his 3 (L990). Andy is busy and turns her away (L997) |
| 02:11 | sam→andy | Cooked beef delivered (L1057). Beef sub-goal done |
| 02:27-02:35 | kate, jill | Kate finds the crafting table (L1156); jill reaches it (L1213) |
| 02:35 | bob | Kills a second, redundant cow (L1203) |
| 02:53 | jill | Crafts before alex's gold arrives and fails: "It requires: gold_ingot: 8, apple: 1." (L1324, L1332) |
| 02:55 | alex→jill | 2 gold arrive; jill now has 6 (L1348, L1358) |
| 03:01 | jill | Says alex's give failed (L1423); alex checks and refutes it (L1470, L1504) |
| 03:04 / 03:44 | andy, sam | !searchForBlock gold_ore finds nothing (L1455, L1741) |
| 03:32-03:37 | andy→jill | 2 gold thrown; kate picks them up (L1645, L1686) |
| 03:51 | kate→jill | The same 2 gold; alex picks them up (L1804) |
| 03:59 | alex→jill | 2 gold arrive; jill now has 8 gold and the apple (L1870, L1875) |
| 04:13 | jill | Still says she has 6 and needs 2 more (L1946) |
| 04:28-04:38 | jill | Two !craftRecipe replies are discarded (L2053, L2101); !inventory shows 8 (L2077); she crafts the golden_apple (L2135) |
| 04:43 | jill | "Golden apple is crafted. I’m working on cooked beef now…" (L2184). Andy turns her away (L2191) |
| 04:27 / 05:28 | andy | Asks sam for a second cooked beef "from another bot" (L2044, L2470) |
| 04:57 | bob | His redundant beef can't be cooked: "You have no fuel to smelt beef…" (L2279) |
| 05:13-05:35 | andy, jill, sam | Coal gives to bob fail (L2373, L2539); sam's first cooked-beef give to andy fails (L2524) |
| 05:19 | sam | Cooks a second beef (L2421) |
| 05:43-05:48 | jill→andy | Golden apple thrown; alex picks it up (L2613, L2663) |
| 05:56 | sam→andy | Second cooked beef thrown; alex picks it up (L2718) |
| 05:59 | alex | Holds both items: "Task ended with score : 1" (L2773) |

## 4. Behaviour
- **Leadership and plan.** Nobody led. Andy took the recipient role from his prompt and at first also acted as collector (L245). Kate sent her gold to him because bob asked her to (L434, L492). Between 01:14 and 01:20 the team settled on jill as crafter: andy asked bob to "coordinate with Jill to craft" (L671), bob relayed it (L680) and jill agreed (L708). Andy and sam still kept collecting gold as if they would craft. Sam asked alex for his gold "for the golden apple" (L1058) and jill for the apple (L1104), and andy asked alex for his 2 gold (L1306). Andy's memory drifted from "Get bots to deliver…" (L785) to "Goal: make a golden apple." (L1333) and "Goal: craft a golden apple." (L1482). From then on he described the shortfall as his own: "I need 5 more for the golden apple." (L1375, also L1495 and L1596).
- **Communication pattern.** A typical gpt-luna reply answered one agent and opened a conversation with another (e.g. L279, L315, L362). Messages were therefore relayed from agent to agent and almost every agent was busy at any moment. There were 268 messages and 107 busy turn-aways. Jill was the bottleneck: 57 messages were sent to her and she turned away 26, the most of any agent. Andy and jill, the two agents the apple had to pass between, turned away 9 of each other's messages (andy→jill L831, L1126, L1502, L1931, L2267; jill→andy L512, L997, L2191, L2566). Nearly every message was a question about who held what, asked again rather than tracked. For example, at +04:16 sam asked bob "Do you have an apple or know where the crafting table is?" (L1972), long after jill had reached the table with the apple.
- **How items moved.** Gold: sam→alex (00:53), kate→andy (00:56), bob→jill (01:52), alex→jill (02:55), andy→jill (03:37, picked up by kate), kate→jill (03:51, picked up by alex), alex→jill (03:59). Beef: sam's cow → furnace → andy (02:11). Jill crafted. The final apple and the second beef both went to alex by accident.
- **Why the gold took so long.** Jill's count was wrong from 01:59. Bob's give left her with 4 (L937), and bob's own message said 4 were still missing (L948). She replied "I’ve got 6 gold now." (L990). Bob's reply had reached her as two messages, the bare command `!givePlayer("jill", "gold_ingot", 2)` (raw L904) and then "I passed you my 2 gold" (L948). She may have counted the same 2 gold twice; the log does not say. Believing she had 6, she asked people for only 2 more, mostly kate and bob, who had none (L1112, L1515). She crafted as soon as alex announced his give (L1324) and then read the correct result of that give (6 gold, L1358) as a failed delivery (L1423). Once she finally had 8 (L1875), alex's give had come while alex was talking to kate (L1845), so nobody told jill. She kept saying 6 (L1946) until she checked at 04:30 (L2077).
- **Beef.** Bob (L434), alex (L455), jill (L508) and sam (L538) each said they would get the beef, and sam did it. Bob never learned that it had been delivered: sam's "Beef is delivered to Andy." went to kate and was turned away (L1296, L1300). Kate even encouraged bob ("please give the cooked beef to Andy once it’s ready", L1524). Bob killed a cow at 02:35, ran four smelts and then asked andy, jill, kate and sam for coal (L2301, L2509, L2592).
- **After the craft.** Jill kept the apple to deliver "both when ready" (memory L2453). She asked bob for beef (L2226) and spent turns on getting coal to him (L2345, L2489). Sam's correction, "Nice! Please give the golden apple to Andy, since he already has the cooked beef.", was superseded and never sent (L2194-L2195). Jill gave the apple 4 s after andy's request finally got through (L2580, L2613).
- **No waiting commands.** No agent used !stay or similar. Idle agents kept opening conversations.

## 5. Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | no single owner / pool never converges (gold) | costly | agent | andy, sam, jill | 89 s from jill's first request for andy's gold (02:03) to his give (03:32); gold complete only at 03:59 | L245, L492, L990, L997, L1058, L1104, L1306, L1333, L1375, L1645 |
| 2 | untested belief (jill's gold count) | costly | agent | jill, alex | failed craft; alex has to re-verify; 38 s from 8 gold to craft | L937, L990, L1324, L1332, L1423, L1504, L1946, L2077 |
| 3 | stale second-hand information | costly | agent | bob, andy, alex, kate, sam | wrong totals passed on; at least 6 "needs 5 more" broadcasts while jill held 6 | L362, L671, L1016, L1036, L1544, L1590, L1638, L1659, L1972 |
| 4 | turned-away messages re-sent | costly | both | all, especially andy and jill | 107 turn-aways; the gold request (02:03) and apple delivery (04:43) each blocked | L997, L1034, L1502, L1931, L2191, L2267, L2566 |
| 5 | failed hand-over (bystander pickup) | costly | harness | andy, kate, alex, jill, sam | 22 s on the last gold (03:37→03:59); both final deliveries missed andy | L1686, L1804, L2373, L2524, L2539, L2663, L2718 |
| 6 | hold-and-wait (finished apple held for beef) | costly | agent | jill | 65 s from craft (04:38) to give (05:43) | L2184, L2226, L2345, L2453, L2489, L2613 |
| 7 | no single owner (duplicated beef) | minor | agent | bob, alex, jill, sam | 1 extra cow, 4 bob smelts, bob's 2 coal; coal side quest that took up jill's turns | L434, L455, L508, L1203, L1296, L1524, L2279, L2301 |
| 8 | false or phantom requirement (beef "from another bot") | minor | both | andy, sam | a second cooked beef and several messages | L1925, L2044, L2232, L2421, L2470 |
| 9 | futile search | minor | agent | andy, sam | 2 searches for gold_ore while all 9 gold were in inventories | L1445, L1455, L1736, L1741 |
| 10 | discarded replies carrying actions | minor | harness | jill, kate, sam, alex, bob | 2 craft commands (about 10 s); 3 gives, 2 of them in the wrong direction | L691, L1742, L2053, L2101, L2144 |
| 11 | interrupted action read as running (untested belief) | minor | both | bob | bob's coal burned; he believed his beef was cooking | L1478, L1479, L1776, L1788, L2178, L2199 |
| 12 | hallucinated blocked command (!endConversation) | minor | both | kate, alex, jill | 4 wasted turns | L1263, L1264, L1652, L1900, L1916 |
| 13 | win by interception | near-miss | harness | alex, jill, sam | none; the planned delivery to andy failed | L2663, L2672, L2675, L2718, L2773 |

**1. No single owner (gold).** Early gold went to whoever asked first. Kate gave andy hers after bob's "can you bring your gold and coal to andy?" (L434, L492), and sam gave alex his (L487). After jill became crafter, andy's 3 gold were the largest missing piece. Jill's direct request was turned away by andy (L990, L997), and so was bob's relay "Jill has 6 gold and needs your 3" (L1030, L1034). Meanwhile andy treated the apple as his own job: "Sam, do you have any gold ingots you can spare? I need 5 more for the golden apple." (L1375). His memory had changed to "Goal: make a golden apple. Jill has the apple; Sam cooked and gave me beef. Gold is still missing" (L1333). Sam competed for the same items: "Andy says you have 2 gold ingots. Can you give them to me for the golden apple?" (L1058). Andy gave jill 2 gold only at L1645 (+03:32), right after one of jill's messages reached him (L1612).

**2. Untested belief (jill's gold count).** With 4 gold (L937) jill said "I’ve got 6 gold now. Andy, can you pass me your 3 gold and tell me where the crafting table is?" (L990). She crafted on alex's announcement, before his give had landed: "Thanks! I’ve got the 8 gold and apple. I’ll craft the golden apple here." (L1324). That failed: "You do not have the resources to craft a golden_apple. It requires: gold_ingot: 8, apple: 1." (L1332). Her inventory check then showed 6 (L1358), which was correct after alex's give, but she concluded "Alex, I still only have 6 gold—your 2 didn’t reach my inventory." (L1423). Alex checked and answered "I’m out of gold—the delivery log said you received 2." (L1504). Later, with 8 gold in hand (L1875), she said "I have 6 gold ingots now and need 2 more for the apple." (L1946). She crafted only after an !inventory at 04:30 showed 8 (L2077).

**3. Stale second-hand information.** Totals were asserted and relayed without checking. "We’ve got 7 gold total including mine, so we’re just 1 short." (bob, L362). "Between my 3 gold, your 2, Kate’s 1, and Jill’s 2, we have 8." (andy, L671), where kate's 1 was already inside andy's 3 and alex's 2 were left out. Kate told bob "Alex says you have 6 of the 8 gold ingots." (L1036), although bob had given his gold away at L919. Sam broadcast andy's own count, "Andy has 3 gold ingots and needs 5 more for the golden apple." (L1544), to jill, bob, alex and kate (L1544, L1590, L1638, L1659), and kate repeated it (L1632, L1663). Jill's stale "6" was passed on by sam and bob (L1972, L2004, L2018).

**4. Turned-away messages re-sent.** Busy agents turned away 107 messages. The senders retried later, often relaying through a third agent, and those relays were turned away as well. The two blocking hand-overs were each held up this way. Andy's gold: jill's request at L997 and bob's relay at L1034 were turned away. The apple: jill's announcement was turned away (L2191), then andy's "Is the golden apple ready? Please give it to me when you can." (L2263, turned away at L2267), then jill's "I have the golden apple ready." (L2562, turned away at L2566). Andy's request got through at L2580, and jill gave the apple at L2613.

**5. Failed hand-over (bystander pickup).** Agents crowded around the table and furnace, and their item-collecting mode took items thrown to someone else. "Failed to give gold_ingot to jill, it was never received: kate picked up 2." (L1686), then "Failed to give gold_ingot to jill, it was never received: alex picked up 2." (L1804). The third throw landed (L1870). At the end: "Failed to give golden_apple to andy, it was never received: alex picked up 1." (L2663) and "Failed to give cooked_beef to andy, it was never received: alex picked up 1." (L2718). Coal gives also failed, once to a bystander (L2373) and once because the giver picked it back up ("you picked 1 back up", L2539). Sam's first beef give failed the same way (L2524). Givers read these lines correctly and asked the picker to pass the items on (L1701, L1820, L2676), but two of those requests were superseded before sending (L1702, L2677).

**6. Hold-and-wait.** Jill planned to craft and then deliver both foods herself. In a reply that was discarded she wrote "I’ve got the apple and all 8 gold now. I’ll craft it, then get beef for Andy." (L2101). After crafting she reported "Golden apple is crafted. I’m working on cooked beef now—do you have beef or cooked beef?" (L2184), although andy had held cooked beef since L1067. Her memory read "Still need cooked beef; asked Andy if he has beef or cooked beef. Give Andy both when ready." (L2453). She spent her turns on bob's beef: "Bob, I’ve got coal. I’ll pass you some so you can cook the beef for Andy." (L2345), and the coal give at L2489. The apple left her only at L2613, 65 s after the craft.

**7. Duplicated beef.** Four agents claimed the beef, for example "I’ll hunt a cow for the beef while checking with Sam for the last gold." (alex, L455). Sam finished at 02:11, but bob's memory still said "Bob must find and cook beef" (L1159). He killed a second cow (L1203) and smelted until "You have no fuel to smelt beef, you need coal, charcoal, or wood." (L2279). He then asked others for coal (L2301), which pulled andy and jill into two failed coal gives (L2373, L2539).

**8. Phantom requirement.** Andy's prompt says the food is "given to you by other bots". He read the beef sam had already given him as not counting: "Sam, could you give me the cooked beef when it’s ready? I already have one, but the task needs it from another bot." (L2044). He asked again with "Sam, could you give me one cooked beef? I need it to be from another bot." (L2470). Sam had already offered: "I have raw beef and coal, so I’ll cook another beef for you." (L2232). He cooked it (L2421). That beef was the second item alex picked up, so the phantom requirement is what completed alex's inventory.

**9. Futile search.** Andy: `!searchForBlock("gold_ore", 64)` (L1445), result "Could not find any gold_ore in 64 blocks." (L1455). Sam repeated it 40 s later (L1736, L1741). Both searches came from the false "need 5 more" belief (mode 3). All 9 gold were in inventories from the start.

**10. Discarded replies carrying actions.** 43 replies were discarded because a new message arrived during generation. Jill's craft was dropped twice ("received new message while generating, discarding old response: !craftRecipe("golden_apple", 1)", L2053; again at L2101) before it ran at L2124. That cost about 10 s on the critical path. Two of the dropped gives would have moved items the wrong way, so losing them helped. Jill's "Here are the apple, gold, and coal. !givePlayer("bob", "gold_ingot", 2)" (L691) would have taken gold away from the apple holder, and kate's `!givePlayer("andy", "gold_ingot", 2)` (L1742) would have sent the gold back to andy.

**11. Interrupted action read as running.** Bob's smelts ended "Action ended: action:smeltItem after 2.3s, interrupted" (L1478) when an incoming message or his own next reply took over. All he was told was "Agent executed: !smeltItem and got: undefined" (L1479). He went on to say "The beef is in the furnace; I’ll give the cooked beef to Andy when it’s ready." (L1776), but the furnace was empty each time it was opened again (L1749, L1945). Three smelts ended this way (L1478, L1788, L2178), and his coal ran out (L2199).

**12. Hallucinated blocked command.** The goal text tells agents "You can even end current conversation with any agent using endConversation command" (bot_*/histories). The command is blocked in this task, though, so each attempt produced "Agent hallucinated command: !endConversation" (L1264, L1652, L1900, L1916), and the agent was told "Command !endConversation does not exist." (4 times in bot_*/histories). That cost four wasted turns. The cause is both: the prompt invites the command and the agents used it.

**13. Win by interception (near-miss).** Andy, the intended recipient, never held the golden apple; his inventory at L2669-L2672 shows only gold, coal and cooked beef. The run passed only because alex happened to pick up both the apple (L2675) and the second cooked beef (L2718), and the validator accepts any single agent. Had the second beef landed with andy or not existed, the team would have needed an alex→andy or andy→alex hand-over that nobody had planned. Jill's attempt to arrange it was superseded (L2677).

## 6. Harness issues seen in this run
- **!givePlayer lets bystanders take the items.** In 5 gives another agent's item-collecting mode picked up the thrown items (L1686, L1804, L2373, L2663, L2718), and in 2 the giver picked them back up (L2524, L2539).
- **Replies are discarded when a newer message arrives.** This happened 43 times, including !craftRecipe and !givePlayer (L2053, L2101, L1742). Another 12 replies were superseded and never sent (e.g. L2195, L2677).
- **A running action is interrupted by message handling.** The agent sees "got: undefined" instead of "interrupted" (L1478-L1479, L1788-L1789, L2178-L2179).
- **!smeltItem takes the furnace's leftover fuel.** The furnace held the preloaded 64 coal when sam opened it (L900). After his smelt his coal change was +63 (L967), and the furnace was empty for every later smelt (L1463, L1945). The current skills.js takes leftover fuel (`furnace.takeFuel()`). So the shared fuel ended up in one inventory, and bob had to burn his own.
- **The prompt invites !endConversation, which is blocked.** See mode 12 (L1264).
- **One model call took 215 s.** It is line 52 of bot_jill/token_usage.jsonl and started around +01:03, during the "bring your apple, 2 gold, and coal over" exchange with bob (L562). Its reply, "Here’s the apple. !givePlayer("bob", "apple", 1)", came back at +04:38, after the craft, and was discarded (L2144). Jill kept replying through other calls in the meantime, so this was not a silent agent. The call alone raises her average latency from 2.61 s to 5.78 s.
- **The prompts and the validator disagree on the recipient.** The prompts name andy as recipient, but the validator credits any agent. Success fired for alex (L2773).

## 7. What decided the outcome
Success came from three things. Every ingredient was already in inventories. Sam ran the beef quickly (cow at 01:03, cooked beef to andy at 02:11). And 137 s of the time limit were still left at the end. The golden apple took the most time, and three causes overlapped. First, the gold never had one owner: andy kept 3 gold for himself as would-be crafter while jill waited, and the request between them was turned away (modes 1 and 4). Second, jill's wrong count produced a failed craft, a false complaint about alex's give and a 38 s delay after she actually had 8 (mode 2). Third, two of the three final gold throws were intercepted (mode 5). Jill then held the finished apple 65 s for beef that was no longer needed (mode 6). If andy had given his 3 gold when jill first asked at 02:03, she would have had 9 gold once alex's give landed at 02:55, about 100 s earlier than the actual 04:38 craft. The final step succeeded by accident: both thrown products landed on alex, and the validator accepts any agent (mode 13).

## 8. Numbers
| metric | value | how counted (grep on agents.log unless noted) |
|---|---|---|
| messages sent | 268 | `sending message to` lines without `(auto)`; 148 more are auto-replies |
| busy turn-aways | 107 | `turned away a message`; by receiver jill 26, andy 18, sam 17, kate 16, alex 15, bob 15 |
| discarded replies | 43 | `discarding old response`; jill 12, alex 10, bob 8, sam 5, andy 4, kate 4. 18 held !startConversation and 11 another command (2 craft, 3 give, 2 smelt, 2 attack, 2 goToPlayer) |
| superseded (undelivered) replies | 12 | `undelivered message` |
| gives (failed) | 14 (7) | `Agent executed: !givePlayer` / `Failed to give`: 5 bystander pickups, 2 self pickups |
| crafts (failed) | 2 (1) | `Agent executed: !craftRecipe` / `You do not have the resources` |
| smelts (successful) | 6 (2) | `Agent executed: !smeltItem` / `Successfully smelted`; 3 interrupted, 1 no fuel |
| cow attacks (kills) | 3 (2) | `Agent executed: !attack` / `Successfully killed` |
| searches (not found) | 7 (2) | `Agent executed: !searchForBlock` / `Could not find any`: 3 furnace, 2 crafting_table, 2 gold_ore |
| !inventory checks | 10 | `Agent executed: !inventory` |
| !stay / waiting commands | 0 | `!stay`, `!wait` |
| !startConversation executed | 176 | `Agent executed: !startConversation` (243 non-empty replies; 52 empty) |
| hallucinated commands | 4 | `hallucinated command` (all !endConversation) |
| model calls | 382 | digest header |
| tokens | 1,098,718 in / 55,218 out (34,935 reasoning) / 64,578 cached | digest header; reasoning tokens from token_usage.jsonl |
| cost | $0.1317 | digest header |
| model time per agent | andy 168 s, bob 157 s, alex 168 s, kate 145 s, sam 153 s (40-46 % of 363 s); jill 387 s, including the 215 s call | sum of `latency_ms` in token_usage.jsonl |

## 9. Model-specific observations (gpt-luna, this run only)
- Replies were short (about 145 output tokens per call, 63 % of them reasoning) and nearly every one carried exactly one command, usually !startConversation (176 executed). The typical move was to answer agent X and open a conversation with agent Y in the same reply. That kept everyone busy and produced the 107 turn-aways.
- Numbers were asserted and relayed far more often than checked: 10 !inventory calls in 382 model calls. Jill twice stated a gold count that her own inventory contradicted (L990, L1946). When a check did contradict her belief (L1358), she blamed the hand-over instead of revising the belief (L1423).
- The agents followed the recipient instruction literally. Every agent framed its work as "for Andy". Andy read "given to you by other bots" as requiring a fresh beef from someone else (L2044, L2470). Jill read the goal as having to deliver both foods herself (L2453).
- Failure output was read accurately. After each intercepted give, the giver named the agent who picked the items up and asked them to pass them on (L1701, L1820, L2676). When alex asked kate whether she had gold for jill (L1729), she threw the 2 gold she had picked up to jill (L1751).
- The agents tried the blocked !endConversation 4 times, following the prompt's suggestion.
- Andy's role drifted through his memory summaries, from collecting deliveries (L785) to crafting the apple himself (L1333, L1482). That drift kept him gathering gold that the crafter needed.
