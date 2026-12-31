# spectral_arrow · deepseek · 6 agents · timeout

Run folder: `hard2.0x2-crafting-20261207/20261207-202852_multiagent_crafting_requires_ctable_spectral_arrow_1_with_plan__depth_1_num_agents_6_deepseek-flash+…(x6)` · harness 09def9f50aa1 · 505 s (timeout at +08:22, L4191) · score 0 · cost $0.2763 · tokens in 1,646,755 / out 27,145 / cached 295,168 (18 % of input cached) · 622 model calls · average latency 1.67 s per call, weighted by calls (by agent: sam 1.21 s to kate 2.53 s). Model time adds up to about 1,036 s across 3,030 agent-seconds, so agents spent about 34 % of the run waiting on the model.

## Summary
The team had every ingredient from the start, exactly enough: four glowstone dust, a flint, a stick, a feather and a crafting table. bob became the crafter almost by accident. He got the flint (+01:13), the stick (+01:44) and the table (+02:24), and crafted 4 arrows at +03:05 (L1600). From then on he only needed andy's and kate's glowstone dust, but the run spent its last 5 min 14 s without that hand-over. kate walked 100+ blocks away to look for wood and her give failed with "Could not find bob." (L2204). andy's give at +06:17 was picked up by jill's item-collecting mode (L3103). Busy turn-aways (159) kept bob from reaching the holders. Three things kept the team from noticing: false beliefs about receipts ("Kate gave me 1 dust!", L2273; "Now I have 3 dust", L3150), a wrong recipe count ("1 glowstone per spectral arrow", L1067), and invented requirements (oak logs, gravel, "a bow"). Instead the team ran 66 searches for wood and gravel, and none found anything.

## Task and starting position
- Target: 1 spectral_arrow, crafting table required, no missing items (digest L3).
- Recipe tree from jill's plan (L281-L282): `1 flint + 1 stick + 1 feather -> 4 arrow`, then `4 glowstone_dust + 1 arrow -> 2 spectral_arrow`. Both steps need a crafting table (L961: "Crafting arrow requires a crafting table.").
- Starting inventories (L111-L127): andy glowstone 1, flint 1, crafting_table 1 · jill glowstone 1, stick 1 · bob glowstone 1, feather 1 · kate glowstone 1 · alex and sam empty. !getCraftingPlan was blocked for andy and alex.
- The pool held exactly 4 glowstone dust, so every one of them had to reach the crafter. Nothing had to be gathered.
- The plans were computed from each agent's own inventory. jill's plan (L274-L277) listed 3 glowstone, flint and feather. kate's (L449-L461) and bob's (L538-L549) also listed `1 oak_log -> planks -> stick`, because neither of them held jill's stick. This seeded the wood hunt.

