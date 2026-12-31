# cyan_bed · gpt-luna · 6 agents · timeout

Run folder `hard2.0x2-crafting-20261207/20261207-193557_multiagent_crafting_requires_ctable_cyan_bed_0_with_plan__depth_2_num_agents_6_gpt-luna+…` · harness 09def9f50aa1 · 505 s, timeout at +08:22 (L3656), score 0 · cost $0.1347 · tokens in 1,390,225 / out 78,844 / cached 486,174 (35 % of input) · 524 model calls · avg latency 3.2 s per call, weighted by calls (per agent 2.4-3.0 s, alex 6.13 s).

## Summary

Every ingredient for the bed was in the team's starting inventories. The team crafted the intermediates (2 + 2 cyan dye and 4 planks) but never crafted any cyan wool. At 1:39 sam claimed that black wool cannot be dyed and that the team needed three white wool (L881). The crafting plan in everyone's prompt said otherwise, but the claim spread to all six agents. The team then spent most of the remaining 6.5 minutes hunting sheep: 23 searches gave 1 white wool. Each agent's per-agent crafting plan also listed lapis as missing, a phantom item that came up in 65 replies. No agent ever named itself the crafter, and the crafting table was not mentioned after 1:04. So items went to whoever asked for them, and the pool never came together. When sam finally said that black wool can be dyed (7:12), he took it back 26 s later (L3322). At the timeout, the pieces for a finished bed were spread across four agents.

## Task and starting position

Target: 1 cyan_bed, crafting table required. The tree from the plan output (L508-L512):
- cyan_bed = 3 cyan_wool + 3 oak_planks (crafting table)
- cyan_wool = 1 cyan_dye + 1 black_wool (×3)
- cyan_dye ×2 = 1 blue_dye + 1 green_dye (2 crafts give 4 dye; 3 are needed)
- oak_planks ×4 = 1 oak_log
- An alternative route also appeared in one plan: 3 black_wool + 3 planks → black_bed, then black_bed + 1 cyan_dye → cyan_bed (L3474-L3476).

| agent | start inventory |
|---|---|
| andy | blue_dye 1, black_wool 1, crafting_table 1 |
| jill | green_dye 1, black_wool 1 |
| bob | black_wool 1, oak_log 1 |
| alex | blue_dye 1 |
| kate | green_dye 1 |
| sam | nothing |

As a team they held exactly 2 blue dye, 2 green dye, 3 black wool, 1 log and the table, so nothing was missing (header: `missing items: []`). Each agent's `!getCraftingPlan` was computed from its own inventory alone. So every plan listed lapis, extra green dye, black wool and a log as missing (andy L500-L504, jill L525-L529, bob L542-L545, kate L582-L586).

## Timeline

