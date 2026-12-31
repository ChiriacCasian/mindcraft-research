# gray_wool · gpt-luna · 3 agents · successful

Run folder: `hard2.0-crafting-20261207/20261207-192056_multiagent_crafting_requires_ctable_gray_wool_1_with_plan__depth_2_num_agents_3_gpt-luna+gpt-luna+gpt-luna` · harness 09def9f50aa1 · **175 s** of 500 s (success at +02:52, L744-745) · cost **$0.0264** · tokens in 257,623 / out 15,282 / cached 78,266 (30 % of input) · **98 model calls**, 0 errors · avg latency andy 2.42 s (35 calls), jill 2.37 s (30), bob 3.05 s (33). Summed model time ≈ 85 s andy, 71 s jill, 101 s bob, i.e. 40-58 % of each agent's 175 s was spent waiting on the model.

## Summary
The team had every ingredient from the start, and bob's crafting plan (L212) showed the shortest path: dye bob's black wool with gray dye. At +00:26 andy claimed that black wool "can’t be dyed lighter" (L168). Jill repeated the claim, and bob, after first defending the plan (L306), gave it up at +01:25 (L427). By then he held black_dye, white_dye and black_wool and could have finished alone. Instead, jill and andy went sheep hunting (two searches, three attacks), and andy killed a sheep for white wool (L521). Bob then sent his gray dye to andy. Andy's craft with white wool failed, and the failure message listed `black_wool` (L672). Andy asked bob for his black wool, and the craft succeeded at +02:47 (L724). The false white-wool requirement cost about 85 s. In a 175 s run, 13 busy turn-aways and 12 discarded replies added more friction.

## Task and starting position
- Target: 1 gray_wool. The task metadata says a crafting table is required, and there are no missing items (header L3).
- Ingredient tree, from bob's `!getCraftingPlan` (L203-212):
  - ink_sac -> black_dye
  - bone_meal -> white_dye
  - black_dye + white_dye -> 2 gray_dye
  - gray_dye + black_wool -> gray_wool

  All four recipes fit the 2x2 grid. Bob crafted three of them with no crafting table in his inventory (L352, L412, L626; his inventory never held a table, L627).
- Starting inventories (L57-63):
  - andy: ink_sac 1, crafting_table 1. `!getCraftingPlan` is blocked for him (header L6).
  - jill: bone_meal 1.
  - bob: black_wool 1.
- Nothing had to be gathered. The only real work was moving the ink sac and bone meal to the black-wool holder and doing four crafts. The white wool and shears the agents chased were never needed.

## Timeline
| +mm:ss | agent | event (L) |
|---|---|---|
| 00:10-00:14 | all | All three open conversations at the same moment (L105, L107, L109, L126). Bob discards a reply (L132) and turns andy away (L140). |
| 00:26 | andy | First false claim: "Bob’s black wool can’t be dyed lighter, so we still need white wool." (L168) |
| 00:31 | jill | Repeats it: "We’ll need white wool; gray dye won’t lighten Bob’s black wool." (L189) |
| 00:35 | bob | `!getCraftingPlan` (the only plan in the run) shows gray_dye + black_wool -> gray_wool (L200-212). |
| 00:39-00:43 | andy -> jill | Gives the ink_sac to jill, who is not the crafter. The message goes to public chat (L225), but the give runs (L247-253). |
| 00:43-00:56 | jill | `!searchForEntity("sheep")` (L255-275). `!attack("sheep")` is interrupted after 1.0 s (L314-315). |
| 00:56 | bob | Defends the plan: "I have black wool, so the crafting plan says we’re set on wool." (L306) He asks jill for the dye materials. |
| 01:00-01:05 | jill -> bob | Gives the ink_sac to bob (L319-336). |
| 01:07 | bob | Crafts black_dye (L344-352). Jill's bone-meal give is superseded and does not run (L353-354). |
| 01:13-01:15 | jill -> bob | Gives the bone_meal to bob (L372-384). |
| 01:17-01:25 | andy | Searches for a sheep (L388-403). The attack is interrupted after 4.0 s (L418, L435). |
| 01:20 | bob | Crafts white_dye (L404-412). He now holds black_dye, white_dye and black_wool (L421): everything needed. |
| 01:25 | bob | Gives up the plan: "I still need white wool to make gray wool; I only have black wool." (L427) |
| 01:28 | andy | "I found a sheep, but we’ll need shears to get its wool." (L442) |
| 01:35-01:40 | jill | Second sheep search (L470-483). |
| 01:47-01:52 | andy | Kills a sheep and gets "Picked up 3 items (1 white_wool, 2 mutton)." (L504-522) |
| 01:54-02:13 | andy, jill | Andy asks for gray dye four times (L524, L563, L577, L590). Bob's reply is superseded (L598). |
| 02:23 | bob | Crafts gray_dye (2 made, L619-627). |
| 02:26-02:33 | bob -> andy | Gives the 2 gray_dye (L628-662). |
| 02:34 | andy | `!craftRecipe("gray_wool",1)` fails: "It requires: gray_dye: 1, black_wool: 1." (L666-672) |
| 02:38 | andy | "Looks like this recipe needs black wool, not white wool." He asks bob for it (L687). |
| 02:41-02:43 | bob -> andy | Gives the black_wool (L697-708). |
| 02:47 | andy | "Successfully crafted gray_wool" (L716-724). The task ends successful at 02:52 (L744-745). |

