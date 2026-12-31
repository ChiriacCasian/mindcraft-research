# spectral_arrow · gpt-luna · 3 agents · successful

Run: `hard2.0-crafting-20261207/20261207-192520_multiagent_crafting_requires_ctable_spectral_arrow_1_with_plan__depth_1_num_agents_3_gpt-luna+gpt-luna+gpt-luna` · harness 09def9f50aa1 · 146 s of 500 s (task success at +02:23) · cost $0.0214 · tokens in 212,890 / out 12,565 / cached 68,717 (32 % of input) · 79 model calls (andy 24, jill 26, bob 29, 0 errors) · avg latency andy 3.11 s, jill 2.66 s, bob 2.61 s

## Summary
andy held the crafting table, flint and 1 glowstone dust. jill (2 dust, stick) and bob (1 dust, feather) had the rest. Within about 65 s jill took over the routing. She forwarded bob's feather and gave her own stick and both dust to andy, so andy had everything except the 4th glowstone dust by +01:07 (L314). andy crafted 4 arrows at +01:27 (L398). The last dust, which bob had held from the start, then needed 43 s and four give attempts to reach andy. jill picked it up as a bystander (L423), then bob picked it back up (L461), then a give failed because bob stood "too close" (L528). Only after andy stepped away (L565) did the give work (L619), and andy crafted the spectral arrow at +02:23 (L657). Earlier, bob had spent his time on a phantom oak_log requirement from his own crafting plan (L208). He searched twice and found nothing (L321, L342) instead of handing over his dust.

## Task and starting position
- Target: 1 spectral_arrow (a crafting table is needed). Recipe from the plan bob fetched: `Craft 1 flint + 1 stick + 1 feather -> 4 arrow`, then `Craft 4 glowstone_dust + 1 arrow -> 2 spectral_arrow` (L215-L216).
- Totals needed: 4 glowstone_dust, 1 flint, 1 stick, 1 feather, crafting table. Team totals: glowstone 1+2+1 = 4, flint 1, stick 1, feather 1, table 1. Nothing had to be gathered; every item had to be moved to one agent.
- andy (agent 0): glowstone_dust 1, flint 1, crafting_table 1 (L57). `!getCraftingPlan` blocked for him.
- jill (agent 1): glowstone_dust 2, stick 1 (L62).
- bob (agent 2): glowstone_dust 1, feather 1 (L66).
- Phantom item: bob's `!getCraftingPlan` listed "1 oak_log" as missing (L208). The plan is built from bob's own inventory, and bob had no stick; jill's stick already covered it.

## Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:10 | jill | First message: opens a conversation with andy (L96) |
| 00:11 | bob, andy | bob's opener to andy is turned away (L106). andy's reply to jill is discarded when a new message arrives (L108) |
| 00:16 | jill | States a wrong recipe: "Vanilla recipe is 4 arrows plus glowstone dust for 2 spectral arrows" (L125) |
| 00:25-00:28 | bob → jill | Gives feather to jill, not to andy (L158, received L174) |
| 00:38 | bob | `!getCraftingPlan`: missing 3 glowstone, flint, **oak_log**, feather (L202-L209) |
| 00:44-00:46 | jill → andy | Gives feather (L228, L245) |
| 00:45 | bob | "We have enough dust between us ... We still need a log." (L233) |
| 00:49-00:52 | jill → andy | Gives stick (L248, L261). andy now has every arrow ingredient (L269) |
| 01:00 | bob | "I’ll get the log while you two sort out the arrow ingredients." (L286) |
| 01:03-01:07 | jill → andy | Gives 2 glowstone. andy has 3 dust, flint, table, feather, stick (L300, L314) |
| 01:07-01:11 | bob | `!searchForBlock("oak_log", 64)` then 128: none found (L321, L342) |
| 01:15 | andy | "spectral arrows need four glowstone dust and I only have three so far" (L353) |
| 01:21-01:27 | andy | `!craftRecipe("arrow", 1)`: places the table, crafts 4 arrows, picks the table back up (L376, L397-L399) |
| 01:28 | jill | Asks bob for the last dust (L400) |
| 01:30-01:33 | bob → andy | Give fails: "jill picked up 1" (L412, L423) |
| 01:37-01:43 | jill → andy | Give fails: "bob picked up 1" (L444, L461, L468) |
| 01:50-01:55 | bob | `!goToPlayer("andy", 1)`, then the give fails: "too close" (L507, L528) |
| 01:56 | andy | `!craftRecipe("spectral_arrow", 1)` with 3 dust fails (L529, L534) |
| 02:02-02:03 | andy | `!moveAway(3)` to make room (L556, L565) |
| 02:10-02:15 | bob → andy | Give succeeds. andy has 4 dust and 4 arrows (L601, L619, L622) |
| 02:21-02:23 | andy | `!craftRecipe("spectral_arrow", 1)`, task successful (L643, L657-L658) |

