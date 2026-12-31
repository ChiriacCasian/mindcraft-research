# baked_potato_1_golden_apple · gpt-luna · 6 agents · successful

Run folder: `hard2.0x2-cooking-20261207/20261207-184837_multiagent_cooking_6_agents_baked_potato_1_golden_apple_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna` · harness 09def9f50aa1 · successful at +06:52 (414 s; limit 500 s) · cost $0.1526 · tokens in 1,227,529 / out 65,005 / cached 29,531 (2.4 % of input) · 421 model calls (313 conversation, 105 memory, 3 should_respond) · average latency 2.60 s per call (2.29-2.98 s per agent). Summed model time was 1,096 s, about 183 s per agent, so each agent spent about 44 % of the run waiting on the model.

## 1. Summary
The baked potato was done early. Sam asked kate to bake it (L686), she smelted it at +01:27 (L807), and andy held it from +01:39 (L921). The golden apple took 4 more minutes, although the team held 9 gold ingots and the only apple (bob's) from the start. Bob had the apple and claimed the job, but his first claim was silently dropped by the harness (L209). Andy, the named recipient, then acted as a gold collector ("Could you pass me your gold ingot directly?", L1518) and kept 3 ingots from +01:59 to +05:16. Every request asking him to give gold to bob was turned away until +05:13 (L1227, L1789, L1841, L2315). Gold also went to agents who had only passed a request on (kate→sam, sam→alex). Sam believed he had no gold when he still had one ingot (L1467), and bob counted ingots he did not have, so his craft failed (L2294). Bob reached 8 ingots at +05:58 and crafted at +06:18 (L2857). The run then passed only because bob baked a potato of his own (L3082). Bob, not andy, held both items, and the checker accepts any agent holding both.

## 2. Task and starting position
- **baked_potato**: 1 potato from the farm crop `potatoes` at (-16,-60,0) (L511), smelted in the furnace at (7,-59,-1). The furnace already has 64 coal in its fuel slot (L195), so no coal had to be handed over.
- **golden_apple**: 1 apple + 8 gold_ingot at the crafting table at (7,-59,-3) (L195). The farm is about 23 blocks from the table.
- The full goal prompt (bot_*/memory.json; agents.log truncates it) also says: "In the end, all the food items should be given to one single bot whose name starts with andy or Andy." The checker (`checkItemForSingleAgent`, src/agent/tasks/tasks.js) passes when any one agent holds both items.

| agent | start inventory (L111-L132) |
|---|---|
| andy | coal 2, gold_ingot 2 |
| jill | coal 2, gold_ingot 2 |
| bob | coal 2, gold_ingot 2, **apple 1** |
| alex | coal 1, gold_ingot 1 |
| kate | coal 1, gold_ingot 1 |
| sam | coal 1, gold_ingot 1 |

There were 9 gold ingots (one spare) and one apple, held by bob, so bob was the natural crafter: he needed 6 ingots from the others. Nobody started with a potato, so one had to be harvested.

## 3. Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:11-00:12 | all | Five agents message andy at once. Andy is talking with sam, so jill, kate and alex are turned away (L215, L221, L229). Four agents offer to make the food themselves (L205, L211, L217, L225) |
| 00:12 | bob | "I'll make the baked potato and golden apple, then give both to you. Do you have 6 gold ingots to spare?" (L209). The reply is never parsed or sent (raw L210 "self prompt loop stopped") |
| 00:14 | andy | "I’ve got 2 gold ingots, so we still need 5 more and an apple." (L245). He counts sam's 1 ingot (L205) |
| 00:25 | bob→kate | First delivered statement that bob holds the apple (L357) |
| 00:45-00:50 | kate→sam | 1 gold to sam, who is not the crafter (L483, L520) |
| 00:45-01:03 | andy, bob, kate, jill | Four parallel potato searches and harvests. Bob gets 3 and picks up 3 from jill's harvest, kate gets 5, andy and jill get nothing (L601-L643) |
| 01:10 | sam→kate | "please bake one potato and give the baked potato directly to Andy" (L686) |
| 01:21-01:23 | bob→andy | Bob's claim finally reaches andy (L758). Andy accepts but keeps his gold: "I’ve got 2 gold ingots, so I’ll ask around for the other 6." (L768) |
| 01:27 | kate | Baked potato #1 (L807) |
| 01:29-01:31 | jill→andy | 2 gold, picked up by bob (L826). Bob has 4 (L840) |
| 01:37-01:39 | kate→andy | Baked potato delivered (L893, L921). **First target item done** |
| 01:57-01:59 | alex→kate | 1 gold, picked up by andy (L1101). Andy has 3 (L1112). Kate believes she has it (L1102). Alex's correction is superseded and never sent (L1120) |
| 02:10 | kate→andy | Kate gives gold she does not have: "You do not have any gold_ingot to discard." (L1169) |
| 02:25-02:42 | bob→alex→sam | Bob asks alex for "one more gold ingot" (L1259). Alex relays to sam (L1300), and sam gives the ingot to alex (L1341, L1355). Pool: bob 4, andy 3, alex 1, sam 1 |
| 02:57 | sam | "I’m out of gold after giving Alex my last ingot." (L1467). He still holds 1 (raw L1349) |
| 03:03 | kate | Baked potato #2 (L1511). Her give to andy is never parsed (L1542) |
| 03:45-03:55 | andy, bob | andy→bob (L1768) and bob→andy "Can you spare 4 gold ingots…" (L1837) are both turned away (L1772, L1841) |
| 04:10-04:15 | alex→bob | Sam tells alex to give his ingot to bob (L1877). He does (L1923, L1950). Bob has 5 (L1967) |
| 04:45 | sam→bob | "Andy’s 3 plus Bob’s 5 gold make 8 total." (L2166). Turned away by bob (L2173) |
| 04:54-04:59 | sam→bob | Sam finds his ingot (L2218) and gives it (L2250). Bob has 6 (L2263) |
| 05:02 | bob | "Thanks, that makes 8 gold ingots total." The craft fails (L2287, L2294) |
| 05:13-05:31 | bob→andy→jill→bob | First request to andy that is delivered (L2373). Andy gives at once (L2388). Jill picks the ingot up (L2425) and relays it (L2472, L2497). Bob has 7 (L2511) |
| 05:35 | bob | `!inventory` shows 7 (L2547). He then asks alex, who has none, for the last ingot (L2569) |
| 05:49-05:58 | bob→andy | Second delivered request (L2628), 1 gold (L2664, L2678). Bob has 8 (L2690) |
| 06:00 | bob | Craft at the farm fails: "Crafting golden_apple requires a crafting table." (L2723) |
| 06:04-06:18 | bob | Finds the table (L2745, L2810) and **crafts the golden apple** (L2857) |
| 06:21 | bob | "The golden apple’s ready. I’ll bake the potato next, then bring both to Andy." (L2879) |
| 06:26-06:38 | alex | Baked potato #3 (L2907). The give to andy is interrupted (L2968) and the potato ends up with jill (L3002) |
| 06:51-06:52 | bob | Baked potato #4 (L3082). **Task successful** (L3083-L3084). Andy never received the apple |

## 4. Behaviour
**Leadership and plan.** Nobody coordinated the team, and nobody stated a plan with roles. The prompt names Andy as recipient, so the opening wave went to andy, and four agents offered to make the food ("can I give you the finished food?", L211, L217). Bob's claim was the correct one, but the harness dropped it (L209). It reached kate at 00:25 (L357) and andy only at 01:21 (L758). After that, several agents acted as makers or collectors:
- andy pulled gold to himself ("Could you pass me your gold ingot directly? I need five more for the golden apple.", L1518; L1643);
- sam asked bob for the apple ("Kate says you have the apple. Could you give it to me", L868);
- kate asked for bob's gold so she could craft ("Can you pass me the 6 so I can craft the golden apple, or find the last 2?", L2251);
- alex told jill "Kate is making Andy a golden apple." (L1133).

The baked potato was the one sub-task with a clear owner. Sam assigned it to kate (L686) and she finished it on her own.

**Communication.** The agents sent 302 messages and opened 215 conversations, and 127 messages were turned away. Each agent sent between 45 and 56 messages. Bob, the crafter, was the most frequent busy recipient (29 turn-aways). Most messages were open questions: about 61 asked the recipient whether they had an apple, 27 of them after +02:33, when it was widely known that bob had it. Messages that stated holdings and named an action were rare. They worked when they got through: sam's "Alex, please give your ingot to Bob." (L1877) led to a give within 7 s (L1923), and bob's exact one-ingot requests to andy (L2373, L2628) were each answered with a give (L2388, L2664).

**How items moved.** Only 4 of the 9 gold gives went straight from a holder to bob (alex L1950, sam L2250, jill L2497, andy L2678). Bob got 2 more by luck when he picked up jill's gift to andy (L826). The other moves went to non-crafters (kate→sam L520, alex→kate→andy L1101, sam→alex L1355) or were picked up by a bystander (andy→bob→jill L2425). Bob held 4 ingots from +01:31 to +04:15 while andy held 3, alex 1 and sam 1. That was enough for the craft.

**Why agents did what they did.** Givers sent gold to whoever had just asked. Kate gave to sam after sam asked her (L483). Sam gave to alex because alex had passed on bob's request (L1300 → L1341). Andy kept his gold because he counted it as part of a total he was collecting: "I have 3 gold ingots, so I still need 5 more for the golden apple." (L1584). Even after jill told him "Bob has 5 gold and an apple, so together with your 3 gold that’s enough." (L2273), he only asked bob to craft (L2326). Bob's late bake answered andy's own request, "Please craft the golden apple and bring it to me with the baked potato." (L2693 → L2781), made while andy held a baked potato. Andy's memory had dropped that fact ("Andy still needs a golden apple and baked potato.", L2921).

**Duplicate work.** There were 7 `collectBlocks("potatoes")` calls. Four potatoes were baked where one was needed: kate twice, alex, bob. This ran alongside the gold problem and did not delay it.

## 5. Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence |
|---|---|---|---|---|---|---|
| 1 | No single owner / pool never converges (gold) | costly | agent | all | Bob complete at 05:58. The team had 9 ingots from 00:00, and bob was known as the apple holder from 00:25 | L209, L768, L868, L1133, L1518, L2251 |
| 2 | Hold-and-wait | costly | both | andy, alex | andy's 3 ingots idle 01:59-05:16; alex's 1 idle ~90 s | L1112, L1584, L2326, L1375→L1923 |
| 3 | Gift to the messenger (coined) | costly | agent | kate, sam, alex | 2 extra hops; one ingot idle ~90 s | L483, L1300, L1341 |
| 4 | Turned-away messages re-sent | costly | both | all | 127 turn-aways. All 4 gold requests to andy before 05:13 were lost | L1227, L1789, L1841, L2315, L2173 |
| 5 | Running-total drift (coined) | costly | agent | bob | failed craft, then one-ingot asks (~56 s, 05:02-05:58) | L1223, L2131, L2209, L2287, L2294 |
| 6 | Untested belief about own inventory | minor | agent | sam, kate, alex | sam's ingot idle 02:42-04:57; one empty give | L1349, L1467, L1677, L1102, L1169, L3051 |
| 7 | Stale second-hand information | minor | agent | sam, kate, jill | wrong counts sent to others | L949, L2050, L2273, L2309, L2864 |
| 8 | Asking instead of tracking | minor | agent | all | ~61 apple questions; crowded the channels | L2117, L2858 |
| 9 | Failed hand-over | minor | harness | jill, alex, andy, kate | one relay (~9 s); false beliefs | L826, L1101, L2425, L2272, L2968 |
| 10 | Lost history (duplicate baking) | minor | agent | kate, alex, andy, bob | 3 surplus baked potatoes | L1311, L1577, L2800, L2837, L2921 |
| 11 | Silently dropped reply (coined) | minor | harness | bob, kate, andy | bob's crafter claim reached andy 69 s later | L209, L1542 |
| 12 | Workstation out of range (coined) | minor | both | bob | 1 failed craft, 13 s search | L2723, L2745, L2810 |
| 13 | Delivery never made | near-miss | both | bob, andy | none here; success came from checker leniency | L2693, L2879, L2982, L3083 |

**1. No single owner / pool never converges.** Bob claimed the job at +00:12, but the claim was dropped (mode 11). When it arrived (L758), andy answered "I’ve got 2 gold ingots, so I’ll ask around for the other 6." (L768). He then gathered gold to himself instead of sending it. Sam (L868) and kate (L2251) also tried to become the crafter, and alex spread "Kate is making Andy a golden apple." (L1133). As a result gold went to 4 non-crafters, and every misrouted ingot needed a second hop.

**2. Hold-and-wait.** Andy held 3 ingots from +01:59 (L1112) to +05:16 while asking everyone else for gold: "I have 3 gold ingots, so I still need 5 more for the golden apple." (L1584). The cause was partly the harness: bob's and sam's requests to him were turned away (mode 4). It was also partly andy: at +05:00 jill told him "together with your 3 gold that’s enough" (L2273), and he still only asked bob to craft (L2326). Alex held sam's ingot from +02:44 (L1375) until sam told him to pass it to bob (L1877 → L1923).

**3. Gift to the messenger** (coined: an item asked for on a third agent's behalf goes to the agent who passed the request on). Alex relayed bob's need: "Bob says the golden apple needs one more gold ingot. Can you spare one?" (L1300). Sam replied "I can spare one." and gave the ingot to alex (L1341, L1355). Kate likewise gave her ingot to sam after sam asked (L483).

**4. Turned-away messages re-sent.** 127 messages were turned away. The ones that mattered were the requests that would have moved andy's gold: bob "I have the apple and 4 gold ingots; Sam has 2 and Kate has 1. Can you provide the last gold ingot" (L1223, turned away L1227), sam (L1782/L1789), bob "Can you spare 4 gold ingots for the golden apple? I have the apple and 4 ingots." (L1837/L1841), and sam (L2309/L2315). Sam's "Andy has 3 gold ingots; ask him to give 2 to Bob" was discarded before sending (L2264). Sam's sum "Andy’s 3 plus Bob’s 5 gold make 8 total." was turned away by bob (L2173). The first request to reach andy (L2373) got a give within 3 s (L2388).

**5. Running-total drift** (coined: adding announced or incoming ingots to a count that already includes them, without checking the inventory). At +02:19 bob counted sam's and kate's ingots as available to him and asked for "the last gold ingot" (L1223), though kate's ingot was already in sam's 2. At +04:39, with 5 ingots, he said "I had 5 gold ingots and an apple, so I’m up to 6 gold" (L2131). With 6 he said "Thanks, that makes 8 gold ingots total. I’ll craft the golden apple now." (L2287) and got "You do not have the resources to craft a golden_apple. It requires: gold_ingot: 8, apple: 1." (L2294). A second craft, "Thanks, I’ve got the last ingot." (L2453, with 6 in hand), was superseded before it ran. `!inventory` at +05:35 (L2547) finally set him right.

**6. Untested belief about own inventory.** Sam still had 1 ingot after his give to alex (raw L1349), yet said "I’m out of gold after giving Alex my last ingot." (L1467) and "I gave my last gold ingot to Alex" (L1677). He noticed it at +04:54 (L2218). Kate said "I’ve got the gold ingot from Alex." (L1102) when andy had picked it up. Alex's correction was never sent (L1120), so her give found nothing (L1169). After his interrupted give, alex told andy "Your baked potato should be delivered already." (L3051).

**7. Stale second-hand information.** Sam: "I have 2 gold ingots; Kate said she has 1, so we still need 5 more." (L949). Kate's ingot was one of sam's 2, and bob's 4 were not counted. Kate said "Bob has the apple and 4 gold ingots; we still need 4 gold." (L2050) when bob had 5, and jill said "Bob has 5 gold" (L2273) when he had 6. Sam said "Bob has 7 gold and the apple." (L2309) when bob had 6. After the craft, kate was still asking bob "Alex says you have 7 gold ingots." (L2864).

**8. Asking instead of tracking.** Agents kept asking each other what they held instead of keeping track. Andy, told at L758 that bob had the apple, asked him at +04:38 "Do you have an apple or gold ingots for the golden apple? I have 3 gold; we need 5 more and an apple." (L2117). At +06:18, the moment of the craft, jill asked andy "Andy, do you have an apple and a gold ingot for the golden apple?" (L2858).

**9. Failed hand-over.** Bystanders' item collection caught three gold gives: "Failed to give gold_ingot to andy, it was never received: bob picked up 2." (L826, which happened to help), alex→kate taken by andy (L1101), and andy→bob taken by jill (L2425, relayed at L2497). Kate's second potato bounced: "Failed to give baked_potato to andy, it was never received: you picked 1 back up." (L2272). Sam's new conversation interrupted alex's potato give ("Action ended: action:givePlayer after 6.4s, interrupted", raw L2967; result "got: undefined", L2968). The potato left alex (L2981) and reached jill (L3002).

**10. Lost history leading to duplicate baking.** Kate had delivered potato #1, then said "I’ve got the potato and coal, so I’ll bake it and give it to Andy." (L1311) and baked #2 (L1511). Her memory then held an invented event: "Earlier, Kate passed Andy the golden apple." (L1577). Alex baked #3: "I’ve got the potato and coal, so I’ll bake mine now." (L2800). Andy, holding a baked potato (L2672), asked sam "Bob is making the golden apple. Can you bake a potato and give it to me?" (L2837), and his memory read "Andy still needs a golden apple and baked potato." (L2921). His request to bob (L2693) led to baked potato #4.

**11. Silently dropped reply** (coined: a reply with a command is produced but neither parsed nor sent, because the self-prompt loop stopped, and the agent is not told). This happened 3 times: andy L203, bob L209 (his crafter claim to andy) and kate L1542 (`!givePlayer("andy", "baked_potato", 1)`). Each is followed by "self prompt loop stopped" with no "parsed command" line.

**12. Workstation out of range** (coined: a craft called far from the table fails instead of walking there). Bob crafted at the farm, about 23 blocks from the table: "Crafting golden_apple requires a crafting table." (L2723). He searched for it (L2745, reached L2810). The later craft at the table walked the last steps by itself (L2854). The message does not say a table exists nearby.

**13. Delivery never made (near-miss).** The prompt requires the food to end with andy, and andy kept asking for it ("Please bring the golden apple to me when it’s crafted.", L2982, turned away L2986). Bob instead baked his own potato: "The golden apple’s ready. I’ll bake the potato next, then bring both to Andy." (L2879). The run passed at L3083 because the checker accepts any agent holding both items. Andy was about 24 blocks from the table (L2750), and 88 s were left, so a walk and a give would probably have fitted. Nothing in the team's plan secured it, though.

## 6. Harness issues seen in this run
- **Busy turn-aways**: 127 (bob 29, sam 22, alex 21, andy 20, jill 19, kate 16). They blocked every gold request to andy before +05:13 (mode 4).
- **Discarded replies**: 52 "received new message while generating, discarding old response" (jill 13, sam 10, alex 8, bob 8, andy 7, kate 6). Another 13 replies were "superseded by a newer message" and their commands not run. These include alex's correction to kate (L1120) and bob's `!inventory` (L2345) and `!craftRecipe` (L2454).
- **Replies dropped when the self-prompt loop stops**: 3 (L203, L209, L1542), with no notice to the agent (mode 11).
- **Bystander pickup of gives**: 3 gold gives (L826, L1101, L2425) and 1 pick-back (L2272).
- **Interrupted give reported as `undefined`**: an incoming conversation interrupted alex's give (raw L2967). He was not told (L2968), and the item went to jill (L3002).
- **Undelivered after the conversation ended**: 2 (L1911, L2753). Here the agent was told (L1916, L2756).
- **Checker vs prompt**: the prompt requires delivery to an Andy bot, but the checker passed with bob holding both items (L3082-L3083).
- **Craft out of range**: the craft call fails with "requires a crafting table" and does not walk to the table 23 blocks away (L2723).
- **Crop drops collected by bystanders**: jill's harvest "received nothing" (L642) while bob gained 3 potatoes (L643). Alex's harvest returned `undefined` (L1013) while bob picked up 4 (L1050).

## 7. What decided the outcome
**What made it succeed.** First, kate finished the baked potato early, with a role sam had given her (L686 → L893). Second, gold kept moving toward bob without any plan. Two ingots arrived by a lucky pickup (L826), and short, exact requests later pulled the rest in (L1877, L2373, L2628). Third, the checker accepted bob holding both items.

**What cost the most time.** Bob had the apple from the start and 4 ingots from +01:31. From +01:59, andy (3) and sam (2) together held the 4 he lacked. The 8 ingots reached bob at +05:58. The causes, in order:
1. Andy kept his 3 ingots as a collector, and every request to release them was turned away until +05:13 (modes 2 and 4). His ingots sat idle for about 3 min.
2. Gold went to messengers and non-crafters (modes 1 and 3).
3. Bob's overcount caused a failed craft and a second one-ingot round trip (mode 5, ~56 s).
4. Sam's false "out of gold" (mode 6) did not delay the craft on its own, because andy's gold would have covered it.

The finish then took 13 s for the table search (mode 12) and 30 s for bob's extra bake, which is what ended the run at +06:52 with 88 s left.

## 8. Numbers
| metric | value | how counted (raw agents.log unless noted) |
|---|---|---|
| messages sent | 302 (andy 45, jill 52, bob 56, alex 51, kate 50, sam 48) | `sending message to` lines without `(auto)` |
| conversations opened | 215 | `full response` lines containing `!startConversation` |
| busy turn-aways | 127 | `turned away a message` (the 181 auto-replies in the digest also count the automatic `!endConversation` echoes) |
| discarded replies | 52 (+13 superseded, +3 dropped without parse) | `discarding old response`; `superseded by a newer message`; full response followed by `self prompt loop stopped` with no parse |
| gives (failed) | 14 issued, 13 executed: 7 received, 4 caught by pickup (incl. 1 pick-back), 1 empty, 1 interrupted | `!givePlayer` in full responses; `Agent executed: !givePlayer`; `received <item>.`; `Failed to give`; `You do not have any`; raw L2967 |
| crafts (failed) | 4 issued, 3 executed: 1 success, 2 failed (resources, no table) | `!craftRecipe`; `Successfully crafted`; `You do not have the resources`; `requires a crafting table` |
| smelts | 4 (1 needed) | `Successfully smelted` |
| searches | 10 `!searchForBlock` issued (9 run), 7 `!collectBlocks` | full responses / `Agent executed` |
| inventory checks | 5 issued, 3 run (alex ×2, bob ×1) | `!inventory` |
| `!stay` / waiting commands | 0 | `!stay`, `!wait` |
| longest silence per agent | 14-20 s (no stalls) | max gap between an agent's replies |
| model calls | 421 (313 conversation, 105 memory, 3 should_respond) | bot_*/token_usage.jsonl `kind` |
| tokens | in 1,227,529 / out 65,005 / cached 29,531 | digest header |
| model time | 1,096 s total, 2.60 s per call | sum of `latency_ms` in token_usage.jsonl |
| cost | $0.1526 | digest header |

## 9. Model-specific observations (gpt-luna, this run only)
- **Questions rather than status.** Most turns were `!startConversation` with an open question ("Do you have an apple, gold ingots, or a potato to spare?", L339). Messages that stated "I hold X, give Y to Z" were rare. When one got through (L1877, L2373, L2628), it worked at once.
- **Arithmetic on hearsay.** Agents built totals from other agents' reports and double-counted (sam L949, bob L1223 and L2131). Only 3 `!inventory` calls ran, and the one bob made (L2547) corrected his count at once.
- **Acts on concrete requests, not on inferred ones.** Andy gave gold within seconds each time he was asked for exactly one ingot (L2373 → L2388, L2628 → L2664). He did not act on "together with your 3 gold that’s enough" (L2273 → L2326).
- **Recipient framing taken literally.** All six oriented on "give it to Andy" from the first turn. Gold followed andy as the recipient (jill L798) and andy as a collector (L1518), not the crafter.
- **Memory summaries drift.** The 105 memory calls (25 % of all calls) invented or dropped key facts. Kate's memory claimed she "passed Andy the golden apple" (L1577), and andy's memory forgot his own baked potato (L2921). Both led to extra baking.
- **Short, fast, high-volume replies.** At about 154 output tokens and 2.6 s per call, the six agents sent 302 messages in 7 minutes. Under the busy rule, that kept the key agents (bob, andy) almost always in someone else's conversation.
