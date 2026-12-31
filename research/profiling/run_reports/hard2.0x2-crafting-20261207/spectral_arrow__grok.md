# spectral_arrow · grok · 6 agents · timeout

**Run:** `hard2.0x2-crafting-20261207/20261207-195840_multiagent_crafting_requires_ctable_spectral_arrow_1_with_plan__depth_1_num_agents_6_grok-fast+…` · **harness** 09def9f50aa1 · **model** grok-4-1-fast-non-reasoning (all six agents) · **duration** 505 s (limit 500 s), score 0 · **cost** $0.2071 · **tokens** in 1,803,780 / out 39,481 / cached 963,321 (53% of input cached) · **model calls** 655 (478 conversation, 175 memory, 2 should_respond) · **avg latency** 1.35 s/call over all agents (andy 1.34, jill 1.23, bob 1.68, alex 1.25, kate 1.31, sam 1.32). Total model time was 881 s (583 s conversation, 296 s memory), which is 29% of the 6 × 505 agent-seconds. The longest call took 10.9 s.

## 2. Summary
Every item the target needs was in the team's starting inventories: 4 glowstone dust, a flint, a stick, a feather and a crafting table. At +04:03 jill held all four ingredients (L2275), and only andy's crafting table was missing. Andy believed he had already given her the table. His reply with that give was superseded and never ran (L1474), but at +03:24 he still said "sam yeah I gave jill my table flint 2gs." (L1948), and his inventory showed the table (L2101). Jill's crafting plan said "You have all items required to craft this item!" (L2560) and did not mention the table. She learned she needed one only when `!craftRecipe` failed at +04:43 (L2593). When andy finally gave the table at +04:59, kate's item collecting picked it up (L2712). Kate kept it for about a minute while she dug dirt. Meanwhile jill gave her flint and glowstone to bob (L3191, L3251), which broke up the full set. From then on, failed gives in the crowd scattered the items over five agents. Throughout the run the team was also chasing "blaze powder", "oak_log" and a Nether portal (none of these are needed), and the run timed out with every item still in the world.

## 3. Task and starting position
- **Target:** spectral_arrow x1 at a crafting table. Plan (L193-L196, L208-L209): `1 flint + 1 stick + 1 feather -> 4 arrow`, then `4 glowstone_dust + 1 arrow -> 2 spectral_arrow`. Both are 3x3 recipes, so the table is required.
- **Starting inventories (L111-L128):** andy {glowstone_dust 1, flint 1, crafting_table 1}; jill {glowstone_dust 1, stick 1}; bob {glowstone_dust 1, feather 1}; alex {}; kate {glowstone_dust 1}; sam {}.
- **Totals:** 4 gd, 1 flint, 1 stick, 1 feather, 1 table. That is exactly the recipe, with zero slack, and nothing had to be made except the arrow.
- **What the plans said:** agents without the stick were told to get "1 oak_log" for sticks: sam (L188), kate (L220) and bob (L240). Jill's plan listed only 3 gd, flint and feather (L201-L204). No plan mentions the crafting table. andy and alex could not use `!getCraftingPlan`. They opened with invented ingredients: andy said "gunpowder" (L230) and alex said "blaze powder" (L210).

