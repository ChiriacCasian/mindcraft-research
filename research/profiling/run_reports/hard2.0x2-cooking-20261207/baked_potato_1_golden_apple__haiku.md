# baked_potato_1_golden_apple · haiku · 6 agents · successful

## 1. Header
Run `hard2.0x2-cooking-20261207/20261207-184313_multiagent_cooking_6_agents_baked_potato_1_golden_apple_claude-haiku-5-5 (x6)` · harness 09def9f50aa1 · task successful, golden apple crafted at +05:07 (run duration 311 s of 500 s) · cost $0.1986 · tokens in 1,752,399 / out 46,657 / cached 0 · 411 model calls (0 errors) · average latency about 1.19 s per call (per agent 1.13-1.23 s). Total model time is about 487 s, which is about 26 % of the 6 x 307 agent-seconds. Prompt caching was not used: about 4.3k input tokens per call were re-sent uncached.

## 2. Summary
The baked potato was never the problem. Sam baked one at +01:53 and andy baked his own at +02:34. The golden apple was the problem: its 8 gold ingots and 1 apple were spread over six agents, and the team never settled on one crafter. Andy said he would craft (L403), but bob had the apple and also meant to craft. Kate first had andy send his 3 gold to bob (L1175, L1197), and later had bob send everything back to andy (L2301, L2332). From +01:29 to +03:12 the gold sat split between bob (6 + apple), jill (2) and, from +01:57, andy (1), while bob kept asking agents who had no gold. When the stock finally moved to andy, all six agents were standing round him at the furnace. Between +03:17 and +04:49, 11 of 14 hand-overs failed: 10 drops were picked up by someone other than andy, and 1 failed as "too close". It worked out because one of those pick-ups left all 8 loose gold with kate, and her single give at +04:49 delivered them. Andy crafted 18 s later.

## 3. Task and starting position
- Target: 1 baked_potato + 1 golden_apple. All food has to end with "one single bot whose name starts with andy" (prompt text in `bot_sam/histories`). Every agent opened by talking to andy (L202, L214, L221, L223, L225).
- baked_potato = 1 potato (harvest `potatoes` on the farm) smelted in a furnace. The recipe text says to "Get coal ... Put coal in the furnace", but the world setup gave the furnace 64 coal already: "each with 64 coal in its fuel slot" (L228). Sam's first successful smelt added no coal (L1395 furnace `{"coal":64}`, L1473).
- golden_apple = 1 apple + 8 gold_ingot at the crafting table (-17,-59,6).
- Start (L111-L132): andy coal 2, gold 2 · jill coal 2, gold 2 · bob coal 2, gold 2, **apple 1** · alex coal 1, gold 1 · kate coal 1, gold 1 · sam coal 1, gold 1. Total gold 9 (1 spare), 1 apple, 9 coal, no potato.
- Missing at start: the potato (farm) and the baked potato. Everything else had to be pooled with one agent.

