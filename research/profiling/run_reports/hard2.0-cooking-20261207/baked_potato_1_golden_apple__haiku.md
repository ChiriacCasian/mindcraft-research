# baked_potato_1_golden_apple · haiku · 3 agents · successful

Run folder: `hard2.0-cooking-20261207/20261207-182328_multiagent_cooking_2_1_baked_potato_1_golden_apple_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5` · harness 09def9f50aa1 · **227 s** of 500 s · cost **$0.0472** · tokens in 424,570 / out 9,444 / cached 0 · **98 model calls** (andy 27, jill 23, bob 48) · avg latency ~1.22 s (andy 1.23, jill 1.19, bob 1.24). About 120 s of model time in total across the three agents. andy, who was on the critical path, spent about 33 s (15 % of the run) waiting on model calls.

## 1. Summary
andy became the single crafter early. bob called him "our crafter" (L147) and handed over the apple and 3 gold by +00:24. jill harvested a potato and gave it to andy (+00:57), and andy baked it in the pre-fuelled furnace at +01:25. The golden apple then took another 2:14. andy had claimed "9 gold" since +00:27 (L192) without checking. The true count was 6 (L187), so the shortfall only showed up at the crafting table (L537, +01:30). Next came a 92 s stall in which neither jill nor andy made any model call (+01:30 to +03:02). When jill finally sent 2 gold, bob was standing next to andy and his item collecting picked it up (L792). The team, which had only 1 gold to spare, finished because andy correctly worked out that bob now held the gold (L899). bob spent about half the run's model calls cut off from the others. andy turned away all 7 of his conversation requests, and bob baked a second, unused potato.

## 2. Task and starting position
- Target: 1 `baked_potato` + 1 `golden_apple` (cooking task, recipes given in the goal text).
  - baked_potato = 1 potato (harvest a `potatoes` crop on the farm) smelted in a furnace. The world furnace at (-1,-59,-23) came with 64 coal already in its fuel slot (L112, L482), so no coal had to be supplied.
  - golden_apple = 1 apple + 8 gold_ingot at the crafting table (-1,-59,-25) (L112).
- Starting inventories (L57-L65): andy coal 3, gold 3 · jill coal 3, gold 3 · bob coal 3, gold 3, **apple 1**.
- Team total gold was 9 against 8 needed, so there was **1 gold of slack**. Potatoes had to be harvested, and nobody started with one. Coal was not needed at all, because the furnace was already fuelled.
- To succeed, the crafter had to collect the apple plus 8 gold from at least two other agents and get a potato from the farm.

## 3. Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:11 | andy | First plan: "I'm short on apples and potatoes, so I'll ask the others." Asks jill for a potato and an apple, and offers to bake and craft (L103) |
| 00:13 | bob | Asks andy "Can you spare 5 gold ingots and an apple?" while holding the only apple himself (L114) |
| 00:15-00:21 | bob, andy | First turn-aways: bob turns away jill (L140), andy turns away jill (L166) |
| 00:17-00:24 | bob→andy | "Sounds good, you're our crafter." (L147). Apple received (L159), 3 gold received (L183). andy now has apple 1, gold 6 (L187) |
| 00:27 | andy | "I've got 1 apple and 9 gold now" (L192). This is false (true count 6) and carries into his memory (L363, L462, L536, L748) |
| 00:28-00:39 | jill | Searches for farmland (L203) and then potatoes (L215), and harvests 1 potato (L268). Item collecting picks up 2 more (L278) |
| 00:32 | harness | Injected starting conversation andy→jill (L242) ends andy's conversation with bob (L243). bob's reply is superseded (L248) |
| 00:51-00:57 | jill→andy | Potato handed over (L326, L353) |
| 00:56 | bob | Cut off from both teammates: "Jill's busy. I'll head to the farm and grab a potato myself." (L339) |
| 00:58-01:01 | jill→andy | Coal give (not needed) fails: "bob picked up 1." (L391) |
| 01:14-01:25 | andy | Smelts at the furnace (L474): "Successfully smelted potato, got 1 baked_potato." (L521) |
| 01:20-01:34 | bob | Smelts at the same furnace (L505). His potato is in it (L512). "Failed to smelt potato." (L548), and his potato is gone (L555) |
| 01:27-01:30 | andy | At the crafting table with gold 6 (L535): "I'm short 2 gold ingots for the golden apple." Asks jill (L537) |
| 01:30-03:02 | jill, andy | **92 s with no model call** from jill. andy gets the 30 s nudge (L618) and does not act. andy turns away bob 4 times (L563, L583, L686, L713) |
| 01:43-02:32 | bob | Harvests 4 potatoes (L600). His first smelt never runs (L628, L641). Runs !viewChest (L648) and !clearFurnace (L663), then bakes a **second, unused** baked_potato (L679) |
| 03:02 | andy | After the 60 s nudge (L731): "Jill, I've got 6 gold, so I need 2 more." (L734) |
| 03:04-03:15 | jill→andy | Gives 2 gold. bob, standing next to andy (L801, L804), picks them up (L792, L796) |
| 03:17-03:19 | jill→andy | Gives her last gold. andy now has 7 (L834, L848) |
| 03:26-03:33 | andy | Checks his inventory (L872), then: "Bob grabbed Jill's drops, so Bob should have the extra gold." Asks bob (L899-L901) |
| 03:34-03:37 | bob→andy | Gives 1 gold (L928). andy now has 8 (L938) |
| 03:43-03:44 | andy | "Successfully crafted golden_apple, you now have 1 golden_apple." (L978). Task successful (L980) |

