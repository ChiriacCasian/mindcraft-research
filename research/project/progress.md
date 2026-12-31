# Current progress

Last updated 2026-12-14; the experiment batches of Dec 15–16 were added on 2026-12-28 (section "Experiment batches"). **The four hard3 batches below were archived on 2026-12-14** (`research/results/_archive/`) because they ran on older harness versions. This file still covers all 10 batches until it is narrowed to the six hard2.x batches. Numbers come from `research/dashboard/parse.mjs` run over every run folder. The script is `progress_stats.mjs` in the session scratchpad and should move into the repo if we keep it.

## Where we are

**10 batches, 320 runs, 173 passed (54%).** They cost **$77.57** and used **566.6M input and 15.4M output tokens**, 16% of input served from cache. The run durations add up to **53.6 h**; runs shared parallel slots, so less wall-clock time passed.

Four models play, one model per team: GPT-6-luna, Claude Haiku 5.5, Grok (grok-fast) and DeepSeek (DeepSeek-V4-Flash). Every batch has a 3-agent version and a 6-agent twin.

**Not counted here:**
- 4 smoke runs and 1 harness test;
- the 46 November pilots (now in `results/_archive/pilots-202611/`) and 1 multi-command smoke run from Dec 7 (`results/runs/`);
- 51 runs in `_invalid_*`, `_crashed` and `_cancelled` folders.

**Not done yet:** none of these batches has been judged; the judges, on Opus 5.5, wait for approval. No baseline fix had been built between Dec 8 and the experiment batches below; later fixes are the rows marked done in `failures_and_fixes.md`. The 10 baseline batches above are not counted together with the 13 experiment batches.

## Timeline

| Date | Batches | Harness version | What changed before this batch |
|---|---|---|---|
| Nov 24–25 | pilots (hard5, fix-validate) | – | first runs; not used for results |
| Nov 30 | hard3-20261130 | no hash (original) | – |
| Dec 1 | hard3x6-20261201 | no hash (original) | – |
| Dec 2 | hard3-20261202, hard3x6-20261202 | db9ea6ac843b | give results tell the truth (say what actually arrived); crowd-mode fixes (elbow-room back-off, mode thrash) |
| Dec 7 | hard2.0 cooking and crafting, 3 and 6 agents | 09def9f50aa1 | collect results tell the truth ("Broke 6 glass_pane; received nothing"); empty model replies handled; memory kept when the summary comes back empty |
| Dec 7–8 overnight | hard2.1, hard2.1x2 | 9f5bce954569 | command docs and results say that only the first command in a reply runs |

## Tasks

| Family | Tasks | Time limit | Score | Runs per model and task |
|---|---|---|---|---|
| hard3 | flower and church builds; golden apple + rabbit stew cooking | 3000 s builds, 500 s cooking | builds: % of blueprint blocks correct (pass = 100%); cooking: pass/fail | 1 |
| hard2.0 cooking | 5 two-dish tasks (bread, cake, baked potato, cooked beef, golden apple) | 500 s | pass/fail | 2 |
| hard2.0 crafting | cyan bed, cyan banner, gray wool, spectral arrow, chest minecart, purple wool | 500 s | pass/fail | 2 |
| hard2.1 | lectern, cyan stained glass, polished granite, dark prismarine | 500 s | pass/fail | 3 |

All crafting tasks spread the ingredients over the agents. Agents must pool them at one crafting table (the wool tasks need no table) and are given a crafting plan.

## Results by batch

