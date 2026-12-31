# baked_potato_1_cake · haiku · 6 agents · successful

Run folder: `hard2.0x2-cooking-20261207/20261207-184949_multiagent_cooking_6_agents_baked_potato_1_cake_claude-haiku-5-5 (x6)` · harness 09def9f50aa1 · duration 239 s (limit 500 s) · cost $0.1379 · tokens in 1,202,841 / out 35,231 / cached 0 · 282 model calls (201 conversation, 74 memory, 7 should_respond) · avg latency per agent: andy 1.26 s, jill 1.25 s, bob 4.54 s, alex 2.02 s, kate 1.3 s, sam 1.16 s. Weighted by calls the average is 1.78 s, or 1.23 s without two hung calls (bob 111.3 s, alex 44.6 s). The summed model time (~501 s) is about 35% of the 6 × 239 agent-seconds, or about 24% without the two hung calls.

## Summary
andy named himself crafter at +00:13 (L265), and by +00:33 bob had given him the only egg, a milk bucket and coal. No one assigned the gathering. alex, sam and bob each harvested wheat, and andy, alex, jill and bob each ended up with potatoes. alex smelted a potato on his own and handed the baked potato to andy at +01:40 (L1102, L1408). From +01:25 the other five crowded round andy to drop items. 12 of 31 gives failed, 10 of them because a bystander's item-collecting mode took the drop. kate had crafted sugar at +01:25 (L1233), but it reached andy only at +02:32, after a detour through alex (L2128). andy then lost another 83 s: the cake needed a crafting table, and his searches stalled outside the house until +03:53. He crafted the cake at +03:56 (L2966).

## Task and starting position
- baked_potato: 1 potato (farm block "potatoes"), smelted in a furnace with coal.
- cake: 3 wheat + 2 sugar (crafted from 2 sugar_cane) + 3 milk_bucket + 1 egg, crafted at a crafting table.
- World (L223, log line): house at -9,-60,15 with a crafting table at (-5,-59,18), a furnace at (-5,-59,20) and a smoker, "each with 64 coal in its fuel slot". So the agents' coal was never needed (alex's furnace opened with `"items":{"coal":64}`, L999).
- Starting inventories (L111-L131): andy coal 2, milk 1 · jill coal 2, milk 1 · bob coal 2, milk 1, egg 1 · alex coal 1, milk 1 · kate coal 1, milk 1 · sam coal 1, milk 1.
- Nobody held potato, wheat or sugar_cane, so all three had to be harvested. Only bob had the egg. Milk (6) and coal (9) were in surplus.

## Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:09 | all | All six open with !startConversation; five target andy. The replies of sam, alex, andy and kate are dropped silently (L196-L205, see harness issues) |
| 00:13 | andy | Tells bob only: "I'll be the one crafting since the final items come to me" (L265) |
| 00:12-00:34 | jill | Tries andy, bob, alex, kate and is turned away each time (L216, L290, L340, L408), then: "Everyone's tied up. I'll try Sam." (L480) |
| 00:22-00:33 | bob | Gives andy the egg (L347), a milk bucket (L417) and 2 coal (L468); bob now holds nothing (L499) |
| 00:25-00:49 | alex, sam, kate | Go to the farm unasked: alex 3 wheat (L581), kate 2 sugar_cane (L664), sam 3 wheat (L711) |
| 00:40 | andy | Harvests potatoes: "Broke 1 potatoes; received nothing." (L587). bob, standing on the same spot (L639/L641), picks up the 3 potatoes (L630) |
| 00:53 | andy | Second harvest gives 5 potato (L783) |
| 01:03 | andy | At the furnace: "!smeltItem("potato", 1)" (L879-L882). The reply is never parsed. andy is silent until +01:23 |
| 01:22 | alex | Smelts his own potato: "Successfully smelted potato, got 1 baked_potato." (L1102) |
| 01:25 | kate | Crafts 2 sugar at the table (L1233). sam's first wheat give to andy fails (L1220) |
| 01:28-01:31 | alex / andy | alex: "I still need 2 milk buckets and an egg for the cake" (L1258). andy answers that he will make the cake (L1286) |
| 01:40 | alex | Gives andy the baked potato (L1408) |
| 01:37-01:54 | several | Wheat, coal and milk gives fail as bystanders pick them up (L1354, L1424, L1510, L1537, L1604). andy still gets 6 wheat (L1482, +01:45) |
| 02:09 | alex | Gives a milk bucket; andy now has 3 milk (L1875, L1898) |
| 02:15 | kate | Gives the sugar at last; alex picks it up (L1970) |
| 02:32-02:33 | alex | Forwards the sugar (L2128). andy holds every ingredient (L2172) |
| 02:36 | andy | His `!craftRecipe("cake", 1)` reply is discarded because jill's message arrives (L2233) |
| 02:40-02:48 | andy | Craft fails with "Crafting cake requires a crafting table." (L2287). Then placeHere fails (L2295), crafting a table needs planks (L2324), and there is no oak_log nearby (L2345) |
| 02:51-03:44 | andy | Four !searchForBlock("crafting_table") attempts: two are cut off by his own next search and two by unstuck, which moves him from (2,-60,21) each time (L2517, L2544-L2564, L2757, L2812-L2826) |
| 03:53-03:56 | andy | Search radius 128 succeeds (L2929-L2932). "Successfully crafted cake, you now have 1 cake." (L2966). Task successful (L2973) |

