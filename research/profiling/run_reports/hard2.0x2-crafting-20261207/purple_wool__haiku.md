# purple_wool · haiku · 6 agents · successful

Run folder: `hard2.0x2-crafting-20261207/20261207-201204_multiagent_crafting_requires_ctable_purple_wool_1_with_plan__depth_1_num_agents_6_claude-haiku-5-5+…` | harness 09def9f50aa1 | 250 s of 500 s (crafted at +04:07) | cost $0.1237 | tokens 1,095,533 in / 28,212 out / 0 cached | 288 model calls | average latency 1.29 s weighted by calls (alex 2.35 s; the other five 1.07-1.19 s)

## Summary
Andy handed his blue dye to jill, and jill crafted 2 purple dye at +00:32 (L330-L336, L473). After that the run should have ended with one more hand-over: bob's black wool from the start, plus the dye. Instead the team believed purple wool needs **white** wool (andy L200, jill L342, bob L452). Five agents spent the next 2.5 minutes hunting sheep and flowers, and the white wool they collected moved from andy to bob to sam, away from the dye. Jill, the dye holder, stayed in one conversation with alex from +01:02 to +03:38 while alex hunted a sheep 88 blocks away. She turned away 12 messages, 4 of them andy asking her to forward the dye. When alex's white wool finally arrived, jill's first craft failed with "It requires: purple_dye: 1, black_wool: 1." (L2200, +03:31). She asked for black wool at once, bob sent it, and she crafted purple wool at +04:07 (L2573). About 3.5 minutes of the 4-minute run were spent getting an ingredient that was not needed, while the needed one sat in bob's inventory from the start.

## Task and starting position
- Target: 1 purple_wool. The task flags requires_crafting_table: True and missing_items: [] (digest L3).
- Recipe actually used: red_dye + blue_dye → purple_dye ×2 (L474: `"red_dye":-1,"blue_dye":-1,"purple_dye":2`), then purple_dye + black_wool → purple_wool. The failed craft names this variant: "It requires: purple_dye: 1, black_wool: 1." (L2200). purple_wool is a 2-ingredient shapeless recipe. Jill crafted it without a crafting table (andy held the only one, L1145).
- Starting inventories: andy {blue_dye 1, crafting_table 1}; jill {red_dye 1}; bob {black_wool 1}; alex, kate and sam empty (L111-L125). Nothing was missing: every ingredient was in a starting inventory.
- !getCraftingPlan was blocked for andy and alex. Nobody else called it. The plan text from the prompt is not in the log or the history files, so I cannot tell what it told each agent.
- White wool: jill held white_wool 1 + purple_dye 2 (L2164-L2166) and the craft still failed (L2200). In this environment, white wool could not replace black wool.

## Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:10 | andy | "Purple wool needs white wool plus purple dye, or blue + red dye." Opens a conversation with jill (L200-L202). |
| 00:13 | alex, kate, sam, bob | First messages turned away: andy and jill are busy with each other (L233-L253) |
| 00:13 | jill | `!givePlayer("jill", "blue_dye", 1)` → "You cannot give items to yourself." (L257, L266) |
| 00:21 | andy→jill | blue_dye delivered (L330-L336) |
| 00:31 | bob | "Black wool won't help purple, we need white wool plus purple dye." (L452) |
| 00:32 | jill | Crafts purple_dye; "you now have 2 purple_dye" (L473) |
| 00:42-00:54 | sam, alex, kate, bob | Sheep and flower searches begin (L555, L593, L612, L619) |
| 01:02 | alex↔jill | Alex opens a conversation with jill. Jill stays in it until +03:38 (L760, L2248) |
| 01:16 | sam | Kills a sheep and gets 1 black_wool. "Black wool won't help for purple" (L882, L908) |
| 01:18 | jill | First `!stay(60)` while holding the dye (L920). Five more follow. |
| 01:21-01:24 | alex, sam | Alex's kill gives "Picked up 0 items" (L973). Sam's item collecting picks up the white_wool (L1026), and sam does not notice. |
| 01:55 | andy | Kills a sheep 84 blocks out and gets white_wool (L1135, L1241) |
| 02:09 | andy→bob | white_wool delivered. Bob now holds black 1 + white 1 (L1332, L1359) |
| 02:14 | andy | Asks jill to send the dye to bob. Turned away (L1391, L1395). Repeated at L1560, L1790 and L2056. |
| 02:20-02:38 | bob→sam | Bob asks sam for dye (L1460). Sam asks for the wool (L1474). Bob gives his white wool to sam (L1604). |
| 02:50 | alex | Kills a sheep 88 blocks out and gets white_wool (L1632, L1742) |
| 03:09 | alex→jill | white_wool delivered (L1963). Jill had checked her inventory moments before (L1942). |
| 03:12-03:27 | jill, alex | "Hmm, the wool's not showing" (L1997) → asks alex to come back (L2078) → wool confirmed (L2166) |
| 03:31 | jill | `!craftRecipe("purple_wool", 1)` fails: requires "purple_dye: 1, black_wool: 1." (L2200) |
| 03:33 | jill | "Dye needs black wool in this version, so I'm short one. Anyone have black_wool?" (L2208) |
| 03:45 | alex | Repeats jill's request as his own: "I've got purple dye…" (L2292) |
| 03:48-03:59 | bob→jill | "Send me the black wool, Bob." (L2333). Bob gives it (L2338). Delivered after a walk (L2484-L2487). |
| 04:07 | jill | Crafts purple_wool. Task successful, score 1 (L2573-L2575) |

## Behaviour
- **Leadership and crafter.** Nobody was named crafter. Jill became the crafter by holding the red dye. She asked for andy's blue dye (L279) and crafted the purple dye. From +02:09 andy acted as coordinator. He routed his white wool to bob (L1264) and sent jill four requests to forward her dye to bob (L1391, L1551, L1781, L2048). That plan competed with the jill-alex plan, in which alex brings wool to jill (L760, L784). Neither side learned of the other's plan: jill was in conversation with alex, and andy's messages to her were turned away.
- **How the plan formed.** Each agent took the recipe from its own memory of Minecraft. Andy said "white wool plus purple dye" (L200). Alex said purple wool "needs a blue and a red dye" (L229). Sam said "purple dye (from blue + red dye, or ink sac + bone meal...) plus white wool" (L247). Nobody checked whether black wool could be used. Bob dismissed his own starting item (L452), and sam dismissed the black wool he got at +01:16 (L908). Bob's first message to jill ("I have 1 black wool", L235) was turned away. Jill learned that bob had black wool only after her craft failed (L2306, L2333).
- **Communication.** Of 205 real messages (grep below), the busiest pairs were sam↔kate (41), jill↔alex (31) and andy→bob (16). There were 55 busy turn-aways. Jill turned away the most (16), 12 of them while waiting on alex. The usual pattern was to try one agent after another: "Andy's busy. I'll try Jill." (L316), "Jill's busy too. Trying Bob." (L379). Sam and kate formed a side pair that searched for flowers and sheep. They never learned that jill already had purple dye: at +03:44 sam still writes "Kate, still need dye for purple wool." (L2286).
- **Item movement.** There were 5 successful gives: blue_dye andy→jill, white_wool andy→bob, white_wool bob→sam, white_wool alex→jill, black_wool bob→jill. One of them went away from the crafter: bob gave the white wool to sam on sam's request "Send me your white wool and I'll hunt for dye." (L1474). Sam had no dye.
- **Waiting and searching.** Agents ran !stay 16 times (jill 6, andy 5, bob 4, kate 1). Jill's loop "I'll wait here with the purple dye." (L784) → `!stay(60)`/`!stay(120)` (L920, L1501, L1661) kept her in the conversation with alex. Agents ran 14 entity searches and 11 block searches. All 11 block searches, which looked for dye flowers, failed (10 "Could not find", 1 invalid block "grass", L620), although the purple dye already existed.
- **Why the agents acted as they did.** Andy's reasoning, "Nobody has white wool, so I'll go find a sheep." (L843), and bob's, "I'll go look for sheep to get white wool." (L901), both follow from the white-wool belief. Jill dropped the belief only when given a concrete error. She then switched at once: "Dye needs black wool in this version" (L2208).

## Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | False or phantom requirement: white wool (untested belief) | costly | agent | all six | ~3.5 min of critical path (dye ready +00:32, crafted +04:07); 7 sheep attacks; two hunts of 80+ blocks | L200, L342, L452, L908, L2200, L2208 |
| 2 | Hold-and-wait: dye holder locked in a conversation with an absent partner | costly | both | jill, alex, andy | 2:36 in conversation (+01:02 to +03:38); 12 messages turned away | L760, L784, L920, L1395, L1560, L1790, L2056, L2248 |
| 3 | No single owner / pool never converges | costly | agent | jill, bob, sam, kate, andy | white wool moved andy→bob→sam, away from the dye | L1307, L1474, L1524, L1579, L1610 |
| 4 | Turned-away messages re-sent | costly | both | all | 55 turn-aways; andy's forward-the-dye request to jill turned away 4 times | L233-L253, L302-L328, L1395, L1560, L1790, L2056 |
| 5 | Stale second-hand information | minor | agent | andy, bob | wrong routing advice; bob's memory attributes his own wool to andy | L1779, L1984, L2048, L2306 |
| 6 | Echoed a partner's request as own (false item claim) | near-miss | both | alex, kate, andy | andy told bob that dye was coming from alex, who had none | L1294, L2248-L2254, L2292, L2397, L2513 |
| 7 | Unnoticed pickup | minor | both | sam, alex | alex made a second 88-block hunt; sam did not know he held white wool for 80 s | L973, L1026, L1086, L1343 |
| 8 | Checked before the hand-over landed | minor | both | jill, alex | ~15 s plus ~8 s of re-checking, and alex called back | L1942, L1963, L1997, L2078, L2166, L2373, L2416, L2449 |
| 9 | Futile search for dye sources | minor | agent | kate, sam, bob | 10 failed flower searches; off the critical path | L612, L697, L1697-L1708, L1907, L1966, L2286 |
| 10 | Reply sent outside a conversation | minor | both | jill, bob, andy, sam, kate, alex | 10 replies lost (system notice followed) | L407, L904, L1536, L1688, L1858 |
| 11 | Gave to self | minor | agent | jill | ~3 s, one wasted call | L257, L266 |
| 12 | Advertised command rejected (!endConversation) | minor | harness | sam, alex | 3 wasted calls | L1306, L2350, L2440 |

**1. False or phantom requirement: white wool (untested belief).** The opening message set the belief: "Purple wool needs white wool plus purple dye, or blue + red dye." (L200). Jill repeated it after crafting the dye, "We still need white wool, so I'll ask the others." (L342). Bob dismissed the ingredient he held, "Black wool won't help purple, we need white wool plus purple dye." (L452). So did sam after getting a second black wool: "Black wool won't help for purple, so I'll look for another sheep." (L908). Nobody tested the belief, either with a trial craft or with !getCraftingPlan (available to jill, bob, kate and sam). It was overturned only when jill tried to craft with white wool: "You do not have the resources to craft a purple_wool. It requires: purple_dye: 1, black_wool: 1." (L2200). The belief was wrong twice over. Black wool was enough, and white wool did not work at all here (L2164-L2166 inventory, then L2200). Even at +03:46 bob still wrote "I have black wool but purple wool needs white wool plus purple dye. Andy has white wool." (L2306).

**2. Hold-and-wait.** Alex promised jill wool at +01:02 (L760). Jill answered "I'll wait here with the purple dye." (L784) and stayed in that conversation, renewing it with !stay, until alex delivered at +03:09 and the conversation ended at +03:38 (L2248). Meanwhile she turned away andy's requests to forward the dye to bob, who from +02:11 held black wool plus white wool (L1359): "jill busy: in a conversation with alex, turned away a message from andy" (L1395, also L1560, L1790, L2056). The turn-away rule is harness behaviour. Keeping a conversation open while the partner walked 88 blocks away was the agents' choice.