## 4. Behaviour
- **Leadership and plan.** All three opened by asking the others for help (L103, L109, L114), with no inventory exchange first. The ownership question was settled by bob's reply to andy: "Sounds good, you're our crafter." (L147). bob shipped his apple and 3 gold within 7 s. jill also proposed andy as the end point: "Let's send all the food to you in the end." (L109). After that andy was the clear owner, and nobody questioned it.
- **Inventory beliefs.** andy's count after bob's give was wrong from the start: he said 9 gold (L192) while his inventory line showed 6 (L187). He did not check his inventory until +03:09 (L757). jill offered her gold three times (L109, L281, and "I still have 1 coal and 3 gold ingots if you need them." L509), but andy never took it up, because he believed he already had enough. The potato hand-over at +00:51-00:58 happened with jill standing next to andy, so the gold could have gone with it.
- **Potato.** jill found the farm on her own. Because both teammates were busy, she said "I'll head to the farm and grab a potato while I wait." (L201), searched for `potatoes` as the recipe instructed (L215), and delivered the potato. andy's "Bring your coal to the furnace so we can bake it." (L304) followed the recipe text. jill therefore spent a give on coal (L368), which the pre-fuelled furnace did not need (L482).
- **Communication pattern.** The andy–jill conversation stayed open from about +00:32 until andy switched to bob at +03:33 (L901). So andy turned bob away 7 times (L436 to L839), and jill turned him away twice (L318, L728). bob never learned that andy had the potato or the baked potato. He went on with stale plans: "I'll bake it in the furnace, then send it to you" (L432), and later "Send me the apple and 8 gold ingots when you can" (L706), which would have moved the crafter role to himself. Between retries bob ran !stay with growing waits (10 s, 15 s, 20 s, 30 s: L695, L740, L814, L855). Seven of his replies went to public chat (L340 … L856). The system warned him 5 times that they were not delivered (L343, L461, L577, L699, L818). He kept writing narration anyway.
- **Waiting.** andy waited 92 s for jill's answer about the gold. He ignored the 30 s nudge (L618) and re-asked only after the 60 s nudge (L734). jill had chosen a passive role earlier: "I'll hang back here and keep an eye on the golden apple side." (L451).
- **Recovery.** Both teammates read the failed gold hand-over correctly. jill said "Bob keeps grabbing the drops." (L819), but she said it inside her conversation with andy, so bob never saw it. andy worked out that bob held the gold (L899) and asked bob directly, and bob complied within 1 s (L915). This one correct inference saved the run, because after bob's pickup the team had no other spare gold.

