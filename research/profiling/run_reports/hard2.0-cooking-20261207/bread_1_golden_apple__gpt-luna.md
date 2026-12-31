# bread_1_golden_apple · gpt-luna · 3 agents · successful

Run folder: `hard2.0-cooking-20261207/20261207-181650_multiagent_cooking_2_1_bread_1_golden_apple_gpt-luna+gpt-luna+gpt-luna` · harness 09def9f50aa1 · 110 s of 500 s (success at +1:47, L492) · cost $0.0186 · tokens in 150,547 / out 7,006 / cached 0 · 49 model calls (andy 14, jill 19, bob 16) · avg latency andy 3.04 s, jill 2.45 s, bob 2.56 s

## 1. Summary
jill started with the only apple and 3 of the 9 gold ingots, so she became the crafter. Within 15 s andy gave her his 3 gold (L141-L165). bob's gold took a detour. bob gave his 3 ingots to andy, the agent who had asked (L170). andy sent 2 back to bob (L277), and bob passed them on to jill (L314). jill reached 8 gold at +1:11 (L364) after three gives where one would have done. jill harvested the wheat on her own (L293-L338). Her first craft failed because the crafting table was about 40 blocks away (L358), so she walked there with !searchForBlock and made the bread at +1:29 (L426). She did not craft the golden apple at once: she asked andy for gold she already held (L437) and messaged bob (L461), then crafted it at +1:47 (L490). Meanwhile bob, whom andy had put in charge of bread, harvested a second batch of wheat and was still walking to the table when the run ended (L359-L471). The run never became critical. Most of the waste was messaging churn: 8 discarded replies, 5 busy turn-aways and 4 undelivered messages.

## 2. Task and starting position
- Target: 1 golden_apple + 1 bread (L3). golden_apple = 1 apple + 8 gold_ingot. bread = 3 wheat from the farm. Both are 3x3 recipes, so they need the crafting table (L4, L7).
- Starting inventories (L57-L64): andy 3 gold_ingot; jill 3 gold_ingot + 1 apple; bob 3 gold_ingot. That is 9 gold (one spare) and 1 apple. Nobody had wheat, so 3 wheat had to be harvested from the planted farm (L97). Harvesting happened around (-14..-16, -60, 14..15) (L323-L330, L377-L384).
- World: the crafting table is at 16,-59,-15 (L98), about 40 blocks from the farm. Agents spawned near (-7..8, -60, 5..12) (L117-L121).
- Goal addendum for 3-agent cooking tasks (from `src/agent/tasks/tasks.js`): every food item should end up with andy. This is why every agent keeps saying "give both to Andy". The scorer accepted jill's inventory (L492), so no delivery to andy took place.
- Nothing was missing: every gold ingot and the apple were in someone's inventory, and the wheat could be farmed.

