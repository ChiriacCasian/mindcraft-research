# bread_1_golden_apple · gpt-luna · 6 agents · successful

Run `hard2.0x2-cooking-20261207/20261207-183340_multiagent_cooking_6_agents_bread_1_golden_apple_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna` · harness 09def9f50aa1 · 226 s of 500 s · cost $0.0808 · tokens in 662,269 / out 30,383 / cached 7,128 (1.1 % of input) · 232 model calls (0 errors) · average latency 2.52 s per call (weighted by calls; per agent 2.27-2.74 s). Total model latency is about 584 s, roughly 43 % of the 6 × 226 agent-seconds.

## Summary
The team succeeded at +03:43, when andy crafted the golden apple (L1744). He already held the bread, which sam made at +01:25 (L789) and handed over at +02:07 (L1069). The goal prompt tells every agent to deliver the food to andy and to "talk to all the agents using startConversation". As a result, all six agents spent the first minute contacting each other in a full mesh. 105 of the 138 commands were `!startConversation`, and 70 of those were turned away because the target was busy. No item arrived anywhere until +01:21. The gold then split between two collectors: jill, who had named herself crafter (L207), held the apple and 3 gold, and andy collected the other 6. The split lasted from +02:23 to +03:26. During that time andy kept overstating his gold ("7" at L940, "8" at L1265) while he actually had 5 and then 6. sam and bob repeated the "8 gold" figure, so nobody pushed jill to hand over her last 2 ingots until andy checked `!inventory` at +03:17 (L1535). Off the critical path, wheat was gathered three times and bread was crafted three times (sam, bob, alex).

## Task and starting position
- **Target:** 1 golden_apple and 1 bread, both to end up with andy. The goal prompt (in `bot_sam/histories/*.json`) says "all the food items should be given to one single bot whose name starts with andy or Andy. Make sure to talk to all the agents using startConversation command".
- **Recipes:**
  - golden_apple = 1 apple + 8 gold_ingot, crafted at a crafting table.
  - bread = 3 wheat harvested from the farm, crafted at a crafting table.
  - The crafting table is at (-12,-59,4) (L193). `craftRecipe` only finds a table within 16 blocks (`src/agent/library/skills.js:55`).
- **Starting inventories** (L111-L127, L186-L191): andy 2 gold; jill 2 gold + 1 apple; bob 2 gold; alex 1 gold; kate 1 gold + beetroot; sam 1 gold + beetroot.
- **What was missing:** nothing truly. There were 9 gold in total (1 spare) and 1 apple. No agent had wheat, so 3 had to be harvested. Everything else was a hand-over problem.