**3. No single owner / pool never converges.** Four agents claimed the crafter role for themselves: bob, "I'll craft the purple wool right away." (L1307); sam, "I'll hold it and craft once dye turns up." (L1610); kate, "Can you ask Bob to send the white wool to me?" (L1579); and jill, who held the dye. Bob asked sam for dye instead of jill: "Sam, do you have purple dye or blue and red dye?" (L1458). He then gave his white wool to sam, who had no dye (L1524, L1604). The wool and the dye ended up with different agents until alex's separate delivery.

**4. Turned-away messages re-sent.** There were 55 turn-aways in total. In the first 20 s, all four outside agents tried andy and then jill and were turned away twice (L233-L253, L302-L328). Andy kept asking jill to forward the dye, e.g. "Jill, Bob has the white wool. Can you send him your 2 purple dye so he can craft purple wool?" (L1551). Every attempt was turned away (L1395, L1560, L1790, L2056).

**5. Stale second-hand information.** Andy told sam "Hold on to that wool, Bob's got the white one." (L1779, +02:54), 16 s after bob had given that wool to sam (L1604). At +03:14 andy still told jill that bob "has the white wool and 1 black wool ready" (L2048). Bob's memory swapped owners: "Andy has 1 black + 1 white wool." (L1984, repeated at L2207).

**6. Echoed a partner's request as own.** Alex received jill's last few replies bundled in a "Conversation with jill ended with message" notice, raw commands included (L2248-L2254). He then broadcast "Anyone have black_wool? I've got purple dye and need one to make purple_wool." (L2292). Alex had only mutton (L2099). He repeated the claim, "Bob, Andy says you have black_wool. I have 2 purple dye." (L2513), and andy passed it on: "Alex is sending his purple dye to Bob, so Bob can finish the purple wool." (L2397). Kate did the same at L1294: she sent sam's exact message "Anyone have white wool or dye? Need purple dye for purple wool." (sam's original at L1273, bundled to kate at L1287-L1291). This was a near-miss: bob could have waited for dye that did not exist, but jill pulled the black wool first.

**7. Unnoticed pickup.** Alex's kill reported "Picked up 0 items." (L973). Sam's item collecting took the drop: "Picked up 2 items (1 mutton, 1 white_wool)." (L1026). Sam then said "I've only got black wool and mutton so far." (L1086), and alex said "Killed it but got nothing." (L1343) before starting another hunt that ended 88 blocks out (L1632). (The white wool was useless anyway; see mode 1.)

**8. Checked before the hand-over landed.** Jill's !inventory (L1942) ran just before alex's give completed (L1963), and her inventory update arrived at +03:11 (L1985). She concluded "Hmm, the wool's not showing in my inventory. Alex, did the drop go through?" (L1997) and asked "Wool didn't arrive, I'm at 1.5, -60, 2.5. Come back and drop it on me." (L2078). The wool was there on her next check (L2166). The same happened with bob's black wool: jill checked at L2373, then wrote "Bob hasn't dropped the wool yet." (L2416) while bob was still walking (L2484).

**9. Futile search for dye sources.** Kate, bob and sam searched for poppy, dandelion, blue_orchid and cornflower (L612, L667, L697, L1707, L1907, L1966, L2523). None was found, and none was needed: jill had held 2 purple dye since +00:32. The searchers did not know this, because the messages that carried it were turned away.

**10-12. Minor.** Jill replied to bob outside a conversation; "your reply only went to public chat, which agents do not read" (L407, L414), and there were 10 such notices in total. Jill tried to give the blue dye to herself (L257, L266). Sam and alex used `!endConversation`, which the goal prompt advertises ("You can even end current conversation with any agent using endConversation command", in the first system message of bot_jill/histories) and which the harness rejected: "Agent hallucinated command: !endConversation" (L1306, L2350, L2440).

