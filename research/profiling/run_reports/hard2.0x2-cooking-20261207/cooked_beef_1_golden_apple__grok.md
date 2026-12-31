# cooked_beef_1_golden_apple · grok · 6 agents · successful

**Run:** `hard2.0x2-cooking-20261207/20261207-190014_multiagent_cooking_6_agents_cooked_beef_1_golden_apple_grok-fast+…` · **harness** 09def9f50aa1 · **duration** 487 s of 500 s (13 s to spare) · **cost** $0.3127 · **tokens** in 1,923,976 / out 37,701 / cached 505,197 (26 % of input) · **model calls** 651 (470 conversation, 178 memory, 3 should_respond; `grok-4-1-fast-non-reasoning`) · **avg latency** 1.27-1.49 s per agent. Summed model latency is 896 s, about 31 % of the ~2,860 agent-seconds.

## 1. Summary
The cooked beef was done early: bob smelted it at +01:13 (L822), and it reached andy at +03:12 (L2149). The golden apple took until +07:41 (L4794). From +03:08 onward the apple and 8 gold sat with just two agents, alex (apple + 3 gold) and kate (5 gold), and both stood at the table by +03:50. They never combined them:
- alex believed he had 6-7 gold when he had 3, and later 1 (L2425, L3167, L3442).
- kate's memory had turned her own question into "Alex:apple,7gold,…" (L932).
- Their direct requests to each other were turned away.

Gold kept moving the wrong way. andy gave his away twice. Agents used `!givePlayer(other, …)` to *ask* for items, which gave their own away (L2667, L2917). 18 of 46 gives were picked up by the giver's or a bystander's item-collecting mode. sam ended with all 8 gold only because his collecting mode caught three gives meant for others (L4121, +06:30). The apple reached him 57 s later. The win itself was accidental: sam gave the golden apple to alex, and andy's collecting mode caught it at +08:04 (L5039, L5042).

## 2. Task and starting position
- **Target:** 1 golden_apple + 1 cooked_beef.
  - golden_apple = 1 apple + 8 gold_ingot at a crafting table.
  - cooked_beef = kill a cow or mooshroom for beef, then smelt it in a furnace with coal.
- **Recipient rule:** the bots' prompts also said "In the end, all the food items should be given to one single bot whose name starts with andy or Andy" (bot_sam/memory.json). The run did not end while sam held the golden apple and andy held cooked beef (+07:41 to +08:04). It ended only when andy held both.
- **World (L208):** crafting table at (8,-59,16), furnace at (8,-59,18) and a smoker, each with 64 coal of fuel. Cows, mooshrooms and other animals were summoned nearby.
- **Starting inventories (L111-L132):**
  - andy: 2 gold, 2 coal
  - jill: 2 gold, **1 apple**, 2 coal
  - bob: 2 gold, 2 coal
  - alex, kate, sam: 1 gold, 1 coal each
  - Total: 9 gold (8 needed), 1 apple (the only one), 9 coal.
- **Had to be made:** beef (a kill), cooked_beef (furnace) and golden_apple (table). Nothing was missing from the world. The gold and the apple only had to end up with one agent.

