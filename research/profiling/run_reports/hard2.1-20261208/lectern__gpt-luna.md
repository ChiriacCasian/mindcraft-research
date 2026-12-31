# lectern · gpt-luna · 3 agents · timeout

**Header.** Run folder: `hard2.1-20261208/20261208-000312_multiagent_crafting_requires_ctable_lectern_0_with_plan__depth_2_num_agents_3_gpt-luna+gpt-luna+gpt-luna` | harness 9f5bce954569 | duration 505 s (limit 500 s), score 0 | total cost $0.0722 | tokens: input 668,033 / output 46,139 / cached 196,614 | model calls 249 (andy 76, jill 83, bob 90; 0 errors) | average latency andy 3.4 s, jill 4.41 s, bob 3.01 s.

## 1. Summary
The team had exactly the materials needed: 9 paper (1+2+6), 3 leather, 3 oak logs and a crafting table. For about 2 minutes (+00:37 to +02:32) they believed one paper was missing, because andy forgot the paper he was holding. All three searched for sugar cane, which does not exist within 128 blocks. Once bob had 9 paper and 3 leather, `!craftRecipe("book", 3)` at +02:39 reported "you now have 2 book". The inventory tracker shows it used 7 paper and 3 leather to make **1** book (L664). From then on the lectern could not be made. Bob's `!inventory` kept showing items he did not have (2 books, 1 leather, 3 paper, later 12 planks), so the team spent the last 5.5 minutes on failed crafts, failed gives, searches for sugar cane and cows that found nothing, and relaying the same status questions. A failed crafting-table craft at +06:39 also destroyed all 12 planks. Nothing beyond 1 book and 12 planks was ever really made.

## 2. Task and starting position
- Target: 1 lectern. It needs a crafting table. Plan text from the run (L307-L313, L880-L887): lectern = 4 slabs + 1 bookshelf; bookshelf = 6 planks + 3 books; book = 3 paper + 1 leather; 3 planks -> 6 slabs; 1 log -> 4 planks ("Any varient of wood can be used", L314). Needs: 9 paper, 3 leather, 9 planks (3 logs = 12 planks), and a table for the bookshelf and slabs (3x3 recipes). The book recipe fits 2x2, so books need no table.
- Starting inventories (L57-L66): **andy** {oak_log 3, paper 1, crafting_table 1}; **jill** {paper 2, leather 3}; **bob** {paper 6}. Nothing was really missing: the digest header lists `missing items: []`.
- What had to happen: collect 9 paper + 3 leather at one agent, craft 3 books, turn 3 logs into 12 planks, then bring books, planks and the table together at one agent to craft slabs, the bookshelf and the lectern.
- The two crafting plans the agents asked for were computed from the asker's own inventory, so they listed phantom needs. Jill's plan (L301-L303) listed "3 dark_oak_log" and "3 sugar_cane". Andy's plan (L873-L876), asked for when he held only the table, listed "9 sugar_cane" and "12 rabbit_hide".