## Behaviour
- **No leader; roles emerged.** All three agents opened conversations within 4 s and asked each other the same question, "do you have wool or gray dye" (L105-L136). Bob was the only agent who ran `!getCraftingPlan` (L200), and he was the de facto dye crafter. Andy set the team's beliefs (L168, L291) and ended up as the final crafter, only because he had the white wool.
- **How the plan formed.** Andy wanted to give his ink sac to the bone-meal holder: "Jill has bone meal, so I’ll pass her the ink sac to make gray dye." (L224) He did not consider where the wool was. Bob then pulled both dye ingredients to himself (L306 -> L319, L362 -> L372). That was correct: by +01:20 the whole ingredient pool had converged on bob.
- **Why the plan broke.** Andy's claim came from general knowledge, not from any tool output (L168). Jill restated it (L189, L370). Bob had the plan in context: his saved history (bot_bob/histories) still contains the plan turn when he wrote L427. Even so, right after crafting white_dye, he switched to needing white wool. Andy's request "Could you find white wool?" (L291) was the only white-wool prompt bob had actually received before that.
- **Communication pattern.** There were 68 agent messages (andy 24, jill 23, bob 21) and 27 automatic replies. Every agent used `!startConversation` for almost every reply, even inside an active conversation. This caused 13 busy turn-aways spread across all pairs (bob turned away 5, jill 4, andy 4). Agents often addressed a third agent inside a one-to-one message: "Bob, could you look for a sheep and get white wool?" (L186, to andy), "Jill, do you have shears or any white wool to share?" (L461, to andy). Those requests never reached the named agent.
- **Item movement.** There were 5 gives and none failed. The ink sac took two hops, andy -> jill -> bob (L253, L336). Bone meal went jill -> bob (L384). Gray dye (L662) and black wool (L708) went bob -> andy.
- **Searching and waiting.** There were three `!searchForEntity("sheep")` calls (L272, L400, L480) and three attacks. Two attacks were interrupted by incoming messages (L314, L435). No agent used `!stay` or checked `!inventory`. Andy ran `!craftable` once, before the gray dye arrived (L634-635: "none").
- **Repeated questions.** Bob asked about shears or white wool four times (L461, L498, L509, L535). Andy asked for gray dye four times (L524, L563, L577, L590). Several of these questions went to an agent who was busy at the time.

## Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | false or phantom requirement (white wool; black wool "can't be dyed") | costly | agent | andy (origin), jill, bob | ~85 s (bob was ready at 01:22, finish at 02:47); 2 sheep hunts | L168, L189, L427, L442, L687 |
| 2 | self-retraction (bob drops the correct plan) | costly | agent | bob | same ~85 s; the crafter role moved to andy and cost 2 extra gives | L212, L306, L427, L461 |
| 3 | futile search (sheep and shears for unneeded white wool) | costly | agent | jill, andy | 3 searches, 3 attacks (2 interrupted), one sheep killed | L255, L303, L388, L418, L470, L504-521 |
| 4 | untested belief (interrupted attack read as "shears needed") | minor | both | andy | ~20 s, until L504 | L435-436, L442, L504 |
| 5 | turned-away messages re-sent / discarded replies | minor | both | all | 13 turn-aways, 12 discarded replies; a bone-meal give delayed ~6 s | L140, L196, L354, L372, L598, L732 |
| 6 | third-party requests inside a one-to-one conversation | minor | agent | jill, bob | requests never reached their target | L186, L189, L461, L498 |
| 7 | items passed back and forth (ink-sac extra hop; dyes and wool moved off the ready crafter) | minor | agent | andy, jill, bob | 1 extra give (~6 s); 2 extra gives at the end (~17 s) | L224, L319, L628, L697 |
| 8 | stale second-hand information in memory and messages | minor | agent | andy, jill | misdirected requests | L478, L645, L694 |
| 9 | failed craft on the wrong wool | minor | unclear | andy | ~13 s; this failure is what corrected mode 1 | L666-672, L678, L687 |