| Batch | Passed | GPT-6-luna | Haiku | Grok | DeepSeek | Mean build score | Median time to success | Cost | Cost per run | Input / output tokens | Cached input | Wait share | Busy turn-aways per 100 messages |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| hard3-20261130 | 1/12 | 1/3 | 0/3 | 0/3 | 0/3 | 72.0% | 413 s | $6.76 | $0.563 | 48M / 1.32M | 15% | not logged | not logged |
| hard3x6-20261201 | 0/12 | 0/3 | 0/3 | 0/3 | 0/3 | 63.0% | – | $10.84 | $0.904 | 75.4M / 1.82M | 12% | not logged | not logged |
| hard3-20261202 | 4/12 | 2/3 | 0/3 | 1/3 | 1/3 | 76.9% | 468 s | $8.24 | $0.687 | 58.3M / 1.55M | 13% | 52% | 16 |
| hard3x6-20261202 | 2/12 | 1/3 | 1/3 | 0/3 | 0/3 | 73.9% | 903 s | $16.09 | $1.341 | 115.1M / 3.04M | 13% | 50% | 22 |
| hard2.0-cooking-20261207 | 39/40 | 10/10 | 10/10 | 10/10 | 9/10 | – | 227 s | $2.52 | $0.063 | 17.2M / 0.45M | 10% | 38% | 32 |
| hard2.0x2-cooking-20261207 | 34/40 | 10/10 | 8/10 | 9/10 | 7/10 | – | 342 s | $8.20 | $0.205 | 56.3M / 1.55M | 11% | 35% | 49 |
| hard2.0-crafting-20261207 | 29/48 | 9/12 | 10/12 | 6/12 | 4/12 | – | 138 s | $3.36 | $0.070 | 25.4M / 0.73M | 23% | 34% | 35 |
| hard2.0x2-crafting-20261207 | 16/48 | 5/12 | 4/12 | 5/12 | 2/12 | – | 298 s | $9.16 | $0.191 | 73.2M / 2.11M | 24% | 38% | 51 |
| hard2.1-20261208 | 30/48 | 9/12 | 9/12 | 6/12 | 6/12 | – | 108 s | $3.12 | $0.065 | 23.8M / 0.72M | 26% | 34% | 35 |
| hard2.1x2-20261208 | 18/48 | 6/12 | 4/12 | 6/12 | 2/12 | – | 260 s | $9.29 | $0.193 | 73.8M / 2.11M | 23% | 30% | 51 |

- **Wait share:** the time agents spend waiting for their model, as a share of agent time. It is the sum of model-call latencies divided by run duration × number of agents. Before Dec 2 the logs lack Haiku's latencies, so the first two batches have no team-wide figure.
- **Busy turn-aways:** automatic "I'm talking to someone else, try again later" replies per 100 messages the models sent. These were not logged before Dec 2.

## Experiment batches (Dec 15–16)

**13 batches, 544 runs, 256 passed.** They cost **$123.37** and used **932.9M input and 29.5M output tokens**, 19% of input served from cache. The run durations add up to **65.8 h**.

Each batch reruns a baseline batch above under one condition. Every condition except the fresh hard3x6 baseline tells agents a strategy or changes the channel, so none of them is a baseline. Compare each batch only with its own baseline; the write-ups give the tests.