## Timeline
| +mm:ss | agent | event |
|---|---|---|
| +00:10 | all | 5 of 6 agents open by messaging andy (L198-L208). andy turns kate away (L212) and his first reply is discarded (L218) |
| +00:16 | jill | First crafting plan (L270-L282) |
| +00:38 / +00:48 | kate, bob | Plans that include an oak_log (L452, L541). kate's first oak_log search finds nothing (L588-L593) |
| +00:57 | alex | Correct census: "We need total: 4 glowstone dust (we have 4 across everyone)" (L611). Nobody acts on it |
| +01:09-01:15 | andy→bob | flint delivered (L681, L714, L728) |
| +01:15 | bob | Arrow craft fails. He believed he had "a stick from Jill" (L729, L736) |
| +01:40-01:44 | jill→bob | stick delivered (L912, L940, L947) |
| +01:45 | bob | Arrow craft fails for lack of a crafting table (L961). He searches for a table and logs (L981-L1036) |
| +01:59 | andy | Wrong recipe count: "We need 1 glowstone per spectral arrow actually." (L1067). sam adopts it (L1094) |
| +02:13-02:15 | andy→bob | Table give fails: "jill picked up 1." (L1153, L1176). andy then fails to craft a new table (L1196) |
| +02:24 | jill→bob | Table delivered (L1268, L1296). bob asks jill for it 2 s later (L1287) and checks his inventory at +02:33 (L1338-L1344) |
| +02:37-02:40 | bob | Places the table (L1372), then calls !getCraftingPlan instead of crafting the arrow (L1378-L1388) |
| +02:43-02:46 | jill→bob | Glowstone give fails: "alex picked up 1." (L1410, L1438) |
| +02:58-03:02 | alex→bob | Gives that glowstone to bob (L1532, L1559). bob now holds 2 (L1566) |
| +03:03 | kate | Leaves with her glowstone for (100,-60,100) (L1571) and later (150,-60,150) (L2042) |
| +03:05 | bob | "Successfully crafted arrow, you now have 4 arrow." (L1600). This is the last successful step of the run |
| +03:08 | bob | Inventory: 4 arrows, 2 glowstone (L1612-L1614). Only andy's and kate's glowstone are missing |
| +04:20 | kate | Give to bob: "Could not find bob." (L2204). bob still says "Kate gave me 1 dust! Now just need 1 more." (L2273) |
| +04:31 | kate | Give to jill: "Could not find jill." (L2294). jill still says "Thanks for the dust Kate!" (L2393) |
| +05:05 | sam | Invents a requirement: "need wood for a bow" (L2543). bob (L2909) and kate (L2970) adopt it |
| +06:11-06:17 | andy→bob | Glowstone give fails: "jill picked up 1." (L3050, L3103, L3129) |
| +06:20 | bob | Says "Now I have 3 dust." (L3150) while his plan says 2 glowstone are missing (L3153-L3155) |
| +07:11 | bob | Plan for 4 arrows: missing 6 glowstone (L3565-L3569). bob: "I've only got 3 dust and 4 arrows." (L3596) |
| +07:30-08:20 | andy, jill, bob, alex | Go to the surface to "chop trees". andy says "I see oak nearby, I'll start." (L3915) and collects 0 (L3923) |
| +08:22 | — | Timeout (L4191). bob holds 4 arrows and 2 glowstone, jill 1 glowstone (L3165), kate 1 glowstone (L3077) |

## Behaviour
- **Leadership and plan.** Nobody led. The goal prompt tells every agent to "talk to all the agents using startConversation command … instead of talking to just one agent" (bot_bob/memory.json, self_prompt), and all six did. They polled everyone for inventories for the first minute (L198-L611). bob became the crafter by asking andy for flint (L672). alex kept asking to be the crafter himself: for jill's stick and glowstone (L666), for bob's feather and glowstone (L834), and later asked kate to "collect everyone's glowstone dust and craft" (L785). Most of these requests were turned away, so bob stayed the crafter by default.
- **Communication.** Agents put 253 !startConversation calls in their replies, and 159 of them were turned away because the target was busy. Every agent was turned away 21-32 times. Inventory questions repeated all run long. bob asked sam for glowstone at least seven times (L800, L1632, L1957, L2332, L2579, L3274, L3598), although sam had said "I've got nothing in my inventory right now" at L416. bob checked his own inventory only three times in total, and the last check was at +03:08 (L1611).
- **Item movement.** Of 10 gives, 4 arrived: flint, stick, table (on the second try) and one glowstone (on the second try). Three were picked up by a bystander (L1176, L1438, L3103), two failed because the target was out of range (L2204, L2294), and one was for an item the giver did not have: andy tried to give oak_log (L1462, L1493).
- **Crafting.** Only bob crafted, and he did it once (arrow x4, L1600). He had the table placed at +02:37 but first called a plan and asked for glowstone, and crafted the arrow 25 s later.
- **Searching.** The team ran 59 !searchForBlock and 7 !collectBlocks calls, and every one came back empty: the map is treeless, gravel-free plains. 46 of the 66 came after the arrows already existed. By agent: alex 16, sam 14, kate 11, jill 8, andy 6, bob 4. The reasons the agents gave were all false: "Let me find some gravel for flint first" (alex L872, when the flint was already with bob), "I need 4 oak planks" (bob L1010, while andy held a table), and "We need planks for a bow" (sam L2802).
- **Why the glowstone never arrived.**
  - andy said at +03:22 "I've got 1 glowstone dust on me. Who needs it?" (L1713), but he was talking with sam about wood. bob's attempts to reach him were turned away (L1754, L2277, L2453), and so were andy's attempts to reach bob (L1868, L2672). They connected only at +06:07 (L3030).
  - kate believed the missing items were "2 more glowstone, 1 flint, 1 feather, 1 log" (memory L1279) and went off to find trees.
  - jill picked up andy's dust and then said "That's enough glowstone. We still need wood for a bow" (L3382). She went looking for wood instead of passing the dust on.

## Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | Pool never converges: the last 2 glowstone never reach the crafter | fatal | both | bob, andy, kate, jill | 314 s (+03:08 to +08:22) | L1614, L1713, L2204, L3103, L3382 |
| 2 | False or phantom requirement (oak_log, gravel/flint, bow, a second table) | fatal | both | all | 66 empty searches, kate 160+ blocks away | L452, L541, L872, L1010, L2543, L2970 |
| 3 | Failed hand-over (bystander pickup, target out of range) | costly | both | andy, jill, kate, alex | 5 of 10 gives. The last chance was lost at +06:17 | L1176, L1438, L2204, L2294, L3103 |
| 4 | Untested belief that a give arrived | costly | agent | bob, jill | bob counted 3 dust from +06:20 to the end | L729, L2273, L2393, L3150, L3328 |
| 5 | Recipe miscount | costly | agent | andy, sam, bob, alex | Wrong targets (1, 3 or 6 dust) | L1067, L1094, L2236, L3596, L1684 |
| 6 | Futile search | costly | agent | all | 66 calls, 0 found. kate and alex walked off | L593, L950, L1571, L2634, L3923 |
| 7 | Carrier walks off (coined: a holder of a needed item leaves the base) | costly | agent | kate | Her glowstone stayed out of reach for 5 min | L1571, L1765, L2042, L2204 |
| 8 | Turned-away messages re-sent | costly | harness | all | 159 turn-aways, 44 discarded replies | L212, L1754, L2277, L2453, L3225 |
| 9 | Asking instead of tracking | costly | agent | bob, all | Repeated inventory polls, 3 !inventory calls in total | L800, L1632, L2579, L3598 |
| 10 | Stale second-hand information | minor | agent | sam, alex, andy | Wrong holder maps kept in memory | L1861, L2575, L3690 |
| 11 | Fabricated observation (coined: the agent reports seeing something that is not there) | minor | agent | andy, jill | Group trip to trees that do not exist | L3915, L4053, L2061 |
| 12 | Missed craft opportunity (table placed, arrow not crafted) | minor | agent | bob | 25 s | L1372, L1378, L1600 |
| 13 | Malformed command / multi-command reply | minor | both | alex, sam, jill, bob, andy | 7 commands not run | L445, L612, L2119, L2766, L3383, L3385, L3692 |
| 14 | Near-miss: table and first glowstone recovered after bystander pickup | near-miss | harness | jill, alex | about 10-15 s each | L1176→L1268, L1438→L1559 |

**1. Pool never converges.** From +03:08 bob had "- arrow: 4" and "- glowstone_dust: 2" (L1613-L1614), so two gives would have finished the task. andy offered his dust to no one in particular: "I've got 1 glowstone dust on me. Who needs it?" (L1713). He and bob did not connect until +06:07, and his give at +06:17 failed. kate's dust never left her inventory. jill's dust, picked up at +06:18, stayed with her because she believed "That's enough glowstone." (L3382). Each agent held a different count, so nobody worked out that exactly two dust were missing and who held them.

**2. False or phantom requirement.** bob's and kate's plans included an oak_log only because they lacked jill's stick (L452, L541). This is the harness behaviour where the plan is computed from one agent's inventory. The wood hunt began with kate at +00:42 and grew after the table detour, when bob said "I need 4 oak planks." (L1010) and andy tried to craft another table (L1196). After the arrows existed, sam added a requirement: "We're trying to craft spectral arrows, need wood for a bow." (L2543). bob repeated "So we need 1 more glowstone dust total, plus a bow." (L2909) and kate "Now we just need the wood for a bow." (L2970). alex hunted gravel for a flint that had already been used up (L872).

