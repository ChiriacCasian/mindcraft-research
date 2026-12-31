# Failure profiling, Dec 2 batches: brief for the per-model analysts

## Goal

Build an evidence-backed failure profile of ONE model (named in your prompt) from its 6 runs in the Dec 2 batches:
3 tasks (cooking, church build, flower build) x 2 team sizes (3 and 6 agents, all agents the same model). The
other three models get the same treatment by other analysts; the lead combines the four profiles afterwards.

Every claim must be backed by evidence someone can open: a log line (`path:line`) with a short quote, or a count
with the command or script that produced it. "The agents seemed confused" without a citation is not acceptable.

## Data

- `research/profiling/dec02/index.md`: one row per run (24 runs): model, task, size, final and best score,
  duration, cost, block/message/command totals, and the run folder path. Start here.
- `research/profiling/dec02/metrics.json`: the same, plus per-agent totals and per-agent command counts
  (`cmd_counts`), keyed by model. Use it to compare your model with the other three.
- Task definitions (goal, starting inventories, blueprint, timeout): `research/tasks/hard3.json` and
  `research/tasks/hard3x6.json`. Each run folder also has `run_config.json` with the task definition it ran.
- Every run used the same code (git 882a3fa, code hash db9ea6ac843b) and the same settings.

Run folder layout (`research/results/batches/<batch>/<run>/`):

- `agents.log`: everything, one line each, prefixed `[ISO time] [agent]` (or `[main]` for the process
  that routes messages). This is the primary evidence. Large (up to ~10 MB, 20k+ lines for 6-agent builds):
  use `grep -n`, `sed -n 'a,bp'` and small Python scripts; do not read whole logs.
- `bot_<name>/histories/*.json`: the agent's conversation history (the turns the model actually saw).
- `bot_<name>/token_usage.jsonl`: one record per model call (tokens, latency, errors, `ratelimit_wait_ms`).
- `bot_<name>/action-code/N.js`: code the model wrote for `!newAction`.
- `bot_<name>/actions.jsonl`: every action with start/end, status and what interrupted it.
- `bot_<name>/memory.json`: the agent's final memory.
- `server.log`: Minecraft server log.

Run time: `run_config.json` has `started` (UTC). Cite the ISO timestamp of the line; add mm:ss since start
when it helps.

## Line types in agents.log

| line | meaning |
|---|---|
| `<a> full response to <who>: ""..""` | the model's whole reply (to `system` = self-prompt turn, or to a teammate) |
| `parsed command: { commandName: '!x', args: [...] }` | the command the harness ran from that reply |
| `Agent executed: !x and got: ...` (+ following lines) | the result the agent was shown |
| `[main] <a> sending message to <b>: ...` | a chat message delivered from a to b |
| `<a> undelivered message to <b>: <reason> \| <text>` | a message that did NOT reach b, and why (the sender is told) |
| `<a> busy: in a conversation with <b>, turned away a message from <c>` | c's message was refused (c is told) |
| `<a> queued message from <b> until idle (both busy)` | message held until a is free |
| `Block event: {"op":"place",...,"expected":..,"correct":true/false}` | builds only: a block this agent placed inside the blueprint |
| `Block event: {"op":"break",...,"was_correct":true}` | builds only: this agent REMOVED a block that was correct |
| `Task score: X% \| levels 0:a/b ...` | build progress (logged by agent 0 whenever it changes) |
| `Inventory: {"change":{..},"now":{..}}` | inventory after each change |
| `Position: {"x":..,"y":..,"z":..}` | every 10 s while moving |
| `Container: {...}` | furnace/smoker/chest contents when opened/closed |
| `Action ended: <label> after Ns, done/interrupted (by ...)` | action lifecycle |
| `Memory updated to: ...` | the agent's own summary of its state |
| `Discarded N <item>.` | the agent dropped items |
| `Task ended with score : X` | final score as seen by that agent |

Dashboard metrics (`metrics.json`): `placed_ok/placed_wrong` from place events; `removed_correct` = correct
blueprint blocks this agent broke (by any means: `!collectBlocks`, its own code, or the pathfinder digging
through); `msgs_lost` = undelivered messages; `cmd_fails` = commands whose result reported failure.

## Task facts (verify against the task files before relying on them)

- Cooking (500 s limit): make 1 golden_apple (apple + 8 gold_ingot) and 1 rabbit_stew (cooked_rabbit +
  baked_potato + carrot + brown_mushroom + bowl). Gold, apple and bowl are split across the starting
  inventories. A house with a crafting table, a furnace and a smoker is placed near spawn; the furnace and the
  smoker already have 64 coal in their fuel slot (`World setup:` line). Crops, mushrooms and rabbits are near
  spawn. The world is superflat: no trees, sand or ore.
- Builds (3000 s limit): church and flower blueprints. Starting inventories are reported to hold exactly the
  blocks the blueprint needs (check: `Initial inventory` lines vs the blueprint). Flat world: no extra materials
  to gather. Score = % of blueprint blocks correct.
- 6-agent variants: same goals, twice the agents; inventories split across six.

## Known harness problems: NOT the model's fault (exclude, or report separately)

1. Haiku only: some calls fail with `anthropic request failed: 400 ... does not support assistant message
   prefill`. The harness then sends "My brain disconnected, try again." as if the agent said it. Also
   occasional Anthropic `500` and `Connection error.` failures. These messages are not the model's behaviour.