## 3. Timeline
| +mm:ss | agent | event (L) |
|---|---|---|
| 00:13 | jill, bob | Both open as coordinator, both to andy: "I'm coordinating a lectern craft" (L102), "I’m coordinating the lectern craft" (L106). Andy's first reply is discarded (L110). |
| 00:26 | bob | Gives 6 paper to jill (L148, L159). Jill now has paper 8, leather 3 (L171). |
| 00:31 | andy | Correct count, before he hears about bob's give: "I have 1 paper. We need 6 more paper" (L164). |
| 00:37 | andy | "we’re short 2 paper for the books" (L186). The phantom paper shortage starts. |
| 00:40-00:52 | bob, andy | Sugar-cane searches at 64 and 128 blocks, all fail (L196-L242). |
| 00:41 | jill | Asks andy for "your 3 oak logs and crafting table" (L204). Turned away (L208); asks again at L261, turned away (L265). |
| 00:56-01:18 | andy | `!newAction` explores for sugar cane near water; finds nothing (L254, L272-L373). |
| 01:06 | jill | `!getCraftingPlan`: missing 3 dark_oak_log, 3 sugar_cane (L298-L303). |
| 01:13 | jill | "I have 8 paper, so we’re one short of the 9 needed" (L335). |
| 01:20 | jill | Gives 8 paper to bob, sending the paper back to where most of it came from (L384, L396). |
| 01:30 | andy | Gives 3 oak_log to jill (L416, L433) but keeps the table. |
| 01:57-02:04 | jill, andy | Two more 128-block sugar-cane searches fail (L506-L515, L528-L543). |
| 02:10 | andy | "I still have one paper from before—Bob, I’ll bring it over" (L562). The reply is superseded and the give does not run (L563). |
| 02:15 | jill | Gives 3 leather to bob (L569, L586). |
| 02:27 | andy | Gives 1 paper to bob (L607, L621). Bob now has paper 9, leather 3 (L628). |
| **02:39** | bob | `!craftRecipe("book", 3)`: "Successfully crafted book, you now have 2 book." (L662). Tracker: paper -7, leather -3, book +1 (L664). **From here the run is lost.** |
| 02:46-02:55 | jill | Crafts 12 oak_planks (L680-L691) and gives them to bob (L693-L712). |
| 02:58 | bob | `!inventory` shows book 2, leather 1, paper 3, planks 12 (L725-L729). The tracker shows paper 2, book 1, planks 12 (L712). |
| 03:22 | bob | `!craftRecipe("book", 1)` fails: "You do not have the resources..." (L790-L797). |
| 03:30 | bob | "My inventory shows the ingredients, but crafting still says they’re missing." (L817) |
| 03:47 | andy | `!getCraftingPlan`: 9 sugar_cane, 12 rabbit_hide (L870-L876). |
| 04:08 | jill | Turns the team to gathering: "I’ll look for sugar cane and cows" (L950). |
| 04:22 | bob | `!givePlayer("andy","paper",3)` moves only 2 (L986, L995, L997). |
| 04:28-06:10 | all | 8 more searches for sugar cane and cows, all fail (L1012-L1296). |
| 06:01 | bob | `!givePlayer("andy","book",2)` moves only 1 (L1252, L1265, L1271). |
| 06:35-06:41 | bob | Slab craft: "requires a crafting table" (L1369). He tries to craft a table instead; it throws "missing ingredient" (L1382, L1404) and the tracker shows oak_planks -12, now {} (L1416). |
| 06:59 | andy | Proposes to be the crafter: "pass over the books and 10 planks, and I’ll craft it" (L1447). |
| 07:04-08:16 | bob | Gives of planks and leather fail: "You do not have any oak_planks to discard." (L1471, L1579), "You do not have any leather to discard." (L1678). `!inventory` still lists planks 12, leather 1, paper 1 (L1535, L1585, L1686). |
| 08:22 | - | "Task timeout reached" (L1696). Real holdings: andy {paper 2, book 1, crafting_table 1}; jill and bob {} (L1271, L1416). |