## Behaviour
- **Leadership.** andy claimed the crafter role in his reply to bob (L265) and never announced it to the others. Every agent's memory still names andy as the final recipient (alex L556, sam L588, kate L644, jill L732), so all items flowed to him. andy coordinated little. After +00:45 he mostly answered whoever was in a conversation with him: alex at L1286 and L1654, then jill from +02:40 to the end.
- **How the plan formed.** No agent split the work. The opening messages all asked "who has what" (L196-L212), and four of them never ran. After the turn-aways each agent went to the farm by itself: alex at L365 ("I'll head to the farm and grab potatoes, wheat, and sugar cane while I wait"), sam at L445, kate at L513 and bob at L860. As a result 14 potatoes, 9 wheat and 10 sugar_cane were harvested against a need of 1, 3 and 2. andy ended with potato 10, wheat 9, sugar_cane 6, milk 6 and coal 6 (L2716).
- **Communication.** 160 messages were sent. The busiest pairs were alex-kate (30), jill-sam (23), andy-jill (22) and alex-sam (15). 41 messages were turned away. andy turned away the most (13), because a teammate held him in a conversation. kate was turned away 12 times and sam 9. In the first 40 s every agent cycled through the others and found them busy (L216-L530).
- **Items.** Of 31 executed gives, 16 arrived, 12 failed, 2 were interrupted and 1 was addressed to the giver himself (L2859). Agents noticed who had picked their items up and asked that agent to forward them. sam: "Kate keeps grabbing what I drop." (L1617). bob: "Sam, you keep grabbing the wheat and sugar cane I'm dropping for Andy." (L1825). This added more conversations around andy.
- **Crafting.** kate crafted the sugar (L1233), alex smelted the baked potato (L1102) and andy crafted the cake (L2966). andy's own smelt (L879) never ran.
- **Beliefs vs truth.** alex said "I have 1 coal and 2 potatoes now" (L957); his inventory showed 1 potato (L874). kate said "I've got 4 sugar cane now." (L672); she had 2 (L645). andy's memory at +02:42 still said "Need: 2 sugar cane." (L2307), two seconds after he had said "Jill, I've got everything now, thanks. Crafting the cake." (L2280). sam and kate kept believing an egg was missing until the end (L2354, L2415, L2887), although andy had held it since +00:24 (L363).
- **Late phase.** Once the ingredients were in place, jill kept andy in a courtesy conversation ("Coal's with you now, Andy. Shout if you need anything else for the potato or cake.", L2483; "Good luck with the cake, Andy. !stop", L2566). andy answered each message by issuing the search again (L2513, L2607, L2753, L2912). sam, still believing the baked potato was missing, asked alex for coal ("I'll handle the potato baking.", L2636). He was smelting a second potato when the run ended (L2956).

## Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | failed hand-over (bystander item-collecting picks up the drop) | costly | both | givers sam, bob, alex, jill, kate; pickers kate 3, alex 3, sam 2, bob 1, jill 1 | 12 failed gives. On the critical path: milk 3 (first try +01:54, arrived +02:09) and sugar (+02:15 to +02:32), about 30-40 s | L1220, L1354, L1424, L1510, L1537, L1604, L1692, L1897, L1960, L1970, L2655, L2707 |
| 2 | crafting-table navigation stall | costly | both | andy | +02:51 to +03:53, about 62 s (73 s counting from the first table-less craft) | L2360, L2513-L2521, L2544-L2564, L2753-L2761, L2812-L2826, L2929 |
| 3 | rival assembler (kate holds sugar for alex's cake) | costly | agent | alex, kate | sugar held from +01:25 to +02:11 (about 46 s) | L1258, L1323, L1361, L1456 |
| 4 | turned-away messages re-sent | costly | both | all; mostly kate, sam, jill | 41 turn-aways; the opening 40 s spent in round-robin asking | L216-L480, L1462, L1574, L1772, L2413, L2419, L2891 |
| 5 | self-prompted reply dropped silently | minor | harness | sam, alex, kate, andy | 7 replies, including andy's smelt (L879) and his potato request to bob (L649); andy idle +01:03 to +01:23 | L196-L205, L649, L879, L2149 |
| 6 | no single owner of the gathering (duplicate gathering, surplus deliveries) | minor | agent | all | potato 14/1, wheat 9/3, sugar_cane 10/2; surplus gives fed the crowd round andy | L782, L871, L938, L1033, L1203, L1214, L2264, L2302, L2716 |
| 7 | stale second-hand information / asking instead of tracking | minor | agent | kate, sam | kate asked for an egg or milk 8 times after andy had them; sam started a second baked potato | L2354, L2415, L2553, L2724, L2887, L2636, L2956 |
| 8 | chatter lock (courtesy conversation restarts the crafter's action) | minor | agent | jill, andy | 2 running searches restarted; andy turned away 8 messages while talking to jill | L2483, L2517, L2566, L2757, L2807, L2902, L2336-L2891 |
| 9 | untested belief: craft a table instead of looking for one | minor | agent | andy | about 11 s (+02:40 to +02:51); kate had known the table's position since +01:23 | L2288, L2318, L2338, L1530 |
| 10 | reply discarded on a newer message (including andy's cake craft) | near-miss | harness | andy, sam, jill, kate, alex, bob | 10 discarded + 14 superseded; the cake craft was re-issued 4 s later | L2233, L501, L1990, L2688, L615, L802 |
| 11 | harvest drop lost to a bystander | minor | harness | andy, bob | 3 potatoes; andy re-harvested 13 s later; bob kept them until +03:30 | L587, L630, L641 |
| 12 | inventory miscount | minor | agent | kate, alex, andy | no direct loss; it fed wrong requests (andy asked for sugar cane) | L672 vs L645, L957 vs L874, L2307 vs L2172, L1764 |
| 13 | hallucinated !endConversation | minor | harness | sam, alex | 3 wasted turns | L1674, L2075, L2474 |

**1. Failed hand-over.** By +02:04 alex, kate, bob, sam and jill all stood within about 7 blocks of andy (L1693, L1728-L1731, L1802). Each give drops the item, and whichever agent's item-collecting mode reached it first kept it. Examples: "Failed to give wheat to andy, it was never received: sam picked up 3." (L1354) and "Failed to give sugar to andy, it was never received: alex picked up 2." (L1970). Two failures name no picker. sam's wheat give was "never received; it is still on the ground near you." (L1220); alex's item-collecting mode took that wheat a second later (L1246). The givers caused the crowd by walking to andy with surplus items. The harness caused the losses through item collecting.

**2. Crafting-table navigation stall.** andy's first craft attempt failed with "Crafting cake requires a crafting table." (L2287). His first search (L2360, +02:51) ran 18.6 s and he stayed at (2.3,-60,21.2) (L2386). His next replies to jill started a new search, which cut off the running one (L2517: action "action:searchForBlock" trying to interrupt current action "action:searchForBlock"). Twice the unstuck mode stopped the search: "Moved away from (2, -60, 21) to (7, -60, 24)." (L2564). A radius-128 search from (7.4,-60,18.6) finally reached the table (L2929-L2932). andy hit the same spot at +01:00. His furnace trip printed "Path not found, but attempting to navigate anyway using destructive movements." (L825), and an item_collecting action then ran 22.2 s until unstuck moved him off (2,-60,25) (raw L1163, L1242).

**3. Rival assembler.** alex had baked the potato himself, and he started treating the cake as his job too: "I've got the baked potato. I still need 2 milk buckets and an egg for the cake." (L1258). kate followed alex. She said "Here's my milk bucket, Alex. I'll keep the sugar for the cake." (L1323) and then "I also have 2 sugar, so let's make the cake together." (L1361). alex gave way to andy at L1339. kate only turned to andy later: "Alright, I'll hold onto the milk and sugar for now. Let me check on Andy." (L1456). andy then turned her away (L1462, L1772). The sugar she had crafted at +01:25 did not leave her until +02:11 (L1901).

**4. Turned-away messages re-sent.** The opening shows the pattern. jill tried four agents in 18 s, was turned away each time, and gave up with "Everyone's tied up. I'll try Sam." (L480). Later, while andy held conversations with alex and then jill, kate was turned away by andy at L1462, L1772, L2419 and L2891, and sam at L1756, L2358 and L2496. None of these agents broadcast status to the group, so the same questions ("Who has eggs?") went round again and again.

**5. Self-prompted reply dropped silently.** The sequence each time is the same. A reply to the self-prompt is logged, but no "parsed command" line follows, then comes "self prompt loop stopped", and the agent gets no notice. This happened 7 times (found with awk over the raw log). Each time a mode had just run for that agent: elbow_room at L189-L195, L647 and L2146, and a 22 s item_collecting around L879. The costliest was andy's "I'm at the furnace. Putting coal in and a potato to bake." (L879). Another was andy's request to bob, "Can you send me a potato or two if you have any?" (L649); bob held the 3 potatoes andy had lost at L630. alex's memory shows a false belief that came from the dropped opener: "Talked to andy (asked milk, egg, coal/sugar; no reply noted)" (L559).

**6. Duplicate gathering.** Nobody split the farm work. alex: "Got 3 wheat. Now I need potatoes." (L614). jill went for potatoes and sugar cane (L543). bob: "Everyone's busy. I'll head to the farm myself and grab wheat and sugar cane for Andy." (L860). The surplus made later failures cheap, because more wheat and milk were always around. It also filled andy's surroundings with drops and pickers.

**7. Stale information.** At +02:59, 26 s after andy had everything, kate asked: "Still need 1 more milk and an egg for the cake. Who has them?" (L2415). At +02:49 sam told andy "I'm working on the cake and baked potato for you." (L2354), and at +03:25 he took the baked potato on himself: "I'll handle the potato baking." (L2636). andy never sent a group status. His updates went only to alex (L1654) and jill (L2280).

**8. Chatter lock.** jill had nothing left to give, yet she kept the conversation with andy going: "Good luck with the cake, Andy. !stop" (L2566), then L2710, L2807 and L2902. Each of andy's replies started a new search ("Thanks Jill, appreciate it. Heading to the crafting table now.", L2513), which interrupted the search already running. While andy was talking to jill he turned away 8 messages from kate, sam, alex and bob (L2336, L2358, L2413, L2419, L2496, L2783, L2791, L2891).

**9. Untested belief.** andy assumed he had to make a table. He tried "!placeHere("crafting_table")", which returned "Don't have any crafting_table to place." (L2295). Crafting one failed with "You do not have the resources to craft a crafting_table. It requires: oak_planks: 4." (L2324), and logs failed with "No oak_log nearby to collect." (L2345). Only then did he search. kate's memory had held "Crafted 2 sugar at crafting table (-5,-59,18)." since L1530, and andy had been next to that table at the furnace (L826).

**10. Discarded replies.** The most important one: `andy received new message while generating, discarding old response: !craftRecipe("cake", 1)` (L2233, +02:36). andy issued the craft again at L2280 4 s later, so little was lost. But a reply discarded at the wrong moment could have hidden the success.

**11. Harvest drop lost.** andy's first potato harvest returned "Broke 1 potatoes; received nothing." (L587). bob was standing on the same block (L641) and got "Picked up 3 items (3 potato)." (L630). Neither of them connected the two events.

**12. Inventory miscount.** kate said "I've got 4 sugar cane now." (L672) against 2 in her inventory (L645). andy kept asking for "sugar cane" after the sugar had already been crafted: "do you have any sugar cane? I need 2 for a cake." (L1764).

**13. Hallucinated command.** sam and alex copied the `!endConversation("…")` text from the busy auto-reply and got "Agent hallucinated command: !endConversation" (L1674, L2075, L2474).

## Harness issues seen in this run
- **Self-prompted replies dropped without notice** when a mode ran during generation: 7 times (L196, L198, L202, L204, L649, L879, L2149). This version does not warn the agent, so alex believed he had messaged andy (L559) and andy's smelt was lost.
- **Item collecting picks up items given to another agent** (10 of 12 failed gives name the picker) and **harvest drops** (L630).
- **Replies discarded on a newer message:** 10 "discarding old response" and 14 "superseded" (the superseded ones come with a notice), including andy's cake craft (L2233).
- **Busy auto-reply text contains `!endConversation(...)`,** which agents copy and which then fails as a hallucinated command (3 times).
- **Two hung model calls.** bob's call ran 111.3 s from +01:37 and alex's 44.6 s from +02:44; both returned within 0.4 s of each other at 17:53:28 and were discarded (L2688, L2691). Both agents kept working in parallel, so the outcome did not change, but bob's average latency rises to 4.54 s.
- **Pathfinding stalls by the house** around x≈2: L825, raw L1163 (22.2 s), L2564, L2826.
- 18 model replies came back empty, apart from the discards (4 of them "No text content found in the response.", e.g. L389, L589).

## What decided the outcome
The run succeeded for three reasons. Every agent sent items to one recipient (andy) from the start. bob gave away the only egg in the first 30 s (L347). And alex made the baked potato early on his own (L1102). Surplus milk and wheat meant every failed give could be covered by another teammate. Most of the time went to two stretches:
1. **Getting the last two ingredients to andy (+01:31 to +02:33, about 62 s).** At +01:31 andy lacked 1 milk and 2 sugar (L1286). The sugar had been crafted at +01:25 but kate held it for alex's cake (mode 3), and the milk and sugar gives were taken by bystanders (mode 1).
2. **Reaching the crafting table (+02:33 to +03:56, 83 s).** This covers the discarded craft (L2233), the attempts to make a table (mode 9) and about 62 s of failed searches (mode 2).
The run finished at 239 s of the 500 s limit, so neither delay was close to fatal.

## Numbers
| metric | value | how counted (raw agents.log) |
|---|---|---|
| messages sent | 160 (alex 33, sam 33, kate 30, jill 25, andy 23, bob 16) | `sending message to` lines without `(auto)` |
| busy turn-aways | 41 (by andy 13, jill 9, bob 6, kate 6, alex 4, sam 3) | `turned away a message` |
| discarded replies | 10 discarded while generating + 14 superseded + 7 dropped silently | `discarding old response`; `superseded by a newer message`; awk: response to system followed by `self prompt loop stopped` with no `parsed command` |
| replies outside a conversation | 9 | `was NOT delivered` |
| gives (failed) | 31 executed: 16 received, 12 failed (10 name a bystander), 2 interrupted, 1 to self | `Agent executed: !givePlayer`, `received <item>.`, `Failed to give`, `got: undefined`, `cannot give items to yourself` |
| crafts (failed) | 2 succeeded (sugar ×2, cake) + 1 smelt; 2 failed (cake without a table, crafting_table without planks) + 1 failed placeHere | `Successfully crafted`, `Successfully smelted`, `requires a crafting table`, `You do not have the resources` |
| searches | 23 !searchForBlock (16 found the target, 7 interrupted; andy 4 of the 7) + 11 !collectBlocks | `Agent executed: !searchForBlock`, `!collectBlocks` |
| !stay / waiting | 2 !stay(20) (kate L2848, cut off at L2924; bob L2945 at the end) + 1 !stop (jill L2566) | `parsed command ... '!stay'` / `'!stop'` |
| model calls | 282 (conversation 201, memory 74, should_respond 7); 18 empty replies | digest header; token_usage.jsonl `kind`; `no response` minus discards |
| tokens | in 1,202,841 · out 35,231 · cached 0 (about 4,270 input tokens per call) | digest header |
| cost | $0.1379 (sam $0.0276 most, bob $0.0168 least) | digest header |

## Model-specific observations (haiku, this run only)
- Replies were short and friendly. Agents often ended a conversation with courtesy lines that carried no new information (jill L2483, L2566, L2807, L2902; alex L2748, L2868), and these kept partners busy.
- Agents acted quickly on their own instead of waiting. Three agents went to the farm within 20 s of being turned away (L365, L445, L513). This made the run robust but wasteful.
- Agents tracked who held what well, from the pickup lines ("Kate grabbed the coal off the ground.", L1545). They did not track what andy already had, and kept asking for the egg after andy had it.
- Spoken inventory counts were often off (L672, L957), and memory lagged behind the inventory (andy L2307).
- Format slips: a "User" prefix (bob L1824), "_hint:" (andy L2149), a "[andy]" prefix (L2360), a startConversation without "!" (jill L1971), and 18 empty replies.
- No reply held more than one command. I checked by scanning every `full response` in the raw log for command names (this harness version does not log `commands not run`).