**3. Failed hand-over.** Three drops were picked up by a bystander's item-collecting mode: "Failed to give crafting_table to bob, it was never received: jill picked up 1." (L1176), "…glowstone_dust to bob, it was never received: alex picked up 1." (L1438), and "…glowstone_dust to bob, it was never received: jill picked up 1." (L3103). The last of these cost the run its final chance. kate gave from about 160 blocks away and got "Could not find bob." (L2204), then "Could not find jill." (L2294).

**4. Untested belief.** bob first tried to craft with a stick he did not have yet: "Now I have flint, feather, and a stick from Jill." (L729). After kate's failed give he still said "Kate gave me 1 dust! Now just need 1 more." (L2273). He seems to have read the `!givePlayer` text in her message as a delivery and missed "Bob’s not near me". After andy's failed give he said "Got it, thanks Andy! Now I have 3 dust." (L3150), while the plan in the same second said "- 2 glowstone_dust" missing (L3155). jill thanked kate for dust that never arrived (L2393).

**5. Recipe miscount.** andy said "We need 1 glowstone per spectral arrow actually." (L1067), and sam repeated "we need just 1 glowstone dust per spectral arrow" (L1094). andy later said "We also need 3 more glowstone for 2 arrows though" (L2236). bob asked for a plan for 4 spectral arrows and concluded "need 6 more glowstone dust and 2 arrows" (L3596), so he set himself a larger target than the task.

**6. Futile search.** All 58 searches that ran returned "Could not find any …". The 59th was rejected with "Param 'search_range' must be an element of [10, 128]." (L2634). kate called the map "This plains is a desert for wood." (L1571) and still kept searching until the end (L4123).

**7. Carrier walks off.** kate said "I'll move further out and try again. !goToCoordinates(100, -60, 100, 3)" (L1571), reached it at +03:28 (L1765), and moved again to (150,-60,150) (L2042). She was the only holder of the fourth glowstone, so her give failed at +04:20 (L2204).

**8. Turned-away messages re-sent.** 159 messages were turned away, for example "busy: in a conversation with sam, turned away a message from bob" (L2453), and 44 replies were discarded. bob needed three attempts to reach andy (L1754, L2277, L2453) and was turned away by jill twice when asking for her dust (L3225, L3531).

**9. Asking instead of tracking.** bob asked sam for glowstone at least seven times, for example "Sam, still need 2 glowstone dust for spectral arrows. You got any?" (L1957). sam had been empty since the start. Agents rarely checked their own inventories: only three !inventory calls in the whole run.

**10. Stale second-hand information.** At +03:40 alex's memory still said "Bob still needs flint, stick. Feather?" (L1861), 35 s after the arrows were made. andy wrote "had 1, Jill had 1 but Alex took it" (L2575) about dust that alex had already passed to bob. sam kept "Need glowstone (Bob 2, Andy 1, Jill 1)" (L3690) after andy's dust had gone to jill.

**11. Fabricated observation.** andy said "No wood yet, let's chop some trees. I see oak nearby, I'll start." (L3915) and "There's some trees here! Let me chop." (L4053), and both collections got 0. jill produced a narrative line, "…the sounds of a bow being drawn and a spectral arrow being loosed" (L2061), which was discarded.

**12. Missed craft opportunity.** bob said "I've got the table! Let me place it and craft the spectral arrow." (L1358), placed it (L1372), then ran !getCraftingPlan and went after glowstone (L1398). He crafted the arrow at +03:05.

**13. Malformed command / multi-command reply.** alex wrote `!endConversation("jill") !startConversation(...)`, and the log shows "Agent hallucinated command: !endConversation" (L445). Neither command ran. Four replies had a space before `)` or a missing `)` and got "was given 0 args" (L2766, L3383, L3385, L3692). andy's `!stay` without an argument failed the same way (L2119).

