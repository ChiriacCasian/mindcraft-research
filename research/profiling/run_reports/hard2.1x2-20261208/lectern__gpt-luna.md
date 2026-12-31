# lectern · gpt-luna · 6 agents · timeout

**Run** `hard2.1x2-20261208/20261208-002046_multiagent_crafting_requires_ctable_lectern_0_with_plan__depth_2_num_agents_6_gpt-luna+…` · harness 9f5bce954569 · 505 s (limit 500 s), score 0 · cost $0.1406 · tokens in 1,411,471 / out 79,722 / cached 449,401 (31.8 % of input) · 527 model calls, 0 errors · avg latency 2.47–2.79 s per agent

## 1. Summary
The team held exactly the paper (9) and leather (3) needed, and only 3 planks of spare wood: 3 logs make 12 planks and the recipe needs 9. At +01:03 jill had alex's log as 4 planks. She did not know andy already had a crafting table, because andy's message saying so had been turned away (L291). She crafted a second table from the 4 planks (L606). That left 8 plank-equivalents for a 9-plank recipe. No tree was within 64 blocks (L1609, L3139), so from that moment the lectern could not be made. Nobody saw this. The remaining 7 minutes went on: inventory polling (249 conversation starts, 154 turned away); a phantom "sugar cane / rabbit hide" requirement copied from the crafting plan; a false belief that a lectern needs "one book and four slabs, not a bookshelf" (L1671), which sent slabs and books to bob; and 13 failed gives out of 27, 10 of them picked up by a bystander. At timeout bob had 4 slabs and 2 books. The third book could still be made from scattered paper and leather, but the bookshelf was one plank short (5 of 6), and no bookshelf was ever attempted.

## 2. Task and starting position
Recipe tree (crafting plan L474–490, L1636–1641):
- lectern = 4 slab + 1 bookshelf (crafting table needed)
- slab: 3 planks → 6 slabs (needs a table); bookshelf = 6 planks + 3 book (needs a table)
- book = 3 paper + 1 leather, so 3 books = 9 paper + 3 leather
- planks: 1 log → 4 planks. Total wood: 9 planks = 3 logs (12 planks, 3 spare)

| agent | start (L121–130) |
|---|---|
| andy | oak_log 2, paper 1, crafting_table 1 |
| jill | paper 1, leather 2 |
| bob | paper 3 |
| alex | oak_log 1 |
| kate | paper 1, leather 1 |
| sam | paper 3 |

Totals: 3 logs, 9 paper, 3 leather, 1 table. Nothing was missing (digest header: `missing items: []`), but the margins were 0 paper, 0 leather and 3 planks. Any wasted plank craft over 3 planks made the task impossible unless new wood was found. The crafting plan the agents received listed sugar cane and rabbit hide as missing (see failure mode 3). That was false.