## 4. Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:11 | sam, jill, kate, bob | `!getCraftingPlan`. Three of the plans list oak_log as missing (L188, L220, L240) |
| 00:11 | alex, andy | "Need glowstone dust, arrows, & blaze powder" (L210); "Need glowstone dust (I have 1), arrows, and gunpowder." (L230) |
| 00:12-00:13 | 4 agents → andy | All four open with andy, who is talking to alex. 4 turn-aways (L253-L272) |
| 00:22-00:25 | jill | "!givePlayer("bob", "glowstone_dust", 1) wait no, you give me." The give runs (L340, L356) |
| 00:43-00:48 | kate, andy | kate's gd goes to bob (L530). andy's gd to sam is grabbed by jill (L567). sam: "Thanks andy, got glowstone_dust." (L633) |
| 00:52-00:54 | andy→sam | Flint delivered (L654). sam holds it until +04:01 |
| 01:06 | jill, bob | Two gives fail in the same second, both grabbed by alex (L735, L745) |
| 01:38-01:49 | bob, jill | bob gives gd to jill (L1070). His feather give was the second command and did not run (L1050). jill gives a gd back to bob (L1136) |
| 02:05-02:16 | bob, alex, kate | feather bob→kate (L1271), gd alex→jill (L1315), feather kate→jill (L1373). jill has gd2, feather, stick (L1391) |
| 02:23 | jill→andy | 2 gd grabbed by bob (L1434) |
| 02:27 | andy | "here's mine + table + flint." The reply is superseded, so no give runs (L1473-L1474) |
| 02:41-02:52 | bob, kate | bob→sam 4 gd: "too close" (L1579), then grabbed by kate (L1632). kate gives the 4 gd to jill (L1682) |
| 03:02 | jill | The plan says she is missing only "1 flint" (L1762). sam has it |
| 03:24 | andy | "sam yeah I gave jill my table flint 2gs." (L1948). His own `!inventory` at +03:44 shows the crafting_table (L2101) |
| 04:01-04:03 | sam→jill | Flint delivered (L2253). **jill holds feather, stick, 4 gd and flint (L2275). Only the table is missing** |
| 04:27 | jill | Memory: "table(from Andy). Missing: blaze pwdr,oak_log." (L2446) |
| 04:40-05:02 | jill | Plan: "You have all items required" (L2560). `!craftRecipe("arrow",1)` fails three times with "requires a crafting table" (L2593, L2639, L2754) |
| 04:56-04:59 | andy→jill | "yeah got table!" (L2692). The table is grabbed by kate (L2712) |
| 05:10-05:13 | andy | `!placeHere` fails: "Don't have any crafting_table" (L2822). "shit kate took it." (L2848) |
| 05:22-05:29 | jill→andy | Flint give fails twice with "too close" (L2938, L2987) |
| 05:50-05:54 | jill→bob | After bob says "Gimme some to hunt more" (L3136), jill gives him the flint (L3191) and 4 gd (L3251). The full set is broken up |
| 06:01-06:04 | kate→andy | Table returned (L3342). bob holds gd4 and flint, jill holds feather and stick |
| 06:28 | kate | "Got ~30gd now, pooling to Andy!" The give fails with "You do not have any glowstone_dust" (L3503, L3512) |
| 06:48-06:54 | jill, bob, andy | Three gives grabbed by bystanders: feather→kate (L3676), flint→andy (L3759), table→sam (L3765) |
| 07:28-08:14 | bob, andy | Three more failed gives (L4091, L4253, L4545) |
| 08:21 | all | Timeout (L4596). bob has gd2 and flint (L4569). kate has gd2 and feather (L4469). jill has the stick (L4216). sam has the table (L3808) |

