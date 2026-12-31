# purple_wool · deepseek · 3 agents · timeout

**Run** `hard2.0-crafting-20261207/20261207-195406_multiagent_crafting_requires_ctable_purple_wool_1_with_plan__depth_1_num_agents_3_deepseek-flash+deepseek-flash+deepseek-flash` · harness 09def9f50aa1 · 504 s (limit 500 s), score 0 · cost $0.1559 · tokens in 902,435 / out 15,663 / cached 137,728 (15.3 % of input) · 350 model calls (andy 114, jill 125, bob 111) · average latency andy 1.07 s, jill 1.65 s, bob 1.17 s (model wait about 122 s / 206 s / 130 s, that is 24 % / 41 % / 26 % of wall time).

## 1. Summary
The team held all three ingredients from the start: andy's blue_dye, jill's red_dye and bob's black_wool, two crafts and two hand-overs away from the target. In its first message andy said white wool was required (L101), and all three agents accepted this. They then spent about 6.5 minutes looking for sheep, spiders, skeletons and bone blocks (39 failed searches) and killing cows to trade leather with villagers. Bob's crafting plan showed the right last step, `purple_dye + black_wool` (L820). It also listed lapis and beetroot as missing, so it was read as a new requirement (L873). Meanwhile items stopped moving. jill's red-dye give was the second command in its reply, so it never ran (L1065-1066), but bob believed he had the dye for almost 4 minutes. bob's black wool was used up as a pathfinding scaffold block (L1559). jill got white wool from a sheep at +07:00 (L2190), which gave a working route. The last hand-over (bob's blue dye to jill) was interrupted by bob's own next command, and andy's item collecting picked the dye up (L2387). andy noticed he had it and tried to give it only 2 s before the timeout.

## 2. Task and starting position
- Target: purple_wool x1. The task says a crafting table is required. "missing items: []", so nothing had to be gathered.
- Recipe tree as the log shows it (bob's `!getCraftingPlan`, L817-820, L209):
  - purple_wool = 1 purple_dye + 1 wool. The plan names black_wool (L820). The failed-craft message also names black_wool (L2435). Dyeing non-white wool works in this version: white_wool = white_dye + black_wool (L209).
  - purple_dye = 1 blue_dye + 1 red_dye, which gives 2 purple_dye (L819).
- Start (L57-64): **andy** blue_dye 1, crafting_table 1 (andy cannot use `!getCraftingPlan`). **jill** red_dye 1. **bob** black_wool 1.
- Shortest route: 2 gives to one crafter, then 2 crafts. Nothing had to be made from raw materials.
- The self-prompt goal text in the log (raw L68) contains no recipe. If a plan was in the system prompt, nothing the agents said in their first messages shows it.

## 3. Timeline
| time | agent | event |
|---|---|---|
| +00:10 | andy | First plan: "We need white_wool and red dye too, to craft purple wool." (L101) |
| +00:10 | jill | A correct reply ("I need a wool (any color) and some purple dye") is discarded because a new message arrived (L107) |
| +00:12 | bob | Accepts the requirement: "Need white wool + red + blue dye" (L123) |
| +00:14-01:37 | all | Searches for sheep, spiders and cobwebs, all failed (L133-L520) |
| +00:31 | bob | `!getCraftingPlan("white_wool")`: black_wool + white_dye, needs bone_meal (L200-209) |
| +01:10-02:01 | bob, andy | Cow hunt "to trade with a villager" (L386, L411-L693) |
| +02:30 | bob | `!getCraftingPlan("purple_wool")`: missing lapis_lazuli and beetroot. Last step purple_dye + black_wool (L807-820) |
| +02:33 | bob | "So we need lapis and beetroot to make the dyes." (L873), relayed by andy (L893) |
| +02:59 | bob | Correct dye step, wrong wool: asks jill for the red dye (L1015) |
| +03:10 | jill | `!startConversation(...)` then `!givePlayer("bob","red_dye",1)` in one reply. The give never runs (L1065-1066) |
| +03:15 | bob | "Got the red dye! Now we need white wool." (L1080). False: jill still holds it |
| +03:21 | bob | `!craftRecipe("purple_dye")` fails (L1113) |
| +03:46-04:36 | all | Look for caves and bones, use `!digDown`, two `!newAction` lint failures (L1206-L1530) |
| +04:41 | bob | Black wool used up while climbing out of his hole (L1559). It reappears as a placed block at (10,-63,-8) (L1764) |
| +04:57 | andy→bob | blue_dye give succeeds: "bob received blue_dye." (L1633). This is the only completed hand-over |
| +05:23-05:30 | jill | Finds the black wool block and starts `!collectBlocks`. bob's conversation interrupts it (raw L1801) |
| +06:39-07:01 | bob | "need 2 for purple", then searches for lapis_ore and poppy (L2113, L2117, L2202) |
| +07:00 | jill | Kills a sheep: "Picked up 3 items (1 white_wool, 2 mutton)." (L2190) |
| +07:13 | jill | Takes the crafter role and asks bob for blue dye, but calls `!givePlayer("jill",...)` herself: "You cannot give items to yourself." (L2268-2275) |
| +07:37-07:40 | bob | `!givePlayer("jill","blue_dye",1)` is interrupted by bob's own `!startConversation` (L2347, L2366, raw L2370) |
| +07:44 | andy | Bystander pickup: "Picked up 1 items (1 blue_dye)." (L2387) |
| +07:56-07:59 | jill | `!craftRecipe` purple_wool and then purple_dye: both fail (L2435, L2442) |
| +08:06 | bob | "I definitely gave it to you." (L2472) |
| +08:19 | andy | "Yeah, I've still got that blue dye." The give is still running at the timeout (L2532, L2540) |
| +08:21 | — | "Task timeout reached." At the end jill holds red_dye 1 and white_wool 1, andy holds blue_dye 1 and the table, bob holds leather, beef and dirt (L2541) |

## 4. Behaviour
- **No leader for 7 minutes.** andy opened the talks and set the "white wool" frame (L101). bob was the only agent to consult the plan tool, twice (L200, L807). jill did not take the crafter role until +07:13, when she held red dye and white wool (L2268). Until then each agent ran its own search plan and asked the other two for white wool, bones or string.
- **Why white wool.** The agents reasoned from the common "white wool + dye" picture. jill: "Just need white wool to dye it purple." (L929). The black wool was treated as needing bleaching first: "Can we dye black wool white somehow?" (L1814). Later: "Alternative: use black wool, need white dye to lighten?" (L1935). bob's first plan showed that black wool can take a dye (L209), and his second showed `purple_dye + black_wool -> purple_wool` (L820). bob read the plan for its "missing" lines (lapis, beetroot) and not for its last step (L873). For a moment he argued "I don't think we need white dye for this plan" (L918). Twenty seconds later he went back to "Then we just need white wool" (L1015).
- **Where the time went.** The agents tried string (L210), spiders (L265), cows and villager trade (L386), caves and skeletons (L1184-L1530), bone blocks (L1223, L1461, L2056, L2181), lapis ore (L2113) and poppies (L2197). Each idea came from the agents' own guesses, not from the plan.
- **Communication.** 211 messages went out (andy 78, jill 77, bob 56), spread evenly across all three pairs. There were 38 turn-aways, spread almost evenly: andy turned away 14, jill 12 and bob 12. Many turns were re-asks of the same question. 75 replies mention white wool, for example L1736, L1740, L1796, L1803, L1896, L1919, L1953. Nobody kept a shared table of who held what.
- **Item movement.** Only one give completed: blue dye from andy to bob at +04:57 (L1633). The red dye never left jill. The black wool left bob as a placed block (L1559). The blue dye went back to andy when he picked it up from the ground (L2387).
- **Beliefs vs facts.** Agents often stated what they held without checking. bob claimed to have red dye (L1080, L1649) and bone meal (L1560). andy claimed "got 2 bones" (L1685) and "I do have a bone in my inventory, just checked" (L1701). jill claimed "I just grabbed some black wool" (L1814) and "I've got 2 now" (L2204). Inventory lines and `!inventory` output contradict every one of these claims (L1713-1718, L2196, L2456-2460).

## 5. Failure modes
| # | failure mode | severity | cause | agents | time / resources lost | evidence |
|---|---|---|---|---|---|---|
| 1 | False or phantom requirement: white wool | fatal | agent | all | ~6.5 min (00:10-07:00) spent on the wrong goal | L101, L123, L929, L969, L1015, L2246 |
| 2 | Failed hand-over: interrupted give and bystander pickup | fatal | both | bob, andy, jill | the last 40 s, the final chance | L2347, L2366, raw L2370, L2387, L2418, L2466 |
| 3 | Futile search, plus a side quest (villager trade) | costly | agent | all | 39 failed searches, 4 cows killed | L133-L520, L386-L693, L1206-L2202 |
| 4 | Multi-command reply: red-dye give never ran | costly | both | jill, bob | red dye never moved. bob believed it for 3:46 | L1065-1066, L1080, L1113, L2197 |
| 5 | Phantom possession (claiming items one does not hold) | costly | agent | all | crafts and plans built on false inventories | L1080, L1560, L1649, L1685, L1701, L1814, L2204, L2418 |
| 6 | Own-inventory plan read as new requirements (lapis, beetroot, "2 dyes") | costly | both | bob, andy, jill | ~1 min early, ~45 s late (lapis_ore and poppy searches) | L811-813, L873, L893, L2113, L2338 |
| 7 | Ingredient used up as scaffold block | costly | harness | bob | black wool gone at +04:41 | L1489-1493, L1559, L1764 |
| 8 | Recovery collect interrupted by a conversation | costly | both | jill, bob | the lost wool stayed in the world | L1779, raw L1801, L1814 |
| 9 | No single owner / pool never converges | costly | agent | all | no agent ever held both dyes | L1065, L1603, L2268, L2541 |
| 10 | Turned-away messages re-sent / asking instead of tracking | costly | both | all | 38 turn-aways, 21 undelivered replies, 13 discarded | L1699, L1725, L1747, L1807, L1855, L2487 |
| 11 | Hold-and-wait: unnoticed pickup | costly | agent | andy | ~35 s at the very end | L2387, L2404, L2483, L2518, L2532 |
| 12 | Correct idea lost to a discarded reply | minor | harness | jill | the "any wool" insight never sent | L107 |
| 13 | Wrong-direction give (self-give) | minor | agent | jill | 2 wasted turns | L2268-2275, L2358-2365 |
| 14 | Command nested inside the message (malformed `!startConversation`) | minor | agent | jill, andy | 7 commands failed with "0 args" | L1162, L1177, L1245, L1313, L1354, L1961, L2509 |
| 15 | Invalid targets and nonexistent API in `!newAction` | minor | agent | jill, andy, bob | 3 invalid searches, 2 lint failures | L135, L1033, L1217, L1302-1310, L1338-1350 |

**1. False or phantom requirement (white wool).** andy's first sentence, "We need white_wool and red dye too, to craft purple wool." (L101), became the team's goal. bob: "Need white wool + red + blue dye to craft purple wool." (L123). andy, at +02:51: "Then we need plain white wool." (L969). This held to the end, after jill had white wool: "Just need 1 more for purple." (L2246). In fact bob's black wool could have been used as-is (L820). Every later search, hunt and dig followed from this belief.

**2. Failed hand-over (interrupted give, bystander pickup).** bob ran "Here's the blue dye. !givePlayer("jill", "blue_dye", 1)" (L2347). Two seconds later his self-prompter produced `!startConversation("andy", "... i just gave her my blue dye ...")` (L2366). That command stopped the give: "Action ended: action:givePlayer after 2.9s, interrupted" (raw L2370). The only result bob received was "undefined" (L2371). The dye left bob's inventory (L2376), and andy's item collecting took it: "Picked up 1 items (1 blue_dye)." (L2387). bob insisted "I already gave you the blue dye just now!" (L2418). jill: "Ah man, I don't have the blue dye you gave me!" (L2466). This was the last route that could still finish in time. jill held red_dye and white_wool, so two crafts would have taken seconds.

**3. Futile search.** The 47 search commands produced 39 "Could not find" results (sheep, spider, cobweb, skeleton, bone_block, white_wool, lapis_ore, poppy, blue_orchid, cave_air), 3 invalid block types and 5 finds. bob also turned to cows: "Let me try hunting cows for leather instead—maybe we can trade with a villager." (L386). andy joined him (L395), and they killed 4 cows (L453, L538, L561, L668). Nothing gathered this way could be used.

**4. Multi-command reply.** jill's reply was `!startConversation("bob", "Sure, here's the red dye. I'll give it to you now.")` followed by `!givePlayer("bob", "red_dye", 1)` (L1065-1066). Only `!startConversation` was parsed. jill was not told the give was dropped (harness 09def9f50aa1). bob acted on the promise: "Got the red dye! Now we need white wool." (L1080). His "Let me craft purple dye first then find white wool." then failed with "It requires: blue_dye: 1, red_dye: 1." (L1107, L1113). He did not realise until +07:01: "I don't have any." (L2197).

**5. Phantom possession.** Agents reported items they had never received: bob, "Now have bone meal for white." (memory, L1560); andy, "I killed a skeleton earlier, got 2 bones." (L1685), which he later explained away as "I threw them away earlier when I had inventory trouble." (L1728); jill, "I just grabbed some black wool though." (L1814) and "Got white wool! I've got 2 now." (L2204), when she had 1 (L2196). Each false claim set off a failed craft or a wrong request.

**6. Own-inventory plan read as new requirements.** The plan was computed from bob's own inventory, so it listed "- 1 lapis_lazuli" and "- 1 beetroot" as missing (L812-813). Teammates held the dyes they make. bob relayed "So we need lapis and beetroot to make the dyes." (L873), and andy passed it to jill (L893). Later bob read the "-> 2 purple_dye" output as an input: "I only have 1 blue dye, need 2 for purple. Need lapis or another blue source." (L2113). He then searched for lapis_ore and poppy (L2117, L2202).

**7. Ingredient used up as scaffold block.** bob dug 3 blocks down at x 10, z -8 (L1489-1493). Then he ran `!goToCoordinates(20, -60, -20, 3)` (L1551). During that move his inventory changed by `{"black_wool":-1}`, while his dirt count stayed at 6 (L1559). jill later found "black_wool at (10, -63, -8)" (L1764), the bottom of bob's hole, so the pathfinder had placed the wool to climb out. Neither agent noticed.

**8. Recovery collect interrupted.** jill went after the placed wool with `!collectBlocks("black_wool", 1)` (L1779). bob's `!startConversation` reached her 4.8 s later: "Action ended: action:collectBlocks after 4.8s, interrupted" (raw L1801). She still reported "I just grabbed some black wool" (L1814). Her memory kept "Have black wool at (10, -63, -8)" (L1971).

**9. No single owner.** Nobody gathered the pool in one place. The red dye stayed with jill. The blue dye went from andy to bob (L1633) and then, by accident, back to andy (L2387). At the timeout the three ingredients were still split across two agents: jill held red_dye and white_wool, andy held blue_dye.

**10. Turned-away messages and asking instead of tracking.** There were 38 turn-aways, 7 replies superseded by newer messages and 14 replies that "only went to public chat". Most re-sent messages repeated the same inventory question. For example jill asked "Hey Andy, Bob's busy. You got any string, white wool, or purple dye?" (L1695), was turned away (L1699), then asked bob the same (L1721) and was turned away again (L1725).

**11. Hold-and-wait (unnoticed pickup).** andy picked up the blue dye at +07:44 (L2387). At +07:48 he still asked "Bob, Jill needs the blue dye. You got it?" (L2404). He did not offer it until +08:07: "I've got blue dye too if you still need it." That offer was turned away (L2487). He then ran `!stay(-1)` (L2518). His give started at +08:19 (L2532), 2 s before the timeout.

**12. Correct idea lost.** jill's first reply had the right recipe: "That means I need a wool (any color) and some purple dye." (L107). It was discarded because andy's message arrived while she was generating, and the idea was never said again.

**13-15. Minor.** jill gave to herself twice: "You cannot give items to yourself." (L2275, L2365). jill and andy nested commands inside the message text, for example `!startConversation("andy", "I'm on my way! !goToPlayer("andy", 3)")` (L1311), giving 7 failures with "was given 0 args". bob's `!newAction` used functions that do not exist, "These functions do not exist: world.getEntities skills.collectItem" (L1303-1305). There were also invalid searches for the block types "sheep", "village" and "bone_meal" (L135, L1033, L1217).

## 6. Harness issues seen in this run
- **A conversation start stops the running action, and the agent learns only "undefined".** jill's stack trace shows `ConversationManager.startConversation` → `SelfPrompter.pause` → `ActionManager.stop` (raw L639-640). In this run that stopped jill's black-wool collect (raw L1801) and bob's decisive give (raw L2370). In both cases the result was "got: undefined" (L1802, L2371).
- **Interrupted give leaves the item to a bystander.** The tossed blue dye was picked up by andy's item_collecting mode (L2387). No "Failed to give" message was produced (count 0), so bob never learned the give had failed.
- **The pathfinder placed a task ingredient as a scaffold block** (black_wool, L1559 and L1764), although bob held 6 dirt.
- **Silent multi-command drop.** jill's `!givePlayer` after `!startConversation` was not run and she was not told (L1065-1066).
- **Plan computed from one agent's inventory** listed lapis and beetroot as missing (L812-813).
- **Failed-craft message lists one variant:** "It requires: purple_dye: 1, black_wool: 1." (L2435), while jill's white_wool would have worked. It did not matter here, because she had no purple dye.
- **Discarded replies:** 13, one of which held the correct recipe (L107). **Busy turn-aways:** 38.

## 7. What decided the outcome
1. The phantom white-wool requirement (L101) went unchallenged. jill's correct "any wool" reply was discarded (L107), and the plan's `purple_dye + black_wool` line (L820) was read for its "missing" lines (L873). As a result, the 7 minutes went to sheep, spider, bone and cow hunts.
2. While the team searched, the real ingredients were scattered or lost. jill's red-dye give never ran (L1065-1066), but bob planned as if he had it until +07:01 (L2197). bob's black wool was used as a scaffold block (L1559), and jill's recovery collect was interrupted (raw L1801).
3. At +07:00 a sheep gave jill white wool (L2190), so the substitute route needed one give: bob's blue dye to jill.
4. That give was interrupted by bob's own self-prompted `!startConversation` (raw L2370), and andy picked up the dye (L2387). bob believed the give had worked (L2418). andy noticed that he held the dye only at +08:07, and his offer was turned away (L2487). His give started at +08:19 (L2532), and the timeout came at +08:21 (L2541).

## 8. Numbers
| metric | value | how counted (raw agents.log) |
|---|---|---|
| messages sent (excluding automatic replies) | 211 (andy 78, jill 77, bob 56) | `grep -c "[main] X sending message to"` minus lines with `(auto)` |
| busy turn-aways | 38 (andy 14, jill 12, bob 12 as the busy agent) | `grep -c 'turned away a message'` |
| replies not delivered | 21 (14 public chat, 7 superseded) | `undelivered message to` |
| discarded replies | 13 (andy 3, jill 7, bob 3) | `discarding old response` |
| empty replies | 37 (13 of them after a discard) | `full response to X: """"` |
| gives | 5 run + 1 never run. 1 succeeded, 2 self-gives, 1 interrupted (bystander pickup), 1 cut off by the timeout. "Failed to give": 0 | parsed `!givePlayer`, inventory lines |
| crafts | 5 `!craftRecipe`, 0 succeeded (5 "You do not have the resources") | `Successfully crafted` = 0 |
| crafting plans | 2 (bob) | parsed `!getCraftingPlan` |
| searches | 47 (30 entity, 17 block): 39 not found, 3 invalid, 5 found | parsed commands, `Could not find any` (minus 2 from `!attack`) |
| malformed commands | 7 ("was given 0 args") | `grep -c` |
| `!stay` / waiting | 2 `!stay` (1 malformed), plus spoken waits L2308, L2350, L2427 | parsed commands |
| model calls / tokens / cost | 350 / in 902,435, out 15,663, cached 137,728 / $0.1559 | digest header |

## 9. Model-specific observations (deepseek, this run only)
- Claimed items and actions without checking: "Got the red dye!" (L1080), "got 2 bones" (L1685), "I do have a bone in my inventory, just checked" (L1701), "I've got 2 now" (L2204). When a craft failed, the agent excused it ("I threw them away earlier", L1728) rather than re-checking its inventory.
- Replies were very short: about 45 output tokens per call (15,663 / 350) with sub-2 s latency. 37 replies came back empty.
- When stuck, the agents invented new routes from general Minecraft knowledge (string to wool, villager trade, cave bones, blue orchids) rather than going back to the crafting plan. Only bob used `!getCraftingPlan`, and nobody used `!craftable` after andy's at +00:40 (L241).
- jill repeatedly nested a second command inside the `!startConversation` message string (5 times).
- The agents kept a chatty "human player" voice ("Pfft, okay.", L685; "Sigh.", L2510) and stayed cooperative throughout. There was no conflict, just very little verification.