## 3. Timeline
| +mm:ss | agent | event |
|---|---|---|
| 0:11 | all | self-prompting starts (raw L66-L80) |
| 0:16 | andy | asks jill for an apple or gold (L107) |
| 0:16 | jill | first plan, "I'll make the golden apple and bread", discarded before it was sent (L113) |
| 0:17 | bob | first message to andy silently dropped: no command ran (L118) |
| 0:19 | jill | tells andy she has the apple + 3 gold and asks for "the remaining 5 gold" (L127) |
| 0:20 | jill | turns away bob (L139) |
| 0:21-0:26 | andy→jill | 3 gold; jill now has 6 (L141, L153, L165) |
| 0:25 | andy | asks bob "Do you have any gold ingots or wheat?" (L156) |
| 0:30-0:35 | bob→andy | 3 gold, to the asker instead of jill (L170, L190) |
| 0:36 | harness | scripted opener `!startConversation("jill", "Let's work together…")` fires from andy (raw L199). It auto-ends andy's conversation with bob (raw L200); jill turns it away (L202); bob turns away jill (L197); bob's reply is superseded (L207) |
| 0:45 | andy | "Thanks, Bob! !inventory" goes to public chat (L234, L240) |
| 0:46 | jill | her `!collectBlocks("wheat", 3)` reply is discarded when bob's message arrives (L241) |
| 0:49 | jill | tells bob: apple + 6 gold, needs 2 gold + 3 wheat (L253) |
| 0:50 | andy | asks bob for "your 3 gold ingots", which he already holds; turned away (L261, L265) |
| 0:52 | bob | asks andy for 2 gold for jill (L267) |
| 0:54-0:57 | andy→bob | 2 gold (L277, L290) |
| 0:59-1:06 | jill | harvests 3 wheat (L293, L332, L338) |
| 1:01 | andy | assigns bread to bob: "craft the bread and bring it to me" (L298) |
| 1:05-1:09 | bob→jill | 2 gold (L314, L350); jill has 8 gold at 1:11 (L364) |
| 1:11 | jill | `!craftRecipe("bread", 1)` → "Crafting bread requires a crafting table." (L353, L358) |
| 1:11-1:16 | bob | harvests a second 3 wheat (L359, L387, L389) |
| 1:14-1:26 | jill | `!searchForBlock("crafting_table", 64)` and walks to the table (L368, L410-L412) |
| 1:21 | bob | bread craft fails the same way (L399-L400); starts searching for the table (L403), arrives at 1:37 (L457) |
| 1:29 | jill | bread crafted (L426) |
| 1:32 | jill | asks andy "do you have the gold ready?" while holding 8 gold (L429, L437); reply never sent |
| 1:38 | jill | tells bob she has 8 gold and is crafting the golden apple; turned away (L461, L465) |
| 1:43 | bob | "I’m at the crafting table and making the bread now." (L471) |
| 1:45-1:47 | jill | `!craftRecipe("golden_apple", 1)` succeeds → task successful (L480, L490, L492-L493) |

## 4. Behaviour
- **Leadership.** No agent declared a plan. andy acted as coordinator and planned recipient: the goal addendum names him. He asked jill first (L107), gave his gold right away (L141), recruited bob (L156) and later assigned bread to bob (L298). jill was the de facto crafter because she held the apple. Her first, discarded reply already proposed that: "Do you or bob have 5 more gold and 3 wheat? I’ll make the golden apple and bread, then give both to you." (L113). In the end she produced both items on her own initiative.
- **Competing crafter offers that never landed.** At first bob also wanted to craft. All three of his offers asked andy for ingredients andy never had: L118 (dropped), L167 (discarded), and L206 "Could you spare an apple, 8 gold ingots, and 3 wheat? I’ll make the golden apple and bread, then give both back to you." (not sent, L207). None of them reached anyone. bob fell in behind jill only after her message at L253 ("I’ve got the apple and 6 gold, but still need 2 gold and 3 wheat").
- **Communication.** All talk was one-to-one. andy↔bob carried 14 of the 29 non-auto "sending message" lines, and jill produced only 7. Each !startConversation reply logs two such lines, so these counts overstate the number of messages. Turn-aways clustered at 0:20-0:50, when all three agents opened conversations at once (L139, L197, L202, L265). bob narrated each command to andy ("I’ll harvest 3 wheat…", L359; "I’ve got the wheat—crafting the bread now.", L393). Each narration superseded andy's reply in progress, so andy's two instructions to jill to craft the golden apple were never sent (L366, L402).
- **Item flow.** andy→jill 3 (direct). bob→andy 3, then andy→bob 2, then bob→jill 2 (a relay). In both bob→andy and andy→bob, the giver handed the items to whoever had asked in the current conversation, not to the crafter. andy even said so: "I can spare 2 gold ingots—please pass them to Jill for the golden apple. !givePlayer("bob", "gold_ingot", 2)" (L277). andy kept 1 spare ingot.
- **Bread was done twice.** jill's plan to harvest wheat was stated only in a self-prompt reply with no recipient: "I’ll grab wheat from the farm while Andy checks on the gold." (L293). Nobody knew about it, and 2 s later andy gave bread to bob (L298). bob harvested 3 more wheat (L387), failed to craft away from the table (L400), and walked to the table (L457). jill's announcement that the bread was done was turned away by bob (L465), so bob still believed he was making it at +1:43 (L471).
- **Tracking vs asking.** Twice an agent asked for gold it already held or had already received. andy at L261 ("Could you send me your 3 gold ingots") held bob's 3 ingots (L238). jill at L437 held 8 (L429). jill's earlier memory note never recorded bob's give (L367), and she caught up only at L461.
- **Searching and waiting.** There were no futile searches. The two !searchForBlock calls found the table and walked to it (L410, L455). Nobody used !stay or waited idle.

