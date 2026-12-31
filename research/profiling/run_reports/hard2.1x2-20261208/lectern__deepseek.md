# lectern · deepseek · 6 agents · timeout

**Run:** `hard2.1x2-20261208/20261208-002820_multiagent_crafting_requires_ctable_lectern_0_with_plan__depth_2_num_agents_6_deepseek-flash+…` · harness 9f5bce954569 · 505 s (limit 500 s), score 0 · cost $0.2995 · tokens in 1,764,204 / out 34,873 / cached 312,576 (17.7 % of input) · 640 model calls · average latency 1.38 s per call (call-weighted; per agent 0.96 s (sam) to 2.04 s (jill)). Summed model time is about 885 s across 6 agents, roughly 29 % of each agent's wall time.

## Summary
The team had every ingredient from the start (3 oak logs, 9 paper, 3 leather, a crafting table). It still timed out one book short: andy held 2 books, 9 planks and 6 slabs, sam held the last 3 paper and alex held the last leather (L4328, L4605, L4406). Each agent's `!getCraftingPlan` said 3 dark_oak_log, sugar cane and rabbit hide were missing (L197-L199). The agents believed it, so for most of the run they searched a flat world that had no trees, cane, rabbits or cows (86 search commands, 82 "Could not find" results). They also kept asking each other "what do you have" (139 turn-aways). Nobody was named as crafter until +06:40 (L4075). In the last 90 s, bob gave his paper to sam (L4248) and kate gave her leather to alex (L4571), not to andy. In the final 40 s andy stopped replying while he was in a conversation with alex, the agent holding the leather (L4755-L4784, L4882).

## Task and starting position
- Target: lectern x1. A crafting table is needed and andy has one.
- Recipe tree, as the plan lines show it (L222-L229): lectern = 4 slabs + 1 bookshelf. Bookshelf = 6 planks + 3 books. Book = 3 paper + 1 leather. Slabs: 3 planks give 6 slabs. Planks: 1 log gives 4 planks. "Any varient of wood can be used" (L230).
- Total need: 3 logs (12 planks: 3 for slabs, 6 for the bookshelf), 9 paper, 3 leather.

| agent | start inventory |
|---|---|
| andy | oak_log 2, paper 1, crafting_table 1 |
| jill | paper 1, leather 2 |
| bob | paper 3 |
| alex | oak_log 1 |
| kate | paper 1, leather 1 |
| sam | paper 3 |

The team had exactly enough: 3 logs, 9 paper, 3 leather. Nothing had to be gathered. Each agent's crafting plan was computed only from its own inventory, so it showed phantom gaps. andy's plan said "3 dark_oak_log, 9 sugar_cane, 12 rabbit_hide" missing (L216-L218), even though he held 2 oak logs and 1 paper. kate's plan said 8 rabbit_hide (L332).

