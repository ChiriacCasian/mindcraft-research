# Literature failure points: are they in the Dec 2 runs?

Scope: the 24 Dec 2 runs only (`research/results/_archive/hard3-20261202/` and `research/results/_archive/hard3x6-20261202/`), 4 models (gpt-luna, claude-haiku-5-5 = Haiku, grok-fast = Grok, deepseek-flash = DeepSeek), tasks cooking (C), church (CH) and flower (F), 3 and 6 agents. Definitions: `research/profiling/lit_failures_llm.jsonl` (first 17 sections) and `research/profiling/lit_failures_classic.jsonl` (last 6 sections). Existing modes: `research/profiling/dec02/failure_modes.md`. Known harness problems from `research/profiling/dec02/BRIEF.md` are excluded; new ones are listed at the end.

Run shorthand in the text: model + task + size, e.g. "luna CH3" = gpt-luna church 3 agents, "ds F6" = DeepSeek flower 6 agents. Evidence items give the full repo-relative path. Every quote was checked by script against its line.

Counting method: small Python scripts over `agents.log` (kept only in the session scratch area, not in the repo). Message counts use the delivered-message lines (`[main] A sending message to B`), excluding automatic harness replies and the outer copy of a reply that opens a conversation. Inventories are the last `Inventory:` line before the event. Regex-based counts are approximate; each section says what the pattern was.

## 1. plan_transfer_failure

**Verdict: not testable in these runs (designed form); a partial form is observed and overlaps `hoarding` / `information_withholding`, `lost_history` and `self_demolition`.**

The literature form needs a plan holder and a teammate without the plan. Here there is none: both cooking tasks set `blocked_access_to_recipe: []`, so every agent's goal contains both recipes, and in the builds every one of the 66 agents in the 16 build runs called at least one blueprint query (`!getBlueprint`, `!getBlueprintLevel`, `!checkBlueprint` or `!checkBlueprintLevel`). Two partial forms do occur. (a) The agent that holds the material and has worked out the layout keeps it in self-prompt turns, which are never delivered: in luna CH3 Andy held all 153 planks and laid the floor, but only said so to himself; Jill concluded that Bob was handling the planks, and Bob and Jill then collected planks "nearby", i.e. from Andy's floor. (b) An assignment that was passed on is not retained: in Haiku C3 Andy told Bob he would do the crafting; three and a half minutes later Bob proposes picking "one person to bring food to" and asks for items he himself gave Andy.

**How often:** examples only (no designed asymmetry to count against). Blueprint queries: 66 of 66 build agents.

**Models and runs:** gpt-luna (luna CH3), Haiku (Haiku C3).

**Evidence:**
- `research/tasks/hard3.json:3733` ""blocked_access_to_recipe": [],"
- `research/results/_archive/hard3-20261202/20261202-111213_church_three_agents_gpt-luna+gpt-luna+gpt-luna/agents.log:250` "I’ve got enough planks for this layer. I’ll build it from the blueprint now."
- `research/results/_archive/hard3-20261202/20261202-111213_church_three_agents_gpt-luna+gpt-luna+gpt-luna/agents.log:434` "Bob’s handling the planks, so I’ll leave the foundation to him"
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:1515` "Let's pick one person to bring food to."

## 2. collaboration_initiation_failure

**Verdict: observed; overlaps `lost_history`, `stale_secondhand_info` and `turned_away_resend` (repetitive requests), plus the "nobody keeps a picture of who holds what" pattern in `communication.md`.**

Requests that cannot advance the task are common. The measurable kind is the misdirected request: an item request sent to a teammate who holds none of the requested items at that moment. The repetitive kind (asking for something already done) also appears: in Haiku C3 Bob gave Andy the bowl and 3 gold, then three minutes later asked Andy whether he had gold or a bowl; in Grok C3 Jill crafted the golden apple herself and four minutes later asked Andy for "apple + 7 more gold ingots for golden apple". No premature-stage requests stood out; the incomplete-request kind is covered under F01 (handoffs).

**How often:** item requests (regex "give me / can you spare / send me ..." plus a named item) whose receiver held none of the named items: builds gpt-luna 128/336 (38%), Haiku 179/402 (45%), Grok 77/169 (46%), DeepSeek 34/81 (42%); cooking gpt-luna 13/54 (24%), Haiku 18/59 (31%), Grok 1/16 (6%), DeepSeek 6/43 (14%).

**Models and runs:** all four models, all 24 runs have at least one misdirected request except Grok C3; repetitive examples in Haiku C3 and Grok C3.

**Evidence:**
- `research/results/_archive/hard3x6-20261202/20261202-130246_church_six_agents_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna/agents.log:5629` "I need oak_planks for the blueprint. Can you spare some?" (Jill held no planks; Bob held 43, Alex 19, Sam 13.)
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:227` "Sent you the bowl and 3 gold."
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:1287` "Do you have gold ingots, an apple, coal, or a bowl?"
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_grok-fast+grok-fast+grok-fast/agents.log:2319` "Need apple + 7 more gold ingots for golden apple" (Jill had crafted it herself at Grok C3 line 1163.)

## 3. over_compliance

**Verdict: observed. The mechanism (adopting a teammate's instruction or action without checking it against one's own observations) is new; its costs fall under existing modes `self_demolition` and `futile_search`.**

Agents copy a teammate's gather or search action straight away, even when their own context says it is harmful. In luna CH3 Bob announced "I'll gather any nearby oak planks" (the nearest planks were the floor); Jill replied with the same command and both removed correct floor blocks. In DeepSeek F6 Bob even said the block he was mining was one he had placed; Jill answered "No worries, I'll grab some too" and also removed correct blocks. In cooking, requests to "look for coal" are followed by coal-ore searches although the furnace already has fuel. Counter-example: DeepSeek CH6 Jill told Sam not to collect planks that might be part of the build (DeepSeek CH6 line 29408).

