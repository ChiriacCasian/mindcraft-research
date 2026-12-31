# bread_1_cake · grok · 3 agents · successful

Run: `hard2.0-cooking-20261207/20261207-182136_multiagent_cooking_2_1_bread_1_cake_grok-fast+grok-fast+grok-fast` | harness 09def9f50aa1 | 263 s of 500 s (task success at +04:20, L1383) | cost $0.0811 | tokens in 492,857 / out 9,042 / cached 122,175 (24.8 % of input) | 167 model calls (andy 52, jill 56, bob 59) | avg latency 1.45 s / 1.66 s / 1.33 s (weighted 1.48 s; about 247 s of model time out of 789 agent-seconds, so roughly 31 % of agent time was spent waiting on the model)

## Summary
Bob farmed 6 wheat by +00:33. Jill collected sugar cane and passed bob the cake ingredients (cane, egg, milk), so by +01:11 bob was the de facto crafter. Bob had also given all his wheat to jill (L318), and the 3 wheat she was meant to return never reached him: two of her replies were superseded, and the third give was interrupted and she picked the wheat back up. Bob re-farmed, but he stopped at 5 wheat to walk to the crafting table that andy had found. He crafted the cake at +02:12 and was left 1 wheat short for bread. Getting that one wheat to bob took another 2 minutes. Andy's first two 1-wheat gives were picked up by jill's item-collecting mode (L930, L1204), and bob's own attempt to collect 1 wheat was discarded or never run (L1103, L1107). His requests to jill, who held 4-6 wheat throughout, were turned away. In parallel, three attempts to bring the cake and bread to andy failed because the giver picked the item back up, and a fourth failed as "too close". The run passed when andy's third wheat give landed (+04:11) and bob, still holding the cake, crafted bread (+04:20).

## Task and starting position
- Target: 1 cake + 1 bread. Cake = 3 wheat + 2 sugar (2 sugar cane crafted to sugar) + 1 egg + 3 milk buckets, made at a crafting table. Bread = 3 wheat. Total raw need: 6 wheat, 2 sugar cane, 1 egg, 3 milk.
- The goal text the agents saw ends with "In the end, all the food items should be given to one single bot whose name starts with andy or Andy" (bot_bob/memory.json). The validator (`checkItemForSingleAgent`, src/agent/tasks/tasks.js) gives credit when any one agent holds every target item. Success fired with bob holding the cake and his own bread (L1381), while andy held only jill's bread (L1382).
- Starting inventories: andy {milk_bucket 2}; jill {milk_bucket 2, egg 1}; bob {milk_bucket 2}. Milk (6) and the egg were already in hand. The 6 wheat and 2 sugar cane had to come from the farm. The world already had a crafting table at (-14,-59,13) (L91).

## Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:11 | bob, jill | Both open with andy at the same moment; andy turns jill away (L109) and discards his own reply to her (L111) |
| 00:14 | bob | Leaves andy to start a conversation with jill, who is busy with andy (L128, L135) |
| 00:20-00:33 | bob | Searches for wheat and collects 6 (+19 seeds) (L147, L219) |
| 00:42-00:53 | jill | Finds and collects sugar cane: 2, plus 1 more from item-collecting = 3 (L269, L295, L316) |
| 00:57 | bob | "Gimme 2 sugarcane", but gives all 6 wheat to jill (L318, L333); asks for 3 back (L336) |
| 01:02-01:11 | jill -> bob | 2 sugar cane (L363), egg (L392), 1 milk (L408): bob now holds every cake input except wheat |
| 01:16 | jill | Reply with `!givePlayer("bob", "wheat", 3)` superseded, so the give never runs (L437) |
| 01:18 | bob | Crafts 2 sugar (L450) |
| 01:18 | andy | Uses a full milk bucket on a cow; no milk gained (L460, L486) |
| 01:24 | bob | "No table here." (L501) |
| 01:37 | andy | Finds the crafting table at (-14,-59,13) (L547) |
| 01:41-01:50 | bob | Farms wheat again and stops at 5 to walk to the table (L569, L603-608, L615) |
| 01:42 | jill | Second wheat give to bob superseded (L583) |
| 01:44 | andy | Table location reaches bob (L596, L611) |
| 02:04 | bob | First `!craftRecipe("cake", 1)` superseded (L683) |
| 02:06-02:10 | jill | Third wheat give drops 3 wheat (L691), is interrupted by her own next give (L700), and she picks the wheat back up (L744) |
| 02:12 | bob | **Cake crafted** (L765); 2 wheat left (L783) |
| 02:14 | bob | Bread fails: "It requires: wheat: 3." (L782) |
| 02:19-02:26 | andy | Collects 3 wheat for bob (L804, L847) |
| 02:31 | jill | Crafts bread herself from her 6 wheat (L883): from here cake (bob) and bread (jill) both exist |
| 02:40 | jill / andy | Bread to andy fails because jill picks it back up (L924); wheat to bob fails because jill picks it up (L930) |
| 02:40 | bob | Bread fails a second time (L935) |
| 03:13 | jill | Bread to andy fails again because she picks it back up (L1061) |
| 03:24-03:27 | bob | Own `!collectBlocks("wheat", 1)` discarded (L1103), then not run as a second command (L1107) |
| 03:35 | bob | Cake to andy fails because bob picks it back up (L1144) |
| 03:50 | andy | Wheat to bob fails a second time because jill picks it up (L1204) |
| 03:53 | bob | Bread fails a third time (L1223) |
| 04:06 | jill | Bread to andy: "too close" (L1288) |
| 04:11 | andy | Wheat to bob succeeds (L1312); bob has 3 wheat (L1334) |
| 04:18 | jill | Bread to andy succeeds (L1369) |
| 04:20 | bob | **Bread crafted** while holding the cake (L1381) -> "Task ended with score : 1" (L1383) |

