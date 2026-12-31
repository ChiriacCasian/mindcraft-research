# spectral_arrow · gpt-luna · 6 agents · successful

Run folder: `hard2.0x2-crafting-20261207/20261207-195633_multiagent_crafting_requires_ctable_spectral_arrow_1_with_plan__depth_1_num_agents_6_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna` · harness 09def9f50aa1 · **386 s of 500 s** (score 1, L2580) · cost **$0.0964** · tokens in 995,344 / out 53,226 / cached 330,405 (33 % of input) · **376 model calls** · avg latency per agent: andy 5.53 s, jill 2.81, bob 2.83, alex 2.50, kate 2.50, sam 2.62 (call-weighted ≈3.07 s; ≈1,150 s of model time across 6 agents, about half of the 2,316 agent-seconds in the run).

## Summary
Every ingredient and the crafting table were in the team's starting inventories, so nothing had to be gathered. Even so, the team took 6 min 22 s. For the first 92 s no item moved. All five non-andy agents opened with andy at once, four called themselves the coordinator, and 112 messages were turned away by busy agents during the run. Each agent ran `!getCraftingPlan` on its own inventory and trusted its "missing" list, which sent agents searching for gravel, chickens and oak logs, all of which failed. Items went to whoever asked for them, so two collection points formed (kate and bob). The feather made a round trip bob→kate→bob, and kate held the last glowstone dust for about 2 min while she asked everyone else for one. bob ended up with all ingredients at +05:18, but his first craft failed because andy's crafting table had been forgotten since +00:13. It arrived at +05:43, and bob crafted the arrows at +06:04 and 2 spectral arrows at +06:22, with 114 s to spare.

## Task and starting position
Target: 1 spectral_arrow, crafting table required (L3). Recipe tree as the crafting plans show it (L486-489, L2260-2261):
- 4 glowstone_dust + 1 arrow -> 2 spectral_arrow (3x3, needs crafting table)
- 1 flint + 1 stick + 1 feather -> 4 arrow (needs crafting table, L2278)
- (only if no stick is held) 1 oak_log -> 4 planks, 2 planks -> 4 sticks

| agent | start inventory | role in recipe |
|---|---|---|
| andy (0) | glowstone_dust 1, flint 1, crafting_table 1 | dust, flint, table (blocked from !getCraftingPlan) |
| jill (1) | glowstone_dust 1, stick 1 | dust, stick |
| bob (2) | glowstone_dust 1, feather 1 | dust, feather (became crafter) |
| alex (3) | nothing | none (blocked from !getCraftingPlan) |
| kate (4) | glowstone_dust 1 | dust |
| sam (5) | nothing | none |

Nothing was truly missing (header L3: `missing items: []`). The 4 dust were spread over 4 agents, and the arrow parts and the table over 3 agents. With bob as crafter, the minimum was 6 gives (andy 3, jill 2, kate 1). The team made 10.