## Harness issues seen in this run
- Busy turn-aways and discarded replies: 159 turn-aways and 44 discards. 21 replies were not delivered: 14 superseded by a newer message (for example L1456) and 7 sent outside a conversation (for example L1231).
- Bystander item collecting took 3 of 10 gives (L1176, L1438, L3103). The last one decided the run.
- The crafting plan is computed from one agent's own inventory, so the oak_log in L452 and L541 looked missing although jill held the stick.
- The goal prompt contradicts the command list. The self-prompt says "You can even end current conversation with any agent using endConversation command" (bot_bob/memory.json), but the command is rejected as hallucinated (L445, L612). Current `src/agent/tasks/tasks.js:294` blocks `!endConversation` when a starting conversation is set.
- The command parser rejects `"…" )` (a space before the parenthesis) as 0 args (L2766, L3385, L3692).
- Harness 09def9f50aa1 does not tell the agent which extra commands did not run. The log has 0 "commands not run" lines, and the one multi-command reply (L444) failed silently apart from the hallucination note.

## What decided the outcome
1. andy held the crafting table from the start, but nobody routed it to bob until +02:13. The detour (L961 to L1372) and andy's failed attempt to craft a new table (L1196) made "wood" look like a real need. The plans had already listed an oak_log (L452, L541).
2. The arrows existed at +03:05 (L1600), and from that point 2 glowstone were missing, held by andy and kate.
3. kate had left with her dust at +03:03 to look for wood (L1571), so her give failed (L2204). bob believed it had worked (L2273) and from then on asked for only 1 more.
4. andy's dust was offered to no one in particular (L1713). Turn-aways kept him and bob apart until +06:07, and when he finally gave it, jill's item-collecting mode took it (L3103).
5. jill believed the glowstone was sufficient (L3382), the "bow" requirement had spread (L2543, L2909, L2970), and bob counted 3 dust (L3150, L3328). So the last 2 minutes went to a tree hunt on a map with no trees, until the timeout (L4191).

## Numbers
| metric | value | how counted (grep on agents.log) |
|---|---|---|
| messages sent | 425 by agents + 226 busy auto-replies = 651 | header per-agent "msgs sent" sum, and `-c 'sending message'` = 651 |
| !startConversation in replies | 253 | `'full response to'` lines containing `!startConversation(` |
| busy turn-aways | 159 | `-c 'turned away a message'` |
| discarded replies / undelivered | 44 / 21 | `'discarding old response'` / `'undelivered message to'` (14 superseded, 7 public chat) |
| empty replies | 76 | `"no response"` lines |
| gives (failed) | 10 (6) | `'!givePlayer and got'`. Failures: 3 `'Failed to give'`, 2 `'Could not find bob/jill'`, 1 `'to discard'` |
| crafts (failed) | 4 (3) | `'!craftRecipe and got'`. Failures: 2 `'You do not have the resources'`, 1 `'requires a crafting table'`. 0 spectral_arrow crafts |
| searches | 59 searchForBlock + 7 collectBlocks, 0 found | `'!searchForBlock and got'`, `'Could not find any'` = 58, `'Collected 0'` = 7 |
| !getCraftingPlan / !inventory / !viewChest | 7 / 3 / 2 | `'… and got'` lines |
| !stay or waiting | 2 !stay (1 malformed, the other ran about 4 s) | `-nF '!stay'` |
| model calls | 622 | digest header |
| tokens | in 1,646,755 · out 27,145 · cached 295,168 | digest header |
| cost | $0.2763 | digest header |

## Model-specific observations (deepseek, this run only)
- Replies were very short: about 44 output tokens per call (27,145 / 622). The agents chatted a lot and used few tool calls.
- Agents often claimed a delivery or count without checking: bob (L2273, L3150, L3328) and jill (L2393). bob's own inventory and plan contradicted him in the same second (L3155).
- Agents made up facts and requirements: the "bow" (L2543), "gravel for flint" (L872), trees that are not there (L3915, L4053), and a narrated scene (L2061).
- Recipe arithmetic was unreliable across agents (L1067, L2236, L3596), even though the plan text in their context was correct (L282).
- Formatting slips broke commands: a space before `)` (L2766, L3385, L3692), a missing `)` (L3383), and `!stay` with no argument (L2119).
- When a plan stalled, agents fell back to physical search and long walks (kate L1571, alex L2695, L4031) rather than re-checking holdings with !inventory.
- 76 replies came back empty, 44 of them right after a discarded reply.
