# purple_wool · haiku · 3 agents · successful

Run folder: `hard2.0-crafting-20261207/20261207-193136_multiagent_crafting_requires_ctable_purple_wool_1_with_plan__depth_1_num_agents_3_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5` · harness 09def9f50aa1 · 247 s (limit 500 s; success logged at +04:04) · cost $0.066 · tokens in 587,749 / out 14,542 / cached 0 · 157 model calls (andy 49, jill 54, bob 54) · average latency about 1.13 s (andy 1.11, jill 1.15, bob 1.12). Model time per agent was about 54-62 s, roughly 22-25 % of the run. The rest went on walking, searching and waiting. No prompt caching.

## Summary
jill got the blue dye from andy at +00:24 and crafted 2 purple_dye at +00:49 (L364). bob handed over his black wool at +01:05 (L423). From +01:07 jill held everything the harness crafting plan asked for (purple_dye + black_wool, L317, L439). She never tried the craft. All three agents believed purple wool needs *white* wool, a belief that started in bob's first message (L100) and was repeated by everyone. Even jill dropped the plan she had read herself: "Black wool won't make purple wool" (L444). The team then spent about 3 minutes (+01:07 to +04:03) on 26 sheep, wool, chest and spider searches and long walks. They also turned down brown wool from a sheep bob killed (L643, L766). The run succeeded only because jill found a white sheep, killed it (L1258) and crafted purple_wool at +04:04 (L1269). About 72 % of the run was spent on a requirement that did not exist.

## Task and starting position
- Target: 1 purple_wool. The task is flagged `requires_crafting_table: true`, but both crafts in this run worked without a table (see section 6).
- Recipe tree, from jill's `!getCraftingPlan` (L310-L317): `Craft 1 blue_dye + 1 red_dye -> 2 purple_dye`, then `Craft 1 purple_dye + 1 black_wool -> 1 purple_wool`. The only item jill was missing was "1 black_wool" (L311-L312).
- Starting inventories (L57-L63): andy had blue_dye 1 and crafting_table 1, and `!getCraftingPlan` was blocked for him. jill had red_dye 1. bob had black_wool 1.
- Nothing was missing from the world: two hand-overs (blue_dye and black_wool to jill) and two crafts were enough. White wool, shears and string were never needed.

## Timeline
| +mm:ss | agent | event (L) |
|---|---|---|
| 00:07 | jill | Opens with "Purple wool needs one red dye and one blue dye" and asks andy (L98) |
| 00:08 | bob | Mentions black wool, then corrects himself: "actually purple dye comes from blue and red dye, then dye white wool" (L100). This is where the white-wool belief starts |
| 00:19 | bob | Sends routing to andy: "Send your blue dye to Jill ... We still need white wool to dye" (L157) |
| 00:21-00:24 | andy → jill | Gives blue_dye; "jill received blue_dye." (L169, L183); jill now has red+blue (L194) |
| 00:32 | jill | Asks andy to "Send the blue dye when you can" and runs !stay(30), although she already holds it (L239) |
| 00:36-00:44 | andy, bob | First searches for sheep and white_wool all fail (L263, L289, L300, L329) |
| 00:43 | jill | `!getCraftingPlan`: purple_dye + black_wool -> purple_wool (L317) |
| 00:47 | jill | "Bob, send me your black wool" (L342); turned away, bob is busy (L349) |
| 00:49 | jill | Crafts purple_dye, now 2 (L364) |
| 00:58-01:05 | bob → jill | Gives black_wool (L396, L423); jill now has purple_dye 2 + black_wool 1 (L439) |
| 01:08 | jill | Takes the plan back: "Black wool won't make purple wool. We need white wool to dye." (L444) |
| 01:16 | andy | Finds a sheep 50 blocks away and walks to it (L464). His !attack is dropped as superseded (L481). Then "I have no shears" (L512) |
| 01:28-01:49 | jill, andy | Both walk to the sheep site at (-49,-60,-65) (L546-L629) |
| 01:51 | bob | Kills a sheep: "Picked up 2 items (1 brown_wool, 1 mutton)" (L643); "Need white." (L647) |
| 01:57 | andy | "Yeah, hold the dye until we've got wool." (L676) |
| 02:18 | andy | "Brown wool won't work for purple, I need white." (L766) |
| 02:20-03:47 | all | Split north/south search: moveAway, goToCoordinates up to z=-220, and searches for sheep, chest and spider (L787-L1228) |
| 03:29-03:51 | andy | Finds 2 sheep (L1101, L1202). "Hitting won't drop white wool though, so I'll wait for shears. !stay(30)" (L1209) |
| 03:55-04:03 | jill | Finds a sheep, attacks it, gets "1 white_wool" (L1218, L1223, L1258) |
| 04:04 | jill | `!craftRecipe("purple_wool", 1)` gives "Successfully crafted purple_wool"; task successful (L1263-L1271) |