| +mm:ss | agent | event |
|---|---|---|
| 00:12 | all | All five other agents open a conversation with andy at once. Turn-aways begin (L195-L215). Until about 0:50 the team does nothing but ask one another "what do you have" |
| 00:34-00:37 | kate→alex | green_dye handed over (L378, L409) |
| 00:51 | andy | First `!getCraftingPlan`. It lists lapis as missing: "Craft 1 lapis_lazuli -> 1 blue_dye" (L508). jill, bob and kate get the same kind of plan (L522-L595) |
| 01:03-01:11 | andy→jill | jill asks for them (L620). andy hands over black_wool, then blue_dye (L674, L693) |
| 01:15-01:18 | alex→bob | alex passes on the green_dye that kate gave him (L729, L752) |
| 01:39 | sam | "Black wool won’t work for the bed… we need three white wool". First sheep search finds nothing (L881, L892) |
| 01:58 | jill | Crafts cyan_dye: blue + green → 2 cyan_dye (L1045, L1057) |
| 02:05-02:08 | bob→andy | oak_log handed over (L1098, L1116) |
| 02:38 | jill | Says correctly: "We don’t need lapis: the bed needs 3 cyan wool and 3 planks." (L1320) |
| 02:51 | andy | Crafts 4 oak_planks (L1435, L1440) |
| 02:53 | jill | Takes up sam's claim: "Black wool won’t help make a cyan bed" (L1447) |
| 03:07-03:17 | andy→sam | 3 planks go to sam, who is out hunting sheep (L1528, L1606) |
| 03:41-03:43 | bob→jill | black_wool handed over. jill now holds cyan_dye 2 and black_wool 3 (L1749, L1779), one cyan dye short of all 3 cyan wool |
| 03:57 | andy | The table holder leaves to hunt sheep (L1858). He travels to (113,-52) (L1963) |
| 04:11-04:23 | bob→alex | green_dye goes back to alex. alex's craft fails because the dye has not arrived yet (L2002, L2035) |
| 04:19 | kate | Kills a sheep and gets 1 white_wool (L1989, L2010). Then claims "I’ve got 2 white wool now" (L2037) |
| 05:24 | kate→bob | Asked to give 2 white wool, gives 1 (L2348, L2440) |
| 05:25-05:48 | jill→sam | 2 cyan_dye go to sam (L2444, L2590). jill keeps the 3 black wool |
| 06:15 | alex | Crafts cyan_dye, giving 2 more (L2788, L2797) |
| 06:23-06:38 | sam→bob, andy→alex | sam gives bob 3 planks (L2902). andy's plank for alex is picked up by sam (L2928) |
| 07:07-07:12 | sam | A reply with the correct plan is discarded (L3105). He then says: "Black wool can be dyed cyan" (L3137) |
| 07:15-07:46 | jill→sam | jill hands over 3 black_wool. sam holds plank 1, cyan_dye 2, black_wool 3 (L3236, L3398) |
| 07:38 | sam | Takes it back: "Black wool won’t make cyan wool, so we need three white wool" (L3322) |
| 07:57 | alex | His plan shows the black_bed route. He reads it as missing "3 black wool and a log" (L3475, L3513) |
| 08:22 | — | Timeout. sam holds plank 1, cyan_dye 2, black_wool 3 (L3398); alex cyan_dye 2 (L2797); bob white_wool 1, planks 3 (L2949); andy crafting_table (L2922). No cyan_wool was ever attempted |

## Behaviour

**Leadership and planning.** No one led. In the first 40 s every agent asked every other agent "what wool, dye or planks do you have" (L195-L472). Each agent then ran its own crafting plan (11 `!getCraftingPlan` calls). Each plan described a different "missing" list: one lapis for andy, two for jill and bob, three black wool for kate. These lists were repeated as team requirements: andy said "We need lapis, green dye, two more black wool, and a log." (L564) and bob said the same (L656, L706). Only jill and andy ever asked for the ingredients to be sent to them (jill L620; andy asked alex for "2 lapis or 3 black wool", L1221). After that the items went to whoever happened to ask: planks to sam because "Your planks will cover the bed frame; could you share three?" (L1518), wool to bob (L2348), dye to sam (L2444). Nobody said "send everything to me, I will craft". The crafting table was last mentioned at L637 (+01:04) and stayed with andy all run.

**Communication.** It was a full mesh. All 30 directed pairs exchanged 8-23 messages (377 model-written messages; alex→bob was the busiest pair with 23). With six agents in one-to-one conversations, 159 messages were turned away as busy and 63 replies were discarded. Most messages repeated the same question to a new partner. After +03:20 the typical form was "Do you have white wool or know where sheep are?", sent by andy, sam, alex, bob and kate to each other (for example L1623, L1665, L2131, L2287, L2335).

**Why they hunted sheep.** sam reasoned from the dyeing step and rejected the plan's black-wool input: "No lapis needed—we can mix the blue and green dye. Black wool won’t work for the bed, though; we need three white wool to dye cyan. I’ll find sheep." (L881). Nobody tested this with a craft. jill had stated the correct recipe at L1320, but adopted the claim 15 s after stating that recipe (L1447) and kept repeating it (L2144, L2905). Her memory then recorded that alex's correct plan was wrong: "Alex gave an incorrect bed recipe; black wool, lapis, and green dye aren’t needed." (L2664). andy wrote "make cyan wool by dyeing white wool" into his memory (L1785) and left with the crafting table to hunt sheep (L1858). Over the run, 102 replies mentioned white wool.

**Items, crafting, waiting.** There were 14 gives. Items rarely moved toward one place: green dye went kate→alex→bob→alex, planks went andy→sam→bob, and black wool went andy/bob→jill→sam. Three crafts succeeded (2× cyan_dye, 1× planks) and none used wool. No `!stay` or explicit waiting was used. Idle time was filled with searches: 23 issued, 16 "Could not find", 5 cut off with result `undefined`.

