# bread_1_cake · haiku · 6 agents · successful

Run folder: `hard2.0x2-cooking-20261207/20261207-183743_multiagent_cooking_6_agents_bread_1_cake_claude-haiku-5-5+…(x6)` · harness 09def9f50aa1 · 317 s of 500 s (cake crafted at +05:14, L3595) · cost $0.1943 · tokens in 1,689,445 / out 50,663 / cached 0 · 395 model calls · average latency 1.99 s, weighted by calls (andy 1.14, jill 3.92, bob 2.71, alex 1.17, kate 2.12, sam 1.22). Summed model time is 786 s, about 41% of the 6 × 317 agent-seconds. 290 s of that came from five stalled calls (see section 7).

## 1. Summary
All six agents named andy as the crafter in their first messages. Within 42 s andy held all 3 milk buckets he needed and the only egg (L655). Raw wheat and sugar cane were in the team by about +01:05. Even so, the cake took until +05:14, because andy talked only with jill and made her his only supplier. Between +00:44 and +05:11, andy turned away 19 messages from the other four agents while he was in that conversation. Those four never learned that andy had the egg. They formed a second pool around kate (3 milk, 16 wheat, 2 sugar by L3350), and kate and bob killed 8 chickens hoping for an egg (killing a chicken never drops one). Meanwhile jill farmed andy's wheat one or two at a time. One of her gives moved fewer items than she believed, which cost another minute. The run succeeded because andy never let go of the egg or the milk, and jill kept delivering.

## 2. Task and starting position
- Target: 1 cake and 1 bread (L3). The cake needs 3 milk buckets, 1 egg, 2 sugar (from 2 sugar cane) and 3 wheat. The bread needs 3 wheat. In total that is 6 wheat and 2 sugar cane from the farm, 3 milk, 1 egg, and a crafting table (at 17,-59,5, L217).
- Start (L15-L20): every agent had 1 milk_bucket. jill also had the only egg. Nobody had wheat or sugar cane, so these had to be harvested (farm around -4,-60,5; cane at -6,-60,-8 and 22,-60,-21).
- There are 6 milk buckets and the cake needs 3, so two pools of 3 could form, and they did. The single egg was the real constraint.

## 3. Timeline
| time | agent | event |
|---|---|---|
| +00:09 | all | Everyone opens with !startConversation. kate, jill, bob, alex and sam name andy as the crafter (L186, L193, L194, L202, L208). andy talks to jill (L190) and turns away alex and sam (L206, L212). |
| +00:20 / +00:24 | jill→andy | Milk received (L321), then the egg (L374). |
| +00:31 | andy | `!givePlayer("andy", "milk_bucket", 1)` → "You cannot give items to yourself." (L466, L473) |
| +00:40-00:45 | sam, bob, kate | First harvests: sam 3 wheat (L588), bob 1 (L607), kate 2 wheat and 4 sugar cane (L539, L678). |
| +00:41 | alex→andy | Milk received (L615). andy now has 3 milk and 1 egg (L655, +00:42). |
| +00:56-01:01 | kate↔sam | kate trades 2 sugar cane to sam for wheat (L794, L845). A side economy starts. |
| +01:06 / +01:19 | sam→kate | Both wheat gives fail ("bob picked up 3", L900, L1014). bob returns the wheat (L1115) and the third try lands at +01:37 (L1242). |
| +01:14 | andy | Asks jill for wheat (L974). From here on andy talks only with jill. |
| +01:40 | alex | Reply `!givePlayer("andy", "sugar", 1)` superseded, never run (L1307). |
| +02:03 | jill→andy | 3 wheat received (L1569). |
| +02:29 | andy | Crafts bread (L1884), using all his wheat. Then: "Bread's done. Now just need sugar cane for the cake." (L1915) |
| +02:31 | kate | "I'll make the cake and bread and send them to you." (L1896) |
| +02:48 | jill→andy | 2 sugar cane from the far patch at (22,-60,-21) (L1872, L2062). |
| +02:59 | sam | Tells alex: "Kate's making the cake, Andy's the final recipient. Send the wheat and sugar to Kate, Alex." (L2174) |
| +03:03 / +03:08 | andy | Crafts sugar ×2 (L2217, L2270). |
| +03:05 | kate | Starts killing chickens for an egg (L2243). |
| +03:12 | andy | "Got 2 sugar now. I still need 3 wheat for the cake." (L2310) |
| +03:37 | jill→andy | `!givePlayer("andy", "wheat", 2)` moves 1 wheat (L2551, L2592-L2593). andy has 1 (L2607). |
| +04:06 | jill→andy | 1 wheat. andy has 2 (L2891). |
| +04:14-04:30 | andy, jill | "Still showing 2 wheat" (L2979). jill blames dropped items (L3055). andy runs `!entities` (L3110). |
| +05:00 | jill→andy | 3rd wheat (L3462). andy has 3 wheat, 2 sugar, 3 milk, 1 egg (L3514). |
| +05:09 | alex | Crafts a second, useless bread (L3562). |
| +05:14 | andy | "Successfully crafted cake" (L3595). Task successful (L3597). kate and bob are 60+ blocks away chasing chickens (L3539, L3588). |

