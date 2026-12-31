# Project folder

The working record of this research project: what is left to do, what has been done and found, and the two deliverables.

| File | What it holds | Status |
|---|---|---|
| [todo.md](todo.md) | Open tasks and decisions waiting for approval | live |
| [progress.md](progress.md) | Batches run so far, their results, cost and time, and what they show | live; updated after each batch |
| [failures_and_fixes.md](failures_and_fixes.md) | Failure profiles found in the batches, and the fix tracker (every proposed fix with its status) | live |
| [fix_history.md](fix_history.md) | Everything fixed so far, and which batches ran on which harness version | done up to Dec 8 |
| `paper/` | Research paper | not started |
| `poster/` | Poster | not started |

The paper and the poster are the two outputs this project must produce. Everything else exists to feed them.

## Rules that hold for the whole project

- **Agents get no strategy.** Harness fixes may only make the harness correct or truthful. Anything that tells agents how to play is a separate experimental condition, never the baseline.
- **Build nothing before approval.** Fixes, metrics and features are proposed as lists and built only after approval.
- **Report cost and time with every result:** milestones, latency and wait share, tokens, cached share and cost.
- **Models:** GPT-6-luna, Grok and DeepSeek run on the Foundry resource casian-5306-resource (Sponsorship subscription), never prod. Haiku 5.5 runs on the Anthropic API. Judges stay on Opus 5.5 and have not been run on these batches yet.
- **Running batches:** don't modify `src/` while a batch runs, and don't restart the main dashboard (port 8099).

## Where the raw material is

- Run results: `research/results/batches/<batch>/<run>/` for the batches in use (hard2.x, Dec 7–8). Older runs are in `research/results/_archive/` (see its README).
- Detailed analyses:
  - `analysis/experiment_verify_20261215.md`: prompt experiment against "acting on stale or untested claims" (results, tokens, time, success);
  - `analysis/failure_modes.md`: four failure modes. Loops, write after write and acting on stale or untested claims are measured over all 272 good-harness runs (scripts `research/profiling/failure_analysis*.py`); disobeying tool instructions (`!placeHere` used to build, against its description) over the 16 build runs of 2026-12-16 (`research/profiling/tool_instructions*.py`, four figures);
  - `analysis/communication_channel.md`: failure modes of the one-conversation-at-a-time channel (refusals, phantom busy, preemption, lost messages, call overhead) over the same 272 runs, and the alternatives (scripts `research/profiling/comm_channel_*.py`). Section 7 holds the channel experiments of Dec 15–16 (inbox, inbox + queueing, combined condition), with results per model, time and tokens;
  - `analysis/lead_experiment.md`: prompt experiment with jill as team lead, 3 and 6 agents;
  - `analysis/construction_behavior.md`: two build tasks (flower, church), plain baseline against the combined condition, one run per model: how the team's behaviour changed;
  - `research/profiling/run_reports/`: one report per run (first repeat of each batch, task and model; 120 runs), with an index and failure-mode counts in its README;
  - `research/profiling/batch_failures/`: one failure report per batch;
  - `research/profiling/dec02/`: failure-mode catalogue with evidence for the Dec 2 batches;
  - `research/profiling/lit_*.md`: literature failure modes.
- Dashboard: `research/dashboard/` (`parse.mjs` computes every run's numbers).