## 4. Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:11-00:12 | all | All five others open a conversation with andy at the same moment (L202-L225). Andy's first reply is discarded (L229) |
| 00:21-00:25 | sam | Gives andy 1 gold and 1 coal (L340, L380). Sam now has no coal |
| 00:28 | andy | "I've got 3 gold and 3 coal now, so I'll be the one crafting." (L403) |
| 00:28 | alex | Gives bob 1 gold (L424). Bob: apple + 3 gold (L463) |
| 00:29 | bob | "Yes, I have the apple. Thanks Alex!" is never sent, because a newer message superseded it (L449-L450) |
| 00:32-00:35 | jill, sam | First potatoes: jill 1 (L474), sam 6 (L529). Kate also goes to the farm (L555) |
| 00:48 | sam | At the furnace with 6 potatoes, waiting for coal (L573, L673) |
| 00:56-00:58 | andy | Gives sam 1 coal (L788). Sam's inventory shows coal 1 (L815), yet sam says "Coal's not in yet" (L816) |
| 01:08 | jill / alex | jill's potato to alex fails: "sam picked up 1" (L993). Alex smelts anyway: "You do not have enough potato to smelt." (L999) |
| 01:24-01:29 | andy | At kate's request (L1175), andy sends his 3 gold to bob (L1197, L1243). Bob: apple + 6 gold (L1249) |
| 01:40 | jill | Gives alex a potato (L1375) |
| 01:53 | sam | **First baked potato** (L1473). Sam keeps it and starts "the next batch" (L1487) |
| 01:57 | kate | Gives andy 2 potatoes and 1 gold (L1480, L1516). Gold is split again: bob 6, andy 1, jill 2 |
| 02:00 | bob | "Need 2 more gold from someone to finish it." Turned away by andy (L1546, L1557) |
| 01:59-02:22 | alex, sam, andy | 4 "Failed to smelt potato." at the one furnace (L1531, L1616, L1763, L1790). Sam's !clearFurnace pulls out someone's potato (L1727) |
| 02:34 | andy | Bakes his own potato (L1905). Andy holds baked_potato (L1922) |
| 02:45-02:54 | jill | Bakes a third potato (L2006). Her give to andy fails: "alex picked up 1" (L2073) |
| 01:13-03:05 | bob, sam, kate | Repeated requests for gold go to agents who have none (alex, sam, kate). See failure mode 3 |
| 03:10-03:12 | andy, jill, bob | Andy asks jill for gold (L2315). Jill sends 2 (L2325). Kate redirects bob, who sends the apple and gold to andy (L2301, L2332) |
| 03:17 | bob | **Apple delivered to andy** (L2374) |
| 03:17-03:53 | several | 8 failed hand-overs to andy: gold picked up by alex (L2388), kate (L2482), alex himself (L2674), bob (L2703), jill (L2943); baked potato picked up by kate (L2515) and jill (L2935); coal picked up by jill (L2651) |
| 03:44 | andy | Inventory: baked_potato 1, apple 1, gold 1 (L2841-L2845) |
| 04:24 | jill | Baked potato delivered to andy (L3361) |
| 04:29 | jill, alex | 6 + 2 gold to andy, both "kate picked up 8." (L3439, L3446) |
| 04:41 | kate | "Failed to give gold_ingot to andy, too close." (L3595) |
| 04:49 | kate | "Andy's right here, I'll drop it at his feet." (L3647) → "andy received gold_ingot." (L3693). Andy: gold 9, apple, 2 baked potatoes (L3721) |
| 05:00 | sam | Smelts a 4th baked potato (L3801) |
| 05:07 | andy | !craftRecipe("golden_apple", 1) → "Successfully crafted golden_apple" → "Task ended with score : 1" (L3871-L3890) |

## 5. Behaviour
**Leadership and plan.** No agent ever posted a full plan. Everyone knew the food ended with andy (from the prompt), so andy was the target, and also the bottleneck, from the first second: five openings arrived at once (L202-L225), and andy turned away 25 messages over the run, more than anyone else. Andy named himself crafter at +00:28 (L403). That claim did not stick, because bob had the apple and talked mostly to alex, kate and sam. Bob's statement that he held the apple was lost when his reply was superseded (L449-L450). Alex was still asking "Anyone have an apple?" at +02:58 (L2130). Kate acted as an informal broker. Her two redirections caused both of the big transfers: andy → bob (L1175 "Can you send your gold ingots to Bob?") and bob → andy (L2301 "Bob, when you're free, send your apple and gold ingots to Andy. He's making the golden apple.").

**Communication.** There were 120 !startConversation calls and 75 busy turn-aways. Senders turned away most often were bob (19) and sam (18), who kept trying andy, bob and alex. Agents usually reacted to a turn-away with "Everyone's tied up. I'll wait a bit and retry." (L1161) and a !stay (23 executed), or by trying the next agent. Of 43 undelivered replies, 24 went to public chat after the conversation had ended, and 17 were superseded by a newer incoming message.

**Item flow.** Gold went sam → andy, alex → bob, andy → bob (3), kate → andy (1), and then nowhere for about 100 s. Jill held 2 gold from the start until +03:12, and only bob (L921, L1695, both turned away) and andy (L2315) ever asked her. Once bob gave up the crafter role, everyone walked to andy at the furnace (positions L2563-L2575, all within about 3 blocks). Each give became a drop that a bystander's item-collecting mode picked up first. Andy's own collection got "Picked up 0 items." five times (L2425, L2534, L2720, L2956, L3451). The agents did read the pick-up attributions and asked the picker to forward the items (L2503, L2734, L3019, L3515). But nobody stepped back from the crowd, so the forwards failed in the same way. The 6 gold went bob → kate → bob → jill (L2482, L2703, L2943) before jill and alex's 8 all landed with kate (L3439, L3446). Kate's next give was "too close" (L3595). She then repositioned ("drop it at his feet", L3647) and the give succeeded (L3693).

