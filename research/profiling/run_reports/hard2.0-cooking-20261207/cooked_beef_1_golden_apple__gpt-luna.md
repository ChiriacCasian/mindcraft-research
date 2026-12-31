# cooked_beef_1_golden_apple · gpt-luna · 3 agents · successful

Run folder `hard2.0-cooking-20261207/20261207-183150_multiagent_cooking_2_1_cooked_beef_1_golden_apple_gpt-luna+gpt-luna+gpt-luna` · harness 09def9f50aa1 · 82 s (task scored at +01:18, L369) · cost $0.0136 · tokens in 113,846 / out 4,414 / cached 0 · 37 model calls (andy 10, jill 16, bob 11) · avg latency andy 2.59 s, jill 2.22 s, bob 1.98 s (about 2.25 s weighted)

## 1. Summary
jill started with the only apple. At +00:30 she claimed both recipes: "I’ll handle the cow and cooking, then give you both foods." (L181). bob's 3 gold went to andy (L140-156), and andy then passed 5 gold to jill (L218-224). jill killed a cow (L194), crafted the golden apple at +00:45 (L273) and smelted the beef at +01:18 (L368), which ended the run with score 1. Both items stayed with jill: the hand-over to andy that the prompt asks for never happened, and the success check did not wait for it. The biggest loss was about 15 s after the craft. Instead of going to the furnace, jill sent a status message to bob (L280). That started a chain of confirmation messages (bob L299, andy L313), and the chain made the harness discard her furnace reply (L322). Early on, both opening messages between andy and jill were lost: one was discarded (L112) and one was generated but never sent (L116). So andy collected gold without knowing who held the apple.

## 2. Task and starting position
- Target: 1 golden_apple + 1 cooked_beef (L3). golden_apple = 1 apple + 8 gold_ingot at a crafting table. cooked_beef = 1 beef (kill a cow) smelted in a furnace with coal (L4, L7).
- Start: andy 3 gold_ingot + 3 coal (L57); jill 3 gold_ingot + 1 apple + 3 coal (L61); bob 3 gold_ingot + 3 coal (L66). bob also had beetroot and seeds from world setup (L96).
- World: crafting table at -22,-59,-25 and furnace at -22,-59,-23, "each with 64 coal in its fuel slot" (L98). Cows were summoned (L101). The furnace still showed `coal:64` when jill opened it (L349), so no agent needed to supply coal.
- To be made or moved: 5 more gold to whoever held the apple, one beef from a cow, one craft and one smelt. Nothing was truly missing. The goal prompt also says "In the end, all the food items should be given to one single bot whose name starts with andy or Andy." (bot_jill/memory.json `self_prompt`; not in agents.log).

## 3. Timeline
| +mm:ss | agent | event (L) |
|---|---|---|
| 00:07-00:11 | harness | inventories set (L57-66), house with table, furnace and smoker built (L98), cows summoned (L101) |
| 00:11 | bob | opens with andy: "Do you have an apple or the remaining gold?" (L106) |
| 00:12 | andy | his own opening ask to jill is discarded because bob's message arrived (L112) |
| 00:12 | jill | asks andy for 5 gold and the table location. The reply is generated but never sent: no parsed command and no `sending message` line (L116-117) |
| 00:15 | andy | asks bob to "pass me your 3 gold and coal" (L126) |
| 00:16 | jill | tries bob; bob is busy with andy and turns her away (L134, L138) |
| 00:17-00:22 | bob | !givePlayer andy 3 gold succeeds (L140, L150-156). andy now has 6 (L171) |
| 00:23 | jill | !attack("cow") (L157) |
| 00:23 | andy | switches to jill: "Do you have an apple or 2 gold ingots…" (L160, L166) |
| 00:30 | jill | "I have the apple… Can you provide 5 gold ingots? I’ll handle the cow and cooking, then give you both foods." (L181) |
| 00:31 | jill | cow killed, gets 2 beef + 2 leather (L194-196) |
| 00:32-00:35 | andy | "I’ve got 9 gold now, so I can give you 5." Gives 5 (L197, L218-224) |
| 00:32 | harness | the opening line "Let's work together…" is sent from andy to jill now (L202-203); jill's reply is discarded (L212) |
| 00:33 | bob | asks jill a stale question and is turned away (L206, L210) |
| 00:36-00:40 | jill | !searchForBlock crafting_table, arrives (L225, L241-244). Holds 8 gold (L230) |
| 00:39-00:51 | bob | two !attack("cow") calls; the second interrupts the first (L237, L261-267). Gets 1 surplus beef (L292) |
| 00:44-00:45 | jill | !craftRecipe golden_apple: "Successfully crafted" (L255, L273, L276) |
| 00:49 | jill | Instead of smelting, tells bob "am cooking it now". This ends her conversation with andy (L280, L298) |
| 00:54-01:01 | bob, andy | confirmation relay: bob to andy (L299), andy to jill (L313). jill's furnace reply is discarded (L322) |
| 01:04 | jill | !searchForBlock furnace, arrives (L325, L331-334) |
| 01:06 / 01:14 | bob | asks jill, then andy, to arrange the hand-over; turned away both times (L337/L341, L355/L359) |
| 01:07-01:18 | jill | !smeltItem("beef", 1) takes 10.8 s, "Successfully smelted beef" (L343, L366, L368) |
| 01:18 | jill | "Task ended with score : 1", task successful (L369-370) |

