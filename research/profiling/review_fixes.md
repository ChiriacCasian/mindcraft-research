# Review: proposed fixes for our failure modes

**Moved (2026-12-14):** the live fix tracker is now `research/project/failures_and_fixes.md`. This file is kept for history and is no longer updated.

Nothing here is built unless its status says done (those were approved earlier). Mark each: approve / reject / change.

Types: **doc** documentation (a clearer or corrected description of a command: a fact about the interface, not a strategy) · **H** harness (truthful results, delivery, state tracking, tooling; does not tell agents how to play; baseline-safe) · **E** environment (changes the game; separate experimental condition) · **P** prompt (tells agents a strategy; separate condition only, never the baseline).

Literature fixes for the same failure modes will be added when the two research agents finish.

Implementation: "code" = deterministic harness code (no model calls, no cost); "LLM" = needs extra model calls during the run (cost, and it changes what the agents experience).

| # | failure mode | fix | type | implementation | status | why | approve / reject / change |
|---|---|---|---|---|---|---|---|
| 1 | `self_demolition` | !collectBlocks reports what actually reached the inventory ("Broke 6 glass_pane; received nothing.") | H | code | done 2026-12-07 | the old result said "Collected 6 glass_pane" for blocks that drop nothing, which fed the pane-mining loops | |
| 2 | `self_demolition` | Collect and dig results also say when the broken blocks were correctly placed blueprint blocks ("3 of them were part of the blueprint") | H | code | proposed | a true consequence of the agent's own action that it can otherwise only learn from !checkBlueprint | |
| 3 | `self_demolition` | skills.placeBlock: make the documentation match the code (it breaks a block in the way) or make it fail as documented | H | code | open | model-written placement code that trusts the documentation destroys correct blocks | |
| 4 | `self_demolition` | Exclude placed blueprint blocks from !collectBlocks and !searchForBlock | E | code | proposed | removes the failure rather than letting agents learn from it; changes the task | |
| 5 | `budget_waste` | A shared, always-current team inventory (who holds what) available as a query command | H | code | proposed | agents craft items teammates already hold because nobody knows who holds what | |
| 6 | `budget_waste` | Tell agents the materials are exactly sized | P | prompt text | proposed | a hint; separate condition only | |
| 7 | `misplacement` | A placement command that takes coordinates (place block X at x,y,z) next to !placeHere | E | code | proposed | hand placement with !placeHere (place at your own position) causes most wrong blocks for DeepSeek, Grok and Haiku | |
| 8 | `misplacement` | Placement results say whether the block matches the blueprint at that position | H | code | proposed | true feedback the agent can otherwise only get from !checkBlueprintLevel | |
| 9 | `substitution` | Placement results say whether the block matches the blueprint (see misplacement) | H | code | proposed | placeholders are then reported as wrong blocks at once | |
| 10 | `futile_search` | Search results say how often the same search already failed in this run ("no oak_log within 128 blocks; 12th failed search for oak_log") | H | code | proposed | true history the agent loses as its context rolls over | |
| 11 | `futile_search` | A periodic progress / loop check (Magentic-One style progress ledger) that reports stalls | P | prompt text + LLM (extra model calls) | proposed | an extra reasoning step that changes behaviour; separate condition | |
| 12 | `wandering` | Position-aware status: !stats or the self-prompt shows distance to the build area | H | code | proposed | agents searching far away keep holding what builders need | |
| 13 | `hoarding` | Shared team inventory query (see budget_waste) | H | code | proposed | teammates can see who holds the needed item without asking | |
| 14 | `hoarding` | Requests that must be answered agree or refuse, tracked by the harness until done (FIPA request protocol / closed-loop communication) | H | code | proposed | makes not handing over an explicit refusal instead of silence | |
| 15 | `no_single_owner` | Task claiming: a command to claim a sub-goal that others can see (contract-net style bid and award) | E | code | proposed | 6-agent cooking repeatedly had several agents making the same dish and nobody pooling the gold | |
| 16 | `interference` | Furnace and container results say when another agent is using it ("Jill is smelting potato in this furnace") | H | code | proposed | agents cleared furnaces mid-smelt without knowing | |
| 17 | `interference` | !smeltItem and !clearFurnace stop moving the furnace's remaining fuel into the agent's inventory | H | code | open | original Mindcraft behaviour that empties the furnace for teammates | |
| 18 | `untested_belief` | Cooking: make the rabbit-stew recipe text true (no agent holds coal; the furnace does) | E | code | open (left as is by decision 2026-12-07) | the recipe text induces the coal hunts | |
| 19 | `untested_belief` | Instruct agents to test cheap assumptions | P | prompt text | proposed | separate condition only | |
| 20 | `stale_secondhand_info` | Numeric inventory query answered from game state ("how many gold_ingot does Kate have?" -> 0) | H | code | proposed | replaces relayed and remembered claims with the current fact | |
| 21 | `stale_secondhand_info` | Shared team inventory (see budget_waste) | H | code | proposed | one current record instead of each agent's outdated picture | |
| 22 | `phantom_underground` | Perception: report whether the agent can see the sky or is on the world surface | H | code | proposed | agents without vision read y=-60 as underground; a sighted player would see the sky | |
| 23 | `trusts_intent_over_result` | Give results report exactly what arrived (done 2026-12-01, "Failed to give ... you picked 6 back up") | H | code | done 2026-12-01 | the result is true now; the remaining failure is the agent not reading it | |
| 24 | `trusts_intent_over_result` | Inventory changes shown in the next turn's context | H | code | proposed | makes the current count visible without a command | |
| 25 | `false_claim` | Numeric inventory query and shared inventory (see stale_secondhand_info) | H | code | proposed | claims about others can be checked against the game state | |
| 26 | `tool_misread` | Clarify the !collectBlocks and !placeHere descriptions (mines blocks in the world; places at your own position) | P | prompt text | proposed | changes the text agents read; the current text is not false, so this is a separate condition | |
| 27 | `no_verification` | Placement and give results carry their verification (blueprint match, received count) | H | code | partly done (gives 2026-12-01) | verification by default instead of by choice | |
| 28 | `partial_resolution` | Typed requests: one item per request, each answered agree or refuse and tracked until done | H | code | proposed | multi-item requests are fully answered only 14 of 36 times | |
| 29 | `turned_away_resend` | Deliver messages once the receiver is free instead of turning them away | H | code | proposed | 26-52% of questions and requests bounce off busy agents; 50-87% are re-sent | |
| 30 | `turned_away_resend` | Tell the sender when the queued message was delivered and read | H | code | proposed | removes the reason to re-send | |
| 31 | `ask_instead_of_track` | Numeric inventory query and shared inventory (see stale_secondhand_info) | H | code | proposed | 'do you have X' questions are 11-23% of all messages | |
| 32 | `waiting` | !stay results say what changed while waiting (messages received, inventory changes) | H | code | proposed | Haiku waits 1,049 times; it should at least learn when the wait was pointless | |
| 33 | `multi_command` | When a reply contains several commands, tell the agent which ran and which were ignored | H | code | proposed | the docs say trailing commands are ignored, but the agent is never told it happened (94 Grok gives lost) | |
| 34 | `multi_command` | Run the commands in order | E | code | proposed | changes the action model; separate condition | |
| 35 | `self_retraction` | Same feedback as multi_command: the agent is told the command before "wait no" ran | H | code | proposed | Grok retracts in prose while the command still runs | |
| 36 | `crowding` | Task claiming (see no_single_owner) | E | code | proposed | six agents on the same cells | |
| 37 | `crowding` | Mode fixes for crowds (elbow room back-off, mode thrash) | H | code | done 2026-12-01 | the harness side of crowding | |
| 38 | `lost_history` | Structured memory of facts that matter here (who holds what, open requests, agreements) | H | code | proposed | free-text memory summaries drop or contradict what was said | |
| 39 | `ignored_input` | Delivery guarantee plus open-request tracking (see turned_away_resend, hoarding) | H | code | proposed | many 'ignored' requests were never delivered or were answered in another conversation | |
| 40 | `chatter` | Gate messages by expected value (Gated Coordination, 2026: success 21.5% -> 32.8% on Mindcraft, messages 78 -> 11) | E | LLM (extra model calls) | proposed | fewer messages gave better results on the same stack | |
| 41 | `step_repetition` | Results say how often the same command with the same arguments already failed (see futile_search) | H | code | proposed | true history lost from context | |
| 42 | `reasoning_action_mismatch` | The next turn shows which command actually ran (see multi_command) | H | code | proposed | agents describe one action and run another | |
| 43 | `task_derailment` | Periodic progress check (see futile_search) | P | prompt text + LLM (extra model calls) | proposed | separate condition | |
| 44 | `over_constraint` | No harness fix identified | P | prompt text | proposed | a self-imposed rule; only instructions would change it | |
| 45 | `invented_api` | Lint errors list the closest existing functions ("world.getBlockAt does not exist; did you mean world.getNearestBlock?") | H | code | proposed | lint errors already reach the model; naming the real functions is true information from the docs | |
| 46 | `assumed_layout` | Placement results say whether each block matches the blueprint (see misplacement) | H | code | proposed | wrong layouts surface immediately | |

