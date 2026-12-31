# baked_potato_1_golden_apple · gpt-luna · 3 agents · successful

**Run** `hard2.0-cooking-20261207/20261207-182534_multiagent_cooking_2_1_baked_potato_1_golden_apple_gpt-luna+gpt-luna+gpt-luna` · harness 09def9f50aa1 · **76 s** (success at +01:13, L388-L390; limit 500 s) · cost **$0.0135** · tokens in 110,847 / out 4,839 / cached 0 · **34 model calls** (andy 13, jill 9, bob 12) · avg latency andy 1.92 s, jill 3.41 s, bob 3.08 s (call-weighted mean about 2.7 s). Summed model time is about 93 s across the three agents. That is roughly 33 % (andy), 40 % (jill) and 49 % (bob) of the 76 s wall time spent waiting on the model.

## 1. Summary
Bob held the only apple, so the run's critical path was: bob harvests a potato, bakes it, collects 5 more gold, then crafts. Bob did all four steps (L185, L226, L342 to L360, L365) and the task finished at +01:13. The first 22 s were spent on talk. All three agents announced that they were making the food (L110, L114, L118). Their conversation openings crossed and turned each other away (L142, L151). Bob's reply saying "I've got an apple" was generated but never sent (L114). Because of that, andy never learned where the apple was. He harvested potatoes in parallel that nobody used (L244), and he kept asking for an apple until the end (L258, L309, L372). The largest delay on the critical path was bob's request for 5 gold (L264). Andy turned it away at L272 while he was "in a conversation" with jill, who had refused him in the same millisecond (L262). Bob re-sent the request 14 s later (L333), andy gave at once (L342), and the golden apple was crafted 13 s after that.