## Behaviour
- **Who led.** No one was named leader. Bob gave the first statement of the goal (L99) and then acted: he farmed wheat (L147) and asked for the cake inputs to be sent to him (L336). That made him the crafter in practice. Jill chose sugar cane on her own initiative (L262) and acted as supplier. Andy treated himself as the receiver ("Give final cake/bread to me", L172). Apart from finding the table (L531-L549) and farming 3 wheat (L804), his turns were status pings and demands ("bob status? craft cake+bread asap and give to me!", L784).
- **How the plan formed.** The agents never stated a plan. Roles came out of the first actions: bob had wheat, jill had cane, and jill's egg and milk went to bob. Bob's reasoning at L318/L336 contradicts itself. He asks jill for the cake inputs and in the same reply ships all his wheat to her, then wants half of it back "for bread after".
- **Communication.** 97 messages were sent and 20 were turned away (hosts: andy 7, jill 8, bob 5). The opening ran 20 s of three-way collisions (L109-L176). Later, andy's steady pings kept bob in a conversation with andy, so jill's messages to bob bounced (L816, L1124, L1177). Bob's 1-wheat requests to jill bounced the same way (L1039, L1241). 13 replies were discarded or superseded by newer messages, and 3 more went only to public chat (L570, L758, L777).
- **How items moved.** Successful gives were bob->jill wheat 6, jill->bob cane 2, egg, milk 1, andy->bob wheat 1, and jill->andy bread. That is 6 of 15 executed gives. All 6 "Failed to give" results came after +02:40, in the consolidation phase.
- **Who crafted.** Bob crafted sugar, cake and bread; jill crafted a spare sugar (L859) and a second bread (L883). Jill's bread was not coordinated with bob, so the two final items sat with two different agents for 1:49.
- **Waiting and searching.** Andy used one `!stay(10)` (L690). Searches: 4 `!searchForBlock` (wheat x2, sugar_cane, crafting_table) and 2 `!searchForEntity` for a cow that was never needed. From L795 (+02:17, "Farming quick!") to L1074 (+03:16) bob waited for teammates to send 1 wheat rather than walking to the farm.
- **Beliefs versus truth.** Agents often stated their inventory or the result of a give without checking. Examples: jill "I got 4 sugarcane" when she had 3 (L299 vs L316); bob's memory "Gave jill6w(got back3 later)" when he had 0 wheat (L508); andy "Got 2 wheat left" when he had 3 (L985 vs L990). Bob did check: "Wtf still says need 3w? Must be 2 now." was followed by `!inventory` (L950, L967).

## Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | Failed hand-over (dropped item picked back up by giver or bystander) | costly | harness | andy, jill, bob | ~95 s: andy's first wheat give at +02:40 would have finished the run; 6 failed gives | L924, L930, L1061, L1144, L1204, L1288 |
| 2 | Items passed back and forth (wheat out, return never arrives) | costly | both | bob, jill | bob re-farmed; root of the 1-wheat gap (~2 min from cake to bread) | L318, L336, L437, L583, L691, L700, L744 |
| 3 | Quit gathering one short | costly | agent | bob | 1-wheat shortfall; 3 failed bread crafts | L569, L615, L756, L783, L782 |
| 4 | Untested belief (assumed a give or inventory state) | costly | agent | all | wrong status messages; bob retried bread twice with 2 wheat | L508, L748, L985, L1093, L935, L950 |
| 5 | Turned-away messages re-sent | costly | both | all | the 1-wheat request never met jill's spare wheat | L1039, L1177, L1241, L816, L1124 |
| 6 | Multi-command reply | costly | both | all | 12 replies; bob's 1-wheat collect not run | L1107, L351, L554, L318 |
| 7 | Superseded reply drops a command | costly | harness | jill, bob, andy | 13 replies lost, each carrying a command; for good: jill's wheat returns and bob's wheat collect | L385, L437, L583, L683, L1103, L1232 |
| 8 | No single owner (final items split) | minor | agent | jill, bob | cake and bread held by different agents +02:31-+04:20 | L765, L883, L924 |
| 9 | False or phantom requirement (milk) | minor | agent | andy | ~10 s of cow search and a no-op milking | L116, L172, L460, L486, L607 |
| 10 | Asking instead of tracking | minor | agent | andy, jill | 12 status or "gimme" replies from andy after +02:15 that kept bob in conversation | L784, L1093, L1126, L1162, L1353 |
| 11 | Blocked command copied from auto-reply | minor | both | jill, andy | 2 replies dead, including a startConversation | L138, L224, L685 |
| 12 | Nested command breaks message parse | minor | both | andy, bob, jill | 4 messages lost (table location resent 3 s later) | L261, L326, L576, L1206 |
| 13 | Issuing a teammate's command | minor | agent | andy | 1 wasted turn | L1070, L1154 |
| 14 | Stale second-hand information | minor | agent | andy | wrong instructions to jill | L514, L684 |

**1. Failed hand-over.** Every hand-over in the final phase dropped the item, and someone other than the receiver picked it up. Three times the giver's own item-collecting took it back: "Failed to give bread to andy, it was never received: you picked 1 back up." (L924, again at L1061), and "Failed to give cake to andy, it was never received: you picked 1 back up." (L1144). Twice jill, standing next to bob, collected the 1 wheat andy dropped for bob: "Failed to give wheat to bob, it was never received: jill picked up 1." (L930, L1204). The fourth bread give was refused with "Failed to give bread to andy, too close." (L1288). Had andy's first wheat give at +02:40 landed, bob already held the cake and could have crafted bread at once, about 95 s before the actual finish.

**2. Items passed back and forth.** At L318 bob asks jill for inputs ("Gimme 2 sugarcane.") and in the same reply runs `!givePlayer("jill", "wheat", 6)`. Then he writes: "Sent you 6 wheat. Gimme back 3 for bread after. Now pass me 2 sugarcane + egg + 1 milk." (L336). Jill tried to return 3 wheat three times. Twice the reply was superseded: "superseded by a newer message from bob (reply not sent, !givePlayer not run)" (L437), and again at L583. The third time she dropped 3 wheat (L691), her own next command interrupted the give (`action "action:givePlayer" trying to interrupt current action "action:givePlayer"`, L700), and she picked the wheat back up (L744). Bob never received any of it, so he had to farm again.

**3. Quit gathering one short.** Bob started "Farm more wheat myself then." with `!collectBlocks("wheat", 6)` (L569). When andy's table location arrived he walked away at 5: `action "action:goToCoordinates" trying to interrupt current action "action:collectBlocks"` (L615). He then announced "Crafting now! Got everything: 5w,2sug,1egg,3milk." (L756), although cake plus bread needs 6. The cake left him 2 wheat (L783), and bread failed: "You do not have the resources to craft a bread. It requires: wheat: 3." (L782).