| Batch | Condition | Passed | GPT-6-luna | Haiku | Grok | DeepSeek | Median time to success | Cost | Cost per run | Input / output tokens | Cached input | Run time (sum) | Code hash |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| hard2.1x2-lead-20261215 | lead | 20/48 | 4/12 | 10/12 | 4/12 | 2/12 | 234 s | $8.32 | $0.173 | 68.9M / 1.85M | 29% | 5.4 h | 9f5bce954569 |
| hard2.0x2-crafting-lead-20261215 | lead | 17/48 | 4/12 | 7/12 | 4/12 | 2/12 | 295 s | $9.05 | $0.189 | 74.2M / 1.94M | 26% | 5.6 h | 9f5bce954569 |
| hard2.1-lead-20261215 | lead | 27/48 | 8/12 | 7/12 | 6/12 | 6/12 | 96 s | $3.08 | $0.064 | 24.7M / 0.76M | 28% | 3.9 h | 9f5bce954569 |
| hard2.0-crafting-lead-20261215 | lead | 33/48 | 10/12 | 9/12 | 8/12 | 6/12 | 145 s | $3.07 | $0.064 | 24.2M / 0.69M | 27% | 3.8 h | 9f5bce954569 |
| hard2.0x2-crafting-verify-20261215 | claim checking | 15/48 | 3/12 | 7/12 | 3/12 | 2/12 | 170 s | $9.80 | $0.204 | 82.1M / 2.13M | 27% | 5.6 h | 9f5bce954569 |
| hard2.0x2-cooking-verify-20261215 | claim checking | 24/40 | 4/10 | 9/10 | 3/10 | 8/10 | 340 s | $9.61 | $0.240 | 68.4M / 1.78M | 14% | 4.4 h | 9f5bce954569 |
| hard2.1x2-inbox-20261215 | inbox | 20/48 | 7/12 | 7/12 | 4/12 | 2/12 | 152 s | $10.32 | $0.215 | 76.2M / 2.66M | 18% | 5.1 h | 8e3a1cbc59dd |
| hard2.0x2-crafting-inbox-20261215 | inbox | 20/48 | 5/12 | 7/12 | 5/12 | 3/12 | 216 s | $10.66 | $0.222 | 79.5M / 2.93M | 16% | 5.1 h | 8e3a1cbc59dd |
| hard2.1x2-combined-20261216 | combined | 21/48 | 2/12 | 9/12 | 5/12 | 5/12 | 144 s | $10.09 | $0.210 | 80.1M / 3.37M | 23% | 5.0 h | 8e3a1cbc59dd |
| hard2.1-combined-20261216 | combined | 29/48 | 8/12 | 8/12 | 7/12 | 6/12 | 98 s | $3.32 | $0.069 | 26.4M / 0.94M | 26% | 3.7 h | 8e3a1cbc59dd |
| hard3x6-20261216 | fresh plain baseline (lock, no added prompts); mean build score 72.1% | 0/12 | 0/3 | 0/3 | 0/3 | 0/3 | – | $17.98 | $1.498 | 129.3M / 3.84M | 12% | 7.2 h | 8e3a1cbc59dd |
| hard3x6-combined-20261216 | combined; mean build score 72.4% | 1/12 | 1/3 | 0/3 | 0/3 | 0/3 | 2,588 s | $15.92 | $1.327 | 116.4M / 3.67M | 16% | 7.1 h | 8e3a1cbc59dd |
| hard2.1x2-queue-20261216 | inbox + queueing | **29/48** | 9/12 | 7/12 | 8/12 | 5/12 | 160 s | $12.16 | $0.253 | 82.5M / 2.94M | 11% | 3.9 h | f91f829c7353 |
| hard3-protect-20261228 (Dec 28) | correct blocks protected (environment, no prompt change); flower + church, 3 agents; mean church score 93.9% | 3/8 (+1 invalid) | 1/2 | 1/2 | 0/2 (flower invalid: cheat mode) | 1/2 | 784 s | $5.00 | $0.625 | 37.1M / 1.12M | 16% | 4.2 h | e2b8b5c314f8 |
| solo-20261228 (Dec 28) | one agent with the whole team's inventory (control for team size); 8 crafting tasks + flower + church | 44/62 clean (crafting 40/54, flower 4/4, church 0/4); 3 crafting runs hit by Mac sleep left out | 12/16 | 9/13 | 11/16 | 12/17 | 26 s (crafting) | $1.68 | $0.026 | 11.6M / 0.49M | 21% | 8.3 h (sleep included) | fb7d1a7e4d54 |

- **Conditions:**
  - **lead:** jill is told she leads (`make_lead_tasks.py`);
  - **claim checking:** the "CHECKING CLAIMS AND BELIEFS" prompt block (`make_verify_tasks.py`);
  - **inbox:** every message delivered, `conversation_mode: "inbox"`;
  - **inbox + queueing:** the inbox plus one model turn at a time and a 1 s batching window;
  - **combined:** lead + claim checking + inbox, without queueing (`make_combined_tasks.py`);
  - **correct blocks protected:** `protect_correct_blocks: true` (`src/agent/blueprint_guard.js`): no agent can remove a block that matches the blueprint. It is not a prompt condition, and there is no same-code baseline (compared with hard3-20261202 and the hard3x6 pair).