## Failure modes

| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | False requirement: "black wool can't be dyed, white wool needed" (untested belief) | fatal | agent | sam (origin), jill, andy, kate, alex, bob | +01:39 to the timeout; caused about 20 searches and blocked crafting from +03:43 | L881, L1447, L1495, L1785, L2144, L2905, L3322 |
| 2 | No single owner / pool never converges | fatal | agent | all | final pool spread over 4 agents; table never discussed after +01:04 | L637, L1528, L2348, L2444, L2839, L3398, L2949, L2797 |
| 3 | False or phantom requirement: lapis | costly | both | all | 65 replies mention lapis; requests for items nobody needed | L501, L526, L564, L1051, L3358, L3416 |
| 4 | Futile search | costly | agent | all six | 23 searches, 1 white wool; log search while bob held the log | L892, L958, L963-L969, L2052, L2756-L2774, L3406 |
| 5 | Self-retraction | costly | agent | jill, sam | jill: from +02:38 to timeout; sam: the last correction of the run | L1320→L1447, L3137→L3322 |
| 6 | Asking instead of tracking / turned-away messages re-sent | costly | both | all | 159 turn-aways, 63 discarded replies, 377 messages | L205-L472, L1623-L1669, L2131-L2142 |
| 7 | Self-inventory misreport (agent states its own inventory wrongly) | minor | agent | kate, bob, sam | phantom second white wool; false "my inventory is empty" | L2010 vs L2037, L2434 vs L2449, L2448 vs L2646, L3398 vs L3562 |
| 8 | Stale second-hand information | minor | agent | kate, alex, andy | repeated asks to bob for "two wool" | L2401, L2617, L2706, L2828 |
| 9 | Items passed back and forth | minor | agent | alex, bob, andy, sam | 4 extra gives | L409, L752, L2035; L1606, L2902 |
| 10 | Lost history | minor | agent | andy, jill | andy forgets he gave 3 planks; jill's memory says alex's plan was wrong | L1977 vs L2536, L2664 |
| 11 | Failed hand-over (bystander pick-up) | minor | harness | andy, sam, alex | 1 plank lands with sam | L2928, L2956 |
| 12 | Acting before the hand-over lands | minor | agent | alex, bob | 1 failed craft; bob's false "empty" belief | L1995-L2002, L2387-L2390 |
| 13 | Action-bearing reply discarded | near-miss | harness | bob, sam | lost the 2 moves that would have pooled items | L1306, L3105 |
| 14 | Hold-and-wait | minor | agent | bob, jill | planks and black wool withheld | L3322, L3629 |

**1. False requirement: white wool (untested belief).** sam: "Black wool won’t work for the bed, though; we need three white wool to dye cyan." (L881). This contradicts every plan the agents printed: "Craft 3 cyan_dye + 3 black_wool -> 3 cyan_wool" (L510). Nobody tried `!craftRecipe("cyan_wool")`. jill held cyan_dye 2 and black_wool 3 from +03:43 (L1779) but answered "I have 3 black wool and 2 cyan dye, but black wool won’t make a cyan bed." (L2144). The belief turned a pure hand-over task into a sheep hunt.

**2. No single owner / pool never converges.** No agent ever claimed the final craft. Hand-overs followed whoever asked, for example andy to sam: "Here, take three planks for the bed frame." (L1528). Kate passed wool on "so the team can craft the bed" (L2348) without naming a crafter. At the timeout, sam held cyan_dye 2, black_wool 3 and plank 1 (L3398); alex held cyan_dye 2 (L2797); bob held planks 3 (L2949); andy held the table (L2922). Those four agents together could still have made the bed.

**3. Phantom lapis.** Each plan was computed from one agent's inventory, so each one started with "Craft 1 lapis_lazuli -> 1 blue_dye" (L508) or two lapis. The team never needed lapis: there were 2 blue dyes. The agents then repeated it as a team need. Late in the run sam still said "We need lapis, green dye, one black wool, and an oak log to finish the bed." (L3416), although alex had 2 cyan dye and bob 3 planks. jill pointed it out at L1320, but the plans kept bringing it back.

