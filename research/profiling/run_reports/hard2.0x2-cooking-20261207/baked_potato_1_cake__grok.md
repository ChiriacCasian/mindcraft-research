# baked_potato_1_cake · grok · 6 agents · successful

**Run** `hard2.0x2-cooking-20261207/20261207-185546_multiagent_cooking_6_agents_baked_potato_1_cake_grok-fast+…` · harness 09def9f50aa1 · model grok-4-1-fast-non-reasoning · **254 s** of 500 s (task ended at +04:11) · cost **$0.1578** · tokens in 962,731 / out 19,255 / cached 246,643 (25.6 % of input) · **304 model calls** · average latency per agent 1.16-1.72 s (304 calls ≈ 425 s of model time, 1.40 s per call on average; that is 57-89 s per agent, or 22-35 % of wall time)

## Summary

The team succeeded at +04:11: andy crafted the cake after the baked potato and the last sugar cane reached him (L2806, L2809). Nothing was scarce. Every agent had coal and milk, bob had the egg, and the farm, furnace and crafting table were close together. The run was slow because no one owned any part of the job. Five agents harvested 28 potatoes when 1 was needed, three agents tried to smelt, and three said they would craft. Agents ran `!clearFurnace` while someone else's potato was smelting, three times (L928, L1026, L1601). A baked potato could have been ready at about +01:26; it came at +03:12 (L2075). After that, failed hand-overs cost the most. 18 of 32 gives failed, nearly all because the dropped item was picked up again by a nearby agent or by the giver. The baked potato needed four tries and 45 s to reach andy (L2259, L2357, L2474, L2663). The egg reached andy only by accident (L2195).

## Task and starting position

- **baked_potato** ← 1 potato (harvest the `potatoes` crop) smelted with coal. There is one furnace at 15,-59,-28, and the world loads it with 64 coal (L199).
- **cake** ← 3 wheat + 2 sugar (← 2 sugar_cane) + 1 egg + 3 milk_bucket, crafted at the table at 15,-59,-30 (L199). A smoker with 64 coal stands at 15,-59,-26 (L199), but `!smeltItem` only looks for a `furnace` block (src/agent/library/skills.js), so the agents could not use it.
- Recipient: the goal prompt in each agent's history says "all the food items should be given to one single bot whose name starts with andy or Andy". So andy was the recipient from the start, and andy's first message said "all final items to me" (L223). The prompt did not say who should craft.
- Starting inventories (L111-L132): andy coal 2 + milk 1; jill coal 2 + milk 1; **bob coal 2 + milk 1 + egg 1**; alex coal 1 + milk 1; kate coal 1 + milk 1; sam coal 1 + milk 1.
- Still to do: harvest 1 potato, 3 wheat and 2 sugar cane; move the egg and 2 more milk to the crafter; smelt the potato; craft the sugar and then the cake. No item was missing from the world.

## Timeline

| +mm:ss | agent | event |
|---|---|---|
| 00:11-00:12 | alex, jill, sam, kate, bob | All five open a conversation with andy. andy turns away sam (L217) and bob (L231). His own opening message "all final items to me" is discarded (L223) |
| 00:24-00:27 | jill | First potato harvest yields nothing (L338). The second yields 7 (L368) |
| 00:34 | bob→jill | Egg give fails: "you picked 1 back up" (L435). jill thanks him for it anyway (L451) |
| 00:36 | kate, alex | The only explicit split of work: kate takes the potato, and alex gets wheat, cane and the egg (L446) |
| 00:37 | bob→jill | Milk delivered (L461) |
| 00:44-00:56 | andy, kate, bob | Also harvest potatoes (L528, L545, L701). sam's first try yields nothing (L598) |
| 00:57 | andy | Reaches the furnace (L706) |
| 01:01 | alex | Has 3 wheat (L790) |
| 01:07 | jill→andy | Milk delivered (L839) |
| 01:12 | andy | `!clearFurnace` takes out the 64 pre-loaded coal (L889) |
| 01:16 | andy / kate | andy's smelt starts (L911, L916). In the same second kate's `!clearFurnace` takes his potato (L928). She starts her own smelt at 01:19 (L963, L972) |
| 01:26 | bob | `!clearFurnace` takes kate's potato and coal (L1026) |
| 01:27 / 01:30 | andy, kate | Both smelts end with "Failed to smelt potato." (L1036, L1066) |
| 01:29-01:37 | bob↔jill | One potato passed back and forth. andy picks up both drops (L1082, L1143) |
| 01:41 | kate | "You have no fuel to smelt potato…" (L1170) |
| 01:51 | alex→andy | 2 sugar cane delivered (L1255, L1277) |
| 02:04 | kate | No fuel again (L1431). The coal alex gave her was picked up by andy (L1287) |
| 02:12-02:24 | andy / kate | andy's second smelt (L1514). kate clears the furnace again and takes his potato and coal (L1601), so andy's smelt fails (L1659) |
| 02:21 | alex→andy | 3 wheat dropped. jill picks them up (L1628) |
| 02:26 | sam→andy | Milk delivered. andy now has 3 milk (L1688, L1703) |
| 02:50 | jill→andy | 3 wheat delivered (L1932) |
| 02:56 | andy→jill | andy gives his 2 sugar cane to jill (L1980) after she offered to craft (L1861) |
| 03:12 | jill | "Successfully smelted potato, got 1 baked_potato." (L2075) |
| 03:24 | bob→sam | Egg give fails. andy picks the egg up (L2195, L2217) |
| 03:31 | jill→andy | Baked potato dropped. bob picks it up (L2259) |
| 03:41 | bob→andy | Baked potato dropped. kate picks it up (L2357) |
| 03:49 | kate→andy | Baked potato dropped. kate picks it back up (L2474) |
| 03:55 | andy | Starts another smelt he did not need (L2583) |
| 03:57 | kate→andy | Baked potato delivered on the 4th try (L2663) |
| 04:00 | jill→andy | The 2 sugar cane come back (L2699) |
| 04:08-04:11 | andy | Crafts 2 sugar (L2777), then the cake. Task successful (L2806, L2809) |