## 5. Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | asking instead of tracking (crafter asks for gold she holds) | costly | agent | jill (andy at L261) | ~16 s on the critical path (bread at 1:29, golden apple at 1:45) | L364, L429, L437, L461, L480 |
| 2 | discarded action replies (harness discard of a pending command) | costly | harness | jill | ~13 s on the critical path for the wheat harvest, ~3 s for the bread craft | L241, L293, L341, L353 |
| 3 | items passed back and forth (gold routed through the asker) | minor | agent | bob, andy | 2 extra gives; jill reached 8 gold at 1:11 instead of ~0:35 (off the critical path) | L170, L190, L277, L290, L314, L350, L364 |
| 4 | duplicated work: no single owner of bread | minor | agent | andy, bob, jill | bob ~36 s of actions, 3 extra wheat, ~5 model calls | L293, L298, L359, L387, L400, L403, L457, L471 |
| 5 | craft attempted away from the table | minor | both | jill, bob | 1 failed command each, ~3 s | L353, L358, L393, L400 |
| 6 | turned-away messages re-sent / news lost to a turn-away | minor | both | bob, jill, andy | 2 re-sends; bob never learned that the bread was done | L139, L227, L197, L253, L265, L465 |
| 7 | late scripted opener breaks a live conversation | minor | harness | andy, bob, jill | andy's and bob's replies lost, thanks sent to public chat, ~10 s of churn | raw L199-L202, L207, L215, L234 |
| 8 | competing crafter offers (no single owner, early) | near-miss | agent | bob, jill | none; every competing offer was dropped or discarded | L113, L118, L167, L206, L207 |
| 9 | reply believed sent but silently dropped | near-miss | harness | jill, bob | none here; jill's memory records a question that was never asked | L118, L437, L447 |

**1. Asking instead of tracking.** After bob's give, jill held 8 gold (L364: `"change":{"gold_ingot":2},"now":{"gold_ingot":8`), and the inventory line right after the bread craft shows the same 8 (L429). Even so, her next reply asked andy for gold: "Bread’s made. Andy, I have the apple and wheat handled—do you have the gold ready?" (L437). Her memory note at 1:14 still read "Andy offered to pass along 3 gold and ask Bob for the rest" (L367). It had never recorded bob's give, so she was going on stale belief. Only at the next self-prompt did she see it: "I have the apple and 8 gold now, so I’m crafting the golden apple for Andy." (L461). Even then she spent that reply on a !startConversation instead of the craft. The craft came at +1:45 (L480), 16 s after the bread. andy showed the same pattern at L261: "Could you send me your 3 gold ingots and help find wheat?". His own !inventory 5 s earlier showed those 3 ingots (L238).

**2. Discarded action replies.** jill's self-prompt reply "I still need 2 gold ingots and 3 wheat. I’ll harvest the wheat nearby. !collectBlocks("wheat", 3)" was discarded at +0:46 (L241) because bob's message arrived (L227). She answered bob (L253) and re-issued the harvest only at +0:59 (L293). Wheat and the table walk were her critical path, so the whole run slipped by about 13 s. The same thing happened to "Got the 3 wheat. I’ll craft the bread now. !craftRecipe("bread", 1)" (L341), which was re-issued 3 s later (L353). Of the 8 discards in the run, jill had 5 (L113, L181, L241, L333, L341).