**4. Futile search.** There are no sheep near spawn. Of 23 searches, 16 returned "Could not find" and 5 were cut off. kate travelled 127 blocks to one sheep: "Picked up 3 items (2 mutton, 1 white_wool)." (L1989). Wood searches were also pointless. kate ran "I’ll find an oak log." (L963) while bob held the log, and andy searched for oak_log within 128 blocks (L2756-L2774) while sam and bob held 4 planks.

**5. Self-retraction.** jill first stated the correct recipe: "We don’t need lapis: the bed needs 3 cyan wool and 3 planks." (L1320). 15 s later she switched to "Black wool won’t help make a cyan bed" (L1447). sam corrected himself at +07:12: "Black wool can be dyed cyan. I’ve got two cyan dye, so I can dye two" (L3137). He collected 3 black wool, then at +07:38 told jill: "Black wool won’t make cyan wool, so we need three white wool and two more planks too. Jill, please hold onto the black wool for now." (L3322).

**6. Asking instead of tracking / turned-away messages re-sent.** In the first 40 s six agents asked one another the same inventory question (L195-L472), producing 20 turn-aways. Later the question became "do you have wool". For example, between +04:27 and +05:15 andy asked bob, alex, jill, sam, then bob and alex again (L2077, L2131, L2218, L2287, L2335, L2378). No agent kept a team inventory, and memory updates mostly said who was busy ("Jill and Bob were busy talking to others", L697).

**7. Self-inventory misreport.** kate picked up 1 white wool (L2010) but said "I’ve got 2 white wool now, so we need 1 more." (L2037). She then tried `!givePlayer("bob", "white_wool", 2)` (L2348), handed over 1 and was left with mutton only (L2434), yet said "I gave Bob one wool; I have one left." (L2449). bob checked his inventory before the wool arrived (L2390 "Nothing", wool received L2448). He then told others "Did the 2 white wool reach me? My inventory is empty now." (L2597) and "Kate's wool didn't arrive; my inventory is empty" (L2646). sam held 3 black wool (L3398) but said "I’ve got two black wool and one plank, and Alex has two cyan dye." (L3562).

**8. Stale second-hand information.** kate's false count spread: alex said "Kate has 2 white wool" (L2401), kate said "Bob has two wool" (L2617, L2706) and asked bob to "pass me the two wool you have" (L2828).

**9. Items passed back and forth.** kate's green dye went to alex (L409), alex sent it to bob, "I have one green dye to contribute, but no lapis or black wool." (L729), and bob sent it back (L2035). andy's planks went to sam (L1606), and sam passed them to bob (L2902).

**10. Lost history.** andy's memory at +04:15 recorded "Gave Sam 3 oak planks" (L1977). At +05:40 he said "I only have one oak plank, so we still need two more planks too." (L2536). jill's memory turned the correct recipe into an error: "Alex gave an incorrect bed recipe; black wool, lapis, and green dye aren’t needed." (L2664).

**11. Failed hand-over.** andy gave his last plank to alex: "Failed to give oak_planks to alex, it was never received: sam picked up 1." (L2928). The plank ended up with sam (L2956), so it stayed in the team.

**12. Acting before the hand-over lands.** alex crafted while bob's give was still walking (bob's give started L1949, arrived L2035): "You do not have the resources to craft a cyan_dye. It requires: blue_dye: 1, green_dye: 1." (L2002). bob's early `!inventory` (L2390) gave him the "empty" belief described in mode 7.

**13. Action-bearing reply discarded (near-miss).** bob's reply `!givePlayer("andy", "black_wool", 1)` would have sent wool to the table holder, and it was discarded (L1306). sam's discarded reply was the clearest plan of the run: "Black wool can be recolored cyan. I’ve got two cyan dye; can you provide one more, dye your three wool, and craft the bed with Bob’s planks? !givePlayer("jill", "cyan_dye", 2)" (L3105). It would have made jill the crafter.

**14. Hold-and-wait.** bob kept the planks: "I only have the three planks needed for the bed, so I can’t spare them yet." (L3629). sam told jill to hold her black wool (L3322).

## Harness issues seen in this run

