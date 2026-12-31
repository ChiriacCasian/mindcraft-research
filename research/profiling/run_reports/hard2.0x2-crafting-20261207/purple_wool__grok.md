# purple_wool · grok · 6 agents · successful

Run folder: `hard2.0x2-crafting-20261207/20261207-201601_multiagent_crafting_requires_ctable_purple_wool_1_with_plan__depth_1_num_agents_6_grok-fast+grok-fast+grok-fast+grok-fast+grok-fast+grok-fast` · harness 09def9f50aa1 · 480 s of the 500 s limit · cost $0.1955 · tokens in 1,734,831 / out 33,559 / cached 934,681 (54 % of input) · 645 model calls · average latency 1.34 s (per agent 1.23 to 1.49 s). Each agent made about 107 calls, about 143 s of model wait in 480 s (about 30 %).

## 1. Summary
The team started with everything it needed: andy had blue_dye and the crafting table, jill had red_dye, bob had black_wool. kate made purple_dye at +02:04. The final craft came only at +07:53, 20 s before the timeout. Most of those 5:50 went to hand-overs that failed. A give drops the item at the receiver's feet, and 4 to 5 bots were crowded around andy, whom everyone treated as the crafter. A bystander's item-collecting mode picked the item up in 15 of 27 gives (L752 to L4202). A second cause was a requirement the agents invented: purple wool needs *white* wool. andy and alex had no crafting plan and said this at +00:17 and +00:24 (L284, L338). It spread to the whole team. So bob, who twice held black_wool plus 2 purple_dye (L1761, L2980), never tried to craft and said "Need white wool to craft purple_wool." (L1793). The run was won when andy, who held the table and black_wool, handed the wool to kate (L4316). kate already held the purple_dye, which she had picked up off the ground. andy placed the table (L4381), kate ran !craftable (L4472) and crafted (L4493).

## 2. Task and starting position
- Target: 1 purple_wool. Plan from !getCraftingPlan (L195-198): lapis_lazuli -> blue_dye; beetroot -> red_dye; 1 blue_dye + 1 red_dye -> 2 purple_dye; 1 purple_dye + 1 black_wool -> 1 purple_wool. The task needs a crafting table. andy held one; it was placed at +07:39 (L4381).
- Starting inventories (L111-125): andy blue_dye 1 + crafting_table 1; jill red_dye 1; bob black_wool 1; alex, kate, sam nothing. Nothing was missing: the harness reports `missing items: []`.
- andy and alex were blocked from !getCraftingPlan. Their !searchWiki calls failed (L231, L232).
- What had to be made: purple_dye (kate, L1274), then purple_wool (kate, L4493). lapis and beetroot were never needed. They show as "missing" in the plans because each plan is computed from the asking agent's own inventory (bob L189-191, kate L200-203, sam L220-223).