## Harness and interface issues (not agent failure modes)

Problems in the harness, the command interface or what agents can perceive, found during profiling. Same marking: approve / reject / change.

| # | issue | evidence | fix | type | status | approve / reject / change |
|---|---|---|---|---|---|---|
| H1 | !endConversation is blocked in these tasks (tasks.js:294), yet the task goal text tells agents to use it ("You can even end current conversation with any agent using endConversation command", tasks.js:332-350) and the automatic busy reply contains !endConversation("<name>") | 46 attempts that failed with "does not exist" (Haiku 30, Grok 8, GPT-6-luna 6, DeepSeek 2) | Make the instructions consistent: unblock the command, or remove the sentence from the task text and the command from the automatic reply | H | proposed |  |
| H2 | A reply being generated is thrown away when a newer message arrives; slower models lose more | share of tokens in discarded replies: GPT-6-luna 13.9% (701 replies), DeepSeek 5.7%, Grok 4.1%, Haiku 3.5% | Finish and deliver the reply, then handle the newer message (queue it) | H | proposed |  |
| H3 | Starting a conversation with the agent you are already talking to delivers the request twice | 4.5% of delivered messages | Deliver it once | H | proposed |  |
| H4 | Text glued to "!" ("Great!Thanks") is read as the first command; it fails and the real command after it never runs | rare (e.g. DeepSeek !statsAlright) | Treat only existing command names as commands when finding the first command | H | proposed |  |
| H5 | Questions and requests to an agent busy in another conversation are turned away | 26-52% of questions and requests; 50-87% re-sent within 2 min | Deliver once the receiver is free (see turned_away_resend) | H | proposed |  |
| H6 | Several commands in one reply: only the first runs, silently | Grok 652 replies, 735 commands dropped (136 gives) | Clearer wording in the command docs + tell the agent which commands did not run | H + doc | approved 2026-12-07; staged, applied after the overnight batch | approved |
| H7 | !placeHere places at the agent's own position; read as placing at a chosen spot | 53 of Haiku's 92 misplacements | Clearer command description (a fact about the interface) | doc | proposed |  |
| H8 | !collectBlocks used to pick up dropped items (it mines blocks) | Haiku 10 times | Clearer command description | doc | proposed |  |
| H9 | skills.placeBlock documented as failing when a block is in the way; the code breaks that block | GPT-6-luna flower-6 code destroyed correct blocks | Make the documentation match the code | H | open |  |
| H10 | Agents read the superflat surface (y=-60) as underground | !goToSurface: DeepSeek 45, Grok 34 | Report whether the agent can see the sky (perception) | H | proposed |  |
| H11 | Agents search for trees, sand or ore the flat world does not have (a player would see the empty world) | failed searches: Haiku 522, DeepSeek 516 | Perception summary of the surroundings | H | proposed |  |
| H12 | !smeltItem / !clearFurnace move the furnace's remaining fuel into the agent's inventory | several cooking runs | Leave the fuel in the furnace | H | open |  |
| H13 | About half of build hand-overs fail because a bystander's item-collecting mode picks up the dropped items | 14 of 29 and 35 of 66 gives (GPT-6-luna church runs) | Give straight into the receiver's inventory | E | proposed |  |
| H14 | Before running agent-written code the harness appends an interrupt check after every line ending in ';' (coder.js:203, original Mindcraft). A brace-less if/else then attaches its else to the inserted check, so the else-branch runs almost always: both branches execute, and successful placements are also reported as failed | code files with a broken if/else: Haiku 42 of 401 (10%), GPT-6-luna 19 of 493 (4%), Grok 1, DeepSeek 0; GPT-6-luna flower-3 overwrote all 10 brown cells (agents.log:704; action-code/1.js lines 9-10) | Insert the interrupt checks without changing the code's meaning (skip lines followed by else, or instrument the syntax tree) | H | proposed |  |
| H15 | A failed give leaves the items on the ground, where Minecraft deletes them after 5 minutes; agents only pick items up while idle and the model has no pickup command, so a busy receiver never gets them | Haiku flower-6: 10 orange wool lost this way made 100% impossible (agents.log:7291, :7359, :7827) | Give straight into the receiver's inventory (see H13), or pick the items back up automatically when a give fails | H/E | proposed |  |
| H16 | !goToCoordinates reports "You have reached" the target when the bot is only within a few blocks of it | Haiku flower-3: Bob then used !placeHere believing he stood on the target cell; the block went to level 1 (agents.log:9039, :9052, :9064) | Report the actual position and the distance to the target | H | proposed |  |
| H17 | !collectBlocks cannot target one block and does not say which blocks it broke | Haiku flower-3: mined a correct block while trying to remove a stray one (agents.log:9085, :9097) | Report the coordinates of the blocks broken (and whether they were blueprint blocks) | H | proposed |  |
| H18 | !checkBlueprintLevel(0) cannot show stray blocks placed on the level above | Haiku flower-3/flower-6: stray blocks on level 1 stayed unnoticed (5 in flower-3) | Have the level check also report blocks placed outside the blueprint levels being checked | H | proposed |  |