## 4. Behaviour
- **Leadership.** Nobody led. Jill and bob both announced they were coordinating in the same second (L102, L106). After that, each agent tended to forward questions to the third agent instead of deciding. Ownership of the materials formed by accident. Bob asked for the paper (L376), got the leather (L569), and so became the book crafter. Jill asked for the logs and the table (L204) and got only the logs (L416). The table stayed with andy all run. Bob did not ask for it until his slab craft failed at +06:35 (L1369). He then tried to craft a second table rather than ask for andy's (L1375).
- **How the plan formed.** No one wrote down the full ingredient tree. The team's picture was built from running paper counts in chat. Andy mis-added at L186: he dropped jill's original 2 paper. Jill's own count at L335 ("one short of the 9 needed") left out andy's paper. Everyone then accepted "one paper short" (L449, L461, L520, L592). Andy held that paper the whole time (tracker L173 `"now":{"paper":1,"crafting_table":1}`). He did not notice until L562, about 1.5 minutes later.
- **Communication.** Every agent talked to every other agent in short one-to-one conversations. `!startConversation` ran 87 times, against 11 gives and 6 crafts. Conversations often collided: 30 turn-aways (each agent turned away 10), 34 replies discarded while being generated, and 17 replies superseded before they were sent. One of the superseded replies was andy's first give of the missing paper (L563). Most messages were status relays or repeat questions: "Any luck finding sugar cane or spare paper?" (L592, L622), with near-identical versions at L1136 and L1192. Agents often asked for another agent's inventory rather than tracking it (L914, L930, L1074, L1308, L1552).
- **How items moved.** Paper went bob -> jill (L148), jill -> bob (L384), andy -> bob (L607), then bob -> andy (L986). Leather went jill -> bob (L569). Logs went andy -> jill (L416); jill turned them into planks and gave the planks to bob (L693). A book went bob -> andy (L1252). The pool came together for the books, but never for the bookshelf and lectern, because the table and the planks were never at the same agent.
- **Crafting.** Bob crafted the books (once with N=3, then failed retries). Jill crafted the planks (her only useful craft). Bob tried slab and table crafts that failed. Jill also ran the book craft herself with an empty inventory (L857, L863).
- **Why they searched.** The first sugar-cane searches (L196, L210, L234) followed from andy's wrong count at L186. Jill's plan (L303) supported the idea. After the book craft went wrong, the agents trusted `!inventory` (book 2, leather 1, paper 3). They concluded that "one more book" was needed and that the materials had to come from the world. Bob said so at L939: "We’re short 1 book (or 6 paper and 2 leather)". All 13 searches failed (L203-L1296).
- **Reasoning visible in the log.** Bob saw that `!inventory` and the craft result disagreed and said so (L817). Nobody then found the real cause. Jill's memory notes "verify what’s actually available before planning" (L1081), but no agent changed what it did. Andy's memory says "Andy is empty-handed" (L1080) at a time when he held 2 paper (L997).

## 5. Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | Over-consuming multi-craft (book x3 used 7 paper + 3 leather for 1 book) | fatal | harness | bob | 4 paper + 2 leather lost; task infeasible from +02:39 | L654, L662, L664, L797 |
| 2 | Phantom inventory (`!inventory` shows items the agent no longer has) | costly | harness | bob (and everyone who trusted his reports) | ~5 min of wrong plans; 5 gives that moved less than asked or nothing | L725, L806, L817, L990, L995, L1265, L1471, L1579, L1678, L1686 |
| 3 | False or phantom requirement: "one paper short" while andy held it | costly | agent | andy (source), jill, bob | ~1 min 55 s (+00:37 to +02:32) and 7 searches | L164, L186, L335, L461, L562, L615 |
| 4 | Futile search (sugar cane, cows) | costly | agent | all | 13 failed searches + 22 s `!newAction` exploration, around 3 min of agent time | L196-L242, L254-L373, L506-L543, L1012-L1296 |
| 5 | Failed craft destroys inputs (crafting table craft ate 12 planks) | costly (resources) | harness | bob | all 12 planks; would have been fatal on its own | L1375, L1382, L1404, L1416 |
| 6 | No single owner / pool never converges (table and planks never together) | costly (latent) | agent | all | the table never moved; bob's slab and table crafts failed | L204, L416, L693, L1362-L1369, L1447 |
| 7 | Turned-away messages and discarded or superseded replies | costly | both | all | 30 turn-aways, 34 discarded, 17 superseded; andy's paper give delayed ~17 s | L126, L563, L607, L1016, L1146 |
| 8 | Asking instead of tracking / repeated questions | minor | agent | all | many turns of status relay | L592, L622, L914, L1074, L1136, L1192, L1552 |
| 9 | Stale second-hand information and wrong self-beliefs | minor | agent | andy, jill | wrong plans late in the run | L1044, L1080, L1283, L1308, L1346, L1447 |
| 10 | Phantom requirements from the per-agent crafting plan (dark_oak_log, rabbit_hide) | minor | both | jill, andy | supported the searches; andy goes looking for "rabbits" | L301-L303, L873-L876, L965 |
| 11 | Partial answer to a request (logs given, table kept) | minor | agent | andy | the table never reached the crafter | L204, L261, L416 |
| 12 | Items passed back and forth (paper bob->jill->bob->andy) | minor | agent | bob, jill | ~3 extra give actions | L148, L384, L986 |
| 13 | Multi-command reply | minor | agent | jill | `!startConversation` to andy not run | L834, L835 |
| 14 | Hallucinated command `!endConversation` | minor | agent | bob, andy | 2 wasted turns | L296, L1200 |

