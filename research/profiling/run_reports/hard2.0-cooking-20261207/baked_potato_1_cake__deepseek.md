# baked_potato_1_cake · deepseek · 3 agents · successful

**Run** `hard2.0-cooking-20261207/20261207-183019_multiagent_cooking_2_1_baked_potato_1_cake_deepseek-flash+deepseek-flash+deepseek-flash` · harness 09def9f50aa1 · **409 s of 500 s** · cost **$0.1271** · tokens in 707,546 / out 11,716 / cached 78,080 (11 % of input) · **238 model calls** (conversation 169, memory 60, coding 5, should_respond 4) · avg latency ~1.2 s (summed model time andy 100 s, jill 89 s, bob 105 s, which is about 24 % of each agent's wall time)

## 1. Summary
jill gathered sugar cane and potatoes. andy harvested wheat and became the cake crafter. bob held the egg and waited at the furnace for about 1:40. andy crafted the cake at +03:03 (L1026). From then on, the team only needed a baked potato in andy's inventory. jill had held one since +01:55 (L649), but her hand-over was cut off by an incoming message (L699-L721) and then dropped from her memory. andy then asked for a *raw* potato to bake (L1048). That started about 1:40 of failed potato gives (L1110, L1278). Twice, andy walked away to forward a potato he had not yet received (L1074, L1238). bob picked up a dropped potato and baked a second one (L1190), but his news was turned away twice (L1197, L1252). At +05:37 andy forgot he already had the cake and restarted the cake effort (L1728). The run succeeded only because andy then baked a potato himself (L2147, +06:46). That was the third baked potato made in the run. About 3:40 of the 6:46 went to delivering one baked potato.

## 2. Task and starting position
- **Target:** 1 baked_potato + 1 cake. Cooking task, so the recipes are in the prompt (L4). No crafting plan.
  - baked_potato = 1 potato (from a `potatoes` crop) smelted with coal in a furnace. The world has a furnace at 9,-59,-10 pre-fuelled with 64 coal (L112).
  - cake = 3 wheat + 2 sugar (2 sugar_cane → 2 sugar) + 1 egg + 3 milk_bucket, made at the crafting table at 9,-59,-12 (L112). andy's craft used 3 milk buckets and returned 3 buckets (L1032).
- **Start:** andy {coal 3, milk_bucket 2}; jill {coal 3, milk_bucket 2}; bob {coal 3, milk_bucket 2, egg 1} (L57-L65).
- **Missing at start:** the farm items (potato, 3 wheat, 2 sugar_cane). One more milk bucket and the egg had to be passed to whoever crafted. The team held 6 milk buckets and 9 coal, so nothing was truly scarce.
- bob's first message stated the team's needs correctly: "Hey, let's get started. I've got 3 coal, 2 milk buckets, and 1 egg already." followed by the correct list (L107-L109).

## 3. Timeline
| time | agent | event (evidence) |
|---|---|---|
| +00:09-00:12 | all | Opening: everyone sends start-conversations at once. bob turns andy away (L145); jill's two-command opener runs nothing (L120-L123) |
| +00:20 | jill | Collects 2 sugar_cane (L190) |
| +00:26-00:30 | jill | First potato break gives nothing (L223); second gives 6 potatoes (L251) |
| +00:37 | andy | Says "Got the potato!" (L287), but his collect never ran and he has no potato (L342) |
| +00:50 | andy | Harvests 3 wheat (L356, L361) |
| +00:59 | bob | Reaches the furnace (L408) and parks there with the egg ("I'll wait here", L462) |
| +01:14 | jill | First smelt is interrupted by andy's incoming message: no baked potato, "got: undefined" (L486-L487) |
| +01:22 / +01:25 | jill→andy | Gives 2 sugar_cane (L516) and 1 milk_bucket (L536). andy now has everything except the egg (L543) |
| +01:26 | jill | Claims "I've got the baked potato ready too" (L537). This is false: L583 "You do not have any baked_potato to discard." |
| +01:29 | andy→jill | Gives the 2 sugar_cane **back** (L544, L558) |
| +01:49-01:54 | andy | `!craftRecipe("sugar", 2)` fails twice: "It requires: honey_bottle: 1." (L636, L659) |
| +01:53 | jill | Second smelt succeeds: baked potato #1 (L649) |
| +02:01 | jill | Give of the baked potato to andy is killed by andy's incoming message (PathStopped, L699-L721) |
| +02:12 | jill→andy | Gives sugar_cane again (L772) |
| +02:30 | jill→andy | Gives a second milk_bucket, which was not needed; andy now has 4 (L855, L863) |
| +02:49 | bob→andy | Gives the egg (L941). andy's item-collecting picks it up (L961) |
| +02:52 | andy | Crafts 2 sugar (L981) |
| +03:03 | andy | **Crafts the cake** (L1026). From here only a baked potato in andy's inventory is missing |
| +03:07 | andy | Searches for potatoes, "Could not find any potatoes in 32 blocks." (L1044), then asks jill for a raw potato (L1048) |
| +03:25 | jill→andy | Raw potato give fails (L1110). bob's item-collecting picks it up (L1132) |
| +03:56 | bob | Bakes potato #2 (L1190). His messages to andy are turned away (L1197, L1252) |
| +04:12 | jill→andy | Raw potato give fails again (L1278). jill tries `!discard`; her own pickup takes it back (L1321, L1358) |
| +04:49 | jill→andy | Raw potato received (L1497, L1503) |
| +05:31 | jill→andy | Second raw potato received (L1625) |
| +05:34 | jill | Tells andy "I already have a baked_potato" (L1686). andy does not react |
| +05:37 | andy | Forgets the cake and lists cake ingredients as still needed (L1728). The team starts a second cake |
| +05:43 | bob | `!newAction` to craft sugar ends "Code generation failed after 5 attempts." (L1794) |
| +06:09-06:11 | andy / jill | andy gives his last milk bucket to bob (L1967). jill kills a chicken for an egg and gets none (L1985) |
| +06:35-06:46 | andy | Smelts a potato: baked potato #3 → **Task successful** (L2147-L2149) |

## 4. Behaviour
- **Leadership.** Nobody was formally appointed. From jill's first memory onward (L284, "Need 1 baked potato, 1 cake for Andy"), all three treated andy as the recipient. andy accepted that role by taking the wheat and asking for everything else (L141, L410). andy coordinated reactively: each reply answered the last message, and no plan was ever written down.
- **Communication.** 134 chat messages (andy 61, jill 43, bob 30) and 28 busy turn-aways. Of the turn-aways, 17 hit bob's messages. jill and andy held long one-to-one conversations (+01:13 to +02:36, and most of +03:09 to +06:35), and bob kept trying to break in. bob's turned-away or public-chat-only messages often carried the information andy needed: "I got the baked potato done." (L1193). bob also kept asking jill to give andy sugar cane long after andy had it (L774 and L828, after andy received it at L781).
- **Item flow.** 15 gives: 9 received, 6 failed. The essential transfers were sugar_cane and milk from jill and the egg from bob. That came to 3 successful gives (L516, L536, L941) by +02:49. Everything after that was rework: cane passed back and forth, an extra milk bucket, 4 raw potato attempts, and a milk bucket to bob for a cake that already existed.
- **Crafting.** andy made the sugar and the cake. Three agents smelted potatoes independently (jill L649, bob L1190, andy L2147). Each acted on its own view: jill baked for andy without checking whether he needed it, bob baked a potato that landed at his feet ("I've already got a potato in my inventory! Let me just bake it now.", L1158), and andy finally baked his own.
- **Why the end game dragged.** After the cake, andy took up bob's framing: "When you're done, I can bake the potato. I've got coal already. Just need 1 potato from the farm." (bob, L1018). andy's memory at +04:01 reads "Bob offers milk/coal, will bake potato if I get one from farm. Need to find potato." (L1224). andy's earlier note "Jill also has baked potato." (L676) had dropped out of his memory by then. Neither holder of a baked potato thought to simply give it to andy, except jill's offer at L1686 and bob's at L1193/L1248/L1860, which andy never answered.
- **Waiting.** bob waited at the furnace from +00:59 to about +02:38 holding the egg, which nobody asked for until +02:36 (L885). He also used `!stay(30)` once (L1150). bob then spent +04:24 to +06:37 gathering a second set of cake ingredients, although his own memory said "Andy made cake." (L1153).

## 5. Failure modes
| # | failure mode | severity | cause | agents | time / resources lost | evidence |
|---|---|---|---|---|---|---|
| 1 | Finished item ignored, redundant production | costly | agent | andy, jill, bob | about 3:40 (cake at +03:03 → success at +06:46); 3 baked potatoes for a target of 1 | L649, L1048, L1190, L1193, L1686, L1860, L2147 |
| 2 | Failed hand-over (receiver walks away; give killed by incoming message) | costly | both | jill, andy | 5 failed gives, about 1:40 of potato hand-overs | L699-L721, L1074/L1090, L1110, L1238/L1258, L1278 |
| 3 | Lost history (andy forgets cake; jill forgets her baked potato) | costly | agent | andy, jill | about 1:00 of all three restarting a cake (+05:37 to +06:35) | L1224 vs L1728, L1936; L856 |
| 4 | Untested belief (claiming items not held) | costly | agent | jill, andy, bob | feeds #1-#3; bob's sugar effort | L287, L537, L1379, L1560, L856 |
| 5 | Items passed back and forth via multi-command reply | costly | both | andy, jill | about 45 s, 2 extra gives, 2 failed crafts | L544, L558, L772 |
| 6 | Asking instead of tracking | minor | agent | andy | 1 needless milk give, repeated `!inventory` calls (8) | L584, L744, L884, L855 |
| 7 | False requirement from failed-craft message ("honey bottle") | minor | both | andy, bob | 4 failed crafts, 5 failed code generations, 2 `!useOn` | L636, L1598, L1794, L1954, L2082 |
| 8 | Turned-away messages re-sent / stale second-hand information | minor | both | bob, jill | bob's baked-potato news blocked; 17 turn-aways on bob | L504, L774, L828, L1197, L1252, L1012 |
| 9 | Futile search | minor | agent | andy, jill | about 1:30 total | L1044, L1423, L1574, L1955/L1985, L2106 |
| 10 | Hold-and-wait (egg) | minor | agent | bob, andy | egg sat idle from +00:09 to +02:49; about 20 s at the end | L462, L613, L624, L885, L941 |
| 11 | Near-miss: self-reversing give in a reply | near-miss | both | andy | would have taken a milk bucket from andy | L527-L528 |

**1. Finished item ignored, redundant production.** From +03:03, giving any existing baked potato to andy would have ended the run. jill had one from +01:55 (L665), and her memory still listed "I have 3 potatoes, baked potato, 66 coal." at L1978. bob had one from +03:56 (L1199). andy instead asked for raw input: "Hey Jill, I need a potato for the baked potato. Do you have one?" (L1048). He ignored jill's direct offer, "Also, I already have a baked_potato and lots of coal if we need it for the cake or anything else." (L1686), and bob's "I already have 1 baked_potato and 3 wheat." (L1860). jill repeated the offer at L2048, but that reply was discarded because a newer message arrived. The run ended only when andy baked the third potato (L2147).

**2. Failed hand-over.** (a) jill's first baked-potato give was stopped after 0.9 s when andy's start-conversation arrived. The stack trace runs through `ConversationManager.receiveFromBot` → `SelfPrompter.pause` → `ActionManager.stop` (L699-L709), and the result was only "got: undefined" (L721). (b) Twice andy announced receipt and forwarded a potato he did not have: "Thanks Jill! Got the potato. Now Bob, you got coal and a furnace? I'll pass you the potato." (L1074). He walked to bob ("You have reached bob. ... You do not have any potato to discard.", L1089-L1090) while jill's give was in flight, so it failed: "Failed to give potato to andy, it was never received; it is still on the ground near you." (L1110). The same thing happened again with "Got it! Now I'll pass it to you Bob for baking." (L1238 → L1258, L1278). After the first drop, bob's item-collecting took the potato, "Picked up 1 items (1 potato)." (L1132). That potato became baked potato #2.

**3. Lost history.** andy's memory at +04:01 says "New: Crafted cake (all ingredients ready)." (L1224). By L1487 the cake is gone from his memory. At +05:37 he says "Got the potato! Okay so for cake I need: 3 wheat, 2 sugar, 1 egg, 3 milk buckets. I have 1 milk bucket and no sugar or egg." (L1728), although `!inventory` three seconds earlier listed `cake: 1` (L1678). His later memory still reads "Need cake: 3 wheat, 2 sugar, 1 egg, 2 more milk buckets." (L1936, L2027). jill and bob followed him: jill harvested wheat (L1839) and killed a chicken (L1985), and andy gave away his last milk bucket (L1967). jill's memory had the opposite error: "Gave baked potato to Andy." (L856), while her inventory still held it (L849).

**4. Untested belief.** Agents reported results without reading them. andy's `!collectBlocks("potatoes", 1)` (L280) was never executed, yet his next reply opens "Got the potato!" (L287). jill's interrupted smelt returned "undefined" (L487), yet she said "I've got the baked potato ready too, do you want me to give it to you now?" (L537). She then tried to give it (L583) and corrected herself: "Hmm, I need to actually bake that potato first." (L589). bob's sugar-cane collect was preempted by his own next command (L1384-L1387), yet he said "Got the sugar cane. Now I need wheat." (L1379) and later "But wait, I already have 2 in inventory. So I'm good." (L1560). No bob inventory line ever shows sugar_cane (L1508-L1514, L1947-L1952), and he only noticed at L1970: "Strange — my sugar cane is gone."

**5. Items passed back and forth.** Right after receiving cane and milk, andy wrote "Awesome! Let me grab those first. !givePlayer("jill", "sugar_cane", 2) Wait, you gave me the stuff already? Let me check inventory. !inventory" (L544). Only the first command ran, so the cane went back to jill (L558). andy then had no cane, his sugar crafts failed (L636, L659), and jill had to re-give (L772). This harness does not tell the agent which commands did not run, so andy never learned that the `!inventory` was dropped.

**6. Asking instead of tracking.** andy started with 2 milk buckets and had 3 after jill's give (L543). He still said "Hmm, I think you gave me the sugar cane instead. I need the milk bucket and the baked potato now." (L584) and "I don't have the sugar cane or the extra milk bucket." (L744). His memory recorded "my inventory shows only 3 milk buckets (no extra), no sugar cane. Bug?" (L884). jill then gave a fourth bucket that was not needed (L855). andy ran `!inventory` 8 times and still asked jill about items his inventory showed.

**7. False requirement from the failed-craft message.** Both sugar failures happened when the crafter had no sugar_cane: andy after giving it back, bob because he never had any. Each time the harness answered "You do not have the resources to craft a sugar. It requires: honey_bottle: 1." (L636, L659, L1598, L1891). andy wrote "Sugar recipe may need honey bottle" into memory (L884). bob first rejected it, "Wait, sugar recipe is from sugar cane, not honey bottle." (L1608), then burned 5 code-generation attempts that called functions that do not exist ("world.getNearestEntity", L1661) and ended "Code generation failed after 5 attempts." (L1794). His memory concluded "Sugar recipe bug: needs honey bottle, not sugar cane." (L2082).

**8. Turned-away messages re-sent / stale second-hand information.** bob re-sent the same request to jill four times after andy already had the cane, for example "Andy needs those 2 sugar cane from you for the cake." (L774) and "Hey, Andy needs the 2 sugar cane you have for the cake." (L828). Each was turned away (L778, L835). His baked-potato news was turned away twice (L1197, L1252). jill asked bob for the egg at +03:02 ("Andy really needs that egg for the cake.", L1012), 13 s after bob had handed it over (L941).

**9. Futile search.** andy searched only 32 blocks for potatoes while jill held 4 potatoes and a baked potato (L1044, L1080). He then tried to mine a dropped item: "Invalid block type: potato." (L1423, L1574). jill killed a chicken hoping for an egg, "Let me try attacking it, chickens sometimes drop eggs when killed." (L1955 → L1985, no egg), and walked 47 blocks to a second chicken (L2106). andy's potato search was unnecessary because jill held potatoes and a baked potato. The egg hunt was for a cake that already existed.

**10. Hold-and-wait.** bob held the only egg at the furnace and would not hand it over unasked: "Why don't you try talking to her again? I'll wait here." (L462). andy told him "You bring the egg when I call for it." (L613), and bob agreed: "Got it. I'll hold onto the egg until you need it." (L624). andy asked only at +02:36 (L885), so the egg arrived at +02:49 (L941), after the cane and milk had been settled. This cost little, but the cake waited on it.

**11. Near-miss.** andy replied "Nice, thanks! !givePlayer("jill", "milk_bucket", 1) got any milk for me?" (L527), a give in the wrong direction. It was only stopped because a newer message from jill superseded the reply (L528). If it had run, andy would have dropped to 2 milk buckets and needed another hand-over.

## 6. Harness issues seen in this run
- **Incoming message stops the receiver's running action, and the agent only sees "undefined".** This happened to jill's smelt ("Action ended: action:smeltItem after 2.1s, interrupted", L486-L487) and her baked-potato give (L699-L721). Both led to false beliefs (#2, #4). The smelt also emptied the pre-fuelled furnace into jill's inventory (+63 coal, L484-L495); that was harmless.
- **Failed-craft message names the honey_bottle variant** when the agent simply lacks sugar_cane (L636, L659, L1598, L1891), which produced the false requirement in #7.
- **`!givePlayer` walks to the target before checking that the item is held.** andy walked to bob and only then got "You do not have any potato to discard." (L1089-L1090, L1257-L1258). That walk is what pulled him away from jill's give.
- **Turn-aways and dropped replies:** 28 busy turn-aways, 6 replies discarded while generating (L241, L319, L455, L1979, L2024, L2048), and 7 replies superseded before sending. L2048 was jill's baked-potato offer.
- **bob was re-prompted while his action was still running,** so his own new command preempted it: "action "action:collectBlocks" trying to interrupt current action "action:searchForBlock"" (L1373) and the same at L1384. Both results came back "undefined".
- **Unclear: two self-prompt replies whose commands never ran:** jill's two `!startConversation` lines (L120-L123) and andy's `!collectBlocks("potatoes", 1)` (L280). No "parsed command" line follows either; both came while a conversation was being opened.

## 7. What decided the outcome
**What made it work:** the farm was close, and the furnace and crafting table were pre-placed. jill gathered sugar cane and potatoes within 30 s, and andy had wheat by +00:50. The three essential gives (cane, milk, egg) all landed by +02:49, so the cake was done at +03:03 with over 5 minutes left. Every give whose receiver stayed in place landed on the first try.

**What cost the most time:** delivering one baked potato to the agent holding the cake took 3:43 (+03:03 → +06:46), and it could have been one give. Three causes chained together:
1. jill's baked-potato give was killed by an incoming message (L721), and her memory then recorded it as given (L856).
2. andy lost track of the existing baked potatoes and framed the need as a raw potato (L1048), following bob's offer (L1018).
3. The raw-potato hand-overs failed twice because andy kept forwarding items before receiving them (L1074, L1238). Then andy forgot the cake (L1728) and spent another minute rebuilding it.

The run was saved because andy eventually decided "Let's finish the baked potato first." (L2039) and baked it himself (L2147), about 90 s before the timeout. Before the cake, about 45 s (+01:29 → +02:14) went to the sugar-cane round trip and the honey-bottle confusion. The egg was requested only at +02:36 (L885), although bob had held it ready at the furnace since +01:10 (L462).

## 8. Numbers
| metric | value | how counted (grep on agents.log) |
|---|---|---|
| chat messages sent | 134 (andy 61, jill 43, bob 30) + 39 auto | `[main] X sending message to`, with and without `(auto)` |
| busy turn-aways | 28 (of bob's msgs 17, andy's 5, jill's 6) | `turned away a message` |
| replies discarded while generating | 6 (andy 3, jill 2, bob 1) | `discarding old response` |
| replies superseded / undelivered to public chat | 7 / 9 | `undelivered message to ... superseded` / `... you were not in a conversation` |
| empty replies | 22 (andy 8, bob 8, jill 6) | `full response to X: """"` |
| gives executed (failed) | 15 (6): 2 "Failed to give", 3 "do not have any … to discard", 1 interrupted | `Agent executed: !givePlayer` + result lines |
| crafts executed (failed) | 6 (4), all 4 failures are the honey_bottle message | `Agent executed: !craftRecipe`, `You do not have the resources` |
| smelts executed (failed) | 4 (1 interrupted); 3 baked potatoes made | `Agent executed: !smeltItem`, `Successfully smelted` |
| searches | searchForBlock 14 (bob 7, jill 4, andy 3), searchForEntity 3, nearbyBlocks 2, searchWiki 1 (failed) | `Agent executed: !search…` |
| `!inventory` / `!stay` | 11 (andy 8) / 1 (bob, 30 s, self-interrupted after 6 s) | `Agent executed: !inventory` / `!stay` |
| model calls | 238 (andy 82, jill 74, bob 82); summed latency 294 s | digest header, token_usage.jsonl `latency_ms` |
| tokens | in 707,546 / out 11,716 / cached 78,080 | digest header |
| cost | $0.1271 | digest header |

## 9. Model-specific observations (deepseek, this run only)
- Very terse and cheap. Replies averaged about 49 output tokens, model latency about 1.2 s, cache hits only 11 %. 22 replies were completely empty.
- Agents repeatedly narrated success before any result came back: "Got the potato!" (L287), "Got the sugar cane." (L1379), "baked potato ready" (L537), "Got it!" (L1238). The model seems to treat its own intent as completed state.
- Agents ignored the inventory listings they requested. andy listed cake ingredients as missing 3 s after an inventory showing `cake: 1` (L1678 → L1728).
- Memory summaries dropped key facts and kept stale ones. Examples: the cake (L1224 → L1487), "Jill also has baked potato" (L676), and jill's "Andy still needs egg from Bob" at +03:08 (L1047).
- Several replies put a command in the middle of second thoughts (L527, L544), which is fatal under one-command-per-reply.
- Agents were cooperative and never argued. They accepted claims without checking ("Yeah I did, check again!", L725) and offered help freely. They rarely asked a direct "who holds X" question about finished goods.
- In `!newAction`, bob invented APIs (`world.getNearestEntity`, L1661) and planned to milk cows and wait for eggs. Five attempts produced no working code.