## 4. Behaviour
- **Who led.** jill became the owner. She did the right arithmetic from the start: she asked for "5 gold ingots" at L116 and again at L181. She also volunteered for both recipes (L181), and nobody challenged her. andy acted as a gold broker and as the intended recipient: he collected bob's gold (L126) and forwarded 5 to jill (L197). bob gave gold once (L140) and spent the rest of the run relaying status.
- **How the plan formed.** No agent knew who held the apple until +00:30. andy's own question to jill was discarded (L112). jill's question to andy was never sent (L116), but it stayed in her history as an assistant turn (bot_jill/histories, turn 2). She therefore believed she had asked andy: "I’ll check with Bob too—maybe he has gold…" (L134). andy's understanding was "together we’re still short 2 ingots and an apple" (L126), which was correct for andy plus bob. So he pooled gold with himself, and the gold moved in two hops: bob to andy to jill. Two gives were needed either way, so the extra hop cost no gives. It did make the gives run one after the other instead of in parallel.
- **Communication pattern.** 24 distinct messages: andy↔jill 12, andy↔bob 7, bob↔jill 5. Partners switched often, because a reply that contains `!startConversation` with someone else ends the current conversation (L176, L298, L312, L336). The goal prompt asks for this: "Make sure to talk to all the agents using startConversation command… You can even end current conversation…" (memory.json `self_prompt`). There were 4 busy turn-aways (L138, L210, L341, L359), and bob was the sender in 3 of them.
- **Items.** 2 gives, both successful (L156, L224). Nothing was passed back and forth. The foods never went to andy, even though andy asked for them three times (L233, L313/L319, L361) and jill promised twice (L181, L325).
- **Crafting.** jill searched for the table before crafting (L225). !craftRecipe also navigates to the table by itself ("Found crafting_table … Navigating..." L270), so the search added one model turn and was not needed. The craft and the smelt each succeeded on the first try.
- **Duplicate work.** bob hunted a cow at +00:39 (L237) without knowing that jill already had 2 beef (L196). His question to jill at +00:33 had been turned away (L210).
- **Memory.** All three agents copied the "give both to Andy" instruction into their memory summaries (L277, L294, L295).

## 5. Failure modes
| # | failure mode | severity | cause | agents | time / resources lost | evidence |
|---|---|---|---|---|---|---|
| 1 | Chat instead of the next step (announced action not run) | costly | agent (prompt-encouraged) | jill, then bob and andy | about 15 s on the critical path (+00:49 to +01:04) | L280, L298, L299, L313, L322, L325 |
| 2 | Lost opening contact (phantom sent message) | minor | harness | jill, andy | apple holder unknown to andy until +00:30; about 4 s of jill waiting for gold | L112, L116-117, L134, L184-186 |
| 3 | Asking instead of tracking (repeated hand-over requests) | minor | agent | andy, bob | 5 extra messages, 2 turn-aways; triggered the L322 discard (about 3 s) | L233, L313, L337, L355, L361 |
| 4 | Turned-away messages re-sent / stale questions | minor | both | bob | 3 tries at the same question, 4 turn-aways in total, no effect on the outcome | L167-168, L189, L206, L210, L341, L359 |
| 5 | Duplicated gathering with a self-interrupted attack | minor | both | bob | about 10 s of bob’s time, 2 model calls, 1 surplus beef (off the critical path) | L196, L237, L261-267, L288-292 |
| 6 | Untested belief (inventory miscount) | near-miss | agent | andy | none: the 5 he gave were within his 6 | L171, L197, L218 |