## Timeline
| time | agent | event |
|---|---|---|
| +00:11 | alex, kate, bob, sam, jill | all open !startConversation with andy; alex gets through, 4 are turned away (L193, L201, L207, L213) |
| +00:13 | andy | tells alex "I’ve got 1 glowstone dust, flint, and a crafting table." (L225) |
| +00:16-00:50 | all | round-robin of "what do you have" questions, mostly turned away (L245-L505) |
| +00:48 | kate | !getCraftingPlan: missing 3 dust, flint, oak_log, feather (L477-482) |
| +00:52 | kate -> sam | asks sam to look for a feather (L510); sam starts hunting chickens (L526) |
| +00:58 | bob | "Spectral arrows need 4 arrows and 1 glowstone dust." (L538); his plan also lists oak_log (L544) |
| +00:59 | andy | "our glowstone total is 3" (L555); true total is 4 |
| +01:15-01:29 | alex, bob | gravel searches: none in 128 / 64 blocks (L667, L750); andy holds the flint |
| +01:32 | sam | chicken killed, "Picked up 0 items." (L756) |
| +01:39 | kate -> bob | **first hand-over**: 1 dust (L806, received L833) |
| +02:30 | sam | 2nd chicken: raw chicken, no feather (L1148) |
| +02:38 | bob -> kate | feather, at kate's request (L1179, L1201, L1221) |
| +02:56 / +03:05 | jill -> kate | stick (L1322, L1369), dust (L1389, L1407); kate = feather, stick, 1 dust (L1416) |
| +03:10 / +03:18 | andy -> bob | flint (L1425, L1452), dust (L1471, L1489); bob = 3 dust + flint (L1503) |
| +03:29 | bob | "I need the feather back to craft the arrow." (L1573) |
| +03:33 | kate -> bob | feather back (L1590, L1608) |
| +03:48-04:04 | sam | promises bob a log (L1691); oak_log search fails (L1794) |
| +04:20 | kate -> bob | stick (L1882, L1910); bob = 3 dust, flint, feather, stick (L1915) |
| +04:25-05:11 | kate, bob, all | search for "one more dust" while kate holds one (L1918, L1983, L2024, L2084, L2104, L2131) |
| +04:42-04:48 | andy | oak_log search, 128 blocks, none (L2010, L2040); stick already delivered |
| +05:14 | kate -> bob | last dust (L2170, L2188); bob has 4 dust (L2201) |
| +05:18 | bob | still says "I’m still one glowstone dust short." (L2189); !inventory at +05:24 shows 4 (L2219) |
| +05:31 | bob | plan: "You have all items required to craft this item!" (L2257) |
| +05:33 | bob | !craftRecipe arrow -> "Crafting arrow requires a crafting table." (L2278) |
| +05:41 | andy -> bob | crafting_table (L2319, L2332) |
| +06:02 / +06:04 | bob | places table (L2441); crafts 4 arrows (L2461, L2480) |
| +06:13 | jill | "Looks like we’ll need to get another from the Nether" (L2514): out of date |
| +06:22 | bob | "Successfully crafted spectral_arrow, you now have 2 spectral_arrow." (L2579), task success (L2581) |

## Behaviour
**Leadership and plan.** No agent led. In their first messages kate, bob and sam each called themselves the coordinator ("I'm coordinating spectral arrows", L189; "I’m coordinating ingredients", L197; "I’m coordinating materials", L203), and all five sent to andy first. No agent proposed a crafter. bob became the crafter by accumulation. andy gave him flint and dust because bob asked andy directly (L1350 -> L1425, L1471). kate, meanwhile, asked bob for his feather (L1179) and jill for the stick and dust (L1281), so a second pile formed with her. The split was resolved only when bob asked for "the feather back" (L1573) and kate later forwarded the stick (L1882) and her dust (L2170).

**Communication pattern.** 277 agent-written messages, 112 busy turn-aways, 54 discarded replies. 191 of 290 replies contain a `!startConversation`. Agents usually answered a partner by opening a conversation with a third agent. The current partner then got the text plus an automatic `!endConversation` (47 such auto-ends; e.g. L57, L84, L92). Most conversations therefore lasted one exchange, and the same question went round the team again and again. 56 messages ask some form of "do you have an arrow", though no agent ever held one. Each agent was turned away as a requester 11-24 times (kate 24, jill 22, alex 21).

**Why agents searched.** The searches came from the crafting plans, not from any real shortage. kate's plan listed feather, flint and oak_log as missing (L479-481), so she told sam "Please look for a feather and tell me what you find." (L510). Bob already had one. jill had tried to tell sam "bob has a feather and 1 dust." (L454), but sam turned the message away (L462). sam then spent +00:55 to +03:04 on four chicken attacks and got no feather (L756, L1148, L1378). jill decided to look for gravel (L621), and alex (L658) and bob (L742) both searched for it while andy still held the flint. bob's second plan listed oak_log (L1312), so he asked for a log (L1573, L1667) while kate held jill's stick. sam promised one (L1691), and both sam (L1794) and andy (L2040) searched in vain.

**Belief vs truth.** Agents reported counts they had heard, not counts they had checked. bob said "I’ve got 3 glowstone dust and a feather." at +02:09 (L1006) when his inventory held 2 (L851). He also said "Kate’s glowstone dust should bring us to four total." (L957) and asked andy for "the arrow you mentioned" (L893), though andy never had one. Only 2 `!inventory` calls happened in the whole run (andy L1775, bob L2215). bob checked only after he had said for minutes that he was "one short".