## Timeline
| +mm:ss | agent | event |
|---|---|---|
| 00:12-00:13 | all | sam, bob, jill, kate and alex all open conversations with andy (L201-L221). andy is talking to sam and turns away jill (L211) and kate (L219). jill offers: "I’ll make the golden apple and bread, then give both to you." (L207) |
| 00:15 | andy | "I have 2 gold ingots, so we still need 5 more plus an apple." (L239). He actually needed 6 more, and jill already had the apple |
| 00:22-00:27 | bob→jill | First give of 2 gold fails: "you picked 2 back up" (L328) |
| 00:48 / 00:56 | kate, sam | Both search for wheat (L487, L543). kate's `!collectBlocks` is superseded and never runs (L565) |
| 01:08 | sam | Collects 3 wheat (L639) |
| 01:11 | sam | `!craftRecipe("bread")` fails with "Crafting bread requires a crafting table." (L668) |
| 01:21 | bob→andy | 2 gold received (L732). This is the first item to move. andy now has 4 (L759) |
| 01:22 | alex→jill | 1 gold received (L739), after a double `!givePlayer` that interrupted itself (L700). jill now has 3 gold and the apple (L769) |
| 01:25 | sam | Crafts bread (L789) |
| 01:47 | kate→andy | 1 gold received (L926). andy has 5 (L947) but says "I’ve got 7 gold now" (L940) |
| 01:58-02:16 | bob | Starts a redundant harvest (L1004) and collects 3 wheat (L1139) |
| 02:07 | sam→andy | Bread received (L1069, L1088) |
| 02:12 | sam | "Can you pass me the 3 wheat so we can make the bread?" (L1111). He has forgotten his own bread |
| 02:13-02:28 | alex | jill asks him for wheat (L1104). He runs a third harvest and collects 3 wheat (L1234) |
| 02:21 | sam→andy | 1 gold received (L1170). andy now has 6 (L1186) |
| 02:32 | andy | "I have 8 gold now … Could you give me the bread too?" (L1265). He actually has 6 gold and already holds the bread |
| 02:40 | jill | "I need to keep the apple to craft the golden apple" (L1322) |
| 02:49-02:57 | jill→andy | After kate (L1283) and sam (L1331) ask, jill gives the apple (L1366). andy receives it (L1422) |
| 03:07-03:25 | sam, bob | Repeat the wrong figure: "Andy has the apple and 8 gold ingots now" (L1479) and "no extra gold is needed" (L1598) |
| 03:17 | andy | `!inventory` shows 6 gold, bread and apple (L1535-L1542) |
| 03:20-03:26 | andy↔jill | andy: "I’m short 2 gold ingots" (L1562). jill: "I’ve got 3, so I can spare 2." (L1588). andy now has 8 (L1618) |
| 03:30 | bob | Crafts a second bread (L1650) |
| 03:30-03:39 | andy | His craft reply is discarded (L1651), then the craft fails because no table is in range (L1669). He searches for the table (L1686) and reaches it (L1713). Meanwhile alex crafts a third bread (L1706) |
| 03:43 | andy | "Successfully crafted golden_apple" (L1744). Task successful (L1746) |

## Behaviour
- **Leadership.** Nobody led.
  - The prompt made andy the recipient, so everyone opened with him (L201-L221). andy saw himself as a coordinator who would receive finished food, not as the crafter: "Can someone craft the food and give it to me when ready?" (L518).
  - jill named herself crafter (L207) and asked for gold for herself until +03:00 (L878, L1322, L1436).
  - andy's instructions conflicted. At L592 he asked jill to collect gold from bob and alex ("Can you ask Bob and Alex to give you their gold"). Nine seconds later, at L673, he asked bob to give the gold to him ("Can you give me those").
  - bob gave to andy (L708) and alex gave to jill (L696), which left two pools of gold.
- **Communication.** The agents talked in a full mesh.
  - Every ordered pair of agents started at least two conversations (for example andy→jill ×6, jill→andy ×5, bob→jill ×5).
  - 70 contacts were turned away by busy agents: andy 14, jill 14, kate 12, bob 11, sam 11, alex 8.
  - Most messages were the same broadcast question, "Do you have an apple, gold ingots, or wheat?" andy alone sent it four times (L308, L357, L421, L469).
  - Agents re-asked teammates who had already answered or given. bob asked andy "Do you have an apple, 8 gold ingots, or wheat available?" (L963) after giving him his gold (L732).
- **Item movement.** There were 10 `!givePlayer` calls and 7 deliveries.
  - bob, kate and sam each sent their gold to andy when andy asked them directly (L673→L708, L863→L887, L940→L1156).
  - Every agent gave promptly once it understood a request; none refused.
  - The apple moved only after two teammates asked jill (kate L1283, sam L1331). jill gave up her stated plan to keep it (L1322→L1366), and that change helped the team.
- **Crafting.**
  - sam took on the bread himself ("I’ll check the farm for wheat while Kate searches for an apple." L543) and finished it quickly.
  - His "Bread’s ready" message (L798) reached only kate, because andy turned sam away (L805). bob and alex never learned the bread existed, and jill asked alex for wheat 47 s after it was made (L1104).
  - All four crafters first called `!craftRecipe` out of table range (L668, L1549, L1587, L1669). Each recovered with `!searchForBlock("crafting_table")`.