## 5. Behaviour
- **Plan formation.** The four agents who could run `!getCraftingPlan` had the right ingredients within 2 s (L249-L267). The two who could not (andy, alex) guessed: andy said gunpowder (L230), and alex said blaze powder "for lingering potion" (L535). These guesses spread. By the end, 246 of the 527 logged replies mention blaze. Even jill, who had the correct plan, wrote "Need 1bp for 2 spec arrows." (L3166). The oak_log line in three plans added "need log for sticks", although jill held the stick from the start. bob was still writing "Need oak_log for sticks." at +06:04 (L3344).
- **Leadership.** No one owned the craft. jill made herself the pool at +01:01: "everyone share to me then I craft!" (L706). alex relayed this to others (L938, L1006, L1211). andy first resisted ("kate ignore jill", L913; "Jill interferes." in memory, L862), then agreed from +02:04 to send to jill (L1263). His first item to actually move toward her was the table at +04:56. From +04:06 kate pushed "Pool all to Andy craft." (L2303) because andy had the table. At +07:29 andy said "pool to kate table!" (L4101), after the table had left kate. The pool target changed with every speaker.
- **Communication.** The team sent 429 messages and wrote `!startConversation` 310 times. Every one of the 30 ordered pairs talked, from 8 (kate→sam) to 23 (kate→bob) times. 173 messages were turned away because the receiver was busy, and 73 more automatic "!endConversation" messages were sent. Most messages were status broadcasts or "inv?" questions that ended with lines like "You got any? Pool res!" (L1491). Few contained a specific request to a specific holder.
- **Item movement.** 33 gives ran: 14 were delivered, 15 failed, and 4 had nothing to give or targeted the giver. Glowstone moved jill→bob→jill→bob and so on (L356, L1070, L1136, L3251). Items reached the right agent mostly by accident: alex, bob and kate each received glowstone dust through pickups (L745, L1434, L1632).
- **Beliefs vs. truth.** Agents often reported transfers that had not happened, because a reply was superseded, the command was a second command, or a bystander picked the items up. Examples: sam "Thanks bob! Got the glowstone dust." while holding only flint (L1750, L1755); jill "Got 2gd+1feather+1stick now thx." without the feather (L1110; L1050 only ran its first command); jill "Got table. Andy has table+feather now." (L3819); andy "sweet jill got the feather thx!" when kate had it (L3655, L3676). The most damaging was andy's table: he believed he had given it (L1948, L2139) while `!inventory` showed it (L2101, L2545).
- **Searching.** There were 36 `!searchForBlock` calls: gravel 14, oak_log 13, oak_leaves 2, obsidian 2, glowstone 2, dirt 1 and 2 invalid. Kate made 15 of them. She also collected dirt (L2684, L3200) on the theory "Dig dirt for flint chance." (L2244) and came to believe she had dug up 30 gd (L3633). There were also 12 `!searchWiki` calls (andy 6, alex 5, sam 1), and every one returned "not found".

## 6. Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence |
|---|---|---|---|---|---|---|
| 1 | Crafting table never reached the crafter | fatal | both | andy, jill | All ingredients sat idle with jill from +04:03 to +05:50 | L2275, L2560, L2593, L2639, L2754 |
| 2 | Phantom hand-over (believed a give had happened) | fatal | both | andy, jill, sam | Table kept by andy for 2.5 min after he "gave" it. Many wrong status reports | L1473-L1474, L1948, L2101, L2139, L2446, L1750 |
| 3 | Failed hand-over (bystander pickup / too close) | fatal | harness | all | 15 of 33 gives failed. The table was grabbed twice (L2712, L3765) | L567, L735, L745, L1434, L1632, L2712, L3676, L3759, L3765, L4091, L4253, L4545, L1579, L2938, L2987 |
| 4 | Items passed back and forth (complete set dismantled) | fatal | agent | jill, bob | jill gave away the flint and 4 gd at +05:50 after holding them for 1:47 | L3136, L3191, L3195, L3251 |
| 5 | False or phantom requirement (blaze powder, Nether, gunpowder) | costly | agent | andy, alex, then all | 246/527 replies, wiki and obsidian searches, distracted the crafter | L210, L230, L535, L1110, L2446, L3166 |
| 6 | False requirement from the plan (oak_log) | costly | both | sam, kate, bob | 13 oak_log and 2 leaves searches | L188, L220, L240, L3344 |
| 7 | No single owner / pool never converges | costly | agent | all | Pool target moved jill → andy → kate | L706, L913, L2303, L4101 |
| 8 | Multi-command reply | costly | both | bob, jill | Feather, stick and gd gives silently dropped | L1050, L1420, L1583, L3606 |
| 9 | Superseded / discarded replies | costly | harness | andy, sam, bob, kate, jill | 14 replies not sent (one carried the table give), 28 discarded | L1474, L3369, L634, L482 |
| 10 | Turned-away messages re-sent | costly | both | all | 173 turn-aways, 73 automatic conversation ends | L253-L272, L2855 |
| 11 | Futile search | costly | agent | kate, alex, bob, andy, sam | 36 block searches, 12 wiki searches, dirt digging | L1846, L2244, L2684, L3594, L4440 |
| 12 | Phantom resource (claimed items never held) | minor | agent | kate (relayed by jill, bob, sam, alex) | Everyone counted on "kate gd30+" | L3360, L3503, L3512, L3633 |
| 13 | Think-aloud command executed | minor | agent | jill | 2 unwanted gives, 1 self-give | L340, L356, L706, L735, L865, L872 |
| 14 | Command syntax errors | minor | both | jill, andy, bob, sam, kate, alex | 6 nested-quote errors, 8 blocked `!endConversation` | L657, L1264, L2206, L275, L1930 |
| 15 | Asking instead of tracking | minor | agent | all | Most of the 429 messages are "inv?" or "status?" | L2490, L3910 |