## Behaviour
- **Who led.** Nobody was named leader. jill made the routing decisions: she chose andy as the crafter because he held the table (L190, undelivered; then her gives at L228, L248, L300). andy agreed at L292 ("Bring the glowstone dust over"). bob spent most of the run as a messenger who kept asking questions: 11 of his 20 executed commands were `!startConversation`.
- **How the plan formed.** jill quoted a recipe from memory that was wrong: 4 arrows plus dust (L125). The real recipe is 4 dust plus 1 arrow (L216). Only bob fetched the real plan (L202). He passed on its correct 4-dust total ("We have enough dust between us", L233), and also its phantom log. andy's memory kept jill's wrong recipe (L411, L505), but he acted on the correct 4-dust need (L353). The log does not show where andy learned it.
- **Communication.** 58 messages for a 5-give task. Everyone used `!startConversation` for almost every message, sometimes inside a conversation they were already in (L117, L272, L292), and conversations kept colliding: 15 busy turn-aways, spread across all six sender→receiver pairs. Within the first second, all three agents tried to open conversations (L96, L102, L108). There were 10 discarded replies and 4 undelivered ones (L191, L339, L553, L575).
- **How items moved.** The feather went bob → jill → andy (L158, L228), because bob was talking to jill and andy was busy. bob reasoned: "with your stick and Andy’s flint we can make arrows. I’ll pass it over—please coordinate with Andy" (L158). jill emptied her inventory into andy in three gives (L228, L248, L300) without being asked for specific items. bob kept his dust until jill asked for it at +01:28 (L400), almost a minute after he said the team had enough dust (L233).
- **Searching.** bob believed a log was still needed. He announced it three times (L233, L262, L286) and searched within 64 and 128 blocks (L316, L335), with no result.
- **Waiting and checking.** No `!stay`. andy held every arrow ingredient from +00:54 (L269), yet at +01:01 he said "I’ll work on gathering arrow ingredients" (L292). He ran `!inventory` (L324) and `!craftable` (L353) before crafting at +01:21. Once she was empty (L366), jill asked four times whether the hand-over had worked (L567, L598, L606, L648). None of these reached anyone.
- **Adapting to the harness.** The agents read the give failures correctly. bob understood the pickup message (L429). Next he walked right up to andy (L507), then read "too close" as a distance problem (L538). andy stepped back (L556), and the next give worked.

## Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | Failed hand-over (bystander pickup) | costly | harness | bob, jill, andy | ~20 s, 2 gives | L412, L423, L435, L444, L461, L468 |
| 2 | Give refused when standing too close | costly | both | bob, andy | ~18 s, 1 give, 1 moveAway | L507, L528, L538, L556, L565 |
| 3 | Hold-and-wait (last dust held back) | costly | agent | bob | moved the dust hand-over onto the critical path, after +01:27 | L178, L233, L286, L400, L412 |
| 4 | False or phantom requirement (oak_log) | minor | both | bob | 2 searches, 3 messages about a log | L208, L233, L262, L286, L321, L342 |
| 5 | Turned-away messages re-sent | minor | both | all | 15 turn-aways, 10 discarded replies, 4 undelivered | L106, L132, L156, L166, L185, L237, L442, L503, L610, L652 |
| 6 | Untested belief (crafting with 3 dust) | minor | agent | andy | 1 failed craft | L475-L479, L529, L534 |
| 7 | Stale view of own inventory | minor | agent | andy | ~25 s from ingredients to arrow craft, 2 check commands | L269, L292, L324, L353, L376 |
| 8 | Asking instead of tracking | minor | agent | jill, andy, bob | ~6 wasted messages or turn-aways | L353, L567, L606, L627, L648 |
| 9 | Extra relay hop (feather via jill): an item given to a teammate who can't use it, who must then forward it | minor | agent | bob, jill | 1 extra give | L158, L174, L228, L245 |
| 10 | Wrong recipe stated as fact | near-miss | agent | jill, andy | none; stayed in memories | L125, L268, L411, L505 |
| 11 | False memory of a give | near-miss | agent | bob | none | L528, L535, L621 |

**1. Failed hand-over (bystander pickup).** When bob gave the last dust, jill's item-collecting picked it up: "Failed to give glowstone_dust to andy, it was never received: jill picked up 1." (L423). jill's inventory rose to 1 (L435). She passed it on, and bob picked it back up: "Failed to give glowstone_dust to andy, it was never received: bob picked up 1." (L461), confirmed by bob's "Picked up 1 items (1 glowstone_dust)." (L468). The dust moved bob → jill → bob in 12 s while andy was waiting for it. The agents read the failures correctly: "Looks like Jill picked up the glowstone dust when I tried to give it to Andy." (L429).

