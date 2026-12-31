# baked_potato_1_cake · grok · 3 agents · successful

Run folder `hard2.0-cooking-20261207/20261207-182843_multiagent_cooking_2_1_baked_potato_1_cake_grok-fast+grok-fast+grok-fast` · harness 09def9f50aa1 · model grok-4-1-fast-non-reasoning (all three agents) · success at +02:48 (170 s of 500 s) · cost $0.0547 · tokens in 325,461 / out 5,316 / cached 72,276 (22 % of input) · 101 model calls (76 conversation, 24 memory, 1 should_respond) · avg latency andy 1.59 s, jill 2.45 s, bob 1.93 s · model time per agent 60 s / 66 s / 69 s, about 37-43 % of the 161 s between first prompt and the end.

## Summary
All three agents went after the potato in the first minute. Andy, jill and bob each harvested potatoes (10 in total, 1 needed), and two of them walked to the furnace. Meanwhile each agent asked someone else to farm the wheat and sugar cane, and nobody did. Smelting the potato was held up for about 90 s. A smelt reply was dropped by the harness (L300), a second smelt was interrupted by an incoming message (L579), and jill twice said the potato was "baking" when nothing was in the furnace (L322, L589). The run was decided by andy telling bob at +01:18 to "farm 3 wheat 2 sugarcane + egg quick for cake!" (L463) and handing bob the 3rd milk bucket (L519). Bob already held the egg and 2 milk. Once he started on the cake ingredients at +01:50 he had wheat, sugar cane, sugar and the cake within 53 s (L597-L862). The baked potato reached andy at +02:26 and the cake at +02:48.

