# gray_wool · grok · 6 agents · successful

Run `hard2.0x2-crafting-20261207/20261207-195421_multiagent_crafting_requires_ctable_gray_wool_1_with_plan__depth_2_num_agents_6_grok-fast x6` · harness 09def9f50aa1 · 119 s, gray_wool crafted at +01:56 (L1265), score 1 · cost $0.0471 · tokens: input 413,486, output 7,252, cached 217,844 (53% of input) · 152 model calls (grok-4-1-fast-non-reasoning; 116 conversation, 35 memory, 1 should_respond) · average latency 1.31 s per call (median 1.12 s, max 10.2 s; per-agent averages 1.20-1.56 s). Model wait per agent (sum of latencies): 26.7-39.0 s, about 22-33% of the run.

## Summary
The recipe was short (ink_sac -> black_dye, bone_meal -> white_dye, the two dyes -> 2 gray_dye, gray_dye + black_wool -> gray_wool). The three ingredients were spread over andy, jill and bob. bob gave his black_wool to jill at +00:27, which made jill the crafter, and she made white_dye at +00:58. Most of the run went into getting andy's single ink_sac to her. andy's first give (+00:46) was picked up by alex's item collecting. alex then gave it back to andy instead of to jill. andy kept saying "Alex took ink sac" while he had it, and only gave it again at +01:17 after jill asked once more. jill got it at +01:23 but asked kate and sam for an ink_sac for another 17 s before !craftable showed she could make black_dye. After that she did the three crafts in 12 s (+01:44 to +01:56). The other three agents and andy chased a recipe nobody had: "white wool + light gray dye", invented by alex and andy, whose !getCraftingPlan was blocked. Their 9 sheep, squid, skeleton and water searches all failed, but none of this touched jill's materials.

## Task and starting position
- Crafting plan (sam L188-L199, same chain for every agent who could call it): 1 ink_sac -> 1 black_dye; 1 bone_meal -> 1 white_dye; 1 black_dye + 1 white_dye -> 2 gray_dye; 1 gray_dye + 1 black_wool -> 1 gray_wool. The task is labelled "requires_ctable", but every step is a 2-ingredient recipe. jill never held a crafting table (her inventory lines L177-L1225) and crafted all four steps without one.
- Starting inventories: andy ink_sac 1, crafting_table 1 (L123); jill bone_meal 1 (L111); bob black_wool 1 (L116); alex, kate, sam empty (L114, L121, L119). Team totals matched the requirement exactly, with no spare. Nothing had to be gathered.
- Each crafting plan is computed from the caller's own inventory, so each lists different "missing" items: jill ink_sac + black_wool (L201-L203), bob ink_sac + bone_meal (L214-L216), sam and kate all three (L189-L192, L229-L232).
- !getCraftingPlan was blocked for andy (agent 0) and alex (agent 3). Both tried !searchWiki and failed (L224, L225).

## Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:10-00:11 | sam, jill, bob, kate | !getCraftingPlan; each sees its own "missing" list (L188-L239) |
| 00:10 | andy, alex | !searchWiki fails for both (L224, L225) |
| 00:11 | alex | invents the recipe: "Need light gray dye + white wool." (L245) |
| 00:12 | jill, sam, bob, kate | all four open a conversation with andy at the same moment; all four are turned away (L255-L273) |
| 00:21-00:27 | bob -> jill | bob: "You have bone_meal, perfect!" and gives black_wool (L339); it arrives (L385, L437) |
| 00:36 | jill | asks andy for ink_sac (L512) |
| 00:41 | andy | !givePlayer jill ink_sac (L550) |
| 00:46 | andy, alex | give fails: "alex picked up 1" (L589, L601) |
| 00:49-00:54 | alex -> andy | alex gives the ink_sac to andy, not jill (L647, L699); andy holds it again (L726) |
| 00:53 | jill | "Got ink_sac from you andy, thx!" (L719). False: she never had it (L656) |
| 00:56 | andy | "Alex snagged the ink sac." (L745), while holding it |
| 00:58 | jill | crafts white_dye (L762) |
| 01:05 | jill | plan now lists only "1 ink_sac" missing (L822) |
| 01:02-01:13 | sam, bob | sam passes on "Kate's plan: you bone meal" (L806); bob searches for skeleton skulls (L878) |
| 01:11 | jill | asks andy for ink_sac again (L870) |
| 01:17 | andy | "!givePlayer("jill", "ink_sac", 1) Nah I gave it away already..." The give runs (L937) |
| 01:21-01:23 | andy -> jill | jill receives ink_sac (L980, L993) |
| 01:26-01:35 | jill | asks kate and then sam for an ink_sac she already holds (L1031, L1094) |
| 01:40 | jill | !craftable lists black_dye (L1129-L1132) |
| 01:44 | jill | crafts black_dye (L1177) |
| 01:49 | jill | crafts gray_dye, 2 from 1+1 (L1224, L1225) |
| 01:55 | sam | "Team: list what each has now!" (L1248) |
| 01:56 | jill | crafts gray_wool; task successful (L1265-L1267) |

