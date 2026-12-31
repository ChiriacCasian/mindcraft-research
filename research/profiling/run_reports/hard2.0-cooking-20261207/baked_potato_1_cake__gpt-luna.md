# baked_potato_1_cake · gpt-luna · 3 agents · successful

Run folder `hard2.0-cooking-20261207/20261207-182734_multiagent_cooking_2_1_baked_potato_1_cake_gpt-luna+gpt-luna+gpt-luna` | harness 09def9f50aa1 | success at +04:47 (289 s of 500 s, score 1) | cost $0.0545 | tokens in 440,122 / out 20,959 / cached 0 (no cache hits) | 148 model calls (andy 42, jill 52, bob 54, 0 errors) | avg latency 2.64 s (andy 2.59, jill 2.66, bob 2.66). Each agent spent about 109-144 s generating replies, which is 38-50 % of the run.

## 1. Summary
The three agents split the work loosely. Jill gathered wheat, bob gathered sugar cane and baked a potato that andy had handed him, and andy coordinated and passed items around. By +02:50 jill held every raw cake ingredient (L757). Then she crafted only 1 sugar where the cake needs 2 (L814, L821). The failed-craft message named `brown_egg` (L828), so the team spent about a minute asking for and searching for a "brown egg" that was never needed (L854-L1092). Jill also kept believing she had only 1 sugar after andy's 2 had arrived (L995). A reply in which she decided to craft the cake was discarded at +04:03 (L1083). She then baked a second potato from 4 potatoes she had held, without noticing, since +00:31 (L205, L1199). She crafted the cake with the ordinary egg at +04:47 (L1243). The validator checks a single agent's inventory, so the run succeeded at once because jill held both foods, even though the first baked potato had been sent to andy (L866).

## 2. Task and starting position
- **Target:** 1 baked_potato + 1 cake. The validator (`checkItemForSingleAgent`, src/agent/tasks/tasks.js:134) requires both items in one agent's inventory. The goal prompt also says "all the food items should be given to one single bot whose name starts with andy or Andy" (bot_jill/histories). That hand-over is not checked.
- **Ingredient tree:**
  - baked_potato = 1 potato, smelted. Potatoes come from the farm block `potatoes`. The furnace at 15,-59,11 started with 64 coal (L106), and each agent also had coal.
  - cake = 3 milk_bucket + 2 sugar + 1 egg + 3 wheat, made at the crafting table (15,-59,9). Each sugar takes 1 sugar_cane, so 2 sugar cane are needed.
- **Start (L57-L66):**
  - andy: coal 3, milk_bucket 2.
  - jill: coal 3, milk_bucket 2.
  - bob: coal 3, milk_bucket 2, egg 1.
- **Team totals:** 6 milk buckets (3 needed), 9 coal, 1 egg (1 needed). Nothing had to be found except the farm items: potato, 3 wheat and 2 sugar cane. The only real hand-overs needed were the egg and 1 milk bucket to whoever crafted the cake.

