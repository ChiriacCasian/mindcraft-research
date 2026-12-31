# Experiment: a prompt that enforces checking claims (2026-12-15)

**Question.** Does telling agents to check claims and beliefs before acting on them remove the failure mode "acting on stale or untested claims" (`failure_modes.md`, section 3)? What does it cost in tokens, time and resolution rate?

## Setup

- **Condition `verify-claims-beliefs`.** `research/tasks/make_verify_tasks.py` appends this text to every agent's task goal. Nothing else in the task files differs from the baseline.

  > CHECKING CLAIMS AND BELIEFS: Do not act on a claim or belief about items until you have checked it, and check again when it may be out of date.
  > - Your own items: before you say you have something, promise it, or give it, check your inventory (shown in your prompt, or run !inventory).
  > - What teammates tell you: when a teammate says they gave or sent you something, check your inventory before you thank them, tell others you have it, or craft with it; if it is not there, tell them it did not arrive. When a teammate says another agent holds or received something, do not repeat it as fact or plan around it until that agent confirms it.
  > - Old information: what a teammate held earlier may have changed. Before you rely on it, confirm it with them.
  > - Rules and recipes: before you act on a belief about what an item needs or what a command requires, check it against what the game tells you, such as command results and recipe information. If the game says otherwise, drop the belief.

- **Batches.** The two batches where the mode was most common, rerun with the new text:

  | | Baseline | Verify |
  |---|---|---|
  | Cooking | `hard2.0x2-cooking-20261207` (40 runs) | `hard2.0x2-cooking-verify-20261215` (40 runs) |
  | Crafting | `hard2.0x2-crafting-20261207` (48 runs) | `hard2.0x2-crafting-verify-20261215` (48 runs) |
  | Harness | 09def9f50aa1 | 9f5bce954569 (current, commit 9661985) |

  Both conditions use 6 agents, the same tasks, the same 4 models and 2 repeats, with judges off.
- **Not touched.** The lead-role experiment ran alongside but stayed separate: no verify run contains its text, and the agent profiles are identical to the baseline's.
- **Measure.** (Numbers use the corrected item matching of 2026-12-15, under which "glowstone" matches `glowstone_dust`.) The same deterministic log script as the failure-mode analysis (`research/profiling/failure_analysis.py`). Hand-over claims are checked against give results and the receiver's inventory. You chose to judge the mode only by this part.
- **Outputs.** Comparison tables: `research/profiling/verify_compare.py` → `research/profiling/verify_compare_20261215.md`. Per-run data: `verify_*_20261215.json` and `verify_baseline_*.json` in `research/profiling/`.

## Results

| | Baseline | Verify | Fisher p |
|---|---|---|---|
| **Runs with a false claim accepted without checking** | **11/88 (12%)** | **1/88 (1%)** | **0.005** |
| False hand-over claims | 31 (0.35 per run) | 9 (0.10 per run) | |
| Runs with any false claim | 24/88 (27%) | 8/88 (9%) | 0.003 |
| False claims accepted / checked / no reaction | 13 / 10 / 8 | 1 / 6 / 2 | |
| Hand-over claims per run | 2.7 | 1.5 | |
| `!inventory` checks per run | 13.6 | 44.0 (×3.2) | |
| **Success** | **50/88 (57%)** | **39/88 (44%)** | 0.13 |
| Success, cooking | 34/40 (85%) | 24/40 (60%) | |
| Success, crafting | 16/48 (33%) | 15/48 (31%) | |
| Mean run time | 398 s | 409 s (+3%) | |
| Model calls per run | 476 | 496 (+4%) | |
| Input tokens per run | 1.47M | 1.71M (+16%) | |
| Output tokens per run | 41.6k | 44.5k (+7%) | |
| Cached input share | 18% | 21% | |
| Cost per run | $0.197 | $0.221 (+12%) | |
| Cost of the batch pair | $17.35 | $19.41 | |
| Share of run time in chatter (no progress) | 43% | 53% | |
| Runs with a write-after-write event | 20% | 11% | |

**Per model:**

| Model | Success | False claims | Accepted without checking | Cost per run | Mean run time |
|---|---|---|---|---|---|
| GPT-6-luna | 15/22 → **7/22** | 4 → 0 | 0 → 0 | $0.115 → $0.149 | 378 → 453 s |
| Haiku | 12/22 → **16/22** | 6 → 0 | 3 → 0 | $0.209 → $0.211 | 372 → 313 s |
| Grok | 14/22 → **6/22** | 4 → 2 | 2 → 0 | $0.205 → $0.234 | 406 → 449 s |
| DeepSeek | 9/22 → 10/22 | 17 → 7 | 8 → 1 | $0.260 → $0.288 | 438 → 421 s |

## What happened

**The failure mode is close to gone.** Runs where a false claim was accepted without checking fell from 11 to 1, and false claims themselves fell by about 70%, from 31 to 9. Both changes are well beyond chance (p = 0.005 and p = 0.003). Two things drove this:
- receivers checked: `!inventory` calls tripled;
- agents made fewer delivery claims overall.

**The checking has a price, and it differs by model.**
- **Messages asking a teammate to confirm or verify became far more common.** These are messages such as "confirm", "verify", "did it arrive?" or "please check":

  | Model | Cooking | Crafting |
  |---|---|---|
  | GPT-6-luna | 2% → 21% | 4% → 24% |
  | Grok | 1% → 8% | 1% → 13% |
  | DeepSeek | 10% → 17% | 8% → 13% |
  | Haiku | 3% → 8% | 4% → 5% |

- **GPT-6-luna and Grok coordinate less and fail more, mostly in cooking.** They have the largest rise in confirmation talk. Their teams spend more time talking without progress (GPT-6-luna cooking 22% → 54%), and they attempt fewer gives (GPT-6-luna cooking 12.6 → 9.3 per run). Cooking success fell from 10/10 to 4/10 for GPT-6-luna and from 9/10 to 3/10 for Grok. A typical failed GPT-6-luna run: "Kate says the 2 gold haven't arrived. Can you send them to her now and confirm?"
- **Haiku gains.** It improved from 12/22 to 16/22 with almost no extra confirmation talk, and its runs got shorter (372 → 313 s).
- **DeepSeek, the worst offender in the baseline, roughly holds its success** while its false claims fall from 17 to 7.

**Net effect.** The intervention removes the failure mode, but it costs 12% more per run. Overall success fell by 13 points (p = 0.13, not significant), and the drop is concentrated in two models. For those two, strict checking turns into a different failure: verification loops. These are exactly the loops of `failure_modes.md` section 1, so they should be read as a new loop driver.

## Caveats

- **The harness differs.** The baseline ran on harness 09def9f50aa1, the verify runs on 9f5bce954569, which adds the Dec 8 fixes. Part of any difference in success, time or tokens can come from the harness rather than the prompt. A fresh baseline on the current harness (88 runs, about $18, about 3 h) would separate the two; it was not run.
- **Small numbers.** There are 22 runs per model and condition, 10–12 per model and task type.
- **Measured part only.** The measure covers only the hand-over-claim part of the mode. The parts about one's own beliefs, old information and untested rules are prompted but not measured.
- **Shared launcher.** The verify runs shared the launcher with the lead experiment: 4 slots, and 1 DeepSeek run at a time. The baseline also ran alongside other batches.

## Cost and time of the experiment

- **Runs:** 88, $19.41 in model cost.
- **Wall time:** 17:58 to 21:10 CET (3 h 12 min), after waiting about 2.5 h behind the lead experiment in the shared queue.
- **Analysis:** about 15 s of script time.
