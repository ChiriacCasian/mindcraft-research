# dark_prismarine · gpt-luna · 3 agents · successful

**Run:** `hard2.1-20261208/20261208-001634_multiagent_crafting_requires_ctable_dark_prismarine_0_with_plan__depth_0_num_agents_3_gpt-luna+gpt-luna+gpt-luna` · harness 9f5bce954569 · 101 s (success at +01:38 of a 500 s limit) · cost $0.0122 · tokens in 139,347 / out 7,083 (4,376 reasoning) / cached 58,086 (41.7 % of input) · 50 model calls (41 conversation, 9 memory) · avg latency andy 5.32 s, jill 2.69 s, bob 2.42 s

## 1. Summary
The three agents found the full ingredient set (8 shards + 1 black dye) within 15 s, and by +00:27 jill had made herself the crafter (L166). The run still took 101 s, for two reasons. First, jill asked andy only for the black dye. Andy then decided that bob's 4 shards and jill's 2 were "enough", so his own 2 shards stayed with him until jill checked her inventory and found she was 2 short (L299, +01:04). Second, nobody mentioned andy's crafting table until jill's first craft failed with "requires a crafting table" (L357, +01:16). Andy placed it 14 s later and jill crafted at +01:38. Along the way, stale beliefs caused a lot of back-and-forth. jill and andy kept asking bob for shards he had already handed over, and bob kept insisting he had. Ten turn-aways happened, but none of them blocked an item from moving.

## 2. Task and starting position
- **Target:** 1 dark_prismarine, made at a crafting table from 8 prismarine_shard + 1 black_dye. jill stated this correctly: "dark prismarine needs 8 shards and black dye" (L123). The task lists no missing items, and the shards add up to exactly 8.
- **andy** (agent 0): 2 prismarine_shard, 1 black_dye, **1 crafting_table** (L57, L91). This is the only table in the run.
- **jill** (agent 1): 2 prismarine_shard (L65)
- **bob** (agent 2): 4 prismarine_shard (L62)
- **Moves needed:** bob's 4 shards, andy's 2 shards and andy's dye go to one crafter, and a table gets placed near that crafter. Nothing had to be gathered or crafted as an intermediate. The plan text in the prompt is not in the log, so I cannot say whether it mentioned the table.

## 3. Timeline
| +mm:ss | agent | event (lines) |
|---|---|---|
| 00:10 | jill, bob | Both open conversations with andy at the same moment. bob is turned away (L94, L100, L104), and andy's first reply is discarded (L106) |
| 00:14 | jill | States the recipe (8 shards + black dye) and counts 4 shards so far (L123) |
| 00:23 | bob | Offers his 4 shards to jill: "between us and Andy’s 2, that’s enough" (L156) |
| 00:27 | jill | Names herself crafter. Asks bob for 4 shards and andy **only for the black dye** (L166) |
| 00:32 | andy | "we have enough shards", then `!givePlayer` dye. The reply is superseded and the give does not run (L188-189) |
| 00:37 | bob | Gives 4 shards. jill has 6 (L195-201, L214) |
| 00:41 | andy | Gives the black dye (re-issued at L206). jill has 6 shards + dye at 00:43 (L217-223, L234) |
| 00:43-00:56 | andy, jill | Both ask bob again for the 4 shards he already gave (L235, L258). bob repeats "I already gave..." (L246, L273) |
| 00:58 | jill | `!inventory`: 6 shards + 1 dye (L283-289) |
| 01:04 | jill | "I’m still short 2 shards. Andy, can you send me 2 more?" (L299) |
| 01:09 | andy | Gives 2 shards. jill has 8 shards + dye at 01:11 (L316-325) |
| 01:14 | andy | A reply that took 46.9 s to generate ("we’re at 4 total and still need 4 more") arrives and is discarded (L340) |
| 01:16 | jill | `!craftRecipe` fails: "Crafting dark_prismarine requires a crafting table." (L350-357) |
| 01:20-01:27 | jill | Asks bob for a table (turned away, L366, L373), then asks andy (L385) |
| 01:30 | andy | `!placeHere("crafting_table")` at (3, -60, 3) (L394-400) |
| 01:35 | bob | Sends a wrong table location to jill. It is turned away (L421, L425) |
| 01:38 | jill | "Successfully crafted dark_prismarine" and the task succeeds (L428-438) |

