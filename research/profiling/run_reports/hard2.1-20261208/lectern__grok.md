# lectern · grok · 3 agents · timeout

**Run:** `hard2.1-20261208/20261208-000312_multiagent_crafting_requires_ctable_lectern_0_with_plan__depth_2_num_agents_3_grok-fast+grok-fast+grok-fast` · **harness** 9f5bce954569 · **duration** 506 s (limit 500 s), score 0 · **cost** $0.114 · **tokens** in 967,385 / out 20,148 / cached 497,568 (51 % of input) · **model calls** 347 (andy 113, jill 120, bob 114, 0 errors) · **avg latency** andy 1.66 s, jill 1.45 s, bob 1.31 s. Time spent waiting on the model was about 188 s (andy), 174 s (jill) and 149 s (bob), so 29-37 % of each agent's wall time.

## 1. Summary
The team had exactly the materials for one lectern: 3 oak logs, 9 paper and 3 leather, which make exactly 3 books. At +01:39 jill ran `!craftRecipe("book", 3)` with 6 paper. Only one book reached her inventory. The ingredients of the second book (3 paper, 1 leather) stayed stuck in her 2x2 crafting grid, but the result line still said "You now have 2 book" (L521, L531). From +01:41 on, at most 2 usable books could ever exist, so the lectern could not be made. Nobody found this out. jill's `!inventory` and crafting plan kept counting the stuck items, so she tried 15 gives of paper and leather she did not have, and andy waited for them. On top of this, the crafting plan said "dark_oak_log, sugar_cane, rabbit_hide" were missing. That sent the team on 7 useless block searches and a cow hunt, and kept "we need dark oak" alive to the end. Even the parts that did exist moved slowly between agents: planks and books went back and forth, and slabs crafted at +04:53 reached the crafter only at +07:42. At timeout andy held 2 books, 4 slabs and 6 planks, one book short of the bookshelf.

## 2. Task and starting position
- **Target:** 1 lectern; a crafting table is needed. The tree as the log shows it (L126-L133, L267): lectern = 4 wooden slabs + 1 bookshelf; bookshelf = 6 planks + 3 books; book = 3 paper + 1 leather; slabs: 3 planks → 6 slabs; planks: 1 log → 4 planks.
- **Start** (L57-L65): andy {oak_log 3, paper 1, crafting_table 1}; jill {paper 2, leather 3}; bob {paper 6}.
- **What was really needed:** 9 planks (6 for the bookshelf, 3 for slabs), and 3 logs give 12. All 9 paper and all 3 leather. Nothing had to be gathered; it only had to be pooled and crafted (task header: `missing items: []`).
- **What the agents were told:** andy's plan, computed from his own inventory, listed "3 dark_oak_log / 9 sugar_cane / 12 rabbit_hide" as missing (L119-L122), with "Note: Any varient of wood can be used for this recipe." (L134). jill's and bob's first `!getCraftingPlan` never ran (their self-prompt loop stopped, raw L109/L113). bob then wrote the recipe from memory as "Lectern needs 1 slab + 4 bookshelves" (L148).