## 2. Task and starting position
- **baked_potato**: 1 potato from the farm (`searchForBlock("potatoes")`), coal, and the furnace. World setup put a furnace at -21,-59,13 preloaded with 64 coal and a crafting table at -21,-59,11 (L102).
- **golden_apple**: 1 apple + 8 gold_ingot at the crafting table.
- Start (L57-L66): andy coal 3, gold 3; jill coal 3, gold 3; **bob coal 3, gold 3, apple 1**.
- Pool: 9 gold (8 needed), 1 apple (bob), 9 coal plus 64 in the furnace. Nothing was missing. The only things to obtain were a potato from the farm and 5 gold moved to the apple holder (bob). The minimum plan was 2 gives to bob plus a harvest, a smelt and a craft.
- The prompt also says (bob's history file; source `src/agent/tasks/tasks.js:335`): "In the end, all the food items should be given to one single bot whose name starts with andy or Andy." The success check is per agent (`checkItemForSingleAgent`), so bob holding both foods was enough. This delivery instruction shaped the agents' plans (L138, L218, L291, L318) but in the end it was never needed.

## 3. Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:06 | all | starting inventories (L57, L61, L66) |
| 00:10 | andy | opens with jill: "Hey Jill, I’m working on a baked potato and golden apple." (L110) |
| 00:10 | bob | reply to andy "I’ve got an apple, 3 gold, and coal..." generated, never parsed or sent; self-prompt loop stopped and restarted (L114, L115, L123) |
| 00:11 | jill | own claim "I’m making the baked potato and golden apple" discarded because andy's message arrived (L118) |
| 00:15 | jill, bob | crossed openings: jill turns bob away (L142), bob turns andy away (L151); all three conversations end (L155-L159) |
| 00:22 | bob | first physical action: `!searchForBlock("potatoes", 64)` (L160) |
| 00:28 | bob → jill | "I have an apple and 3 gold; with your 6, we have enough." and collects potatoes (L185) |
| 00:30 | andy | starts his own potato search (L189) |
| 00:31 | harness | scripted opener andy → jill "Let's work together..." turned away by jill (L192-L194) |
| 00:32 | bob | 4 potatoes (L201, L208) |
| 00:36 | jill | `!givePlayer("andy", "gold_ingot", 3)`; it lands at +00:46 (L218, L282, L288) |
| 00:37 | bob | `!smeltItem("potato", 1)` (L226) |
| 00:41 | andy | 4 potatoes (L244, never used); second collect "Broke 1 potatoes; received nothing." (L254) |
| 00:44 | andy → jill | asks for 3 gold and an apple, turned away (L258, L262) |
| 00:44 | bob → andy | "Can you pass me 5 ingots..." turned away by andy (L264, L272) |
| 00:49 | bob | baked_potato 1 (L299) |
| 00:51 | andy → bob | competing ask: "Could you spare an apple and 2 gold ingots" (L309) |
| 00:52 | bob | reply that would have given the baked potato to andy discarded (L318) |
| 00:58 | bob | false-belief reply discarded (L330); re-asks andy for 5 gold (L333) |
| 01:00 | andy | `!givePlayer("bob", "gold_ingot", 5)`; bob has 8 gold + apple at +01:05 (L342, L359, L360) |
| 01:07 | bob | `!craftRecipe("golden_apple", 1)` (L365) |
| 01:09 | andy | asks jill for an apple; not delivered (superseded) (L372, L373) |
| 01:13 | bob | "Successfully crafted golden_apple..."; Task successful (L388-L390) |

## 4. Behaviour
- **Leadership.** At first nobody led. Each agent's first reply claimed the job: andy (L110), bob ("I’ll make the food and bring it to you", L114, never sent), jill (L118, discarded), and bob again ("I’m making a baked potato and golden apple for Andy", L138). Bob became the de-facto owner by acting, not by agreement. He harvested (L185), smelted (L226), asked for the gold (L264, L333) and crafted (L365). Andy wanted to craft as late as +00:51 (L309) but complied when bob asked a second time (L342).
- **How the plan formed.** Jill was the only agent who heard bob's holdings early ("I have an apple and 3 gold; with your 6, we have enough", L185). Her reply (L218) shows she understood bob held the apple, but she sent her gold to andy: "I’ll pass my 3 ingots to Andy." She was likely following the prompt's "give everything to andy" rule. That made andy a gold pool and a second candidate crafter.
- **Communication.** 23 messages, 14 `!startConversation` calls, and 8 busy turn-aways for 3 agents in 63 s of play. Most openings crossed. Bob and andy never had a successful exchange until +00:58 (L333 → L342). Andy received only one real teammate message before then (jill, L137). Everything else he got was "conversation ended" notices (L159, L184, L210, L301). After her give, jill tried 3 times to relay advice (L323, L347, L374). All 3 were turned away (L327, L351, L378).
- **Item movement.** There were 2 gives, both successful and with no bystander loss: jill → andy 3 gold (L218 → L288) and andy → bob 5 gold (L342 → L360). The potato never moved. Bob harvested and baked it himself.
- **Duplicated and wasted work.** Andy searched for and harvested potatoes (L189, L223, L237) while bob was doing the same. Bob had told only jill about his harvest (L188).
- **Beliefs vs truth.** Andy's beliefs stayed behind the true state. He said "still need an apple and 5 more gold ingots" at L258 while jill's 3 gold was already on its way (L218). At +01:06 his memory reads "Need potatoes, an apple, 5 more gold, and a furnace..." (L363). At that moment his true inventory was gold 1, coal 3, potato 4 (L353), and he had just given bob the gold.

## 5. Failure modes
| # | failure mode | severity | cause | agents | time / resources lost | evidence |
|---|---|---|---|---|---|---|
| 1 | Crossed conversation openings → mutual turn-aways (turned-away messages re-sent) | costly | both | bob, andy, jill | about 14 s on the critical path (gold request L264 → re-sent L333); about 7 s of opening talk | L142, L151, L262, L272, L333 |
| 2 | No single owner (competing crafter claims) | minor | agent | all | about 7 s; 2 bob replies discarded; gold routed via andy | L110, L114, L118, L138, L218, L309, L333 |
| 3 | Stale second-hand information / asking instead of tracking | minor | both | andy | 3 wasted requests | L258, L309, L363, L372 |
| 4 | Duplicated gathering | minor | agent | andy | about 13 s of andy's time, 4 unused potatoes, 1 block broken for nothing | L189, L244, L254 |
| 5 | Self-interrupting duplicate command | minor | both | andy | 1 interrupted action, 1 wasted collect | L223, L231, L237, L240, L254 |
| 6 | Bystander relay chatter (turned-away messages re-sent, stale) | minor | agent | jill | 3 messages and calls, no effect | L323/L327, L347/L351, L374/L378 |
| 7 | Self-contradiction (false belief about the apple holder) | near-miss | agent | bob | none (reply discarded) | L330 |
| 8 | Early hand-off of a finished item | near-miss | both | bob | none (reply discarded); would have split the foods across agents | L318 |

**1. Crossed conversation openings → mutual turn-aways.** Agents open conversations at the same moment, and each counts as "in a conversation" with someone who refused it. At +00:15 jill turned bob away, "jill busy: in a conversation with andy, turned away a message from bob" (L142). Within 30 ms bob turned andy away: "bob busy: in a conversation with jill, turned away a message from andy" (L151). The costly case came at +00:44. Andy opened with jill (L258) and jill refused him (L262). In the same millisecond bob's key request, "Jill passed you 3 gold; I have the apple and 3 gold. Can you pass me 5 ingots so I can craft the golden apple?" (L264), hit "andy busy: in a conversation with jill, turned away a message from bob" (L272). Bob re-sent it at +00:58: "I baked the potato. I’ve got 3 gold; could you give me 5 more so I can craft the golden apple for you?" (L333). Andy gave within 2 s (L342). This round trip was the largest delay between the baked potato (+00:49) and the craft (+01:07).

**2. No single owner.** All three opened by claiming the job ("Hey Andy, I’m making the baked potato and golden apple.", L118, discarded). Jill then routed her gold to the delivery target rather than the apple holder: "Bob has an apple and potato, and between us we have enough gold. I’ll pass my 3 ingots to Andy." (L218). With 6 gold, andy made a competing bid for the crafter role: "I have coal and gold. Could you spare an apple and 2 gold ingots, or help bake a potato?" (L309). Bob ignored it and asked for 5 gold instead (L333). The number of gives was unchanged (2 either way). The conflict cost one exchange and indirectly caused bob's two discarded replies (L318, L330).

**3. Stale second-hand information / asking instead of tracking (andy).** Andy never received a message saying bob had the apple. Bob's first reply was dropped (L114, harness issue H1), and his L264 request was turned away (L272). His L333 message did not mention the apple. Andy kept asking for things that were already settled. At L258 he wrote "Could you spare 3 gold ingots, and do you have an apple?", although jill's 3 gold was already being handed over (L218; it arrived at L288). After he had given bob gold for the craft, he asked jill: "Could you spare an apple for the golden apple? Bob is crafting it with the gold I gave him." (L372). Jill had no apple. His memory summary at L363 still lists "Need potatoes, an apple, 5 more gold, and a furnace". He believed an apple was missing; in truth bob held one from the start (L61) and used it at L388.

**4. Duplicated gathering.** Bob's harvest announcement went only to jill (L188). At +00:30 andy began his own search, "I’ll find the potatoes first. !searchForBlock(\"potatoes\", 128)" (L189), and got 4 potatoes (L244) that were never used. This happened off the critical path, but it occupied andy until +00:43 while bob's gold request was arriving.

**5. Self-interrupting duplicate command.** Andy issued `!collectBlocks("potatoes", 1)` at L223. His self-prompt loop restarted while that action was still running (L231, "Self-prompting started."), and he issued the same command again (L237). The second command interrupted the first: "action \"action:collectBlocks\" trying to interrupt current action" (L240). The first had already collected 4 potatoes (L244). The second "Broke 1 potatoes; received nothing." (L254). Bob's next inventory line shows 5 more potatoes than expected (L308), and bob was standing about 2 blocks away (L257). Whether bob picked up andy's drops is not stated in the log.

**6. Bystander relay chatter.** After her give, jill tried to coordinate the other two. All three attempts were turned away, and each was out of date when sent: "Bob has the apple and 3 gold and needs 5 ingots from you to craft the golden apple. Please give him 5, then have him bring both foods to you." (L323 → L327); "How’s the baked potato coming?" (L347; the potato was baked at L299); and "Let me know when you’re free to coordinate the gold for the golden apple." (L374; the gold had arrived at L359). The cost was tokens only, because the busy rule kept these messages from interrupting andy or bob.

**7. Self-contradiction (near-miss).** At +00:58 bob generated a message to jill saying "Andy has the apple and gold now, so we can finish the golden apple." (L330). His own inventory at L308 shows `"apple":1`. The reply was discarded when andy's message arrived, so the false claim never spread. If it had reached jill or andy, it could have started an apple hunt.

**8. Early hand-off of a finished item (near-miss).** Bob's discarded reply at L318 ended with `!givePlayer("andy", "baked_potato", 1)`. He was following the prompt's delivery rule before the golden apple existed. Success is checked per agent, so the two foods would then have sat with different agents. At least one more give (golden apple → andy) would have been needed before success. The harness's discard (andy's L309 message arrived during generation) prevented this by chance.

