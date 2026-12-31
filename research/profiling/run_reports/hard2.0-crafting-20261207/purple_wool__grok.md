# purple_wool · grok · 3 agents · successful

Run folder `hard2.0-crafting-20261207/20261207-193257_multiagent_crafting_requires_ctable_purple_wool_1_with_plan__depth_1_num_agents_3_grok-fast+grok-fast+grok-fast` · harness 09def9f50aa1 · model grok-4-1-fast-non-reasoning (all three agents) · 62 s run, purple_wool crafted at +00:56, score 1 at +00:59 · cost $0.0112 · tokens in 98,979 / out 1,576 / cached 51,889 (52 % of input cached) · 35 model calls (andy 8, jill 11, bob 16; 29 conversation + 6 memory) · avg latency andy 1.37 s, jill 1.51 s, bob 1.43 s (total model time 50.4 s: andy 11.0, jill 16.6, bob 22.9).

## Summary

bob held the base item (black_wool) and became the collector and crafter. He got red_dye from jill at +00:32 and blue_dye from andy at +00:43, crafted purple_dye at +00:49 and purple_wool at +00:56. No crafting table was placed: both recipes fit the 2x2 grid, so andy's crafting_table was never used. The run was short, but about 45 s passed between the first plan and the craft, for a job that needed two gives and two crafts. Most of that time went to delivery friction. The harness held every message with command text in it for exactly 5 s. Bob's first request to jill was wasted three ways: the `!givePlayer` he wrote for jill ran as his own command, his `!endConversation` is a blocked command, and jill's "sending now" reply was then discarded. jill sent five relays to andy and none of them was delivered. andy believed white wool was needed. That was a near-miss, because his "search for sheep" message to bob was turned away.

## Task and starting position

- Target: 1 purple_wool. The header says a crafting table is required and no items are missing (digest header L3).
- Tree, from the crafting plans (L108-L110, L118-L121): `blue_dye + red_dye -> 2 purple_dye`, then `purple_dye + black_wool -> purple_wool`. The plans also show the precursors `lapis_lazuli -> blue_dye` and `beetroot -> red_dye`, but nobody needed them, because the dyes already existed.
- Starting inventories (L57-L64): andy has blue_dye 1 and crafting_table 1, and his `!getCraftingPlan` is blocked (header L6). jill has red_dye 1. bob has black_wool 1.
- Nothing had to be gathered. Two hand-overs (red_dye, blue_dye) to whoever held black_wool, then two crafts. The plans are built from each agent's own inventory, so they listed items teammates held as missing. jill's plan said she was missing "1 lapis_lazuli" and "1 black_wool" (L103-L104). bob's said "1 lapis_lazuli" and "1 beetroot" (L113-L114).

## Timeline

| +mm:ss | agent | event |
|---|---|---|
| 00:07 | all | Starting inventories arrive (L57-L64, L94-L96) |
| 00:11 | jill, bob | `!getCraftingPlan`: both are told they are missing lapis_lazuli, plus black_wool (jill) or beetroot (bob) (L101-L121) |
| 00:11 | andy | First reply `!startConversation("jill", ... "We need white wool + purple dye.")` is generated but never runs or sends (L122, then L123 "self prompt loop stopped", no parsed command) |
| 00:12 | bob, jill | Both open with andy within 63 ms (L124, L128). andy takes bob and turns jill away (L132) |
| 00:14 | andy | Tells bob "I got blue dye (1) and crafting table (1)... then dye white wool" (L139) |
| 00:15 | bob | Leaves andy and opens with jill (L148). Turned away: jill is still in her slot with andy (L155) |
| 00:17-00:18 | jill | Learns of andy's turn-away 5 s after it was sent (L133 to L158) and opens with bob: "Andy busy." (L159) |
| 00:21 | bob | Asks jill for red_dye. The `!givePlayer("bob", "red_dye", 1)` he wrote for her runs as his own: "You cannot give items to yourself." (L167, L174) |
| 00:23 | bob | `!endConversation("jill")`: "Agent hallucinated command" (L175-L176) |
| 00:26 | bob | Asks again: "Jill give me 1 red_dye please! Andy pass blue_dye to me too." (L182) |
| 00:27 | jill | Her reply "Got it bob, sending red_dye now!" is discarded because bob's newer message arrived (L190) |
| 00:28 | andy | The harness opener "Let's work together to craft an purple_wool." goes from andy to jill and is turned away (L197-L199). andy's own reply is dropped again (L201-L202) |
| 00:30-00:32 | jill to bob | red_dye given (L203, L208-L214). bob holds it at 00:34 (L224) |
| 00:37 | bob | `!craftable` returns only red_wool (L227-L232). andy's "need white wool... Search for sheep" message is turned away by bob (L233, L237) |
| 00:40 | bob | Asks andy directly: "Andy give me 1 blue_dye quick for purple wool!" (L241) |
| 00:41-00:43 | andy to bob | blue_dye given (L251, L257-L263) |
| 00:46 | bob | `!craftable` returns blue_wool, red_wool, purple_dye (L279-L286) |
| 00:49 | bob | `!craftRecipe("purple_dye", 1)` gives 2 purple_dye (L299, L307; inventory L316 shows -1 red, -1 blue, +2 purple) |
| 00:49-00:52 | jill | Still asking andy to pass blue_dye, six seconds after he did. The message goes to public chat (L289-L290), she tries to give andy a blue_dye she does not have (L298), and her last attempt is turned away (L317, L321) |
| 00:52 | bob | `!craftable` returns purple_wool (L323-L328) |
| 00:56 | bob | `!craftRecipe("purple_wool", 1)`: "Successfully crafted purple_wool, you now have 1 purple_wool." (L332, L340) |
| 00:58-00:59 | bob, andy | Both inventories emptied at the same moment (L344-L345), then "Task ended with score : 1" (L351) |