- The crafting plan is computed from one agent's inventory, so it asks for lapis the team does not need (L501, L526, L543, L583). The route also changes with the inventory: alex's plan switched to the black_bed route (L3474-L3476) and was misread.
- A bystander's item-collecting mode took an item mid-give (L2928).
- 63 replies were discarded because a newer message arrived, including two that carried actions (L1306, L3105). 159 messages were turned away as busy.
- 10 replies were undelivered: some went to public chat after the conversation had ended (L1174, L1709, L2295), others were superseded (e.g. L600, L1751).
- `!searchForEntity` returned `undefined` 5 times when a new command cut it off (L1346, L1421, L1723, L1828, L1850).
- `!endConversation` was flagged as "hallucinated command" (L1608, L3323).

## What decided the outcome

1. No crafter was chosen, and the table holder (andy) never asked for the items. Every give went to whoever asked last, so the pool split up (L620, L1528, L2348, L2444, L2839).
2. The per-agent plans put a phantom lapis need into the team's vocabulary (L508, L564). That made the shortfall look real, and it was still being asked for at +08:06 (L3562).
3. At +01:39 sam's untested claim that black wool cannot be dyed (L881) replaced the correct plan. From +03:43, jill held everything for 2 of the 3 cyan wool (L1779) and did not craft, while the whole team hunted sheep (23 searches, 1 wool).
4. The correction came at +07:12 (L3137) and was retracted at +07:38 (L3322). The 159 turn-aways, 63 discarded replies and round trips of about 30-60 s left no time to recover. At +08:22 all parts of the bed were in four inventories and no cyan wool had been attempted.

## Numbers

| metric | value | how counted (grep on agents.log) |
|---|---|---|
| messages sent by models | 377 | `sending message` lines without `(auto)` |
| auto replies | 214 (159 busy + 55 auto `!endConversation`) | `sending message … (auto)` |
| busy turn-aways | 159 | `turned away a message` |
| discarded replies | 63 | `discarding old response` |
| undelivered / queued | 10 / 17 | `undelivered message` / `queued message` |
| gives (failed) | 14 executed, 13 received (1 failed) | `Agent executed: !givePlayer`; `received <item>.`; `Failed to give` |
| crafts (failed) | 4 (1): 2× cyan_dye, 1× planks OK | `Agent executed: !craftRecipe`; `Successfully crafted`; `You do not have the resources` |
| cyan_wool / cyan_bed attempts | 0 | no `!craftRecipe("cyan_wool"` or `"cyan_bed"` |
| searches | 23 issued (21 entity, 2 block), 16 not found, 5 `undefined`, 2 found sheep | `full response` with `!searchFor`; `Could not find any`; `got: undefined` |
| attacks / white wool gained | 2 / 1 | `Agent executed: !attack`; L1989 |
| crafting plans / inventory checks | 11 / 9 | `Agent executed: !getCraftingPlan` / `!inventory` |
| !stay or waiting commands | 0 | `!stay` |
| multi-command replies | 0 | regex for two commands in one `full response` |
| model calls | 524 | digest header |
| tokens | in 1,390,225 / out 78,844 / cached 486,174 | digest header |
| cost | $0.1347 (about $0.022 per agent) | digest header |

Latency share: 524 calls × 3.2 s ≈ 1,670 agent-seconds of 6 × 505 = 3,030, so roughly 55 % of agent time was model wait. This is an estimate, because calls overlap with actions. Replies mentioning lapis: 65. Replies mentioning white wool: 102.

## Model-specific observations (gpt-luna, one run)

- Replies were short and cheap (about 150 output tokens per call, $0.13 for 524 calls). Almost every reply ended in a new `!startConversation`. No reply contained more than one command.
- The agents talked about pooling ("let’s pool what everyone has", L3303) but none proposed itself as the crafter. Items were given to whoever asked, without checking who would craft.
- A confident recipe claim from a peer (L881) beat the agents' own printed plan. No agent ran a one-craft test of `cyan_wool`, although several held both inputs.
- Agents stated wrong counts of their own items (kate L2037/L2449, bob L2646, sam L3562) even though `!inventory` was available and was used only 9 times.
- Memory summaries mostly recorded who was busy ("Jill and Bob were busy talking to others", L697) rather than who held what. Facts such as "Gave Sam 3 oak planks" (L1977) were later dropped.
- There were no hallucinated items. The only command-level slip was the `!endConversation` call (L1608, L3323), which the log flags as "hallucinated command".