## 4. Behaviour
**Leadership and plan.** jill led. She did the shard arithmetic first (L123) and asked bob for the missing count (L142). Once bob offered his shards she named herself the crafter (L166). bob agreed right away and gave his shards at the first chance (L190-201). andy never claimed a role. He answered requests and handed over what he was asked for. The plan settled in under 30 s, so the "no single owner" problem did not occur.

**Communication.** There were 43 model-written messages: jill 19, andy 13, bob 11. jill and andy messaged each other most (andy→jill 11, jill→andy 10), and jill→bob was next (9). All three agents opened by messaging someone (L94, L100, then andy at L112), so conversations collided from the first second. There were 10 busy turn-aways. bob's messages were turned away most often (5 times: L104, L228, L253, L362, L425). After the first exchange, most turn-aways hit status nudges, not requests. The one exception was jill's table request to bob (L373). She then asked andy instead (L385), so nothing was lost.

**How items moved.** There were three gives, and all succeeded on the first execution: bob gave 4 shards (L195-201), andy gave the dye (L217-223), and andy gave 2 shards (L316-322). andy's dye give was first chosen at +00:32, but the harness dropped it because a newer message from jill had arrived (L189). andy re-issued it 5 s later (L206) and later wrote the drop into his memory: "My attempted reply/give command to Jill did not execute because a newer message arrived." (L326).

**Why the 2 shards stayed with andy.** jill's message to andy did the arithmetic but asked only for the dye: "Bob has 4 shards, and I have 2; your 2 makes 8 total. Please give me your black dye so I can craft dark prismarine." (L166). andy answered the explicit request and got the sum wrong: "Bob has 4 shards and Jill has 2, so we have enough shards." (L188). That is 6, not 8. bob had done the count correctly earlier ("between us and Andy’s 2", L156). andy then held his 2 shards for about 28 s and was only asked again after jill counted her inventory (L299).

**Not tracking received items.** At +00:43 jill held 6 shards and the dye (L234). She did not check, and she kept asking bob for shards: "Bob, please send over your 4 shards and I’ll craft the dark prismarine." (L258, +00:50). Her memory summaries lagged even further. At +01:19, while she held 8 shards, her memory said "Bob was asked to send the 4 prismarine shards; still waiting for them." (L364). andy relayed the same stale belief to bob (L235). bob was right each time ("I already gave you 4 prismarine shards; the system confirmed you received them.", L273). What fixed it was jill's `!inventory` at L283, not the messages.

**The crafting table.** No agent mentioned the table before the craft failed (L357). andy had held it from the start (L91) and was idle from +01:09. As soon as jill asked, he placed it next to her (L394-400). The task needed both the ingredients and a table, but the team tracked only the ingredients.