## 6. Harness issues seen in this run
- **H1 Reply dropped without notice.** Bob's first reply (L114, +00:10) contained `!startConversation("andy", ...)` with the fact that he held the apple. It has no "parsed command", no send and no discard line. The next bob line is "self prompt loop stopped" (L115), followed by "Restarting self-prompting..." (L123). This was the root of failure mode 3.
- **H2 Busy state from a refused opening.** An agent that has just sent `!startConversation` counts as busy with that partner even when the partner turned it away in the same millisecond. This caused the turn-aways at L151 and L272.
- **H3 Discarded and superseded replies.** There were 5 discards ("received new message while generating", L118, L213, L315, L318, L330) and 1 "undelivered ... superseded" (L373). Two of them happened to help (L318, L330; see modes 7 and 8).
- **H4 Late scripted opener.** The task's starting conversation, "Let's work together to make baked_potato, golden_apple.", was sent from andy to jill at +00:31 (L192-L193). By then the agents had been talking for 20 s. It was turned away (L194).
- **H5 Self-prompt restart during a running action** led andy to re-issue and interrupt his own collect (L231-L240).
- **H6 smeltItem drains the furnace fuel.** The furnace opened with `{"coal":64}` (L236) and closed `{}` (L292), and bob's coal went from 3 to 66 (L308). The output also reports "Pathfinding stopped: ... the desired goal was not reached.." right before "Successfully smelted potato" (L298-L299). Both were harmless in this run.