## Behaviour

- **Leadership and plan.** No one assigned roles. bob took the crafter role because he held black_wool and his plan ended in "purple_dye + 1 black_wool -> 1 purple_wool" (L121). By +00:21 he was framing every message around himself: "I have black_wool. Andy has blue_dye. Can you share red_dye?" (L167). jill accepted bob as crafter immediately and started steering andy towards him (L203). andy had no plan (the command is blocked) and reasoned from vanilla Minecraft knowledge that white wool is dyed (L122, L139, L201, L233). He still handed over blue_dye on the first direct request (L251).
- **Communication pattern.** The three agents opened at the same moment, and two of them chose andy (L124, L128), so jill bounced. bob then hopped to jill (L148) while jill was still in her dead conversation with andy, and he bounced too (L155). After that the run was two pair conversations: bob↔jill from +00:18 to +00:40, then bob↔andy from +00:40 to the end. andy and jill never exchanged a single delivered message. All four contacts between them were turned away, dropped, or went to public chat (L122, L132, L199/L201, L289-L290, L321). There were 5 busy turn-aways in total.
- **Item flow.** Each item moved exactly once, directly to bob (red_dye at L214, blue_dye at L263). There was no back-and-forth, no gathering, and no searching. bob knew from +00:14 that andy held blue_dye: he wrote "andy has blue_dye(1)" at L148. He still asked for it one partner at a time. First he put the request inside a message to jill ("Andy pass blue_dye to me too.", L182), which andy never saw. The direct ask came only at +00:40 (L241), after the red_dye had landed and he had run `!craftable` (L227).
- **Crafting.** bob checked with `!craftable` before each craft (L227, L279, L323) and crafted with N=1 both times. Neither recipe needed the crafting table: no table was placed, and the craft actions ended in 0.0 s (raw lines 305 and 338).
- **Waiting.** Nobody used `!stay` or idled on purpose. The waiting was all in message delivery (see Harness issues) and in the walk for each give (2.4 s for jill, 2.7 s for andy).
- **Beliefs vs truth.** andy's memory, written one second after his give, still says "Inv: blue dye(1), crafting table(1)." (L266) and "Jill: contacted, no reply yet." (L272). His first message to jill was never sent, and his second was the harness opener. jill's memory at +00:46 says "Have: 1 red_dye." (L278), 14 s after she gave it away. bob's memory keeps "Need: lapis(1), beetroot(1) dyes." even while he crafts (L330, L350). None of these stale beliefs changed anyone's actions, because the run finished first.

## Failure modes