**1. Crafting table never reached the crafter.** At +04:03 jill held "feather":1, "stick":1, "glowstone_dust":4, "flint":1 (L2275). One give of andy's table would have allowed both crafts. Neither of them acted on it. Andy thought jill already had the table (mode 2). Jill's memory listed "table(from Andy)" (L2446). Her plan said "You have all items required to craft this item!" (L2560), with no word about a table. She found out only from `!craftRecipe`: "Crafting arrow requires a crafting table." (L2593, +04:43). Her first request for the table came at +04:52 (L2669).

**2. Phantom hand-over** (an agent believes a give happened that did not). Andy's reply "thx jill! got your 2gd. here's mine + table + flint." (L1473) was "superseded by a newer message from jill (reply not sent, !givePlayer not run)" (L1474). From then on he spoke as if the give had happened: "sam yeah I gave jill my table flint 2gs." (L1948) and "jill got the table flint gs from me." (L2139, +03:47). Three seconds earlier his `!inventory` had returned "crafting_table: 1" (L2101, +03:44). The same pattern appears in sam ("Thanks bob! Got the glowstone dust.", L1750, with inventory flint only at L1755), jill ("Got table but still says needs crafting table to craft arrow.", L2781) and andy again ("sweet jill got the feather thx!", L3655).

**3. Failed hand-over.** Of the 15 failed gives, 11 were picked up by another agent's item collecting, 1 was picked back up by the giver ("you picked 2 back up.", L4253) and 3 failed as "too close" (L1579, L2938, L2987). Two of these decided the run. At +04:59: "Failed to give crafting_table to jill, it was never received: kate picked up 1." (L2712). Kate was digging dirt next to them and gave the table back only at +06:01 (L3327), after jill asked "Return crafting table to Andy ASAP to craft arrows." (L3261). At +06:54 the table went astray again: "Failed to give crafting_table to jill, it was never received: sam picked up 1." (L3765). In the same second bob's flint for sam went to andy (L3759).

**4. Items passed back and forth.** At +05:44 bob, who was empty, asked jill: "U got extra flint/gd? Gimme some to hunt more." (L3136). Jill held the only complete ingredient set. She gave him the flint (L3191) and then "Good, you got flint. Here's my gd too for pool." (L3195, L3251). When the table returned to andy at +06:04 (L3342), the ingredients were split between bob and jill. Earlier, glowstone had already been passed jill→bob, bob→jill, jill→bob (L356, L1070, L1136).

**5. Phantom requirement: blaze powder.** The two agents without plan access opened with invented ingredients: "Need glowstone dust, arrows, & blaze powder." (L210) and "Need glowstone dust (I have 1), arrows, and gunpowder." (L230). Alex added "Need 1 blaze powder for lingering potion first." (L535), mixing in the tipped-arrow recipe. andy heard sam list glowstone, flint, feathers and oak_log (L508) and kept the error: "Need blaze powder for it. Oak log for sticks ok." (L517). The idea spread to agents who had the right plan: jill wrote "Sam help find blaze powder?" (L1110), "Missing: blaze pwdr,oak_log." (L2446) and "Need 1bp for 2 spec arrows." (L3166). It produced 12 wiki searches, obsidian searches (L3594, L4390), andy's `!searchForBlock("blaze", 128)` (L1172) and talk of Nether portals in most late messages (185 replies mention the Nether).

**6. False requirement from the plan: oak_log.** The plans of sam, kate and bob list "1 oak_log" (L188, L220, L240) because each plan is computed from that agent's own inventory, so jill's stick does not count. The world had no oak_log within 128 blocks (L771, L986). bob still wrote "Need oak_log for sticks." at +06:04 (L3344).