## 3. Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:11 | all | Five agents open a conversation with andy at the same moment. andy is with sam, so 4 are turned away (L194–218) |
| 00:22 | andy→jill | "I have 2 oak logs plus a crafting table" is turned away; jill is busy with alex (L287, L291) |
| 00:27–00:32 | alex→jill | gives his only oak_log to jill, who is not the table holder (L326, L363) |
| 00:44 | sam | states the right book maths: "3 books (9 paper and 3 leather total)" (L441) |
| 00:47–00:59 | kate→sam | leather and then paper; sam becomes the book pool (L499, L564) |
| 00:49 | andy | getCraftingPlan: "missing 3 dark_oak_log, 9 sugar_cane, 12 rabbit_hide" (L474–478) |
| 00:56–00:57 | jill | crafts 4 oak_planks from alex's log (L555) |
| 00:59 | jill | oak_slab fails: "Crafting oak_slab requires a crafting table." (L574) |
| **01:03** | **jill** | **crafts a crafting_table from the 4 planks (L606). Wood drops to 8 of the 9 planks needed** |
| 01:05 | jill | oak_slab fails: no planks (L618). At 01:20 she says "I accidentally used them up" (L705) |
| 01:23–01:28 | bob→sam | 3 paper; sam has 7 paper and 1 leather (L748, L758) |
| 01:53–01:56 | jill→sam | 2 leather; sam has 7 paper and 3 leather (L954, L959) |
| 02:09–02:14 | andy | searches for sugar_cane and rabbit (phantom needs); nothing found (L1072, L1090) |
| 02:11–02:16 | jill→sam | 1 paper; sam has 8 paper and 3 leather. The 9th paper stays with andy (L1083, L1099) |
| 02:17 | bob | getCraftingPlan gives the same phantom list. bob passes it on to andy (L1113–1116, L1165) |
| 02:51–03:02 | andy | log → 4 planks, then 6 oak_slab (L1344, L1402). andy has 1 log + 1 plank left |
| 03:08 | sam | craftRecipe book ×3: "Not enough paper to craft 3, crafted 2." (L1447) |
| 03:35 | alex | searchForBlock oak_log: none within 64 (L1609) |
| 03:42 | alex | false belief: "A lectern needs one book and four slabs, not a bookshelf" (L1671) |
| 03:51–03:56 | andy→bob | 4 slabs (L1738); 04:07–04:12 sam→bob 1 book (L1861) |
| 04:09–04:17 | andy→jill | 1 paper, then 1 plank. alex picks up both (L1897, L1955) |
| 04:26–04:31 | sam→jill | leather; kate picks it up (L2023) |
| 04:42–04:47 | sam→alex | book; andy picks it up (L2127) |
| 05:00–05:17 | andy→alex | book ("too close" L2254, moveAway, received L2306), then 2 slabs (L2339) |
| 05:34–05:39 | bob→andy | 2 slabs back to andy (L2459) |
| 05:28–05:40 | kate→jill | leather: "too close" (L2419), then sam picks it up (L2491) |
| 05:58–06:04 | sam→jill | leather received at last (L2648) |
| 06:47–07:04 | alex→bob | book; kate picks it up (L2959), then passes it to bob (L3036). bob has 2 books |
| 06:54 | andy | last log → 4 planks (L2977). At 07:03 he claims "eight planks" (L3037) |
| 07:11–07:16 | alex→bob | 2 slabs. bob has 4 slabs + 2 books (L3129) |
| 07:13 | bob | "short 2" planks, and counts 3 books (there are 2) (L3097) |
| 07:18 | kate | searchForBlock oak_log: none (L3139) |
| 07:32–08:13 | andy→kate/bob | planks are picked up twice by alex (L3239, L3529); leather goes jill→(sam)→(jill) (L3391, L3511) |
| 08:22 | — | timeout (L3604). Final: bob 4 slab + 2 book; alex 5 planks + 1 paper; sam 2 paper; jill 1 leather + table; andy 2 slab + table; kate empty |

## 4. Behaviour
**No leader, no named crafter until late.** All six agents opened the same way, asking "what do you have" (L186–214). Five of them asked andy at the same instant, and four were turned away. Roles came about by accident:
- sam became the book pool after his correct sum at L441, and kate, bob and jill fed him.
- andy kept the logs and the table.
- jill got alex's log because alex happened to be talking to her (L326).
- bob named himself crafter only at +03:47 ("Could you give me the four oak slabs", L1689), and he did so on alex's false recipe.
- jill also offered to craft (L2979: "I can craft it once gathered").
- kate made the only explicit consolidation request, at +06:45: pass "your book and slabs to Bob so he can combine supplies" (L2921).
Nobody ever said "send everything to the agent with the table".

**Communication was inventory polling.** There were 249 executed `!startConversation`, 27 gives and 8 crafts. 154 conversation attempts (62 %) were turned away by a busy recipient. Each agent turned away 22–29 attempts. 65 replies in progress were discarded when a newer message arrived, and another 21 replies were never delivered. Most conversations lasted a single exchange. A typical turn answered one agent and in the same reply opened a conversation with a different one, e.g. kate to bob, which then goes to alex (L341). The memories fill with "X was busy, retry later" (e.g. L1028, L2443) rather than a ledger of who holds what. Holdings were asked again and again: andy announced his 2 oak logs and 1 paper in at least 6 conversations (L674, L790, L924, L1174, L1222, L1274).

**Why jill wasted the planks.** Her reasoning was local and step by step: "I can make the slabs from the oak log" (L547). Then, after the table error: "I need a crafting table first, then I can make the slabs." (L590). She did not ask whether anyone already had a table. andy's message with that fact had been turned away (L287→L291). She noticed the cost at once: "Looks like crafting the table used up some planks." (L635). She later called it an accident (L705). No one recomputed the wood budget afterwards. bob's memory recorded the fact correctly (L956: "Jill used it making a crafting table and ran out of planks") but never turned it into "we are now one plank short".