## Timeline
| time | agent | event |
|---|---|---|
| +00:10-00:17 | alex, andy, kate | `!getCraftingPlan` lists dark_oak_log, sugar_cane, rabbit_hide as missing (L197, L216, L330) |
| +00:11 | jill, bob, kate, alex | all four start a conversation with andy at once. andy is talking to jill and turns the other three away (L247, L257, L263) |
| +00:14 | sam | sends 5 `!startConversation` in one reply. Only the first runs (L290) |
| +00:14-00:43 | all | round-robin of "what do you have". At L609 jill gives the first partial pool count: "Need 4 more paper" |
| +00:46-01:40 | all | searches for sugar cane, dark oak, other logs and rabbits. kate's `!nearbyBlocks` shows only grass, dirt and bedrock (L849-L856) |
| +01:37 | jill | "No trees anywhere nearby. We're stuck." (L1192) |
| +01:46 | andy | crafts 2 oak logs into 8 planks (L1312) |
| +01:55-02:02 | andy | `!craftRecipe("oak_slab", 4)` uses all 8 planks and gives 6 slabs: "Not enough oak_planks to craft 4, crafted 2" (L1425, L1460) |
| +02:00 | alex | finally notices the plan's note: "Wait, any wood variant works? That changes everything." (L1429) |
| +02:07-02:35 | kate, alex | kate asks for alex's log (first explicit give request, L1502). alex's give fails: "jill picked up 1" (L1761) |
| +03:10-03:24 | jill → andy | gives the log. "andy received oak_log." (L2209). This is the first successful hand-over, at 40 % of the time limit |
| +04:09 | andy | miscounts "Leather … (we need 4)" and attacks a pig: "Picked up 0 items." (L2654, L2779) |
| +04:27-04:29 | sam → andy | gives 3 paper (L2883) |
| +05:04-05:12 | jill → andy | gives 2 leather and 1 paper (L3219, L3272) |
| +05:05 | andy | crafts 1 log into planks: "you now have 9 oak_planks" (L3212). The 5 planks hidden at +01:59 come back, so the wood is complete |
| +05:44 | andy | `!inventory`: 6 slabs, 9 planks, 5 paper, 2 leather (L3573-L3578). Still short 4 paper and 1 leather, held by bob and kate |
| +05:47 | andy | asks for "6 sugar cane … 4 rabbit hide" to be gathered, not for teammates' paper and leather (L3595) |
| +06:27 | kate | re-reads her plan and takes back a correct belief: "That's way more than we thought!" (L3960) |
| +06:40 | andy | gives the correct pool count and says "I'll craft the lectern!" (L4071-L4075) |
| +06:47 | bob | `!entities` shows all 6 bots near andy's base (L4146-L4150) |
| +06:49-06:52 | kate → andy | gives 1 paper. Her second command (leather) does not run (L4160, L4195) |
| +06:56-07:05 | bob → sam | gives 3 paper to sam, not andy (L4248, L4318) |
| +07:11-07:13 | andy | crafts 2 books, using 6 paper and 2 leather (L4393) |
| +07:31-07:34 | kate → alex | gives the last leather to alex, not andy (L4571, L4594) |
| +07:42-08:18 | andy | in a conversation with alex. Three "hallucinated message as another bot" retries end in an empty reply, then silence (L4755-L4784, L4882) |
| +08:21 | — | timeout. andy has 2 books, 9 planks, 6 slabs and the table. sam has 3 paper, alex has 1 leather. One book is missing (L4982) |

## Behaviour
**Leadership and plan.** Nobody took the lead. All six opened with the same move: read the plan, then start a conversation to ask for materials. andy became the crafter only by default, because he held the table, crafted planks and slabs (L1304, L1384), and later received everything jill and sam sent. He never said "send everything to me" until +06:40 (L4075). Even then he asked alex to "come back to meeting point" (L4075), not kate or bob to give.

**Why agents searched.** The plan was the agents' main source of truth, and they consulted it 17 times. Each time it reported dark oak, sugar cane and rabbit hide as missing. Agents repeated this to each other ("Do you have any dark oak logs, sugar cane, or rabbit hide?", L296) and acted on it. bob searched for sugar cane at +00:46 (L655), andy for rabbits at +00:51 (L724), and sam went through six wood types one after another (L1008-L1163). kate questioned the plan once ("Hmm, that plan is weird", L375). The plan's own note "any wood variant" was only taken in at +02:00 (L1429).

**Communication pattern.** Every agent opened a new one-to-one conversation in almost every reply (at least 153 `!startConversation` in reply first lines). With six agents doing this, most attempts reached a busy agent: 139 turn-aways (andy 31, alex 24, bob 24, jill 24, kate 19, sam 17). The content was mostly inventory polling. bob was asked about "your 3 paper" by jill (L1444, L1634, L3725, L4217), kate (L1699, L2185) and andy (L1723, L3397). Each time the information sat in the asker's memory without turning into a give request. Conversation-end messages often carried the partner's next monologue and commands meant for third agents (e.g. L880-L884), which added noise.

