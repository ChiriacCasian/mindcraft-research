# purple_wool · gpt-luna · 6 agents · successful

Run folder `hard2.0x2-crafting-20261207/20261207-201334_multiagent_crafting_requires_ctable_purple_wool_1_with_plan__depth_1_num_agents_6_gpt-luna+…` · harness 09def9f50aa1 · 356 s of 500 s (score 1) · cost $0.0935 · tokens in 994,647 / out 51,012 / cached 350,063 (35 % of input) · 374 model calls, 0 errors · average latency about 2.71 s (call-weighted mean of the per-agent 2.29-3.04 s)

## Summary

At +00:23 andy already held both dyes, and bob's black wool was one hand-over away (L280). The recipe every printed plan gave was `purple_dye + black_wool -> purple_wool` (L451, L485). Even so, the craft took until +05:53. bob decided at once that black wool "can't be dyed purple" and that white wool was needed (L306). That belief spread to andy, sam, kate and jill, and it sent three agents hunting sheep. Separately, each agent's `!getCraftingPlan` listed lapis_lazuli and beetroot as "missing", because the plan was computed from that agent's own inventory. Those two items were never needed, yet all six agents chased them in 55 replies. The ingredients ended up split: andy gave both dyes to alex at the same moment bob gave andy the black wool (+01:38 to +01:46). andy's two attempts to give the black wool to alex then failed in the harness: the giver picked the dropped item back up (L1456, L1521). After that andy held the wool "until we locate the lapis and beetroot" (L1936) and finally passed it to jill rather than to alex. alex had crafted purple dye at +03:26 and kept asking for the black wool, about 20 times. jill delivered it at +05:41 and alex crafted at +05:53.

## Task and starting position