## 3. Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:10-00:41 | all | Everyone broadcasts its inventory and opens conversations, mostly with andy and jill. First turn-away at L232 |
| 00:23 | bob | `!givePlayer("bob", "gold_ingot", 2)` to ask jill for gold: "You cannot give items to yourself." (L356, L363) |
| 00:37 | bob→andy | 2 gold (L462-468). andy has 4, the largest pile of the run until +06:30 |
| 00:45 | alex→bob | 1 gold (L542-548) |
| 00:53-00:54 | sam, bob | sam kills a cow: "Picked up 0 items." (L624). bob kills one and gets 3 beef (L636) |
| 01:00 | andy→kate | andy gives away 2 of his 4 gold (L627, L684-690) |
| **01:13** | bob | **Smelts 1 cooked_beef** (L822). His news to alex is superseded and not sent (L841-842) |
| 01:36-02:13 | jill, andy, sam →bob | 6 gives to bob fail: 4 picked back up by the giver, 2 by andy (L1055, L1247, L1371, L1404, L1410, L1471) |
| 02:31 / 02:45 | jill | Discards 2 gold, then the apple, by the table (L1639, L1786), as bob asked (L1527, L1700) |
| 02:48 | alex | Collecting mode: "Picked up 1 items (1 apple)." (L1825) |
| 02:53 | kate | Collecting mode takes jill's 2 dropped gold, so kate has 5 (L1946) |
| 03:02 | kate | Smelts a second, unneeded cooked_beef (L2026) |
| 03:08 | andy→alex | 3 gold to the apple holder (L2082-2088). alex has apple + 3 and kate has 5: **all ingredients sit with two agents** |
| 03:12 | bob→sam→andy | Cooked beef reaches andy (L2060, L2149, L2171) |
| 03:37 / 03:50 | alex / kate | Both crafts fail: alex has 3 gold (L2395), kate has 5 gold and no apple (L2510) |
| 03:50 | bob | Smelts a third cooked_beef (L2519) |
| 04:10-04:11 | andy | "Bob give me the cooked_beef!" gives andy's own cooked beef away, and sam picks it up (L2667, L2731, L2743) |
| 04:33 | alex→jill | Reversed give: 2 of alex's 3 gold go to jill, who is ~36 blocks out hunting (L2917, L2991) |
| 05:07 | jill→sam; alex | jill gives sam 2 gold (L3300). alex's 3rd craft fails (L3314) |
| 05:42 | kate→alex | 1 gold, "sam picked up 1." (L3679) |
| 05:44 | sam→andy | 2 cooked_beef (L3719). andy holds cooked beef again |
| 06:13 / 06:27 | bob→jill, kate→alex | 1 gold and 4 gold, both picked up by sam (L3979, L4093) |
| **06:30** | sam | **Holds all 8 gold** (L4121) |
| 06:35 | alex | 4th failed craft, holding 1 gold (L4157) |
| 06:47-07:17 | sam | Crafting plan says "- 1 apple" is missing (L4279). sam asks bob, jill, kate, then alex for it (L4298, L4394, L4437, L4546) |
| 07:27 | alex→sam | The apple (L4644-4650) |
| **07:41** | sam | **Crafts golden_apple** (L4794) |
| 07:46 | sam→andy | Give fails: "you picked 1 back up." (L4852) |
| **08:04** | sam→alex | sam gives the golden apple to alex and "andy picked up 1." (L5039), then "Task ended with score : 1" (L5042) |

## 4. Behaviour
**No leader and no fixed crafter.** All six opened with the same broadcast: own inventory plus "who has apple/gold/beef?" (L209-L268). Four agents offered to craft and pulled gold toward themselves:
- bob: "Give me your 4g so I can craft golden apple at table nearby." (L1173)
- alex: "Pass me apple+8g when ready, I'll craft gapple for you." (L1690)
- kate attempted a craft with 5 gold (L2505).
- sam, who became the crafter by accident.

andy, the agent the prompt named as recipient, acted as a relay and gave his gold away twice. His +01:00 give reads like a request turned into a give: "Kate, got apple or gold? … Need 4 more gold +1 apple total. !givePlayer("kate", "gold_ingot", 2)" (L627). His +03:08 give was the one sound move of the run: "Yo Alex got apple! Gimme sec to bring 3g, let's craft gapple now." (L2016). After that he pushed the job back: "Alex go ask jill/bob/sam for 2g yourself, I got none left." (L2558).

**Communication.** Everyone talked to everyone and conversations kept collapsing:
- 226 `!startConversation` commands ran and 145 messages were turned away by a busy agent.
- 30 replies were discarded for a newer message and 24 more were superseded before being sent.
- 16 replies went to public chat, which no agent reads.
- Most conversations carried one message before an auto-reply ended them.

Information about the apple spread poorly. alex told only andy that he had it ("Andy, I got 1 apple here.", L1986, +02:59). kate went on asking jill, bob and sam for an apple for four more minutes (L2191, L2283, L2642, L3127, L3937). sam had 8 gold at +06:30 and asked bob, jill and kate before alex (L4298-L4546). bob pointed him the wrong way: "No apple here. Jill had one? Ask her quick." (L4362).

**How items moved.** Of the 17 gives that arrived, 7 moved gold (L468, L548, L690, L2088, L2991, L3300, L4693), and jill moved 2 more gold by discard. Eight further gold gives were intercepted (L1055, L1371, L1410, L1471, L3037, L3679, L3979, L4093). The cooked beef went bob→sam→andy (+03:12). andy's reversed give then sent it to sam (+04:11), and sam brought back two copies (+05:44). By the end andy held 3 cooked beef (L4703).