**Item flow.** 10 gives, all successful: kate->bob dust; bob->kate feather; jill->kate stick, dust; andy->bob flint, dust; kate->bob feather, stick, dust; andy->bob crafting_table. 4 of these were relays caused by the second pile at kate.

## Failure modes
| # | failure mode | severity | cause | agents | time / resources lost | evidence |
|---|---|---|---|---|---|---|
| 1 | no single owner / pool never converges | costly | agent | all | 92 s before first give; two piles until +05:16; 4 extra gives | L189-213, L1179, L1281, L1350, L1573 |
| 2 | turned-away messages re-sent (conversation churn) | costly | both | all | 112 turn-aways, 47 auto-ends; most of the first 1.5 min | L193-213, L245, L263, L57, L84 |
| 3 | false or phantom requirement (plan from own inventory) | costly | both | kate, bob, sam, andy, alex | drove all 8 searches / 4 attacks; 62 messages about logs | L479-481, L510, L544, L1312, L1524, L1573 |
| 4 | futile search | minor | agent | sam, alex, bob, andy | sam ≈2 min on chickens; 4/4 block searches empty | L756, L1148, L1378, L667, L750, L1794, L2040 |
| 5 | stale second-hand information / miscounts | costly | agent | andy, bob, alex, jill, sam | wrong dust counts throughout; "one more dust" kept circulating after +05:18 | L555, L957, L1006, L893, L2224, L2391, L2514 |
| 6 | hold-and-wait (holding the missing unit) | costly | agent | kate | ≈50 s (+04:25 -> +05:16) with bob one dust short | L1416, L1918, L1980, L2104, L2131, L2170 |
| 7 | items passed back and forth | minor | agent | bob, kate, jill | feather round trip; stick and dust relayed via kate (4 extra gives) | L1201, L1590, L1322, L1882, L1389, L2170 |
| 8 | forgotten crafting table (untested belief) | costly | both | bob, andy, all | ≈31 s (+05:33 fail -> +06:04 arrows) | L225, L2257, L2278, L2287, L2319 |
| 9 | received item not noticed | minor | agent | bob | ≈13 s asking for dust he already had | L2189, L2201, L2219 |
| 10 | discarded / superseded replies with actions | minor | harness | andy, bob, sam, alex | flint give delayed 18 s; a craft and two searches dropped | L1398, L1425, L2411, L595, L1223 |
| 11 | hallucinated command / false memory | minor | agent | jill, kate, sam | none material | L1598, L2248, L2297, L2286 |

**1. No single owner / pool never converges.** Five agents opened at once, and none proposed a crafter. Each gave to whoever asked. kate asked bob "Can you pass me the feather when you can?" (L1179) and jill "Can you share the stick and dust?" (L1281). Both complied. andy gave flint and dust to bob (L1425, L1471) because bob was the one asking him (L1350). By +03:22 bob held 3 dust + flint (L1503) and kate held feather + stick + 1 dust (L1416). Neither could craft. The split cost the time until +05:16, when kate's last dust reached bob.

**2. Turned-away messages re-sent.** The first round shows the pattern: "andy busy: in a conversation with alex, turned away a message from kate" (L193), and the same for bob, sam and jill (L201-213). Each rejected agent then went to the next teammate and hit the next busy agent (L245, L263, L274, L294, L300). The harness causes the turn-aways. The agents add to the churn by answering with `!startConversation` to a third party, which ends the current talk. For example, alex replied to andy and started jill in the same reply, and andy got "...!endConversation("andy")" (L57).

**3. False or phantom requirement.** `!getCraftingPlan` counts only the caller's inventory. kate's plan said "- 1 flint", "- 1 oak_log", "- 1 feather" (L480-482). bob's said "- 1 oak_log" (L544, again L1312 after he had given the feather away). sam's (empty inventory) listed everything (L1522-1525). The agents treated these lists as team-wide shortages. kate asked sam to find a feather (L510). bob asked andy for "flint, an oak log, a feather, and 2 more glowstone dust" (L1350). andy asked bob "Have you got the feather and oak log yet?" (L1513). Only jill's plan, made while she held the stick, avoided the log (L1024-1032). Even then she asked for flint and a feather as if nobody had them (L1046).