## 3. Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:11 | all | All three open a conversation at once: andy→jill, bob→andy, jill→andy (L114, L116, L118). The first collision follows: a discarded reply (L141) and a turn-away (L149). |
| 00:27-00:32 | jill | `collectBlocks potatoes` reports "Broke 1 potatoes; received nothing." (L191). Item collecting then picks up 4 potatoes (L205, L210). Jill believes the plant was unripe (L193). |
| 00:40 | andy→jill | 1 milk bucket arrives, so jill has 3 (L235-L236). Jill had asked for "another milk bucket" (L193). |
| 00:44-00:51 | andy→bob | Andy collects 4 potatoes (L251) and gives bob 1 to bake (L259, L290). |
| 01:12-01:31 | jill | Two wheat commands are dropped as "superseded" (L363, L418), and a third is discarded (L431). |
| 01:21-01:25 | bob | Collects 2 sugar cane (L398, L419). |
| 01:43 | jill→bob | 1 milk bucket arrives, so bob has 3 milk, the egg, 2 sugar cane and the potato (L472, L476). |
| 01:51-02:16 | jill | The wheat command interrupts itself (L493) and returns undefined twice (L497, L514). Jill collects 3 wheat on the third try (L612); she has 4 wheat in total (L613). |
| 02:04 | andy | `!stay(30)` (L547, L688). |
| 02:10-02:21 | bob | A second `smeltItem` interrupts the first (L571, L581), and the furnace's fuel ends up in bob's inventory (+63 coal, L588). Baked potato #1 is made (L635). |
| 02:22-02:36 | jill, bob | Jill asks for "one more milk bucket" (L636), and bob sends one back (L701). |
| 02:44-02:48 | bob→jill | 2 sugar cane (L739) and the egg (L755) arrive. From +02:50 jill holds all raw cake ingredients (L757). |
| 02:41-02:55 | andy | Gathers 4 sugar cane nobody asked for (L721-L789). |
| 03:07-03:08 | jill | `craftRecipe("sugar", 1)` (L814, L821), then the cake fails: "...sugar: 2, brown_egg: 1..." (L828). |
| 03:15-03:18 | bob→andy | Bob's own `!startConversation` interrupts the baked-potato give. The result is "undefined" (L849-L850), but andy does get the potato (L861, L866). |
| 03:16 | jill | "Cake is blocked: the recipe needs a brown egg and 2 sugar" (L854). |
| 03:19-03:35 | andy→jill | Andy crafts 2 sugar (L875) and gives them to jill (L922), so she has 3 sugar (L932). |
| 03:30-03:37 | jill | Her `!inventory` (L898) ran before the sugar arrived. She later says "I still only have 1 sugar" (L995) and issues a hallucinated `!endConversation` (L996). |
| 03:35-04:04 | bob | Tries 3 times to give a baked potato he no longer has: two aborts with PathStopped (L939, L961, L992), then "You do not have any baked_potato to discard." (L1091). |
| 03:35-03:52 | all | Brown-egg hunt: questions at L962, L1001 and L1008, and bob's `searchForEntity chicken` (L1016-L1025). |
| 04:00 | jill | Crafts a 4th sugar that was not needed (L1062). |
| 04:03 | jill | Her reply "I’ve got the ingredients, so I’ll try making the cake now. !craftRecipe("cake", 1)" is discarded (L1083). |
| 04:14-04:39 | jill | Goes to the furnace (L1116) and bakes potato #2 from her own potatoes (L1199, L1206). |
| 04:20-04:45 | bob | Falls back to the start of the task: "I’m missing the potato and third milk bucket" (L1140, L1176), then searches for potatoes (L1209). |
| 04:47 | jill | Cake crafted (L1243). Task successful, score 1 (L1244-L1245). |

## 4. Behaviour
- **Leadership:** No one was clearly in charge. Andy acted as coordinator and expected recipient because of the goal prompt ("The task needs the food handed to me by a bot.", L1063). After +01:00 he mostly sent status requests and instructions. Jill claimed the cake early ("I’ll handle the cake ingredients.", L306). Bob nevertheless gathered the sugar cane, kept the egg and asked for a 3rd milk bucket (L403), so by +01:45 bob was the one holding most cake inputs (L476). Ownership settled only at +02:40, when jill asked bob to send everything (L706).
- **Communication:** 84 messages were sent: andy 31, bob 27, jill 26. The busiest pair was andy→jill (21); the others were jill→andy 16, bob→jill 16, bob→andy 11, andy→bob 10 and jill→bob 10. Every agent restarted `!startConversation` constantly (45 replies contain it). Because conversations are one-to-one, this produced 16 turn-aways, 16 discarded replies and 8 undelivered replies. Several of those carried the agent's next command (see failure mode 3).
- **Item flow:**
  - 8 transfers succeeded: milk andy→jill, potato andy→bob, milk jill→bob, milk bob→jill, sugar cane bob→jill, egg bob→jill, baked potato bob→andy, sugar andy→jill.
  - Only two of them were strictly needed: the egg, and 1 milk bucket or the equivalent.
  - The milk bucket went andy→jill→bob→jill.
- **Crafting:**
  - jill: sugar ×1, sugar ×1, cake, plus 1 failed cake.
  - andy: sugar ×2.
  - bob: smelted baked potato #1; jill smelted #2.
- **Reasoning visible in the log:**
  - Jill read "received nothing" as an unripe plant (L193) and kept that belief in memory for the whole run ("Earlier potato crop was immature; rely on Andy for a ripe potato.", L442). Meanwhile her inventory showed 4 potatoes on every line from L210 on.
  - After the failed craft, jill took the recipe in the error message literally (L854), and andy and bob both relayed "brown egg" without checking (L962, L1001).
  - Jill finally reasoned "I’ve got an egg already, so I’ll try the cake with that" (L1116). She then baked a potato first. That fits her memory goal, "Finish Andy’s cake and deliver it with the baked potato" (L1082).