**2. Give refused when standing too close.** To prevent another pickup, bob ran `!goToPlayer("andy", 1)` ("I’ll go right up to Andy and try handing it over directly.", L507). The give then failed: "Failed to give glowstone_dust to andy, too close." (L528). bob kept the item: his `!inventory` at L591 still shows 1 dust. bob understood why ("it says I’m too close to hand it over. I’ll step back", L538). andy made room instead: "I’ll step back so you can pass it over. !moveAway(3)" (L556). The next give worked (L619). Cause is both: a harness distance rule, triggered by bob's distance-1 approach.

**3. Hold-and-wait (last dust held back).** At +00:45 bob knew the team had exactly enough dust: "We have enough dust between us" (L233). He also knew andy was the crafter: at L178 he asked andy to craft. Still, he kept his dust and went after a log: "I’ll get the log while you two sort out the arrow ingredients." (L286). He gave it only when jill asked at +01:28 (L400, L412). By then andy had already crafted the arrows (L398), so the hand-over, with its failures 1 and 2, happened while nothing else was left to do. Had the dust moved during +00:45 to +01:21, most of those 43 s could have overlapped with andy's arrow craft.

**4. False or phantom requirement (oak_log).** bob's plan listed "- 1 oak_log" (L208). It was computed from bob's own inventory, which had no stick, while jill's stick covered the need. bob accepted it and told both teammates: "Recipe needs 4 glowstone dust, flint, a stick, a feather, and a log. ... We still need a log." (L233), and "Recipe needs a log too." (L262). He searched twice: "Could not find any oak_log in 64 blocks." (L321), "Could not find any oak_log in 128 blocks." (L342). Nobody else acted on it. The cost was bob's own time and attention (see 3).

**5. Turned-away messages re-sent.** All three agents kept opening new conversations, which produced 15 busy turn-aways. Examples: "busy: in a conversation with jill, turned away a message from bob" (L106) and "busy: in a conversation with andy, turned away a message from jill" (L652, which arrived during the final craft). andy turned bob away 4 times (L106, L185, L266, L363), and bob kept retrying with new wording (L178, L262, L359). There were also 10 replies discarded because a newer message arrived (e.g. L108, L370, L426, L547) and 4 undelivered replies (L191, L339, L553, L575). This slowed the exchanges, but no hand-over was lost to it.

**6. Untested belief (crafting with 3 dust).** At +01:44 andy's `!inventory` showed "glowstone_dust: 3" (L479), and he had said himself that 4 are needed (L353). At +01:56 he still ran `!craftRecipe("spectral_arrow", 1)` with no new evidence that the dust had arrived. It failed: "You do not have the resources to craft a spectral_arrow. It requires: glowstone_dust: 4, arrow: 1." (L534). The recipe variant listed here is the right one.

**7. Stale view of own inventory.** andy received the stick at +00:54, which completed his arrow ingredients (L269: flint, crafting_table, feather, stick). At +01:01 he still told jill "I’ll work on gathering arrow ingredients." (L292). He checked `!inventory` (L324) and `!craftable` (L353) before crafting at +01:21 (L376). Arrows were not the final bottleneck, but the delay also put off the 4-dust count that started the request to bob (L353 → L400).

**8. Asking instead of tracking.** At L353 andy asked jill for "one more dust", although she had offered her 2 (L272) and just given both (L313). jill had to reply "My inventory’s empty now" (L366) before anyone asked bob. After the hand-over, jill asked about its status four times: "did your direct handoff work?" (L567), then L598 (discarded), L606 and L648 (both turned away). After andy confirmed he had the dust, bob asked "What ingredients do you each have for crafting the spectral arrows?" (L627).

**9. Extra relay hop (feather via jill).** bob gave his feather to jill, who had neither flint nor table, because she was the agent he was talking to: "I’ll pass it over—please coordinate with Andy" (L158). jill forwarded it to andy 18 s later (L228, L245). This cost one extra give and was not on the critical path.

**10. Wrong recipe stated as fact.** jill: "Vanilla recipe is 4 arrows plus glowstone dust for 2 spectral arrows." (L125). It stayed in her memory (L268) and in andy's ("Recipe: 4 arrows + glowstone dust makes 2 spectral arrows", L411, L505). It did no harm here only because one arrow craft yields 4 arrows (L398) and jill gave all her dust anyway. A team that rationed dust to "1" on this belief would have stalled.