## Behaviour
- **Leadership and plan.** Nobody named a leader. bob chose the pool: he saw jill's bone_meal and gave her his wool (L339), then told her "Now you craft the gray_dye ... Deal?" (L406). jill followed her own crafting plan step by step and was the only agent who used the correct recipe all the way through. kate wrote a role assignment (L499, L533), but it was built on alex's guesses ("Andy ink sac, Bob bone meal?, Jill black wool + bone meal.", L479) and gave bob a bone_meal he never had.
- **Two recipes in the team.** andy and alex had no plan. They said gray wool needs white wool: andy "Need white wool too! Who's getting sheep?" (L550), and alex was still at it at +01:55 (L1247 memory). kate wrote it into her memory as "Correct recipe: white_wool + light_gray_dye" (L839). Of 77 natural-language messages, 43 mention white wool or sheep (alex 14, andy 8, kate 7).
- **Communication.** Everyone messaged everyone. There were 99 messages and 42 busy turn-aways, spread across all agents. Busy agents turned away: andy 9, jill 8, alex 7, bob 7, sam 6, kate 5. Senders turned away: kate 10, alex 9, bob 9, sam 7, andy 4, jill 3. There were also 15 automatic !endConversation messages when an agent switched partners. 32 of the 77 messages asked another agent about their inventory. jill ran 10 inventory, craftable and plan checks. While she was in a conversation with andy, those command-only replies were sent to andy as chat lines (L461 "!inventory", L759 "!craftRecipe(...)").
- **Item flow.** black_wool went bob -> jill in one step. The ink_sac went andy -> (dropped, alex picked it up) -> alex -> andy -> jill, three gives in total (L585-L589, L695-L699, L976-L980). bone_meal never moved.
- **Crafting.** jill did all four crafts and checked !craftable between steps (L1193, L1226), which cost about 3 s per step.
- **Searching.** kate, sam, alex and bob ran 9 searches (water, squid, cow, sheep x3, skeleton_skull x2, skeleton). All 9 failed, and none of the items searched for was needed. kate also ran !goToSurface on a flat world (L1000). None of this delayed jill.

## Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | Failed hand-over (bystander pickup) | costly | harness | andy, alex | the first ink_sac give at +00:46 was lost; it arrived 35 s later | L550, L589, L601 |
| 2 | Items passed back and forth | costly | agent | alex, andy | the ink_sac went back to andy instead of on to jill | L647, L699, L726 |
| 3 | Untested belief (stale own inventory) | costly | both | andy | andy held the ink_sac for 23 s (+00:54 to +01:17) while saying alex had it | L726, L745, L902, L937 |
| 4 | Asking instead of tracking | costly | agent | jill (all) | 17 s on the critical path (+01:23 to +01:40); 32 inventory questions in all | L993, L1031, L1094, L1129 |
| 5 | False or phantom requirement (white wool + light gray dye) | costly | both | alex, andy, kate | 43 messages and 3 sheep searches (+1 discarded); it fed into mode 2 | L245, L550, L647, L839 |
| 6 | Phantom receipt | minor | both | jill | about 15 s with a false "I have ink_sac" belief | L552, L719, L822, L854 |
| 7 | Multi-command reply | minor | both | alex, andy, jill, bob | andy was never told the ink_sac came back; 3 of jill's opening messages to other agents were never sent | L387, L647, L720, L937 |
| 8 | Stale second-hand information (role chain) | minor | agent | alex, kate, sam, bob | bob spent about 40 s (+01:11 to +01:49) on bone and skeleton searches | L479, L499, L806, L1209 |
| 9 | Futile search | minor | agent | kate, sam, alex, bob | 9 failed searches and 1 goToSurface | L541, L619, L846, L1167 |
| 10 | Turned-away messages re-sent | minor | both | all | 42 turn-aways; the first ink_sac request to andy (+00:12) only got through at +00:36 | L255, L512 |
| 11 | Near-miss: destructive craft offered | near-miss | both | jill | none. Crafting white_wool would have used up white_dye and black_wool | L1131, L1197 |
| 12 | Over-constraint (craft at andy's table) | minor | agent | alex, bob, andy | none; jill ignored it | L937, L1042, L1109 |

**1. Failed hand-over.** andy's first give reached jill, but alex's item collecting picked up the dropped item before she did: "Failed to give ink_sac to jill, it was never received: alex picked up 1." (L589), and alex logged "Picked up 1 items (1 ink_sac)." (L601). This was the only failed give of the run, and it was on the critical path.

**2. Items passed back and forth.** alex treated the picked-up ink_sac as his and gave it to andy, not to jill, the intended recipient: "Got my ink sac, Andy use for black dye? Then dye white wool gray." (L647). His reasoning came from the invented recipe (mode 5), in which andy, who had the table, makes the dye. The item reached andy at +00:52-00:54 (L699, L726), 13 s after andy had first given it away.

**3. Untested belief.** After the failed give, andy believed alex still had the ink_sac. He never checked his inventory again after L603. alex's reply contained a second command, `!startConversation("andy", "Andy got my ink sac! ...")`, which never ran (mode 7), so andy was never told the item had come back. andy told jill "Alex snagged the ink sac. I got crafting table." (L745), and later "Got table. Alex took ink sac." (L902; that reply was superseded and never sent). When jill asked again, andy answered "!givePlayer("jill", "ink_sac", 1) Nah I gave it away already, alex grabbed it. Check him." (L937). His words were wrong but the command was right, and the give succeeded (L980).

**4. Asking instead of tracking.** jill got the ink_sac at +01:23 (L993). She kept asking for one anyway: to kate, "share 1 ink_sac to me!" (L1031), and to sam, "sam! jill needs 1 ink_sac asap" (L1094). She found out only from !craftable at L1129 ("Sweet, can craft black_dye from ink_sac!", L1171). Across the team, 32 messages asked for inventories, ending with sam's "Team: list what each has now!" (L1248) one second before the win.

**5. False requirement.** With no crafting plan, alex invented "Need light gray dye + white wool." (L245) and andy took it up ("Need white wool too! Who's getting sheep?", L550). kate adopted it after talking to alex: "Correct recipe: white_wool + light_gray_dye" (L839, memory). It led to sheep searches (L846, L900, L1137, and one discarded at L1039) and to alex's misrouted give (mode 2). jill never accepted it, because her plan said black_wool (L210).

**6. Phantom receipt.** andy's reply "!givePlayer("jill", "ink_sac", 1)" was sent to jill as a chat line (L552) before the give failed. jill read the command as a delivery: "Got ink_sac from you andy, thx! ... I have bone_meal, black_wool, ink_sac." (L719). Her inventory at L654-L656 showed only bone_meal and black_wool. Her own !inventory and !getCraftingPlan corrected her (L781-L783, L822), and she asked andy again at L854/L870.

**7. Multi-command reply.** In this harness only the first command runs and the agent is not told about the others. Cases: alex's L647 (the notice to andy was dropped); andy's L937, where "!placeHere("crafting_table")" did not run; bob's L339. In three of jill's replies the first command was rejected ("Agent hallucinated command: !endConversation", L387, L855; "Agent hallucinated command: !craft", L720), and the whole reply was dropped. Her startConversation calls to alex (L386, L719) and bob (L854) were never sent: jill's first real message to alex went out only at L971.

**8. Stale second-hand information.** alex's guess "Andy ink sac, Bob bone meal?, Jill black wool + bone meal." (L479) became kate's "Andy get ink sac to black dye, Bob bone meal to white dye, Jill black wool." (L499). sam passed it on to bob: "Kate's plan: you bone meal for white dye. Got bones?" (L806). bob, whose inventory was empty, went bone hunting: "Sam, plan: I hunt bones, you share if have." (L1209), with searches at L878, L1161 and L1182.

**9. Futile search.** All 9 searches failed, for example kate "Could not find any water in 64 blocks." (L543), sam squid and cow (L620, L668), and bob "Could not find any skeleton_skull in 128 blocks." (L891). Every item searched for was either already in the team (ink_sac, bone_meal) or not needed at all (white wool, water).

**10. Turned-away messages re-sent.** At +00:12 jill, sam, bob and kate all opened a conversation with andy at once and were all turned away, e.g. "busy: in a conversation with alex, turned away a message from jill" (L255). They then crowded jill (L303-L331) and bob (L348-L371) in the same way. jill's question about the ink_sac reached andy only at +00:36 (L512).

**11. Near-miss: destructive craft offered.** While jill held white_dye and black_wool, !craftable listed "white_wool" (L1131, L1197), because white_dye + black_wool -> white_wool. Four teammates were pushing for white wool, for example alex: "Can trade black wool for white?" (L786; it was turned away at L790). If jill had made white_wool, it would have used up the only white_dye and the only black_wool, and the task could not have been finished. She followed her plan instead.

**12. Over-constraint.** alex and bob assumed the final craft had to happen at andy's table: "Let's craft gray wool there!" (L1109), "Alex says craft at your table." (L1042). andy wanted to place the table (L937). jill never had a table and did not need one.

## Harness issues seen in this run
- Bystander item collecting broke a give (L589, L601), and the receiver was not told. This is the root of modes 1-3.
- Multi-command replies: extra commands were dropped silently (L647, L937, L339), and there is no "commands not run" line in this harness version (0 matches).
- The goal text tells agents "You can even end current conversation with any agent using endConversation command" (in bot_*/memory.json), and every busy auto-reply ends with `!endConversation("...")` (e.g. L306). But the task blocks !endConversation because the run starts with a conversation (src/agent/tasks/tasks.js). The agents copied it 3 times (L387, L746, L855). Each time it was rejected as "hallucinated", and the rest of the reply was dropped.
- Command-only replies in a conversation are sent to the partner as chat (L461, L552, L759). This caused jill's phantom receipt (mode 6). One of jill's echoed commands also superseded andy's reply at L674, and her automatic !endConversation superseded his reply at L903.
- Replies thrown away: 4 "discarding old response" (L433, L669, L1039, L1081) and 3 "superseded" (L674, L903, L1036). 3 messages went only to public chat (L615, L985, L1016).
- 20 reply lines are empty (`full response to X: """"`) and have no matching model call in token_usage.jsonl (e.g. kate L689 at 18:55:25.9; her nearest calls were at 18:55:24.3, a memory call, and 18:55:26.5). They look like harness-side skips, not model output. No effect seen.

## What decided the outcome
It succeeded because the materials were few, the plan was correct for the three agents who could see it, and bob made jill the pool in the first 30 s. jill followed the plan exactly and did not take up the white-wool idea that most of her teammates were spreading. The critical path was a single item, andy's ink_sac. One harness failure (the bystander pickup), alex's misrouted give and andy's stale belief stretched its delivery from about 5 s to 40 s (+00:41 to +01:21). jill not checking her inventory then added about 17 s (+01:23 to +01:40). With a clean hand-over the run would probably have ended around +01:00 instead of +01:56. The searches and the white-wool discussion cost tokens but not time on the path, because none of those agents held a needed item after +00:54.

## Numbers
| metric | value | how counted (grep on agents.log unless noted) |
|---|---|---|
| messages sent | 99 (77 natural-language) | `sending message` without `(auto)`; natural-language = those not starting with `!` |
| busy turn-aways | 42 (+15 auto !endConversation) | `turned away a message`; `(auto)` = 57 |
| discarded / superseded replies | 4 / 3 | `discarding old response`; `superseded by a newer message` |
| undelivered (public chat only) | 3 | `undelivered message` minus superseded (6 - 3) |
| gives (failed) | 4 (1) | `Agent executed: !givePlayer`; `Failed to give` |
| crafts (failed) | 4 (0) | `Successfully crafted`; `You do not have the resources` |
| searches | 9 failed + 2 !searchWiki failed + 1 goToSurface | `Agent executed: !searchFor`, `!searchWiki` |
| !stay or waiting commands | 0 | `!stay` |
| hallucinated commands | 4 | `Agent hallucinated command` |
| empty reply lines | 20 | `full response to X: """"` |
| model calls | 152 | digest header; token_usage.jsonl |
| tokens | in 413,486 / out 7,252 / cached 217,844 | digest header |
| cost | $0.0471 | digest header |

## Model-specific observations
- Replies were very short and fast: about 48 output tokens per call and a median latency of 1.12 s, with texting-style messages ("u got any? gimme or tell who has!", L968).
- The two agents without a crafting plan invented a recipe within 1 s of the failed wiki search (L245) and kept it to the end (alex memory L1247). The agents that had the plan never corrected them.
- Words and action came apart: andy's L937 gives the ink_sac while saying he no longer has it. jill's L719 claims an item her last !inventory did not show.
- Agents copied the format of system and auto-reply text as commands (`!endConversation(...)`, L386, L745, L854) and invented `!craft` (L719), even after a rejection: jill did it twice.
- Agents broadcast more than they listened: each agent opened conversations with almost every teammate, and the opening questions were nearly identical ("what's your inventory?", L251-L269). The same assignment was relayed second-hand ("Kate's plan: ...", L713, L806, L881).
- jill alone checked the world state often (!craftable 5 times, !inventory 3, !getCraftingPlan 2). Her checks came between conversations, not right after a delivery, which is how the 17 s gap in mode 4 arose.