- Target: 1 purple_wool. The task name and header say a crafting table is required, and no items are missing (L3). Minecraft server 1.21.6 (server.log).
- Recipe as the harness saw it: `1 blue_dye + 1 red_dye -> 2 purple_dye`, then `1 purple_dye + 1 black_wool -> 1 purple_wool` (sam's plan, L448-451). The plan also lists `lapis_lazuli -> blue_dye` and `beetroot -> red_dye`, but those are only sources for dyes that already existed.
- Starting inventories: andy had blue_dye 1 and crafting_table 1. jill had red_dye 1. bob had black_wool 1. alex, kate and sam had nothing. andy and alex were blocked from `!getCraftingPlan`.
- Nothing had to be gathered. Two crafts (purple_dye, then purple_wool) and 2-3 hand-overs were enough. Neither craft needed the table: alex never had one, and andy still held his at +04:42 (L2150). Nobody placed one (0 matches for placeHere).
- What was true about white wool: alex held purple_dye 2 and white_wool 1 at +04:26, and `!craftable` returned "CRAFTABLE_ITEMS: none" (L2005). `!craftRecipe` failed with "It requires: purple_dye: 1, black_wool: 1." (L2264). The craft succeeded only after black_wool arrived (L2549, L2605). In this harness the white-wool route never worked.

## Timeline

| +mm:ss | agent | event |
|---|---|---|
| 00:13-00:15 | kate, jill, sam, bob, alex | All five open a conversation with andy (L185-L209). andy is busy with jill, so sam and bob are turned away (L197, L203) |
| 00:18 | jill | Gives red_dye to andy (L248). At +00:23 andy has blue_dye, red_dye and the table (L280) |
| 00:26 | bob | "I only have one black wool, so I can’t dye it purple." (L306). The white-wool belief starts |
| 00:34 | jill | "Black wool can be recolored purple too" (L366). Turned away by kate (L370) |
| 00:43 | jill | Asks andy to craft purple dye and dye bob's wool (L424). Turned away (L428) |
| 00:47 / 00:50 | sam, bob | `!getCraftingPlan`: missing lapis_lazuli and beetroot, plus black_wool for sam (L441-444, L476-478) |
| 00:50 / 00:56 | alex, kate | Search for sheep (L470, L511) |
| 01:09-01:18 | andy | Gives red_dye to alex (L617). The next reply's blue_dye give interrupts it (L657, L683). Only blue arrives (L711) |
| 01:28-01:40 | bob | Gives black_wool to andy at sam's urging (L751, L770). Arrives L849, andy's inventory updates L871 |
| 01:36 / 01:39 | alex, kate | Each kills a sheep and gets 1 white_wool (L826, L870) |
| 01:39-01:44 | andy | Re-gives red_dye to alex (L860, L901). Pool is now split: andy {black_wool, table}, alex {red, blue, white_wool} |
| 02:03 | andy | "Black wool won’t dye purple, so we’ll need white wool from the sheep." (L1025) |
| 02:07 | alex | `!craftRecipe(purple_wool)` fails: "requires: purple_dye: 1, black_wool: 1" (L1049) |
| 02:12 | alex | "Recipe needs black wool, not white." Asks andy (L1070). Turned away (L1077) |
| 02:19-02:23 | kate | Gives white_wool to andy, not to alex (L1118, L1159) |
| 02:45 | andy | Holds black_wool and white_wool and asks who has the dyes (L1299) |
| 03:01-03:06 | andy, alex | andy offers the black wool (L1397), alex says he is ready (L1424), andy gives (L1439) |
| 03:09 / 03:19 | andy | Give fails twice: "you picked 1 back up" (L1456, L1521) |
| 03:23 | alex | "Thanks, I’ve got the black wool now." (L1543) |
| 03:26 | alex | Crafts purple_dye: 1 red + 1 blue gives 2 purple (L1573, L1577) |
| 03:29-03:34 | alex | Inventory shows no black wool (L1589). Asks where it went (L1632) |
| 03:31-03:43 | kate | Her plan lists lapis, beetroot and black_wool (L1596-1599). She spreads it (L1642, L1688) |
| 03:53 / 04:18 | andy | Asks where to get lapis and beetroot (L1757). Will "coordinate a retry once we locate the lapis and beetroot" (L1936) |
| 04:16-04:17 | jill, bob | Their own plans show the same phantom items (L1904-1907, L1918-1921) |
| 04:26 | alex | `!craftable` with purple_dye + white_wool returns none (L2005) |
| 04:34 | andy | His `!goToPlayer(alex)` retry is discarded (L2055) |
| 04:36-04:43 | andy | Gives black_wool to jill instead (L2079, L2156) |
| 04:54-04:56 | bob, alex | bob: "Your purple dye and white wool are enough" (L2240). The craft fails again (L2264) |
| 05:12 | andy | Tells alex that jill has the wool (L2357) |
| 05:24 | jill | "I have one black_wool—can I hand it over?" (L2436). Turned away (L2443) |
| 05:34-05:41 | jill | Gives black_wool to alex (L2496, L2528). alex now holds purple_dye 2, black_wool 1, white_wool 1 (L2549) |
| 05:53 | alex | "Successfully crafted purple_wool" (L2605). Task successful (L2610) |

## Behaviour

- **No leader.** All six agents opened with a broadcast-style "do you have wool or dye?" in the first 6 s (L185-L209), and every agent kept acting as coordinator. sam opened the most conversations (37) and andy the fewest (26). 193 of the 228 commands were `!startConversation`. The other 35 were 10 gives, 4 crafts, 4 searches, 2 attacks, 6 plans, 7 inventory checks and 2 craftable checks.
- **How the plan formed.** jill had the right plan by +00:34: dye bob's black wool (L366, L424). Both messages were turned away, and the white-wool idea from bob (L306, L346) spread faster. bob printed a plan that said black_wool (L485). He read it as "I’ve got the black wool; the plan needs one lapis lazuli and one beetroot." (L515), not as "andy can craft now". sam's message finally got the black wool moving to andy: "Could you give your black wool to Andy so they can craft the purple wool?" (L751).
- **Why the pool split.** alex had found a sheep and asked andy for the dyes so he could make the wool himself (L575, L608). andy agreed, "I’ll pass you the dyes so you can make the purple wool once you have the wool" (L617). Meanwhile sam and bob were sending the black wool to andy (L770). andy gave up the dyes while receiving the wool, so the two halves crossed.
- **andy's reasoning.** andy's memory first recorded "Sam says the plan requires black_wool" (L804). By +02:03 he had switched to "Black wool won’t dye purple" (L1025, memory L1315). He then collected white wool from kate and asked others for dyes (L1299, L1352), although he had just given the dyes to alex. Once alex pressed, andy gave readily (L1439, L1501). After both gives failed, kate's lapis/beetroot message made him wait: "I'll coordinate a retry once we locate the lapis and beetroot." (L1936). His memory then flipped between the recipes, ending with "Purple wool recipe uncertain" (L2159, L2608).
- **alex's reasoning.** alex was the one agent who learned from the game's feedback. After the failed craft he concluded "Recipe needs black wool, not white." (L1070). His memory notes "Bob’s recipe advice was wrong: crafting requires purple dye + black wool, not white wool." (L1388). He crafted purple dye on his own (L1565). He still tried bob's white-wool suggestion once more (L2257).
- **Repeated questions.** The others mostly polled status ("has it been crafted?": sam L974, L1016; kate L1183, L1233, L1389) or relayed second-hand recipes. Agents relayed the phantom ingredients without checking who held dyes: jill even explained where lapis is mined (L1780). kate noticed the contradiction but could not settle it: "My crafting plan says purple wool needs purple dye and black wool, while Bob says white wool." (L1770).
- **Item movement.** 7 of the 10 gives arrived: red to andy, blue to alex, black to andy, red to alex, white to andy, black to jill, black to alex. Only 3 of them moved the needed items toward the eventual crafter. Searching was brief: 4 sheep searches and 2 attacks between +00:50 and +01:36 produced 2 white wool, which were never usable.

## Failure modes

| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | False requirement: "black wool can't be dyed, need white wool" | costly | agent | bob (origin), andy, sam, kate, jill | black wool held until +01:28; 3 sheep hunts; 1 failed craft; andy kept the wool from the crafter | L306, L346, L1025, L1378, L1551, L1732, L2240, L2264 |
| 2 | Phantom requirement: lapis_lazuli + beetroot | costly | both | all six | 55 replies; andy's hold from +03:53 to +04:36 | L441-444, L476-478, L515, L1596-1599, L1757, L1936, L1904-1907 |
| 3 | No single owner / pool never converges | costly | agent | andy, alex, bob, kate | split from +01:44 to +05:41 (~4 min) | L617, L770, L871, L901, L1159, L1577 |
| 4 | Failed hand-over (giver picks the item back up) | costly | harness | andy, alex | ~2.4 min (finish possible ~+03:30) | L1456, L1521 |
| 5 | Interrupted give (second give cancels first) | minor | both | andy | red dye ~26 s late | L653, L657, L683, L705, L838 |
| 6 | Self-retraction | costly | agent | andy | ~1 min of andy seeking white wool and dyes while holding the key item | L804, L1025, L1299, L1315, L1352 |
| 7 | Turned-away messages re-sent | costly | both | all | 119 turn-aways, including jill's early correction and alex's request | L370, L428, L1077, L2443 |
| 8 | Asking instead of tracking | minor | agent | alex, sam, kate, bob | ~20 black-wool requests by alex; status polling | L965, L1198, L1632, L1826, L2318, L2538 |
| 9 | Detour hand-over (to the asker, not the crafter) | costly | agent | andy, kate | ~65 s jill relay; white wool parked at andy | L2021, L2079, L2156, L2528, L1118 |
| 10 | Untested belief | minor | agent | alex, bob | 1 failed craft; false "got it" | L1543, L2240, L2264, L2598 |
| 11 | Lost history | minor | agent | andy | 2 wasted asks | L895, L924, L1299, L1352 |
| 12 | Stale second-hand information | near-miss | agent | jill, sam | none in the end | L2173, L2200, L1378 |
| 13 | Asking permission before giving | minor | agent | andy, jill | ~5-10 s each; jill's ask turned away | L1397, L1424, L2436, L2443 |
| 14 | Discarded or superseded replies | minor | harness | andy, alex | andy's failure explanation and retry lost | L1549-1550, L2055, L689 |
| 15 | Hallucinated command `!endConversation` | minor | agent | andy, bob | 2 wasted replies | L919-920, L1092-1093 |

**1. False requirement (white wool).** bob read his single black wool as useless from the start: "I only have one black wool, so I can’t dye it purple." (L306). He repeated it to kate (L346). His own plan at +00:50 then said `purple_dye + black_wool` (L485), and he used it briefly (L515), but he later went back to the old view: "Purple wool needs white wool and purple dye, not black wool" (L1732). andy took it up: "Black wool won’t dye purple, so we’ll need white wool from the sheep." (L1025). sam's memory turned it into a rule: "dye white wool only—black wool can’t be recolored" (L1378). Very late, bob was still telling alex "Your purple dye and white wool are enough" (L2240), and the craft failed (L2264). In this run the claim was false, and every printed plan contradicted it. The game knowledge the agents relied on may hold in vanilla, but the harness never accepted white wool (L2005).

**2. Phantom requirement (lapis, beetroot).** `!getCraftingPlan` subtracts only the asking agent's inventory. Every plan therefore listed "1 lapis_lazuli" and "1 beetroot" (L442-443, L1597-1598, L1905-1906), even after alex had made purple dye at +03:26. bob asked four agents for them (L515, L586, L629, L699). kate spread it again at +03:36: "We need 1 lapis_lazuli, 1 beetroot, and 1 black_wool" (L1642). andy, holding the black wool, made the hand-over wait on it: "I'll coordinate a retry once we locate the lapis and beetroot." (L1936).

**3. Pool never converges.** andy was the natural crafter: he had both dyes and the table at +00:23 (L280). He gave the dyes away because alex promised wool: "I’ll pass you the dyes so you can make the purple wool once you have the wool." (L617). At the same time bob's black wool arrived at andy (L871). From +01:44 the dyes were at alex and the black wool at andy, and kate added white wool to andy (L1159). Nobody named one crafter until alex insisted.

**4. Failed hand-over.** Both of andy's gives to alex ended with "Failed to give black_wool to alex, it was never received: you picked 1 back up." (L1456, L1521). No item_collecting line appears for andy; the giver himself re-collected the dropped item. andy's explanation "The handoff keeps failing—the wool gets dropped, then I pick it back up." was superseded and never sent (L1549-1550). If either give had worked, alex could have crafted right after his purple dye at +03:26.

**5. Interrupted give.** andy answered alex twice in a row. The second reply's command stopped the first give: `action "action:givePlayer" trying to interrupt current action "action:givePlayer"` (L657). The red-dye give returned "got: undefined" with no failure text (L683). andy noticed, asked "Did you get the red dye too?" (L732), checked his inventory (L838) and re-sent it at +01:39.

**6. Self-retraction.** andy's memory had the plan right, "Sam says the plan requires black_wool" (L804). Then he reversed: "Black wool won’t dye purple" (L1025). His memory recorded "black wool can’t be dyed purple; use white wool" (L1315), so he gathered white wool and asked for dyes instead of passing the black wool.

**7. Turned-away messages.** 119 of the 193 conversation openings were turned away because the target was already in another conversation. The cheapest fixes of the run were among them: jill's "Black wool can be recolored purple too" (L366, turned away L370), her proposal to andy (L424, turned away L428), alex's request for the black wool (L1070, turned away L1077) and jill's offer (L2436, turned away L2443).

**8. Asking instead of tracking.** bob told alex at +01:54: "I gave Andy the black wool, so he should have it." (L965). alex still asked jill, kate, sam and bob for black wool from L1198 to L2538. He asked jill "Do you know where it went?" (L1632) although jill had never held it at that point.

**9. Detour hand-over.** jill asked "Can you hand off your black wool?" (L2021). andy gave it to her, "so you can coordinate the craft" (L2079), although alex held the purple dye. jill was busy and asked permission first (L2436), so the wool reached alex only at +05:41 (L2528). Earlier, kate's white wool went to andy, who had no dyes: "I’ll pass my white wool to you so you can dye it purple." (L1118).

**10. Untested belief.** After the failed give, alex said "Thanks, I’ve got the black wool now." (L1543) without checking. He found out only 6 s later from `!inventory` (L1589). He crafted the final wool saying "I’ve got the purple dye and white wool, so I’ll craft it now." (L2598). The craft worked only because black wool was there (L2549).

**11. Lost history.** andy gave both dyes to alex (L895) and recorded "I gave both so Alex can make purple wool" (L924). Then he asked bob "Do you know who has the dyes" (L1299) and kate "do you know who has red and blue dye" (L1352).

**12. Stale second-hand information (near-miss).** jill received the black wool at +04:45 (L2173). Four seconds later her memory said "Andy’s black-wool handoff failed" (L2200). She acted correctly 35 s later (L2436, L2496), but this memory could have kept the wool parked. sam's recipe memory flipped from right (L943) to wrong (L1378), based on andy's and bob's claims.

**13. Asking permission.** andy: "I’ve got the black wool. I’ll check with Alex before handing it over." (L1397), then gave 1 s after alex answered (L1424, L1439). jill: "I have one black_wool—can I hand it over?" (L2436) was turned away. She gave anyway 10 s later (L2496).

**14. Discarded replies.** 45 replies were dropped while being generated. Among them was andy's direct retry: "I still have it; I’ll get close to Alex and retry the handoff. !goToPlayer("alex", 2)" (L2055). Without that retry andy took the jill detour. Five replies were superseded with their commands not run, including alex's `!attack` (L689) and andy's failure explanation (L1550).

**15. Hallucinated command.** andy (L919-920) and bob (L1092-1093) ended replies with `!endConversation`, which the harness rejected as "Agent hallucinated command".

## Harness issues seen in this run

- Give failed because the giver picked the dropped item back up, not a bystander (L1456, L1521). The giver gets no hint why or how to avoid it.
- A new `!givePlayer` interrupts a running one (L657). The interrupted give reports "got: undefined" with no failure message (L683).
- Replies discarded when a newer message arrives (45) or superseded with their command not run (5). This lost andy's handoff explanation (L1550) and his direct retry (L2055).
- `!getCraftingPlan` computed from the asking agent's own inventory listed lapis_lazuli and beetroot as missing for the whole run.
- Unclear: the server is 1.21.6, yet `!craftable` and `!craftRecipe` rejected purple_dye + white_wool (L2005, L2264). The failure text named only the black_wool variant (L1049). If vanilla accepts any wool here, the harness recipe lookup accepts one variant only. Either way, this made the agents' white-wool belief false in this run.
- Task metadata says a crafting table is required, but both crafts succeeded without one (L1573, L2605).
- Replies to ended conversations went undelivered (10 "undelivered message"; e.g. L1096 went "only to public chat"). The command inside still ran (andy's give to jill, L2084 then L2156).

## What decided the outcome

Success came from alex. He trusted the failed-craft feedback over teammates' recipes (L1070, L1388), made the purple dye himself (L1565), and kept asking for black wool until jill handed it over directly (L2496). The final craft happened 147 s before the timeout. The largest costs, in order:
1. The split pool after the crossing hand-overs at +01:38 to +01:46, about 4 min.
2. The two failed black-wool gives at +03:09 and +03:19. Either one would have finished the run around +03:30.
3. The white-wool belief. It kept bob from giving the black wool for the first minute, made andy retract, and caused a second failed craft.
4. The phantom lapis/beetroot loop. It made andy hold the wool from +03:53 to +04:36 and filled 55 replies.
5. The detour through jill, about 65 s.

The run could have ended by about +00:40: andy had both dyes at +00:23 and bob's plan named black wool at +00:50.

## Numbers

| metric | value | how counted (raw agents.log) |
|---|---|---|
| messages sent | 280 (header); 283 raw | `sending message to` 450 minus 167 `(auto)` |
| conversation openings | 193 | `commandName: '!startConversation'` |
| busy turn-aways | 119 | `turned away a message` (andy 27, jill 22, alex 21, kate 20, bob 19, sam 10) |
| discarded replies | 45, plus 5 superseded | `discarding old response`; `superseded by a newer message` |
| undelivered messages | 10 | `undelivered message` |
| gives (failed) | 10 (2 failed, 1 interrupted) | `commandName: '!givePlayer'`; `Failed to give`; L683 |
| crafts (failed) | 4 (2 failed) | `commandName: '!craftRecipe'`; `You do not have the resources` |
| plans / inventory / craftable | 6 / 7 / 2 | `commandName` counts |
| searches / attacks | 4 / 2 | `!searchForEntity` (2 interrupted: L567, L801), `!attack` |
| !stay or waiting commands | 0 | no `!stay`, `!goToPlayer` executed 0 times (1 discarded L2055) |
| replies naming lapis/beetroot | 55 | `full response to` lines matching lapis or beetroot |
| hallucinated commands | 2 | `Agent hallucinated command` |
| model calls | 374, 0 errors | digest header |
| tokens | in 994,647 / out 51,012 / cached 350,063 | digest header |
| cost | $0.0935 (≈ $0.014-0.017 per agent) | digest header |

## Model-specific observations

- gpt-luna agents in this run favoured talk over action. 85 % of commands were `!startConversation`, and most messages were short "do you have X / who has X" questions. Few messages reported the sender's own inventory.
- Prior game knowledge repeatedly overrode the plan printed in the agent's own context. bob printed `purple_dye + black_wool` (L485) and later said purple wool needs "white wool and purple dye, not black wool" (L1732). andy reversed a correct memory (L804 vs L1025).
- Plan output was taken literally. Every `!getCraftingPlan` caller repeated the "missing" list without subtracting teammates' holdings, even after purple dye existed (kate L1642 at +03:36).
- Feedback from the game was the one thing that changed minds: alex after the failed craft (L1070). No agent changed its mind because of a teammate's argument. jill's early correction (L366) did not stick, even for her (L1946).
- Several agents checked their inventory before acting (andy L833, L1287, L1892; alex L1582, L1974). That caught both the interrupted give and the failed give, but the result was not shared clearly with teammates.
- Agents in this run asked permission before giving (L1397, L2436) and ended replies with an `!endConversation` command that does not exist (L919, L1092).