## 5. Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | Silent stall (agent stops replying while messages arrive) | costly | harness | jill, andy | 92 s (+01:30 to +03:02), 41 % of the run | L543-L544, L618, L731, L734 |
| 2 | Untested belief: phantom gold count | costly | agent | andy | Gold shortfall found at +01:30 instead of +00:27. The gold could have travelled with the potato at +00:51 | L187, L192, L363, L535, L537, L748 |
| 3 | Failed hand-over (bystander pickup) | costly | both | jill, bob | 2 gold and 1 coal diverted to bob. ~25 s and one extra request round. Spare gold dropped to 0 | L391, L405, L792, L796, L819, L899 |
| 4 | Turned-away messages re-sent (isolated teammate) | costly (tokens) | both | bob, andy | bob made 48 of 98 calls ($0.0241, 51 % of cost). 7 requests to andy and 2 to jill were turned away | L436, L563, L583, L686, L713, L776, L839, L318, L728 |
| 5 | Stale second-hand information → duplicate work | minor | agent | bob | ~1:40 of bob's time, 5 potatoes harvested, 1 unused baked_potato | L339, L432, L600, L679, L706 |
| 6 | Shared-furnace collision | near-miss | both | andy, bob | bob's potato lost and the furnace's 63 fuel coal ended up in andy's inventory. andy's bake could have been the one that failed | L474, L505, L512, L515, L535, L548, L555 |
| 7 | False requirement: coal hand-over | minor | agent | andy, jill | 1 give, 1 coal lost to bob, a retry planned | L304, L368, L391, L428 |
| 8 | Discarded or superseded replies | minor | harness | all | 6 replies dropped. jill's coal retry (L431) never ran, which was harmless | L239, L248, L292, L411, L431, L965 |
| 9 | Command silently not run | minor | harness | bob | ~15 s plus 2 wasted commands (!viewChest, !clearFurnace) | L626-L630, L641, L648, L663 |
| 10 | Template echo instead of a reply | minor | agent | andy | 1 meaningless message to bob | L211 |
| 11 | Stale memory summary | minor | agent | andy, jill | None directly, but it kept the false gold count alive | L748, L864 |

**1. Silent stall.** At +01:30 andy asked jill for 2 gold. The log shows "jill responding to andy / received message from andy : (81 chars)" (L543-L544), but jill's token_usage.jsonl has no call between 17:25:04 and 17:26:47, and no reply was ever written. andy received "jill hasn't responded in 30 seconds, respond with a message to them or your own action." (L618) and also made no call until the 60 s nudge. Only then did he write "Jill, I've got 6 gold, so I need 2 more. Can you send them over?" (L734), and jill answered within 1 s (L743). Just before the stall, one andy reply produced two messages to jill in the same millisecond: the full text including a `!startConversation` to an agent he was already talking to, and the startConversation message itself (L541, L542). Whether this caused the stall is not shown. This was the largest single time sink of the run.

**2. Untested belief: phantom gold count.** After bob's give, andy's inventory line read `"gold_ingot":6` (L187), but andy replied "I've got 1 apple and 9 gold now" (L192). His memory repeated "Andy has apple, 9 gold (8 needed)" (L462, L536), and even after he had said 6 (L734) his memory still read the same at L748. He found the truth only at the crafting table: "I'm short 2 gold ingots for the golden apple." (L537). Because of the false belief he ignored jill's repeated gold offers, for example "I still have 1 coal and 3 gold ingots if you need them." (L509). That pushed the whole gold phase behind the potato phase, which exposed it to the stall (mode 1) and to the failed give (mode 3).

**3. Failed hand-over (bystander pickup).** Both of jill's failed gives went to bob. The first was "Failed to give coal to andy, it was never received: bob picked up 1." (L391), while bob was harvesting next to andy at the potato patch ("Picked up 2 items (1 coal, 1 potato)." L405). The costly one was "Failed to give gold_ingot to andy, it was never received: bob picked up 2." (L792). bob was waiting with !stay at (5.4,-60,-22.5), right beside andy at (5.5,-60,-22.4) (L801, L804). jill diagnosed it: "Bob keeps grabbing the drops. Bob, stand back so Andy can get the gold." (L819). With jill out of gold, the run then depended on bob giving 1 of the 2 back. That happened only after andy's inference (L899).