## 3. Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:12 | all | Each sends `!getCraftingPlan` + `!startConversation` in one reply; the second command does not run (L108, L112, L116). andy's plan lists phantom dark oak, sugar cane and rabbit hide (L119-L122). |
| 00:16-00:27 | all | Conversations collide; 4 busy turn-aways (L152, L160, L180, L196). |
| 00:30 | jill | Searches sugar_cane within 64 blocks: none (L214). |
| 00:39 | andy | Crafts 12 oak_planks from all 3 logs (L266, L270). |
| 00:51 | bob→jill | 2 paper (L306-L321). |
| 01:02 | jill→andy | 1 paper. This is the wrong direction: jill will craft the books (L359, L376). |
| 01:04-01:07 | bob | Searches dark_oak_log and sugar_cane: none (L374, L384). |
| 01:31 | bob→jill | 3 paper; jill now has 6 paper and 3 leather (L474, L492). |
| 01:33 | andy | Places crafting_table at (-5,-60,-4) (L495). |
| **01:39** | jill | `!craftRecipe("book", 3)`: the tool says "crafted 2", but the tracker shows paper -6, leather -2, book +1 (L521, L531). **The lectern is impossible from here on.** |
| 02:00 | andy→bob | All 12 oak_planks go to bob, away from the table holder and future book crafter (L631-L646). |
| 02:00 | jill | `!getCraftingPlan` counts the stuck items as hers: it lists only "3 dark_oak_log" missing and one book still to craft (L619-L627). |
| 02:08 | jill | First phantom give: "You do not have any paper to discard." (L664). 14 more follow up to +07:38. |
| 02:10 | jill→andy | 1 leather (real, L682-L706). |
| 02:27 | andy | Book fails: has 2 paper (L768). |
| 02:37 / 02:45 | bob→andy, andy | 1 paper, then andy crafts a book (L806-L824, L847). The team now has its 2nd and last usable book. |
| 02:47 | andy | Bookshelf fails: 1 book, 0 planks (L867). |
| 03:22 | bob→jill | 6 planks (L1020-L1040). |
| 03:58 | jill | `!craftRecipe("book", 1)` fails although her `!inventory` lists paper 3 and leather 1 (L1256 vs L1119-L1121). |
| 04:53 | bob | Crafts 12 oak_slab (L1519). |
| 05:27-07:14 | andy | Leaves the table to hunt cows and rabbits for leather. He kills a cow; jill picks up 3 beef; no leather appears (L1689, L1767, L1991, L2206). |
| 05:53 | jill→andy | 1 book; andy now has 2 (L1760, L1773). |
| 05:57 | bob→andy | 4 slabs. jill's item-collecting mode picks them up (L1782, L1786). |
| 06:54 | jill→bob | Returns the 4 slabs (L2060-L2091). |
| 07:26 | andy→jill | andy gives his 2 books to jill (L2231, L2244-L2267). |
| 07:34 | jill→andy | 1 book back (L2289-L2307). |
| 07:37 / 07:42 | bob→andy | Give fails with "too close" (L2320), then 4 slabs arrive (L2345-L2379). |
| 07:43 | jill→andy | 6 planks (L2357-L2379). andy now has 1 book, 4 slabs, 6 planks. |
| 08:11 / 08:20 | andy→bob→andy | The 6 planks go to bob and come back (L2480, L2527, L2547). |
| 08:20 | jill→andy | Last real book (L2534-L2540). |
| 08:22 | — | Timeout. andy {book 2, oak_slab 4, oak_planks 6}, bob {oak_slab 8}, jill {beef 3}, plus 3 paper and 1 leather stuck in jill's crafting grid (L2547, L2549). |

## 4. Behaviour
- **No leader, three part-owners.** andy held the logs and the table and placed the table (L495). jill became the book crafter after bob sent her paper (L467: "Jill craft 3 books (9paper+3leather)"). bob became the slab crafter (L1519). Several agents claimed the final craft at different times: bob "Share to 1 person to craft" (L396) and "I craft lectern after" (L665); andy "you give me stuff, I craft books/bookshelf" (L1060). andy undercut his own role by giving away all his planks at +02:00 (L631), and later his books (L2244) and planks again (L2480).
- **How the plan formed.** jill gave the right recipe in her first conversation with bob (L182: "4 dark oak slabs + 1 bookshelf (6 planks + 3 books)"). bob copied it and corrected his own "4 bookshelves" (L267). The *dark oak* part of andy's plan was never dropped, although andy said "Any wood ok" in his memory (L288) and bob wrote "Need 4 slabs (oak planks ok)" (L396). jill pushed it the furthest: "Need 7 dark oak logs total" (L729), and "Bob made oak slabs but we need dark oak slabs for lectern" (L1564, a discarded draft). Her memory carried "Need 7 dark oak logs" to the end (L2508).
- **Communication.** 212 real messages in 506 s, one every 2.4 s, spread evenly over all six directed pairs (26-41 each). Most messages are status questions ("Inv?", "Status?", "Books done?"). Agents kept opening new conversations while already in one. That produced 37 busy turn-aways, 73 automatic "I'm talking to someone else" replies, 16 drafts discarded because a newer message arrived (jill 10 of them), and 11 replies that went to public chat because the conversation had already ended. The harness told them so each time (e.g. L353, L518, L674); the usual response was to re-send.
- **How items moved.** There were 16 effective transfers. The two hand-overs that mattered, the slabs and the last book, came only after +07:40. Planks went andy→bob→jill→andy→bob→andy; books went jill→andy→jill→andy.
- **Belief vs truth around jill's items.** The tool output kept telling jill she had 3 paper, 1-2 leather and an extra book (L587-L589, L1054-L1057, L1855-L1860, L2147-L2152, L2373-L2375). Every give of those items returned "You do not have any ... to discard". She kept retrying and announced the transfer as done: "Hey Andy got the paper for books!" (L1344), "I already gave you my paper and leather." (L1604). andy believed both. He repeated "Didn't get your paper/leather?" (L1060), "Jill sent nothing." (L1259) and "Still 1 book, no leather/paper received." (L1290), and held his 1 book at the table for about 2.5 min (+02:47 to +05:27). Then he turned to cows for leather, a sound fix if the real problem was missing leather. Nobody asked why jill's gives kept failing.
- **Searching.** 9 block searches (7 found nothing, 1 invalid name "sugarcane", L1916) and 5 entity searches (cows found 3 times, rabbits never). The cow hunt moved andy about 40 blocks from the table (L1667, L2380). In the final minutes nobody mentioned that the table was far away.