**How items moved.** 14 gives succeeded:
- Book inputs all went to sam early (6 gives, +00:30–02:16), and that part worked except for andy's single paper.
- After alex's "one book and four slabs" claim, slabs and books moved: andy→bob (4 slabs), sam→bob (book), sam→alex (picked up by andy)→alex, andy→alex (2 slabs), bob→andy (2 slabs), alex→bob (book, picked up by kate)→bob, alex→bob (2 slabs).
- From +04:09 most gives failed. Bystanders standing next to the receiver picked the items up (10 cases), or the giver was "too close" (3).
Givers read the failure messages and named the interceptor correctly (L1921, L2045, L2162, L2992, L3261). They retried after `!moveAway` (L2260, L3473). andy proposed a "direct handoff so nothing else gets intercepted" (L1994). The interceptions kept happening because all six agents stood in a cluster around x=-10..-5.

**Searching.** andy searched for sugar_cane and rabbits because of the phantom plan (L1066, L1084). alex (L1601) and kate (L3132) searched for oak_log because they correctly sensed wood was short. bob (L1484) and alex (L1623, radius 128) also tried, but their replies were discarded before the command ran. Nothing was found within 64 blocks.

**Beliefs vs truth at the end.** Several agents believed andy had eight planks (true: 4, then 2), and bob believed there were three books (true: 2). Kate and jill thought both 1 paper and 1 leather were still missing (true: only 1 paper, before the 2-book craft). The binding constraint (5 of 6 planks) was never stated.

## 5. Failure modes
| # | failure mode | severity | cause | agents | time / resources lost | evidence |
|---|---|---|---|---|---|---|
| 1 | duplicate crafting table (wasteful duplicate craft) | fatal | agent (turned-away info contributed) | jill | 4 planks; the task became impossible at +01:03 | L287, L291, L574, L590, L606, L705 |
| 2 | no single owner / pool never converges | costly | agent | all | items ended with 5 holders; the 3rd book and bookshelf were never attempted | L326, L1689, L2921, L2979, final inventories |
| 3 | false or phantom requirement (sugar cane / rabbit hide from the plan) | costly | both | andy, bob, sam | 2 searches, 28 replies quoting it, 5 plan calls | L474–478, L532, L1066–1090, L1165, L3321 |
| 4 | false requirement: "one book and four slabs, not a bookshelf" | costly | agent | alex → bob, andy | about 6 gives of slabs and books moved to bob/alex; the pool split | L1671, L1689, L1787, L1818, L2627 |
| 5 | failed hand-over (bystander pick-up / too close) | costly | harness | all | 13 of 27 gives failed; about 4 min of retries | L1897, L1955, L2023, L2127, L2254, L2491, L2959, L3239, L3391, L3511, L3529 |
| 6 | items passed back and forth | costly | both | andy, bob, alex, sam, kate, jill | slabs andy→bob→andy, andy→alex→bob; leather moved 5 times | L1738, L2339, L2459, L3116, L2023, L2491, L3391, L3511 |
| 7 | asking instead of tracking | costly | agent | all | 249 conversation starts for 14 transfers | L186–214, L674, L1174, L1274 |
| 8 | turned-away messages re-sent | costly | both | all | 154 turn-aways, 65 discarded replies, 21 undelivered | L194, L291, L1431, L3338 |
| 9 | untested belief: own inventory miscounted ("eight planks") / pick-up denied | costly | agent | andy, alex | masked the wood shortfall during the last 75 s | L2991, L3037, L3082, L3246, L3351 |
| 10 | stale second-hand information / double count | minor | agent | jill, kate, bob, alex | wrong shortfalls repeated, books double-counted | L1553, L2183, L3097, L3192, L3251 |
| 11 | futile search | minor | agent | andy, alex, kate | 4 searches, all empty | L1072, L1090, L1609, L3139 |
| 12 | hallucinated `!endConversation` | minor | unclear | kate, andy, sam, jill | 4 wasted turns | L579, L675, L1030, L1595 |

**1 · Duplicate crafting table (fatal).** jill held alex's 4 planks and tried slabs without a table (L574). She then said "I need a crafting table first, then I can make the slabs." (L590) and crafted one (L606: "Successfully crafted crafting_table"). Her inventory then had no planks (L620). andy had owned a table from the start, and he had told her: "I have 2 oak logs plus a crafting table" (L287). That message was turned away because she was busy with alex (L291). The spare wood was 3 planks and she spent 4. After that, 2 logs (8 planks) remained against 9 needed (6 bookshelf + 3 slab). No tree was found (L1609, L3139). She acknowledged the cost ("I accidentally used them up crafting the table", L705), but no one recomputed whether the recipe was still reachable.