**How items moved.** Only 7 gives succeeded, and the first came at +03:24. Five went to andy (log, 3 paper, 2 leather, 1 paper, 1 paper). Two late gives went to non-crafters: bob to sam, and kate to alex. bob stood next to andy twice (L2308 +03:37, L4109 +06:43) holding 3 paper and gave nothing to him. He gave it to sam "here at spawn for the group" (L4248).

**Beliefs and truth.** Beliefs drifted far from the inventories. kate believed she held alex's log from +02:15 to the end ("I also have 1 log from Alex.", L2140; "Yeah, I've got some logs I can share.", L4243). Her own `!inventory` at L1994 showed only paper 1, leather 1. The team count "3 logs (me, Jill, Andy)" (L3010) spread to bob and sam as "Andy has 3 logs" (L3883). sam then spent the last 80 s looking for wood the team no longer needed (L4493, L4772, L4873). andy believed "I never got logs from you Jill." (L4167), although L2209 shows he received it.

## Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence |
|---|---|---|---|---|---|---|
| 1 | no single owner / pool never converged | fatal | agent | all | first give at 3:24; crafter named at 6:40; last ingredients ended with sam and alex | L4075, L4248, L4571, L4982 |
| 2 | false or phantom requirement | fatal | both | all | most of the run spent pursuing dark oak, cane and hide | L197-L199, L3522, L3960, L4928-L4934 |
| 3 | futile search | costly | agent | all | 86 search commands, 82 "Could not find", 19 goToCoordinates | L655, L849-L856, L1008-L1163, L4669 |
| 4 | misdirected hand-over (items given to a non-crafter) | fatal | agent | bob, kate | 3 paper and 1 leather moved away from andy in the last 90 s | L4248, L4318, L4571, L4594 |
| 5 | asking instead of tracking / turned-away messages re-sent | costly | both | all | 139 turn-aways, 35 discarded replies | L247-L263, L1444, L1634, L3725, L4217 |
| 6 | stale second-hand information | costly | agent | kate, bob, sam, jill | phantom logs and leather drove sam's and bob's late searches | L3010, L3771, L3883, L3954 |
| 7 | untested belief | costly | agent | kate, andy | kate's phantom log survived an `!inventory`; andy killed a pig for leather | L1994, L2140, L2654, L2779, L4167 |
| 8 | failed hand-over (bystander pickup) | costly | harness | alex, jill, kate | log took 2:09 to 3:24 to reach andy; started kate's false belief | L1533, L1761, L1786 |
| 9 | multi-command reply | costly | agent | sam, alex, jill, kate, bob | 7 replies lost commands; kate's leather give never ran | L290, L1536, L3197, L4160, L4202 |
| 10 | self-retraction | minor | agent | kate, alex | correct "we have everything" belief replaced by plan output | L2741-L2745, L3960, L4618-L4678 |
| 11 | hold-and-wait | costly | agent | bob, sam | bob held 3 paper for 7 min next to andy; sam held it from 7:07 to the end | L2308, L4109, L4328, L4730 |
| 12 | over-crafting with hidden output | near-miss | both | andy | 8 planks used for 6 slabs; 5 planks invisible from 1:59 to 5:05 | L1384, L1425, L1460, L3238 |
| 13 | crafter stall (no replies while holder waits) | costly | both | andy, alex | last 35 s of a conversation with the leather holder produced nothing | L4755, L4764, L4783, L4784, L4882 |
| 14 | lost history / false memory | minor | agent | bob, andy | memories recorded gives that never happened | L1068, L1611, L2619 |
| 15 | reply outside a conversation | minor | agent | kate, andy, sam, jill, alex, bob | 20 undelivered replies | L326, L2850, L3369, L4355 |
| 16 | malformed commands | minor | both | bob, alex, jill, sam | 5 "given 0 args", target "all", "log" block, give to self | L1795, L2503, L4165, L4474 |