**Duplicated work.** Three agents made four harvesting trips (jill twice, sam, kate) and brought in about 16 potatoes (jill 8, sam 6, kate 2) for 1 needed. Four agents (sam, alex, andy, jill) ran 10 smelts at one furnace, which made 4 baked potatoes. Sam held his first baked potato from +01:53 to the end and never got it to andy (L1801 "Andy's still tied up. I'll hold the baked potato and wait."). His reasoning stayed on "Making more for the next batch" (L1487).

## 6. Failure modes
| # | failure mode | severity | cause | agents | time / resources lost | evidence |
|---|---|---|---|---|---|---|
| 1 | Failed hand-over (bystander pickup cascade) | costly (near-miss for the run) | both | all | ~92 s (+03:17 to +04:49); 14 failed gives in the run, 11 in this window | L2388, L2482, L2515, L2651, L2674, L2703, L2935, L2943, L3439, L3446, L3595 |
| 2 | No single owner / pool never converges | costly | agent | andy, bob, kate | ~103 s with gold split (+01:29 to +03:12) | L403, L1546, L2014, L1175, L2301 |
| 3 | Asking instead of tracking (gold asked of agents with none) | costly | agent | bob, sam, kate, andy | 10 requests to agents with no gold | L1080, L1769, L2007, L2099, L2061, L2144, L2200 |
| 4 | Items passed back and forth | minor | agent | kate, andy, bob | 2 extra transfers of andy's 3 gold | L1197, L2409 |
| 5 | False or phantom requirement (coal) | minor | both | sam, andy, bob, kate, jill | ~54 s of sam's bake (off critical path); 6 coal gives (2 failed) | L228, L573, L1166, L1395, L1473 |
| 6 | Untested belief (own inventory) | minor | agent | sam, alex, bob, andy | wrong statements sent to teammates | L816, L1166, L2174, L3600, L2615 |
| 7 | Stale second-hand information / lost history | minor | both | alex, kate, sam | alex hunts for an apple bob already had | L449-L450, L2130, L1933, L3730 |
| 8 | Duplicated work and furnace contention | minor | both | sam, alex, andy, jill | 10 smelts, 4 baked potatoes, ~16 potatoes for 1 needed | L1487, L1531, L1616, L1727, L1763, L1790 |
| 9 | Hold-and-wait | minor | agent | sam, bob | sam's baked potato never delivered; bob's 6 gold idle ~100 s | L1801, L1546, L3805 |
| 10 | Turned-away messages re-sent | costly (contributes to 2, 3) | both | all, mostly at andy | 75 turn-aways, 23 !stay | L577, L587, L610, L1557, L1647 |
| 11 | Invalid / imitated commands | minor | both | bob, sam, jill, andy | 6 wasted turns | L1467, L1997, L3153, L3575, L2755, L2472 |

**1. Failed hand-over (bystander pickup cascade).** Of 29 !givePlayer calls, 13 delivered, 13 failed because the dropped items were picked up (12 times by a bystander, once by the giver himself), 1 failed as "too close", and 2 were interrupted. Ten of the pickup failures came in the final hand-over window, when the whole team crowded round andy at the furnace. Examples: "Failed to give gold_ingot to andy, it was never received: kate picked up 6." (L2482), then "... bob picked up 6." (L2703), then "... jill picked up 6." (L2943), then two gives in the same second, both "... kate picked up 8." (L3439, L3446). Alex's own give returned to him: "you picked 2 back up." (L2674). Their replies show they understood what was happening (L2751 alex: "Items keep dropping before Andy gets them.", a reply that was itself superseded), but they only asked the picker to forward and never moved away. This was a near-miss for the run: the cascade ate about 92 s, and only luck ended it, when the pickups concentrated all 8 gold in kate. The run still had about 190 s spare when it ended.

**2. No single owner / pool never converges.** Andy claimed the crafter role: "I've got 3 gold and 3 coal now, so I'll be the one crafting." (L403). Bob claimed it too: "I've got 1 apple and 6 gold ingots, so I can make the golden apple. Need 2 more gold from someone to finish it." (L1546). Meanwhile andy kept asking bob for the opposite: "Bob, can you send me your apple and gold ingots? I need them for the golden apple." (L2014). Neither one gave in until kate's message at L2301. Bob, the agent with 6 of the 8 gold, sat waiting for 2 gold from +01:29 to +03:12, while andy held 1 and jill held 2.

