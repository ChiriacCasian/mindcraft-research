# gray_wool · gpt-luna · 6 agents · successful

## 1. Header
Run folder `hard2.0x2-crafting-20261207/20261207-195321_multiagent_crafting_requires_ctable_gray_wool_1_with_plan__depth_2_num_agents_6_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna` · harness 09def9f50aa1 · success at +05:01 (305 s of 500 s) · cost $0.0695 · tokens in 751,473 / out 40,146 / cached 285,643 (38% of input) · 284 model calls · avg latency per agent: andy 2.55 s, jill 2.87, bob 2.67, alex 2.36, kate 5.04, sam 3.17 (about 3.1 s weighted).

## 2. Summary
The three raw ingredients (ink_sac, bone_meal, black_wool) sat with three different agents. sam fetched the crafting plan at +00:44 and collected all three by +02:54 (L1226). By +03:15 sam held 2 gray_dye and the black_wool, which is everything the final recipe needs (L1391). The team, though, believed gray wool had to be dyed from **white** wool. bob voiced this first (L371), andy repeated it (L506), and jill stated it outright (L910). sam had the plan, said "We don't need white wool" (L876), and then gave in to jill (L972). So sam sat on the finished ingredients while alex walked to a sheep and carried a white_wool to jill. sam then moved the gray_dye to jill, with one failed give. jill's craft with white wool failed (L1923), and the failure message named black_wool. sam passed the black_wool over and jill crafted the target at +05:01. The phantom white-wool requirement cost about 104 s, and 81 busy turn-aways slowed every hand-over.

