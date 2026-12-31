# Everything we had to fix along the way

Written 2026-12-14, before the older batches are archived. Not yet in this list: the open bugs (H19–H24 and the proposed fixes), which are in [failures_and_fixes.md](failures_and_fixes.md).

**How the list was built:**
- every `Research fix` comment in `src/`;
- the commit `882a3fa` (2026-12-02), which contains all fixes up to that day;
- the uncommitted changes since then (`git diff src/`);
- the `_invalid_*`, `_crashed_*` and `_cancelled_*` folders in `research/results/`.

**Dates are approximate.** "By Dec 2" means the fix is in commit 882a3fa. Some of those fixes were already in place for the Nov 30 and Dec 1 batches, but the record does not show which.

## Which batches ran on which harness

| Harness version | Batches | Fixes in place |
|---|---|---|
| original (no hash) | hard3-20261130, hard3x6-20261201 | part of the "by Dec 2" list; logs lack Haiku latencies and the busy auto-reply marker |
| db9ea6ac843b | hard3-20261202, hard3x6-20261202 | everything "by Dec 2" |
| 09def9f50aa1 | hard2.0-cooking, hard2.0x2-cooking, hard2.0-crafting, hard2.0x2-crafting (Dec 7) | + the Dec 7 fixes |
| 9f5bce954569 (latest) | hard2.1-20261208, hard2.1x2-20261208 | + the Dec 8 fix |

The Dec 7 and Dec 8 fixes are committed as `9661985` (2026-12-14); that commit is exactly harness 9f5bce954569.

## A. Harness behaviour

Each fix makes the harness behave correctly or report the truth. None gives the agents a strategy.

### Messages and conversations (by Dec 2)

| # | What was wrong | What we changed | Where |
|---|---|---|---|
| 1 | The busy reply ("I'm talking to someone else") was dropped without a trace when the agent had earlier left the conversation | Sent directly, always delivered | `conversation.js:218` |
| 2 | A message not answered at once (both agents busy) was never answered | Queued and answered when the agent is idle | `conversation.js:324` |
| 3 | The wait for a reply doubled without limit (30 s, 60 s … 960 s), leaving agents idle for minutes | Capped | `conversation.js:109` |
| 4 | A lost message gave the sender no sign; it waited for a reply | The sender is told the message was not delivered | `mindserver.js:212`, `conversation.js:62` |
| 5 | The not-delivered notice told agents to use `!endConversation` first, a command these tasks block | Says to use `!startConversation` alone | `conversation.js:62` |
| 6 | A reply to the self-prompt addressed to a teammate ("Sam, you around?") went only to public chat; the teammate never got it | Same not-delivered notice | `agent.js:453` |
| 7 | Right after a notice telling the agent to use `!startConversation`, that command warned "You are already in conversation… Don't use this command" | No warning right after a notice | `actions.js:418` |

### Agent process and connection (by Dec 2)

| # | What was wrong | What we changed | Where |
|---|---|---|---|
| 8 | A busy agent process (e.g. a long block search) missed socket.io pings, was dropped after 20 s, and restarted, losing its action | Longer ping timeout for frozen agents | `mindserver.js:51` |
| 9 | The agent restarted itself on any disconnect | Waits up to 60 s for socket.io to reconnect, then re-registers | `mindserver_proxy.js:38` |
| 10 | An unhandled promise rejection in model-written code crashed the agent | Caught and reported | `init_agent.js:41` |
| 11 | Chat text with a control character or `§` got the bot kicked from the server | Those characters are removed | `mcdata.js:70` |

### Model-written code, `!newAction` (by Dec 2)

| # | What was wrong | What we changed | Where |
|---|---|---|---|
| 12 | The code was everything between the first and last code fence, so prose between blocks broke it | The first fenced block only | `coder.js:12` |
| 13 | Code that did not compile threw before the lint step; the model never saw the error | The error is returned to the model, which retries | `coder.js:106`, `coder.js:235` |
| 14 | A `!newAction` still waiting for the model could not be stopped, and modes treated it as busy | It can be abandoned; modes don't wait for it | `coder.js:57`, `action_manager.js:60`, `modes.js:103` |

### Actions and modes (by Dec 2; crowd fixes Dec 1)

| # | What was wrong | What we changed | Where |
|---|---|---|---|
| 15 | `!givePlayer` reported the first pickup of any item by anyone within 3 s, so a bystander's pickup counted as delivered | Reports what the receiver actually got, and who picked the items up when they went astray | `skills.js:1221` |
| 16 | Furnace items went missing: early returns left the furnace window open, so taken items never synced to the inventory | Window closed and synced; result reports what reached the inventory | `skills.js:185`, `:235`, `:269`, `:305`, `:360` |
| 17 | A successful smelt restarted the agent ("Safely restarting to update inventory") | No restart | `actions.js:286` |
| 18 | `!collectBlocks` and the pathfinder kept running after an interrupt; the refused stop restarted the agent | They stop when interrupted | `agent.js:261`, `skills.js:586`, `skills.js:679` |
| 19 | Mode thrash: modes grabbed the action slot while a command waited for it, so commands starved | A waiting command holds off new modes and is woken as soon as the action ends | `action_manager.js:16–144`, `modes.js:434` |
| 20 | Elbow-room thrash: in a crowd, the bot kept retrying to step away | Retries back off | `modes.js:252` |
| 21 | The crafting plan took the first recipe variant whatever the agent held (since 1.21.5 often a newer one: cake → brown egg, sugar → honey bottle) | Picks the variant whose ingredients the agent holds most of. Not finished: see H23 in failures_and_fixes.md | `mcdata.js:496` |