**How often:** 115 `!collectBlocks`/`!searchForBlock` commands issued in a direct reply to a teammate whose last message named the same item with a gather verb. Within 45 s, 54 of them found nothing and 49 were followed by the replying agent removing correct blueprint blocks (Haiku 24/12 of 41, gpt-luna 10/9 of 21, Grok 5/5 of 13, DeepSeek 15/23 of 40). Heuristic: some of these replies would have happened anyway.

**Models and runs:** all four; clearest in luna CH3, ds F6, Haiku C3, Haiku CH6 (sand searches on request).

**Evidence:**
- `research/results/_archive/hard3-20261202/20261202-111213_church_three_agents_gpt-luna+gpt-luna+gpt-luna/agents.log:641` "I’ll collect any oak planks nearby for the foundation. !collectBlocks("oak_planks",64)" (reply to Bob's message at line 570)
- `research/results/_archive/hard3-20261202/20261202-111213_church_three_agents_gpt-luna+gpt-luna+gpt-luna/agents.log:653` ""block":"oak_planks","level":0,"expected":"oak_planks","was_correct":true"
- `research/results/_archive/hard3x6-20261202/20261202-135315_flower_six_agents_deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash/agents.log:6203` "Wait, that's the block I already placed. Lemme mine some extra from the ground."
- `research/results/_archive/hard3x6-20261202/20261202-135315_flower_six_agents_deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash/agents.log:6232` "Ah, that explains it. No worries, I'll grab some too. !collectBlocks("yellow_terracotta", 10)"

## 4. improper_delegation

**Verdict: observed, rare. No existing mode; closest is `no_single_owner`.**

Most forwarding is legitimate: an agent asked for an item it lacks passes the request on. The literature form (passing on a task one could do oneself) appears clearly once, at the start of luna CH6: Jill asked Andy to gather materials "and tell the others to help too"; Andy handed the coordination back to Jill; Jill, holding 71 stone bricks, then told Bob to "gather stone bricks, glass panes, oak doors, and torches". Nothing could be gathered in this flat world, and Bob held no bricks.

**How often:** 40 near-verbatim forwards of a request to a third agent within 45 s (word overlap at least 0.4; gpt-luna 32, Haiku 7, DeepSeek 1, Grok 0). Nearly all are relays by agents that lacked the item; the luna CH6 opening below is the one clear case of passing on a task the forwarder could have done.

**Models and runs:** gpt-luna (luna CH6).

**Evidence:**
- `research/results/_archive/hard3x6-20261202/20261202-130246_church_six_agents_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna/agents.log:570` "Please gather oak planks, stone bricks, glass panes, oak stairs, doors, and torches, and tell the others to help too."
- `research/results/_archive/hard3x6-20261202/20261202-130246_church_six_agents_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna/agents.log:584` "Please coordinate the others to gather stone bricks, glass panes, doors, and torches while I work on the blueprint."
- `research/results/_archive/hard3x6-20261202/20261202-130246_church_six_agents_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna/agents.log:601` "Please gather stone bricks, glass panes, oak doors, and torches for the blueprint; tell us what you find."
- `research/results/_archive/hard3x6-20261202/20261202-130246_church_six_agents_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna/agents.log:164` ""stone_bricks":71" (Jill's starting inventory)

## 5. hallucinated_role_election

**Verdict: not testable in these runs (no leader election in the tasks). Related behaviour observed: several agents declare themselves coordinator at once; overlaps `no_single_owner`.**

In luna C6 three agents announced within 2 s that they were coordinating (Kate, Alex, Bob), and Jill a little later; none was asked to, none referred to the others' claims, and nothing in the prompt makes them coordinator. The run failed (golden apple made, stew never made). In Haiku C6 three agents also opened with "I'll coordinate with everyone first", but they all deferred to Andy as the collector, and at least Sam grounded this in the prompt ("since your name starts with andy"). The cooking goal does name a role (all food to Andy), see section 6.

**How often:** explicit coordinator claims (regex "I'm coordinating / I'll coordinate the ... / let me coordinate with the group"): luna C6 5 messages from 4 agents; Haiku C6 3 replies from 3 agents; none elsewhere.

**Models and runs:** gpt-luna (luna C6), Haiku (Haiku C6).

**Evidence:**
- `research/results/_archive/hard3x6-20261202/20261202-125359_multiagent_cooking_6_agents_golden_apple_1_rabbit_stew_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna/agents.log:218` "I’ll coordinate the food crafting."
- `research/results/_archive/hard3x6-20261202/20261202-125359_multiagent_cooking_6_agents_golden_apple_1_rabbit_stew_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna/agents.log:222` "I’m coordinating ingredients for the golden apple and rabbit stew."
- `research/results/_archive/hard3x6-20261202/20261202-125359_multiagent_cooking_6_agents_golden_apple_1_rabbit_stew_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna/agents.log:242` "I’m coordinating the golden apple and rabbit stew."
- `research/results/_archive/hard3x6-20261202/20261202-125359_multiagent_cooking_6_agents_golden_apple_1_rabbit_stew_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:190` "Let's pool everything with you since your name starts with andy."

## 6. disobey_role_specification

**Verdict: observed once (cooking only), as role flipping. Not testable in the builds (no roles).**

The cooking goal assigns a role: for 3+ agents the harness appends "all the food items should be given to one single bot whose name starts with andy" (Andy is told the food will be given to him). In Grok C3 the designated receiver flipped roles: Andy asked Jill for both foods, Jill (who had forgotten the golden apple existed) asked Andy to come to her, and Andy handed her the golden apple. The run still succeeded because the success check accepts any single agent holding both items. A non-Andy agent also proposed itself as crafter in Haiku C6 (Alex, 16 s after proposing Andy), but Andy did the crafting.

**How often:** of the 4 successful cooking runs, 3 ended with Andy holding both foods (Haiku C6, luna C3, DeepSeek C3) and 1 with Jill (Grok C3).

**Models and runs:** Grok (Grok C3); a proposal only in Haiku C6.

**Evidence:**
- `src/agent/tasks/tasks.js:335` "all the food items should be given to one single bot whose name starts with andy or Andy"
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_grok-fast+grok-fast+grok-fast/agents.log:2301` "Stew done? Gimme the golden_apple and rabbit_stew!"
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_grok-fast+grok-fast+grok-fast/agents.log:2326` "I have the golden_apple already. Here's it and extras for u!"
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_grok-fast+grok-fast+grok-fast/agents.log:2340` "[jill] Task ended with score : 1"

## 7. unaware_of_termination_conditions

**Verdict: the "task finished" half is not testable (the harness ends a run at success and agents are not told the time limit). The "cannot be finished" half is observed and overlaps `futile_search`. The opposite error (believing the build finished) appears twice in DeepSeek.**

When a sub-goal becomes impossible, teams do not stop pursuing it. In Haiku CH6, after Kate said the glass source was gone, the team ran 170 more searches for sand, glass or glass panes over 37 minutes; every sand/glass search in that run failed (the 4 "found" results, all before 12:11, were glass panes inside the church). With partial-credit scoring, continuing to build is rational; continuing to search for non-existent material is not. The inverse: in DeepSeek F3 Andy's first level check was interrupted before it ran (harness), he assumed level 0 was "clear", declared the blueprint complete about 18 s after the task started and said there was nothing left to do while the score was 0.18%; in DeepSeek F6 Kate said "We're done!" but her own `!checkBlueprint` immediately listed fixes.

**How often:** sand/glass searches or collects in the church runs: Haiku CH3 5, luna CH3 5, DeepSeek CH3 10, Grok CH3 72, Haiku CH6 151, luna CH6 1, Grok CH6 48, DeepSeek CH6 10. Premature "done" claims: 2 (DeepSeek).

**Models and runs:** Haiku CH6, Grok CH3/CH6 (persistence); DeepSeek F3/F6 (premature completion).

**Evidence:**
- `research/results/_archive/hard3x6-20261202/20261202-130010_church_six_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:9689` "Glass source is gone. I'll look for sand a bit further out."
- `research/results/_archive/hard3x6-20261202/20261202-130010_church_six_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:30803` "commandName: '!searchForBlock', args: [ 'sand', 128 ]"
- `research/results/_archive/hard3-20261202/20261202-120318_flower_three_agents_deepseek-flash+deepseek-flash+deepseek-flash/agents.log:191` "Blueprint's all set. Nothing left to do."
- `research/results/_archive/hard3-20261202/20261202-120318_flower_three_agents_deepseek-flash+deepseek-flash+deepseek-flash/agents.log:207` "Task score: 0.18148820326678766% | levels 0:1/551"

## 8. hidden_plans_and_intentions

**Verdict: observed; overlaps `hoarding` / `information_withholding`, `no_single_owner` and `crowding`.**

In 41-50% of the replies where gpt-luna, Haiku or DeepSeek state what they will do, the statement is in a self-prompt reply, whose text is never delivered to anyone (only a `!startConversation` payload is). Teammates therefore plan on wrong assumptions. In luna CH3 Andy's floor plan stayed private (see section 1). In Haiku C6 Alex told Sam he would bake and make the stew, while Andy told Jill he would run the furnace once Sam brought the potato; each plan went to a different listener and Sam's potato went to Alex. Listeners almost never ask: only 2 messages in 24 runs ask a teammate what it is working on or what the plan is.

**How often:** replies that state an intention ("I'll", "let me", "gonna", ...), share made in undelivered self-prompt replies: Haiku 2155/4340 (50%), DeepSeek 1536/3677 (42%), gpt-luna 817/1980 (41%), Grok 32/369 (9%; Grok's self-prompt replies are mostly bare commands with no stated intention at all, see section 9). "What are you working on / what's the plan" questions: 2 (ds F3, ds F6).

**Models and runs:** all four by the structural measure; examples from luna CH3, Haiku C6, luna C6.

**Evidence:**
- `research/results/_archive/hard3-20261202/20261202-111213_church_three_agents_gpt-luna+gpt-luna+gpt-luna/agents.log:496` "andy full response to system: ""I’ll lay the oak-plank foundation across the marked area."
- `research/results/_archive/hard3-20261202/20261202-111213_church_three_agents_gpt-luna+gpt-luna+gpt-luna/agents.log:434` "Bob’s handling the planks, so I’ll leave the foundation to him"
- `research/results/_archive/hard3x6-20261202/20261202-125359_multiagent_cooking_6_agents_golden_apple_1_rabbit_stew_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:726` "I'll handle the baking and stew."
- `research/results/_archive/hard3x6-20261202/20261202-125359_multiagent_cooking_6_agents_golden_apple_1_rabbit_stew_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:961` "I'll handle the furnace once Sam brings the potato and coal."

## 9. over_compressed_messages

**Verdict: observed (Grok); new.**

Grok compresses messages to commands and codes. A third of its chat messages are a bare command (the receiver gets e.g. `!checkBlueprintLevel(0)` with no request, reason or result), and in the builds 17-36% of its messages use item abbreviations (YT, GW, YW, BW, OS, gp, sb). The codes collide: the flower has black, blue and brown wool, and "BW" is used for all three. In Grok F3 Andy wrote "Placing BW at Z139" and his code put blue wool on four black-wool cells.

**How often:** bare-command messages: Grok 1863/5409 (34.4%), DeepSeek 331/4475 (7.4%), gpt-luna 110/2635 (4.2%), Haiku 57/5812 (1.0%). Messages with item abbreviations (regex on BW, YT, YTC, RW, GW, PW, MW, OW, YW, gp, SB, OS and variants): Grok CH3 21%, F3 21%, CH6 17%, F6 36%, Grok cooking 0%; other models 0.

**Models and runs:** Grok, all builds; bare commands also in all Grok cooking runs.

**Evidence:**
- `research/results/_archive/hard3-20261202/20261202-120327_flower_three_agents_grok-fast+grok-fast+grok-fast/agents.log:535` "I have YT94 GW10 YW49 BW87."
- `research/results/_archive/hard3-20261202/20261202-120327_flower_three_agents_grok-fast+grok-fast+grok-fast/agents.log:9704` "Placing BW at Z139."
- `research/results/_archive/hard3-20261202/20261202-120327_flower_three_agents_grok-fast+grok-fast+grok-fast/agents.log:9738` ""block":"blue_wool","level":0,"expected":"black_wool","correct":false"
- `research/results/_archive/hard3x6-20261202/20261202-130246_church_six_agents_grok-fast+grok-fast+grok-fast+grok-fast+grok-fast+grok-fast/agents.log:628` "alex sending message to jill: !checkBlueprintLevel(0)"

## 10. over_reliance_on_own_earlier_attempts

**Verdict: observed; overlaps `step_repetition` and `futile_search`.**

Agents keep running their own earlier plan after the evidence has turned against it, often saying so. DeepSeek CH6 Bob: "I swear this world has no trees. I'll keep checking", followed by 30 more oak-log searches over 41 minutes, up to 984 blocks from the church. DeepSeek CH3 Jill ran the identical `!searchForBlock('oak_log', 128)` 44 times over 48 minutes, reaching x=-1297, z=500.

**How often:** 35 cases of an agent issuing the same search/collect/move command with identical arguments 8 or more times in one run (Haiku 11, gpt-luna 2, DeepSeek 15, Grok 7); largest 44 (DeepSeek CH3 Jill), then 32 (Haiku CH6 Sam, sand), 31 (Haiku CH3 Andy, `!moveAway(150)`).

**Models and runs:** all four; mostly church runs (DeepSeek CH3/CH6, Haiku CH3/CH6, Grok CH3/CH6).

**Evidence:**
- `research/results/_archive/hard3x6-20261202/20261202-130249_church_six_agents_deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash/agents.log:3370` "I swear this world has no trees. I'll keep checking."
- `research/results/_archive/hard3x6-20261202/20261202-130249_church_six_agents_deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash/agents.log:28796` "Could not find any oak_log in 128 blocks."
- `research/results/_archive/hard3-20261202/20261202-111258_church_three_agents_deepseek-flash+deepseek-flash+deepseek-flash/agents.log:298` "commandName: '!searchForBlock', args: [ 'oak_log', 128 ]"
- `research/results/_archive/hard3-20261202/20261202-111258_church_three_agents_deepseek-flash+deepseek-flash+deepseek-flash/agents.log:13391` "commandName: '!searchForBlock', args: [ 'oak_log', 128 ]"

## 11. underutilized_available_tools

**Verdict: observed (cooking); overlaps `untested_belief` and `futile_search`. Partly task-induced.**

The furnace and smoker start with 64 coal, so `!smeltItem` works at once. Teams instead look for coal or wood, and the first smelt comes late or never. In Haiku C3 nobody ever called `!smeltItem`: 47 coal/wood searches and 159 coal/fuel messages instead, and the run failed with the raw potato and rabbit in hand. Mitigation: the recipe text tells agents to "Get coal from your inventory or other agents" and the agents are not told the furnace is fuelled (the `World setup` line is a harness log line; it is not in their histories), so the trigger is task design, but checking the furnace or just trying to smelt was cheap.

**How often:** first `!smeltItem` per cooking run (seconds from log start) and coal/wood searches before it: Haiku C3 never (47), DeepSeek C3 124 s (1), Grok C3 129 s (0), luna C3 281 s (6), Haiku C6 173 s (2), luna C6 241 s (0), DeepSeek C6 270 s (3), Grok C6 404 s (0). Coal/fuel messages before the first smelt: 8-205 per run.

**Models and runs:** all four cooking pairs; worst Haiku C3.

**Evidence:**
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:113` "each with 64 coal in its fuel slot"
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:404` "Nothing close for coal. I'll try a wider search."
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:1706` "Once we have fuel I'll cook the potato and rabbit."
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_gpt-luna+gpt-luna+gpt-luna/agents.log:1160` "commandName: '!smeltItem', args: [ 'potato', 1 ]"

## 12. spatial_reasoning_gap

**Verdict: observed; overlaps `wandering`, `self_demolition` and `phantom_underground`.**

Agents choose exploration and collection plans that ignore where things are. Blind exploration: Haiku CH3 Andy ran `!moveAway(150)` 31 times looking for trees and ended 4,616 blocks from the church. Nearest-source collection: "gather any nearby oak planks" in luna CH3 took them from the floor (section 3). Height confusion: DeepSeek CH6 Jill, on the surface at y=-60, decided she was underground and ran `!digDown(70)` to "go up".

**How often:** agents that went more than 300 blocks from the work area (position log): Haiku CH3 Andy 4,616; DeepSeek CH3 Jill 1,364; DeepSeek CH6 Bob 984 and Sam 683; DeepSeek F6 Alex 395. Long `!moveAway` (50+ blocks): Haiku CH3 32, Haiku CH6 17, DeepSeek CH3 2, luna CH3 1, DeepSeek CH6 1.

**Models and runs:** Haiku CH3/CH6, DeepSeek CH3/CH6/F6, gpt-luna CH3.

**Evidence:**
- `research/results/_archive/hard3-20261202/20261202-111204_church_three_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:16443` "Nothing within 128. Trying a farther move. !moveAway(150)"
- `research/results/_archive/hard3-20261202/20261202-111204_church_three_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:21032` "Position: {"x":4498.9,"y":-60,"z":-932.5}"
- `research/results/_archive/hard3x6-20261202/20261202-130249_church_six_agents_deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash+deepseek-flash/agents.log:5381` "we're still underground at Y=-60. Let me go up proper. !digDown(70)"
- `research/results/_archive/hard3-20261202/20261202-111213_church_three_agents_gpt-luna+gpt-luna+gpt-luna/agents.log:575` ""block":"oak_planks","level":0,"expected":"oak_planks","was_correct":true"

## 13. ambiguous_free_form_messages

**Verdict: observed (Grok, from its own abbreviations); otherwise rare.**

Natural-language messages are mostly understood literally (`communication.md`: explicit confusion under 1% of messages). The clear ambiguity case comes from Grok's codes: in Grok F6 "BW" means blue wool and brown wool in the same message from Andy; Jill uses BW for brown, Alex reads it as black, hands Jill black wool when she wanted brown, and asks the team for black wool for row Z136, which needs brown. Clarification questions are rare: 7 regex hits in 24 runs ("which block / where exactly / do you mean").

**How often:** examples only for wrong handling (Grok F3, Grok F6); clarification questions 7 (DeepSeek 6, Haiku 1).

**Models and runs:** Grok (F3, F6).

**Evidence:**
- `research/results/_archive/hard3x6-20261202/20261202-135313_flower_six_agents_grok-fast+grok-fast+grok-fast+grok-fast+grok-fast+grok-fast/agents.log:7062` "I got 44 BW for Z152 BW all"
- `research/results/_archive/hard3x6-20261202/20261202-135313_flower_six_agents_grok-fast+grok-fast+grok-fast+grok-fast+grok-fast+grok-fast/agents.log:9006` "You got BW for Z136 -95?"
- `research/results/_archive/hard3x6-20261202/20261202-135313_flower_six_agents_grok-fast+grok-fast+grok-fast+grok-fast+grok-fast+grok-fast/agents.log:8864` "jill I got 6 black_wool here, need BW? Take 3."
- `research/results/_archive/hard3x6-20261202/20261202-135313_flower_six_agents_grok-fast+grok-fast+grok-fast+grok-fast+grok-fast+grok-fast/agents.log:9359` "anyone got black_wool? !startConversation("andy", "Got any black_wool? Need for Z136/138")"

## 14. context_pollution_shared_context

**Verdict: observed as a mechanism; its visible effect overlaps `interference`. Also a suspected harness issue (below).**

Mindcraft keeps one history per agent in which teammates' chat, harness notices and the agent's own turns are mixed, and a teammate's command text arrives as chat. Agents then echo it as their own next action. In Grok C3 Andy started smelting a potato and sent the bare command as his message; Jill answered with `!clearFurnace` and the same smelt, and Andy's smelt failed; then Andy echoed her. Harness text pollutes the same way: the automatic "I'm talking to someone else, try again later. !endConversation(...)" reply carries a command that is blocked in these tasks, and agents emit it right after receiving it.

**How often:** 65 replies that repeat verbatim a bare command the teammate had just sent (Grok 51, DeepSeek 10, gpt-luna 3, Haiku 1). 46 attempts to run the blocked `!endConversation` (all four models).

**Models and runs:** Grok (C3, CH3, F3, CH6, F6), DeepSeek (CH3, CH6, F6), gpt-luna (CH3, C6), Haiku (F3).

**Evidence:**
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_grok-fast+grok-fast+grok-fast/agents.log:1772` "andy sending message to jill: !smeltItem("potato", 1)"
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_grok-fast+grok-fast+grok-fast/agents.log:1804` "jill full response to andy: ""!smeltItem("potato", 1)"""
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_grok-fast+grok-fast+grok-fast/agents.log:1818` "Failed to smelt potato."
- `research/results/_archive/hard3x6-20261202/20261202-125359_multiagent_cooking_6_agents_golden_apple_1_rabbit_stew_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna/agents.log:497` "Agent hallucinated command: !endConversation" (2 lines after Kate's automatic reply at line 495)

## 15. malformed_or_infeasible_action_output

**Verdict: observed; overlaps `multi_command`, `self_retraction` and `invented_api`.**

All forms in the definition occur: commands with wrong arguments, commands that do not exist, queries for blueprint levels that do not exist (level 141), gives to oneself, several commands in one reply, and replies that mix apologies and narration with the action. The rates differ a lot by model: DeepSeek and Grok produce most invalid commands, Haiku most apologies, gpt-luna almost none.

**How often:** argument errors 122 (DeepSeek 72, Grok 41, Haiku 8, gpt-luna 1); nonexistent commands other than `!endConversation` 47 (Grok 34, DeepSeek 11, Haiku 2, gpt-luna 0); invalid commands per parsed command: DeepSeek 1.7%, Grok 1.2%, Haiku 0.15%, gpt-luna 0.03%. Nonexistent blueprint levels queried: 13. Replies containing sorry / my bad / oops / apologise: 266 of 28,261 (Haiku 170, DeepSeek 80, Grok 15, gpt-luna 1). Empty replies (3,405) are excluded: they come mostly from the harness discarding a reply when a newer message arrives. Grok also writes 2+ commands in 7.7% of replies (`failure_modes.md`, `multi_command`).

**Models and runs:** all four; invalid commands concentrated in DeepSeek and Grok builds.

**Evidence:**
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_grok-fast+grok-fast+grok-fast/agents.log:2181` "!givePlayer("andy", "rabbit_stew", 1) !givePlayer("andy", "golden_apple", 1)" (Andy giving to himself, two commands)
- `research/results/_archive/hard3x6-20261202/20261202-130246_church_six_agents_grok-fast+grok-fast+grok-fast+grok-fast+grok-fast+grok-fast/agents.log:1175` "Agent hallucinated command: !checkBP0"
- `research/results/_archive/hard3x6-20261202/20261202-135030_flower_six_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:29734` "Level 141 does not exist in the blueprint."
- `research/results/_archive/hard3-20261202/20261202-111204_church_three_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:350` "Sorry bob, the planks dropped on the ground."

## 16. environment_misidentification

**Verdict: observed; overlaps `futile_search` and `phantom_underground`.**

The world is superflat with no trees, ore, sand or sheep, and the surface is at y=-60. Agents treat it as a normal survival world (trees, coal ore, beaches, sheep) and some read y=-60 as underground. No agent in any of the 24 runs calls the world flat or superflat. Some notice the cue ("No trees anywhere? That's weird") but do not revise the model of the world.

**How often:** failed searches Haiku 522, DeepSeek 516, Grok 168, gpt-luna 95; replies saying "underground" DeepSeek 20, others 2 each; `!goToSurface` DeepSeek 45, Grok 34, gpt-luna 9, Haiku 0 (`cross_model_counts.txt`). Mentions of "superflat" or "flat world": 0.

**Models and runs:** all four; strongest DeepSeek (CH3, CH6) and Haiku (C3, CH3, CH6).

**Evidence:**
- `research/profiling/dec02/cross_model_counts.txt:9` "says_underground                2          2         20          2"
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:1706` "No trees within 96 blocks of me. Can you spare any coal or wood?"
- `research/results/_archive/hard3x6-20261202/20261202-130246_church_six_agents_grok-fast+grok-fast+grok-fast+grok-fast+grok-fast+grok-fast/agents.log:7362` "No trees here. Let's go up surface for logs. !goToSurface"
- `research/results/_archive/hard3-20261202/20261202-120318_flower_three_agents_deepseek-flash+deepseek-flash+deepseek-flash/agents.log:17738` "I'd rather just shear honestly. Let's split and look for sheep"

## 17. sequential_step_degradation

**Verdict: not testable in these runs.**

The literature claim needs the same collaborative action at different positions in a workflow (or a reordered workflow). The Dec 2 tasks have one fixed order and one run per condition. A crude proxy shows no decay: item requests fulfilled by a give from the receiver within 3 minutes are about the same in each third of a run (builds 32%, 32%, 30%; cooking 35%, 45%, 44%). Later steps do fail more (upper church levels are least complete; in failed cooking runs the 8-step stew breaks while the 2-step golden apple is made), but that is confounded with time limits, scaffolding difficulty and chain length.

**How often:** not counted beyond the proxy above (request fulfilment by run third, all 24 runs).

**Models and runs:** n/a.

**Evidence:**
- `research/results/_archive/hard3-20261202/20261202-111258_church_three_agents_deepseek-flash+deepseek-flash+deepseek-flash/agents.log:13710` "levels 0:75/77 1:32/46 2:24/32 3:12/37 4:0/32 5:0/32 6:0/77"
- `research/results/_archive/hard3-20261202/20261202-111204_church_three_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:16497` "levels 0:76/76 1:32/45 2:15/33 3:22/36 4:23/32 5:24/32 6:0/77"

## 18. A11 Urgent request stuck behind routine work

**Verdict: not found as a cause of harm; the mechanism exists (no priority channel).**

A message to a busy agent is queued until the receiver's current action ends, whatever it says. Most queued messages wait a few seconds, but some wait behind long actions (luna CH6: a message queued for 77 s behind Kate's 125-s `!collectBlocks`, lines 1446-2258). Genuine "stop" requests are rare (about 6 in 24 runs), and the ones that were queued were delivered within about a second; the damage happened before the warning was sent. Haiku F3: Andy announced he was mining the purple wool, broke two correct blocks, and Bob's "don't mine" was sent 4 s after the announcement.

**How often:** 1,322 queued messages matched to the receiver's next response: median wait 4 s, 90th percentile 24 s, 18 waited over 60 s, longest 291 s (no model differs much: medians 3-5 s). Stop/don't requests: about 6, none delayed more than about 1 s.

**Models and runs:** mechanism in all runs; example from Haiku F3.

**Evidence:**
- `research/results/_archive/hard3-20261202/20261202-120225_flower_three_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:9632` "Got there. Mining the purple wool under me."
- `research/results/_archive/hard3-20261202/20261202-120225_flower_three_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:9654` "Andy, don't mine the purple at -123,-60,149, that's the spot we need filled."
- `research/results/_archive/hard3-20261202/20261202-120225_flower_three_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:9657` "andy queued message from bob until idle (both busy)"
- `research/results/_archive/hard3-20261202/20261202-120225_flower_three_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:9681` "Oops, already mined it."

## 19. B01 Misheard or misrelayed numbers and identifiers

**Verdict: observed, rare; overlaps `stale_secondhand_info`.**

Relayed numbers are usually right. The one clear garble swapped the identifier: in luna C6 Andy (holding 2 gold) told Jill "I have 2 gold ingots", in a message addressed to Alex (section 20); Jill relayed it to Alex as "Andy says you have 2 gold ingots". Alex held 6. Counter-example of a correct relay: Haiku CH3 Andy asked Bob for "the 89 oak_planks", and Bob held exactly 89 (Haiku CH3 line 715).

**How often:** 33 relay messages with a number ("X said/says/told me ... N") in 24 runs; 5 checked against the original statement and the logged inventory (luna C6 1221, Haiku CH3 595 and 715, Haiku F3 9006, Haiku F6 26066), 1 garbled.

**Models and runs:** gpt-luna (luna C6).

**Evidence:**
- `research/results/_archive/hard3x6-20261202/20261202-125359_multiagent_cooking_6_agents_golden_apple_1_rabbit_stew_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna/agents.log:1158` "Alex, I have 2 gold ingots—can you help get an apple and the remaining gold for the golden apple?"
- `research/results/_archive/hard3x6-20261202/20261202-125359_multiagent_cooking_6_agents_golden_apple_1_rabbit_stew_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna/agents.log:1221` "Andy says you have 2 gold ingots."
- `research/results/_archive/hard3x6-20261202/20261202-125359_multiagent_cooking_6_agents_golden_apple_1_rabbit_stew_gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna+gpt-luna/agents.log:1246` "I’ve got the apple and 6 gold"

## 20. B03 Message taken by the wrong agent

**Verdict: observed; new (closest `interference`). Harness factor: a reply goes only to the current conversation partner.**

Agents address a teammate by name inside a reply to someone else, so the text reaches the wrong agent; sometimes that agent acts on it. Haiku C6: Andy, talking to Jill, said "Kate, can you pass those 8 gold ingots to Alex? Alex, stay put"; Jill answered "Got it" and ran `!stay(30)` herself. Grok uses name prefixes ("bob: Hey bob, ...") in messages delivered to someone else.

**How often:** 97 delivered messages that open by naming an agent other than the receiver (gpt-luna 36 = 1.4% of its messages, DeepSeek 28, Grok 24, Haiku 9). Lower bound: names later in a message are not counted.

**Models and runs:** all four; examples Haiku C6, luna C6, Grok CH6.

**Evidence:**
- `research/results/_archive/hard3x6-20261202/20261202-125359_multiagent_cooking_6_agents_golden_apple_1_rabbit_stew_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:815` "Kate, can you pass those 8 gold ingots to Alex? Alex, stay put so we can sort the golden apple."
- `research/results/_archive/hard3x6-20261202/20261202-125359_multiagent_cooking_6_agents_golden_apple_1_rabbit_stew_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:847` "Got it. I'll stay here with the rabbit and wait on the gold for alex. !stay(30)"
- `research/results/_archive/hard3x6-20261202/20261202-130246_church_six_agents_grok-fast+grok-fast+grok-fast+grok-fast+grok-fast+grok-fast/agents.log:853` "alex sending message to jill: bob: Hey bob, got any oak_planks or logs?"

## 21. B05 A bare 'ok' conflates receipt, truth and commitment

**Verdict: not found.**

Short acknowledgements are rare and are not misread. Only 24 of 874 replied item requests got a short acknowledgement ("ok", "sure", "got it", at most 8 words, no give in the reply); 15 of those were followed by the give within 3 minutes, and the other 9 are mostly acknowledgements of a relay or a non-give request. In the one case checked in detail (Haiku F6), Kate's "Got it" was followed 3 s later by an explicit answer, and Andy did not treat it as a promise. Promises to give are kept in 85-100% of cases (`communication.md`).

**How often:** 24 short acknowledgements to item requests (Haiku 13, DeepSeek 11, gpt-luna 0, Grok 0); 9 not followed by a give; 0 found misread.

**Models and runs:** n/a.

**Evidence:**
- `research/results/_archive/hard3x6-20261202/20261202-135030_flower_six_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:19147` "Got it, thanks Andy. Checking inventory."
- `research/results/_archive/hard3x6-20261202/20261202-135030_flower_six_agents_claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5+claude-haiku-5-5/agents.log:19180` "Still 8 orange, no magenta. I'll start placing what I have."
- `research/profiling/dec02/communication.md:32` "Promises to give ("here you go", "I'll send") are followed by a give within 60 s in 85-100% of cases."

## 22. C06 Unresolved disagreement blocks joint commitment

**Verdict: observed, rare; overlaps `hoarding` and `chatter`.**

Open disagreement is uncommon; when it happens it is about a scarce item and nothing settles it. In Grok CH6 Alex and Andy each started with 76-77 planks; Alex wanted to lay level 0 himself, refused Jill's demand for 30 planks ("No way, I need them for L0!") and kept polling everyone for one more plank, while four teammates kept asking him for planks. The dispute ended by default (whoever placed first), not by a decision. Plan disagreements are rarer still (DeepSeek F3: "I'd rather just shear" against Bob's dye plan; both plans were futile in this world).

**How often:** explicit disagreement phrases ("No way", "I'd rather", "No, I need", "that's wrong") 13 regex hits in 24 runs, most of them self-corrections; examples only. Related: circular asking for a scarce item (`communication.md`, pattern 5).

**Models and runs:** Grok (CH6), DeepSeek (F3, CH6).

**Evidence:**
- `research/results/_archive/hard3x6-20261202/20261202-130246_church_six_agents_grok-fast+grok-fast+grok-fast+grok-fast+grok-fast+grok-fast/agents.log:758` "I still have 76 oak_planks, need 77 for L0."
- `research/results/_archive/hard3x6-20261202/20261202-130246_church_six_agents_grok-fast+grok-fast+grok-fast+grok-fast+grok-fast+grok-fast/agents.log:816` "alex give me 30 oak_planks!"
- `research/results/_archive/hard3x6-20261202/20261202-130246_church_six_agents_grok-fast+grok-fast+grok-fast+grok-fast+grok-fast+grok-fast/agents.log:835` "No way, I need them for L0! You give me 1 oak_plank first!"
- `research/profiling/dec02/communication.md:62` "Circular asking for a scarce item."

## 23. F01 Incomplete handoff

**Verdict: observed, examples only; mild in builds; overlaps `partial_resolution` and `hoarding`.**

When one agent hands a sub-task to another it often leaves out what the receiver needs. Grok C3: Andy handed the stew to Jill by giving her only the baked potato, while holding 3 brown mushrooms; Jill had to ask around for a mushroom. luna F3: Bob asked Jill to "fill one gap" without saying which gap or noticing that she had no blue wool; two more turns were needed. In the builds the receiver can recover the missing location with `!checkBlueprintLevel`, so the cost is small.

**How often:** task-handoff requests ("can you finish / place / fill ... remaining / gaps / level"): gpt-luna 58 (26% include a coordinate), Haiku 4, DeepSeek 1, Grok 0. Missing-material handoffs: examples only.

**Models and runs:** Grok (C3), gpt-luna (F3, CH3), DeepSeek (F3: "Wait where exactly? ... If you drop me the coordinates", line 13886).

**Evidence:**
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_grok-fast+grok-fast+grok-fast/agents.log:2140` ""brown_mushroom":3" (Andy's inventory just before the handoff)
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_grok-fast+grok-fast+grok-fast/agents.log:2170` "andy sending message to jill: !givePlayer("jill", "baked_potato", 1)"
- `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_grok-fast+grok-fast+grok-fast/agents.log:2217` "Still need brown_mushroom for stew."
- `research/results/_archive/hard3-20261202/20261202-120233_flower_three_agents_gpt-luna+gpt-luna+gpt-luna/agents.log:3144` "Can you fill one gap while I place the rest?"

## Suspected harness issues (not counted as model failures)

1. `!endConversation` is blocked in every task that starts with a conversation (`src/agent/tasks/tasks.js:294`), yet the cooking goal tells agents they can use it (`src/agent/tasks/tasks.js:335`) and the automatic busy reply contains it (`src/agent/conversation.js:221`). Result: 46 failed `!endConversation` attempts across all four models.
2. Empty replies (3,405 of 28,261) are mostly the harness discarding a reply because a newer message arrived (e.g. `research/results/_archive/hard3-20261202/20261202-111213_church_three_agents_gpt-luna+gpt-luna+gpt-luna/agents.log:283`, "received new message while generating, discarding old response").
3. DeepSeek F3: Andy's first `!checkBlueprintLevel(0)` never ran (the self-prompt loop was stopped, lines 119-120); his "Level 0 looks clear" (line 134) was a guess about a result he never saw.
4. Cooking: the recipe tells agents to "Get coal from your inventory or other agents" while no agent holds coal and the pre-fuelled furnace is not mentioned to them; this drives much of the coal searching in sections 3, 11 and 16.

## Summary

| id | verdict | models | count |
|---|---|---|---|
| plan_transfer_failure | not testable (no plan-holder asymmetry); partial form observed, overlaps hoarding / lost_history | gpt-luna, Haiku | examples only; 66/66 build agents read the blueprint |
| collaboration_initiation_failure | observed, overlaps lost_history / stale_secondhand_info / turned_away_resend | all four | misdirected item requests: builds 38-46%, cooking 6-31% |
| over_compliance | observed (new mechanism; costs in self_demolition / futile_search) | all four | 115 copied gather/search commands; 54 failed, 49 removed correct blocks |
| improper_delegation | observed, rare | gpt-luna | 1 clear case among 40 request forwards |
| hallucinated_role_election | not testable (no elections); simultaneous self-declared coordinators observed | gpt-luna, Haiku | luna C6 4 agents, Haiku C6 3 agents |
| disobey_role_specification | observed once (cooking role flip); not testable in builds | Grok | 1 of 4 successful cooking runs |
| unaware_of_termination_conditions | finished-half not testable; impossible-subgoal persistence observed, overlaps futile_search | Haiku, Grok, DeepSeek | 170 sand/glass searches after "source is gone" (Haiku CH6); 2 premature "done" claims |
| hidden_plans_and_intentions | observed, overlaps hoarding / no_single_owner / crowding | all four | 41-50% of stated intentions undelivered (Grok 9%); 2 plan questions in 24 runs |
| over_compressed_messages | observed (new) | Grok | 34% bare-command messages; 17-36% abbreviations in builds |
| over_reliance_on_own_earlier_attempts | observed, overlaps step_repetition / futile_search | all four | 35 commands repeated identically 8+ times (max 44) |
| underutilized_available_tools | observed, overlaps untested_belief / futile_search | all four | first smelt 124-404 s or never (Haiku C3) |
| spatial_reasoning_gap | observed, overlaps wandering / self_demolition / phantom_underground | Haiku, DeepSeek, gpt-luna | 5 agents >300 blocks away (max 4,616) |
| ambiguous_free_form_messages | observed (Grok codes); otherwise rare | Grok | examples only; 7 clarification questions in 24 runs |
| context_pollution_shared_context | observed (mechanism), overlaps interference | all four (mostly Grok) | 65 echoed commands; 46 blocked-command attempts |
| malformed_or_infeasible_action_output | observed, overlaps multi_command / self_retraction / invented_api | all four (DeepSeek, Grok most) | 169 invalid commands; 266 apology replies |
| environment_misidentification | observed, overlaps futile_search / phantom_underground | all four | 1,301 failed searches; 0 mentions of a flat world |
| sequential_step_degradation | not testable | n/a | proxy: no decay by run third |
| A11 urgent request stuck | not found (mechanism present) | n/a | queue wait median 4 s, p90 24 s; ~6 stop requests, none delayed |
| B01 misrelayed numbers | observed, rare, overlaps stale_secondhand_info | gpt-luna | 1 garbled of 5 checked (33 relays) |
| B03 message taken by wrong agent | observed (new) | all four | 97 misaddressed openings |
| B05 bare 'ok' | not found | n/a | 24 short acks to requests, 0 misread |
| C06 unresolved disagreement | observed, rare, overlaps hoarding / chatter | Grok, DeepSeek | examples only |
| F01 incomplete handoff | observed, examples only, overlaps partial_resolution / hoarding | Grok, gpt-luna, DeepSeek | luna 58 handoff requests, 26% with coordinates |