| # | failure mode | severity | cause | agents | time or resources lost | evidence lines |
|---|---|---|---|---|---|---|
| 1 | Command-text delivery delay | costly | harness | all | about 10 s on the critical path, plus 5 s in the opening | L133→L157, L171→L180, L206→L225, L254→L276 |
| 2 | Addressed command run as own (coined) | minor | agent | bob, jill | bob's request turn (about 2 s); jill's turn and a walk to andy | L167, L174, L289, L298 |
| 3 | Multi-command reply | minor | both | bob, jill | the trailing `!startConversation` never ran in 5 replies | L167, L175, L203, L218, L289 |
| 4 | Advertised-but-blocked command (coined) | minor | harness | bob, jill | 2 replies wasted, including the messages they carried | L175-L176, L218-L219 |
| 5 | Discarded / superseded reply | minor | harness | jill, andy | about 3 s on the red_dye hand-over | L190, L240, L288 |
| 6 | Turned-away messages re-sent | minor | both | all | 5 turn-aways; bob's first contact with jill and andy's warning were lost | L132, L155, L199, L237, L321 |
| 7 | Stale second-hand information (relay to andy) | minor | agent | jill | 5 replies, none delivered, 2 sent after andy had already given | L203, L218, L239, L289, L317 vs L257-L263 |
| 8 | False or phantom requirement (white wool) | near-miss | agent | andy (bob echoed) | none; it would have sent bob searching for sheep | L122, L139, L148, L201, L233, L237 |
| 9 | Plan from own inventory | minor | harness | jill, bob | opening asks for lapis/beetroot; cleared up by +00:15 | L103-L104, L113-L114, L124, L128 |
| 10 | Request through the wrong partner (coined) | minor | agent | bob | blue_dye asked for at +00:40 although its holder was known at +00:14 | L148, L182, L241 |
| 11 | Silently dropped self-prompt reply → lost history | minor | harness | andy | andy's outreach to jill never sent; andy believes it was | L122-L123, L201-L202, L272 |
| 12 | Stale memory summary (coined) | minor | agent | all | none (the run ended first) | L266, L278, L330 |

**1. Command-text delivery delay.** If an incoming message contains command text, the receiver handles it exactly 5.0 s later. Messages without command text are handled in about 0.2 s (for example raw L127→L134 and L187→L188). In the log, bob's L171 "...!givePlayer("bob", "red_dye", 1)" was sent at 18:33:34.250, and jill started responding at 39.252 (L180). jill's give message (L206, 43.452) reached bob at 48.453 (L225), and andy's "!givePlayer("bob", "blue_dye", 1)" (L254, 54.122) reached bob at 59.122 (L276). The two give messages partly overlapped the walk, so bob idled about 2.6 s and 2.3 s after "bob received ..." (L214, L263). The busy auto-reply "I'm talking to someone else, try again later. !endConversation("jill")" (L133) carries command text too. jill processed it only 5 s later (L157-L158), and during those 5 s bob's approach bounced off her (L155). In conversation mode every action reply is forwarded with its command text, so this delay sits on every hand-over.

**2. Addressed command run as own.** Twice an agent wrote a command meant for a teammate, and the harness ran it under the writer's name. bob: "Can you share red_dye? Purple dye is blue+red, then dye wool. !givePlayer("bob", "red_dye", 1) from you?" (L167). The result was "You cannot give items to yourself." (L174). jill: "Andy give bob 1 blue_dye so he can craft purple_dye + dye black_wool! !givePlayer("andy", "blue_dye", 1)" (L289), with the result "You do not have any blue_dye to discard." (L298). Neither misfire lost an item. bob's misfire did cost the turn in which his `!startConversation` should have run.

**3. Multi-command reply.** Five replies held two or three commands (L167, L175, L203, L218, L289). Only the first ran, and this harness version does not tell the agent. jill's "Got it bob, here's my red_dye. Andy, give bob your blue_dye! !givePlayer(...) !startConversation("andy", ...)" (L203) carried out the give, but her message to andy was silently dropped. She then repeated it at L218 and L239.