- **Code hashes:**
  - 9f5bce954569 is the baseline harness of Dec 7–8.
  - 8e3a1cbc59dd adds the inbox code, off unless the condition turns it on.
  - f91f829c7353 adds the queueing settings.
  - e2b8b5c314f8 adds the block guard, off unless the condition turns it on.
  - fb7d1a7e4d54 (solo-20261228): the guard code present but off; it behaves as a8e2b43490ba.
  - dc712c3153be (from Dec 31): code timeout 2.5 min instead of 5, and the timed-out flag fix (H27) (`analysis/code_timeout_20261231.md`). No batch has run on it yet; earlier batches all used 5 min.
- **Only one condition changed the pass rate significantly:** inbox + queueing on hard2.1x2 (18 → 29 of 48, p = 0.003). It has not been replicated yet.
- **Write-ups:**
  - lead: `analysis/lead_experiment.md` and C1 in `failures_and_fixes.md`;
  - claim checking: `analysis/experiment_verify_20261215.md` and C7;
  - inbox, queueing and combined: `analysis/communication_channel.md` §7 and C6;
  - the hard3x6 pair: `analysis/construction_behavior.md` and C4;
  - correct blocks protected: `analysis/protect_correct_blocks.md` and C4;
  - one-agent control: `analysis/solo_control_20261228.md`.

## Results by task

Pass counts; build cells give each model's final score.

| Batch | Task | Passed | GPT-6-luna | Haiku | Grok | DeepSeek |
|---|---|---|---|---|---|---|
| hard3-20261130 | flower | 0/4 | 100%† | 99% | 70% | 87% |
| | church | 0/4 | 83% | 44% | 41% | 51% |
| | golden apple + rabbit stew | 1/4 | 1/1 | 0/1 | 0/1 | 0/1 |
| hard3x6-20261201 | flower | 0/4 | 83% | 85% | 66% | 62% |
| | church | 0/4 | 62% | 49% | 30% | 67% |
| | golden apple + rabbit stew | 0/4 | 0/1 | 0/1 | 0/1 | 0/1 |
| hard3-20261202 | flower | 1/4 | 100% | 97% | 93% | 98% |
| | church | 0/4 | 85% | 55% | 44% | 42% |
| | golden apple + rabbit stew | 3/4 | 1/1 | 0/1 | 1/1 | 1/1 |
| hard3x6-20261202 | flower | 1/4 | 100% | 97% | 90% | 78% |
| | church | 0/4 | 75% | 58% | 48% | 46% |
| | golden apple + rabbit stew | 1/4 | 0/1 | 1/1 | 0/1 | 0/1 |
| hard2.0 cooking, 3 agents | bread + golden apple | 8/8 | 2/2 | 2/2 | 2/2 | 2/2 |
| | bread + cake | 7/8 | 2/2 | 2/2 | 2/2 | 1/2 |
| | baked potato + golden apple | 8/8 | 2/2 | 2/2 | 2/2 | 2/2 |
| | baked potato + cake | 8/8 | 2/2 | 2/2 | 2/2 | 2/2 |
| | cooked beef + golden apple | 8/8 | 2/2 | 2/2 | 2/2 | 2/2 |
| hard2.0 cooking, 6 agents | bread + golden apple | 5/8 | 2/2 | 1/2 | 2/2 | 0/2 |
| | bread + cake | 8/8 | 2/2 | 2/2 | 2/2 | 2/2 |
| | baked potato + golden apple | 6/8 | 2/2 | 2/2 | 1/2 | 1/2 |
| | baked potato + cake | 8/8 | 2/2 | 2/2 | 2/2 | 2/2 |
| | cooked beef + golden apple | 7/8 | 2/2 | 1/2 | 2/2 | 2/2 |
| hard2.0 crafting, 3 agents | cyan bed | 2/8 | 0/2 | 1/2 | 1/2 | 0/2 |
| | cyan banner | 3/8 | 1/2 | 2/2 | 0/2 | 0/2 |
| | gray wool (no table) | 8/8 | 2/2 | 2/2 | 2/2 | 2/2 |
| | spectral arrow | 5/8 | 2/2 | 2/2 | 1/2 | 0/2 |
| | chest minecart | 4/8 | 2/2 | 1/2 | 0/2 | 1/2 |
| | purple wool (no table) | 7/8 | 2/2 | 2/2 | 2/2 | 1/2 |
| hard2.0 crafting, 6 agents | cyan bed | 1/8 | 0/2 | 0/2 | 0/2 | 1/2 |
| | cyan banner | 0/8 | 0/2 | 0/2 | 0/2 | 0/2 |
| | gray wool (no table) | 7/8 | 2/2 | 2/2 | 2/2 | 1/2 |
| | spectral arrow | 1/8 | 1/2 | 0/2 | 0/2 | 0/2 |
| | chest minecart | 1/8 | 0/2 | 0/2 | 1/2 | 0/2 |
| | purple wool (no table) | 6/8 | 2/2 | 2/2 | 2/2 | 0/2 |
| hard2.1, 3 agents | lectern‡ | 1/12 | 0/3 | 1/3 | 0/3 | 0/3 |
| | cyan stained glass | 12/12 | 3/3 | 3/3 | 3/3 | 3/3 |
| | polished granite‡ | 5/12 | 3/3 | 2/3 | 0/3 | 0/3 |
| | dark prismarine | 12/12 | 3/3 | 3/3 | 3/3 | 3/3 |
| hard2.1, 6 agents | lectern‡ | 0/12 | 0/3 | 0/3 | 0/3 | 0/3 |
| | cyan stained glass | 10/12 | 3/3 | 3/3 | 3/3 | 1/3 |
| | polished granite‡ | 0/12 | 0/3 | 0/3 | 0/3 | 0/3 |
| | dark prismarine | 8/12 | 3/3 | 1/3 | 3/3 | 1/3 |