**1. False or phantom requirement.** At +00:26 andy announced: "Bob’s black wool can’t be dyed lighter, so we still need white wool." (L168) No tool output supported this. The only recipe in the run says the opposite: "Craft 1 gray_dye + 1 black_wool -> 1 gray_wool" (L212). Jill adopted the claim (L189), and so did bob, eventually (L427). From then on the whole team worked toward white wool: andy on "need shears" (L442), jill on "I’ll find a sheep and get wool for you" (L470). The belief was cleared only by a game message, not by any agent: andy read the failed craft and wrote "Looks like this recipe needs black wool, not white wool." (L687) Andy's own memory, written the same second, still says "use white wool, since black wool can’t be dyed gray" (L694).

**2. Self-retraction.** Bob held the correct view at +00:56: "I have black wool, so the crafting plan says we’re set on wool." (L306) His memory at +01:23 still reads "then dye black wool" (L423). Two seconds after crafting white_dye he wrote: "I still need white wool to make gray wool; I only have black wool." (L427) At that point he had black_dye, white_dye and black_wool (L421). He very likely could have crafted gray_dye and then gray_wool himself in the 2x2 grid, the way he crafted gray_dye later (L626). He spent the next minute asking about shears and white wool ("Jill, do you have shears or any white wool to share?", L461) and did not craft gray_dye until +02:23 (L619).

**3. Futile search.** Jill searched for a sheep at +00:43 (L255) and again at +01:35 (L470). Andy searched at +01:17 (L388) and attacked twice (L418, L504). The final attack produced "Picked up 3 items (1 white_wool, 2 mutton)." (L521) The run never needed that wool: the successful craft was preceded by andy receiving black wool (L708), and the craft that relied on white wool failed (L672).

**4. Untested belief.** Andy's first attack was cut off by bob's incoming message: "action:attack after 4.0s, interrupted" (L435). Andy saw only "Agent executed: !attack and got: undefined" (L436). Three seconds later he concluded: "I found a sheep, but we’ll need shears to get its wool." (L442) Shears were never needed. At L504 andy said "No shears here—kill it for the wool." and the kill dropped wool (L521). Jill's attack was interrupted the same way (L314-315).

**5. Turned-away messages and discarded replies.** There were 13 "turned away" lines and 12 "discarding old response" lines in 175 s. The costliest case: jill's `!givePlayer("bob", "bone_meal", 1)` was "superseded by a newer message from bob (reply not sent, !givePlayer not run)" (L354). She re-issued it 6 s later (L372). Bob's offer to make and pass gray dye was also superseded (L598). His memory later records "My offer to make/pass dye and notify Jill wasn’t sent" (L713).

**6. Third-party requests inside a one-to-one conversation.** Jill's message to andy included "Bob, could you look for a sheep and get white wool?" (L186; discarded anyway). Bob's message to andy asked "Jill, do you have shears or any white wool to share?" (L461). At L498 bob asked andy to look for shears in a reply addressed to jill, and that reply was superseded (L499). Under the one-to-one conversation model, these requests reach only the addressee, not the person named.

**7. Items passed back and forth.** Andy gave the ink sac to jill ("Jill has bone meal, so I’ll pass her the ink sac to make gray dye.", L224) instead of to the wool holder. Jill then forwarded it to bob (L319-336). At the end, the finished dyes and the black wool all moved from bob, who held a complete set at 01:22, to andy (L628-662, L697-708). This happened only because andy held the white wool.

**8. Stale second-hand information.** Andy's memory at +01:39 says "Jill has the ink sac and bone meal; Bob has black wool". Jill had passed both to bob 24-34 s earlier (L336, L384), so the note was already wrong (L478). At +02:32 jill sent bob a message meant for andy: "Andy’s got the gray dye now—please craft the gray wool with your white wool." (L645) She sent it to the wrong agent, and it repeated the white-wool error.

**9. Failed craft on the wrong wool.** Andy crafted with white_wool and gray_dye 0.8 s after bob's give reported "andy received gray_dye" (L662). The result was "You do not have the resources to craft a gray_wool. It requires: gray_dye: 1, black_wool: 1." (L672) Andy's inventory line showing the gray dye is logged 1.2 s after the attempt (L678). The log cannot tell whether a white-wool variant does not exist in this game version or whether the dye had not yet registered. The message names one variant, and in this run that variant happened to be the right correction.