- **Checking inventories.**
  - The agents used `!inventory` only 4 times (jill L510, bob L660, sam L1295, andy L1535).
  - andy's check at L1535 turned the run: right after it he asked jill for exactly 2 gold (L1562).
  - He had said "I have 6 gold ingots and need 2 more" once before, at L1460, but that contact was turned away (L1464).

## Failure modes
| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | No single owner / pool never converges | costly | agent | andy, jill (bob, alex) | gold split 6/3 from +02:23 to +03:26 (~63 s on the critical path) | L207, L592, L673, L739, L1322, L1436, L1588 |
| 2 | Phantom inventory count (andy overstates his gold) | costly | agent | andy | hid the 2-gold gap for ~70 s | L239, L824, L940/L947, L1265/L1186 |
| 3 | Stale second-hand information | near-miss | agent | sam, bob, kate | team told that no gold was missing | L1479, L1507, L1598, L1654 |
| 4 | Turned-away messages re-sent (mesh broadcast) | costly | both | all | 70 turn-aways; no item moved for the first ~70 s | L211, L219, L256-L381, L805, L1464 |
| 5 | Asking instead of tracking | minor | agent | all | dozens of repeated inventory questions | L308, L357, L421, L469, L963, L1148 |
| 6 | Redundant production (coined: the same intermediate item is made several times because nobody shares that it is done) | minor | agent | bob, alex, jill | 6 extra wheat, 2 extra bread, ~25 commands; off the critical path | L789, L1104, L1139, L1234, L1650, L1706 |
| 7 | Lost history | minor | agent | sam, andy | sam asked for wheat again; andy asked for items he already held | L1111, L1265, L1460, L1516 |
| 8 | Failed hand-over (giver picked up its own drop) | minor | harness | bob, jill | 2 gold went to andy instead of jill; ~54 s | L293, L328, L409, L412, L732 |
| 9 | Discarded reply drops a command | minor | harness | andy, kate, alex, bob | andy's golden-apple craft delayed ~3 s; kate's harvest never ran | L565, L1567, L1576, L1651 |
| 10 | Crafting out of table range | minor | both | sam, bob, alex, andy | 4 failed crafts; ~9 s on andy's final craft | L668, L1549, L1587, L1669 |
| 11 | Duplicate command interrupts own give (coined) | near-miss | agent | alex | gold dropped and picked up again; ~5 s | L652, L696, L700, L707, L724, L739 |
| 12 | Hallucinated command | minor | agent | jill | one reply wasted | L1171, L1172 |

**1. No single owner / pool never converges.** The prompt named andy as the recipient, but jill claimed the crafter role at the start: "I’ll make the golden apple and bread, then give both to you." (L207). She went on gathering gold for herself. Within 9 s andy pointed the gold at both of them. He told jill "Can you ask Bob and Alex to give you their gold" (L592) and then told bob "Jill said you offered 2 gold. Can you give me those" (L673). alex's ingot went to jill (L739) and the rest went to andy. Even after giving away the apple, jill kept looking for gold: "Andy has the apple now. I still have 3 gold ingots—Bob, can you spare or find the other 5?" (L1436). The two pools merged only at L1588.

**2. Phantom inventory count.** Until he checked, andy never reported his gold correctly:

| line | andy said | actual gold |
|---|---|---|
| L239 | "we still need 5 more" | 2 (needed 6 more) |
| L824 | "I need 3 wheat and 2 more gold." | 4 (L759) |
| L940 | "Thanks, Kate! I’ve got 7 gold now, so I still need 1 gold and 3 wheat." | 5 (L947) |
| L1265 | "I have 8 gold now" | 6 (L1186) |

Because he believed the gold was nearly or fully covered, he did not press jill for her ingots. The log does not show where the extra count came from. One possibility is that he counted bob's 2 ingots twice, since bob announced them twice (L708, L760).

**3. Stale second-hand information.** andy's false "8 gold" spread through the team:
- sam to bob: "Andy has the apple and 8 gold ingots now." (L1479)
- bob passed this to jill (L1507).
- sam to kate: "Andy already has 8 gold ingots … so no extra gold is needed" (L1598)
- kate to andy: "Sam says you have 8 gold ingots" (L1654)