**1. No single owner / pool never converged.** For the first 1:46 nobody held more than their start items, and the first give request came at +02:07 (kate: "Alex, can you give me your 1 oak log? I'll use it for planks.", L1502). That made kate a second would-be crafter beside andy. andy committed only at +06:40: "Let's meet up at (-25,-60,77) and combine resources. I'll craft the lectern!" (L4075). There were also two meeting places. andy named his base (L2989), bob said "meet at spawn" (L3043), and kate walked to (0,-60,0) (L3095). At timeout the missing book was split between sam and alex, both of whom were near andy.

**2. False or phantom requirement.** The plan said "- 3 dark_oak_log / - 9 sugar_cane / - 12 rabbit_hide" (L197-L199) even for andy, who held oak logs and paper. At +05:32, while andy held 9 planks, 6 slabs, 5 paper and 2 leather, it still said "- 6 sugar_cane / - 4 rabbit_hide" (L3482-L3483). andy acted on it: "Need 4 more paper (6 sugar cane) and 1 more leather (4 rabbit hide)." (L3595). andy also miscounted the need as "(we need 4)" leather (L2654). The world had none of these items, so the plan's gaps could only be filled from teammates. The agents read them as gathering tasks instead.

**3. Futile search.** kate's `!nearbyBlocks` at +01:01 already showed a bare world: grass_block, dirt, bedrock (L849-L856). Search counts per agent: sam 22, bob 21, jill 15, alex 13, andy 10, kate 5. Searches ran right up to the end, e.g. jill's "Could not find any cow in 128 blocks." at +08:17 (L4953).

**4. Misdirected hand-over.** At +06:56, after andy had said he would craft, bob replied to sam: "Yeah, I have 3 paper. Dropping them here at spawn for the group. !givePlayer("sam", "paper", 3)" (L4248). At +07:31 kate answered alex's request: "Sure, catch! !givePlayer("alex", "leather", 1)" (L4571). alex wanted the leather only because he had just failed to "give" it to himself ("You cannot give items to yourself.", L4474). Without these two gives, andy would have had 9 paper and 3 leather by about +07:05.

**5. Asking instead of tracking / turned-away messages re-sent.** Most replies were a new `!startConversation` asking for inventory. bob summed up the result: "Everyone's busy talking to each other." (L605). Many asks went into a busy target and were re-sent minutes later. Example: andy at +07:31: "Sam, Bob said he gave you paper. Can you give it to me?" (L4576), turned away because sam was in a conversation with kate (L4583).

**6. Stale second-hand information.** kate told bob "We got 3 logs total (me, Jill, Andy)" (L3010). By then kate had none, and jill's log was already andy's. bob repeated "Andy's got 3 logs and I have 3 paper. Jill said she has 3 leather." (L3771). sam asked andy "I heard you have 3 logs" (L3883) and was still searching for logs at +08:11 (L4873).

**7. Untested belief.** kate's `!inventory` at +02:56 listed "paper: 1 / leather: 1" (L1994-L1996). Sixteen seconds later she told sam "I also have 1 log from Alex." (L2140). andy said "I can hunt pigs for it, there's 3 pigs nearby." (L2656). The result was "Successfully killed pig." / "Picked up 0 items." (L2778-L2779).

**8. Failed hand-over (bystander pickup).** alex's give to kate ended "Failed to give oak_log to kate, it was never received: jill picked up 1." (L1761). jill had walked to kate at L1691. jill gave the log to andy 50 s later (L2209), so nothing was lost. But alex's message at L1533 had already told kate the log was coming, and she never checked whether it arrived.