## Behaviour

**Leadership and plan.** andy was the recipient because the prompt said so, and the others treated him that way ("for you Andy", L207). But he did not run the job. His first message was discarded (L223). He then asked bob, kate and sam about their inventories (L238, L312, L369), was turned away twice (L316, L373), and went to harvest a potato himself (L464, L505). No one handed out roles. The only real split came early: kate told alex "I'll grab potato then. You get 3 wheat, 2 sugarcane, egg?" (L446), and alex did get the wheat and the cane (L790, L1193). Everyone else chose their own task, and several agents chose the same one. kate (L756, "I'll bake potato"), jill (L1680, "I bake one") and andy (L762, L2583) all took the baking. alex said "I craft sugar." (L1852) and jill said "I'll craft sugar and cake." (L1861), even though andy was the recipient.

**Communication.** The agents ran 93 `!startConversation` commands, and 60 of them hit a busy agent. The most common reply was a status question to whoever might be free: "What you got?", "Status?", "Furnace where?" (sam asks the same thing at L213, L284, L339, L423, L487). The agents noticed the congestion: "Everyone busy? Fine, I'll start on potato for baked potato." (L552), "Ugh all busy." (L1488). Messages that were turned away, superseded or undelivered also cut actions out. bob's reply that would have given andy a potato, the egg and coal was superseded and never ran (L1523-L1524). jill's "Got baked potato! Andy here's it…" went only to public chat (L2224-L2228), and her next try was turned away (L2236). andy never learned that a baked potato existed, so he started another smelt at +03:55 (L2583).

**How items moved.** 11 of 32 gives arrived: 10 with a "received" line, plus alex's 2 cane, whose give returned "undefined" but reached andy (L1238, L1277). Most of the failures happened at the furnace and crafting table, where 5-6 agents stood within about 4 blocks of each other (L1660-L1664). Agents explained the failures to themselves as theft or glitches: "Dang Andy grabbed it." (L1144), "Dang andy grabbed my coal." (L1296), "Damn pickup glitch." (L2178), "Kate stole baked potato!" (L2421). andy collected items by being in the way. He picked up two potatoes (L1095, L1153), alex's coal (L1314), the egg (L2217) and a sugar cane (L2479), none of them sent to him.

**Furnace.** Agents cleared the furnace by habit, often as the first command of a longer reply ("!clearFurnace !smeltItem…", L868, L917, L1006, L1377, L1997, L2110). kate's reasoning shows why. She believed the furnace had to be cleared before she could add coal: "I got 1 coal but furnace needs it first? Clear it?" (L1506), and her memory says "need put coal first" (L1689). In fact `!smeltItem` adds fuel itself. No agent worked out why the smelts failed. andy said only "potato failed in furnace" (L1098), and kate said "Furnace issue, retrying." (L1160).

**Who crafted.** andy did all the crafting at the end: sugar at +04:08 and the cake at +04:11 (L2777, L2806). Before crafting he stated the full recipe: "Cake needs 3wheat 2sugar 1egg 3milk_bucket. I got all." (L2797). `!craftRecipe("sugar", 2)` used exactly 2 cane for 2 sugar (L2791).