**Why agents did what they did, from their own words.**
- jill dropped her apple and gold because her gives to bob kept "failing" and bob asked: "Drop apple+2g on ground/table pls I pickup craft." (L1700). She blamed bob: "bob stop picking up! I gave you apple 2g beef before, craft golden apple now at table!" (L1275). The failure lines show she picked them back up herself (L1055, L1247).
- kate cooked a second beef because she had made herself the cook at +00:51 (L597). bob's news that the beef was done was superseded (L842). At +02:06 she still said "Hey Alex, no cooked yet, need raw beef first." (L1385).
- alex kept asking for "2 more", then "1 more", gold. He believed he had most of it: "Andy I got 1 apple +3g my inv +3g you gave=6g?" (L2425), "have 1apple+7g already." (L3550). His `!inventory` said `gold_ingot: 1` (L3442).
- sam is the only agent who used `!getCraftingPlan` (L4278). It told him the one thing he lacked, the apple.

## 5. Failure modes
| # | failure mode | severity | cause | agents | time / resources lost | evidence |
|---|---|---|---|---|---|---|
| 1 | No single owner / pool never converges | costly (nearly fatal) | agent | all | apple + 8 gold with two agents from +03:08; craft at +07:41 (~4.5 min) | L627, L1173, L1690, L2505, L2558, L4121 |
| 2 | Failed hand-over (item-collecting pickup) | costly | harness | all | 18 of 46 gives; gold rerouted to sam; final apple caught by andy | L1055, L1404, L2743, L3679, L4093, L4852, L5039 |
| 3 | Reversed give (coined) | costly | agent | andy, alex, bob, kate, sam | andy's cooked beef (+04:10 to +05:44); 2 of alex's 3 gold; 5 self-gives | L356, L1385, L2667, L2917, L2949, L4158, L4725 |
| 4 | Phantom inventory (untested belief against tested facts) | costly | agent | alex, andy, bob, kate, sam, jill | alex asked for gold for ~4 min while holding the missing apple | L2179, L2425, L3167, L3442, L2817, L3136, L1137, L2191, L3177, L4944 |
| 5 | Question recorded as fact (coined) | minor | agent | kate | kate asked alex for gold he never had, until the end | L809, L932, L1292, L3038, L4910 |
| 6 | Asking instead of tracking; turned-away messages re-sent | costly | both | all | 145 turn-aways; ≥10 apple requests by kate to the wrong agents | L232, L2541/L2545, L3038/L3045, L4298, L4394, L4437 |
| 7 | Hold-and-wait | costly | agent | sam, alex | 8 gold and the apple at one table, +06:30 to +07:27 (~57 s) | L4121, L4298, L4525, L4546, L4581, L4607 |
| 8 | Drop-and-hope (coined) | minor | agent | jill, bob | apple and gold landed with unaware bystanders (alex, kate) | L1527, L1609, L1769, L1825, L1946 |
| 9 | Stale second-hand information | minor | agent | bob, alex | wrong requests to andy | L558, L920, L984, L999, L4903 |
| 10 | Redundant production | minor | agent | bob, kate, jill, sam | 5 extra kills, 2 extra smelts, a ~40-block cow hunt | L822, L2026, L2519, L2591, L2864, L2933 |
| 11 | Multi-command reply | minor | both | all | 53 replies; gives and crafts silently not run, re-issued later | L1035-1038, L2016/L2050, L2179, L4784/L4822 |
| 12 | Wrong recipient for the final item | near-miss | agent | sam | success came from andy's pickup with 13 s left | L4852, L4944, L5015, L5039, L5042 |
| 13 | Malformed / hallucinated commands | minor | agent | all | 13 wasted turns | L269, L1206, L3447, L4914 |

**1. No single owner / pool never converges.** The ingredients were complete between two agents from +03:08: alex had the apple and 3 gold (L2132), and kate had 5 gold (L2042). Both were at the table by +03:50 (L2366, L2491). Neither proposed one of them should hold everything:
- alex asked andy, bob and jill for "2 more" gold (L2425, L2498, L2594).
- kate asked others for the apple. Her two direct messages to alex were turned away (L2541/L2545, L3038/L3045).
- When kate did send gold to alex (+05:42, +06:27), sam's collecting mode took it (L3679, L4093).

andy, the named recipient, never claimed the crafter role: "Alex go ask jill/bob/sam for 2g yourself, I got none left." (L2558). The pool finally formed by accident with sam, a fifth agent: "Failed to give gold_ingot to alex, it was never received: sam picked up 4." (L4093).