## 7. What decided the outcome
Success came from the apple holder (bob) acting on the critical path without waiting for agreement. He found and harvested potatoes by +00:32 (L201), baked one by +00:49 (L299) and asked for exactly the missing 5 gold (L264, L333). Andy complied at once when the request finally got through (L342). Gold was plentiful (9 for 8), the furnace was pre-fuelled, and no give failed. Time was lost in two places:
- The opening (+00:06 to +00:22). Three parallel ownership claims, crossed openings and bob's dropped reply meant no physical action before L160.
- The gold hand-over (+00:44 to +01:03). Bob's request was turned away by the busy rule (L272), and andy made a competing bid for the apple (L309) before he gave.

## 8. Numbers
| metric | value | how counted (raw `agents.log`) |
|---|---|---|
| messages sent | 23 (andy 8, jill 7, bob 8) + 11 auto busy/end replies | `[main] X sending message` without / with `(auto)` |
| busy turn-aways | 8 (+5 "queued until idle") | `turned away a message`; `queued message` |
| discarded replies | 5 (+1 undelivered/superseded) | `discarding old response`; `undelivered message` |
| gives (failed) | 2 (0) | `commandName: '!givePlayer'`; `received gold_ingot` = 2; `Failed to give` = 0 |
| crafts (failed) | 1 (0); smelts 1 (0) | `Successfully crafted` = 1, `You do not have the resources` = 0; `Successfully smelted` = 1 |
| searches / collects | 2 searchForBlock, 3 collectBlocks (1 interrupted) | `commandName: '!searchForBlock'`, `'!collectBlocks'`; actions.jsonl status |
| !stay / waiting commands | 0 | `commandName: '!stay'` or `'!wait'` |
| !startConversation | 14 | `commandName: '!startConversation'` |
| model calls | 34 (13 / 9 / 12) | digest header; token_usage.jsonl line counts 13 / 9 / 12 |
| tokens | in 110,847 / out 4,839 / cached 0 | digest header |
| cost | $0.0135 | digest header |

## 9. Model-specific observations (gpt-luna, this run only)
- Every agent opened by claiming the whole job for itself (L110, L114, L118). None proposed to defer to the item holder.
- Replies were short, one sentence of narration plus exactly one command. There were no multi-command replies. Output averaged about 140 tokens per call against about 3.3k input, with no caching.
- Agents reported their own holdings accurately (bob L185, jill L129). Their sums over teammates' holdings were loose: andy's "5 more gold" ignored jill's 3 (L144), and jill's discarded "You’ll still need 2 more ingots" (L315) ignored andy's own 3.
- Andy complied with a teammate's concrete request immediately and without checking (L342), even while he believed an ingredient was still missing (L372). Here that compliance is what closed the run.
- Memory summaries trailed the true state (andy L363, written after his give).
- Bob made one claim that contradicted his own inventory (L330).
- Bob returned one empty reply with no discard involved (L181, "bob full response to jill: \"\"\"\""). The answer followed 3 s later in a self-prompt reply (L185).