**4. Advertised-but-blocked command.** The goal prompt tells agents they "can even end current conversation with any agent using endConversation command" (bob's history file `bot_bob/histories/12-7-2026_7-33-53PM.json`). In this conversation task, though, `!endConversation` is blocked. Both bob (L175) and jill (L218) led a reply with it and got "Agent hallucinated command: !endConversation" (L176, L219). That threw away the whole reply, including bob's "Oops can't give to self. Give me your red_dye(1)..." and jill's "Pass him your blue_dye so he crafts purple_dye then purple_wool. Thanks!"

**5. Discarded / superseded reply.** jill had already decided to give: "received new message while generating, discarding old response: Got it bob, sending red_dye now! !givePlayer("bob", "red_dye", 1)" (L190, +00:27). The newer message was bob's re-ask (L182), which his own failed turns (modes 2 and 4) had produced. jill answered again 3 s later (L203). Two more replies were superseded the same way. One was jill's reply at L239, superseded at L240. The other was andy's `!inventory`: "superseded by a newer message from bob (reply not sent, !inventory not run)" (L288). Neither of those two was on the critical path.

**6. Turned-away messages re-sent.** There were five turn-aways: andy turned away jill (L132), jill turned away bob (L155), jill turned away the harness opener sent as andy (L199), bob turned away andy (L237), and andy turned away jill (L321). The one that mattered was andy's message to bob, "black wool won't work directly, need white wool to dye purple. Search for sheep or wool?" (L233). Its loss was lucky (see mode 8). Each agent re-sent after a bounce, but in the jill→andy case the re-sends never landed.

**7. Stale second-hand information.** From +00:30 on, jill spent her replies getting andy to pass blue_dye to bob (L203, L218, L239, L289, L317). None of them reached andy. Two were sent after andy had already done it at +00:43 (L257-L263): one at +00:49 (L289, to public chat, L290) and "Missed: gave bob red_dye, he has black_wool. Give bob your blue_dye to craft purple_dye then purple_wool!" at +00:52 (L317), turned away at L321. jill had no way to see the give. This cost 5 model calls but no critical-path time.

**8. False or phantom requirement (near-miss).** andy believed purple wool must be dyed from white wool: "We need white wool + purple dye." (L122), "Blue dye + red dye = purple dye, then dye white wool." (L139), and "Need white wool and something for red dye like beetroot/poppies" (L201). At L233 he tried to redirect bob to look for sheep. bob briefly echoed it: "Need red dye/beetroot and white wool?" (L148). In fact the recipe takes black_wool (L121), and bob's craft succeeded with it (L340). andy's plan command was blocked, so he had nothing to check against. The two messages that would have spread the belief were dropped (L122) or turned away (L237).

**9. Plan from own inventory.** jill's plan listed "1 black_wool" as missing (L104), and bob's listed "1 beetroot" (L114), although bob held black_wool and jill held red_dye. The opening messages repeated these: "Need lapis and beetroot for purple wool dyes." (L124) and "I have red_dye but need lapis_lazuli and black_wool." (L128). Both agents corrected it as soon as inventories were exchanged (L148, L159). bob's memory kept the stale need to the end (L330).

**10. Request through the wrong partner.** bob knew who held blue_dye at +00:14 (L139, L148). Yet his first request for it went into a message to jill: "Jill give me 1 red_dye please! Andy pass blue_dye to me too." (L182). Then he spent a turn on `!craftable` (L227), and only at +00:40 asked andy directly (L241). andy answered with the give in 1 s (L251). Asking andy as soon as the red_dye request was out would have saved several seconds.

**11. Silently dropped self-prompt reply → lost history.** Twice andy produced a self-prompted reply, and the very next line is "self prompt loop stopped", with no parse, run or send. The first was L122-L123, where the loop had been stopped at raw line 90 when the elbow_room mode started. The second was L201-L202, right after the harness opener ran as andy (L197). The reply stays in andy's history, so he believes he wrote to jill: "Jill: contacted, no reply yet." (L272). It cost nothing here, but andy never once reached jill.

**12. Stale memory summary.** The memory updates were written right after state changes but do not reflect them: andy's "Inv: blue dye(1), crafting table(1)." (L266, 1 s after the give), jill's "Have: 1 red_dye." (L278), and bob's "Need: lapis(1), beetroot(1) dyes." (L330). They had no effect in a 60 s run, but in a longer run they would feed wrong inventories back into the prompts.

## Harness issues seen in this run

- **5 s delivery delay for messages that contain command text** (mode 1). It also hits the automatic busy replies, because they end with `!endConversation(...)`. The gaps are exactly 5.0 s; the cause comes from reading the conversation scheduler in today's `src/`, which is not necessarily identical to 09def9f50aa1.
- **`!endConversation` advertised in the goal prompt but blocked** (mode 4, L176, L219).
- **Self-prompt replies dropped without a trace** when the loop is stopped mid-generation (L122-L123, L201-L202). The dropped reply is still in history (mode 11).
- **The scripted opener fires 28 s in.** andy's "Let's work together to craft an purple_wool." (L197-L198) was sent long after the agents had started talking. It was turned away (L199), and andy then received a "Conversation with jill ended" for a message he never wrote (L216).
- **Replies dropped on arrival of a newer message:** 1 discard (L190) and 2 superseded replies (L240, L288).
- **Plan computed from one agent's inventory** (mode 9).
- **Multi-command replies run only the first command, without telling the agent** (mode 3). This is expected in this version.
- **Two empty "full response" lines for jill at +00:51** (L312, L314). They have no matching model call in `token_usage.jsonl`, so they look like internal no-ops from overlapping handlers, not model output.
- **End-of-run inventory clear.** At +00:58 bob's inventory drops to `{}` (purple_dye -2, black_wool -1; L344) and andy's crafting_table disappears at the same moment (L345). This looks like an end-of-task clear, not over-consumption: both crafts were N=1 and consumed exactly 1+1 (L316).
- Not seen: failed gives caused by item collection, over-consumption by `!craftRecipe` with N≥2, misleading failed-craft messages, and long stalls.

## What decided the outcome

The run succeeded because the task was shallow (two gives, two 2x2 crafts) and the agent holding the base item claimed the crafter role at once. bob framed every message around himself as the receiver (L167, L182, L241). Both teammates gave on the first request that actually reached them (L203, L251). andy's false belief about white wool, the one thing that could have derailed the run, was never delivered (L122 dropped, L233 turned away).

The time went to delivery friction, not to coordination problems. Between the first plan (+00:11) and the craft (+00:56), the main costs were (they overlap, so they do not add up to 45 s):

- about 10 s of 5-s delivery delays on the three critical messages (L171, L206, L254);
- about 7 s for the opening collision, where two agents opened with andy and bob bounced off jill (+00:11 to +00:18);
- about 5-8 s lost on the first red_dye request: bob's own-give misfire (L174), the blocked `!endConversation` (L176) and jill's discarded reply (L190);
- about 6 s because bob asked andy for blue_dye only after the red_dye arrived (L241);
- about 7 s for bob's three `!craftable` checks.

Model latency on bob's path was 22.9 s over 16 calls.

## Numbers

| metric | value | how counted (raw `agents.log` unless noted) |
|---|---|---|
| messages sent (not automatic) | 23: andy 5, jill 4, bob 14 | `grep -c "[main] X sending message"` minus lines with `(auto)`; several are the same text sent twice (reply + `!startConversation`, e.g. L186/L187) |
| automatic messages | 7: 5 busy turn-aways + 2 automatic `!endConversation` from bob (L153, L246) | `grep -c "sending message to [a-z]* (auto)"` |
| busy turn-aways | 5 | `grep -c 'turned away a message'` |
| discarded / superseded / dropped replies | 1 / 2 / 2 | `grep -c 'discarding old response'`, `grep -c 'superseded by a newer message'`; dropped = andy's "full response" followed by "self prompt loop stopped" with no parse (L122, L201) |
| undelivered to public chat | 1 | `grep -c 'undelivered message to [a-z]*: you were not in a conversation'` (L290) |
| gives (failed) | 4 (2): self-give L174, no item L298; 0 "Failed to give" | `grep -c 'Agent executed: !givePlayer'`, `grep -c 'Failed to give'` |
| crafts (failed) | 2 (0) | `grep -c 'Successfully crafted'`, `grep -c 'You do not have the resources'` |
| `!craftable` / `!getCraftingPlan` | 4 (andy 1, bob 3) / 2 | `grep -o 'parsed command: { commandName: ...' \| sort \| uniq -c` |
| hallucinated commands | 2 (both `!endConversation`) | `grep -c 'hallucinated command'` |
| multi-command replies | 5 (L167, L175, L203, L218, L289) | regex over "full response" lines for 2 or more known commands |
| searches / `!stay` | 0 / 0 | `grep -c searchForBlock`, `searchForEntity`, `!stay` |
| model calls | 35 (29 conversation, 6 memory) | rows of `bot_*/token_usage.jsonl` |
| tokens | in 98,979 / out 1,576 / cached 51,889 | digest header |
| cost | $0.0112 | digest header |

## Model-specific observations (grok-4-1-fast-non-reasoning, this run only)

- Output was very terse: 1,576 output tokens over 35 calls (about 45 per call). Many conversation turns were a bare command sent to the partner ("!craftable" to jill, L227; "!inventory", L287). Because of the 5-s rule, each of those also delayed the partner's reply.
- The agents often packed two or three commands into one reply (5 of 29 conversation replies). Twice they wrote a command in the imperative for someone else (L167, L289), and the harness ran it as the writer's own.
- Both bob and jill tried `!endConversation` because the prompt mentions it (L175, L218). Neither tried it again after the error.
- andy stated a vanilla-Minecraft rule ("need white wool to dye purple", L233) with confidence and without checking, and proposed a search based on it. He still complied immediately when asked for his item (L251).
- Once bob held the items he acted decisively (craft within 3 s of `!craftable` confirming it), and he verified with `!craftable` instead of trusting his own plan.
- The memory summaries were short and partly stale at the moment they were written (L266, L278, L330).
- Latency was low and steady (about 0.9-1.5 s per call after the first call of each agent, which took about 3.7 s). The 50 s of total model time is small next to the scheduled delays.