## Behaviour
- **Roles.** bob set up the routing early: he told andy to send his blue dye to jill (L157). That made jill the crafter and holder. andy gave quickly (L169). After that andy led the search and spoke most firmly for the white-wool requirement (L212, L387, L676, L766, L1209). andy could not call `!getCraftingPlan` (task setting), so he never saw the plan.
- **How the plan formed and fell apart.** jill read the correct plan (L317) and acted on it straight away: she asked for the black wool (L342, L368) and crafted the dye (L354). In the same period her memory note already said "Goal: craft purple_wool (red+blue dye, dye white wool) ... Need white wool" (L353). That note echoed her teammates (L157, L330), not the plan. Once the black wool arrived, the teammates' consensus won out (L444, L455). Her memory at L499 still held the plan ("then purple_dye+black_wool->purple_wool"), but by L596 she called the black wool "not useful". andy's memory came very close to the true recipe, "Goal: purple wool (2 purple dye + 1 black wool; jill holds dye)" (L985), and still went on with "Need white wool".
- **Communication.** Message lines by direction (not counting busy auto-replies): jill→andy 25, andy→jill 18, bob→andy 18, andy→bob 17, bob→jill 12, jill→bob 6. andy and jill held the main conversation. bob was often shut out: 9 of his messages were turned away (6 by jill, 3 by andy). He also sent 4 replies into public chat after a conversation had ended (L375, L505, L852, L909), and the harness told him each time (e.g. L378).
- **Items.** Only two hand-overs, both successful and both early (L183, L423). Nothing was passed back. andy's crafting_table never left his inventory and was never placed (L177 is the last inventory line mentioning it).
- **Searching instead of testing.** No agent ever tried `!craftRecipe("purple_wool", 1)` with the black wool. One try at +01:07 would have cost under a second. Instead, the agents worked through a chain of more and more remote fixes: sheep, then shears, then string (L723), then spiders (L1228), then village chests (L946, L1033). andy, standing next to two sheep, chose to wait for shears (L1209), even though bob had already got wool by killing a sheep (L643).
- **Repeated questions.** jill asked for the blue dye three times after she had it (L188, L204, L239) until andy told her "Already gave you the blue dye, Jill." (L256). Later, jill and bob kept asking each other "any white wool or shears?" (L701, L779, L821, L976, L1104, L1130).

## Failure modes
| # | failure mode | severity | cause | agents | time / resources lost | evidence |
|---|---|---|---|---|---|---|
| 1 | false or phantom requirement (white wool) | costly | agent | all | ~177 s (+01:07 to +04:04), 26 searches, ~14 moves | L100, L157, L444, L676, L766 |
| 2 | self-retraction (jill drops the plan she read) | costly | agent | jill | same ~177 s; craft never tried | L317, L342, L444, L455, L596 |
| 3 | untested belief (black/brown wool unusable; hitting gives no wool) | costly | agent | andy, jill, bob | brown wool rejected at +01:52; andy idle next to sheep at +03:51 | L643, L766, L1209 |
| 4 | futile search | costly | agent | all | 16 failed searches, walks out to z=-220 | L263, L300, L654, L843, L1015, L1061 |
| 5 | asking instead of tracking | minor | agent | jill | ~10 s and 3 turns at +00:26-00:36 | L194, L204, L239, L256 |
| 6 | turned-away messages re-sent | minor | both | bob, jill | 9 of bob's and 7 of jill's messages turned away | L705, L783, L825, L876, L1108, L1134 |
| 7 | hold-and-wait (by agreement) | minor | agent | jill, andy | dye held 3 min; andy !stay next to sheep | L658, L676, L1209, L1240 |
| 8 | superseded reply drops a command | near-miss | harness | andy | andy's !attack on the first sheep never ran | L480-L481 |
| 9 | malformed or invalid command | minor | agent | andy, bob | one message lost; one wasted turn | L384-L387, L962-L963 |
| 10 | stale second-hand information in memory | minor | agent | bob | none visible | L1136 |