## Harness issues seen in this run
- **Busy turn-aways and discarded replies:** 13 turn-aways and 12 discarded replies (5 andy, 4 bob, 3 jill). Five replies were "superseded", and one of them cancelled a give (L354).
- **Interrupted actions report `undefined`:** an interrupted action returns "!attack and got: undefined" (L315, L436) with no reason given. This led directly to andy's shears belief (L442).
- **Replies outside a conversation go to public chat:** two andy replies were sent to public chat because he was not in, or had just left, a conversation with jill (L225, L579). The command in the first one still ran (L247-253).
- **Failed-craft message shows one variant:** the message lists one recipe variant (L672). Here the variant it showed was the one the team needed.
- **Plan computed from one inventory:** the crafting plan is built from bob's own inventory, so it lists ink_sac and bone_meal as missing (L203-205). Bob read this correctly as "ask teammates" (L233), so it did no harm.
- **Crafting table flag vs. recipes:** the task metadata says a crafting table is required (L3), but every recipe was 2x2. Bob crafted three items without a table.
- **End-of-run inventory wipe:** andy's last inventory line removes every item, including the crafted wool (L733). This is the end-of-task clear, not a loss.

## What decided the outcome
**What made it work:**
- Every ingredient was in starting inventories, and all five gives succeeded.
- Bob pulled both dye inputs to himself early, so the full ingredient set sat with him by +01:22 (L421).
- Andy acted within 4 s on the failed-craft message, which pointed at black wool (L672 -> L687), and bob handed it over within 5 s (L697-708).

**What cost the most time:**
- The white-wool belief (andy L168, adopted by bob at L427) turned a ~85 s job into 175 s. It caused two sheep hunts, a shears detour, and the crafter role moving from bob to andy, which needed two extra gives.
- Lost traffic slowed every hand-over by a few seconds: 13 of 68 agent messages were turned away, and 12 of 98 model calls were discarded.

## Numbers
| metric | value | how counted (raw agents.log) |
|---|---|---|
| messages sent by agents | 68 (andy 24, jill 23, bob 21) + 27 automatic | `[main] X sending message to Y:` lines; `(auto)` lines counted separately |
| busy turn-aways | 13 | `grep -c 'turned away a message'` |
| discarded replies | 12 (andy 5, bob 4, jill 3); 15 empty responses in total | `discarding old response`; `full response to X: """"` |
| superseded / undelivered replies | 5 superseded, 2 sent to public chat | `undelivered message` (7 lines) |
| gives (failed) | 5 (0) | `!givePlayer and got`; `Failed to give` = 0 |
| crafts (failed) | 5 (1) | `!craftRecipe and got` = 5; `Successfully crafted` = 4; `You do not have the resources` = 1 |
| searches / attacks | 3 `!searchForEntity`, 3 `!attack` (2 interrupted) | `!searchForEntity and got`, `!attack and got`, `action:attack ... interrupted` |
| crafting plans | 1 (bob) | `!getCraftingPlan and got` |
| `!stay` / waiting commands | 0 (`!craftable` executed once) | `grep -c '!stay'` = 0; `Agent executed: !craftable` = 1 |
| model calls | 98 (andy 35, jill 30, bob 33), 0 errors | digest header |
| tokens | in 257,623 / out 15,282 / cached 78,266 | digest header |
| cost | $0.0264 | digest header |

## Model-specific observations (gpt-luna, this run only)
- **General knowledge over tool output.** A domain belief ("black wool can’t be dyed lighter", L168) outranked tool output. One agent kept it even with the contrary crafting plan in context (bob, L427), and andy kept it in memory after the game had refuted it (L694).
- **Strict one-command replies.** Every reply was a short narration plus exactly one command. No multi-command replies appeared, so the hard2.0 "extra commands not reported" gap never applied.
- **`!startConversation` as a reflex.** The agents used it for nearly every reply, including replies to the current partner. This drove most of the 13 turn-aways and the 12 discarded replies, and it led to embedded "Bob, ..." / "Jill, ..." requests aimed at third parties.
- **Fast and cheap per call.** Average latency was 2.4-3.1 s, and the run cost $0.0264 for 98 calls. The agents reacted quickly to concrete game feedback (L672 -> L687 in 4 s, L687 -> L697 in 3 s), but did not check beliefs before acting on them (L442).
- **Memory summaries lag behind events.** Memory notes often described the situation one or two steps behind, and sometimes contradicted the agent's latest message (L478, L694, L712).