**9. Multi-command reply.** Seven replies lost commands ("commands not run (only the first runs)"). The costly one was kate's at +06:49: she ran `!givePlayer("andy", "paper", 1)`, but `!givePlayer("andy", "leather", 1)` did not run (L4160). Her retry was dropped: "received new message while generating, discarding old response: !givePlayer("andy", "leather", 1)" (L4202). That leather later went to alex.

**10. Self-retraction.** At +04:18 kate had it right: "We have 3 logs (12 planks)… That adds up! We're set!" (L2745). The logs part was wrong, but the paper and leather were enough. At +06:27 she re-read the plan and reversed: "We actually need 3 dark oak logs, 9 sugar cane, and 8 rabbit hide. That's way more than we thought!" (L3960). jill's correction was turned away (L4027, L4031). alex did the same after receiving the leather. He re-read the plan (L4618-L4625) and asked andy "do you have any logs or wood to spare?" (L4678), without mentioning the leather.

**11. Hold-and-wait.** bob held his 3 paper from start until +06:56 and twice stood beside andy (L2308, L4109). sam held the 3 paper from +07:07 to timeout while saying "I still got the 3 paper from you. But I don't have leather." (L4730). He waited for logs that were not needed.

**12. Over-crafting with hidden output (near-miss).** jill asked for "4 oak slabs" (L1366). andy ran `!craftRecipe("oak_slab", 4)`, as if N counted slabs rather than crafts (L1386). The inventory changed by oak_planks -8, oak_slab +6 (L1425): "Not enough oak_planks to craft 4, crafted 2. You now have 6 oak_slab." (L1460). That left him confused: "Wait, I had 6 oak_slab before crafting, now I've got 6 total?" (L1484). The 5 missing planks came back later. One log gave "you now have 9 oak_planks" (L3212; change +9 for -1 log, L3238). So the net cost was zero, but from +01:59 to +05:05 the team believed it was short of wood.

**13. Crafter stall.** At +07:42 alex opened a conversation with andy, holding the leather andy needed (L4678). andy's reply attempts were rejected three times with "LLM hallucinated message as another bot. Trying again..." (L4755, L4764, L4783), then came out empty (L4784). alex got "andy hasn't responded in 30 seconds" (L4882) and the conversation ended at +08:18 (L4961). Meanwhile andy turned away bob (L4751) and kate (L4880).

**14. Lost history / false memory.** bob's memory says "Contacted Andy (gave 3 paper)" (L2619); he never did. andy's memory says "I gave Jill 8 oak planks from 2 logs" (L1611) and "3 oak logs (2 mine + 1 from alex)" (L1068); neither happened.