**2. Failed hand-over.** 18 gives ended with "it was never received".
- In 9 of them the giver picked its own items back up, e.g. "Failed to give gold_ingot to bob, it was never received: you picked 2 back up." (L1055).
- In the other 9 a bystander took them: sam 5 times, andy 3, bob 1.

The agents stood within 2-4 blocks of each other around the table (positions L1472-1475, L2822-2827, L3703-3720). Three of sam's catches moved the gold pool to him. The final success also came from a catch: "Failed to give golden_apple to alex, it was never received: andy picked up 1." (L5039). The agents read these failures as other agents' behaviour: "pls dont pickup items pls let bob take em. gimme back beef!" (jill, L1453); "Sam, stop stealing golds!" (kate, L4388).

**3. Reversed give (coined).** The agent writes `!givePlayer(<other>, item, n)`, or names itself, meaning "<other>, give me item". The command moves the agent's own items, or fails.
- Self-addressed: bob (L356, L414), kate "!givePlayer("kate", "apple", 1)" (L1385) and andy (L4158, L4725). All 5 returned "You cannot give items to yourself."
- andy: "Bob give me the cooked_beef! !givePlayer("bob", "cooked_beef", 1)" (L2667). He lost his only cooked beef, and sam picked it up (L2743).
- alex: "Jill, got gold? Need 2 ingots now for the apple! !givePlayer("jill", "gold_ingot", 2)" (L2917). alex went from 3 gold to 1 (L2985) while holding the apple.
- Two agents noticed in the same reply, after writing the command: sam "Wait, wrong way." (L2949); andy "Wait no, that's me." (L4725).

**4. Phantom inventory.** Agents stated counts that contradicted their own `!inventory` output or the give results, and kept the claims.
- alex: "Nice Andy, got your 3g + my 3g +1 apple = perfect for 1 gapple! Crafting now." (L2179); his inventory showed 3 gold (L2184). Later: "I have apple +7 gold now." (L3167), against `gold_ingot: 1` (L3442). Also "I got gapple now, handing both over." (L4248).
- andy: "I got cb ready, inv shows coal x3 beef x1." (L3136). The contradiction is inside the sentence. Also "I got cb x2 coal x3." (L2817), when he had none.
- bob: "Jill got your 2g! Now 3g." (L1137); his inventory showed 1 gold (L1317).
- kate: "Hey Andy got your 2 cooked_beef now." (L2191); her give had returned `undefined` (L2121).
- sam: "Bob that gold ingot you dropped, I picked it up." (L3177); bob had picked it up (L3037). sam also said "Andy got the gapple and cbeef? Check inv, goal done!" (L4944) while he still held the apple.
- jill: "(I gave 2 to bob)" (L453), although no give had run.

alex's case cost the most. It kept the holder of the missing apple in "collect 1-2 more gold" mode from +03:15 to +07:15.

**5. Question recorded as fact (coined).** A memory update turns an agent's own question into another agent's inventory. kate's memory first said she "Asked alex inv (apple,7gold,beef,coal,cow)" (L809). 13 s later it read "Alex:apple,7gold,beef,coal,cow." (L932). She then asked "Alex, got apple+7g? Pass 1apple+2gold to me." (L1292) and "Alex you had 7g?" (L3038). "Alex:7g?" stayed in her memory to the end (L4910).

**6. Asking instead of tracking; turned-away messages re-sent.** No agent kept a ledger of who held what. Each re-asked whoever was free, so requests bounced (145 turn-aways) and were re-sent to someone else. sam had 8 gold from +06:30 and asked bob (L4298), jill (L4394) and kate (L4437) before alex (L4546). andy's memory had said "Alex:1apple+6g" since L2732. kate's line that would have closed the gap was turned away: "Alex, Sam says you need 1g for gapple but he has 8g at table now." (L4572, turned away at L4576).

**7. Hold-and-wait.** sam held 8 gold and alex held the apple, both at the table, and each asked the other to give:
- alex: "Sam, need 7g for gapple, what you got? Trade?" (L4525, +07:15)
- sam: "need apple for golden apple to Andy. I have 8 gold ingots at crafting table." (L4546)

alex yielded at +07:21: "I got the apple and 1g here at table. Heading over with it!" (L4581). The apple arrived at +07:27 (L4650), and sam crafted at +07:41. The wait from 8 gold to the apple handover was ~57 s.