**1. False or phantom requirement (white wool).** bob's first reply names black wool and then corrects itself to the textbook recipe: "Purple wool needs one black wool and one red wool mixed in a crafting grid... actually purple dye comes from blue and red dye, then dye white wool." (L100). He passed this on as fact: "We still need white wool to dye, so anyone who finds some, bring it over." (L157). andy and jill adopted it. Every later search, walk and request for shears or string served this requirement. What was true: the harness plan lists black_wool as the only missing item (L311-L317), and jill held purple_dye 2 + black_wool 1 from L439.

**2. Self-retraction.** jill read "Craft 1 purple_dye + 1 black_wool -> 1 purple_wool" (L317) and asked for the black wool: "Bob, send me your black wool. I've got the dye ready to make purple wool." (L342). One second after it arrived she reversed: "Black wool won't make purple wool. We need white wool to dye. Bob, keep the black wool." (L444; not delivered, L445). She repeated it to bob: "Thanks Bob, but I still need white wool, not black." (L455). Her own memory still held the plan at L499, but by L596 it said "Bob has black wool (not useful)". The likely trigger is her teammates repeating the white-wool claim (L157, L330, bob's L426), plus her own memory note at L353. The log shows no reasoning for the switch.

**3. Untested belief.** Nobody tried the craft with black wool. Brown wool was rejected without a test: bob said "Got brown wool from that one. Need white." (L647), and andy said "Brown wool won't work for purple, I need white." (L766). At +03:51 andy stood next to 2 sheep (L1202) and declared "Hitting won't drop white wool though, so I'll wait for shears. !stay(30)" (L1209). bob had already got wool by killing a sheep (L643), and 12 s later jill got "1 white_wool" the same way (L1258). andy had stated the opposite himself at L480 ("Shearing it for white wool. !attack(\"sheep\")").

**4. Futile search.** There were 26 search commands (21 searchForEntity, 5 searchForBlock). 16 returned "Could not find any ..." (e.g. "Could not find any sheep in 128 blocks." L843), 5 were interrupted, and 5 found something. Agents also made 14 movement commands, including bob's walks to (-47,-60,-150) and (-47,-60,-220) (L989, L1081). The searches were not needed at all (mode 1). One of them (jill's, L1218) happened to produce the white wool that ended the run.

**5. Asking instead of tracking.** jill's inventory showed the blue dye at +00:26 (L194). She still wrote "Send me the blue dye and I'll mix it with my red." (L204) and then "Got it. Send the blue dye when you can. I'll wait here with the red dye. !stay(30)" (L239). andy had to answer "Already gave you the blue dye, Jill." (L256). She only found the dye with `!inventory` at L293-L296.

**6. Turned-away messages re-sent.** bob tried jill four times in about 30 s with nearly the same content ("Killed a sheep but got brown wool, no white." L701, then L779, L821, L869). All four were turned away (L705, L783, L825, L876). jill was turned away by bob and andy at L980, L997, L1108 and L1134. The cost was turns, not items: no message carried information that would have changed the outcome.

**7. Hold-and-wait (by agreement).** jill asked "Want me to hold my purple dye until we have wool?" (L658) and andy agreed: "Yeah, hold the dye until we've got wool." (L676). andy later sat at the sheep with !stay(30) twice, waiting for shears (L1209, L1240). This was waiting on the phantom requirement, not a resource deadlock.

**8. Superseded reply drops a command (near-miss).** andy's first reaction to a sheep, "Found a sheep. Shearing it for white wool. !attack(\"sheep\")", was not sent and the command did not run ("superseded by a newer message from bob (reply not sent, !attack not run)", L481). Had it run, andy would have had wool at +01:16. That sheep was probably the brown one bob killed at +01:51 near the same spot (L593, L643), so the effect on the outcome is uncertain.