## 5. Failure modes
| # | failure mode | severity | cause | agents | time / resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | Multi-craft strands ingredients in the crafting grid | fatal | harness | jill | 3 paper + 1 leather (= the 3rd book); task impossible for the last 401 s | L520-L521, L531, L587-L589, L1256 |
| 2 | Phantom inventory believed (untested belief) | costly | both | jill, andy, bob | 15 failed gives, 1 failed craft, ~2.5 min of andy waiting | L664, L927, L1081, L1096, L1344, L1604, L1290 |
| 3 | False or phantom requirement (dark oak / sugar cane / rabbit hide) | costly | both | all | 7 empty searches, ~1.8 min cow and rabbit hunt, constant chatter | L119-L122, L729, L1564, L1673, L2168 |
| 4 | No single owner / pool never converges | costly | agent | all | slabs ready +04:53 but reach andy +07:42 | L396, L631, L665, L1060, L2434 |
| 5 | Items passed back and forth | costly | agent | all | 6 extra transfers of planks and books | L631, L1020, L2357, L2480, L2527; L2244, L2289 |
| 6 | Turned-away messages re-sent | costly | both | all | 37 turn-aways, 73 auto-replies, 16 discarded drafts | L152, L160, L425, L647, L1139 |
| 7 | Failed hand-over | minor | harness | bob, jill | 4 slabs detoured through jill (~2 min); 1 give "too close" | L1782, L1786, L2060, L2320 |
| 8 | Asking instead of tracking | minor | agent | andy, bob | 31 `!inventory`, 12 `!craftable` calls; dozens of "status?" messages | L1191-L1195, L1578-L1582, L2423-L2441 |
| 9 | Recipe misremembered (bookshelf count) | minor | agent | bob, andy | confusion only | L148, L2434 |
| 10 | Multi-command reply | minor | agent | all | 69 replies with commands that did not run; multi-give batches lost | L108, L2229, L2276 |
| 11 | Command nested in message text (coined: a command written inside the message argument breaks parsing) | minor | agent | all | 15 malformed `!startConversation`; 3 hallucinated `!endConversation` | L731, L1637, L2002, L397, L1083 |
| 12 | False self-report of own inventory | minor | agent | bob | misled jill about planks for ~1 min | L1112, L1124, L1281, L1492 |
| 13 | Action interrupted by incoming message | near-miss | harness | andy | cow attack aborted once | L1959, L1981 |

**1. Multi-craft strands ingredients in the crafting grid (fatal, harness).** jill had 6 paper and 3 leather. `!craftRecipe("book", 3)` returned "Not enough paper to craft 3, crafted 2. You now have 2 book." (L521). The inventory tracker 2 s later shows `{"change":{"paper":-6,"leather":-2,"book":1},"now":{"leather":1,"book":1}}` (L531). From then on, jill's `!inventory` is higher than the tracker by exactly 3 paper + 1 leather + 1 book (L587-L589 vs L531; L1119-L1121 vs L1040). The source explains why (read-only check): `world.getInventoryCounts` sums *all* `bot.inventory.slots`, including the 2x2 grid (slots 1-4) and the output slot (0). The tracker and `discard()` use `items()`. So the second book's ingredients were placed in the grid, and the book never left the output slot. Those items could not be used: jill's own `!craftRecipe("book", 1)` at +03:58 got "You do not have the resources to craft a book. It requires: paper: 3, leather: 1." (L1256). This is the known "N ≥ 2 craft consumes more than it produces" behaviour, seen here as items stranded in the grid. Since 9 paper and 3 leather make exactly 3 books, this one event decided the run.

**2. Phantom inventory believed (costly, both).** The harness reported items jill could not use: `!inventory`, the craft line, and even her crafting plan (L619-L627), which planned only 1 more book. jill never connected this with the 15 replies "You do not have any paper/leather to discard." (first at L664, last at L2332). She kept saying the gives had happened: "!givePlayer("andy", "paper", 3) Hey Andy got the paper for books!" (L1344), "I already gave you my paper and leather." (L1604). andy, who checked his own inventory over and over (L1044, L1135, L1194), believed jill still held the materials: "Didn't get your paper/leather? Need 3paper+1leather for 2 books. Send again?" (L1060). The agents' part: a failed give is a direct contradiction, and nobody acted on it.