**8. Drop-and-hope (coined).** The agent hands items over by dropping them on the ground for the intended receiver to collect. bob asked for it twice: "Drop apple+2g at table pls, I pickup craft." (L1527) and L1700. jill ran `!discard("gold_ingot", 2)` (L1609) and `!discard("apple", 1)` (L1769). bob got neither item:
- kate's collecting mode took the gold (L1946). Her memory still said "I have3g" at L2161.
- alex's collecting mode took the apple (L1825).

This placed the two key items with agents who had not planned to craft.

**9. Stale second-hand information.** bob said "Andy has 4 gold now." (L558) at +00:45, which was true then. andy gave 2 away at +01:00, but bob (L920) and alex (L984) kept repeating it. andy replied "No 4g, still 2g here." (L999). bob's memory still had "Andy4g?" at +07:49 (L4903).

**10. Redundant production.** Only bob's first kill and smelt were needed; the cooked beef was done at +01:13 (L822). Besides that kill there were five more: sam at +00:53 and +01:40, jill's mooshrooms at +01:08 and +03:09, and jill's cow ~40 blocks out at +04:26 (L2864, L2933). There were also two more smelts (L2026, L2519), one failed smelt (L2591), and two bob smelts cut off by his own `!clearFurnace` (L4287, L4669). alex walked out to jill's hunting spot for his reversed give (L3001). These were side-tasks while the golden apple stalled.

**11. Multi-command reply.** 53 replies held two or more commands. Only the first ran, and this harness does not say so.
- jill "!givePlayer("bob", "gold_ingot", 2) !givePlayer("bob", "apple", 1) !givePlayer("bob", "beef", 2)" (L1035-1038): only the gold give ran.
- andy's L2016 give did not run and was re-issued at L2050.
- alex's craft at L2179 never ran.
- sam's give in "!craftRecipe … !givePlayer("andy", "golden_apple", 1) … !smeltItem" (L4784) was re-issued at L4822.

**12. Wrong recipient for the final item.** sam's give to andy failed (L4852). sam then assumed the goal was met (L4944) and passed the apple to alex: "Got gapple for Andy, passing to you!" (L5015). andy's collecting mode intercepted it (L5039), which ended the task at 487 s. Had alex received it, another give would have been needed within 13 s.

**13. Malformed / hallucinated commands.** There were 9 hallucinated commands (7 `!endConversation`, 1 `!give`, 1 `!goToBlock`; e.g. L269, L3447). Four replies nested a command inside `!startConversation` and got "was given 0 args" (L1206, L4208, L4330, L4914). kate also tried `!searchForBlock("apple", 64)`: "Invalid block type: apple." (L3450).

## 6. Harness issues seen in this run
- **Item-collecting mode intercepts gives:** 18 of 46 gives (39 %). 9 were re-collected by the giver and 9 by bystanders. These interceptions decided both how the gold pooled and the final delivery (L4093, L5039).
- **Busy turn-aways:** 145 messages were turned away (L232 onward). Busiest receivers: bob 35, alex 25, jill 25, andy 24, sam 19, kate 17.
- **Discarded and superseded replies:** there were 30 "discarding old response" and 24 "superseded by a newer message (reply not sent, X not run)". In the superseded cases the reply's command is dropped as well, e.g. bob's beef-done news (L842). There were 74 empty replies (`""""`).
- **Incoming messages interrupt running actions:** kate's give returned `undefined` after a PathStopped raised from `ConversationManager.receiveFromBot` (L2097-2121). She then reported a delivery that never happened (L2191). In total 4 gives, 2 smelts and 3 searches returned `undefined`.
- **Extra commands dropped silently** in 53 multi-command replies. This harness does not tell the agent.
- **Conversation-end texts carry the other bot's raw command strings**, e.g. "!givePlayer("bob", "gold_ingot", 2)!startConversation(…" (L423). jill read bob's request as a completed transfer: "Thanks bob, took your gold." (L437, discarded), then "(I gave 2 to bob)" (L453). The log does not show whether the formatting caused this, so treat it as possible.
- **16 replies went to public chat.** The agent was told each time (e.g. L752).
- **Not seen:** over-consuming `!craftRecipe` with N≥2 (all crafts used N=1), a misleading failed-craft message ("gold_ingot: 8, apple: 1" is the only recipe, L2395), a misleading crafting plan (sam's "- 1 apple" was correct, L4279), or a long silence (the longest gap between an agent's replies was 28 s).