**4. Turned-away messages re-sent (isolated teammate).** bob sent seven `!startConversation` requests to andy, at L432, L559, L579, L682, L706, L769 and L835. All seven were turned away because andy stayed in his conversation with jill (L436 … L839). bob's own words show he was waiting and retrying: "Andy's busy. I'll hold onto the baked potato and try again shortly." (L693) and "Everyone's busy. I'll wait a bit and retry Andy." (L738). He never got a reply until andy contacted him. The harness auto-rejects these requests, but andy also kept the jill conversation open the whole time, even through 92 s of silence. bob alone accounts for about half the calls, tokens and cost of the run.

**5. Stale second-hand information → duplicate work.** Cut off from the others, bob worked from what he last knew: that andy still needed a potato ("Met Andy at farm; he needs a potato to finish." L397). He harvested, baked, failed, harvested 4 more (L600) and baked a second baked_potato at +02:32 (L679). andy had baked his at +01:25. bob then tried to pull the ingredients to himself: "Send me the apple and 8 gold ingots when you can" (L706). This cost no time on the critical path. It did put bob next to andy, which caused mode 3.

**6. Shared-furnace collision.** andy started `!smeltItem("potato", 1)` at +01:14 (L474), and bob started his at the same furnace at +01:20 (L505). bob's open showed `{"potato":1,"coal":63}` (L512). andy's smelt closed the furnace empty (L515) and succeeded (L521). andy's inventory then gained `"coal":63` and kept potato at 3 (L418 → L535), which is consistent with andy pulling out bob's raw potato and the furnace's fuel. bob got "Failed to smelt potato." (L548) and lost his potato (L555). The redundant bake was the one that failed. If the timing had been reversed, the critical-path bake could have failed instead.

**7. False requirement: coal hand-over.** The recipe text says "Get coal from your inventory or other agents", so andy asked "Bring your coal to the furnace so we can bake it." (L304). jill sent coal (L368), the coal ended up with bob (L391), and she planned a retry: "Bob grabbed the coal by mistake. Trying again." (L428). The furnace already held 64 coal (L112, L482).