**1. Chat instead of the next step.** Right after crafting, jill's reply announced the smelt but ran a conversation command: "Golden apple’s made. Bob, I’ve got beef and coal and am cooking it now; Andy will get both foods." (L280), with `!startConversation("bob", …)`. This ended her conversation with andy (L298). It also set off a relay. bob answered "Great, thanks! I’ll check with Andy that he gets both foods." (L299). andy then told bob "Not yet—Jill said she’d give them to me once the beef is cooked." (L313) and messaged jill. That message caused the harness to discard jill's reply that already held the furnace step: "discarding old response: I’ll cook the beef, then hand both items to Andy. !searchForBlock("furnace", 32)" (L322). She produced it again 3 s later (L325). The furnace step started at +01:04 instead of about +00:49. One command per reply plus the prompt's push to "talk to all the agents" made jill choose the chat command.

**2. Lost opening contact.** andy's first message to jill, "Hey Jill, I have 3 gold ingots and coal. Do you have an apple or any gold ingots to spare?", was discarded when bob's message arrived (L112). jill's first reply, "I’ve got an apple, 3 gold ingots, and coal. Do you have 5 gold ingots, and can you point me to a crafting table and furnace?" (L116), has no parsed-command line and no send line. Her self-prompt loop had been stopped by the elbow_room mode (raw L90) and was then restarted (L122). The reply is still in her saved history, so she went on as if andy had been asked ("I’ll check with Bob too" L134). andy first heard that jill had the apple at +00:30 (L184-186). If the L116 message had been delivered, it would probably have been turned away, because andy was already talking to bob (L110). The real cost was small: jill was killing the cow until +00:31 and then waited about 4 s for the give.

**3. Asking instead of tracking.** At L181 jill had already promised "then give you both foods". Even so, andy asked her three times: "Thanks, please pass both foods to me when they’re ready." (L233), "Please hand me the golden apple and cooked beef when ready." (L313), and "Great, please give me the golden apple and cooked beef once they’re ready." (L361). bob asked jill and then andy to arrange the same hand-over ("Please give the golden apple and cooked beef to Andy once the beef is ready." L337; "Jill is cooking the beef and has the golden apple. Please collect both from her when she’s free." L355). Both of bob's messages were turned away (L341, L359). Only the L313 request had a measurable cost, through the discard in mode 1.

**4. Turned-away messages re-sent / stale questions.** bob kept trying to ask jill for the apple and gold. The first try was superseded (L167-168), the second discarded (L189), and the third, "Do you have an apple or 2 gold ingots? We also need beef and coal for cooked beef." (L206), was turned away (L210). By then jill already had the apple and beef and was receiving the gold. Later bob was turned away again at L341 and L359. This cost only bob's own time.

**5. Duplicated gathering.** Because the turn-away kept the news from bob, he went for beef: "I’ll get the beef from the nearby cow. !attack("cow")" (L237). Five seconds later his restarted self-prompt loop issued "I’ll take down a cow for beef." (L261), which interrupted the first attack: `action "action:attack" trying to interrupt current action "action:attack"` (L264). Both attacks returned `undefined` (L267, L289). He still picked up 1 beef (L292), which nobody used.

**6. Untested belief.** andy said "I’ve got 9 gold now, so I can give you 5." (L197), but his inventory showed `"gold_ingot":6` (L171). The give of 5 succeeded and left him with 1 (L218). A give larger than 6 based on this belief would have failed.