## 3. Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:12-00:13 | bob, kate, sam | !getCraftingPlan: says lapis_lazuli and beetroot are missing (L189-191, L200-203, L220-223) |
| 00:14 | all | 5 agents try to open a conversation with andy at once. sam gets through; 4 are turned away (L246-276) |
| 00:17 | andy | first mention of white wool: "Need purple dye or white_wool." (L284) |
| 00:24 | alex | "Purple wool needs white wool + purple dye (blue+red dye)" (L338). alex starts sheep searches (L488, L496) |
| 01:01-01:04 | bob -> jill | black_wool given (L641, L652): **hand-over 1 OK** |
| 01:06-01:11 | andy -> kate | blue_dye **fails**: "bob picked up 1." (L752) |
| 01:11-01:14 | jill -> bob | red_dye **fails**: "kate picked up 1." (L793). By luck, kate now holds the red dye |
| 01:13 | kate | offers to be the crafter: "Everyone share to me: lapis, beetroot, black wool. I'll craft." (L761) |
| 01:21-01:23 | bob -> andy | blue_dye returned (L940): OK |
| 01:41-01:45 | andy -> kate | blue_dye (L1112): OK. kate holds red + blue (L1133) |
| 02:04 | kate | !craftRecipe purple_dye -> 2 purple_dye (L1274) |
| 02:12-02:17 | kate -> bob | 2 purple_dye **fail**: "sam picked up 2." (L1388) |
| 02:35-02:44 | jill -> andy, sam -> jill | black_wool and purple_dye both **fail**: bob picks up both (L1562, L1606). bob holds every ingredient (L1655) |
| 02:58-03:07 | bob | !inventory shows black_wool + 2 purple_dye (L1759-1761). bob tries to give the dye to jill: "Need white wool to craft purple_wool." (L1793). The give is interrupted; bob picks the dye up again (L1841) |
| 03:31-03:33 | bob -> andy | black_wool **fails**: sam picks it up (L2115) |
| 04:31-05:34 | everyone -> andy | 7 more gives to andy **fail**: L2646, L2711, L2845, L2966, L3011, L3159, L3196 |
| 05:08 | bob | holds black_wool + 2 purple_dye a second time (L2980). He gives the wool away again (L2983) |
| 06:11-06:17 | bob -> andy | black_wool (L3601): OK. andy holds black_wool + table (L3635) |
| 06:18-06:20 | jill -> andy | 2 purple_dye: the give is interrupted, "got: undefined" (L3668). jill tells andy "Andy I sent 2 purple_dye!" (L3663) |
| 06:18-07:31 | andy | holds wool + table but keeps asking for white wool and lapis (L3705, L4138) |
| 07:19-07:24 | jill -> andy | 2 purple_dye **fail**: "kate picked up 2." (L4202). kate now holds the dye (L4225) |
| 07:31-07:34 | andy -> kate | black_wool (L4316): OK. kate holds purple_dye 2 + black_wool 1 (L4361) |
| 07:38-07:39 | andy | goes to kate (L4351) and places the crafting table (L4381) |
| 07:50-07:56 | kate | !craftable shows purple_wool (L4472). !craftRecipe succeeds (L4493). Task successful (L4531) |

## 4. Behaviour
**Leadership and plan.** No one led for long. kate offered to craft at +01:13 (L761) and did make the dye. From about +02:50 everyone switched to "pool at andy", because andy held the table (L1709: "Send purple_dye + all others here now, I'll craft purple_wool!"). In the raw log, 177 replies match "to andy / to me / pool". andy never held dye and wool at the same time until +07:34, and at that point he gave the wool to kate instead (L4279). sam briefly pushed for pooling at jill (L1471). The written plan says black_wool, but the two agents without a plan (andy, alex) used ordinary-Minecraft knowledge and asked for white wool. jill noticed the plan overstated what was missing ("Plan says need lapis + black wool? But Andy has blue dye already!", L610). No one questioned the white wool. 195 of 521 replies mention white wool or sheep.

**Communication pattern.** Almost every reply ends with a new !startConversation to someone else. So each conversation lasts one message, and the partner gets "Conversation with X ended" with the reply embedded (e.g. L354, L370). With six agents all doing this, the log has 167 "busy ... turned away" lines and 34 replies discarded because a newer message arrived. 15 replies were undelivered: 7 sent outside any conversation, 8 superseded by a newer message. About 82 replies ask "inv? / status?" again, even though every agent ran !inventory (42 calls in total).

**How items moved.** There were 27 !givePlayer calls. 5 succeeded, 15 were picked up by a bystander, 5 were for items the giver did not hold, and 2 were interrupted. Ownership of the purple_dye pair changed 7 times through pickups: kate -> sam (L1388) -> bob (L1606) -> kate (L2646) -> bob (L2845) -> sam (L3159) -> jill (L3477) -> kate (L4202). The black_wool went bob -> jill -> bob -> sam -> alex -> bob -> sam -> bob -> andy -> kate. 11 of the 15 failed gives were aimed at andy. At +04:45 four bots stood within about 2 blocks of him (L2753-2757). Agents read the pickups as theft ("Kate, stop grabbing dye!" L3171; "Bob stole it?" L3284). They never moved apart or picked a receiver who stood alone.

**Searching instead of crafting.** There were 14 !searchForEntity for sheep (alex 9) and 11 !searchForBlock: sheep (invalid), white_wool x2, lapis_ore x5 (sam), and flower / poppy / blue_orchid (kate L4125-4185). Other actions: sam !digDown twice (L4272), !goToSurface 4 times, alex `!setMode("hunting", true)` (L4144). None of it could help: every ingredient was already in the team.