**3. Asking instead of tracking.** Alex had given his only gold to bob at +00:28 (L424). Even so, bob asked him "Hey Alex, could you send those gold ingots? We need about 5 more for Andy's golden apple." (L1080, again L2158). Sam wrote "Alex, got 2 spare gold ingots? Bob needs them for the golden apple." inside his conversation with bob (L2007), then tried alex directly twice (L2099, L2234). Bob asked kate (L1769, L2200), who had already given her gold to andy (L1516). Kate asked alex and sam for gold for andy (L2061, L2144), and andy asked sam (L2053); none of them had any. Jill had told alex at +00:18 that she had 2 gold (L307), and alex wrote it into memory (L697), but nobody passed it on to bob.

**4. Items passed back and forth.** Kate's suggestion moved andy's 3 gold to bob ("Sending my 3 gold to Bob now.", L1197). About 105 s later kate's second suggestion sent them back with bob's stock ("Kate, got it. I'll send my apple and gold to Andy now.", L2332). That second transfer opened the pickup cascade of mode 1.

**5. False or phantom requirement (coal).** The recipe text told agents to put coal in the furnace, but the furnace already held 64 coal (L228). Sam's first smelt worked without adding any (L1395 → L1473). Sam had given his only coal to andy (L380), then stood at the furnace asking for it back: "I'm out of coal since I gave you mine. Can you send one back so I can bake?" (L573). He received coal from andy (L788) and from bob (L1272). Kate's and bob's later coal gives to andy both failed (L1720, L2651). The first bake came about 54 s after sam reached the furnace. This did not delay the finish, because gold was the bottleneck.

**6. Untested belief (own inventory).** Sam's inventory gained coal at L815, yet in the same second he said "Coal's not in yet. Andy, send it over when you can." (L816). Later he said "Still no coal. I'll check on Andy directly." (L1166), even though the !inventory he had issued at L1092 never ran (no executed line follows). Alex said "Jill, I don't have a baked potato on me." (L2174) while holding one (L2084, L2363). Bob, with 0 gold since L2937, told andy "I've got 6 gold ingots for you" (L3600). Andy wrote "I still need about 5 more gold plus an apple. I have the apple and 1 gold." (L2615), which contradicts itself, and he needed 7.

**7. Stale second-hand information / lost history.** Bob's answer "Yes, I have the apple. Thanks Alex!" was superseded and not sent (L449-L450). Alex's memory kept "apple source unconfirmed" until at least +03:04 (L2226), and at +02:58 he asked "Anyone have an apple?" (L2130). Kate told andy "Bob's got the apple and 3 gold, so Bob should send those to you." (L1933), when bob had held 6 since L1249. Sam's memory still read "Bob: has apple; sent 6 gold to Andy, needs 2 more gold." at +04:52 (L3730), about 90 s after bob had given everything away.

**8. Duplicated work and furnace contention.** There were 10 smelt attempts by sam, alex, andy and jill at the one furnace. Results: 4 "Successfully smelted", 4 "Failed to smelt potato." (L1531, L1616, L1763, L1790), 1 "You do not have enough potato to smelt." (L999), and 1 interrupted. The failures overlap in time with other agents' smelts at the same furnace (e.g. alex opens it while sam's potato is inside, L1442). Sam's "Cleared furnace, received 1 potato, 1 coal." (L1727) removed another agent's potato. After the first success sam said "Baked one. Making more for the next batch." (L1487).

**9. Hold-and-wait.** Sam held baked potato #1 from +01:53 to the end. His attempts to reach andy were turned away (e.g. L1751, L3809), and at +02:24 he settled on "Andy's still tied up. I'll hold the baked potato and wait." (L1801). Bob held apple + 6 gold for about 100 s waiting for 2 gold (L1546 to L2332).

**10. Turned-away messages re-sent.** Messages piled up on andy: "busy: in a conversation with jill, turned away a message from sam" (L577), then alex (L587), then jill twice (L610, L631), then bob (L1557, L1647). In this harness version the busy auto-reply ends the sender's conversation, so each retry costs a fresh !startConversation and usually a !stay.

**11. Invalid / imitated commands.** Four agents issued `!endConversation`, which they do not have: "Agent hallucinated command: !endConversation" (L1467 bob, L1997 sam, L3153 jill, L3575 andy). The harness's busy auto-reply text itself ends with `!endConversation("...")` (e.g. L329), which looks like where they picked it up. Andy also sent "_check_inventory" as a chat message (L2755), and jill tried to collect dropped gold with !collectBlocks: "Invalid block type: gold_ingot." (L2472).