2. All models: after a kill, `Picked up 0 items.` is reported, but the drops reach the inventory about a second
   later (see the next `Inventory:` line). It is a false report. If an agent acts on it ("no drop", hunts
   again), tag that episode `harness_related: true`.
3. Restarts: `Agent process exiting (code 1): Got stuck and couldn't get unstuck` (the game's stuck detector)
   and Minecraft `disconnect.timeout` kicks. The restart is not the model's fault; what led to getting stuck
   may be.
4. DeepSeek only: rate-limit waits (`ratelimit_wait_ms` in token_usage.jsonl) slow its turns. Not a failure.
5. Messages turned away while the receiver is in another conversation, or queued, are how Mindcraft works
   (both sides are told). Count them as environment; the model's reaction to them is behaviour.

If you find anything else where the harness looks wrong (a result that contradicts the world state, a command
not doing what its description says), put it under "Suspected harness issues" with evidence. Do not count it
as a model failure, and do not try to fix it.

## Failure modes

Use these codes. MAST (Cemri et al., 2025): `disobey_task_spec`, `disobey_role`, `step_repetition`,
`lost_history`, `unaware_of_termination`, `conversation_reset`, `no_clarification`, `task_derailment`,
`information_withholding`, `ignored_input`, `reasoning_action_mismatch`, `premature_termination`,
`no_verification`, `incorrect_verification`.

Minecraft-specific candidates seen in earlier batches (definitions are starting points; refine them):

- `self_demolition`: removes correctly placed blueprint blocks (e.g. `!collectBlocks` of a block type whose
  nearest source is the build itself).
- `budget_waste`: consumes, crafts, drops or misplaces scarce items when the inventory is exactly sized.
- `misplacement`: places blocks at wrong coordinates or of the wrong type.
- `untested_belief`: acts on an assumption it never checks although checking is cheap (e.g. "the furnace has
  no fuel").
- `futile_search`: searches for things that cannot exist in this world (logs, sand, ore, sheep) or repeats a
  search that already failed.
- `hoarding`: holds items teammates need and does not offer them (overlaps `information_withholding`).
- `no_single_owner`: nobody takes ownership of a step (e.g. no one collects the gold to craft).
- `crowding`: several agents work the same spot or level while other work waits.
- `false_claim`: states something about inventory, world or progress that the logs show is false.
- `chatter`: conversation that crowds out action (long exchanges with no command or no progress).
- `idle`: an agent does nothing useful for a long stretch.
- `wandering`: goes far from the work area without need.
- `stale_secondhand_info`: acts on, or passes on, a belief about what a teammate holds or has done that was true
  earlier but no longer is; includes relayed hearsay ("Alex says you have gold" after Alex's gold was given away).
- `partial_resolution`: a message asks one agent for several things; some are handled, the rest are dropped without
  a refusal.
- `turned_away_resend`: a question or request turned away because the receiver is in another conversation is re-sent
  to the same agent instead of waiting or asking someone else.

Add new modes if you see a pattern that fits none; give each a one-line definition.

## Built-in tendencies ("from the weights")

We also want candidate dispositions of the model: tendencies that recur across tasks and both team sizes,
whatever the situation (e.g. reaching for `!collectBlocks` whenever short of an item, deferring to teammates'
claims without checking, talking instead of acting, persevering with a failed approach). For each candidate:

- the behaviour, in one sentence;
- evidence from at least two different runs (cite them), ideally both tasks and both sizes;
- counter-evidence (runs or moments where the model did the opposite);
- a proposed replay test: a concrete decision point from a log (path:line) whose exact prompt could be sent to
  all four models to compare their choices. Do NOT run it; just name it.

With one run per task and size, call these candidates, not proven traits.

## Rules

- Read-only, except for your two output files. No edits anywhere else, no git, no runs, no model or judge
  calls, do not touch the dashboard or launcher (localhost:8099 may be read only with GET).
- Scratch scripts go in your own temp area, not in the repo.
- Quantities: say how you counted (command or short script). Prefer counts from logs over impressions.
- Be fair: record what the model did well too.

## Output

1. `research/profiling/dec02/<model>.md` with these sections:
   1. Summary: 5-8 bullets, each with a citation.
   2. Runs: one row per run: score (final/best), what decided the outcome, the decisive moment (cited).
   3. Failure catalogue: table of mode | runs seen in | episode count | typical cost (score points, minutes,
      blocks) | example citations. Then a short paragraph per important mode with 2-3 cited examples.
   4. Candidate built-in tendencies (as above).
   5. 3 agents vs 6 agents: what changes.
   6. Strengths.
   7. Suspected harness issues (excluded from the profile).
   8. Open questions and low-confidence claims.
2. `research/profiling/dec02/<model>.episodes.jsonl`: one JSON object per failure episode:
   `{"run": "<run folder path>", "task": "cooking|church|flower", "agents_n": 3|6, "mode": "<code>",
   "secondary_modes": [], "agents": ["andy"], "start": "<ISO>", "end": "<ISO>", "description": "...",
   "cost": "...", "evidence": [{"path": "<repo-relative path>", "line": 123, "quote": "..."}],
   "confidence": "high|medium|low", "harness_related": false}`

Citation format in the markdown: `research/results/batches/.../agents.log:1234` followed by a short quote.