**2 · No single owner / pool never converges.** The first give went to the wrong agent: alex gave his only log to jill "for the wood" (L326), although andy held the table and the other logs. Book inputs gathered at sam, wood stayed with andy, slabs and books moved to bob and alex, and leather went to jill, who had offered to craft (L2979). andy's 9th paper was never sent to sam. andy sent it to jill instead at +04:09 (L1850), and it was picked up by alex (L1897). So sam could only craft 2 books (L1447). At timeout, 5 agents each held part of the remaining inputs.

**3 · Phantom requirement from the crafting plan.** andy's plan said "You are missing the following items: - 3 dark_oak_log - 9 sugar_cane - 12 rabbit_hide" (L474–478) while he held 2 oak logs and 1 paper (L183). He acted on it: "I’m missing sugar cane, rabbit hide, and wood." (L532). He searched (L1072: "Could not find any sugar_cane in 64 blocks."; L1090 rabbit). bob's plan said the same (L1113–1116), and he told andy: "The plan says we need 3 logs, 9 sugar cane, and 12 rabbit hide total" (L1165). sam had already crafted books, yet repeated it at +07:53: "the crafting plan needs 3 logs, 9 sugar cane, and 12 rabbit hide" (L3352). 28 sent replies mention sugar cane or rabbit (andy 15, bob 8, sam 4, alex 1).

**4 · False requirement "one book and four slabs".** alex: "A lectern needs one book and four slabs, not a bookshelf" (L1671). bob then asked for the slabs (L1689) and got them from andy (L1738). alex repeated "The remaining materials are four slabs and one book" (L1787), and bob asked sam for a book "so I can craft the lectern" (L1818), which he received (L1861). alex held on to the belief: "no leather is needed if we use Sam’s book" (L2627). This happened although he had stated the correct recipe at L2503.

**5 · Failed hand-over.** "Failed to give paper to jill, it was never received: alex picked up 1." (L1897). The same pattern happened 9 more times. alex picked up 4 times (L1897, L1955, L3239, L3529), kate 2, sam 2, andy 1, jill 1. "Failed to give book to alex, too close." (L2254) happened 3 times. 13 of 27 executed gives failed (48 %). From andy's give at +04:11 to the end, 13 of 19 executed gives failed.

**6 · Items passed back and forth.** Slabs went andy→bob (L1738), then andy→alex (L2339), then bob→andy (L2459), then alex→bob (L3116). bob gave 2 slabs back to andy "to finish the lectern" (L2433), and andy had already given his 2 to alex. Leather went sam→jill (picked up by kate, L2023), then kate→jill (picked up by sam, L2491), then sam→jill (L2648), then jill→bob (picked up by sam, L3391), then sam→bob (picked up by jill, L3511). It ended where it was at +06:04.

**7 · Asking instead of tracking.** Almost every reply asks someone what they have. andy writes "I have 2 oak logs and 1 paper" again at +02:26 (L1174), +02:34 (L1222) and +02:42 (L1274), and each time asks the same question. No agent keeps a holdings table in memory. The memories record who was busy (e.g. L2443 "Retry busy players later").

**8 · Turned-away messages re-sent.** 154 of 249 conversation starts were turned away. The most damaging one was L291, which hid the existing table from jill (mode 1). Discards also removed useful actions. alex's `!inventory`, which would have shown his planks, was discarded: "received new message while generating, discarding old response: !inventory" (L3338). jill's `!getCraftingPlan` was not run (L1431).

**9 · Untested belief about own inventory.** andy's inventory after his last log craft was oak_planks 4 (L2991). He then said "I’ve got eight planks and two slabs now." (L3037), and again at L3082. jill turned this into "Andy has eight planks and two slabs, so the planks and all four slabs are covered." (L3251). That hid the wood shortfall bob had just found (L3097). alex had picked up andy's planks (inventory 3 planks at L3246, 5 at L3564), yet told kate "I don't have Andy's planks; Jill says Andy has eight." (L3351).

**10 · Stale second-hand information / double count.** kate: "so we still need 1 paper, 1 leather, and 6 planks" (L1553). In fact leather was complete. jill and kate repeated it (L1643, L1656, L1747). kate asked andy for "the four slabs" a minute after he had given them to bob (L2183). bob: "Books are covered now too: my 2 plus Alex’s delivered book." (L3097). Alex's book was one of bob's 2. Later bob said "We have the three books and enough slabs." (L3192).

**11 · Futile search.** Two searches chased phantom items (L1072, L1090). Two chased the real wood gap (L1609, L3139). All were empty within 64 blocks, and the wider 128-block search was discarded before it ran (L1623).