**11. False memory of a give.** One second after the "too close" failure (L528), bob's memory said "Andy was initially busy, then needed a glowstone dust; I gave him one." (L535). bob's chat reply corrected it (L538), and the memory did not mislead any action. After the successful give, his memory was stale again: "Jill picked up the glowstone dust intended for Andy and said she’d pass it to him." (L621).

## Harness issues seen in this run
- **Bystander pickups broke gives** twice (L423, L461). The giver's item was dropped and collected by the third agent's item-collecting mode (bob's mode run at L465-L468).
- **Give refused at close range** without a hint of the minimum distance: "Failed to give glowstone_dust to andy, too close." (L528), right after the agent had walked to distance 1 (L507).
- **Crafting plan from one agent's inventory** listed oak_log as missing (L208) when a teammate held the stick, which led to two futile searches (L321, L342).
- **Busy turn-aways and discarded replies**: 15 turn-aways, 10 discarded replies, 4 undelivered (counts below).
- Not seen: multi-command replies (0 replies contained two commands), crafts that used more items than they produced, a misleading recipe variant (L534 lists the right one), or an agent that stopped replying for a long time.

## What decided the outcome
It worked because every ingredient was in a starting inventory and jill sent hers to andy, who held the table, early and without being asked: feather, stick and 2 dust by +01:07 (L245, L261, L313). The agents also read each give-failure message correctly and changed their positions (L429, L538, L556). The biggest time cost was the last glowstone dust: 43 s from bob's first give (+01:30, L412) to andy receiving it (+02:13, L619), through two bystander pickups and one too-close refusal. That is about 30 % of the run. It sat on the critical path because bob held the dust from +00:45 to +01:30 while chasing the phantom log (L233, L286, L316-L342). About 15 s more went into andy's slow move from ingredients to arrow craft (L269 → L376) and the failed 3-dust craft (L534).

## Numbers
| metric | value | how counted (raw agents.log) |
|---|---|---|
| messages sent | 58 by agents (andy 16, jill 21, bob 21) + 20 automatic | `sending message to` lines without `(auto)` (60) minus 2 `[delivery notice]`. Automatic = 15 busy replies + 5 auto `!endConversation` |
| busy turn-aways | 15 | `grep -c 'turned away a message'` |
| discarded replies | 10 (andy 5, bob 3, jill 2) | `grep -c 'discarding old response'` |
| undelivered replies | 4 | `grep -c 'undelivered message'` |
| gives (failed) | 8 (3): bob 4 (2 failed), jill 4 (1 failed) | `Agent executed: !givePlayer` lines; `grep -c 'Failed to give'` = 3 |
| crafts (failed) | 3 (1): arrow ok, spectral_arrow failed, spectral_arrow ok at task end | 2 `Agent executed: !craftRecipe` + final call at L643 (run ended before its result line); `You do not have the resources` = 1 |
| searches | 2 (both oak_log, none found) | `Agent executed: !searchForBlock` |
| !stay / waiting | 0 | `grep -c '!stay'` |
| other commands | `!startConversation` 27, `!inventory` 4, `!craftable` 1, `!getCraftingPlan` 1, `!goToPlayer` 1, `!moveAway` 1 | `Agent executed:` lines per command |
| model calls | 79 (andy 24, jill 26, bob 29) | digest header |
| model wait | andy ≈ 75 s, jill ≈ 69 s, bob ≈ 76 s, a little over half of the 133 s from first reply (+00:10) to success | calls × avg latency |
| tokens | in 212,890 / out 12,565 / cached 68,717 | digest header |
| cost | $0.0214 (andy $0.007, jill $0.007, bob $0.0073) | digest header |

## Model-specific observations
- Every reply carried exactly one command, usually after one sentence of intent (0 multi-command replies). Replies were short (about 160 output tokens per call) and fast (2.6-3.1 s).
- Strong habit of opening a new conversation for almost every message: 27 of 47 executed commands were `!startConversation`, including inside an existing conversation (L117, L272, L292). This drove the 15 turn-aways.
- jill stated a recipe from general knowledge with confidence ("Vanilla recipe is ...", L125), and it was wrong. Only bob checked the plan tool (L202), and then he trusted it blindly, including its phantom log.
- Memory summaries lagged reality or contradicted it. They recorded an intended give as done (L535), kept a superseded recipe (L411, L505), and described an old state after it had changed (L621).
- Practical problem solving when a tool failed: all three agents reacted sensibly to the pickup and too-close messages within 1-2 replies (L429, L483, L507, L538, L556).
- Low self-inventory awareness: andy announced he would gather ingredients he already held (L292), then used two check commands before crafting.
- Agents with nothing left to give kept sending polite status pings (jill L567, L606, L648), which added traffic but never blocked the crafter.