## Task and starting position
- Target: 1 baked_potato + 1 cake. The goal text says all food must end with "one single bot whose name starts with andy" (jill's prompt in memory.json), so andy is the receiver.
- baked_potato = 1 potato (harvest `potatoes` on the farm) smelted in a furnace with coal. The world furnace at 9,-59,-20 started with 64 coal in its fuel slot (L106).
- cake = 3 wheat + 2 sugar (from 2 sugar cane) + 3 milk_bucket + 1 egg, made at the crafting table at 9,-59,-22 (L106).
- Starting inventories (L57-L65): andy {coal 3, milk_bucket 2}; jill {coal 3, milk_bucket 2}; bob {coal 3, milk_bucket 2, egg 1}.
- Missing at the start: potato, 3 wheat, 2 sugar cane (all on the farm). Bob was 1 milk short of a cake. Coal was never actually needed from inventories because the furnace was already fuelled, until andy emptied it (L461).

## Timeline
| time | agent | event |
|---|---|---|
| +00:10-00:11 | all | Three openers at once: jill->andy (L109), bob->andy (L116), andy->jill (L118). Bob drops a reply (L142) and turns andy away (L150) |
| +00:20 | bob | "I'll grab 1 potato. You get wheat/sugarcane?" (L177); searches potatoes |
| +00:29 | andy | Harvests 4 potato on his own (L214), the team's first potato |
| +00:30-00:34 | jill | Asks bob to "Grab 3 wheat 2 sugarcane too if ya can" and gives him 1 coal he does not need (L215, L244) |
| +00:33, +00:36 | bob | Two `!collectBlocks("potatoes")` replies superseded, not run (L237, L256) |
| +00:38-00:46 | jill | Harvests 3 potato (L266), reaches the furnace (L287) |
| +00:47 | jill | `!smeltItem("potato", 1)` superseded, not run (L300) |
| +00:46-00:51 | andy | Turned away by jill and bob (L276, L292); he has been unreachable since +00:14 |
| +00:53 | jill | "Put coal and potato in, baking now." (L322). Nothing was in the furnace |
| +00:57 | bob | `!smeltItem` fails: "You do not have enough potato to smelt." (L356) |
| +01:04 | andy / jill | andy gives jill a potato (L388); jill gives andy a milk_bucket (L399) |
| +01:08 | bob | Harvests 3 potato (L414) and heads to the furnace to bake (L429) |
| +01:11 | andy | Gives the milk back to jill. It fails: "you picked 1 back up" (L437) |
| +01:16 | andy | At the furnace sends "!clearFurnace !smeltItem". Only the clear runs and removes the 64 fuel coal (L450, L461) |
| +01:18 | andy | "Bob farm 3 wheat 2 sugarcane + egg quick for cake!" (L463), which interrupts bob's walk to the furnace (L471) |
| +01:37 | andy | Gives bob 1 milk_bucket; bob now has milk 3 and egg 1 (L519, L550) |
| +01:38 | jill | `!clearFurnace` on an empty furnace: "The furnace is empty." (L549) |
| +01:43-01:45 | jill | `!smeltItem` interrupted after 1.8 s by andy's message (L562, L579); 1 coal lost (L584) |
| +01:50 | bob | Starts on the cake: `!searchForBlock("wheat", 64)` (L597) |
| +02:06 | bob | "Collected 3 wheat." (L689) |
| +02:15 | jill | "Successfully smelted potato, got 1 baked_potato." (L722) |
| +02:26 | jill->andy | baked_potato received (L771) |
| +02:28 | bob | "Collected 2 sugar_cane." (L794); he holds 4 (L755) |
| +02:32 | bob | "Successfully crafted sugar, you now have 2 sugar." (L823) |
| +02:43 | bob | "Successfully crafted cake, you now have 1 cake." (L862) |
| +02:48 | bob->andy | cake received (L895); "Task ended with score : 1" (L900) |

## Behaviour
- **Leadership.** There was no plan at the start. All three agents opened with an inventory dump and a "who's getting what?" question (L109, L116, L118). Andy was the receiver and the most talkative (21 messages, 8 `!startConversation`), and he became the coordinator by default. The one useful directive in the run was his message to bob at L463, followed by the milk hand-over at L507/L519. Andy never farmed anything for the cake himself, although he was idle for most of the run.
- **Communication.** It was star-shaped and noisy. Messages sent: andy->bob 10, andy->jill 11, jill->bob 7, jill->andy 6, bob->jill 6, bob->andy 4. Andy started the run locked out: his first four messages were turned away (L150, L231, L276, L292) while jill and bob talked to each other, so he acted alone and harvested potatoes (L204-L214). Later his status pings ("bob got milk. Status on potato/cake?" L532, "Bob farm quick! Got wheat cane egg yet?" L696, "Bob cake done? Give it here!" L811) arrived while others were working. They interrupted jill's smelt (L579) and caused bob's replies to be dropped four times while he farmed (L617, L693, L748, L805).
- **Division of work.** Everyone wanted to do the potato and nobody wanted to farm. Bob proposed taking the potato and giving the farming to jill (L177). Jill handed the farming back to bob (L215), then harvested potatoes herself (L248) and went to the furnace (L267). Andy asked jill (L272) and bob (L288) to farm. Jill asked bob again: "Bob you hear that? Farm 3 wheat 2 sugarcane fast!" (L366). Bob's own memory at L426 already lists "Grab:3wh…", but he chased the potato: "Got 3 potatoes now! Heading to furnace to bake one." (L429). Only andy's direct order (L463) and the interruption of that walk (L471) moved bob to the farm. Even then he first replied "heading furnace to bake. Will grab wheat sugarcane for cake after!" (L479) and started on wheat only at +01:50 (L597).
- **How items moved.** There were 7 give attempts: 6 arrived and 1 failed. Only 3 were needed: milk andy->bob (L519), baked_potato jill->andy (L771) and cake bob->andy (L895). The coal to bob (L244), the potato to jill (L388) and the milk jill->andy->jill swap (L399, L437) moved items the receiver already had.
- **Crafting.** Bob did all the crafting: 2 sugar and then the cake, both first try. The crafting table and furnace were found with `!searchForBlock` within one call each.
- **Belief vs truth.** Agents often reported actions that had not happened. Jill said the potato was baking at +00:53 (L322), +01:02 (L366), +01:28 (L499) and +01:49 (L589). It was actually smelted at +02:05-02:15 (L659-L722). Bob said "Potato grabbed" (L294) while holding none (L257), and later "Potato almost baked" (L597), but he never put a potato in the furnace. Andy passed it on as "Jill baking potato good." (L601). Jill did recover. Her `!inventory` at L622 still showed 4 raw potatoes, and she cleared the furnace and smelted again (L636, L659).

## Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | No single owner (potato over-owned, cake ingredients un-owned) | costly | agent | all | Cake ingredients untouched until +01:50 (~90 s); 10 potatoes harvested for 1; three trips to the furnace | L177, L215, L272, L288, L366, L214, L266, L414, L429, L463, L597 |
| 2 | Untested belief / phantom progress claims | costly | agent | jill, bob (andy relays) | Jill stood at the furnace with potatoes from +00:46 to +01:43 without a working smelt; bob made a futile smelt and a second potato run | L294, L322, L356, L589, L597, L601 |
| 3 | Reply dropped by a newer message (superseded or discarded) | costly | harness | bob, jill, andy | 13 lost replies, including 2 potato harvests and 1 smelt | L237, L256, L300, L142, L617, L693, L748, L805 |
| 4 | Running action interrupted by an incoming message | minor | both | jill, bob | Jill's smelt lost (~25 s, 1 coal); bob's furnace walk cut short (useful) | L471, L565, L579, L584 |
| 5 | Multi-command reply | minor | both | andy, jill, bob | Andy's smelt at +01:16 never ran; fuel emptied instead; 2 of jill's messages never sent | L450, L461, L523, L736, L874 |
| 6 | Items passed back and forth / redundant gives | minor | agent | jill, andy | 3 unneeded gives + 1 failed give (~15 s of walking) | L215, L244, L342, L388, L366, L399, L420 |
| 7 | Failed hand-over (giver re-collected the item) | minor | harness | andy | 1 give | L437 |
| 8 | Turned-away messages re-sent | minor | both | andy, jill | Andy unreachable for his first ~35 s; 6 turn-aways | L150, L231, L276, L292, L503, L841 |
| 9 | Asking instead of tracking | minor | agent | andy | Status pings interrupted others' work (see 3, 4) | L532, L565, L696, L811, L837 |
| 10 | Blocked or hallucinated commands | minor | both | all | 5 wasted calls; bob's first real reply lost | L161, L163, L208, L558, L697, L853 |
| 11 | Futile furnace clearing | minor | agent | jill, andy | 3 calls; 64 fuel coal removed from the furnace | L461, L549, L649 |
| 12 | Malformed command | minor | agent | bob | 1 call | L372, L373 |

**1. No single owner.** Every agent named the same open job, "3 wheat 2 sugarcane", and handed it to someone else. Bob said "I'll grab 1 potato. You get wheat/sugarcane?" (L177). Jill replied "Grab 3 wheat 2 sugarcane too if ya can." (L215). Andy asked jill "You farm wheat x3 & sugarcane x2? Need egg too." (L272). All three then harvested potatoes (L214 andy 4, L266 jill 3, L413 bob 3). Bob was the natural cake maker because he held the egg and 2 milk. He kept treating the potato as his job ("Got 3 potatoes now! Heading to furnace to bake one." L429) until andy's "Bob farm 3 wheat 2 sugarcane + egg quick for cake!" (L463). Once bob started (+01:50, L597), the cake took 53 s, so the ~90 s of no ownership is most of the run's wasted time.

**2. Untested belief / phantom progress claims.** Agents announced actions that never ran, even after the harness told them so. Jill's history (turn 15) holds "Your last reply to bob was NOT sent and its command !smeltItem was NOT run". Her next message was "Put coal and potato in, baking now." (L322), and her inventory still had 4 raw potatoes at L497. Bob was told twice that his `!collectBlocks` did not run (L237, L256 and his history turns 9 and 12), then said "Potato grabbed, searching furnace now too." (L294). His smelt then failed with "You do not have enough potato to smelt." (L356). Bob later said "Potato almost baked, got all cake mats except wheat/sugarcane." (L597) without ever having smelted. Andy repeated jill's claim as "Jill baking potato good." (L601), which is stale second-hand information. Because of these claims nobody pushed the smelt for almost a minute. It did not decide the outcome only because the cake finished later.

**3. Reply dropped by a newer message.** The harness throws away a reply that is being generated when a newer message from the same partner arrives. This happened 6 times as "undelivered … superseded" and 7 times as "discarding old response". Three of the dropped replies carried real work: bob's potato harvest "(reply not sent, !collectBlocks not run)" (L237, L256) and jill's `!smeltItem("potato", 1)` (L300). The others were status messages or queries, for example bob's "Got 3 wheat + seeds! Andy I have all cake stuff now" (L693).

**4. Running action interrupted by an incoming message.** Jill's smelt started at +01:43 (L562). Andy's message arrived 0.1 s later (L571), and the action ended with "Action ended: action:smeltItem after 1.8s, interrupted" (L579). The coal went into the fuel slot (L575, L584) but no potato was smelted. The command returned "undefined" (L580), so jill's history has no result for it, and she answered andy "Yeah potato smelting now, got 2 coal & 4 potato." (L589). Bob's `!goToCoordinates` to the furnace was interrupted the same way by andy's farm order (L471). That interruption helped, because it moved bob to the cake job.

**5. Multi-command reply.** In this harness only the first command runs and the agent is not told. Andy reached the furnace holding 3 potatoes and sent "jill furnace here! Baking potato? Need coal? !clearFurnace !smeltItem("potato", 1)" (L450). Only `!clearFurnace` ran: "Cleared furnace, received 64 coal." (L461). Andy's history keeps only the text up to the first command, so he never noticed the missing smelt. This was the earliest moment a potato could have been baked (+01:16 against the actual +02:15). It also left the furnace without fuel. Jill's reply at L523 (`!clearFurnace` followed by a `!startConversation` to andy) and her give+message at L736 also lost their second command.

**6. Items passed back and forth / redundant gives.** Jill gave bob coal "for potato bake" (L215, L244), but bob already had 3 coal and the furnace had 64. Andy gave jill a potato (L388) right after she said she had potatoes (L322). In one reply jill asked andy for milk and gave him milk: "Andy give me 1 milk please. Furnace here, potato baking. !givePlayer("andy", "milk_bucket", 1)" (L366). Andy answered "Got it jill, furnace good. Milk coming! !givePlayer("jill", "milk_bucket", 1)" (L420), which failed (see 7). None of these gives was needed.

**7. Failed hand-over.** "Failed to give milk_bucket to jill, it was never received: you picked 1 back up." (L437). The giver's own item collection took back the dropped bucket. The give was not needed, so this had no effect. Andy noted it in memory: "milk failed, picked back" (L600).

**8. Turned-away messages re-sent.** Andy's first four messages to his teammates were turned away because jill and bob were in a conversation with each other (L150, L231, L276, L292). L231 was the task's opening line, "Let's work together to make baked_potato, cake." (raw L230). Andy re-sent near-identical pitches to jill (L272) and bob (L288), and each got the busy reply "I'm talking to someone else, try again later." (L282, L304). Jill was turned away once by bob (L503), and andy once more at L841.

**9. Asking instead of tracking.** Andy had nothing to build, so he polled: "bob got milk. Status on potato/cake? !inventory" (L532), "Jill potato baking? Need potato/coal? I got plenty." (L565), "Bob farm quick! Got wheat cane egg yet?" (L696), "Cake ready? Give me!" (L837). L565 is the message that interrupted jill's smelt (mode 4). The pings to bob led to discarded replies during farming (L617, L693, L748).

**10. Blocked or hallucinated commands.** `!endConversation` is blocked in tasks that have a starting conversation, yet the busy auto-reply that agents receive ends with it: "I'm talking to someone else, try again later. !endConversation("andy")" (L163). Bob, jill and andy each copied it and got "Agent hallucinated command: !endConversation" (L161, L208, L558). Bob's first real answer to jill (L160) was dropped with it and had to be generated again (L177). Andy also tried `!nearbyEntities` twice (L697, L853) before finding `!entities` (L864).

**11. Futile furnace clearing.** Jill ran `!clearFurnace` twice on an empty furnace (L549, L649). The first came right after she received andy's batched messages, which contained the literal text "!clearFurnace" (L488), so she may have copied it. Andy's clear removed the furnace's 64 fuel coal (L461). After that, every smelt drew coal from the smelter's inventory: "Using coal as fuel." (L720).

**12. Malformed command.** Bob wrote `!startConversation("andy", "... !givePlayer(\"andy\", \"milk_bucket\", 1) status?")` and got "Command !startConversation was given 0 args, but requires 2 args." (L372, L373).

## Harness issues seen in this run
- The busy auto-reply text contains `!endConversation("<name>")` (L163, L254, L282), but the command is blocked for this task. Agents copied it 3 times and got "does not exist" (L161, L208, L558).
- Replies being generated are thrown away when a newer message arrives: 13 cases. Some carried actions (L237, L256, L300). The agent is told for the "undelivered" cases (history: "Your last reply to … was NOT sent"), but this did not stop the false claims.
- An incoming message interrupts a running action and the command result is `undefined` (L472, L580). The agent gets no output, so jill believed her smelt was running.
- Multi-command replies: only the first command runs and the agent is not told (09def9f50aa1). This lost andy's smelt (L450).
- Command-only replies inside a conversation are forwarded to the partner as chat text and batched, for example andy's five replies arriving as one message full of commands (L488) and jill's "!collectBlocks("potatoes", 1)!searchForBlock("furnace", 64)" reaching bob (bob history turn 13, just before his false "Potato grabbed"). This plausibly fed modes 2 and 11.
- A give failed because the giver re-collected the dropped item (L437).

## What decided the outcome
The run succeeded because bob already held the egg and 2 milk, andy topped him up to 3 milk (L519), and andy's direct order (L463) together with the interrupted furnace walk (L471) finally made bob the cake owner. From the wheat search to the finished cake took 53 s with no failed craft (L597-L862). The potato was baked in parallel by jill and was not on the critical path: it was delivered 22 s before the cake. The largest time cost was mode 1. For the first ~100 s no one worked on wheat or sugar cane while three agents worked on one potato. Modes 2-5 then stretched the potato from first harvest (+00:29) to baked (+02:15). This was harmless here only because the cake path was slower. With 330 s left there was plenty of margin.

## Numbers
| metric | value | how counted (raw agents.log unless noted) |
|---|---|---|
| messages sent | 44 by agents (andy 21, jill 13, bob 10) + 12 automatic | `grep -c '[main] <name> sending message'`; "(auto)" lines counted separately; matches the digest header |
| busy turn-aways | 6 (5 of andy's messages, 1 of jill's) | `grep -cF 'turned away a message'` |
| dropped replies | 7 discarded + 6 superseded = 13 | `'discarding old response'`, `'undelivered message'` |
| empty model replies | 10 (plus 7 empty lines logged after discards) | `full response to …: """"` minus those right after a discard |
| gives | 7 attempts, 6 received, 1 failed; 3 needed | `'received <item>.'`, `'Failed to give'` |
| crafts | 2 (sugar, cake), 0 failed | `'Successfully crafted'`, `'You do not have the resources'` = 0 |
| smelts | 3 executed (1 no potato, 1 interrupted, 1 success) + 2 never run | `Agent executed: !smeltItem`, L300, L450 |
| searches | 8 `!searchForBlock` (andy 2, jill 1, bob 5), all found; 5 `!collectBlocks` | `Agent executed: !<cmd>` per agent |
| `!stay` / waiting commands | 0 | `grep -c '!stay'` |
| hallucinated / malformed commands | 5 / 1 | `'hallucinated command'`, L373 |
| multi-command replies | 9 (5 where the first ran and the rest were silently dropped) | `!word` count >= 2 per `full response` line, checked by hand |
| model calls | 101 (andy 38, jill 27, bob 36) | token_usage.jsonl lines |
| tokens | in 325,461 / out 5,316 / cached 72,276 | digest header |
| cost | $0.0547 | digest header |

## Model-specific observations
- Messages were terse and telegraphic: about 53 output tokens per call. The run was fast (1.6-2.5 s average latency) and cheap.
- All three agents claimed progress without checking it ("baking now", "Potato grabbed", "Potato almost baked"), even right after the harness said the command was NOT run (jill and bob histories). Jill did eventually check with `!inventory` (L622) and fix it.
- The agents copied command text they saw in incoming messages: `!endConversation` from the busy reply (3 times) and possibly jill's `!clearFurnace` after andy's batched message (L488 -> L523).
- They often put several commands in one reply (9 times) and mixed commands into chat text. They also invented a command name twice (`!nearbyEntities`).
- Ten model replies were empty, which wasted calls without blocking anyone.
- The agents favoured the concrete, nearby task: all three harvested the potatoes right next to them (andy saw them at L171, bob said "Potatoes right here!" at L177) instead of splitting off the wheat and sugar cane they would have had to search for.
- Once a clear owner and instruction existed, bob ran the cake chain cleanly: search, collect, sugar, cake, give, each in one try.