**1. Over-consuming multi-craft (fatal, harness).** Bob held paper 9 and leather 3 (L628) and ran `!craftRecipe("book", 3)` (L654). The action ended "after 0.0s" (L660) with "Successfully crafted book, you now have 2 book." (L662). The tracker line right after it reads `{"change":{"paper":-7,"leather":-3,"book":1},"now":{"paper":2,"book":1}}` (L664). The later results match the tracker, not the message. A 1-book craft fails with "You do not have the resources to craft a book. It requires: paper: 3, leather: 1." (L797). A give of 2 books delivers 1 (L1265 "Discarded 1 book."). With no sugar cane or cows in range, 3 books could no longer be made.

**2. Phantom inventory (costly, harness).** After each bad craft, bob's `!inventory` listed items the tracker said he did not have. It showed "book: 2 / leather: 1 / paper: 3" (L725-L728) while the tracker had paper 2, book 1 (L712). After the table craft it kept listing "oak_planks: 12" (L1535, L1585, L1686) while the tracker had `"now":{}` (L1416). Bob believed the listing: "I have 3 paper and 1 leather—I'll pass them over" (L986). Only 2 paper arrived ("Discarded 2 paper.", L995). Later gives failed outright: "You do not have any oak_planks to discard." (L1471, L1579), "You do not have any leather to discard." (L1678). Bob saw the contradiction, "My inventory shows the ingredients, but crafting still says they’re missing." (L817), but could not resolve it. The team spent the rest of the run planning around the phantom items.

**3. Phantom paper shortage (costly, agent).** Andy counted right at first: "Jill has 2 paper and 3 leather, and I have 1 paper. We need 6 more paper for the lectern books" (L164). After bob's 6-paper give he said "we’re short 2 paper for the books" (L186). Jill, counting only her own paper, said "I have 8 paper, so we’re one short of the 9 needed" (L335). Andy then promised "I’ll keep looking for one more paper" (L461) while the tracker showed him holding it (L427 `"now":{"paper":1,"crafting_table":1}`). He noticed at L562: "I still have one paper from before—Bob, I’ll bring it over so you can make the books." Bob reached 9 paper at +02:32 (L628). The shortage started at +00:37 and lasted about 1 min 55 s.

**4. Futile search (costly, agent).** There were 9 `!searchForBlock("sugar_cane", ...)` and 4 `!searchForEntity("cow", ...)` calls. All 13 returned "Could not find any ..." (for example L203 "Could not find any sugar_cane in 64 blocks.", L1176 "Could not find any cow in 128 blocks."). Andy also ran a 22-second exploration script (L254-L373) that found nothing. Agents kept re-searching radii a teammate had already searched (128 blocks at L210, L234, L506, L528, L1118, L1257).

**5. Failed craft destroys inputs (costly, harness).** Bob had no table, so his slab craft failed ("Crafting oak_slab requires a crafting table.", L1369). He then tried to craft one: "I need a crafting table first; I’ll make one from my planks, then craft the slabs." (L1375). The craft threw "Error: Error: Error: missing ingredient" (L1404), and the tracker shows all 12 planks gone (L1416 `{"change":{"oak_planks":-12},"now":{}}`). The run was already lost, but on its own this would have removed all the wood.

**6. No single owner / pool never converges (costly, latent; agent).** Jill asked for "your 3 oak logs and crafting table so I can make the bookshelf and lectern" (L204). The books went to bob, the planks went from jill to bob (L693), and the table stayed with andy. Nobody arranged for books, planks and table to be at one agent until andy's offer at +06:59: "Please pass over the books and 10 planks, and I’ll craft it." (L1447). Even with correct books, another hand-over round was still needed. Bob's own attempt to work around the missing table (L1375) is what destroyed the planks.