**7. No single owner.** jill said "everyone share to me then I craft!" (L706). andy, who held the table, said "kate ignore jill" (L913). kate said "Pool all to Andy craft." (L2303). andy later said "pool to kate table!" (L4101). Items were sent to whoever the giver last heard about.

**8. Multi-command reply.** In this harness the agent is not told that extra commands did not run. 43 replies contained two or more commands. bob wrote "!givePlayer("jill", "glowstone_dust", 1) !givePlayer("jill", "feather", 1) Jill got my stuff, let's craft!" (L1050). Only the glowstone moved (L1064-L1070), and jill believed she had the feather (L1110). jill's 3-give reply to andy (L1420) and her 2-give reply at L3606 each moved only the first item. bob's `!moveAway(2) !givePlayer(...)` (L1583) moved but did not give.

**9. Superseded and discarded replies.** 14 replies were "superseded by a newer message" and 28 generated replies were discarded ("received new message while generating"). The costliest was andy's table and flint give (L1474). andy's later "gimme that gd/flint" to bob was also superseded (L3369).

**10. Turned-away messages re-sent.** At +00:12 all four agents who opened a conversation went to andy (L253-L272). 173 turn-aways followed over 8 minutes, about one every 3 s. andy's request for the table, "kate return table to jill or me asap" (L2848), was turned away because kate was talking to alex (L2855).

**11. Futile search.** kate made 15 block searches (gravel, oak_log, oak_leaves, dirt) and said "I'll hunt flint." (L1846) while sam held the team's flint. She then collected dirt (L2684, L3200) on the theory "Dig dirt for flint chance." (L2244). alex dug down 3 blocks (L4440). andy searched for "glowstone" and "glowstone_dust" (L1117, L3274). The flint and the glowstone dust already existed in teammates' inventories.

**12. Phantom resource.** kate wrote "I digging gd x30+." (L3360) and "Got ~30gd now, pooling to Andy!" (L3503), but the give returned "You do not have any glowstone_dust to discard." (L3512). Her memory read "Kate:dirt x22+20+30gd" (L3633). jill, bob, sam and alex repeated "kate gd30+" (L3375, L3487, L4001, L3726).

**13. Think-aloud command executed.** jill typed a give and then retracted it in the same reply: "!givePlayer("bob", "glowstone_dust", 1) wait no, you give me." (L340). The give ran (L356). She did the same at L706, and that give ran too (L727-L735). "Bob !givePlayer("jill", "glowstone_dust", 1)" (L865) ran as her own command and got "You cannot give items to yourself." (L872). andy wrote the same pattern at L3368, but that reply was superseded.

**14. Command syntax errors.** Agents nested `!givePlayer(...)` inside a `!startConversation` message. The quoting broke the parser 6 times ("given 0 args": L657, L1011, L1264, L2083, L2206, L3485). `!endConversation` was rejected 8 times (L275, L298, L1930, L1949, L3026, L3051, L3144, L4520), although the goal text recommends it (see section 7).

**15. Asking instead of tracking.** Late in the run, most messages still ask for inventories that had been posted many times, for example "sam you sent 4gd flint to jill? inv now?" (L2490) and "Jill status? Pool has feather1 stick1 gd8 flint2?" (L3910). The second one quotes counts that never existed.

## 7. Harness issues seen in this run
- **Item-collecting mode grabs dropped gives.** 11 gives were taken by a bystander and 1 by the giver, including both table hand-overs (L2712, L3765).
- **The crafting plan omits the crafting table.** "You have all items required to craft this item!" (L2560) was shown to an agent with no table, for a task with `requires_crafting_table: True`. The plan text (src/utils/mcdata.js `formatPlan`) never mentions a table.
- **The plan is computed from one agent's inventory.** This produced the "1 oak_log" line (L188, L220, L240) while a stick existed.
- **The goal text recommends a blocked command.** It says "You can even end current conversation with any agent using endConversation command", and the automatic busy reply contains `!endConversation("<name>")`. The command is rejected as nonexistent 8 times (known issue H1 in research/project/failures_and_fixes.md).
- **Extra commands in a reply are dropped silently** (harness 09def9f50aa1), and superseded replies drop their gives (L1474).
- 49 `full response ... ""` / `no response` lines have no matching model call with empty output in token_usage.jsonl. They look like internal no-ops, not model output, and are excluded from the counts.