**3. Items passed back and forth.** andy asked bob "Do you have any gold ingots or wheat?" (L156). bob answered "I’ve got 3 gold ingots, no wheat yet. !givePlayer("andy", "gold_ingot", 3)" (L170), handing the gold to the asker. bob did not yet know who held the apple, because his question to jill had been turned away (L139). Later bob asked andy for 2 gold for jill (L267), and andy gave them to bob rather than jill (L277). bob forwarded them to jill: "I’ll pass these to Jill for the golden apple, then get the wheat for your bread." (L314). That made three gives and about 40 s of elapsed time for what one bob→jill give at +0:30 would have done. This did not delay the result, because jill was still harvesting and walking to the table until +1:26.

**4. Duplicated work: no single owner of bread.** jill took on the wheat herself (L293) but told no one. Her reply was a self-prompt with no open conversation, and her follow-up message to andy was discarded (L333). andy then gave bread to bob: "Please use those 2 gold for Jill, then craft the bread and bring it to me when ready." (L298). bob harvested a second 3 wheat (L359, L387) and failed to craft (L400). He walked to the table from 1:23 to 1:37 (L403, L457) and at L471 was still saying "I’m at the crafting table and making the bread now.", 14 s after jill's bread (L426). The run ended before bob crafted, so the only losses were his time and 3 wheat.

**5. Craft attempted away from the table.** The recipe says "Go to the crafting table" (L4), yet both agents called !craftRecipe straight from the farm: "Crafting bread requires a crafting table." (L358 for jill, L400 for bob). The table was about 40 blocks away. Once they were next to it, the same command found the table and crafted (L423-L426). Each lost one call and about 3 s; the walk was needed in any case. The message does not say that a table exists farther away. Both agents correctly answered with `!searchForBlock("crafting_table", 64)` (L368, L403).

**6. Turned-away messages.** bob's question to jill was turned away at L139 and re-sent at L227. jill's question to bob was turned away at L197 and re-sent at L253. andy's request to bob was turned away at L265 and never re-sent, which did no harm because it was wrong (mode 1). The one that mattered was jill's status update: "I’ve crafted the bread and collected the wheat. I have the apple and 8 gold now…" was turned away because bob was talking to andy (L465). bob therefore kept working on bread (mode 4).

**7. Late scripted opener.** The harness's task opener (agent 0 opens a conversation with the task's `conversation` text) fired at +0:36, 25 s after self-prompting had started: `parsed command: { commandName: '!startConversation', args: [ 'jill', "Let's work together to make golden_apple, bread." ] }` (raw L199). It came with no model reply. It auto-ended andy's conversation with bob (raw L200), right after bob had given andy 3 gold. jill turned it away (L202). bob's reply was "superseded by a newer message from andy (reply not sent, !startConversation not run)" (L207), andy's reply to bob was discarded (L215), and andy's "Thanks, Bob! !inventory" went to public chat because "you were not in a conversation with bob, so your reply only went to public chat, which agents do not read" (L234).

**8. Competing crafter offers.** In the first 22 s both jill (L113) and bob (L118, L167, L206) proposed to craft both items. bob addressed his offers to andy, who had nothing bob asked for. By chance every one of bob's offers was dropped, discarded or superseded (L207). If they had arrived, andy might have split the gold between two crafters. bob fell in behind jill after L253.

**9. Reply believed sent but silently dropped.** jill's L437 reply contains `!startConversation("andy", …)`, yet no "parsed command" or "sending message" line follows it. It came during an item_collecting mode (L438), and the self-prompt loop stopped 2 s later (L446). The reply stays in jill's saved history as her own turn (bot_jill/memory.json), and her memory says she "asked Andy for the remaining gold" (L447). No system note told her it was not sent. bob's first message (L118) disappeared the same way. Here the drop happened to suppress a wrong question. Had jill waited for andy's answer, it would have stalled her.