**15. Reply outside a conversation.** Twenty replies went to public chat. For example, andy: "Your message to bob was NOT delivered: your conversation with bob had already ended" (L3370). Most were harmless. Gives still ran (sam's paper, L2850 then L2883), but status updates were lost.

**16. Malformed commands.** There were five "Command !startConversation was given 0 args", each caused by a space before the closing parenthesis (e.g. L1794-L1795). Others: "all is not a bot" (L4165), "Invalid block type: log." (L2503), and a self-give (L4474).

## Harness issues seen in this run
- **Plan from own inventory:** the crafting plan ignores teammates' items and the agent's own oak and paper. It suggested dark oak, cane and hide even to the agent holding 9 planks and 5 paper (L216, L3482).
- **Slab craft and inventory:** `!craftRecipe("oak_slab", 4)` reported "crafted 2" but produced 6 slabs, and the inventory showed 8 planks used (L1425, L1460). 5 planks stayed invisible to `!inventory` (L1488, L2806) until the next craft (L3238).
- **Wrong craft result text:** the book craft said "you now have 1 book" (L4386), but the inventory gained 2 (L4393), which cost andy an `!inventory` call (L4402).
- **Bystander pickup:** a give failed because a bystander picked up the item (L1761).
- **Turn-aways and discards:** the busy turn-away and reply-discard mechanisms ran at high volume (139 turn-aways, 35 discarded replies).
- **Hallucination retries:** the guard rejected 3 consecutive replies from andy and left him silent in a key conversation (L4755-L4784).
- **Strict parser:** a space before `)` makes `!startConversation` parse with 0 args (5 times).
- **Leaky conversation-end messages:** these carry the partner's later replies, including commands aimed at third agents (L880-L884, L2329).

## What decided the outcome
1. Each agent's plan listed items that did not exist in the world as missing, and agents trusted it over each other's inventories. The first ~3 minutes became searching and inventory polling (L197, L655-L1240).
2. No crafter was named, so nobody sent items to one place. The first successful give came at +03:24 (L2209), after a bystander pickup delayed the only spare log (L1761).
3. andy, the de facto crafter, framed his gap as "sugar cane and rabbit hide" until +06:40 (L3595, L4075). bob and kate kept their paper and leather the whole time, though they knew andy needed them.
4. When they finally handed over, bob gave his paper to sam and kate's leather went to alex. kate's direct leather give to andy was lost to a multi-command reply and a discarded retry (L4160, L4202, L4248, L4571).
5. In the last 40 s andy stalled in a conversation with alex, who held the leather, and sam was off searching for logs (L4755-L4784, L4873). The run timed out one book short, with its exact ingredients in the hands of two teammates standing near the crafter (L4982).

## Numbers
| metric | value | how counted (raw agents.log unless noted) |
|---|---|---|
| messages sent | 391 | digest header, per-agent "msgs sent" summed |
| busy turn-aways | 139 lines (header: 202 busy auto-replies) | `grep -c 'turned away a message'` |
| discarded replies | 35 | `grep -c 'discarding old response'` |
| undelivered replies | 20 (6 superseded) | `grep -c 'undelivered message'` |
| commands not run (multi-command) | 7 | `grep -c 'commands not run'` |
| gives (failed) | 10 executed, 7 received, 1 bystander-failed, 2 invalid | `grep 'Agent executed: !givePlayer'`, `received <item>.`, `Failed to give` |
| crafts (failed) | 4 executed (3 "Successfully crafted" + 1 partial slab craft), 0 "You do not have the resources" | `grep -c 'Agent executed: !craftRecipe'` |
| searches | 70 searchForBlock + 13 searchForEntity + 3 collectBlocks = 86; 82 "Could not find" | `grep -c 'Agent executed: !search…'` |
| movement | 19 goToCoordinates, 7 goToPlayer | `grep -c 'Agent executed: !goTo…'` |
| !stay / waiting | 3 `!stay` (jill) | `grep -c 'Agent executed: !stay'` |
| getCraftingPlan | 17 | `grep -c 'Agent executed: !getCraftingPlan'` |
| empty replies | 85 | `full response to X: """"` |
| model calls | 640 | digest header |
| tokens | in 1,764,204 / out 34,873 / cached 312,576 | digest header |
| cost | $0.2995 | digest header |

## Model-specific observations (deepseek-flash, this run only)
- Replies were very short and fast. There were about 54 output tokens per call, and calls averaged 1.38 s, so models used only about 29 % of wall time. Agents were mostly waiting on each other, not on the model.
- Nearly every reply opened a new conversation instead of continuing the current one. Combined with six agents, this produced 139 turn-aways and 85 empty replies.
- Arithmetic and recipe reasoning were unstable within a single message. Examples: kate's "3 paper + 1 leather" then "9 paper" (L1809, L1935), and andy's "need 4" leather, "3 leather (12 rabbit hide)" (L2654, L4035). Agents gave tool output (plan, inventory) more weight than their own correct reasoning: kate L3960, alex L4618.
- Agents asserted possessions without checking: kate's log, andy's "never got logs". They also wrote memories of gives that never happened (L2619, L1611).
- Agents seldom proposed a give themselves. Of 10 give commands, the first came at +02:09, and two late gives went to whoever was in the current conversation, not to the crafter.