**7. Turned-away messages and discarded replies (costly, both).** There were 30 "busy: in a conversation with X, turned away a message from Y" lines, for example "jill busy: in a conversation with andy, turned away a message from bob" (L126). There were also 34 "received new message while generating, discarding old response" lines and 17 replies "superseded by a newer message". The most costly was andy's first give of the missing paper: "undelivered message to bob: superseded by a newer message from bob (reply not sent, !givePlayer not run)" (L563). The give ran 17 s later (L607). Agents re-sent the same question after each turn-away (jill L204, L261; bob L1161, L1192).

**8. Asking instead of tracking (minor, agent).** Agents repeatedly asked others what they held rather than using what they had already been told: "What materials do you and Bob have?" (L914), "Can you let me know what materials you have" (L1074), and "what materials do you have now?" (L1552) after bob had reported his inventory several times.

**9. Stale second-hand information and wrong self-beliefs (minor, agent).** Andy: "I had 2 paper already, so that should put me at 4 now." (L1044); the tracker shows he had 0 before and 2 after (L997). After getting 1 book: "Thanks, that gives us enough books." (L1283). He relayed bob's old inventory, "Bob has 2 books, 1 leather, 1 paper, and 12 oak planks; he’s sharing the books" (L1308), after the book give had already happened. Then: "leather isn’t needed" (L1447).

**10. Phantom requirements from the crafting plan (minor, both).** Jill's plan, computed from her own 8 paper and 3 leather, lists "- 3 dark_oak_log" and "- 3 sugar_cane" (L302-L303). Andy's, from his own table-only inventory, lists "- 12 rabbit_hide" (L876). Andy acted on it: "I’ll look for sugar cane and rabbits for the paper and leather." (L965).

**11. Partial answer to a request (minor, agent).** Jill asked twice for logs and the table (L204, L261). Andy answered "I’ve got 3 oak logs for the bookshelf and lectern slabs; I’ll give them to you." (L416) and kept the table.

**12. Items passed back and forth (minor, agent).** Bob gave his 6 paper to jill (L148). Bob then asked for it back, "Could you pass me the 8 paper?" (L376), and jill returned 8 (L384). Later bob passed paper on to andy (L986).

**13. Multi-command reply (minor, agent).** Jill's reply at L834 contained `!craftable` and `!startConversation`. The harness logged "commands not run (only the first runs): !startConversation("andy", ..." (L835).

**14. Hallucinated command (minor, agent).** "Agent hallucinated command: !endConversation" for bob (L296) and andy (L1200).

## 6. Harness issues seen in this run
- **Multi-craft over-consumption**: `!craftRecipe("book", 3)` reported 2 books but used 7 paper + 3 leather for 1 book (L662, L664). The action took 27 ms (L659-L660).
- **`!inventory` disagrees with the inventory tracker and with what gives and crafts can actually use**: phantom book, leather, paper and later 12 planks (L725, L806, L1005, L1535, L1585, L1686 vs L712, L990, L1416). Give results confirm the tracker (L995, L1265, L1471, L1579, L1678).
- **A failed craft removes its inputs**: crafting_table threw "missing ingredient" from mineflayer `craft.js` and the tracker shows -12 oak_planks (L1382-L1404, L1416).
- **Crafting plan from one agent's own inventory** lists items teammates hold as missing, and substitutes variants (dark_oak_log, rabbit_hide) (L301-L303, L873-L876).
- **Busy turn-aways and discarded or superseded replies**: 30, 34 and 17 respectively. This includes a give that never ran (L563).
- Not seen: "Failed to give ... picked up" (0 matches), or long reply silences.