## Failure modes

| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | Shared-furnace clobbering (new: running `!clearFurnace` on the one furnace while another agent's smelt is in progress) | costly | agent | kate, bob (andy's habit too) | ≈106 s on the critical path (baked potato possible at ≈+01:26, came at +03:12); 3 smelts destroyed | L928, L1026, L1601, L1036, L1066, L1659 |
| 2 | Failed hand-over (item collecting picks up the drop) | costly | harness | all | 18 of 32 gives failed; the baked potato took 45 s (+03:12→+03:57) and 4 tries | L2259, L2357, L2474, L2663, L1628, L1287 |
| 3 | No single owner / pool never converges | costly | agent | all | 28 potatoes harvested by 5 agents for 1 needed; 8 smelts by 3 agents; 3 agents claiming the crafting | L368, L545, L701, L1342, L1680, L1852, L1861 |
| 4 | Turned-away messages re-sent | costly | both | all | 60 turn-aways, 17 discarded and 12 undelivered replies; gives and status updates lost | L1523, L2228, L2236, L2583 |
| 5 | Multi-command reply | costly | both | all (32 replies) | `!clearFurnace` ran first in chained replies (two of the clobbers); gives listed later in a reply never ran | L868, L917, L1006, L690 |
| 6 | Items passed back and forth | minor | agent | andy, jill, bob | ≈14 s at the end (the cane round trip); 2 lost potato gives | L1980, L2699, L1050, L1082, L1143 |
| 7 | Fuel taken out (new: an agent empties the furnace's own fuel) | minor | agent | andy, kate | 2 smelts failed for lack of fuel, and a coal give was lost | L889, L1170, L1431, L1287 |
| 8 | Malformed or misdirected commands (new) | minor | agent | kate, alex, jill, bob | about 6 wasted turns | L266, L922, L1900, L2245, L2294, L2321 |
| 9 | Untested belief (the phantom egg) | near-miss | agent | bob, jill, alex | the egg reached the crafter only by accident at +03:26 | L435, L451, L556, L1186, L2131, L2195 |

**1. Shared-furnace clobbering.** Three times an agent ran `!clearFurnace` while another agent's potato was in the furnace, and took it out. The first time, andy added coal at +01:16 (L916), and in the same second kate's chained reply "Got 1 coal, 1 potato. Baking! !clearFurnace !smeltItem("potato", 1)" (L917) ran the clear: "Cleared furnace, received 1 potato." (L928). At +01:26 bob's reply "!clearFurnace !givePlayer("jill", "potato", 1) …" (L1006) took kate's potato: "Cleared furnace, received 1 potato, 1 coal." (L1026). At +02:19 kate did it again to andy's second smelt (L1601). Each victim waited and then saw "Failed to smelt potato." (L1036, L1066, L1659). The furnace showed the item when it opened (`"items":{"potato":1}`, L923), but no agent thought it might be someone else's. They thought the furnace was broken: "potato still raw, smelt failed again." (L1752).

**2. Failed hand-over.** Of the 18 failed gives, 11 were picked up by a bystander ("it was never received: bob picked up 1.", L2259), 6 were picked back up by the giver ("you picked 1 back up.", L435, L2474), and 1 failed because the agents were "too close" (L2321). The baked potato failed three times in a row: jill→andy, taken by bob (L2259); bob→andy, taken by kate (L2357); kate→andy, picked back up by kate (L2474). It arrived on the fourth try (L2663). Each holder had to learn that it now held the item before re-sending ("Kate stole baked potato! Give to andy pls.", L2421). Wheat (L1628), coal (L1287) and milk (L1794) were lost the same way.

**3. No single owner.** Nobody owned the baked potato. jill, kate, andy, bob and sam all harvested potatoes (L368, L545, L528, L701, L1342), 28 in total. Three agents ran 8 smelts: 1 succeeded, 4 failed, 2 had no fuel and 1 was cut off (L1030-L2713). Nobody owned the cake either. jill asked andy for his ingredients ("Give me 2 sugarcane 2 milk egg? I'll craft sugar and cake.", L1861) while andy, the recipient, already held 3 milk (L1703) and 3 wheat (L1946). Having several smelters is also what made the clobbering in mode 1 possible.

**4. Turned-away messages re-sent.** Every agent kept trying the same busy partners. sam was turned away 14 times, and bob and kate 11 times each. The losses went beyond time. bob's give of a potato, the egg and coal to andy was dropped: "superseded by a newer message from andy (reply not sent, !givePlayer not run)" (L1524). jill's news "Got baked potato! Andy here's it + my sugar_cane milk." went only to public chat (L2225, L2228). andy, who did not know, started another smelt: "Furnace empty. I got potato coal. Closest to furnace. !smeltItem("potato", 1)" (L2583).

**5. Multi-command reply.** 32 of 246 replies held two or more commands, and only the first ran. This harness does not say which commands were skipped. Because the agents put `!clearFurnace` first, the clears ran and the smelts or gives after them did not (L868 → L889; L917 → L928; L1006 → L1026). jill's "!givePlayer("andy", "milk_bucket", 1) !givePlayer("andy", "egg", 1) … !endConversation("andy") !startConversation(…)" (L690) delivered only the milk (L839). She remembered it as "gave 1milk+egg to Andy" (L1186).

**6. Items passed back and forth.** andy, the recipient, gave away his 2 sugar cane: "Here's 2 sugarcane 2 milk for u. Craft sugar cake there?" (L1951, delivered L1980 at +02:56). jill sent the cane back at +04:00 (L2699). Had andy kept the cane, he would have had every cake ingredient once the egg arrived at +03:26 (L2217), and could have finished when the baked potato arrived at +03:57. Instead he crafted the sugar at +04:08 and the cake at +04:11. Earlier, bob asked jill "Gimme 1 potato back?" (L1050) while he held 5 (L1049). Both potato gives in that exchange were picked up by andy (L1082, L1143).

**7. Fuel taken out.** andy's first `!clearFurnace` took out the 64 coal the world had put in the furnace: "Cleared furnace, received 64 coal." (L889). `!smeltItem` uses the furnace's own fuel if there is any, so after that every smelter had to bring coal. kate put her only coal in at L972, and bob's clear took it back out (L1026). So twice she got "You have no fuel to smelt potato, you need coal, charcoal, or wood." (L1170, L1431). andy then held 65-67 coal. alex's coal give to kate was picked up by andy (L1287), and kate asked around for coal several times ("Andy furnace empty now, need more coal.", L1227).

**8. Malformed or misdirected commands.** These were small, and each wasted a turn. kate's `!endConversation` was reported as "Agent hallucinated command" (L266). alex searched for "sugarcane": "Invalid block type: sugarcane." (L922). jill wrote a condition as a command, "!givePlayer("andy", "baked_potato", 1) if done" (L1861), and got "You do not have any baked_potato to discard." (L1900). alex put gives inside a `!startConversation` string and got "given 0 args" (L2245). bob gave to himself: "!givePlayer("bob", "milk_bucket", 1) wait no, u give me." (L2287), which returned "You cannot give items to yourself." (L2294).

**9. Untested belief: the phantom egg.** bob's egg give at +00:34 failed (L435), but jill answered "Thanks for egg Bob!" (L451) and later said "I got potato+coal+milk+egg" (L556). Her memory still says "gave 1milk+egg to Andy" at L1186 and L1364. She never had the egg. bob's memory first recorded the failure correctly (L799). Later it said "0egg" (L1874) while his inventory still held the egg (L1841), and he told sam "Sam I got egg but gave to andy already." (L2131). alex overstated his own inventory too: "Got 2 sugarcane and 5 wheat total now." (L1037) when he had 1 cane and 3 wheat (L1005). The egg reached andy only because his item collecting picked up a give meant for sam ("andy picked up 1.", L2195). That is why this mode is a near-miss: if andy had stood elsewhere, the egg would have stayed with bob, who thought he had already handed it over.

## Harness issues seen in this run

- **Item collecting intercepts gives.** 17 of the 18 failed gives were picked up by item collecting, 11 by a bystander and 6 by the giver itself, and 1 more failed as "too close" (L2321). In the crowd around the furnace this decided how long the hand-overs took.
- **Skipped commands are not reported.** In this harness version, only the first command of a reply runs and the agent is not told about the rest. 32 replies were affected (see mode 5).
- **One furnace for six agents, and no ownership.** `!smeltItem` only looks for a `furnace` block, so the smoker (L199) sat unused. `!clearFurnace` empties whatever is inside, and its output ("Cleared furnace, received 1 potato.", L928) does not say the item belonged to another agent.
- **Busy turn-aways and discarded replies.** 60 turn-aways, 17 "discarding old response" and 12 undelivered replies (8 superseded, 3 not in a conversation, 1 conversation already ended). Some of these dropped gives (L1524).
- **Interrupted gives.** An incoming message stopped a give with `PathStopped`. The result was "got: undefined" (sam, L1399-L1421) or a stack trace (L2494, L2609). alex's give returned "undefined" (L1238) even though the cane arrived (L1277).
- **No long silences.** No agent stopped replying for a long time. The longest gap between one agent's replies was 37.5 s (sam, L1958→L2247).

## What decided the outcome

The run succeeded because there was plenty of everything. 28 potatoes and spare coal and milk meant every lost item could be replaced. andy, the recipient, stood at the furnace and table, so he also picked up the items that went astray: the egg (L2217) and a sugar cane (L2479). Once kate's give of the baked potato landed (L2663) and jill returned the cane (L2699), andy crafted in two steps (L2777, L2806).

The critical path was the baked potato. Time went:
1. Opening (+00:11→+00:57, ≈46 s). All five agents messaged andy, and most then harvested potatoes. andy reached the furnace at +00:57.
2. Furnace contention (+01:16→+03:12, ≈106 s, the largest cost). Three clobbers, two no-fuel failures and a crowd of smelters. Only jill's smelt worked, and nobody cleared the furnace while it ran (L2075).
3. Hand-over (+03:12→+03:57, 45 s). Three failed drops of the baked potato.
4. Finish (+03:57→+04:11, 14 s). andy had given away his cane, so he had to wait for it to come back before crafting the sugar and the cake.

The cake ingredients were never the bottleneck. andy had 3 milk at +02:28, 3 wheat at +02:50 and the egg at +03:26.

## Numbers

| metric | value | how counted (grep on agents.log unless noted) |
|---|---|---|
| messages sent | 175 (andy 28, jill 29, bob 36, alex 31, kate 28, sam 23) | digest header "msgs sent" |
| conversations started | 93 | `Agent executed: !startConversation` |
| busy turn-aways | 60 (refused by bob 14, jill 13, andy 11, alex 10, kate 7, sam 5) | `turned away a message` |
| discarded replies | 17 | `discarding old response` |
| undelivered replies | 12 (8 superseded, 3 not in a conversation, 1 conversation ended) | `undelivered message` |
| multi-command replies | 32 of 246 | full-response lines with ≥2 commands outside quoted text |
| gives (failed) | 32 (18 failed: 11 bystander pickup, 6 self-pickup, 1 too close) | `Agent executed: !givePlayer`, `Failed to give`; 10 had a ` received <item>.` line, alex's cane arrived after "undefined" (L1238), and 3 were errors (L1421 interrupted, L1900 no such item, L2294 give to self) |
| crafts (failed) | 2 (0) | `Successfully crafted`; `You do not have the resources` = 0 |
| smelts | 8: 1 succeeded, 4 "Failed to smelt", 2 no fuel, 1 interrupted | `Agent executed: !smeltItem` and their results |
| furnace clears | 9 by andy, kate, bob (3 took a running smelt, 1 took the 64 pre-loaded coal, 5 found it empty) | `Agent executed: !clearFurnace`, `Cleared furnace, received`, `The furnace is empty.` |
| searches / harvests | 14 `!searchForBlock`, 10 `!collectBlocks` (3 potato harvests yielded nothing) | `Agent executed: !…` |
| inventory checks | 12 `!inventory`, 4 `!craftable` | `Agent executed: !…` |
| `!stay` / waiting commands | 0 | `Agent executed: !stay` |
| empty replies | 39 (`full response … """"` followed by `no response`) | regex on full-response lines |
| model calls / tokens / cost | 304 calls; 962,731 in / 19,255 out / 246,643 cached; $0.1578 | digest header |

## Model-specific observations (grok, this run only)

- Replies were short, fast and full of chat. The average latency was 1.16-1.72 s per agent and output averaged 63 tokens per call. Many replies end with a status broadcast plus a `!startConversation` to someone else ("Bob egg? Jill wheat/sugar?", L1296).
- The agents often put commands in a chain or inside the text: 32 multi-command replies, conditions written as commands (L1861), gives inside a message string (L2245), and a self-correction left in the command ("wait no, u give me.", L2287).
- `!clearFurnace` was used as a ritual before smelting, 9 times by andy, kate and bob. kate gave a wrong reason for it: she believed the furnace had to be emptied before fuel could go in (L1506, L1689).
- Lost items were put down to other agents' intent or a glitch ("Kate stole baked potato!", L2421; "Damn pickup glitch.", L2178), not to standing too close together. No agent changed how it handed items over, for example by moving away first. alex used `!moveAway` only after a "too close" error (L2335).
- The agents repeated other agents' claims and their own plans as facts: the phantom egg (L451, L1186), alex's "5 wheat" (L1037), kate's memory marking the baked potato "done" before it existed (L1987). They rarely checked with `!inventory` before making a claim.
- They readily handed over their own role when asked. andy, the stated recipient, gave his cane to jill as soon as she offered to craft (L1951).