## 4. Behaviour
- **Leadership.** andy was the crafter by consensus, not by his own choice. kate: "Let's gather everything with you since you're the one who'll craft it all." (L186). andy never handed out roles. He collected the milk and egg (L248, L466/L521, L655) and then asked only jill for everything else (L974, L1280, L2310, L3408). jill acted as his runner for the whole run: wheat (L1003, L1526), sugar cane (L1759-L1980), more wheat (L2337-L3438).
- **Communication.** 214 messages were sent and 89 !startConversation commands ran. andy turned away 21 messages, 19 of them while talking with jill. alex was turned away 9 times, sam 6, bob 3, kate 2. jill turned away 8 more, including egg questions (L1489, L2005, L2258). After +01:07, sam, kate, bob and alex sent 44 !startConversation messages that mention the egg. Most asked who had one. The two agents who knew (andy, who held it, and jill, who had given it) were locked in their own conversation. andy's "I already have the milk and egg" (L974) and "I'm holding 3 milk and 1 egg" (L1280) reached only jill.
- **Second pool.** Shut out from andy, the other four planned to craft themselves. bob: "I've got 2 sugar and 7 wheat. Still need 2 more milk buckets and an egg" (L1682). sam: "I'll craft the bread and cake pieces" (L1611). kate: "Hold off on the wheat, I'll craft the bread myself." (L1664). alex: "Who's making the cake, Kate or Andy?" (L2156). sam settled the question for them in kate's favour (L2174). Milk (L1775, L2232), wheat (L2326, L2957) and sugar (L2697) all flowed to kate. Her pool had everything except the egg.
- **Egg search.** Unable to reach the egg holder, kate reasoned "actually chickens drop eggs when killed, so I'll attack one." (L2243). bob reinforced it: "Eggs drop randomly, so a few more tries should do it." (L2726). The result was 10 !attack, 6 !searchForEntity and 8 chickens killed (feathers and raw chicken, 0 eggs). Both ended up near (17,-60,-62) (L3539, L3588).
- **Waiting.** andy ran !stay 10 times between +01:24 and +04:50 (L1045 … L3172). He never asked kate, alex, sam or bob for wheat, though at +04:30 they held 16, 5, 5 and 4 (L2973, L3169, L3278, L2948).
- **Why andy fixed on jill.** His memory notes "Jill fetching wheat, Alex bringing sugar cane (not yet arrived)" (L1422) and later "Jill sending wheat" (L1891). He treated pending promises as the plan and waited on them instead of asking the others.