**4. Futile search.** sam: "I’ll look for a chicken to get a feather." (L526), then "Picked up 0 items." (L756), then two kills that dropped only raw chicken (L1148, L1378). Gravel: "Could not find any gravel in 128 blocks." (L667) and in 64 blocks (L750). Oak log: "Could not find any oak_log in 64 blocks." (L1794) and in 128 blocks (L2040). All searched items (flint, feather, stick) were in teammates' inventories. Searches ran beside the chat, so their direct time cost was small. They did keep sam busy for about 2 min and fed more wrong beliefs (#5).

**5. Stale second-hand information / miscounts.** andy at +00:59: "I don’t have an arrow, and our glowstone total is 3" (L555), when the true total was 4. bob at +02:01: "Kate’s glowstone dust should bring us to four total." (L957); at +02:09: "I’ve got 3 glowstone dust and a feather." (L1006). His inventory showed 2 (L851). bob at +01:52: "Andy, can you share the arrow you mentioned?" (L893); no arrow existed. After bob had 4 dust (L2201, +05:18), the message "Bob needs one more glowstone dust" kept circulating from sam (L2224, L2310), jill (L2391) and andy (L2232). At +06:13 jill said "Looks like we’ll need to get another from the Nether" (L2514), nine seconds after bob had crafted the arrows.

**6. Hold-and-wait (holding the missing unit).** From +03:09 kate held the dust jill had given her (L1416). From +04:25 bob had every arrow part plus 3 dust (L1915). kate meanwhile asked jill "Do you have any glowstone dust to help reach four?" (L1918), alex (L2024), andy (L2104) and jill again (L2131). A discarded draft shows she knew: "I have one glowstone dust—how much do we still need?" (L1980). She gave it at +05:14 (L2170) after another round of turn-aways. No other spare dust existed, so the run depended on her giving it. This was the main cause of the delay between +04:25 and +05:16.

**7. Items passed back and forth.** The feather went bob -> kate (L1201, "I’ll pass you the feather so we can share materials.") and back kate -> bob (L1590) after bob said "I need the feather back to craft the arrow." (L1573). jill's stick and dust went to kate (L1322, L1389) and then on to bob (L1882, L2170). That made 4 gives more than needed.

**8. Forgotten crafting table.** andy mentioned the table at +00:13 (L225), and alex passed it on (L238, L290). After +01:00 nobody planned for it. bob's plan at +05:31 said "You have all items required to craft this item!" (L2257) with no table in his inventory (L2218-2222). His craft then failed: "Crafting arrow requires a crafting table." (L2278). bob asked "Do you have a crafting table nearby?" (L2287), andy gave it (L2319), and bob placed it (L2441) and crafted at +06:04 (L2461). Cause: both. The plan text does not mention the table, and nobody re-checked the requirement the team had heard at the start.

**9. Received item not noticed.** kate's dust arrived at +05:16 (L2188, L2201). bob still told jill "I’m still one glowstone dust short." (L2189) and only learned otherwise from `!inventory` at +05:24 (L2219). His next reply was "I’ve got enough after all" (L2271).

**10. Discarded / superseded replies with actions.** Of 54 discarded replies, 4 carried actions. andy's "I’ve got one flint. I’ll pass it to you. !givePlayer("bob", "flint", 1)" was discarded (L1398) and re-issued 18 s later (L1425). bob's "I’ll craft the arrows, then the spectral arrows." with `!craftRecipe("arrow", 1)` was discarded at +05:59 (L2411). His next reply placed the table instead (L2426). sam's search (L1973) and alex's search (L948) were also discarded. 7 replies were dropped as superseded with their command not run, e.g. sam's "(reply not sent, !attack not run)" (L595, again L1223).

**11. Hallucinated command / false memory.** jill, kate and sam each sent `!endConversation` as their command, which does not exist: "Agent hallucinated command: !endConversation" (L1598, L2248, L2297). sam's memory recorded "Sam found/gave him a log" (L2286), but sam never found a log (L1794). Neither had any effect on the outcome.