**12 · Hallucinated `!endConversation`.** Four agents emitted it ("Agent hallucinated command: !endConversation", L579, L675, L1030, L1595). The busy auto-reply text the agents receive contains `!endConversation("…")` (e.g. L249), which may be where they picked it up. andy then noted it in memory as unsupported (L1137).

## 6. Harness issues seen in this run
- **Bystander pick-up during gives**: 10 gives lost to an agent standing next to the receiver (mode 5). The picker does not seem to learn about it: alex's item_collecting reported "Picked up 0 items." (L1886) just before his inventory gained the paper (L1917).
- **"too close" give failure**: 3 times (L2254, L2419, L3456).
- **Crafting plan ignores held items**: it lists sugar cane and rabbit hide although the agent itself holds paper (andy L474–485 with 1 paper; sam L1756–1765 with 2 paper), and teammates hold the rest. It picked dark_oak while andy held oak logs (L476).
- **Message loss machinery**: 154 busy turn-aways, 65 discarded replies, 19 replies superseded ("reply not sent, !X not run", e.g. L1431, L3289), 2 replies sent to public chat after the conversation ended (L904, L987).
- Not seen: craft over-consumption (sam's book craft used 6 paper and 2 leather for 2 books, L1454), a misleading failed-craft variant (L618 named the right recipe), or an agent going silent.

## 7. What decided the outcome
Chain: andy's table announcement was turned away (L291). Then alex gave his log to a non-crafter (L326). jill hit "requires a crafting table" and crafted her own (L606), spending 4 of the 3 spare planks. That left 8 plank-equivalents for a 9-plank recipe. Searches found no trees within 64 blocks (L1609, L3139). The bookshelf (6 planks) could not be built after the slab craft (L1402) left 5 plank-equivalents. Agents never computed a wood budget. The phantom plan (sugar cane, rabbit hide), the "one book" belief, andy's "eight planks", and 13 failed gives kept them busy with the wrong questions until the timeout at +08:22. Even with perfect coordination after +01:03, the run could not succeed. Before it, a single "send the planks to andy, who has the table" would have kept the margin.

## 8. Numbers
| metric | value | how counted (raw agents.log) |
|---|---|---|
| model replies | 398 (70 empty) | `full response to`; empty = `""""` |
| conversations started | 249 | `Agent executed: !startConversation` |
| busy turn-aways | 154 | `turned away a message` (header's 217 "busy auto-replies" counts differently) |
| discarded replies | 65 | `discarding old response` |
| undelivered replies | 21 (19 superseded, 2 conv. ended) | `undelivered message to` |
| gives (failed) | 27 (13: 10 picked up, 3 too close); 14 received | `Agent executed: !givePlayer`, `Failed to give`, `<x> received <item>.` |
| crafts (failed) | 8 (2 failed, 1 partial 2/3 books) | `Agent executed: !craftRecipe`; L574, L618, L1447 |
| crafting plans | 5 run (andy 2, bob 1, sam 2) + 2 not run | `Agent executed: !getCraftingPlan`; L1431, L2384 |
| searches | 4 run, all empty (+2 discarded) | `Agent executed: !searchFor*`, `Could not find any` |
| !stay / waiting | 0 | `Agent executed: !(stay|wait)` |
| other | !inventory 6, !moveAway 2, !goToPlayer 1, hallucinated 4 | `Agent executed:`; `Agent hallucinated command` |
| model calls / tokens / cost | 527 / in 1.41 M, out 79.7 k, cached 449 k / $0.1406 | digest header |

## 9. Model-specific observations (gpt-luna, this run only)
- Fast and cheap turns (2.5–2.8 s, about $0.0003 per call). The agents were never idle and never used `!stay`. They filled the time with conversation starts: about 9 per agent per minute.
- Replies were short and almost always ended in a new `!startConversation` to a third party. This was true even when the agent was answering someone, which kept conversations at one exchange.
- The agents copied tool output verbatim and relayed it as fact. That includes the plan's sugar cane and rabbit hide, which three agents repeated for over 5 minutes, after books had already been crafted.
- They stated numbers with confidence and without checking: "eight planks" (L3037), "three books" (L3192), "I don't have Andy's planks" (L3351). When surprised, they did check with `!inventory` (L635, L2207, L3411), and andy corrected himself ("I’ve got two planks after all.", L3427).
- They read failure messages well. Each intercepted give was reported with the right interceptor's name, and "too close" was answered with `!moveAway`.
- They did not do global planning. No agent ever wrote out the full ingredient budget against total holdings, apart from sam's book maths (L441) and bob's wood shortfall (L3097). Nobody connected jill's table to that shortfall.