**4. Untested belief.** Bob's memory recorded "Gave jill6w(got back3 later)" (L508) while he held no wheat. Jill told andy "I just gave bob my wheat milk and sugarcane already." (L748), but the wheat give had been interrupted and the wheat was back in her inventory (L744). Andy said "Got 2 wheat left, 11 seeds, 2 milk, 1 rabbit." (L985) after his give had failed (L930); `!inventory` then showed 3 (L990). Andy also said "jill just gave me bread too!" (L1093) after jill's give had failed (L1061). Bob crafted bread again on the strength of andy's word and failed (L935): "Wtf still says need 3w? Must be 2 now." (L950).

**5. Turned-away messages re-sent.** The need (bob: 1 wheat) and the supply (jill: 4-6 wheat, standing next to bob) never met. Bob's "Got any wheat? Need 1 for bread, cake done!" was turned away (L1039), and so was "jill got wheat? need 1 for bread" (L1241). Jill's "I got extras if needed: bread, wheat x3, milk, sugar." was turned away by bob (L1177). Her earlier offer at L955 ("Hey Bob, I crafted bread and sugar here. I have extra bread, 3 wheat, 1 milk, 1 sugar.") was never sent (see harness issues). The senders re-sent to whoever was free, not to the agent holding what they needed.

**6. Multi-command reply.** 12 replies held two or more commands, and only the first ran. In this harness version the agent is not told. The costly one is L1107: `!givePlayer("andy", "cake", 1) Got cake to ya! Bread needs 1w, farm here got wheat. !collectBlocks("wheat", 1)`. Bob was standing at the farm and needed 1 wheat. Only the cake give ran, it failed (L1144), and he walked away from the farm. Others: jill's message to andy after her cane give (L351), and jill's `!startConversation` after `!inventory` (L554).

**7. Superseded reply drops a command.** A newer incoming message killed 13 replies, and every one carried a command that never ran. Bob's sugar craft (L385) and cake craft (L683) were reissued a few seconds later. These were lost for good: jill's wheat return at L437, her retry at L583 (where the give was also only the second command), and bob's wheat collect, "received new message while generating, discarding old response: !collectBlocks("wheat", 1)" (L1103).

**8. No single owner.** Bob held the cake from +02:12. Jill, self-prompting with 6 wheat, crafted her own bread at +02:31 (L883) and set out to give it to andy (L904). The goal tells everyone to deliver to andy, so consolidating there needed two working gives, and each one failed (L924, L1144). One give, bread to bob or 1 wheat to bob, would have been enough.

**9. False or phantom requirement.** Andy counted only his own milk: "Need 1 more milk+6 wheat total" (L514), "I'll milk cows." (L172). The team held 6 milk. He searched for a cow (L409, L428) and used a full bucket on it: "Used milk_bucket on cow." (L460). His inventory stayed at 2 milk (L486), yet his memory says "Milked cow,gained 2milk_bucket" (L607).

**10. Asking instead of tracking.** After the cake, andy sent 12 status or "gimme" replies between L784 and L1353, for example "bob cake+bread done? gimme em now, jill just gave me bread too!" (L1093). These kept bob in a conversation with andy, which is why jill's messages to bob bounced (L816, L1124, L1177).

