# To do

Last updated 2026-12-15. Items marked **approval** wait for a decision. Nothing is built before it is approved.

## Now

- [ ] Rescope `progress.md` and `failures_and_fixes.md` to the batches on the current harness. Recommendation: the six hard2.x batches of Dec 7–8. The older batches move to a short "earlier harness" section.
- [x] Archive the older batches (2026-12-14). They are in `research/results/_archive/`: the four hard3 batches, the 46 November pilots, the Dec 1 smoke runs, the harness test and the old logs.
- [ ] Move `progress_stats.mjs` from the scratchpad into the repo so the progress numbers can be rebuilt.

- [ ] Fold the 120 run reports (`research/profiling/run_reports/`) into `failures_and_fixes.md`: failure profiles from the good-harness batches only, with the fatal modes and the harness share.
- [ ] Spot-check a sample of run reports against the logs (the analysts' cause labels, especially "harness" and "both", are not yet verified).
- [x] Failure-mode analysis over all 272 good-harness runs: loops, write after write, acting on stale or untested claims (`analysis/failure_modes.md`, 2026-12-15; phantom requirement and failed hand-overs dropped as separate modes).
- [ ] Spot-check about 10 WAW events and 10 ask loops against the logs (only 2 WAW events read so far).
- [x] Experiment `verify-claims-beliefs` on hard2.0x2 cooking and crafting (`analysis/experiment_verify_20261215.md`): the mode nearly gone, success 57% → 44%, cost +12%.
- [ ] **approval** Fresh baseline of hard2.0x2 cooking and crafting on the current harness (88 runs, about $18, about 3 h), to separate the prompt's effect on success from the harness change.
- [x] **One-agent control batch solo-20261228 (filed 2026-12-28 21:21 UTC; analysed 2026-12-30, `analysis/solo_control_20261228.md`).**
  - Crafting: 40/54 clean runs passed alone, against 44/80 for 3 agents and 21/80 for 6 agents (CMH p = 0.009 and p < 10⁻⁹), at $0.017 per pass against $0.135 and $0.778.
  - Flower 4/4 passed in under 10 min. Church: mean 83.7% (GPT-6-luna 99.4%).
  - **approval:** the Mac slept twice (16:02–16:18 and 16:36–16:54 UTC). 3 crafting runs (`20261228-182920`, `-183156`, `-183553`) overran and are left out of the numbers. Move them to `_invalid_mac_sleep`? All 4 churches also overlap a sleep and are kept, with a note.
  - 10 tasks with one agent each, the same 4 models, base prompts, lock channel. Code hash fb7d1a7e4d54 (see the note below); the smoke run, at 15:11 UTC, is on a8e2b43490ba.
  - Tasks: the 2 builds (flower, church; 1 repeat) and 8 crafting tasks (2 repeats): all 4 of hard2.1, plus cyan bed, cyan banner, spectral arrow and chest minecart from hard2.0. Gray wool and purple wool were left out because teams already pass them 15/16 and 13/16.
  - 72 runs in total.
  - Task files are made by `research/tasks/make_solo_tasks.py` (`solo10_crafting.json`, `solo_construction.json`). The one agent gets the whole team's inventory, the `conversation` field is dropped and `!getCraftingPlan` is not blocked; the goal text is unchanged.
  - Chain log: `results/batches/chain-solo-20261228.log`. A smoke run (`_smoke`) passed.
  - **Code hash note (added by another session, 2026-12-28).** All solo runs record code hash `fb7d1a7e4d54`, not `a8e2b43490ba`. At 15:12 UTC, 20 s before this chain queued its jobs, another session added the off-by-default condition `protect_correct_blocks`. It touched `src/agent/blueprint_guard.js` (new), 2 lines in `agent.js`, 2 guarded hunks in `library/skills.js`, 1 `export` in `research_log.js` and 1 key in `settings.js`. With the setting off, every hook returns before doing anything, so the runs behave as on `a8e2b43490ba`. `src/` is left unchanged until this batch is filed, so all 72 runs share one hash. The 3 failed jobs (flower: GPT-6-luna, Grok, DeepSeek) were preflight failures: an empty reply from the Foundry API at 15:12:41. They are unrelated to the code.
  - **Cause of the 3 preflight failures, and recovery.**
    - The Azure CLI login had expired: `az account get-access-token` returned AADSTS50173, a grant revoked on 2026-12-23. Every Foundry model call failed (GPT-6-luna, Grok, DeepSeek), so the preflight check got an empty reply. Haiku, on the Anthropic API, was unaffected.
    - A token was valid again at about 15:15 UTC, and the two Foundry church runs passed preflight on their retries.
    - The queue was paused for about 2 minutes. The 3 failed flower jobs were retried as j1097–j1099 and moved to the front of the queue. The batch now holds 75 jobs: 72 runs plus the 3 failures.
    - The chain process was stopped, because it would not have filed the retried jobs. `research/profiling/file_batch_by_label.mjs` (detached) files every `solo-20261228/*` job once all are finished: valid runs to `batches/solo-20261228`, preflight failures to `batches/_invalid_preflight-solo-20261228`.
    - **If the login expires again, every Foundry run fails at preflight.** Run `az login --tenant 62500385-eed7-4928-902c-8e8d14a009a9 --scope https://cognitiveservices.azure.com/.default`.
- [x] **hard3-protect-20261228 (done 2026-12-28)** (environment condition, `protect_correct_blocks: true`, `src/agent/blueprint_guard.js`). In construction tasks, no agent can remove a block that matches the blueprint: `bot.dig` refuses, the pathfinder and `!collectBlocks` treat such blocks as unbreakable, `breakBlockAt` refuses with a message, and `/setblock`, `/fill` and `/clone` are refused inside actions. Blocks that would go with a matching block (a door's other half, a torch on top) are protected too. Prompts are unchanged. Flower and church with 3 agents (`research/tasks/hard3_builds.json`), the 4 models, 1 repeat: 8 runs, `!stfu` blocked as in earlier build batches. No baseline on the same code, by the user's choice: compare with hard3-20261202 (archived, older harness) and the 6-agent hard3x6 batches. Started 21:23 UTC after the smoke run passed, then cancelled after 3 minutes. The first version refused every world-edit command sent during an agent action, which included the task's own cleanup of the build area (about 1,200 `/setblock ... air` per agent). The world is fresh, so nothing changed in it. But the refusal notes reached the DeepSeek agents' action output, telling them the rule at the start. Fixed: world-edit commands are refused only if they would change a matching block. The 5 affected runs are in `results/_invalid_guard_chat_bug-20261228/` (README there). **Relaunched 21:28 UTC** (log `results/batches/chain-protect-20261228.log`). In all 4 first runs the cleanup passed, with no refusal and no note to the agents. **Filed 22:36 UTC: 8 runs, $5.00.**
  - 0 correct blocks removed. Flower: 3 of 3 valid runs passed in 9–17 min. Church: mean 93.9% (Haiku 99.4%, Grok 99.1%, GPT-6-luna 90.2%, DeepSeek 86.8%), no pass.
  - Grok's flower run is invalid: it used cheat mode (H26).
  - Write-up: `analysis/protect_correct_blocks.md`; C4 and the model profiles in `failures_and_fixes.md`; `progress.md`.
  - **Proposed next, waiting for approval:**
    - a same-code baseline (the same 8 runs with the guard off);
    - block cheat mode in tasks (H26);
    - stop an action after repeated refusals of the same cell.
  - Compare with the team batches: hard2.1 / hard2.1x2, hard2.0-crafting / hard2.0x2-crafting and hard3x6-20261216. Their harness is older (no fixes #49–#52).
- [ ] False information relayed and assumed true: extend from hand-over claims to claims about one's own inventory ("I have 3 gold"), and fix the Grok shorthand under-count (`analysis/failure_modes.md` §3).

## Decisions waiting for approval

- [x] Code timeout cut from 5 to 2.5 min (2026-12-31, `analysis/code_timeout_20261231.md`).
- [x] Clear the timed-out flag at the start of each action (H27, 2026-12-31).
- [ ] **approval** No-progress timeout for `!newAction`: stop after about 30 s with no block, inventory or movement change; then the hard limit can go back to 3–4 min (H28).
- [ ] Read the code of the 17 hung code runs to find why they hang (H28).

- [ ] **approval** Fix priority list (`failures_and_fixes.md`, Part 4): multi-count crafting loss (H19) first.
- [ ] **approval** The proposed fixes, row by row (#1–#46, H1–H24).
- [ ] **approval** Planner fixes: plan from the team's needs, print leftovers, wood variants (H23).
- [ ] **approval** Prompt caching for Haiku. It changes cost only: Haiku used 177M input tokens with 0% cached.
- [ ] **approval** Crop pickup.
- [ ] **approval** Longer time limit for 6-agent tasks.
- [ ] **approval** Run-page metrics in `research/profiling/review_metrics.md` (keep, drop or change; additions A1–A4).
- [ ] **approval** File the one unfiled run left in `results/runs/` (the Dec 7 multi-command smoke run) into `batches/_smoke`.
- [ ] **approval** File the new harness findings from `analysis/failure_modes.md` §6 in the H-list: toss-based give (bystander pickup, self pickup, too close), interrupted give returning `undefined`, pending reply overwritten by a newer message.
- [ ] **approval** Loop and WAW measures as dashboard metrics (chatter time share, retry loops, WAW events).
- [ ] **approval** Copy the Anthropic key from the TeamBench `.env` into a git-ignored `keys.json` here.

- [ ] **approval** Channel fixes from `analysis/communication_channel.md` §6: close a conversation as soon as its closing message arrives (phantom busy, 35% of turn-aways; harness bug), queue messages to busy agents instead of refusing them (#29/H5), and a channel experiment (inbox with threads plus a team channel) against the fixed baseline. Update 2026-12-16: the inbox (without a team channel) and inbox + queueing were built behind settings and tested (§7, tracker C6); the phantom-busy fix for the lock channel (H25) is still open.

## Direction and role assignment (experiment D, started 2026-12-15)

Question: does giving one agent the team-lead role at task start (plan, assignments, tracking, intervening) improve success, and through which behaviours? Observational basis (`analysis/failure_modes.md` follow-up, 2026-12-15): runs where the eventual crafter was named within 60 s passed more often in 3 of 4 crafting batches (hard2.0-crafting 92% vs 50%, hard2.1 85% vs 46%, hard2.1x2 58% vs 31%), but not in hard2.0x2-crafting (33% vs 33%). This is a strategy condition, never the baseline.

- [x] **D1** Controlled test, 6 agents: lead condition on hard2.0x2-crafting (48 runs) and hard2.1x2 (48 runs), run side by side, compared with their baselines. Task files `research/tasks/*_lead.json`, built by `research/tasks/make_lead_tasks.py`; only the goal differs. Lead = jill (has `!getCraftingPlan` in every task). Done 2026-12-15: `analysis/lead_experiment.md`. Overall no change (37/96 vs 34/96); Haiku 8/24 → 17/24 (p = 0.02), GPT and Grok 11/24 → 8/24 each; lead × model p = 0.0005. Write-after-write halved; the lead becomes a bottleneck.
- [ ] **D2** Matched baseline: hard2.0x2-crafting's baseline ran on harness 09def9f50aa1, the lead runs on 9f5bce954569 (adds the multi-command notice). Rerun its baseline on the current harness for a clean comparison. hard2.1x2 already matches.
- [x] **D3** 3-agent versions (hard2.0-crafting, hard2.1): the observed association was strongest with 3 agents. Queued 2026-12-15 (behind the verify batches): hard2.0-crafting-lead-20261215 (48 runs) and hard2.1-lead-20261215 (48 runs), task files `*_lead.json`, chain log `results/batches/chain-lead3-20261215.log`. Done 2026-12-15: 59/96 → 60/96, no model split (`analysis/lead_experiment.md`, "3-agent follow-up").
- [ ] **D4** Mechanism: does the lead change behaviour? Time to first assignment, share of agents who know the crafter, convergence, gives toward the crafter and away from the best holder, give-on-request share, WAW, chatter share, phantom pursuits, turn-aways (scripts in `research/profiling/lead_experiment/`).
- [ ] **D5** Lead load: the conversation lock may make the lead a bottleneck. Measure messages the lead turns away and time to answer. Use `research/profiling/comm_channel_analysis.py` on the lead batches (turn-aways by receiver, phantom share, time to get through) against the baselines.
- [ ] **D6** Which part works: (a) lead role only, others not told; (b) a designated crafter only, as in cooking ("all items go to X"), without oversight; (c) full lead condition.
- [ ] **D7** Who leads: jill vs andy (holds the table, planner blocked in 4 hard2.0 tasks) vs an empty-handed agent (pure coordinator).
- [ ] **D8** Per model: which models act as a lead and which follow one.
- [ ] **D9** Cost and time: tokens, calls, wait share, cost per run and per pass, time to success, against the baseline.
- [ ] **D10** Harness interaction: report lectern and polished granite separately (H19 multi-count loss), and runs hit by the own-inventory planner (H23) or toss-based gives, which a lead cannot fix.
- [ ] **D11** Builds, once a build batch runs on the current harness: does a lead reduce harvesting of teammates' placed blocks?
- Statistics: pass rate per task × model, pooled with a stratified test (Cochran–Mantel–Haenszel). 96 lead runs against 96 baseline runs detect a difference of about 20 points (baseline 34/96).

## Channel and combined conditions (started 2026-12-15)

- [x] **Inbox channel** (done 2026-12-16; results in `analysis/communication_channel.md` §7) (`settings.conversation_mode = "inbox"`; code in `src/agent/conversation.js` and five other files, off by default): every message delivered, unread messages answered in one prompt, replies to several agents. Reruns of hard2.0x2-crafting and hard2.1x2 queued by `scratchpad/inbox_orchestrator.sh` after the launcher is idle (smoke run first). Log: `results/batches/inbox-orchestrator-20261215.log`. Compare with `research/profiling/compare_channel.py` against the baselines and the lead batches.
- [x] **Combined condition** (done 2026-12-16; results in `analysis/communication_channel.md` §7) (lead + claim checking + inbox): `research/tasks/make_combined_tasks.py` builds the `*_combined.json` files. Lead and verify texts unchanged for crafting; for construction and cooking only the crafting-specific lead bullets are replaced (blueprint, recipes). One chain after the inbox chain (`results/batches/combined-orchestrator-20261216.log`), 120 runs: hard2.1-combined and hard2.1x2-combined (3 repeats; baselines on the current harness), hard3x6-combined (1 repeat) and a fresh plain hard3x6 baseline (lock channel, no extra prompts) in the same chain. Construction runs block only `!stfu`, as before.
- [x] Fresh current-harness baseline for hard3x6: chosen 2026-12-15 (in the combined chain). hard3 (3 agents) still has only its Dec 2 baseline.
- [x] H2 under the inbox, done 2026-12-16 (hard2.1x2: 29/48 passed vs 18 lock, p = 0.003; cost per pass −19%; `analysis/communication_channel.md` §7.4): settings `inbox_single_flight` (one model turn at a time per agent; a finished reply is always sent) and `inbox_batch_window_ms` (fixed window from the first unread message), both off by default. The inbox runs had wasted about 163 generations per run (86 thrown away mid-call plus 77 finished replies dropped). Rerun **hard2.1x2-queue-20261216** (inbox + single flight + 1 s window, 48 runs) queued 2026-12-16; compare with hard2.1x2-inbox-20261215 and the baseline.
- [ ] **approval** Replicate inbox + queueing on hard2.0x2-crafting (48 runs) before making it the default channel.
- [ ] **approval** Combined condition with queueing (its runs threw away 27% of input; GPT-6-luna 341 generations per run). The construction lead text is fixed since 2026-12-28 (#53).
- [ ] **approval** Memory summaries are 37% of calls under inbox + queueing (15-turn history fills faster): look at summary frequency.
- [x] Done 2026-12-28 (tracker #53): the combined lead text now names `!getBlueprintLevel` and `!checkBlueprint`; `hard3_combined.json` and `hard3x6_combined.json` regenerated. Combined-condition fix: the construction lead text sends the lead to `!getBlueprint` for block quantities, but it returns only level coordinates. GPT-6-luna's lead looped on it (100 and 74 calls) and held the team for about 20 minutes (`analysis/construction_behavior.md`). Point it to `!getBlueprintLevel` and `!checkBlueprint`.
- [x] Removed 2026-12-16 (with `!placeHere`; code hash 59fbb930b299): harness finding: `!getBlueprint` is described as "Get the blueprint for the building" but returns only each level's start coordinates (layout printing commented out in `construction_tasks.js` `explain()`). Same cause as the empty "blueprint below" in construction goals.
- [x] Done 2026-12-28 (tracker #52; "below" dropped from the goal sent to agents): harness finding: construction goals say "Make a structure with the blueprint below", but no blueprint follows. `tasks.js:258` builds a goal with the blueprint into `this.goal`, which nothing reads; agents get `data.goal` through `getAgentGoal()`. Agents see the blueprint only through `!getBlueprint`.

## Investigations

- [ ] Reproduce the suspected diorite loss while pathing (H22).
- [ ] Find the cause of agent-loop stalls (H21).
- [ ] Check the 2 "crafted item vanished" cases in hard2.0x2-crafting (H24).

## Later

- [ ] Rerun lectern and polished granite after the crafting fix. Their current results are contaminated by H19.
- [ ] Run the judges (Opus 5.5) on the batches we keep. **approval**
- [ ] Paper: outline, then drafts (`paper/`).
- [ ] Poster (`poster/`).
- [x] 2026-12-28: claim-checking prompt (tracker #47) walked back at your request. Removed from the combined condition (`make_combined_tasks.py`, 5 `*_combined.json` regenerated; condition is now lead + inbox). Earlier combined results (`analysis/communication_channel.md` §7.2) include it. The experiment files (`make_verify_tasks.py`, `hard2.0x2_*_verify.json`) stay as its record.