**8. Discarded or superseded replies.** There were 3 "received new message while generating, discarding old response" lines (L239 jill's collect, L292 andy's !nearbyBlocks, L411 bob's startConversation). There were also 3 replies "superseded by a newer message", none of which ran: L248 bob's !stats, L431 jill's coal retry, and L965 bob's offer. All were redundant or were re-issued later, so the cost was small.

**9. Command silently not run.** bob replied "Got to the furnace. Putting coal and a potato in. !smeltItem("potato", 1)" (L626), but no parsed command or result follows. The log shows "self prompt loop stopped" and an item_collecting mode run instead (L630-L636). bob noticed it ("Smelting didn't seem to start." L641) and ran !viewChest on a furnace ("Could not find a chest nearby." L648) and then !clearFurnace before retrying.

**10. Template echo.** andy's whole reply to bob at +00:30 was `{"reasoning": "...", "text": "..."}` (L211). bob ignored it ("On my way!" L222).

**11. Stale memory summary.** andy's memory kept "9 gold" after he had said 6 (L748). jill told andy "the potato is smelting" at +03:24 (L864), two minutes after it had been baked (L521).

## 6. Harness issues seen in this run
- **No model call for 92 s** for jill after an incoming message (L543-L544), and for andy after the 30 s nudge (L618). Mode 1.
- **Bystander item collecting** picked up both of jill's gives, the coal (L391) and the gold (L792).
- **!smeltItem empties the whole furnace**, including another agent's input and the world fuel. andy gained 63 coal plus bob's raw potato (L512, L515, L535).
- **The injected starting conversation** (andy→jill at +00:32, L242) ended andy's active conversation with bob (L243) and superseded bob's reply (L248).
- **A reply whose command never ran**, with no notice to the agent (bob, L626-L630).
- **One reply produced two messages** to the same agent (text + startConversation while already in that conversation, L541-L542). In the end-of-conversation notice jill later received, several of andy's replies were glued together, e.g. "!inventoryGot 7 gold and the apple now." (L933).
- As expected in 09def9f50aa1, there is no "commands not run" notice (0 hits). It was not needed here: no reply contained two commands that mattered.

## 7. What decided the outcome
Success came from three early decisions. bob immediately made andy the single owner and moved the apple and 3 gold to him (L147-L183). jill fetched a potato on her own (L215-L268). The furnace was pre-fuelled, so andy's bake worked on the first try (L521). The baked potato was finished at +01:25.

The remaining 2:19 went to the gold. The chain was:
1. andy's untested "9 gold" belief (L192) meant nobody sent gold while jill stood next to andy at +00:51.
2. The shortfall surfaced only at the table (L537).
3. jill and andy then went 92 s without a model call (L543 to L734).
4. bob, idle next to andy, picked up jill's 2 gold (L792).
5. andy's inference "Bob should have the extra gold" (L899) and bob's 1-second compliance closed the gap with no gold to spare.

Without step 5 the team would have had 7 gold in andy's hands and 2 in bob's, with bob otherwise unreachable.

## 8. Numbers
| metric | value | how counted (raw agents.log unless noted) |
|---|---|---|
| messages sent | 48 (andy 21, jill 13, bob 14) | `grep 'sending message to' \| grep -v '(auto)'`, matches the digest header |
| busy turn-aways | 12 (andy 8: 7 from bob, 1 from jill · jill 2 · bob 2) | `grep -c 'turned away a message'` (+2 automatic endConversation messages = 14 automatic messages) |
| discarded / superseded replies | 3 / 3 | `grep -c 'discarding old response'`, `grep -c 'superseded by a newer message'` |
| replies sent only to public chat | 7 (all bob) | `grep -c 'undelivered message to .*: you were not in a conversation'` |
| gives (failed) | 7 (2), all to andy: bob 3 (0 failed), jill 4 (2 failed) | `parsed command: { commandName: '!givePlayer'` · `grep -c 'Failed to give'` |
| crafts (failed) | 1 (0) | `Successfully crafted` · `You do not have the resources` = 0 |
| smelts (failed) | 3 run (1 failed) + 1 never run | `commandName: '!smeltItem'`, `Successfully smelted` = 2, `Failed to smelt` = 1 |
| searches | 9 !searchForBlock (bob 5, jill 2, andy 2) + !viewChest 1, !clearFurnace 1 | parsed-command counts |
| !stay / waiting | 4 !stay (bob: 10, 15, 20, 30 s) + 2 "hasn't responded" nudges | parsed-command counts, `grep -c "hasn't responded"` |
| !inventory | 4 (andy 3, bob 1) | parsed-command counts |
| model calls | 98 (andy 27, jill 23, bob 48), 14 empty replies (bob 7, jill 5, andy 2) | `bot_*/token_usage.jsonl` line counts · `full response to X: """"` |
| tokens | in 424,570 · out 9,444 · cached 0 (~4.3k in / ~96 out per call) | digest header |
| cost | $0.0472 (andy $0.0121, jill $0.0109, bob $0.0241) | digest header |
| time split | potato phase 0:00-1:25 · gold phase 1:30-3:44 (stall 92 s, failed give ~25 s) | timeline above |

## 9. Model-specific observations (haiku, this run only)
- Replies were short and action-first (about 96 output tokens per call), usually one narrative sentence and one command. The team was fast when the facts were right: the whole potato chain took 85 s.
- Counts were stated confidently without checking. andy said "9 gold" with his inventory line showing 6 (L187, L192), carried the number in memory summaries, and checked his inventory only after a hand-over seemed missing (L757, L872).
- Good causal recovery from a failed hand-over: both jill (L819) and andy (L899) correctly blamed bob's pickup, and andy redirected the request to bob.
- Waiting showed up as retrying rather than changing strategy. bob re-sent nearly the same request 7 times and lengthened his !stay each time. He kept narrating to public chat (7 replies) despite 5 explicit "NOT delivered" warnings (L343 … L818), although his memory did record "Andy only reads msgs inside convo" (L863).
- There were 14 empty replies and one template-echo reply (`{"reasoning": "...", "text": "..."}`, L211). None broke the run.
- bob used the wrong tool on a furnace (!viewChest, L643) before finding !clearFurnace, which suggests the furnace commands were not well known.