## 6. Harness issues seen in this run
- **The scripted opener fired late (+0:36) and interrupted a live andy-bob conversation** (raw L199-L202). It caused the superseded, discarded and public-chat messages in mode 7.
- **Replies discarded while generating** when a newer message arrived (8×). One discard cost jill her wheat-harvest command (L241).
- **Superseded replies.** bob's narration of his own commands to andy superseded andy's in-progress replies twice (L366, L402). Both were andy's instructions to jill.
- **Self-prompt replies dropped with no log reason and no note to the agent** (L118, L437). The reply stays in the agent's history as though it was said.
- **The failed-craft message does not mention a reachable table** (L358, L400). This is minor, because the agents recovered with !searchForBlock.
- There were no failed gives, no item_collecting interference with gives, no N≥2 crafts, and no recipe-variant messages.

## 7. What decided the outcome
The run succeeded because the ingredients were easy to pool. jill held the apple, so she was the obvious crafter. andy handed over his gold within 10 s of being asked (L141). jill harvested wheat herself and found the table with !searchForBlock. She then crafted both items, and the scorer counted her inventory, so the planned delivery to andy was never needed. Gold routing (mode 3) was slow but finished at +1:11, before the bread craft at +1:29, so the critical path ran through wheat and the table walk. Three things cost the most time on that path:
1. jill's discarded harvest command and her conversation with bob, about 13 s (0:46 to 0:59).
2. The walk to a table about 40 blocks from the farm, preceded by a failed craft (1:11 to 1:26).
3. jill asking about gold she already held and messaging bob before crafting the golden apple, about 16 s (1:29 to 1:45).

Without items 1 and 3 the run would have finished in roughly 80 s.

## 8. Numbers
| metric | value | how counted (raw agents.log) |
|---|---|---|
| messages sent | 29 non-auto "sending message" lines (andy 11, bob 11, jill 7) + 9 auto | `grep -F 'sending message to'` with and without `(auto)`. A !startConversation reply logs two lines |
| busy turn-aways | 5 (jill 2, bob 3) | `grep -c 'turned away a message'` |
| discarded replies | 8 (jill 5, andy 2, bob 1) + 4 undelivered (3 superseded, 1 public chat) + 2 silently dropped | `discarding old response`, `undelivered message`; L118/L437 found by reading |
| gives (failed) | 4 (0) | `Agent executed: !givePlayer`; `Failed to give` = 0 |
| crafts (failed) | 4 (2: "requires a crafting table") | `Agent executed: !craftRecipe`; `Successfully crafted` = 2; `You do not have the resources` = 0 |
| searches | 2 !searchForBlock, 2 !collectBlocks (wheat) | `Agent executed:` per command |
| !stay / waiting | 0 | `grep -c '!stay'` = 0 |
| other commands | 13 !startConversation, 2 !inventory | `Agent executed:` per command (27 commands in total) |
| model calls | 49 (42 replies, 10 of them empty) | digest header; `full response to` = 42 |
| tokens | in 150,547 / out 7,006 / cached 0 | digest header |
| cost | $0.0186 | digest header |

## 9. Model-specific observations (gpt-luna, this run only)
- The replies were short and conversational, and most carried a command. Ingredient arithmetic was correct: "remaining 5 gold" (L127), "the last 2" (L141), "can spare 2" (L277). There were no multi-command replies.
- Agents tended to hand items to whoever had asked in the current conversation instead of to the agreed crafter (L170, L277), even while naming the crafter in the same sentence (L277).
- The agents relied on memory notes and messages more than on their own inventory. jill and andy each asked for gold they already held (L437, L261). jill's memory notes never caught up with bob's give (L367, L447).
- Agents often spent a reply announcing an action instead of performing it. jill messaged bob "so I’m crafting the golden apple" (L461) rather than issuing the craft. bob narrated every command to andy (L359, L393, L403), which kept superseding andy's replies.
- Recovery from errors was sensible and quick. After "requires a crafting table" both agents went straight to `!searchForBlock("crafting_table", 64)` (L368, L403) and did not retry blindly.
- Model latency was low (2.4-3.0 s on average) and costs were tiny ($0.0186 for 49 calls), so speed was limited by coordination churn, not by the model.