## 3. Task and starting position
- Target: 1 gray_wool. The task header says a crafting table is required, but no craft in the run used one. jill crafted the target without a table (L2083-L2091), and andy's crafting_table was never used.
- Ingredient tree, from the plan sam fetched (L453-L464, also bob's L1066-L1077):
  - ink_sac -> black_dye
  - bone_meal -> white_dye
  - black_dye + white_dye -> 2 gray_dye
  - gray_dye + **black_wool** -> gray_wool
- Starting inventories (L111-L125): andy ink_sac 1 + crafting_table 1; jill bone_meal 1; bob black_wool 1; alex, kate and sam empty. andy and alex had !getCraftingPlan blocked.
- Nothing had to be gathered from the world: the starting items covered the whole tree ("missing items: []"). The two white_wool items killed from sheep (alex L1193, andy L1982) were never used.
- Only sam (L451) and bob (L1064, L2017) ever ran !getCraftingPlan. The log does not show whether the other agents' prompts held a plan.

## 4. Timeline
| +mm:ss | agent | event (lines) |
|---|---|---|
| +00:10-00:44 | all | Every agent opens with a "do you have wool / gray dye?" startConversation. 19 turn-aways before any useful exchange (L188-L447). |
| +00:32 | bob | "I only have one black wool, so I’ll need white wool and gray dye to make gray wool." (L371): the white-wool belief appears |
| +00:44 | sam | !getCraftingPlan: the plan uses black_wool (L451-L464) |
| +00:51 | andy | "We still need white wool to make gray wool." (L506) |
| +00:58 | andy | First sheep search: none within 64 blocks (L545-L550) |
| +01:01-01:05 | jill -> sam | bone_meal handed over (L558, L574-L589) |
| +01:25 | sam | "The plan uses the black wool, ink sac, and Jill’s bone meal—no sheep needed." (L698) |
| +01:26-01:48 | alex | Searches for sheep within 128 blocks and walks about 116 blocks out (L712, L816-L819) |
| +01:27-01:31 | bob -> sam | black_wool handed over (L717, L731-L742) |
| +01:44 | sam | Asks andy for the ink sac. andy is busy and turns it away (L805, L812). bob's relay is also turned away (L851, L855). |
| +01:56 | sam | "We don’t need white wool; ... then we dye the black wool." (L876) |
| +02:01 | jill | "...then we’ll dye white wool—not black wool." (L910) |
| +02:11 | sam | Flips and asks alex to find white wool (L972) |
| +02:50 | alex | Kills a sheep and gets 1 white_wool (L1191-L1194) |
| +02:50-02:54 | andy -> sam | ink_sac handed over (L1185, L1205-L1226). sam now holds all 3 raw items. |
| +02:59 | sam | Crafts black_dye (L1252-L1260) |
| +03:08 | sam | gray_dye craft fails because white_dye was never made (L1323-L1330) |
| +03:11 / +03:15 | sam | Crafts white_dye (L1341-L1349), then gray_dye x2 (L1367-L1375). Now holds gray_dye 2 + black_wool 1 (L1391). |
| +03:18 | sam | "Gray dye is ready... we still need some" [white wool] (L1392). sam waits. |
| +03:25-03:58 | alex -> jill | Walks to jill (L1434, L1551) and gives the white_wool (L1580, L1608-L1627) |
| +04:19-04:22 | sam -> jill | gray_dye give fails: "too close" (L1779, L1802) |
| +04:25-04:31 | sam -> jill | sam steps away with moveAway, retries, and the gray_dye is delivered (L1809-L1864) |
| +04:40 | jill | gray_wool craft with white_wool fails: "requires: gray_dye: 1, black_wool: 1" (L1916-L1923) |
| +04:45 | jill | "The recipe needs black wool, not white wool." (L1956) |
| +04:50 | andy | Kills a second sheep. This white_wool is never used (L1978-L1983). |
| +04:51-05:01 | sam -> jill | moveAway, then black_wool delivered (L1990-L2082) |
| +05:01 | jill | Crafts gray_wool. Task successful (L2083-L2093). |

## 5. Behaviour
- **No leader and no agreed crafter.** sam became the de-facto crafter by fetching the plan (L451) and then asking for each item in turn: bone meal from jill (L521), black wool from bob (L698), the ink sac from andy (L805, L1147).
  - andy's memory shows he thought bob was the crafter: "Helping Bob make gray wool" (L906), "Helping Bob craft gray wool" (L1000).
  - bob offered to dye his own wool (L673, discarded).
  - Through jill's coordination, the white wool went to jill: "Great, bring the white wool over and pass it to me." (L1491).
  - The final crafter (jill) was decided by where the phantom item went, not by any plan.
- **Communication.** 206 messages in 305 s, nearly all opening a new conversation (134 of 222 replies contain !startConversation). Most messages were questions about who holds what.
  - The busiest pairs were jill<->sam (27 messages) and jill<->alex (22).
  - The first 34 s were pure contention: all six opened at once and 19 messages were turned away (L200-L447). Nobody shared useful information until sam, finding everyone busy, fetched the plan: "I couldn’t reach anyone yet, so I’ll check what gray wool requires." (L451).
- **Item movement worked when requests got through.** bone meal and black wool each arrived within seconds of being asked for (L521->L558, L698->L717).
  - The ink sac took 70 s: from sam's first request at +01:44 (L805) to delivery at +02:54 (L1226). andy was in other conversations and turned sam's and bob's requests away (L812, L855).
  - andy also did not give the ink sac unasked, because he believed the dyes were only half the job and white wool was the blocker (L1081, L1235).
- **Beliefs versus truth.**
  - 95 of the 222 replies mention "white wool", and 47 mention sheep. Four agents spent 8 searches and 3 attacks on sheep (alex L712/L1123/L1167, bob L1307/L1331/L1722, andy L545/L1767/L1785/L1924, kate L1842).
  - What was true: the plan (L464, L1077) and the failed craft (L1923) both say black_wool.
  - sam held the true recipe in memory: "gray dye + black wool→gray wool" (L773, L917). After jill's claim, sam rewrote it: "Jill says use white wool ... confirm which wool to dye" (L1271). sam never checked, for example by trying !craftRecipe("gray_wool", 1) while holding the dye and the black wool.
- **Stale relays.** After giving the black wool away (L717), bob still told andy "I’m missing black wool" (L1153). bob asked sam for bone meal at +03:39 (L1507), after it had already become white_dye (L1350). Right before the success, bob read his own crafting plan as a team shopping list (L2036).
- **kate** never held an item. She sent 28 messages, mostly questions relayed from others, and her model latency was the highest (5.04 s avg).

## 6. Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence |
|---|---|---|---|---|---|---|
| 1 | False or phantom requirement (white wool) | costly | agent | all six | about 104 s (+03:17 to +05:01), 2 sheep killed, 8 searches | L371, L506, L910, L972, L1392, L1923, L1956 |
| 2 | Self-retraction under peer pressure | costly | agent | sam (jill) | turned a correct crafter into a waiting one; part of #1 | L698, L876, L910, L969, L972, L1271 |
| 3 | Hold-and-wait with a complete set | costly | agent | sam | same 104 s as #1 | L1391, L1392, L1451, L1529, L1611 |
| 4 | Turned-away messages re-sent (conversation contention) | costly | both | all | 81 turn-aways, 41 discarded replies; ink sac delayed about 70 s | L200-L447, L805/L812, L851/L855 |
| 5 | No single owner / pool split across two crafters | costly | agent | sam, jill, alex | 2 extra gives plus 1 failed give, +04:19 to +04:59 (about 40 s, inside #1) | L906, L1491, L1580, L1779, L2010 |
| 6 | Futile search (sheep for unneeded wool) | minor | agent | alex, bob, andy, kate | 8 searches, 3 attacks, alex about 2.5 min away from base | L712, L817, L1331, L1441, L1785, L1842, L1978 |
| 7 | Stale second-hand information / plan read as team list | minor | both | bob | repeated wrong requests | L1067-L1070, L1153, L1507, L2036 |
| 8 | Skipped plan step (gray_dye before white_dye) | minor | agent | sam | 1 failed craft, about 7 s | L1323, L1330, L1341 |
| 9 | Failed hand-over (give too close) | minor | harness | sam | about 8 s, 1 extra move | L1802, L1809, L1837 |
| 10 | Untested belief of possession | near-miss | agent | jill, alex | a craft that would have failed; dropped by the harness | L1665, L1828, L1829 |
| 11 | Invalid command (!endConversation) | minor | agent | jill, andy | 3 wasted turns | L772, L779, L1339, L1721 |

**1. False or phantom requirement.** The agents used the vanilla rule "dye white wool" instead of the plan. bob voiced it first: "I only have one black wool, so I’ll need white wool and gray dye to make gray wool." (L371). andy took it up: "We still need white wool to make gray wool." (L506). Later andy still said "We still need white wool to dye gray—let me know if you find any." (L1235). jill gave it the most authority: "Gray dye needs white dye and black dye, then we’ll dye white wool—not black wool." (L910). In this run the white-wool route did not work: with white_wool and gray_dye jill got "You do not have the resources to craft a gray_wool. It requires: gray_dye: 1, black_wool: 1." (L1923). Only then did jill say "The recipe needs black wool, not white wool." (L1956).

**2. Self-retraction.** sam was right twice: "The plan uses the black wool, ink sac, and Jill’s bone meal—no sheep needed." (L698) and "We don’t need white wool; bone meal and ink sac make gray dye, then we dye the black wool." (L876). After jill's L910, sam's next reply (discarded) was "Jill’s right—we need white wool to dye gray." (L969). sam then asked alex: "I have the bone meal, but only black wool—not white wool or gray dye yet. Could you help find white wool?" (L972). sam's memory recorded the doubt: "Jill says use white wool" (L1271).

**3. Hold-and-wait.** From L1391 sam's inventory was `{"gray_dye":2,"black_wool":1}`, a complete set for the target. Yet sam said "Gray dye is ready. Jill mentioned white wool earlier; I’ll check with her, and let everyone know we still need some." (L1392). sam kept asking for white wool (L1451, L1499, L1529, L1611, L1713) until jill's failed craft corrected the team.

**4. Turned-away messages re-sent.** All six agents opened with a startConversation at once, and 19 turn-aways happened before +00:45. sam sent the identical "Do you have gray wool, gray dye, or wool I can use?" 5 times (L206, L268, L311, L362, L402). The costliest effect was the ink sac. sam's "Please pass me the ink sac so I can craft the gray dye and wool." (L805) was turned away because andy was talking to kate (L812). bob's relay was turned away too (L855). The give finally came at +02:50 (L1185).

**5. No single owner / split pool.** sam held the dyes and the black wool, but alex delivered the white wool to jill after jill asked: "Great, please give me the white wool when you get here." (L1491). The team then moved everything to jill, which took a gray_dye give (L1779, failed at L1802, retried at L1837) and a black_wool give (L2010). andy, meanwhile, still believed "Helping Bob make gray wool" (L906, repeated up to L1803).

**6. Futile search.** All sheep work served the phantom item.
- andy: "Could not find any sheep in 64 blocks." (L550).
- alex: "Found sheep 116.61903789690601 blocks away." (L817). alex walked there and needed until +03:58 to bring the wool back.
- bob: "Path not found, but attempting to navigate anyway using destructive movements." (L1441).
- andy and kate both went to a sheep about 77 blocks away at +04:34 and +04:43 (L1882, L1947). andy killed it at +04:50, 11 s before the success (L1979).

**7. Stale second-hand information.** bob's plan output listed "You are missing the following items: ... 1 black_wool" (L1067-L1070), because it was computed from his own inventory after he had given the wool away. bob then told andy "I’m missing black wool. Can you make or pass me one using the ink sac" (L1153). At +04:57 he relayed "Crafting plan says we need 1 ink sac, 1 bone meal, and 1 black wool for gray wool." (L2036), when those items were already dye or in jill's hands. bob also asked "Sam, Jill said you may have bone meal..." (L1507) about 26 s after sam had crafted it into white_dye (L1350).

**8. Skipped plan step.** sam went from black_dye straight to `!craftRecipe("gray_dye", 1)` (L1323) and got "You do not have the resources to craft a gray_dye. It requires: black_dye: 1, white_dye: 1." (L1330). sam crafted white_dye next (L1341) and the gray_dye craft then succeeded (L1375).

**9. Failed hand-over.** "Failed to give gray_dye to jill, too close." (L1802). sam recovered with !moveAway(2) (L1809) and a retry (L1856). For the black wool sam moved away before giving: "I've got one black wool. I'll pass it over. !moveAway(2)" (L1990).

**10. Untested belief of possession.** jill claimed "Thanks, Sam—I’ve got the dye. I’ll make the gray wool now." (L1828), but the give had failed at L1802. The harness dropped the reply ("!craftRecipe not run", L1829), so no failed craft resulted. Earlier, alex had asked jill to "dye it with your gray dye" (L1665) when jill had none (L1720).

**11. Invalid command.** jill and andy issued !endConversation, which is not an agent command ("Agent hallucinated command", L772, L1339, L1721). jill even noted "I can’t use `endConversation` here" (L779) and then used it again at L1721.

## 7. Harness issues seen in this run
- **Conversation contention.** 81 busy turn-aways (L200 onward) and 41 replies discarded because a newer message arrived. kate and sam lost the most (11 and 10 discarded). Some lost replies held useful actions, e.g. sam's L492 sheep search and alex's L1299 white-wool announcement.
- **Superseded replies drop their command.** 5 replies were not sent and their commands not run (L613, L1228, L1672, L1747, L1829). At L1228 alex's "I got 1 white wool" announcement was lost. At L1829 it prevented a doomed craft.
- **Give fails when agents are too close** (L1802). The agent recovered by moving away.
- **The crafting plan is computed from the caller's own inventory.** bob was shown items he had just given away as "missing" (L1067-L1070, L2020-L2023).
- **Conversation-end notices quote the partner's whole reply, including raw command text.** For example, andy received "!craftRecipe("gray_dye", 1)!craftRecipe("white_dye", 1)!craftRecipe("gray_dye", 1)Gray dye is ready..." (L1422). This is cosmetic, with no visible effect.
- **A reply sent after the conversation ended went only to public chat.** bob was told about it (L1522, L1526).
- The failed-craft message listed the black_wool variant (L1923), which was the one jill could use, so it helped here. The log does not show whether a white_wool + gray_dye recipe exists in this game version and is simply not tried.

## 8. What decided the outcome
The run succeeded because the starting items covered the whole tree and sam started collecting them early. sam fetched the plan at +00:44, asked for each item directly, and holders gave promptly once a request got through (L558, L717, L1185). sam's crafts were all at quantity 1 and produced exactly what the plan said. The biggest cost was the phantom white-wool requirement: sam had a complete set at +03:17 but the target was crafted at +05:01, about 104 s (34% of the run) spent fetching, routing and dyeing an unneeded white wool. jill's craft failed on that white wool, and only its message ("It requires: gray_dye: 1, black_wool: 1", L1923) broke the belief. The second cost was the ink sac, which took about 70 s from the first request to delivery because of turn-aways. The first 34 s of opening contention added to it. Without the white-wool detour, sam could have finished at about +03:17, or about +02:15 had the ink sac request gone through at +01:44.

## 9. Numbers
| metric | value | how counted (grep on agents.log) |
|---|---|---|
| messages sent (non-auto) | 206 | `sending message` (317) minus `(auto)` (111); matches the per-agent sum in the digest header |
| busy turn-aways | 81 | `turned away a message` (by receiver: alex 18, sam 17, andy 14, jill 13, kate 10, bob 9); the other 30 auto messages are !endConversation notices sent when switching partners |
| discarded replies | 41 | `discarding old response`; plus 5 `superseded by a newer message` and 1 reply into an ended conversation (`undelivered message`: 6) |
| queued messages | 9 | `queued message from` |
| gives (failed) | 7 executed, 6 delivered (1 failed, too close) | `Agent executed: !givePlayer`, `received <item>.`, `Failed to give` |
| crafts (failed) | 6 executed, 4 succeeded, 2 failed | `Agent executed: !craftRecipe`, `Successfully crafted`, `You do not have the resources` |
| searches | 8 !searchForEntity (3 found nothing), 3 !attack, 3 !getCraftingPlan, 4 !inventory | `Agent executed: !<cmd>` |
| !stay / waiting commands | 0 | `Agent executed: !(stay|wait)` |
| hallucinated commands | 3 | `hallucinated command` |
| model calls | 284 (andy 44, jill 46, bob 53, alex 43, kate 43, sam 55) | digest header |
| tokens | in 751,473 / out 40,146 / cached 285,643 (38%) | digest header |
| cost | $0.0695 (sam $0.016 highest, jill $0.0098 lowest) | digest header |
| model wait (calls × avg latency) | andy 112 s (37% of run), jill 132 s (43%), bob 142 s (46%), alex 102 s (33%), kate 217 s (71%), sam 174 s (57%); 878 of 1,830 agent-seconds (48%) | computed from the header |

## 10. Model-specific observations (gpt-luna, this run)
- Every agent's first move was a question to another agent: no !inventory check and no proposed plan. Questions dominated the whole run, and the same question was often sent word for word (sam L206/L268/L311/L362/L402).
- General Minecraft knowledge ("dye white wool") outweighed the harness's plan. Even the agent holding the plan gave up its correct statement after one confident peer contradiction (L876 -> L910 -> L972). Nobody tested the belief with a cheap craft attempt while holding the dye and the black wool.
- Replies were short (about 141 output tokens per call) and almost always one spoken line plus one command. That made the run very cheap ($0.0695) but chatty: 206 messages for 6 hand-overs.
- Memory summaries carried stale beliefs forward. For example, andy wrote "Sam has gray dye ready for gray wool; still need one white wool" at +04:43 (L1944).
- It adapted within the run after a concrete error message: after the "too close" failure (L1802), sam moved away before the next give unprompted (L1990), and jill switched to black wool right after the failed craft (L1956).
- It repeated an invalid command right after acknowledging it was invalid (jill L779 -> L1721).