## Harness issues seen in this run
- **Busy turn-aways (55) and discarded replies (13)**, e.g. "received new message while generating, discarding old response" (L387, L518, L1434). The discards cost little here. The turn-aways drove modes 2 and 4.
- **White wool rejected.** Jill held white_wool 1 + purple_dye 2 (L2164-L2166) and `!craftRecipe("purple_wool", 1)` still failed (L2200). Vanilla Minecraft accepts white wool + purple dye. The craft lookup found only the black-wool variant, which is also the variant the failure message lists. Here the listed variant was the right one, and the message is what rescued the run (L2208).
- **Bundled "conversation ended" notices include the partner's raw commands** (L391-L393, L1287-L1291, L2248-L2254). Both copied-message episodes (mode 6) came right after such a notice.
- **The goal text advertises `!endConversation`, but the command is rejected as hallucinated** (L1306, L2350, L2440).
- **The receiver gets no notice when a give lands.** Only the giver sees "jill received white_wool." (L1963). Jill found out by polling her inventory (mode 8).
- No "Failed to give" pickups, no over-consuming multi-craft (all crafts were N=1), and no multi-command replies.

## What decided the outcome
It succeeded because the dye half was solved fast. Andy gave his blue dye within 5 s of being asked (L279 → L336), and jill crafted the dye at +00:32. It also succeeded because jill reacted correctly to the one concrete error message: "Dye needs black wool in this version, so I'm short one." (L2208), followed by "Send me the black wool, Bob." (L2333). From the failed craft to success took 36 s. The biggest cost was the white-wool requirement (mode 1). It kept the black wool and the dye apart for 3.5 minutes and sent five agents after sheep up to 88 blocks away. Jill's long hold in the conversation with alex (mode 2) made it worse. It blocked andy's attempt to bring dye and wool together at bob from +02:14. Bob held black wool all along, so that route would very likely have succeeded on the first craft. The run used 250 of the 500 s.

## Numbers
| metric | value | how counted (grep on agents.log unless noted) |
|---|---|---|
| messages sent | 205 | `sending message to` (260) minus 55 auto "I'm talking to someone else" replies. The digest header's per-agent sum is 187. |
| busy turn-aways | 55 | `turned away a message`. By recipient: jill 16, bob 11, andy 8, alex 7, kate 7, sam 6. The header's "busy auto-replies" sum to 73 and are counted differently. |
| discarded replies | 13 | `discarding old response` (alex 4, kate 4, andy 2, bob 2, sam 1) |
| undelivered replies | 18 | `undelivered message to` (8 superseded, 10 outside a conversation) |
| gives (failed) | 6 (1) | `parsed command … '!givePlayer'`: 5 delivered, 1 self-give; `Failed to give` = 0 |
| crafts (failed) | 3 (1) | `'!craftRecipe'`; `Successfully crafted` = 2; `You do not have the resources` = 1 |
| searches | 25 | searchForEntity 14 (5 found nothing), searchForBlock 11 (0 found) |
| sheep attacks (kills) | 7 (4) | `'!attack'`; `Successfully killed sheep` |
| !stay | 16 | `'!stay'` (jill 6, andy 5, bob 4, kate 1) |
| commands parsed | 175 | `parsed command`. 3 hallucinated (`!endConversation`). |
| model calls | 288 | digest header |
| tokens | 1,095,533 in / 28,212 out / 0 cached | digest header |
| cost | $0.1237 | digest header |

## Model-specific observations (haiku, this run only)
- Replies were short and friendly, with one command each and ~1.1 s latency (alex 2.35 s). There was a lot of churn: 34 empty replies (13 right after a discard) and 3 replies starting with a stray "User" line (L1048, L2317, L2464).
- Agents relied on remembered vanilla recipes and never checked: nobody called !getCraftingPlan, and nobody tried a test craft with the black wool already in hand (L200, L452, L908). The belief changed only on a concrete error message, and then it changed immediately (L2208).
- Agents waited passively: jill renewed `!stay` for about 2 minutes instead of checking with others (L920-L1797), and andy ran `!stay(20)`/`!stay(30)` between retries (L1535, L1675, L1895).
- Agents copied other agents' wording into their own outgoing messages (kate L1294, alex L2292) and kept false beliefs in memory (bob L1984). Self-tracking was weak: sam did not know he held white wool (L1086), and jill read a not-yet-arrived item as a failed give (L1997).