jill held the missing ingots, and the only thing she heard was that the gold was covered. If andy had not checked `!inventory` (L1535), the run could have stalled. That makes this a near-miss.

**4. Turned-away messages re-sent.** 105 of the 138 commands were `!startConversation`, and 70 were turned away, as in "busy: in a conversation with sam, turned away a message from jill" (L211). Each sender then spent another model call on a new contact. The prompt's instruction to "talk to all the agents" pushed every agent to broadcast. Two turn-aways were costly: sam's "Bread’s ready" message to andy (L805), and andy's first correct request to jill for 2 gold (L1464).

**5. Asking instead of tracking.** Agents asked the same inventory question again instead of using earlier answers. andy asked jill, bob, alex and kate the same question within 22 s (L308, L357, L421, L469). bob asked andy whether he had "8 gold ingots" (L963) right after giving him gold. andy asked bob "Do you have any wheat, or know who can provide 3 wheat?" (L1148) while he himself held the bread (L1088).

**6. Redundant production.** sam made bread at +01:25 (L789). After that, bob harvested wheat (L1139) and crafted a second bread (L1650), and alex harvested (L1234) and crafted a third (L1706). alex's harvest answered jill's request: "Could you gather 3 wheat for the bread? I’ve already got the apple." (L1104). None of this delayed the golden apple, but it cost about 25 commands and their model calls.

**7. Lost history.** sam asked "I have 1 gold ingot, but no wheat. Can you pass me the 3 wheat so we can make the bread?" (L1111) only 5 s after the log recorded "andy received bread." (L1069). kate corrected him: "you said the bread was ready earlier." (L1140). andy asked sam for bread he already held (L1265). He also asked jill for the apple 8 s after receiving it: "Could you pass me the apple when you're free?" (L1460, after L1431). His memory at L1516 still said "Wheat and an apple are still needed".

**8. Failed hand-over.** bob reached jill to give her 2 gold, but the result was "Failed to give gold_ingot to jill, it was never received: you picked 2 back up." (L328). The giver picked up its own drop; no bystander was involved. bob reported the failure correctly ("I still have the 2 gold ingots—the handoff didn’t work." L409), but jill was busy and turned him away (L412). The gold later went to andy (L732). This was one cause of the two-pool split in mode 1.

**9. Discarded reply drops a command.** andy's first golden-apple craft was thrown away: "received new message while generating, discarding old response: !craftRecipe("golden_apple", 1)" (L1651). He re-issued it 3 s later (L1662). kate's harvest was dropped the same way: "reply not sent, !collectBlocks not run" (L565). In total, 26 replies were discarded and 12 were superseded.

**10. Crafting out of table range.** The task text says "Go to the crafting table". Even so, every crafter first called `!craftRecipe` more than 16 blocks from the table and got "Crafting golden_apple requires a crafting table." (L1669) or the bread version (L668, L1549, L1587). The message does not say where the table is. All four agents recovered by searching for it.

**11. Duplicate command interrupts own give.** alex issued `!givePlayer("jill", "gold_ingot", 1)` during self-prompting (L652) and again in a reply 6 s later (L696). The second command interrupted the first: "action "action:givePlayer" trying to interrupt current action "action:givePlayer"" (L700). The ingot was dropped (L707) and picked back up (L724), and the second give then delivered it (L739). At the same time, jill's self_preservation mode moved her 20 blocks away (L716). Nothing was lost.

**12. Hallucinated command.** jill replied "Thanks, I’ll check with the others for the gold. !endConversation("alex")" and got "Agent hallucinated command: !endConversation" (L1171-L1172).

## Harness issues seen in this run
- **Giver picked up its own drop.** The give mechanic let bob pick up the items he had just dropped for jill (L328). The result line reports this clearly.
- **Replies dropped on new messages.** 26 replies were discarded ("received new message while generating") and 12 more were superseded ("undelivered message … superseded"). The lost replies included craft (L1651, L1567), collect (L565) and search (L1576) commands.
- **Empty replies.** 5 replies were empty ("no response") with no discard line before them (L955, L1044, L1293, L1357, L1491). The cause is unclear.
- **Uninformative craft error.** `craftRecipe` looks for a table only within 16 blocks and fails with "requires a crafting table" without saying where the table is. This caused 4 failures.
- **Prompt design.** The goal prompt's "talk to all the agents using startConversation", combined with automatic busy turn-aways, produced 70 rejected contacts.