## 5. Failure modes
| # | failure mode | severity | cause | agents | time / resources lost | evidence |
|---|---|---|---|---|---|---|
| 1 | No single owner / pool never converges | costly | agent (amplified by turn-aways) | kate, sam, bob, alex | 4 agents worked for kate's pool from about +02:00 to the end; 3 milk, 16 wheat and 2 sugar idle at kate | L1611, L1664, L1896, L2156, L2174, L3350 |
| 2 | Crafter locked in one conversation (turned-away messages re-sent) | costly | both | andy, jill vs. the rest | 19 turn-aways at andy while with jill; the egg's location never spread | L1330, L2036, L2409, L2915, L3401, L1489, L2005 |
| 3 | Futile search on an untested belief (eggs from killed chickens) | costly | agent | kate, bob | about 2 min of 2 agents; 8 chickens killed, 0 eggs | L2243, L2726, L3076, L3579 |
| 4 | Hold-and-wait on a single supplier | costly (set the run's length) | agent | andy, jill | andy idle with 2 sugar +03:08 → +05:02 waiting for 3 wheat while teammates held 25+ | L2310, L2742, L3172, L3374 |
| 5 | Phantom give count (asks to give more than held, believes all arrived) | costly | both | jill, alex, sam | about 1 min on the critical path (+04:00 → +05:00) | L2551, L2593, L2646, L2979, L3055 |
| 6 | Dropped reply containing a give | costly | harness + agent | alex, jill, andy | alex's sugar never sent; andy waited for it, then jill's far cane trip (+02:23 → +02:48) | L1307, L1610, L1422, L3373, L3416 |
| 7 | Failed hand-over (bystander pickup); items passed back and forth | minor (off the critical path) | harness | sam, alex, bob → kate | 5 failed gives; sam's wheat took 3 tries (+01:04 → +01:37) | L900, L1014, L2395, L2994, L3141 |
| 8 | Stale self-inventory belief | minor | agent | sam, andy, alex | wrong offers and asks | L652, L3033, L1206, L2155, L1610 |
| 9 | Duplicate crafting | minor | agent | alex, bob | sugar crafted 6× for 2 needed; second bread; 1 failed craft | L1609, L1648, L1869, L3194, L3562 |
| 10 | Role swap: agent gives to itself | minor | agent | andy, kate | 2 wasted commands | L473, L2124 |
| 11 | Hallucinated !endConversation | minor | both | jill, alex | 4 wasted replies | L2112, L2145, L2707, L2738 |

**1. No single owner / pool never converges.** The four agents outside the andy–jill channel each claimed the cake. Then sam named kate as cake maker for the others, which was wrong: "Kate's making the cake, Andy's the final recipient. Send the wheat and sugar to Kate, Alex." (L2174). kate took it on: "I'll make the cake and bread and send them to you." (L1896). By the end kate held "sugar_cane":2,"milk_bucket":3,"wheat":16,…,"sugar":2 (L3350). That was a complete cake minus the egg, all of it unused. The pool formed because nobody could reach andy (mode 2) to learn that he already had the milk and the egg.

**2. Crafter locked in one conversation.** andy was in conversation with jill at 19 of his 21 turn-aways (e.g. L1330 "busy: in a conversation with jill, turned away a message from sam"). sam's direct question "Andy, does anyone have an egg? That's the last thing we need for the cake." (L1323) was turned away (L1330). So were sam's later questions at L2032, L2405, L2911 and L3397. Questions to jill, the other agent who knew, met the same fate (L1489, L2005, L2258). Senders kept retrying: alex 9 times, sam 6 times at andy.

**3. Futile search on an untested belief.** kate: "Found a chicken nearby. I'll try to grab an egg from the chickens... actually chickens drop eggs when killed, so I'll attack one." (L2243). Every kill returned feathers and raw chicken. The search ended with "Could not find any chicken to attack." (L3076) and bob's "Could not find any chicken in 64 blocks." (L3579). The egg had been in andy's inventory since +00:24 (L374).

**4. Hold-and-wait on a single supplier.** After the bread, andy forgot that the cake needs wheat too: "Bread's done. Now just need sugar cane for the cake." (L1915). He noticed at +03:12 (L2310) and asked only jill. jill farmed a depleted field ("No more wheat nearby to collect.", L3331) while andy waited: "Thanks Jill. I'll keep an eye out. !stay(30)" (L2742), "Still 2 wheat. I'll keep waiting on Jill." (L3374). kate had 13-16 wheat within reach the whole time (L2350, L2973).

**5. Phantom give count.** jill had 1 wheat and sent "Got 2 wheat for you, andy. Grabbing one more. !givePlayer("andy", "wheat", 2)" (L2551). The result said "Discarded 1 wheat." (L2592), but she later said "Only had 2 wheat, gave you both." (L2646). When andy reported "Still showing 2 wheat, so the last one hasn't landed." (L2979), jill misread her own result: "The give said "Discarded 1 wheat" so it may have dropped on the ground." (L3055). andy then searched with !entities (L3110). The same pattern shows in jill's sugar cane (asked for 4, gave 2: L1980, L2061), alex's wheat (3→2, L2238, L2325, then "Kate, you got 3 wheat from me.", L2540) and sam's sugar (4→2, L3103, L3140).

**6. Dropped reply containing a give.** alex answered andy's "did the sugar cane and wheat come through?" (L1190) with `!givePlayer("andy", "sugar", 1)`. The harness logged "superseded by a newer message from andy (reply not sent, !givePlayer not run)" (L1307). alex's memory recorded "Sugar: crafted 1, gave 1 to Andy" (L1610). andy kept waiting for "Alex bringing sugar cane (not yet arrived)" (L1422), then sent jill to the far cane patch (L1759-L2062). At the end, jill's final `!givePlayer("andy", "wheat", 1)` was superseded (L3373) and then discarded mid-generation (L3416). It landed only at +05:00 (L3462).

**7. Failed hand-over (bystander pickup).** "Failed to give wheat to kate, it was never received: bob picked up 3." happened twice (L900, L1014). bob gave the wheat back (L1028 "Sure, here's your wheat back.") and sam tried again. The sugar for kate was then lost twice to sam's pickup (L2395, L2994) and once to jill's (L3141). jill ended the run holding 2 sugar nobody wanted (L3209). All five failures hit kate's pool, not andy's, so they cost agent time but not run time.

**8. Stale self-inventory belief.** sam said "I've got 6 wheat now." (L652) with 3-4 in his inventory (L572, L676). Later he claimed "I have 2 sugar from Bob plus 2 I already had, so 4 total." (L3033) while holding 2 (L3018). andy's memory read "Have 2 milk (Jill, Alex). Need egg, 1 more milk" (L1206) right after `!inventory` showed 3 milk and the egg (L1147). After the bread it read "Have 3 milk, 1 egg, 3 wheat" (L2155) when his wheat was 0 (L1895).

**9. Duplicate crafting.** bob crafted sugar twice (L1609, L1648) and alex twice (L1205, L1869), on top of andy's two. alex tried bread without a table ("Crafting bread requires a crafting table.", L3194) and then crafted a second bread at +05:09 (L3562), 2.5 min after andy's.

**10. Role swap.** andy wrote the command he wanted alex to run: "Send it over, Alex. … !givePlayer("andy", "milk_bucket", 1)" → "You cannot give items to yourself." (L466, L473). kate did the same with bob's milk (L2115, L2124).

**11. Hallucinated !endConversation.** jill, then alex three times, issued !endConversation → "Agent hallucinated command: !endConversation" (L2112, L2145, L2707, L2738). The harness's own busy reply shows the command as text: "I'm talking to someone else, try again later. !endConversation("alex")" (L270).

## 6. Harness issues seen in this run
- **Busy turn-aways (53).** The crafter's long conversation with one agent hid him from the other four for most of the run (mode 2).
- **Discarded and superseded replies.** 29 replies were "discarding old response" and 13 were "superseded … not run". Two of the dropped commands were gives on the critical path (L1307, L3373).
- **Bystander pickups.** 5 gives failed because another agent's item_collecting mode picked the items up (L900, L1014, L2395, L2994, L3141).
- **Short gives not flagged.** When N exceeds what the agent holds, the give moves what it has and reports "Discarded 1 wheat." (L2592) without saying the request fell short. jill misread it (L3055).
- **Unusable command in harness text.** Auto busy and conversation-end texts contain the literal `!endConversation(...)` (e.g. L270), which is not an available command. Agents then called it 4 times.
- **Stalled model calls.** Calls of 96 s (bob), 81 s (jill), 49 s and 15 s (kate) all returned at +03:25 and were discarded as stale (L2457-L2466). A jill call ran 82 s to max_tokens (4,096 output tokens) and was discarded at L2761. These calls explain jill's 3.92 s average (her median is 1.19 s). Other replies kept flowing meanwhile, so no agent stalled.

## 7. What decided the outcome
It succeeded because andy secured the 3 milk and the only egg by +00:42 (L655) and never gave them away, and because jill served him for 4 minutes without a break. Every wheat and sugar cane andy used came from jill: 6 wheat over 4 gives (L1569, L2593, L2879, L3462) and 2 sugar cane (L2062).

Time went to the following:
- andy relied on a single supplier and waited 1 min 54 s (+03:08 → +05:02) for 3 wheat, while kate, alex, sam and bob held 25+ spare wheat they could not hand him (mode 4, mode 2).
- jill's short give at +03:35 cost about 1 minute on the critical path (mode 5).
- alex's dropped sugar give (L1307) left andy waiting for sugar until jill's 25 s trip to the far cane patch (mode 6).
- andy forgot the cake's wheat after the bread, which delayed the request to +03:12 (L1915, L2310).

Four of the six agents spent the second half building a second pool and hunting chickens, with no effect on the outcome. Raw materials were in the team at about +01:05, so roughly 3.5-4 minutes of the 5:14 went to coordination rather than gathering.

## 8. Numbers
| metric | value | how counted (raw agents.log) |
|---|---|---|
| messages sent | 214 (andy 47, jill 35, bob 31, alex 27, kate 33, sam 41) | digest header; 89 `Agent executed: !startConversation` |
| busy turn-aways | 53 (at andy 21, kate 11, bob 9, jill 8, alex 2, sam 2) | `grep -c 'turned away a message'` |
| discarded replies | 29 discarded + 13 superseded (not run) | `discarding old response`; `undelivered … superseded` |
| other undelivered replies | 15 (13 not in conversation, 2 conversation ended) | `undelivered message to` |
| gives (failed) | 24 run: 16 received, 5 failed (bystander pickup), 2 self-give, 1 param error (L1613) | `Agent executed: !givePlayer`, `received <item>.`, `Failed to give` |
| crafts (failed) | 10 run: 9 succeeded (andy 4, alex 3, bob 2), 1 failed (no table, L3194); 0 "You do not have the resources" | `Successfully crafted`, `Agent executed: !craftRecipe` |
| searches | searchForBlock 11, searchForEntity 6 (chickens), attack 10 (8 chickens killed, 0 eggs) | `Agent executed: !…` |
| !stay | 19 (andy 10, bob 4, sam 3, alex 1, kate 1) | `Agent executed: !stay` |
| hallucinated commands | 4 (!endConversation) | `hallucinated command` |
| model calls / tokens / cost | 395 / 1,689,445 in, 50,663 out, 0 cached / $0.1943 | digest header; latency from bot_*/token_usage.jsonl |

## 9. Model-specific observations (haiku, this run only)
- Agents offered or confirmed counts without checking their inventory (L652, L2551, L2646, L3033), and accepted or explained away the mismatch (L3055) instead of running `!inventory` first.
- Agents reached for game-mechanics guesses when stuck: "chickens drop eggs when killed" (L2243) and "Eggs drop randomly" (L2726). These went untested and were repeated for 2 minutes.
- andy and kate each wrote a teammate's action as their own command (L466, L2115).
- Several replies contained format artifacts. sam echoed the transcript ("User: SYSTEM: Action output:", L635), andy sent "_start" to jill (L1692), and jill emitted "[Pretend this is the start of a new response.]" (L2080). None of these strings appear in src/.
- Replies stayed short and cheap (about 128 output tokens per call on average). Retries were persistent: in total sam was turned away 20 times and alex 17, and they kept going back to andy (6 and 9 times) rather than ask jill to pass a message on.