## Harness issues seen in this run
- **Busy turn-aways**: 112 lines "busy: in a conversation with X, turned away a message from Y" (first at L193). There were also 47 automatic `!endConversation` messages when an agent opened a new conversation while still in one.
- **Discarded replies**: 54 "received new message while generating, discarding old response" lines (andy 14, alex 12, bob 10, jill 9, sam 5, kate 4). 4 contained actions (L948, L1398, L1973, L2411).
- **Superseded replies not delivered and their command not run**: 7 (L595, L723, L800, L1074, L1223, L2073, L2370). 1 reply went to public chat because the conversation had ended (L1734). The agent was told this (L1737).
- **Crafting plan computed from one agent's inventory**: it lists items teammates hold as missing (L478-482, L541-544, L1521-1525).
- **Crafting plan does not mention the crafting table**: "You have all items required" (L2257) while bob had no table (L2218-2222). The next craft failed for lack of one (L2278).
- Not seen: failed gives through bystander pickup (0 "Failed to give"), over-consumption by `!craftRecipe` (the arrow craft used 1 flint, 1 feather and 1 stick for 4 arrows, L2480), misleading "You do not have the resources" messages (0), long reply stalls.

## What decided the outcome
The run succeeded because every item existed from the start and every requested give went through (10/10). It finished in time because three agents eventually aimed their items at bob. andy gave his flint, dust and table to bob, jill's stick and dust reached bob through kate, and kate gave up the last dust at +05:14. Once bob had the dust and the table, he finished in about 40 s (+05:43 table -> +06:22 spectral arrows).

The time went to:
1. Opening churn: 92 s with no give, caused by everyone asking andy, then everyone asking everyone, against 112 turn-aways.
2. Two collection points (kate and bob) and the resulting relays and feather round trip, from +02:38 to +04:20.
3. kate holding the last dust while she asked others for it: about 50 s, from +04:25 to +05:16.
4. The forgotten crafting table: about 31 s, from +05:33 to +06:04.

Phantom requirements from the per-agent crafting plans fed all four, because they kept the team asking for arrows, logs, flint and feathers that already existed. The margin at the end was 114 s.

## Numbers
| metric | value | how counted (grep on raw agents.log) |
|---|---|---|
| messages sent (agent-written) | 277 | `[main] X sending message` lines without `(auto)` |
| auto replies | 159 (112 busy + 47 auto-end) | `(auto)` sending lines, split by text |
| busy turn-aways | 112 | `turned away a message` |
| discarded replies | 54 | `discarding old response` |
| superseded / undelivered replies | 7 / 8 | `superseded by a newer message` / `undelivered message` |
| gives (failed) | 10 (0) | `Agent executed: !givePlayer`, ` received <item>.`, `Failed to give` |
| crafts (failed) | 3 attempts, 2 OK (1 failed: no table) | `Agent executed: !craftRecipe`, `Successfully crafted`, `requires a crafting table` |
| !getCraftingPlan | 6 | `Agent executed: !getCraftingPlan` |
| searches | 4 block (0 found), 4 entity (3 found, 1 interrupted) | `Agent executed: !searchForBlock` / `!searchForEntity` |
| attacks | 4 (0 feathers) | `Agent executed: !attack`, `Picked up` |
| !stay / waiting commands | 0 | `!stay` |
| !inventory | 2 | `Agent executed: !inventory` |
| hallucinated commands | 3 | `hallucinated command` |
| model calls | 376 | digest header |
| tokens | in 995,344 / out 53,226 / cached 330,405 | digest header |
| cost | $0.0964 (bob highest at $0.0189) | digest header |

## Model-specific observations (gpt-luna, this run only)
- Almost every reply was a new `!startConversation` (191 of 290 replies), even in the middle of a conversation. The agent was usually answering one teammate while opening a talk with another, and this ended its own conversations.
- Agents labelled themselves the coordinator in their first messages (L189, L197, L203), but none nominated a crafter or listed who holds what.
- The agents took `!getCraftingPlan` output at face value and turned its "missing" items into searches or requests, without asking whether teammates held them.
- Counts were relayed rather than checked. Glowstone totals drifted (2, 3, "four now") against inventory lines, and only 2 `!inventory` calls were made.
- The agents gave items at once when asked directly (L806, L1201, L1322, L1425, L2319), but rarely gave without being asked. kate held the last dust while she asked others for it.
- Three agents issued a nonexistent `!endConversation` command late in the run (L1598, L2248, L2297).
- Calls were cheap and fast: $0.0964 for 376 calls, 2.5-2.8 s per call for five agents. andy was the outlier at 5.53 s and had the most discarded replies (14).