† 99.8%; the run ended just short of 100%.
‡ Affected by the multi-count crafting bug; see finding 3.

## Results by model (all 10 batches)

| Model | Passed | Mean build score (8 builds) | Cost | Cost per run | Cost per pass | Input / output tokens | Cached input | Seconds per model call | Wait share | Busy turn-aways per 100 messages |
|---|---|---|---|---|---|---|---|---|---|---|
| GPT-6-luna | 53/80 (66%) | 86.1% | $10.45 | $0.131 | $0.197 | 95.4M / 5.24M | 20% | 3.5 | 58% | 47 |
| Haiku | 46/80 (58%) | 73.0% | $20.13 | $0.252 | $0.438 | 177.4M / 4.80M | 0% | 1.5 | 29% | 36 |
| Grok | 43/80 (54%) | 60.3% | $22.88 | $0.286 | $0.532 | 159.0M / 3.10M | 37% | 1.9 | 41% | 41 |
| DeepSeek | 31/80 (39%) | 66.5% | $24.11 | $0.301 | $0.778 | 134.9M / 2.28M | 12% | 1.8 | 34% | 38 |
| All | 173/320 (54%) | 71.5% | $77.57 | $0.242 | $0.448 | 566.6M / 15.42M | 16% | 2.1 | 40% | 40 |

Seconds per model call, wait share and turn-aways use only the batches from Dec 2 on, where they were logged.

## What the batches show so far

1. **Doubling the team from 3 to 6 agents lowers success in every pair and roughly triples the cost per run.**

   | Pair | Passed, 3 → 6 agents | Cost per run | Median time to success | Busy turn-aways per 100 messages |
   |---|---|---|---|---|
   | hard3, round 1 | 1/12 → 0/12 (builds 72.0% → 63.0%) | $0.56 → $0.90 | – | not logged |
   | hard3, round 2 | 4/12 → 2/12 (builds 76.9% → 73.9%) | $0.69 → $1.34 | 468 → 903 s | 16 → 22 |
   | hard2.0 cooking | 39/40 → 34/40 | $0.063 → $0.205 | 227 → 342 s | 32 → 49 |
   | hard2.0 crafting | 29/48 → 16/48 | $0.070 → $0.191 | 138 → 298 s | 35 → 51 |
   | hard2.1 | 30/48 → 18/48 | $0.065 → $0.193 | 108 → 260 s | 35 → 51 |

   The extra agents add messages faster than they add hands. With 6 agents, half of all messages bounce off a busy receiver.