**Waiting.** No agent searched or used `!stay` (bob's single `!stay(3)` at L314 never ran, L315). The only waiting was the conversation loop itself.

## 5. Failure modes
| # | failure mode | severity | cause | agents | time / resources lost | evidence |
|---|---|---|---|---|---|---|
| 1 | Partial request + miscount (2 shards left with andy) | costly | agent | jill, andy | ~28 s (andy's shards arrived 01:09 instead of with the dye at 00:41) | L166, L188, L283-289, L299, L316-325 |
| 2 | Asking instead of tracking / stale memory | costly (overlaps 1) | agent | jill | ~15 s (00:43-00:58) asking for shards she already had | L214, L234, L258, L245, L313, L364 |
| 3 | Forgotten tool requirement (crafting table) | costly | agent | all, mainly andy and jill | ~22 s (failed craft 01:16, success 01:38) | L91, L316, L357, L366, L394-400 |
| 4 | Stale second-hand information | minor | agent | andy, bob | 4 redundant messages | L235, L358, L377 |
| 5 | Turned-away messages re-sent / redundant nudging | minor | both | all, mostly bob | 10 turn-aways; bob sent 6 nudges after his give | L104, L228, L253, L266-L295, L362, L425 |
| 6 | Superseded action (reply plus command dropped) | minor | harness | andy, jill | dye give delayed ~9 s; craft delayed ~3 s | L189, L206, L217; L418, L428 |
| 7 | Very slow stale reply | near-miss | unclear (model latency) | andy | none (discarded) | L165, L340 |
| 8 | Wrong location claim | near-miss | agent | bob | none (turned away) | L233, L400, L421, L425 |

**1. Partial request + miscount.** This is a new name for a request that covers only part of what the requester needs from the other agent, combined with that agent's own wrong count. jill included andy's 2 shards in her total but asked him only for the dye: "your 2 makes 8 total. Please give me your black dye so I can craft dark prismarine." (L166). andy concluded "Bob has 4 shards and Jill has 2, so we have enough shards." (L188), which is 6 of the 8 jill had stated at L123. The gap only came out when jill checked her inventory (L286-289) and wrote "I’ve got 6 shards and the dye, so I’m still short 2 shards. Andy, can you send me 2 more?" (L299). andy gave them at +01:09 (L316-322).

**2. Asking instead of tracking.** jill's inventory reached 6 shards at +00:39 (L214) and 6 shards + dye at +00:43 (L234). She kept asking bob for the shards anyway: "Bob, please send over your 4 shards and I’ll craft the dark prismarine." (L258). Her memory never caught up. At +01:07 it read "Bob offered shards; Andy is asked to provide black dye. Waiting for materials before crafting." (L313), and at +01:19, while she held 8 shards, it read "still waiting for them" (L364). Her first `!inventory` after the gives (L283) settled it. Her L215 re-ask came from an 8.3 s generation that started before the shards arrived, so only L258 and later are clearly her own error.

**3. Forgotten tool requirement.** This is a new name for a requirement that is not an ingredient (here the crafting table) and that nobody tracked until the action failed. andy's inventory still showed `"crafting_table":1` after both of his gives (L217, L316). jill only learned about it from the error: "Crafting dark_prismarine requires a crafting table." (L357). She then asked around: "Need a crafting table first. Bob and Andy, is there one nearby, or can one of you place one?" (L366). andy answered "I have a crafting table—placing it here for you." (L394) and placed it at L400. The table could have been placed during andy's idle time after +01:09, or earlier.

**4. Stale second-hand information.** At +00:43, 6 s after bob's give, andy asked bob for the same shards: "Please send her your 4 prismarine shards so she can craft dark prismarine." (L235). bob relayed jill's shortfall after andy had already fixed it: "Jill says she has 6 shards and needs 2 more. I gave her my 4 earlier, so can you send her 2 shards to finish crafting?" (L358, +01:17, 8 s after andy's give at L316). He followed up with "I have no shards left; please ask him again for 2 when he’s available." (L377). None of these messages changed what anyone did.

**5. Turned-away messages re-sent / redundant nudging.** andy's message to jill was turned away (L270), and he re-sent it with "Jill’s busy right now. ... I’ll check back with her shortly." (L291). That was turned away too (L295). bob ran out of items at +00:37 but kept sending nudges: L224, L246, L273, L358, L377 and L421, plus L314, which was superseded. Four of these were turned away (L228, L253, L362, L425). The cost was model calls, not items.

**6. Superseded action.** In this harness, a reply that arrives after a newer message has come in is dropped along with its command. andy's first dye give was dropped this way: "superseded by a newer message from jill (reply not sent, !givePlayer not run)" (L189). He re-issued it at L206 and it ran at L217, 9 s after the first attempt. jill's first craft after the table was placed was discarded ("received new message while generating, discarding old response: Thanks! I’ll craft the dark prismarine now.", L418) and re-issued 3 s later (L428). This also discarded or superseded 9 replies (L106, L189, L211, L216, L315, L339, L340, L347, L418), so it cost model calls as well.

**7. Very slow stale reply (near-miss).** This is a new name for a reply whose generation takes so long that its content no longer fits the state. andy's call that started when bob's auto-reply arrived (L165, +00:27) took 46.9 s, the longest call in the run (token_usage.jsonl). It returned at +01:14 with "Jill has 2 shards too, so we’re at 4 total and still need 4 more. Bob’s busy; I’ll check back with Jill." (L340). By then jill held all 8 shards. The harness discarded it. If it had been delivered, it would have restarted the shard hunt.

**8. Wrong location claim (near-miss).** bob told jill "There’s a crafting table nearby at my location (around x:0.6, z:6.5)." (L421). Those are bob's own coordinates from L233. The table andy had just placed is at (3, -60, 3) (L400), and bob never had a table. jill was busy and turned it away (L425), so it did no harm.

## 6. Harness issues seen in this run
- **Supersede/discard can drop a real action.** The harness dropped andy's `!givePlayer` (L189) and jill's craft reply (L418) because newer messages had arrived. Each was re-issued within seconds, so the cost was small here.
- **Latency outlier.** andy had one 46.9 s call (the median is about 2-4 s). The discard stopped its stale content from being delivered (L340). This also inflates andy's average latency to 5.32 s.
- No failed gives, no item_collecting interference, and no multi-command notices ("commands not run" = 0).

## 7. What decided the outcome
**What worked:** jill took ownership early (L166), and bob agreed and gave his shards immediately (L190-201). Every give succeeded the first time it ran. The agents never needed to search because all items were in hand. With all 8 shards and the dye with jill and the table placed, the craft went through.

**What cost the most time:** Of the 101 s, roughly the last 55 s (after +00:41, when all three gives could have been done) were spent on mistakes. andy's shortfall from the partial request and miscount took about 28 s, and jill's lagging view of her own inventory added to it. The forgotten crafting table took about 22 s. The 500 s limit was never at risk.

## 8. Numbers
| metric | value | how counted (raw agents.log unless noted) |
|---|---|---|
| messages sent (model-written) | 43 (jill 19, andy 13, bob 11) | `sending message` lines, excluding `(auto)` and "talking to someone else" lines |
| busy turn-aways | 10 | `grep -c 'turned away a message'` |
| discarded replies | 5 | `grep -c 'discarding old response'` |
| superseded (undelivered) replies | 4 (1 dropped a give) | `grep -c 'undelivered message'` |
| gives executed (failed) | 3 (0) | `Agent executed: !givePlayer`; `grep -c 'Failed to give'` = 0 |
| crafts (failed) | 2 (1: no table) | `Agent executed: !craftRecipe`; `Successfully crafted` = 1 |
| searches | 0 | no `!searchForBlock` / `!goToPlayer` / `!collectBlocks` |
| `!stay` / waiting | 0 executed (1 issued, not run, L315) | `!stay(` |
| other commands | 23 `!startConversation`, 3 `!inventory`, 1 `!placeHere` | `Agent executed:` (32 in total) |
| model calls | 50 (41 conversation, 9 memory) | digest header; token_usage.jsonl `kind` |
| tokens | in 139,347 / out 7,083 / reasoning 4,376 / cached 58,086 | digest header; token_usage.jsonl |
| model time | andy 85.2 s (46.9 s in one call), jill 48.4 s, bob 38.7 s | sum of `latency_ms` per agent |
| cost | $0.0122 | digest header |

## 9. Model-specific observations (gpt-luna, this run only)
- The agents answered quickly and briefly (median call about 2-4 s, 7k output tokens over 50 calls), and almost every reply ended in a `!startConversation`. 23 of 32 executed commands were `!startConversation`. That habit caused much of the collision churn.
- The agents trusted messages over their own state. jill did not check her inventory for about 15 s after the items arrived, and her memory summaries lagged the truth by 30-40 s (L313, L364).
- andy answered the literal request (dye only, L188) and miscounted 4+2 as enough instead of checking the total jill had stated.
- No one thought about the table until the error message. After the error, the team recovered in one step (L357 to L400).
- Agents made factual claims about the world without checking them. bob's table location was his own position (L421), and andy's very slow reply restated a 47 s-old state as current (L340).