**3. False or phantom requirement (costly, both).** The plan, computed from andy's inventory alone, listed "- 3 dark_oak_log", "- 9 sugar_cane", "- 12 rabbit_hide" (L120-L122). The team already had oak logs, all 9 paper and all 3 leather. jill raised it to "Need 7 dark oak logs total" (L729) and still argued at +05:06 "Bob made oak slabs but we need dark oak slabs for lectern" (L1564). It drove 7 searches that found nothing (L214, L374, L384, L838, L875, L1436, L1626) and andy's cow and rabbit hunt, about 1.8 min and 40 blocks away from the table (L1667-L2206). The hunt produced only beef, which jill picked up (L1991). Later plans did show the real one-book gap ("3 sugar_cane / 4 rabbit_hide", L2169-L2170), but it was mixed with the dark-oak noise.

**4. No single owner / pool never converges (costly, agent).** Every agent asked for items to be sent to itself or to "Andy table" at different times. But andy sent his planks to bob (L631: "!givePlayer("bob", "oak_planks", 12)"), and bob sent half to jill (L1020). The slabs crafted at +04:53 reached andy only at +07:42 (L2352). At the end andy still thought "Need ... 3 bookshelves (lectern=4slab+1bookshelf)" (L2434), contradicting himself in one line.

**5. Items passed back and forth (costly, agent).** Planks: andy→bob (L631), bob→jill (L1020), jill→andy (L2357), andy→bob (L2480), bob→andy (L2527). Books: jill→andy (L1760), andy→jill "!givePlayer("jill", "book", 2) I have 2 books for her." (L2231-L2249), then jill→andy twice (L2289, L2534). Each transfer took one reply and a walk, and the last one landed 2 s before the timeout (L2547).

**6. Turned-away messages re-sent (costly, both).** 37 turn-away lines, such as "busy: in a conversation with jill, turned away a message from bob" (L152), and 16 discarded drafts, e.g. jill: "received new message while generating, discarding old response: !inventory !craftable Got paper/leather, can make books if more paper." (L425). jill lost 10 replies this way. 11 more replies went to public chat (e.g. L353, L1106). The agents answered by re-opening conversations, which caused more collisions.

**7. Failed hand-over (minor, harness).** bob's give of slabs to andy: "Failed to give oak_slab to andy, it was never received: jill picked up 4." (L1782), with jill "Picked up 4 items (4 oak_slab)." (L1786). jill returned them to bob at +06:54 (L2069). A later try failed with "Failed to give oak_slab to andy, too close." (L2320). Total cost about 2 min of slab delay.

**8. Asking instead of tracking (minor, agent).** andy ran `!inventory` 14 times. Most results were the same ("book: 1" at L1045, L1136, L1195, L1406, L1524, L1582). The agents sent dozens of "Inv? Status?" messages instead of keeping a record of what had been handed over.

**9. Recipe misremembered (minor, agent).** bob: "Lectern needs 1 slab + 4 bookshelves" (L148), corrected at L267. andy at +08:00: "Need more paper/leather/planks for 3 bookshelves (lectern=4slab+1bookshelf)" (L2434).

**10. Multi-command reply (minor, agent).** 69 "commands not run" lines, despite the notice. The costly cases were batches of gives, where only the first ran: L2229 lists four gives, three not run, and jill re-issued them one per turn (L2272-L2363).

**11. Command nested in message text (minor, agent).** Agents put commands with escaped quotes inside the message argument, e.g. `!startConversation("andy", "Andy craft book/bookshelf now. Chop dark oak? !searchForBlock(\"dark_oak_log\", 128)?")` (L729), which returns "Command !startConversation was given 0 args, but requires 2 args." (L731). This happened 15 times (bob 5 in a row, L1637-L1705). There were also 3 "Agent hallucinated command: !endConversation" (L397, L1083, L1552).

**12. False self-report of own inventory (minor, agent).** bob had "- oak_planks: 6" (L1112) yet told jill "Gave you all 6 planks. Empty now." (L1124) and "Got 0 planks now, gave to you." (L1281). He corrected himself at L1492 ("I got 6 planks").

**13. Action interrupted by incoming message (near-miss, harness).** andy's `!attack("cow")` ended in "PathStopped: Path was stopped before it could be completed!", raised from `ConversationManager.receiveFromBot` (L1959-L1969). It had no lasting effect, since cows were not the real need.