## 6. Harness issues seen in this run
- **Reply dropped but kept in history.** jill's L116 reply, including its `!startConversation`, was never parsed or sent after the elbow_room mode stopped her self-prompt loop (raw L90, L117). Her history keeps it as if it had been sent (mode 2).
- **5 discarded replies:** L112 andy, L189 bob, L212 jill, L308 andy, L322 jill. Only L322 cost time on the critical path, about 3 s.
- **2 superseded replies not delivered:** L168 bob, L275 andy. andy's reply was stale anyway ("while Jill looks for the crafting table" L274, written after the craft).
- **Late opening line.** The task's starting line "Let's work together to make golden_apple, cooked_beef." went from andy to jill at +00:32 (L202-203), in the middle of their conversation and andy's give. It caused the L212 discard, which did no harm here.
- **Self-prompt restart during an action.** bob's self-prompt loop restarted while his attack was running (L250 at +00:43). The new command interrupted the old one, and both attacks reported `undefined` (L264-267, L288-289).
- **Success check does not match the prompt.** The prompt asks that all food be given to andy, but the run scored 1 while both items were in jill's inventory (L276, L368-369).
- **Metric note.** The digest header's "busy auto-replies" (andy 3, jill 3, bob 2) counts all 8 `(auto)` sends. Only 4 of them are busy turn-aways; the other 4 are `!endConversation` notices sent on a partner switch (L165, L285, L304, L318).

## 7. What decided the outcome
- **Why it worked.**
  - The apple holder claimed both recipes early (L181), so one agent owned the whole goal.
  - Only 5 gold had to move, and both gives worked the first time (L156, L224).
  - The table and the pre-fuelled furnace were close, so each search resolved at once (L242, L332).
  - No craft failed.
- **Where jill's 70 active seconds went:**
  - about 15 s of opening talk that reached nobody (+00:08 to +00:23)
  - 8.6 s killing the cow (L192)
  - about 4 s waiting for the give
  - 4.2 s searching for the table (L240)
  - about 15 s of status chatter after the craft (mode 1)
  - 10.8 s smelting (L366)
- **What cost the most:** the post-craft chatter. Without it and the lost opening contact, the run could plausibly have ended about 20 s sooner.

## 8. Numbers
| metric | value | how counted (grep -F on agents.log unless noted) |
|---|---|---|
| messages sent | 26 non-auto lines = 24 distinct messages (1 harness-injected), plus 8 auto | `sending message` = 34 lines; `(auto)` = 8; 2 startConversation messages are logged twice (L129/131, L184/186) |
| busy turn-aways | 4 | `turned away a message` |
| discarded replies | 5, plus 2 superseded | `discarding old response`; `undelivered message` |
| gives (failed) | 2 (0) | `Agent executed: !givePlayer`; `Failed to give` = 0 |
| crafts (failed) | 1 (0); smelts 1 | `Successfully crafted`; `You do not have the resources` = 0; `Successfully smelted` |
| searches | 2 (jill) | `parsed command` with `!searchForBlock` |
| attacks | 3 (jill 1, bob 2) | `Agent executed: !attack` |
| !stay / waiting | 0 | `!stay` = 0 |
| commands run | 20 (andy 4, jill 8, bob 8) | `Agent executed:` |
| model calls | 37: 30 conversation, 3 should_respond (jill), 4 memory | bot_*/token_usage.jsonl |
| model time | andy 25.9 s, jill 35.5 s, bob 21.8 s; max single call 4.1 s | sum of latency_ms |
| tokens | in 113,846 / out 4,414 / cached 0 / reasoning 2,614 | digest header; reasoning summed from token_usage.jsonl |
| cost | $0.0136 | digest header |

## 9. Model-specific observations (gpt-luna, this run only)
- Replies were short and each had exactly one command. There were no multi-command replies (`commands not run` = 0). Calls were fast, about 2.2 s on average, with about 119 output tokens per call.
- The agents got the gold arithmetic right (jill "5 gold ingots" L116/L181; andy "short 2 ingots" L126). The exception was andy's "9 gold" miscount (L197).
- They often put a `!startConversation` to a third agent into a reply to their current partner (L160, L280, L299, L313). This followed the prompt's "talk to all the agents" line and caused frequent partner switches.
- The reply text sometimes described a different action from the command it ran ("am cooking it now" with `!startConversation`, L280).
- They kept asking for or confirming the final hand-over after it had already been promised (L233, L299, L313, L337, L355, L361). They did not track what teammates had already said.
- No agent checked its inventory with a command or used !stay. They worked from the inventory lines in their prompt.