## 7. Harness issues seen in this run
- **A give is a drop.** Anyone's item_collecting mode can take the items first (13 times: 12 by bystanders, once by the giver, list in mode 1), and the receiver's own collection lost every race (L2425 ... L3451). A give at close range fails outright: "Failed to give gold_ingot to andy, too close." (L3595).
- **The shared furnace is not protected.** Sam's successful smelt left the furnace empty and put 63 of its pre-loaded coal into sam's inventory: L1442 shows the furnace with `coal 63`, L1470 shows it `{}`, L1507 shows sam `"coal":63`. Concurrent smelts fail with a bare "Failed to smelt potato." that gives no reason.
- **Superseded replies are lost.** A reply is not sent when a newer message arrives (17 superseded, 17 "discarding old response"). In one case this lost a key fact (L450).
- **A command silently did not run.** Sam's !inventory at L1092 has no executed line; "self prompt loop stopped" follows (L1093), and sam was not told.
- **The busy auto-reply contains `!endConversation(...)`**, a command agents cannot use; 4 agents copied it (mode 11).
- 52 empty replies (7 "No text content found"), and no prompt caching (cached 0).

## 8. What decided the outcome
Success, with about 190 s left. The baked potato was ready early (+01:53 sam, +02:34 andy) and was never the constraint. The critical path was the golden apple's 8 gold, and it ran like this:
1. No single owner. Andy and bob both planned to craft, and kate's brokering moved gold toward bob and then back (+00:28 to +03:12).
2. The missing 2 gold were asked of agents who had none, while jill's 2 went unrequested (+01:13 to +03:05).
3. The final pooling hit about 92 s of bystander pickups at the crowded furnace (+03:17 to +04:49).

Ironically, the pickups ended the cascade: by +04:29 kate held all 8 loose gold, and one give "at his feet" delivered them (L3693). Andy crafted at +05:07. The run cost the most time on items sitting split between bob and andy (about 100 s) and on failed gives (about 92 s). Model latency (about 1.2 s per call) was not a factor.

## 9. Numbers
| metric | value | how counted (raw agents.log unless noted) |
|---|---|---|
| messages sent | 240 | digest header per-agent "msgs sent" summed |
| !startConversation executed | 120 | `Agent executed: !startConversation` |
| busy turn-aways | 75 | `turned away a message` (header "busy auto-replies" sums to 99) |
| discarded replies | 17 | `discarding old response`; also 17 superseded and 24 public-chat undelivered (43 `undelivered message to`) |
| gives | 29 executed: 13 delivered, 14 failed (12 bystander pickups + 1 giver re-pickup + 1 too close), 2 interrupted | `Agent executed: !givePlayer`, `Failed to give`, `X received item.` |
| crafts | 1 (0 failed) | `Successfully crafted` 1, `You do not have the resources` 0 |
| smelts | 10: 4 ok, 4 failed, 1 no potato, 1 interrupted | `Agent executed: !smeltItem`, `Successfully smelted`, `Failed to smelt` |
| searches | 7 !searchForBlock (all found), 6 !collectBlocks (1 invalid) | `Agent executed: !searchForBlock` / `!collectBlocks` |
| waiting | 23 !stay, 4 !stop | `Agent executed: !stay` / `!stop` |
| !inventory | 15 | `Agent executed: !inventory` |
| hallucinated commands | 4 | `hallucinated command` |
| multi-command replies | 0 | script over `full response to` blocks |
| model calls | 411 | digest header |
| tokens | in 1,752,399 / out 46,657 / cached 0 | digest header |
| cost | $0.1986 | digest header |

## 10. Model-specific observations (haiku, this run only)
- Replies were short and fast: about 114 output tokens and about 1.2 s per call. Agents mostly sent one command per reply, with no multi-command replies.
- Agents stated inventory facts about themselves and others without checking, and several were false (L816, L2174, L3600, L2615). Only 15 !inventory calls across 411 model calls.
- Agents relayed requests rather than tracking holders. Gold requests kept going to alex, sam and kate long after they had none (mode 3). Memory notes kept stale facts for minutes (L3730; andy's memory file ends with "Have apple, 3 gold").
- On a busy target, the usual move was "wait a bit and retry" with !stay, or switching to another agent. Nobody proposed a fixed crafter or a meeting point until bob conceded at L2332.
- Agents copied command-like text from the harness's own messages (`!endConversation`, 4 agents).
- Agents read the "X picked up N" failure lines correctly and asked the picker to forward, but none worked out that standing in the crowd was the cause. Kate repositioned only after a "too close" failure (L3647).
- Duplicated physical work: 3 agents harvested potatoes (4 trips) and 4 agents smelted. Sam kept baking extra potatoes ("Making more for the next batch", L1487) after the requirement was met.