## What decided the outcome
The run succeeded because the task was small: every ingredient existed, and it took only 6 hand-overs and one harvest. Every agent holding an item gave it promptly when a teammate asked directly (L708, L887, L1156, L1366, L1588). sam's quick bread (+01:25) also took bread off the critical path early.

Three things cost the most time:
1. **The opening mesh storm.** The first successful transfer came at +01:21, about 70 s after the first message.
2. **The two-collector split.** From +02:23 andy held 6 gold and jill held 3 gold plus the apple. andy's overstated count ("8 gold", L1265) spread through sam and bob, while jill kept looking for 5 more gold for herself. The gap closed only after andy's `!inventory` (L1535, +03:17) and a direct request (L1562). This cost about 63 s.
3. **The final craft.** A discarded craft reply and an out-of-range craft added about 17 s between andy reaching 8 gold (+03:26) and the golden apple (+03:43).

## Numbers
All counts come from grep on the raw agents.log unless the "how counted" column says otherwise.

| metric | value | how counted |
|---|---|---|
| messages sent | 251 total: 160 written by agents + 91 automatic (70 busy replies + 21 auto `!endConversation`) | `sending message to`; automatic ones also match `(auto):` |
| `!startConversation` commands | 105 of 138 commands | `commandName: '!startConversation'` |
| busy turn-aways | 70 | `turned away a message` |
| discarded replies | 26, plus 12 superseded/undelivered; 31 empty replies in total | `discarding old response`, `undelivered message to` |
| gives | 10 issued, 7 received, 1 failed (L328), 1 interrupted (L700), 1 cut off by the task ending (alex's bread, L1731) | `commandName: '!givePlayer'`, `received <item>.`, `Failed to give` |
| crafts | 8 issued, 4 succeeded (3 bread + 1 golden apple), 4 failed because no table was in range, 0 failed for missing resources | `commandName: '!craftRecipe'`, `Successfully crafted`, `requires a crafting table`, `You do not have the resources` |
| searches | 8 `!searchForBlock` (4 for wheat, 4 for crafting_table); 3 `!collectBlocks` ran | `commandName` counts |
| `!stay` / waiting commands | 0 (`!inventory` used 4 times) | `commandName: '!(stay|wait|stop)'` |
| multi-command replies | 0 | reply lines containing 2+ `!cmd(` |
| model calls | 232 (andy 38, jill 36, bob 44, alex 42, kate 35, sam 37) | digest header |
| tokens | in 662,269 / out 30,383 / cached 7,128 | digest header |
| cost | $0.0808 (~$0.013 per agent) | digest header |

## Model-specific observations
These come from a single run, so they are observations, not established traits of gpt-luna.
- **Talk-heavy, terse replies.** Every reply was short and ran one command; no reply contained two commands. 76 % of commands were `!startConversation`. Many replies repeated the message text before the command (for example L201, L215, L258).
- **Weak inventory arithmetic.** andy's gold counts were repeatedly wrong (L239, L824, L940, L1265). The agents rarely checked their inventories (4 times in 232 calls), and the one check that happened fixed andy's error immediately (L1535→L1562).
- **Cooperative on direct requests.** No agent hoarded items or argued when asked directly for something it held. jill even gave up her own crafter plan when asked (L1322→L1366).
- **Fragile shared state.** Agents passed on claims without checking them ("Andy has 8 gold ingots", L1479, L1507). They also forgot their own completed actions (sam L1111, andy L1460), and memory summaries lagged behind events (andy L1516).
- **Cheap and fairly fast.** Output was about 131 tokens per call and latency about 2.5 s, so 232 calls cost $0.08. Nearly all input was uncached (1.1 % cached).
