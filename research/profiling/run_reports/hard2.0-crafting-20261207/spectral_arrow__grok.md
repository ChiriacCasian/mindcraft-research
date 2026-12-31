# spectral_arrow · grok · 3 agents · successful

Run `hard2.0-crafting-20261207/20261207-192544_multiagent_crafting_requires_ctable_spectral_arrow_1_with_plan__depth_1_num_agents_3_grok-fast+grok-fast+grok-fast` · harness 09def9f50aa1 · 243 s of 500 s (spectral arrow crafted at +03:57) · cost $0.0556 · tokens in 426,100 / out 7,906 / cached 186,261 (43.7 %) · 161 model calls (grok-4-1-fast-non-reasoning) · average latency about 1.36 s (andy 1.37, jill 1.32, bob 1.42)

## Summary
The team held exactly what the recipe needs: 4 glowstone_dust, 1 flint, 1 stick, 1 feather and a crafting table. jill made herself the crafter at +00:21 (L164), and by +00:55 she held 3 glowstone_dust, the feather and the stick (L350). Only andy's flint and his 1 glowstone_dust were still missing. andy could not get a crafting plan (blocked) and his wiki search failed (L110), so he made up requirements: a lingering potion, then "4 feathers" (L203, L326). He went off hunting chickens, taking the flint, the glowstone and later jill's stick with him. jill's requests for the flint went into her conversation with bob or were turned away, so andy only saw one at +01:33. He then gave the flint within 3 s (L541, L560). The stick went from jill to andy and back. bob and andy killed chickens 80 blocks away for 4 feathers nobody needed. jill had every ingredient at +03:01 (L949) but kept asking for items for another 54 s before she crafted arrows (+03:55) and 2 spectral arrows (+03:57).

## Task and starting position
- Target: 1 spectral_arrow, crafting table required. Recipe from jill's plan (L108-109): 1 flint + 1 stick + 1 feather -> 4 arrow; 4 glowstone_dust + 1 arrow -> 2 spectral_arrow.
- Start: andy glowstone_dust 1, flint 1, crafting_table 1 (`!getCraftingPlan` blocked); jill glowstone_dust 2, stick 1; bob glowstone_dust 1, feather 1 (L57-66).
- Together the team had exactly 4 glowstone_dust, 1 flint, 1 stick and 1 feather, plus the table. Nothing had to be gathered, so the hand-overs were the only work.
- The plans came out differently per agent. jill's plan (L101-104) listed the true gaps: 2 glowstone_dust, flint and feather. bob's plan (L114-117) asked for 3 glowstone_dust, flint and an **oak_log**, because he holds no stick and the plan does not count jill's stick. jill's second plan, made after she gave her stick away, also asked for an oak_log (L624-626).

## Timeline
| time | agent | event |
|---|---|---|
| +00:09 | jill | `!getCraftingPlan`: missing 2 gd, flint, feather (L100-109) |
| +00:09 | andy | `!searchWiki("spectral arrow recipe")` not found (L110) |
| +00:10 | bob | plan asks for 3 gd, flint, oak_log (L113-125) |
| +00:21 | jill | sets herself as crafter: "Andy give me your flint, bob give me your glowstone_dust and feather. Then I craft!" (L164) |
| +00:22-00:25 | jill | two own replies run `!givePlayer("jill", ...)`: "You cannot give items to yourself." (L179, L187) |
| +00:31 | jill -> andy | 1 glowstone_dust, "Andy take my extra glowstone" (L198, L215) |
| +00:31 | andy | invents a requirement: "lingering potion (dragon breath+g water bottle)" (L203) |
| +00:35 | andy | places crafting table at (5,-60,-1) (L236) |
| +00:47 | bob -> jill | 1 glowstone_dust (L288) |
| +00:50 | andy -> bob | gd give fails: "jill picked up 1." (L312); jill now gd 3 (L325) |
| +00:53 | bob -> jill | feather (L339); bob's inventory empty (L347) |
| +00:55 | jill | gd 3, feather 1, stick 1. Missing flint + 1 gd, both held by andy (L350, L428) |
| +00:59-01:02 | andy | searches for chickens and cows, none found (L390, L401) |
| +01:03 | jill -> bob | her own reply gives away the feather; it fails: "you picked 1 back up." (L412) |
| +01:24 | jill -> andy | stick, after andy's "Share stick 1 to me or Bob" (L456, L488) |
| +01:33-01:36 | andy -> jill | first sees a flint request (L541), gives flint (L560) |
| +01:51 | jill | new plan asks for oak_log; "Plan sucks, can't craft sticks without wood." (L626, L648) |
| +01:58-02:07 | bob | walks ~80 blocks to a chicken, kills it, gets 2 feathers (L656-695) |
| +02:12 | andy | kills a chicken, "Picked up 0 items." (L712-713) |
| +02:14 | jill | reaches the crafting table (L727) |
| +02:26 | andy | second chicken: 2 feathers (L779) |
| +02:52 | andy -> jill | 2 feathers (L886) |
| +02:54 | jill -> andy | 1 gd, against her own words "no, wait I need it." (L875, L899) |
| +02:56 / +02:59 | andy -> jill | gd (L920), stick (L941). jill has everything at +03:01 (L949) |
| +03:01-03:22 | jill | keeps asking andy for stick/flint/gd (L950, L1028); memory "Need:1gd,stick,logs" (L959) |
| +03:41 | jill | `!craftable` lists arrow (L1140) |
| +03:44 | jill | `!craftRecipe("arrow", 1)` reply dropped without running (L1157-1158) |
| +03:55 | jill | "Successfully crafted arrow, you now have 4 arrow." (L1193) |
| +03:57 | jill | "Successfully crafted spectral_arrow, you now have 2 spectral_arrow." (L1205); task successful (L1227) |