## 7. What decided the outcome
1. The team's paper count was wrong (L186, L335): andy forgot his own paper. Books could have been crafted within the first minute (jill held 8 paper + 3 leather at +00:31, L171), but were delayed to +02:39, and the team started searching for sugar cane, which does not exist nearby.
2. When bob finally crafted, `!craftRecipe("book", 3)` used 7 paper + 3 leather for 1 book (L664). With no sugar cane or cows within 128 blocks (13 failed searches), the remaining 2 books could not be made. **This is the deciding cause.**
3. `!inventory` hid the loss (L725). The agents spent +02:58 to +08:22 failing to craft a book from phantom ingredients (L797), gives moved less than asked or nothing (L995, L1265, L1471, L1579, L1678), searches found nothing, and status questions repeated. A failed table craft then destroyed the 12 planks (L1416).
4. Timeout at +08:22 (L1696). Real holdings: 1 book, 2 paper and a crafting table, all with andy.

If the book craft had worked, the run would still have needed the table brought to bob, or bob's books and planks brought to andy (mode 6). That would have cost roughly one more hand-over round, not a timeout.

## 8. Numbers
| metric | value | how counted (grep on agents.log) |
|---|---|---|
| messages sent | 241 lines (andy 75, jill 78, bob 88), of which 30 are automatic "try again later" replies | `grep -c 'sending message to'`; command echoes count too. The digest header counts 54/57/66 = 177. |
| `!startConversation` executed | 87 | `grep -c 'Agent executed: !startConversation'` |
| busy turn-aways | 30 (10 at each agent) | `grep -c 'turned away a message'` |
| discarded replies (while generating) | 34 (andy 12, jill 13, bob 9) | `grep -c 'discarding old response'` |
| superseded replies (not sent, command not run) | 17 (andy 5, jill 5, bob 7) | `grep -c 'undelivered message to'` |
| gives | 11 executed: 6 complete, 2 partial (L995, L1265), 3 nothing moved (L1471, L1579, L1678); "Failed to give" 0 | `grep -c 'Agent executed: !givePlayer'`, `grep -c 'to discard\.'` |
| crafts | 6 executed: 2 "Successfully crafted" (one of them over-consuming), 2 "do not have the resources", 1 "requires a crafting table", 1 exception | `grep -c 'Agent executed: !craftRecipe'`, `'Successfully crafted'`, `'You do not have the resources'` |
| searches | 13 (9 sugar_cane, 4 cow), all "Could not find", plus 1 `!newAction` exploration | `grep -c 'Agent executed: !searchFor...'`, `'Could not find any'` |
| `!stay` or waiting commands | 0 | `grep -c 'Agent executed: !stay'` |
| `!inventory` / `!getCraftingPlan` / `!craftable` | 10 / 2 / 1 | `grep -c 'Agent executed: !<cmd>'` |
| multi-command notices / hallucinated commands | 1 / 2 | `'commands not run'`, `'hallucinated command'` |
| model calls | 249 | digest header |
| tokens | in 668,033 / out 46,139 / cached 196,614 | digest header |
| cost | $0.0722 | digest header |

## 9. Model-specific observations (gpt-luna, this run only)
- Two of the three agents opened by claiming the coordinator role in the same second (L102, L106). After that, nobody acted as one and no plan was written down.
- Talk far outweighed action: 87 `!startConversation` against 11 gives and 6 crafts. Many replies relayed a status line or question to a third agent rather than acting (L438, L461, L470, L1057, L1308).
- Agents did not track their own inventory well. Andy forgot his own paper for about 1.5 minutes (L186-L562), and his memory says "Andy is empty-handed" while he held 2 paper (L1080). Andy also mis-added "I had 2 paper already, so that should put me at 4 now" (L1044).
- The agents trusted `!inventory` over a contradicting craft or give result. They asked teammates to troubleshoot instead of testing ("can you help troubleshoot or make the book?", L868). Jill ran a book craft herself with an empty inventory (L857, L863).
- The agents read crafting-plan output literally (rabbit_hide -> "rabbits", L965). They kept repeating searches at radii a teammate had already searched.
- Replies were short and fast (average latency 3.0-4.4 s, 46k output tokens over 249 calls), and the run cost little ($0.07). Message text was usually duplicated: the same sentence appeared as prose and again as the `!startConversation` argument (e.g. L186, L736).
- Agents used a command that does not exist, `!endConversation`, twice (L296, L1200), and once put two commands in one reply (L834).