## 8. What decided the outcome
1. andy and alex had no plan, guessed blaze powder or gunpowder, and the team adopted it (L210, L230, L1110). Together with the plan's oak_log line, this kept every agent hunting for items that were not needed.
2. Because jill, bob, kate and sam ran gives, the ingredients nevertheless reached jill by +04:03 (L2275). The table stayed with andy, who believed it had already gone in a superseded reply (L1474, L1948).
3. The plan told jill she had everything (L2560). She found the table requirement at +04:43 (L2593) and asked for it at +04:52 (L2669).
4. andy's give at +04:59 was picked up by kate (L2712), who kept it for about a minute.
5. In that gap, jill handed her flint and glowstone to bob on request (L3191, L3251), splitting the set.
6. The table came back to andy at +06:04 (L3342), but the next three gives (feather, flint, table) all went to bystanders at +06:48-06:54 (L3676, L3759, L3765). After that the items stayed scattered over five agents until the timeout at +08:21 (L4596).

## 9. Numbers
| metric | value | how counted (grep on agents.log) |
|---|---|---|
| messages sent (agent-written) | 429 | `sending message to` lines without `(auto)` |
| busy turn-aways | 173 | `turned away a message`. There were also 73 automatic `!endConversation` messages |
| discarded replies | 28 | `discarding old response` |
| superseded / undelivered replies | 14 / 23 | `superseded by a newer message` / `undelivered message` |
| gives run (delivered / failed) | 33 (14 / 15) | `Agent executed: !givePlayer`. Plus 3 "You do not have any" and 1 "cannot give items to yourself" |
| failed gives by cause | 11 bystander, 1 self, 3 too close | `Failed to give` lines |
| crafts (succeeded / failed) | 3 (0 / 3) | `Agent executed: !craftRecipe`. All 3 failed with "requires a crafting table" |
| block searches / wiki searches | 36 / 12 | `Agent executed: !searchForBlock` / `!searchWiki`. None found a useful block |
| `!getCraftingPlan` / `!inventory` / `!craftable` | 15 / 29 / 5 | `Agent executed:` lines |
| `!stay` or waiting commands | 0 | `!stay` |
| replies with ≥2 commands | 43 | count of `!cmd(` per `full response` line |
| hallucinated / malformed commands | 9 / 6 | `Agent hallucinated command` / `was given 0 args` |
| model calls | 655 (478 conv, 175 memory, 2 should_respond) | digest header and token_usage.jsonl |
| tokens | in 1,803,780 / out 39,481 / cached 963,321 | digest header |
| cost | $0.2071 | digest header |

## 10. Model-specific observations (grok-4-1-fast-non-reasoning, this run only)
- **Fast, terse and abbreviated.** Calls averaged 1.35 s. Messages use short forms ("gd", "bp", "gs", "pwdr", "obs10"), and many replies are a single `!startConversation` carrying a long status line.
- **Recipe knowledge without a plan was wrong and stuck.** Both agents without the plan invented ingredients from tipped-arrow or potion recipes (L210, L230, L535). andy kept "blaze powder" after sam named the real ingredients to him (L508, L517). jill, who had the correct plan, adopted it too (L3166).
- **Claims are not checked against inventory.** andy repeated that he had given the table while `!inventory` showed it (L2101, L2139). kate reported 30 gd she never had (L3503). Memory summaries carried these claims forward ("Gave table/flint/gs to Jill", andy's memory at L2577).
- **Commands are written as thinking aloud.** Agents typed gives and then "wait no" (L340, L706, L3368), wrote commands for other agents into their own reply (L865), and nested commands inside message strings (6 parse errors).
- **Volume over precision.** 429 messages and 310 conversation openings in 8.4 min, mostly broadcasts that ask everyone for inventories and Nether plans. Agents rarely sent a request naming the holder of an item (exceptions: L2669, L3261).
- **Cheap per call.** $0.207 for 655 calls. 53% of input tokens were cached. Memory updates used 27% of calls but more than half of output tokens (20,227 of 39,481).