## Behaviour
- **Leadership.** jill took the crafter role early and kept it (L164, L266, L875, L1008). bob accepted at once. He gave his glowstone at +00:47 and his feather at +00:53, then said the job was done (L344). andy never confirmed jill as crafter until late (L1095 "Drop any here for Jill to craft arrows!"). Before that he worked toward his own invented recipe, asked for items to be sent to himself or bob (L456), and thought "Craft table first?" (L203).
- **How the plan formed.** jill's plan was correct. bob's plan added an oak_log, but he dropped it after jill's L266 "No log needed Bob" and wrote at L257 "Wrong, spectral arrow is glowstone + arrow!". andy, with no plan and no wiki result, mixed in other recipes: a lingering potion (L203), "4 feathers total, 1 glowstone, 4 flint for 4 arrows" (L326) and blaze powder (L994, L1055). He never ran a check that would have corrected him.
- **Communication.** 99 messages and 19 busy turn-aways in 4 minutes. andy turned away 7 (3 from bob, 4 from jill), bob 7 (3 from andy, 4 from jill) and jill 5 (3 from andy, 2 from bob). All three often called `!startConversation` at the same moment. Each landed on a partner who was already busy, and the auto-reply "I'm talking to someone else" ended the attempt. In the first minute jill was talking with bob. She addressed andy *inside* that conversation, e.g. "Andy !givePlayer("jill", "flint", 1) please." (L164) and "Thanks Bob! Andy pls !givePlayer("jill", "flint", 1) quick!" (L391), so andy never got those messages. bob's own nudge to andy, "Andy send jill 1 flint quick", was the second command in his reply and never ran (L275). andy acted as soon as a request reached him: he got the flint request at L541 and gave the flint at L543.
- **How items moved.** Ten gives arrived, but several went the wrong way: gd jill->andy (L215), stick jill->andy (L488), gd jill->andy (L899). Two gives "failed" and helped by luck. andy's gd meant for bob was picked up by jill (L312), and jill's accidental feather give came back to her (L412).
- **Searching.** andy looked for chickens and cows at +00:59, before anyone had said feathers were short (L385, L396). From +01:29 bob joined, looking for "feather" blocks (L526) and then chickens (L531, L598). Both walked to x≈85-95 (L716, L768). They brought back 4 feathers and 2 raw chickens; none of them were needed.
- **Tracking.** jill checked `!inventory` 6 times and `!craftable` 6 times, but did not use the results. At +01:45 she asked "Andy, where's my flint?" (L605), 7 s after the flint reached her (L570). At +03:01 her inventory held gd 4, feather 3, flint 1, stick 1 (L949), yet she messaged "I got 2gd 3feather flint1" and asked for stick1 flint1 gd1 (L950). She repeated it at L1028 ("I got 2gd 3feather 1flint").
- **Beliefs vs. truth.** andy's memory said "Andy: glowstone_dust 2, flint 1, table@5,-60,-1, feather 1" (L437), but his `!inventory` at L428 showed gd 1, flint 1 and no feather. He said "No feathers Bob, I got 1." (L585) and "Sweet, 4 feathers now!" (L783) when he had 2 (L790). bob believed "Jill has confirmed she has all materials" (L361) at +00:58, when she still lacked the flint and 1 gd.

## Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | false or phantom requirement | costly | both | andy, bob, jill | caused the chicken hunt (~1.5 min) and the stick give-away | L117, L203, L326, L456, L585, L626, L648, L994, L1055 |
| 2 | futile search (unneeded chicken hunt) | costly | agent | andy, bob | andy away about +00:59 to +02:52; 4 feathers + 2 chickens unused | L385, L396, L526, L598, L655-695, L711-713, L750-779 |
| 3 | hold-and-wait | costly | agent | andy | flint held to +01:36, the 4th gd to +02:56, stick to +02:59 | L428, L560, L716, L920, L941 |
| 4 | requests in the wrong conversation / turned-away messages re-sent | costly | both | jill, andy, bob | andy first saw a flint request at +01:33; 19 turn-aways | L164, L196, L207, L275, L330, L391, L452, L541, L609, L652, L746 |
| 5 | items passed back and forth | costly | agent | jill, andy | stick round trip 1:35 min; gd sent the wrong way twice | L215/L325, L488/L941, L899/L920 |
| 6 | asking instead of tracking (stale self-inventory) | costly | agent | jill | 54 s between full inventory and craft | L570/L605, L949/L950, L959, L1028 |
| 7 | quoted command runs as own, incl. self-retraction | near-miss | both | jill | 2 rejected self-gives; feather and gd given away | L172/L179, L180/L187, L391/L412, L875/L899 |
| 8 | failed hand-over (item collecting) | near-miss | harness | andy, jill | none: both happened to help | L312, L412 |
| 9 | multi-command reply | minor | both | all | bob's flint nudge never sent; andy's gd give delayed ~20 s | L111, L275, L615, L822/L890, L985/L1018, L1182 |
| 10 | reply outside a conversation | minor | both | andy | 2 messages lost (the commands still ran) | L290, L544 |
| 11 | hallucinated commands | minor | agent | jill, andy | 4 wasted turns | L165, L341, L709, L1134 |
| 12 | reasoning leak as message | minor | agent | bob | one 1,248-char essay sent to jill | L353-367, L384 |
| 13 | craft command silently dropped | minor | harness | jill | ~8 s | L1157-1158, L1182 |

**1. False or phantom requirement.** With `!getCraftingPlan` blocked and the wiki search failing (L110), andy put together a recipe from other items: "Jill we need 4 glowstone dust, arrow (flint+stick+feather), lingering potion (dragon breath+g water bottle)." (L203). He then asked for "Need 4 feathers total, 1 glowstone, 4 flint for 4 arrows." (L326) and later "Craft blaze powder first?" (L994). The plan tool added a second, harness-made phantom. It counts only the caller's own inventory, so bob was told "- 1 oak_log" (L117). After jill gave away her stick, she was told the same (L626) and announced "Plan sucks, can't craft sticks without wood. Andy/Bob we need logs!" (L648). The feather phantom is what drove modes 2, 3 and 5.

**2. Futile search.** jill had the only feather the team needed from +00:55 (L350). andy still searched for chickens and cows within 64 blocks (L390 "Could not find any chicken in 64 blocks.", L401). bob tried `!searchForBlock("feather", 64)` and got "Invalid block type: feather." (L528). Both then walked ~80 blocks east (L656, L686) and killed three chickens. One kill gave "Picked up 0 items." (L713) and two gave 2 feathers each (L695, L779). jill ended with 5 feathers and used 1.

**3. Hold-and-wait.** From +00:55 the run was blocked only by andy's flint and his single glowstone_dust (L428 `- glowstone_dust: 1`, `- flint: 1`). He carried the gd, and from +01:24 jill's stick, out to x=84-97 (L716, L821). The gd reached jill at +02:56 (L920) and the stick at +02:59 (L941). That is about two minutes of the 4-minute run.

