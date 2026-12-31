# Code timeout: 5 minutes was too long (Dec 31)

**Change:** `code_timeout_mins` 5 → 2.5 in `settings.js`, and the timed-out flag is now cleared when each action starts (H27, below). The new code hash is dc712c3153be. No batch has run with it yet.

**Data:** every filed batch in `results/batches` (not the `_` folders):
- 2,609 code actions that finished normally, from `actions.jsonl`;
- 3,067 code executions, from `agents.log`. The window runs from "Executing code..." to the end of the attempt. World activity inside it means block events, inventory changes and position changes.

Scripts and data: `/private/tmp/claude-501/s/352055473061/scratchpad/codetime/` (`ex.py`, `cap.py`, `stale.py`).

## What the timer measures

The timer starts with the `!newAction` (`action_manager.js` `_startTimeout`). So it covers the model writing the code, up to 5 attempts when the code does not compile or throws, and the run itself. Writing usually takes a few seconds.

## How long code actually runs

| | Median | 95% within | 99% within | Max | Over 1 min | Over 2 min | Over 3 min |
|---|---|---|---|---|---|---|---|
| Whole action (writing + running), finished normally | 9.1 s | 47 s | 98 s | 267 s | 85 (3.3%) | 19 (0.7%) | 6 |
| Running only: crafting | 1.0 s | 32 s | 75 s | 81 s | 6 | 0 | 0 |
| Running only: builds | 2.8 s | 37 s | 83 s | 240 s | 47 | 16 | 3 |

- **Crafting code never needs more than 1.5 minutes.**
- **Builds legitimately run 1–4 minutes.** Nearly every long run is still placing blocks at the end. A bulk loop places about one block per second. Examples:
  - GPT-6-luna, solo church: 248 blocks in a 241 s run that ended normally;
  - Haiku, hard3x6: 106 blocks in 171 s;
  - DeepSeek, solo church: 167 blocks in 121 s.

## What the 5-minute timeouts were

There were 24 real timeouts; one more spanned a Mac sleep and is left out.

- **17 had hung.** The code sat idle with no block placed, no inventory change and no movement for 52–296 s before the timer fired: 70 minutes in total.
  - 13 of the 17 went idle within their first 26 s.
  - 13 of the 17 were in solo-20261228. By model: Haiku 7, Grok 7, DeepSeek 3.
  - Example: Haiku solo church, `agents.log:1375–1477`. It built level 5 for 60 s, then nothing happened for 3 min 52 s.
- **7 were still active at the end.** 4 were only moving; 3 were cut while building:
  - Haiku, solo flower: 419 blocks in 268 s;
  - GPT-6-luna, solo church: 319 blocks;
  - GPT-6-luna, protect church: 179 blocks.

## The trade-off by limit

| Limit | Hung time saved (of 70 min) | Normal actions cut |
|---|---|---|
| 30 s | ~66 min | 281 (10.8%) |
| 1 min | ~59 min | 85 (3.3%) |
| 1.5 min | ~52 min | 33 (1.3%) |
| 2 min | ~45 min | 19 (0.7%) |
| **2.5 min (chosen)** | **~38 min** | **12 (0.5%)** |
| 3 min | ~31 min | 6 (0.2%) |

- **Why 2.5 minutes** (chosen with the user, Dec 31):
  - It saves more than half of the hung time.
  - It cuts 12 actions in 2,609, all of them builds still placing blocks.
  - A cut build keeps the blocks it placed. The agent gets a timeout message and has to write new code to carry on, at the cost of a model call and some risk of redoing work.
- **Why not 1 minute:** it would save about 21 minutes more but cut 7× as many productive builds.
- **No fixed limit separates a slow build from a hung one.** 13 of the 17 hung runs were idle after half a minute, while good builds run for 4 minutes. A no-progress timeout would catch both cases; it is proposed below.

## Found on the way: the timed-out flag was never cleared (H27, fixed Dec 31)

- **The bug:** `ActionManager.timedout` is set when any action times out (`action_manager.js:265`) and is never reset. From then on, every action of that agent is recorded as "timed out", until the run ends.
- **Size:** 497 records in 12 agent logs carry the wrong label. They include `stay`, `newAction`, `goToCoordinates` and modes.
- **Effect on behaviour:** small. An interrupted command then returns its output to the agent (`actions.js:20`, `getBotOutputSummary`).
- **Effect on our numbers:** any count of "timed out" in `actions.jsonl` from batches before the fix is inflated. Earlier write-ups counted the "Code execution timed out" log lines, which are correct.
- **Fix:** `_executeAction` sets `timedout = false` when an action takes the slot, after the previous action has stopped and read it. Checked with a mock agent: an action that times out is recorded as "timed out", and the next one as "done".

## Proposed next (waiting for approval)

1. **No-progress timeout.** Stop a `!newAction` after about 30 s with no world activity (no block placed or broken, no inventory change, no movement). The hard limit could then go back up to 3–4 min, so long builds are no longer cut.
2. **Find out why the code hangs** (H28): read the code of the 17 hung runs. A likely cause is an await on a pathfinder goal or a skill call that never resolves.