### Tasks and scoring (by Dec 2)

| # | What was wrong | What we changed | Where |
|---|---|---|---|
| 22 | A torch or sign placed against a wall is a different block (`wall_torch`) and scored as wrong | It counts as its blueprint block; the final score is logged | `construction_tasks.js:3` |
| 23 | `!checkBlueprintLevel` with a level the blueprint lacks threw an error and killed the command | Returns an error result | `construction_tasks.js:94`, `commands/index.js:235` |
| 24 | The MindServer sends agent objects, but the task code expected names | Converted to names | `tasks.js:305` |
| 25 | The goal was set through the command parser, which rejects text with double quotes | Set directly | `tasks.js:408` |
| 26 | The goal (which starts self-prompting) was set seconds before the task inventory arrived; every agent's first turns saw an empty inventory | Set after the inventory is in place | `tasks.js:485`, `agent.js:150` |
| 27 | Cooking tasks gave the furnace its fuel with pre-1.20.5 item syntax (`Count:64b`), which no longer works | `count:64` | `cooking_tasks.js:350` |

### Model providers

| # | When | What was wrong | What we changed | Where |
|---|---|---|---|---|
| 28 | Dec 2 | Foundry rate limits: Azure's `retry-after-ms` (~2 s) is shorter than the token window, so retries kept failing and runs were lost | Patient 429 retries; the wait is recorded per call | `foundry.js:9` |
| 29 | Dec 7 | A failed model call returned "My brain disconnected, try again.", which the agent then said to teammates as its own words | Empty response; nothing is sent | `foundry.js:182`, `claude.js:81` |
| 30 | Dec 7 | An empty Claude reply became "No response from Claude.", also said to teammates | Empty response | `claude.js:71` |
| 31 | Dec 7 | A history ending with the agent's own message was read as assistant prefill; Haiku 5.5 rejects that (400) and the turn was lost | A user filler closes the history | `claude.js:24` |

### Fixes after Dec 2

| # | Date | What was wrong | What we changed | Where |
|---|---|---|---|---|
| 32 | Dec 7 | `!collectBlocks` said "Collected 6 glass_pane" for blocks that drop nothing; kills said "Picked up 0 items" while drops arrived | Results report what reached the inventory ("Broke 6 glass_pane; received nothing") | `skills.js:368`, `:663`, `:712` |
| 33 | Dec 7 | A failed memory-summary call wiped the agent's memory, replacing it with error text | The previous memory is kept | `history.js:36` |
| 34 | Dec 8 | With several commands in one reply only the first ran, and the agent was never told (Grok: 735 commands dropped, 136 of them gives) | Command docs say so plainly; the result names the commands that did not run | `agent.js:369`, `commands/index.js:177`, command docs |

## B. Logging and measurement

These make the logs complete; they don't change what agents experience.

| # | What was missing | What we changed | From |
|---|---|---|---|
| 35 | Log lines had no time | ISO timestamp on every console line (`log_prefix.js`) | by Nov 30 |
| 36 | No per-call token record; failed calls missing | One JSONL line per model call, with tokens, latency, call kind (conversation, code, memory, …) and failed calls (`claude.js`, `foundry.js`, `usage_context.js`) | by Nov 30; Haiku latency from Dec 2 |
| 37 | No record of world changes | Block, inventory, position and container events (`research_log.js`), and one record per action (`actions.jsonl`) | by Nov 30 |
| 38 | Busy auto-replies looked like model messages | Marked `(auto)` | Dec 2 |

## C. Run infrastructure: runs we had to throw out

All in the Nov 24–25 pilots. These runs are kept in `research/results/_*` folders and excluded from every number.

| Problem | Runs | What we changed |
|---|---|---|
| Foundry rate limits (429) | 7 | Patient retries (#28) |
| Foundry connection failures | 3 | Excluded; fix not recorded |
| Other API errors | 5 | Excluded; failed calls are now logged (#36) |
| Content filter degraded the replies | 1 | Excluded; fix not recorded |
| Harness crashed | 2 | Excluded; cause not recorded (#8–#10 fixed the known crash paths) |
| Mac went to sleep mid-run | 7 | Runs keep the Mac awake (`caffeinate` in `run_sequence.mjs`); overnight runs are checked for sleep events |
| Agent profiles contained strategy hints | 4 | Neutral profiles (`research/profiles/*.json`); the rule that agents get no strategy |
| Script edited while runs were going | 2 | Rule: don't modify `src/` while a batch runs |
| Same run launched twice | 8 | Excluded; fix not recorded |
| Two runs collided on one slot | 1 | Excluded; fix not recorded |
| Cake task impossible as defined | 5 | Excluded; fix not recorded (the hard2.0 cake tasks pass, 31 of 32 runs) |
| Runs cancelled for a deadline | 2 | Excluded (not a bug) |
| Older church setups (blocked blueprint, author list not used) | – | Excluded |