**4. Requests in the wrong conversation, turned-away re-sends.** jill asked andy for the flint at least 8 times. Most went into her conversation with bob: "Andy !givePlayer("jill", "flint", 1) please." (L164), "Thanks Bob! Andy pls !givePlayer("jill", "flint", 1) quick!" (L391). Others were bounced: "andy busy: in a conversation with bob, turned away a message from jill" (L452, L609, L652, L746). bob's relay "Andy send jill 1 flint quick so she can craft spectral arrow!" sat behind a give in a multi-command reply and was never sent (L275). The first request that reached andy came wrapped in the conversation-end message at +01:33 (L541). He answered at once: "Got the stick, thanks Jill! Here's my flint." (L543).

**5. Items passed back and forth.** The crafter gave away ingredients three times. She gave glowstone to andy, "Andy take my extra glowstone, then give me your flint!" (L198); it came back only through the failed give at L312. She gave the stick: "Andy here's the stick." (L466). Back on L456, andy had asked for it with "We need 4 feathers for arrows." andy returned the stick 95 s later (L941). She also gave a third gd after writing "no, wait I need it." (L875, L899).

**6. Asking instead of tracking.** At L570 jill's inventory shows flint 1. At L605 she wrote "Andy, where's my flint?". At L949 (+03:01) she held gd 4, feather 3, flint 1, stick 1, but at L950 she still asked "Send me stick1 flint1 gd1 now. I got 2gd 3feather flint1." Her memory at L959 reads "Need:1gd,stick,logs". She only acted after a fresh `!inventory` at L1114 and `!craftable` at L1140. That cost about 54 s at the very end of the critical path.

**7. Quoted command runs as own (self-retraction).** jill wrote her teammates' commands into her own replies. The parser ran the first one as hers. "Bob !givePlayer("jill", "glowstone_dust", 1) ..." gave "You cannot give items to yourself." (L180, L187). "!givePlayer("bob", "feather", 1) Thanks Bob!" (L391) sent the team's only feather to bob. It was saved only because "Failed to give feather to bob, it was never received: you picked 1 back up." (L412). At L875 she wrote "!givePlayer("andy", "glowstone_dust", 1) no, wait I need it." The give ran anyway (L899), followed by "Whoops wrong way Andy!" (L901).

**8. Failed hand-over (item collecting).** "Failed to give glowstone_dust to bob, it was never received: jill picked up 1." (L312) moved the gd to the crafter. That was better than the intended target, but only by chance. L412 is described under mode 7. Each case could as easily have stranded a unique item.

**9. Multi-command reply.** In this harness version the extra commands in a reply are dropped and the agent is not told. Losses seen: bob's `!startConversation` at L111 and L275, andy's second give at L822 (the gd went only at L890), bob's `!goToCoordinates` at L985 (re-issued at L1018), and jill's `!startConversation` at L1182.

**10. Reply outside a conversation.** andy twice replied to "system" while not in a conversation. Each time the harness answered "you were not in a conversation with bob, so your reply only went to public chat, which agents do not read" (L290, L544). The embedded gives still ran (L306-312, L554-560).

**11-13.** jill and andy used commands that do not exist: `!endConversation` (L165, L341, L1134) and `!goToBlock` (L709). bob sent a markdown essay, "## Explanation ... respond with a tab ('	') when there's nothing actionable to say" (L353-367). jill received it as a 1,248-char message (L384). jill's first `!craftRecipe("arrow", 1)` (L1157) was followed by "self prompt loop stopped" and no "parsed command", so it never ran. Her re-issue at L1182 worked.

## Harness issues seen in this run
- **Self-prompt reply dropped without notice.** jill's `!craftRecipe("arrow", 1)` (L1157) was discarded when andy's message arrived (L1152-1158). The log has no "discarding old response" line for it, unlike L322, L562 and L1055.
- **Interrupted give returns `undefined`.** bob's `!givePlayer("jill", "feather", 2)` interrupted his walk (L1066-1069). It was then itself "interrupted" and returned "got: undefined" (L1103-1104). The feathers reached jill only through her item-collecting mode (L1113).
- **Gives defeated by item collecting.** L312 and L412 (see failure mode 8).
- **Crafting plan from own inventory.** It produced the oak_log phantom (L117, L626).
- **Multi-command replies dropped silently** (this harness version): L275, L822 and others.
- **Unclear: a give reported as received.** jill's give at L899 reports "andy received glowstone_dust." But andy's next inventory line shows his gd going from 1 to 0 after his own give (L880 -> L914), and jill's gd jumps by 2 (L928). The tossed gd seems to have gone back to jill. The inventory lines might also have merged two changes, so the cause is unclear.
- Not a failure: after success, jill's and bob's inventories drop to `{}` (L1209, L1215). This looks like an end-of-task clear.