## 6. Harness issues seen in this run
1. **Crafting N ≥ 2 in the 2x2 grid** left the second set of ingredients in the grid. The craft result line, `!inventory` and `!getCraftingPlan` count grid and output slots, while gives and crafts use only the main inventory (L521, L531, L587, L619-L627, L1256). This was fatal and was reported to the agent in a misleading way.
2. **Crafting plan computed from one inventory**, naming the dark_oak variant and raw materials the team already had as paper and leather (L119-L122).
3. **A bystander's item_collecting mode** picked up a give (L1782-L1786), and a give failed with "too close" (L2320).
4. **Busy turn-aways and discarded drafts** (37 and 16), plus replies to closed conversations going to public chat (11).
5. **An incoming conversation message interrupted a running action** (L1959).

## 7. What decided the outcome
1. At +01:39 jill crafted books with N = 3. One book was made and the ingredients of the second were stranded in her crafting grid (L521, L531). The team's materials allowed exactly 3 books, so from +01:41 the lectern was impossible: 401 s, 79 % of the run.
2. The harness hid this. The craft line said "2 book", and jill's `!inventory` and crafting plan counted the stuck items. The agents believed jill held 3 paper, 1 leather and a spare book.
3. The agents did not test that belief. Fifteen failed gives and one failed craft did not lead anyone to check why. andy waited for the materials, then went looking for leather from cows. That would have been the right fix for missing leather, but no leather dropped, and the dark-oak and sugar-cane phantom kept taking effort.
4. Meanwhile the existing parts gathered slowly because no one owned the pool: slabs came +07:42, planks +07:43 then went away and came back +08:20, and the 2nd book came +08:20.
5. At +08:22 andy had 2 books, 4 slabs and 6 planks, with the table about 40 blocks away. He was one book short and the timeout ended the run. The log does not show whether the team would have finished in time without the stranded craft.

## 8. Numbers
| metric | value | how counted (raw agents.log) |
|---|---|---|
| messages sent | 212 (andy 58, jill 72, bob 82) | `[main] X sending message to` lines without `(auto)` |
| automatic busy replies | 73 | `(auto)` sends |
| busy turn-aways | 37 (by andy 14, jill 11, bob 12) | `turned away a message` |
| discarded replies | 16 (andy 4, jill 10, bob 2) | `discarding old response` |
| undelivered replies | 16 (11 public chat, 5 superseded) | `undelivered message` |
| gives | 34 run → 16 delivered, 15 "nothing to discard" (all jill), 2 "Failed to give", 1 "cannot give items to yourself" | `Agent executed: !givePlayer`, ` received X.`, `to discard.`, `Failed to give`, L1105; jill's L359 give was "interrupted" but delivered (L376) |
| crafts | 8 run → 3 succeeded (planks, 1 book, slabs), 1 partial ("crafted 2" = 1), 4 failed | `Agent executed: !craftRecipe`, `Successfully crafted`, `Not enough`, `You do not have the resources` |
| searches | 14 (9 block: 7 none, 1 invalid; 5 entity: cows found 3, rabbit 0, cow 0) | `Agent executed: !searchFor` |
| `!stay` / wait commands | 0 | `Agent executed: !stay` |
| query commands | 31 `!inventory`, 12 `!craftable`, 5 `!getCraftingPlan` | `Agent executed:` |
| multi-command replies | 69 | `commands not run` |
| malformed commands | 15 zero-arg `!startConversation`, 3 hallucinated | `was given 0 args`, `hallucinated command` |
| empty replies | 45 of 282 responses (andy 16, jill 21, bob 8) | `full response to X: """"` |
| model calls / tokens / cost | 347 / 967,385 in, 20,148 out, 497,568 cached / $0.114 | digest header |

## 9. Model-specific observations (grok, this run only)
- Fast and chatty: 1.3-1.7 s per call and about 0.42 messages per second for the team, mostly short status questions rather than decisions.
- 45 of 282 replies (16 %) were empty strings, spread over all three agents.
- It often wrote several commands in one reply even after the "commands not run" notice (69 times), and put commands inside message strings with escaped quotes (15 malformed calls).
- It announced actions as done in the same reply that issued them ("Hey Andy got the paper for books!", L1344), and kept repeating such claims after the tool said the give had failed.
- It followed the plan's item names literally (dark oak) despite the "any variant" note, and grew the requirement over time (from 3 to 7 dark oak logs).
- Its memory notes kept stale or wrong numbers for minutes (andy "9paper+12leather", L872; jill "Need 7 dark oak logs", L2508), and replies were built on those notes.