**9. Malformed or invalid command.** andy wrote "startConversation" without the "!" (L384-L387). His message "Bob, black wool won't work for purple" was never sent, which by luck kept a wrong claim from reaching bob before bob gave the wool. bob tried `!endConversation("andy")` and got "Agent hallucinated command: !endConversation" (L963).

**10. Stale second-hand information.** bob's memory kept "Andy: blue dye. Jill: red dye." long after the give and the dye craft, e.g. L1136 at +03:36. It did not affect his actions.

## Harness issues seen in this run
- **Busy turn-aways:** 16 (andy turned away 7, jill 6, bob 3), e.g. L192, L349, L705.
- **Discarded replies:** 6 ("received new message while generating, discarding old response": jill 3, bob 2, andy 1; L143, L166, L389, L527, L541, L1066). Another 12 replies were dropped as "superseded by a newer message", with their commands not run (e.g. L247, L481, L1253). Five replies went to public chat outside a conversation (bob 4, jill 1: L375, L485, L505, L852, L909); the harness reported each one back to the sender.
- **Task metadata vs. game:** the task is tagged `requires_crafting_table: true`, but jill crafted purple_dye (L363) and purple_wool (L1268) with no crafting table, and andy's table was never placed. The table in andy's inventory was a dead item.
- **Missing inventory line:** the run ended before an inventory line was logged after the final craft (L1269-L1271). So the log does not show whether white_wool or black_wool was used. Both were in jill's inventory (L1262).
- **Empty replies:** 12 empty model replies, 6 of them right after discards, 3 logged as "No text content found in the response." (L118, L490, L762).
- **Stack trace noise:** jill's PathStopped stack trace when searchForEntity interrupted moveAway (L1173) was harmless.

## What decided the outcome
The run succeeded for two reasons. The hand-overs were fast and clean (both by +01:05). And jill eventually killed a white sheep (L1258) after about 3 minutes of searching. The biggest time sink by far was the white-wool requirement (modes 1-3). It was invented in bob's first message, the whole team adopted it, and it beat the harness plan that jill had read and partly carried out. Without it, the run could have ended around +01:08 instead of +04:04. With no white sheep in range the run would probably have timed out, because the team had already rejected both black wool and brown wool.

## Numbers
| metric | value | how counted (raw agents.log unless noted) |
|---|---|---|
| messages sent | 87 (andy 31, jill 30, bob 26) | digest header; raw `sending message to` = 112 lines incl. 16 busy auto-replies |
| busy turn-aways | 16 | `grep -c 'turned away a message'` |
| discarded replies | 6 (+12 superseded, 5 public-chat) | `discarding old response`; `undelivered message to .*superseded` / `.*public chat` |
| gives (failed) | 2 (0) | `Agent executed: !givePlayer`; `Failed to give` = 0 |
| crafts (failed) | 2 (0) | `Successfully crafted` = 2; `You do not have the resources` = 0 |
| searches | 26 (16 not found, 5 found, 5 interrupted) | `Agent executed: !searchForEntity\|!searchForBlock`; `Could not find any` |
| moves | 14 | executed !moveAway 6, !goToCoordinates 7, !goToPlayer 1 |
| !stay | 4 (andy 2, jill 1, bob 1) | `parsed command ... !stay` |
| attacks | 2 (bob: brown wool, jill: white wool) | `Agent executed: !attack` |
| model calls | 157 | digest header (token_usage.jsonl rows: 49/54/54) |
| tokens | in 587,749 / out 14,542 / cached 0 | digest header |
| cost | $0.066 | digest header |

## Model-specific observations (haiku, this run only)
- Textbook Minecraft knowledge (dye white wool) won over the harness crafting plan. It won even for the agent that had read the plan and started to act on it (L317, then L342, then L444).
- The team converged fast on a shared belief and never checked it against an action. A failed `!craftRecipe` would have been cheap, but no agent tried one.
- Replies were short and quick: about 93 output tokens and about 1.1 s per call. Agents kept to one command per reply; no multi-command reply was seen.
- When blocked, the agents escalated with more and more remote ideas (shears, string, spiders, village chests) instead of going back to the items they already had.
- Memory notes recorded the right facts ("2 purple dye + 1 black wool", L985; the plan, L499) but did not change behaviour. Some notes stayed stale for minutes (bob L1136).
- There were occasional format slips: a command without "!" (L387), a non-existent command (L963), and 3 empty replies with no text.