**Why the final hand-over worked.** By +07:24 kate held the purple_dye after a failed give. andy saw it ("Kate now you have black_wool + purple_dye. Craft purple_wool at table?", L4343), walked to her and placed his table. kate checked !craftable before doing anything else (L4468) and crafted. She did not wait for white wool, even though andy asked "Need white wool or lapis too?" (L4394).

## 5. Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | Failed hand-over (bystander pickup in a crowd) | costly (nearly fatal) | both | all six | 15 of 27 gives lost; most of the 5:50 between dye (+02:04) and craft (+07:53) | L752, L793, L1388, L1562, L1606, L2115, L2646, L2711, L2845, L2966, L3011, L3159, L3196, L3477, L4202 |
| 2 | False requirement: white wool | costly | agent | andy, alex first, then everyone | bob did not craft twice; 17 sheep/white-wool searches; 195 replies | L284, L338, L396, L1793, L4138, L4394 |
| 3 | Phantom requirement: lapis/beetroot from an own-inventory plan | minor | both | bob, kate, sam, jill | 5 lapis_ore searches, digDown, 3 flower searches | L189-191, L563-565, L2613, L4125, L4272 |
| 4 | No single owner / pool never converges | costly | agent | all | crafter role went kate -> andy -> (jill, sam) -> kate; gives sent to a hub with no dye | L761, L1471, L1709, L4279, L4343 |
| 5 | Hold-and-wait | costly | agent | bob, andy, jill | bob held all ingredients twice; andy held wool + table 76 s; jill held dye 79 s | L1761, L2980, L3635, L3572, L4136 |
| 6 | Untested belief / false receipt claims | minor | agent | jill, bob, kate, andy, alex | 5 gives of items not held; teammates misled | L993, L1403, L1504, L2362, L2448, L2604, L3663, L4263 |
| 7 | Memory hallucination (coined: memory states items the agent never had) | minor | agent | kate | kate promised white wool she never had | L1093, L1969 |
| 8 | Turned-away messages re-sent / message storm | costly | both | all | 167 turn-aways, 34 discarded replies, 15 undelivered | L246-276, L390, L728, L1427 |
| 9 | Nested-command quoting error (coined: escaped quotes inside a message break the parser) | minor | agent | kate 6, sam 3, andy 2, jill 1 | 12 lost turns | L965, L1897, L1971, L3306, L4285 |
| 10 | Multi-command reply / hallucinated command | minor | agent | bob, sam, andy, kate | 4 "hallucinated" commands; 1 give superseded | L944, L1165, L3416, L4445, L1465, L4287 |
| 11 | Self-retraction | minor | agent | andy | 1 wasted give | L4240, L4263 |
| 12 | Interrupted give (coined: a running give is cut off by the agent's next action) | minor | harness | bob, jill | 2 gives; jill believed she had delivered | L1806, L3668 |
| 13 | Finish at the deadline | near-miss | both | all | finished at 480 of 500 s | L4493, L4531 |

**1. Failed hand-over.** A give walks to the receiver and drops the item. The receiver's own pickup loses to any bystander nearby whose item-collecting mode is on. The harness reports it exactly ("Failed to give black_wool to andy, it was never received: bob picked up 1.", L1562), but agents re-gave toward the same crowd. The pickups were: bob 6, sam 4, kate 3, alex 1, jill 1. Twice the "loss" happened to put an item in a useful place: kate got the red dye (L793) and later the purple dye (L4202). That is how the run was won.

**2. False requirement: white wool.** andy (+00:17): "Need purple dye or white_wool." (L284). alex (+00:24): "Purple wool needs white wool + purple dye (blue+red dye)" (L338), and "Black wool useless - need white wool + purple dye." (L396). Neither had a crafting plan. The plans that bob, kate and sam already had said black_wool (L198). bob had both ingredients in hand (L1759-1761) and still wrote "Need white wool to craft purple_wool." (L1793). andy at +07:17, with wool and table: "Need for purple dye + white wool. I have table & black wool." (L4138).

**3. Phantom requirement: lapis/beetroot.** Each plan treats teammates' dyes as missing ("- 1 lapis_lazuli", "- 1 beetroot", L190-191). sam spent his last minutes on lapis: "!searchForBlock("lapis_ore", 128)" five times, then !digDown (L4272). kate looked for dye flowers (L4125 "Invalid block type: flower.", L4155, L4185).

**4. No single owner.** kate: "Everyone share to me ... I'll craft." (L761). andy: "Send purple_dye + all others here now, I'll craft purple_wool!" (L1709). sam: "Andy/Kate send dyes to Jill." (L1471). andy then gave his wool away to kate (L4279). With no fixed owner, items went to whoever was named last.

**5. Hold-and-wait.** bob held black_wool + 2 purple_dye at +02:44 to +03:00 (L1655, L1761) and again at +05:08 (L2980). Both times he gave pieces away instead of running !craftable. andy held black_wool + table from +06:18 (L3635) to +07:34. All the while he asked others for "white_wool, lapis, blue dye, beetroot" (L3705). Meanwhile jill held 2 purple_dye (L3572, L4136).

**6. Untested belief / false receipt claims.** bob: "Kate just gave me 2 purple_dye!" (L1403), but his inventory was "Nothing" (L1456). jill: "Got red_dye! !inventory" (L1504), while her inventory showed only black_wool (L1510). jill: "Got black_wool! Andy, get blue_dye and table ready." (L2448), with an empty inventory (L2292). jill: "Andy I sent 2 purple_dye!" (L3663), but the give was interrupted (L3668). Five gives failed with "You do not have any ... to discard" (L993, L1754, L2362, L2604, L4263).

**7. Memory hallucination.** kate's memory from +01:41: "Kate got white wool,lapis,bonemeal." (L1093). She held only red_dye (L1104). It persisted (L1167, L1494), and she acted on it: "White_wool from me soon." (L1969).

**8. Turned-away messages re-sent.** In the first second five agents opened a conversation with andy, and four were turned away (L246-258). Over the whole run there were 167 turn-aways, and messages were re-sent to the same busy agents. Replies outside a conversation were lost: "you were not in a conversation with bob, so your reply only went to public chat" (L728).

**9. Nested-command quoting error.** kate put a command with escaped quotes inside a message: `!startConversation("bob", "!goToPlayer(\"andy\", 3) Pass purple_dye ...")`. The result was "Command !startConversation was given 0 args, but requires 2 args." (L1897). She repeated it five more times (L1923, L1971, L1982, L2006, L2035).

**10. Multi-command reply.** bob: "!endConversation("andy") !startConversation(...)" led to "Agent hallucinated command: !endConversation" (L944). sam (L1165) and andy (L4445) did the same, and andy also tried "!nearbyEntities" (L3416). kate put her give after a !startConversation, so it never ran (L1465). kate's later reply "Got it Andy. !givePlayer("andy", "purple_dye", 1)" was "superseded by a newer message from andy (reply not sent, !givePlayer not run)" (L4287).

**11. Self-retraction.** andy: "!givePlayer("kate", "purple_dye", 1) no, you give me: wait, pass it over Kate!" (L4240). The command ran anyway: "You do not have any purple_dye to discard." (L4263).

**12. Interrupted give.** bob's give to jill ended "Action ended: action:givePlayer after 3.0s, interrupted" when kate's message arrived. It returned "got: undefined" (L1806), and bob picked the dye up again (L1841). jill's give was cut off by her own self-prompt's next command 2.5 s later (raw lines 3612-3668). She then reported the delivery as done (L3663).

**13. Finish at the deadline.** The craft landed at +07:53 and the task ended at 480 s, with 20 s left. One more failed give would have cost the run.

## 6. Harness issues seen in this run
- **Give = drop + pickup race.** Bystanders with item_collecting on take the items (15 times). The harness reports who took them, but nothing stops it from happening.
- **Running give interrupted** by an incoming message (bob, L1806) or by the agent's own restarted self-prompt (jill, L3668). The result is only "got: undefined", with no reason given.
- **Crafting plan computed from one agent's own inventory**: lapis and beetroot show as missing although teammates held the dyes (L189-191, L563-565).
- **!searchWiki useless**: all 6 calls returned "was not found on the Minecraft Wiki" (L231, L4118).
- **Silent multi-command handling** (09def9f50aa1): extra commands are dropped without notice (L1465). "!endConversation" as the first command is reported as hallucinated (L944).
- **Unclear: the final inventory line** shows `{"purple_dye":-2,"black_wool":-1},"now":{}` (L4508) right after "Successfully crafted purple_wool, you now have 1 purple_wool." (L4493). One possibility is a snapshot taken during task teardown. The run is too short to tell.

## 7. What decided the outcome
**What made it work.** All ingredients and the table were in the team from the start. kate made the dye early (L1274), and two lucky pickups put both dyes and later the purple_dye with kate (L793, L4202). At the end andy dropped the white-wool demand long enough to give kate the black_wool and place the table (L4316, L4381). kate checked !craftable instead of waiting for white wool (L4468) and crafted at +07:53.

**What cost the most time:**
1. 15 hand-overs lost to bystander pickup, 11 of them aimed at andy in a crowd.
2. The invented white-wool requirement. It stopped bob from crafting while he held everything (+02:44 and +05:08), and it sent 17 searches after sheep and white wool.
3. No fixed crafter, so items were sent to andy, who never held the dye.
4. The communication storm (167 turn-aways, 34 discarded replies), which slowed every correction.

## 8. Numbers
| metric | value | how counted (raw agents.log) |
|---|---|---|
| messages sent | 422 (673 including auto end/busy replies) | `sending message to` lines without `(auto)`; header per-agent sum 66+67+68+82+80+59 |
| busy turn-aways | 167 (header "busy auto-replies": 251) | `turned away a message` |
| discarded replies | 34 | `discarding old response` |
| undelivered replies | 15 (7 public chat, 8 superseded) | `undelivered message to` |
| gives | 27: 5 OK, 15 failed by pickup, 5 item not held, 2 interrupted | `Agent executed: !givePlayer`; `Failed to give`; `<name> received <item>.`; `You do not have any`; `got: undefined` |
| crafts | 2 OK, 0 failed | `Successfully crafted`; `You do not have the resources` = 0 |
| searches | 14 searchForEntity (sheep), 11 searchForBlock, 6 searchWiki | `Agent executed: !searchFor...` / `!searchWiki` |
| other actions | 42 !inventory, 7 !craftable, 9 !getCraftingPlan, 4 !goToSurface, 1 !digDown | `Agent executed: !<cmd> ` |
| !stay / waiting commands | 0 | no `!stay` in log |
| malformed / hallucinated commands | 12 "given 0 args", 4 hallucinated | `was given 0 args`; `Agent hallucinated command` |
| model calls | 645 (andy 111, jill 111, bob 101, alex 106, kate 115, sam 101) | digest header |
| tokens | in 1,734,831 / out 33,559 / cached 934,681 | digest header |
| cost | $0.1955 (about $0.031-0.035 per agent) | digest header |

## 9. Model-specific observations (one run, grok)
- Very short, fast turns: about 52 output tokens per call and 1.34 s latency. 90 replies were empty (mostly replies discarded and then re-generated). About 107 calls per agent in 8 minutes.
- Almost every reply ends with a new !startConversation, so each conversation lasts one message. Every agent did this, and it kept the busy/turn-away storm going all run.
- The two agents without a plan relied on what Minecraft usually needs (white wool) rather than on the plan teammates had. The belief then spread to agents who held the correct plan (bob L1793, kate L878).
- Agents announced actions as done before checking (L1403, L1504, L2448, L3663). They also wrote things into memory that the inventory contradicts (kate L1093).
- Commands were nested inside message strings with escaped quotes (12 parse failures). Several replies started with !endConversation.
- Agents read the pickups as theft ("stole", "stop grabbing") instead of seeing that they were standing in a crowd (L3171, L3284, L3417).
- Positive: once kate held both ingredients she checked !craftable and crafted at once (L4468-4493). She did the same for the dye (L1152, L1274).