## What decided the outcome
**What made it work:** nothing was missing from the team's pool. jill took the crafter role within 21 s and kept it. bob handed over his gd and feather within a minute. andy, once a request actually reached him, gave the flint (L543) and later the gd and stick (L890-941) right away. The two failed gives happened to move items toward jill or keep them with her.

**What cost the most time:** the needed items were with jill at +00:55, except andy's flint and 1 gd. The craft happened at +03:55. The ~3-minute gap comes from: (1) andy's made-up "4 feathers" requirement, which sent him and bob on an 80-block chicken hunt; (2) during that hunt andy carried the flint (until +01:36), the last gd (until +02:56) and jill's stick (until +02:59); (3) jill's flint requests went into the wrong conversation or were turned away; (4) jill gave away her stick and later a gd; and (5) jill took 54 s to notice she held everything. With ~260 s to spare, the run still succeeded.

## Numbers
| metric | value | how counted (raw agents.log) |
|---|---|---|
| messages sent | 99 (andy 32, jill 39, bob 28) | `sending message to` 132 minus 33 `(auto)` |
| busy turn-aways | 19 (andy 7, bob 7, jill 5) | `turned away a message` |
| discarded / superseded replies | 3 + 5, plus 1 silent drop (L1157) | `discarding old response`, `superseded by a newer message` |
| replies lost to public chat | 2 | `undelivered ... only went to public chat` (L290, L544) |
| gives | 15 attempted: 10 received, 2 to self rejected, 2 failed (picked up), 1 interrupted/undefined | `parsed command ... !givePlayer`, `received <item>.`, `Failed to give`, `cannot give items to yourself` |
| crafts | 2 successful, 0 failed | `Successfully crafted` 2, `You do not have the resources` 0 |
| searches | searchForEntity 6, searchForBlock 2 (1 invalid), collectBlocks 1 (invalid), searchWiki 1; attacks 3 | `parsed command` plus `Invalid block type` lines |
| !stay / waiting | 0 `!stay`; 14 empty replies (andy 10, jill 3, bob 1) | `full response to X: """"` |
| hallucinated commands | 4 | `hallucinated command` |
| multi-command replies | ~18 | regex over `full response` lines, excluding commands inside a `!startConversation` text |
| model calls | 161 (117 conversation, 43 memory, 1 should_respond) | digest header, token_usage.jsonl |
| tokens | in 426,100 / out 7,906 / cached 186,261 | digest header |
| model latency | 219 s in total (andy 76.5, jill 81.8, bob 60.9) ≈ 30 % of 3 x 243 s agent-time; slowest call 10.4 s (andy) | sum of latency_ms in token_usage.jsonl |
| cost | $0.0556 | digest header |

## Model-specific observations (grok-4-1-fast-non-reasoning, this run only)
- Replies were very short (about 49 output tokens per call) and fast (about 1.36 s), so 161 calls cost under 6 cents.
- With no plan and no wiki result, andy stated recipes confidently that mixed in other items (lingering potion, blaze powder, 4 feathers / 4 flint) and never checked them (L203, L326, L1055).
- jill often wrote her teammates' commands into her own messages, with mid-reply corrections such as "No, wait wrong." (L164) and "no, wait I need it." (L875). This suggests she did not register that the first command in a reply runs as her own.
- Counts in its claims drifted from its inventory: "Sweet, 4 feathers now!" with 2 (L783), and memory claiming a feather andy never had (L437).
- It checked often but did not act on the checks: jill ran `!inventory`/`!craftable` 12 times, yet at L950 she messaged a stale count right after the L949 inventory change.
- Output was sometimes empty (14 replies, mostly andy) and once a long markdown "## Explanation" essay (bob, L353). That is unusual for a non-reasoning model whose other replies were terse.
- Its first instinct for a missing item was to go and hunt for it (chickens), not to ask who held it or re-check the recipe.