2. **Crafting fails where the ingredients must meet at one table.**
   - The two wool tasks need no crafting table. Over 3 and 6 agents they passed 28 of 32 runs.
   - The four table tasks of hard2.0 passed 17 of 64.
   - The failure reports trace this to pooling: no single agent ends up holding the whole recipe (see `failures_and_fixes.md`).

3. **Two hard2.1 tasks are contaminated by a harness bug.**
   - `!craftRecipe(item, N)` with N ≥ 2 lost ingredients in 20 of 84 crafts; single crafts lost them in 0 of 312.
   - Lectern needs 3 books, and books are the worst case at 11 of 16 losses. Lectern passed 1 of 24 runs.
   - Polished granite passed 5 of 24, with granite losses in 3 of 7 crafts. It may also be hit by a suspected diorite loss while pathing (not yet reproduced).
   - Affected runs: hard2.0-crafting 4, hard2.1 11, hard2.1x2 5.
   - Until the bug is fixed and these tasks rerun, their failures cannot be blamed on the agents.

4. **The Dec 1 harness fixes come before a rise in scores, but the data cannot show they caused it.**
   - From round 1 to round 2 of hard3, passes went from 1/12 to 4/12 (3 agents) and from 0/12 to 2/12 (6 agents).
   - Mean build scores went from 72.0% to 76.9% and from 63.0% to 73.9%.
   - With one run per model and task, run-to-run variance is as large as this change.

5. **GPT-6-luna is the most successful model and the cheapest per run, but the slowest.**
   - It passed 66% and built best (86.1%), at $0.131 per run.
   - Its agents wait for the model 58% of their time (3.5 s per call), and its replies are the ones most often discarded mid-generation (13%).
   - DeepSeek passed least (39%) and cost the most per pass ($0.78).

6. **Haiku reads none of its input from cache.**
   - It used 177M input tokens, the most of any model, and none were cached. The other models cache 12–37%.
   - That makes Haiku the second most expensive model per pass despite its fast calls.
   - Turning on prompt caching for Haiku would change cost, not behaviour (proposal waiting for approval).

7. **The two 6-agent build batches hide agent-loop stalls.**
   - An agent stops calling its model while messages keep arriving: 7 cases in hard3x6-20261201 (up to 38 min with 24 messages unanswered) and 1 in hard3x6-20261202 (25 min).
   - This is a harness problem, not hoarding by the agent. It is not yet explained.

## How far the numbers can be trusted

- **Few runs per cell:** 1 per model and task (hard3), 2 (hard2.0) or 3 (hard2.1). A difference of one or two runs is noise.
- **The harness changed between batch rounds.** Compare only batches with the same harness version (timeline above).
- **Known harness bugs touch the results:**
  - multi-count crafting losses (20 runs);
  - the failed-craft message naming the wrong recipe variant ("cake requires brown_egg", 35 messages);
  - agent-loop stalls (8 cases);
  - bystanders picking up given items (868 of 1,573 failed gives);
  - messages to busy agents bounced (21,062 turn-aways);
  - replies discarded mid-generation (8,313 of about 123k).
- **Logging gaps:** before Dec 2 the logs lack Haiku latencies and busy turn-aways.
- **No judge scores yet.**

## Analysis cost so far

| Date | Analysis | Agents | Tokens | Wall time |
|---|---|---|---|---|
| 2026-12-10 | Per-batch collaboration failure reports (`research/profiling/batch_failures/`) | 10 | about 2.67M | about 21 min |
| 2026-12-14 | This progress analysis | 0 (scripts over the logs) | – | a few minutes |
| 2026-12-14 → 15 | Per-run reports, 120 runs (`research/profiling/run_reports/`) | 120 (+ 40 reruns after 5 API errors; 35 of them avoidable) | about 29.6M | about 9.5 h, partly stalled on usage limits |

Earlier analyses (Dec 2 profiling, literature reviews) were not costed in this file.