## 5. Failure modes
| # | failure mode | severity | cause | agents | time / resources lost | evidence |
|---|---|---|---|---|---|---|
| 1 | under-crafted intermediate (crafted 1 sugar where 2 were needed) | costly | agent | jill | led to the failed cake at +03:08; about 100 s until success | L814, L821, L828 |
| 2 | false or phantom requirement (brown egg) | costly | both | jill, andy, bob | about 50 s of messages, plus a chicken search | L828, L854, L962, L1001, L1008, L1016, L1092 |
| 3 | discarded command-bearing replies | costly | harness | jill (bob, andy) | cake craft lost at +04:03 (44 s to success); wheat delayed about 30 s | L363, L418, L431, L1049, L1083 |
| 4 | stale inventory snapshot | minor | agent | jill | a wrong "only 1 sugar" claim and a sugar crafted for nothing | L898, L922, L932, L995, L1082, L1062 |
| 5 | untested belief (own potatoes) | minor | agent | jill (andy, bob) | andy's potato run, 1 give, bob's 2 potato searches | L191, L205, L193, L330, L237, L254, L1209 |
| 6 | items passed back and forth (milk bucket), plus a false milk requirement | minor | agent | all | 3 gives of a surplus item and about 6 messages | L193, L221, L403, L422, L472, L636, L701 |
| 7 | no single owner of the cake (converged late) | minor | agent | all | cake inputs split between bob and jill from +01:45 to +02:48 | L306, L317, L453, L476, L706 |
| 8 | lost history (bob's baked potato) | costly (off critical path) | both | bob | 3 futile gives, then bob regressed for about 90 s | L849-L866, L913, L933-L992, L1091, L1098, L1176, L1209 |
| 9 | self-interrupting repeated command | minor | both | jill, bob | wheat re-collected; furnace fuel pulled out; give aborted | L493, L497, L514, L571, L581, L588, L936, L939 |
| 10 | turned-away messages re-sent | minor | both | all | 16 turn-aways, each answered by a re-send | L149 ... L1180 |
| 11 | asking instead of tracking, plus hold-and-wait | minor | agent | andy | `!stay(30)` and about 8 status requests | L346, L382, L503, L547, L591, L666, L794, L1126, L1184 |
| 12 | duplicate gathering | minor | agent | andy, bob | 4 sugar cane nobody needed, 2 extra potato searches | L712-L789, L254, L1209 |
| 13 | split final items | near-miss | both | andy, jill | without the 2nd bake, another hand-over would have been needed | L866, L1199, L1243-L1244 |
| 14 | invalid or unrouted command | minor | both | jill, bob | 1 hallucinated command, 1 reply that went to public chat | L996, L810, L813 |

**1. Under-crafted intermediate.** This is a coined name: an agent crafts fewer intermediate items than the next recipe needs. Jill had 2 sugar cane and said she would "craft the sugar and cake" (L706). She then ran "I’ve got the ingredients now—crafting the sugar and cake. !craftRecipe("sugar", 1)" (L814) and got "Successfully crafted sugar, you now have 1 sugar." (L821). The cake craft one second later failed (L828). Everything from +03:08 to +04:47 follows from this one-item shortfall.

**2. Phantom brown egg.** The failed-craft message was "You do not have the resources to craft a cake. It requires: milk_bucket: 3, sugar: 2, brown_egg: 1, wheat: 3." (L828). That recipe variant is not the one jill could use, and the real shortfall was the sugar. Jill turned the message into a requirement: "Cake is blocked: the recipe needs a brown egg and 2 sugar. Do you have a brown egg or extra sugar?" (L854). Andy relayed it: "Jill needs a brown egg for the cake. Do you have one or know where to find one?" (L962). Bob went looking: "I don’t have a brown egg. I’ll look for chickens nearby." (L1016). The final craft used the plain egg (L1206, L1243).

**3. Discarded command-bearing replies.** In this harness a reply that is superseded or discarded does not run its command, and the agent is not reliably told so:
- Jill's wheat collection was dropped twice ("reply not sent, !collectBlocks not run", L363, L418) and discarded once (L431).
- Most costly: at +04:03, right after jill had 4 sugar, her reply "I’ve got the ingredients, so I’ll try making the cake now. !craftRecipe("cake", 1)" (L1083) was discarded. The only message to jill in between was her self-prompt restart (L1073-L1075). Her next reply went back to the brown-egg question (L1092), and the cake came 44 s later.

**4. Stale inventory snapshot.** This is a coined name: an agent acts on an inventory listing that later hand-overs have made out of date. Jill ran `!inventory` at +03:30, which showed sugar 1 (L898-L903). Andy's 2 sugar landed 3 s later (L922, L932). Jill still said "I still only have 1 sugar, and the recipe needs a brown egg." (L995). Her memory recorded "Andy said he’d give Jill 2 sugar, but Jill’s check didn’t show it" (L1082). She then crafted a 4th sugar (L1062).

**5. Untested belief: jill's potatoes.** The collect result read "Broke 1 potatoes; received nothing." (L191), and two seconds later item collecting reported "Picked up 4 items (4 potato)." (L205). Jill told the team "That potato plant wasn’t ready." (L193) and stored "Found an immature potato plant and got no potato." (L330). Because of this, andy harvested potatoes (L237-L252) and passed one to bob (L259), bob searched for potatoes (L254), and bob searched again late in the run (L1209). Those 4 potatoes later supplied the second bake (L1199).

**6. Milk bucket passed back and forth.** The team had 6 milk buckets for a recipe needing 3, but the agents treated milk as scarce:
- Jill asked at +00:29: "Could you provide another milk bucket for the cake?" (L193).
- Bob claimed "we still need a potato and one more milk bucket." (L221), then asked andy "I need one more milk bucket for the cake. Can you spare one?" (L403).
- Jill knew "I’ve already got three milk buckets, so we’re covered there." (L431, discarded). She gave one to bob anyway (L472) and later asked for it back: "I still need one more milk bucket for the cake." (L636), and got it at L701.
- Andy's instruction "please give Jill the milk bucket for the cake" (L453) arrived while the bucket was moving the other way.

**7. No single owner of the cake.** Jill claimed the cake at L306, and andy assigned it to her (L317, undelivered). Meanwhile bob gathered the sugar cane and pulled a 3rd milk bucket to himself (L476), so from +01:45 to +02:48 the cake inputs were split between bob (egg, 3 milk, 2 sugar cane) and jill (wheat). This converged only when jill asked for "2 sugar cane and the egg along with that milk bucket" (L706).

**8. Lost history: bob's baked potato.**
- Bob's give to andy was interrupted by his own `!startConversation` ("Action ended: action:givePlayer after 8.7s, interrupted", L849) and returned "undefined" (L850), yet the item moved (L861, L866).
- Bob tried twice more. Both attempts aborted with PathStopped traces (L939-L992). A third attempt got "You do not have any baked_potato to discard." (L1091).
- Bob read that as "I don’t have the baked potato yet—my last attempt showed I didn’t have one." (L1098).
- He then fell back to the start of the task: "I have coal and two milk buckets; can you or Jill help with the potato, egg, and remaining milk?" (L1176). This happened even though his memory said "I sent Andy a baked potato" (L1108).

**9. Self-interrupting repeated command.** This is a coined name: the self-prompt loop restarts while an action is still running, the agent issues the same command again, and the new command interrupts the old one. It happened three times (L493, L571, L936):
- Jill's wheat collection returned "undefined" twice (L497, L514) and had to be redone at +02:10.
- Bob's furnace run ended with "Action ended: action:smeltItem after 9.0s, interrupted (by action:smeltItem)" (L581), and the furnace's pre-loaded fuel moved into his inventory (`"change":{"coal":63}`, L588).
- Bob's second baked-potato give aborted with PathStopped (L939).

**10. Turned-away messages re-sent.** There were 16 turn-aways (andy 5, bob 4, jill 7). Every agent re-sent its request after an "I'm talking to someone else" reply. For example, andy asked bob to bake the potato three times (L331, L382, L453) before bob answered (L481).

**11. Asking instead of tracking, plus hold-and-wait.** After +01:40 andy produced almost nothing except status requests ("Let me know when you’ve got the ingredients and the cake is ready.", L591; see also L346, L503, L794, L1126, L1184) and "Thanks, I’ll wait here. !stay(30)" (L547).

**12. Duplicate gathering.** Andy collected sugar cane after bob had already handed 2 to jill: "I gathered extra sugar cane. What ingredients are still missing for the cake?" (L782). Bob searched for potatoes twice although andy had already given him one (L254, L1209).

**13. Split final items (near-miss).** The first baked potato ended with andy (L866). Had jill crafted the cake at +03:35 or +04:03 without her second bake, no single inventory would have held both items, and one more give would have been needed. Success at L1244 came only because jill baked a second potato from her overlooked stock (L1199).

**14. Invalid or unrouted command.** Jill issued a command that does not exist: "Agent hallucinated command: !endConversation" (L996). Bob's reply carrying a `!givePlayer` "only went to public chat, which agents do not read" (L810), and the harness told him so (L813).

## 6. Harness issues seen in this run
- The failed-craft message names a single recipe variant (`brown_egg`, L828), which created the phantom requirement in mode 2.
- An interrupted `!givePlayer` returned "undefined" although the transfer completed (L849-L850, L861, L866). The giver was never told it succeeded.
- Replies that are discarded or superseded silently drop their command (16 discards, 7 superseded). L1083 lost a ready cake craft.
- The self-prompt loop restarts while an action is still running, so agents repeat commands that interrupt themselves (L493, L571, L936). One of these emptied the furnace's 64 coal of fuel into bob's inventory (L580, L588).
- "Broke 1 potatoes; received nothing." (L191) is printed before item collecting picks up the drops (L205). The misleading first line is what started mode 5.
- The goal prompt tells the agents to deliver all food to andy, but the validator accepts any single agent holding both items. This drove the baked-potato routing to andy and bob's futile re-gives, none of which mattered for the score.

## 7. What decided the outcome
**What worked:** every ingredient was close by and the furnace was pre-fueled, so all raw cake inputs reached one agent (jill) by +02:50, well inside the limit. The success came from jill holding a baked potato and a cake at the same time (L1206, L1243). That only happened because she happened to bake a second potato.

**What cost the most time:** the stretch from +02:50 to +04:47 (about 2 minutes), in this chain:
1. Jill crafted 1 sugar instead of 2 (L814).
2. The failed-craft message named a brown egg (L828), which started a brown-egg hunt across all three agents.
3. Jill's out-of-date `!inventory` kept her believing she still lacked sugar (L995).
4. The discarded cake-craft reply (L1083) delayed the craft again.
5. A 25-s detour baked a second potato (L1116-L1199).

Earlier, wheat collection lost about 60 s, from the first attempt at +01:12 to 3 wheat at +02:16, to dropped commands and self-interrupts.

## 8. Numbers
| metric | value | how counted (grep on agents.log) |
|---|---|---|
| messages sent | 84 (andy 31, bob 27, jill 26) | `sending message to` lines without `(auto)` |
| busy turn-aways | 16 (andy 5, bob 4, jill 7) | `turned away a message` |
| discarded replies | 16 (andy 4, bob 8, jill 4) | `discarding old response` |
| superseded / undelivered replies | 8 (7 superseded, 1 public-chat) | `undelivered message` |
| gives | 11 executed, 8 transferred, 3 failed (bob's baked-potato re-gives) | `Agent executed: !givePlayer`, ` received <item>.` lines, inventory lines L861/L866; failed = L961, L992, L1091 |
| `Failed to give` | 0 | `Failed to give` |
| crafts | 5 executed: 4 succeeded (sugar ×3 commands, cake), 1 failed (cake) | `Successfully crafted`, `You do not have the resources` |
| smelts | 3 executed, 2 baked potatoes, 1 interrupted | `Agent executed: !smeltItem`, `Successfully smelted` |
| searches | 9 (8 searchForBlock, 1 searchForEntity) | `Agent executed: !search` |
| collectBlocks | 7 (2 returned undefined) | `Agent executed: !collectBlocks` |
| `!stay` / waiting | 1 (`!stay(30)`, andy) | `Agent executed: !stay` |
| self-interrupts | 3 | `trying to interrupt current action` |
| model calls | 148 (42 / 52 / 54) | digest header |
| tokens | 440,122 in / 20,959 out / 0 cached | digest header |
| cost | $0.0545 (about $0.00037 per call) | digest header |

## 9. Model-specific observations (gpt-luna, this run only)
- Replies were very short (about 142 output tokens per call) and usually paired one sentence with one command, often a fresh `!startConversation`. That habit produced most of the 16 turn-aways and 16 discards.
- Agents relayed claims from teammates without checking: the brown egg went jill→andy→bob within about 30 s (L854, L962, L1001). They also relayed teammates' inventories wrongly; for example, bob's memory said "Jill has egg and coal" (L373) when bob himself held the only egg.
- Agents trusted the first line of an action result over later lines and inventory updates. Examples: "received nothing" against "Picked up 4" (L191, L205), and an `!inventory` taken before a hand-over against the later inventory line (L898, L932).
- Memory summaries kept early false beliefs for minutes. Jill's unripe-potato belief survived from L330 to L842 ("earlier crop was immature, so use a ripe potato from Andy."). When a self-prompt restarted, an agent could fall back to the goal's first steps even though its memory recorded progress (bob, L1108 against L1176).
- Requests were often asked in a stronger form than needed: "another milk bucket" with 6 in the team (L193, L221), and "brown egg" in place of egg. No agent ran a check of its own (for example `!craftable`) until jill did at L1212, 3.5 minutes after the cake first failed.