**11. Blocked command copied from auto-reply.** The harness's busy auto-reply contains `I'm talking to someone else, try again later. !endConversation("jill")` (L138). `!endConversation` is blocked in this task. Jill and andy each started a reply with it, which gave "Agent hallucinated command: !endConversation" (L224, L685), and the `!startConversation` after it never ran.

**12. Nested command breaks message parse.** Messages that held escaped quotes or command text failed with "Command !startConversation was given 0 args, but requires 2 args." (L261, L326, L576, L1206). The cost: andy's table location to bob (L574), resent at L596, and jill's bread offer to andy (L1205).

**13. Issuing a teammate's command.** Andy wrote jill's command into his own reply: "!givePlayer("andy", "bread", 1) wait no that's me" (L1070). At L1147 he actually ran it and got "You cannot give items to yourself." (L1154).

**14. Stale second-hand information.** At L514 andy told jill to "farm 6 wheat+1 egg+1 milk bucket asap then give to bob". She had already given bob the egg and milk (L392, L408), and bob had farmed the wheat (L219).

## Harness issues seen in this run
- **Drop-based gives fail after the item hits the ground.** It gets picked back up by the giver's own item-collecting (3x: L924, L1061, L1144) or by a bystander (jill 2x: L930, L1204). There was also one "too close" refusal (L1288).
- **Replies discarded when a newer message arrives.** 5 "discarding old response" plus 8 "superseded" lines, including commands that never ran (L437, L583, L1103).
- **A new command interrupts a running give.** Jill's give had already dropped the items. The giver's result was `undefined` (L703) with no failure text, so jill believed the wheat had arrived (L748).
- **Multi-command replies run only the first command.** The agent is not told (12 cases).
- **Blocked command shown in auto-replies.** The busy auto-reply quotes the blocked `!endConversation` (L138), and agents copy it (L224, L685).
- **A generated reply silently lost.** Jill's reply at L955 has no "parsed command" or "sending message" line after it. The self-prompt loop stopped (L979) and the offer to bob was lost without notice.
- **Goal and validator disagree.** The goal asks for delivery to andy, but the validator credits any single agent that holds all items (src/agent/tasks/tasks.js). Success came with bob holding both (L1381).
- **Minor.** "LLM hallucinated message as another bot. Trying again..." for jill (L1077, L1114). `!lookAtPlayer` returned "Vision is disabled" (L1014).

## What decided the outcome
The run succeeded because the cake inputs came together early. By +01:11 bob held cane, egg and 3 milk, and andy's table search (+01:37) gave him a place to craft the cake by +02:12. The biggest time cost was one missing wheat: 2:08 from cake to bread, about half the run. The chain:
1. Bob gave all his wheat to jill (L318).
2. Her 3-wheat return was superseded twice and interrupted once (L437, L583, L700/L744).
3. Bob re-farmed and stopped at 5 (L615).
4. After the cake he held 2 (L783).
5. Andy's 1-wheat gives were collected by jill twice (L930, L1204).
6. Bob's own 1-wheat collect was discarded and then not run (L1103, L1107).
7. Jill's spare wheat and bob's request never met because of turn-aways (L1039, L1177, L1241).

The third give from andy landed at +04:11 (L1312), and bob, still holding the cake, crafted bread at +04:20. If the cake had reached andy at L1144, bob would have lost the scoring position, and success would have depended on jill's bread reaching andy (it did, at L1369, +04:18).

## Numbers
| metric | value | how counted (grep on agents.log) |
|---|---|---|
| messages sent | 97 (andy 36, jill 24, bob 37) + 32 auto | `[main] X sending message to` lines; `(auto)` counted separately |
| busy turn-aways | 20 (host andy 7, jill 8, bob 5) | `turned away a message` |
| discarded replies | 13 (5 discarding + 8 superseded) + 3 to public chat | `discarding old response`, `superseded by a newer message`, `undelivered message` |
| multi-command replies | 12 | parsed `full response` lines with 2+ commands outside quotes |
| gives | 15 executed: 6 received, 6 `Failed to give`, 2 interrupted (`undefined`), 1 to self | `Agent executed: !givePlayer`, `X received <item>.` |
| crafts | 8 executed: 5 succeeded (sugar x2, cake, bread x2), 3 failed (bob's bread) | `Agent executed: !craftRecipe`, `Successfully crafted`, `You do not have the resources` |
| searches | 4 searchForBlock, 2 searchForEntity, 3 nearbyBlocks | `Agent executed: !search...` |
| waiting | 1 `!stay(10)` | `Agent executed: !stay` |
| parse failures | 4 `given 0 args`, 2 `hallucinated command` | grep -c |
| empty model replies | 21 (andy 7, jill 6, bob 8) | `full response to X: """"` |
| model calls / tokens / cost | 167 / in 492,857, out 9,042, cached 122,175 / $0.0811 | digest header |

## Model-specific observations (grok-fast, one run)
- Very terse, slangy output: about 54 output tokens per call ("Jill busy af.", L569; "Dammit Jill took it.", L1231). Latency was low (1.3-1.7 s), so the agents produced many turns, and many of those were status pings.
- The agents often put two commands in one reply (12 cases). They also wrote commands inside message text, which caused parse failures (L326, L576, L1206) and led andy to run a command meant for a teammate (L1154).
- Claims about inventory and give results were made without checking and sometimes written into memory as facts (L508, L607, L748, L985). Jill stated "got 3 wheat left" in the same reply whose `!inventory` showed 6 (L554, L560).
- The agents imitated harness auto-reply text, including the blocked `!endConversation` (L224, L685).
- The agents rarely self-served a small gap. Bob waited about a minute for 1 wheat (L795-L1074) instead of walking to the farm. When he finally tried, his collect was discarded and then not run.