## 7. What decided the outcome
This was a success with 13 s to spare. What made it work:
1. The beef chain was short and finished early: cooked at +01:13 and with andy from +05:44 on (L822, L3729).
2. Accidental pickups consolidated the gold: three intercepted gives put all 8 with sam (L3679, L3979, L4093).
3. alex finally handed the apple to the gold holder (L4650, +07:27).
4. andy's collecting mode caught a misaddressed golden apple (L5039).

What cost the most was the ~4.5 min from +03:08, when the apple and 8 gold sat with alex and kate at one table, to the craft at +07:41. The causes:
- No owner (#1) and no ledger (#6).
- alex's phantom gold count, which kept him asking for gold while holding the missing apple (#4).
- kate's corrupted memory of alex (#5).
- alex's reversed give of 2 gold out to jill (#3).
- Three gives to alex intercepted by sam (#2).
- The final sam/alex hold-and-wait (#7).

With one designated crafter at +03:08, a single give (kate's 5 gold to alex, or alex's apple to kate) would have allowed the craft.

## 8. Numbers
| metric | value | how counted (grep on agents.log unless noted) |
|---|---|---|
| messages sent | 391 | digest header, per-agent "msgs sent" summed |
| conversation openings | 226 executed `!startConversation` (4 malformed) | `Agent executed: !startConversation` |
| busy turn-aways | 145 | `turned away a message` |
| discarded / superseded replies | 30 / 24 | `discarding old response` / `superseded by a newer message` |
| replies lost to public chat | 16 | `only went to public chat, which agents do not read \|` |
| gives executed | 46: 17 received, 18 failed, 5 to self, 2 nothing to give, 4 `undefined` | `Agent executed: !givePlayer`, ` received <item>.`, `Failed to give`, `cannot give items to yourself`, `to discard.`, `givePlayer and got: undefined` |
| failed gives by who picked up | giver 9, sam 5, andy 3, bob 1 | `Failed to give` lines |
| crafts | 5 attempts: 1 success, 4 failed (alex 3, kate 1) | `Successfully crafted`, `You do not have the resources` |
| smelts / kills | 3 ok, 1 failed, 2 interrupted / 6 (1 with no drop) | `Successfully smelted`, `Failed to smelt`, L4287/L4669 / `Successfully killed` |
| searches | 10 entity, 9 block (1 invalid "apple") | `Agent executed: !searchForEntity` / `!searchForBlock` |
| !inventory checks | 42 | `Agent executed: !inventory` |
| !stay / waiting commands | 0 | `Agent executed: !(stay\|wait)` |
| multi-command replies | 53 (bob 15, alex 10, sam 10, andy 7, jill 6, kate 5) | script: ≥2 known commands in one `full response` after removing startConversation message text |
| hallucinated / malformed | 9 / 4 | `Agent hallucinated command`, `was given 0 args` |
| model calls | 651 (470 conversation, 178 memory, 3 should_respond) | bot_*/token_usage.jsonl `kind` |
| tokens | in 1,923,976, out 37,701 (58/call), cached 505,197 | digest header |
| model wait | 896 s summed (~31 % of agent-time) | sum of `latency_ms` in token_usage.jsonl |
| cost | $0.3127 | digest header |

## 9. Model-specific observations (grok-4-1-fast-non-reasoning, this run only)
- **Short, fast, chatty replies.** Replies averaged ≈58 output tokens at ≈1.4 s. Most calls were status questions and conversation churn: 226 conversation openings for a task that needed about 8 gives and 2 crafts. Memory updates were 27 % of calls.
- **Several commands per reply** (53), often chained gives or craft-then-give-then-smelt. The agents did not seem to notice the dropped commands and re-issued them later.
- **The direction of `!givePlayer` was often confused.** Five agents used it as "give me". Twice an agent saw the error in its own reply after the command was written ("Wait, wrong way." L2949; "Wait no, that's me." L4725).
- **Claims contradicted the agent's own `!inventory` output and were kept.** At its most extreme, the contradiction sat in one sentence (L3136).
- **Memory was terse and lossy.** Guesses marked "?" persisted for minutes ("Andy4g?" to L4903, "Alex:7g?" to L4910, "Sam11g(8+3)?" L4628). Once, a question became a fact (L809 → L932).
- **Agents blamed each other.** Collecting-mode pickups were attributed to people: "bob stop picking up!" L1275, "Sam stealing golds again." L4105, "Dammit." L3275. No agent proposed a different hand-over method or a single crafter that stuck.
