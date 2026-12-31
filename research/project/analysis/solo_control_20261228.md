# One-agent control (solo-20261228)

Written 2026-12-30. Batch: `research/results/batches/solo-20261228` (65 runs, code hash `fb7d1a7e4d54`). Run index: `research/profiling/failure_analysis_runs.mjs`. Build measures: `research/profiling/construction_runs.py`.

## Condition

- **One agent per task.** It gets the whole team's starting inventory, with no blocked commands and no opening message (`research/tasks/make_solo_tasks.py`).
- **Unchanged:** goal text, recipes, blueprint, time limit and base profiles. Lock channel. The 4 models.
- **Tasks:**
  - the 2 builds, flower and church (1 run each);
  - 8 crafting tasks (2 runs each): the 4 of hard2.1 (cyan stained glass, dark prismarine, lectern, polished granite) and 4 of hard2.0 (cyan bed, cyan banner, spectral arrow, chest minecart).
- **Compared with the team batches on the same tasks**, with the same total inventory:
  - crafting: hard2.1 and hard2.0-crafting (3 agents), hard2.1x2 and hard2.0x2-crafting (6 agents);
  - builds: hard3-protect-20261228 (3 agents, guard on), hard3-20261202 (3 agents, archived) and hard3x6-20261216 (6 agents).
- **The team batches ran on an older harness:**
  - Dec 7–8 for crafting;
  - Dec 16 for hard3x6, which was before fixes #49–#52 (`!placeHere` removed, `!collectBlocks` warning, blueprint command wording).

## Validity

- **72 runs planned, 65 filed.** 10 jobs failed the API check before starting (`batches/_invalid_preflight-solo-20261228`); 3 of them were retried successfully.
  - 3 failed during the expired Azure login at 15:12 UTC;
  - 4 failed at 16:54, seconds after the Mac woke up;
  - 3 failed at other times.
  
  7 cells are missing one of their 2 runs: chest minecart (Haiku, GPT-6-luna), lectern (Haiku, DeepSeek) and spectral arrow (Haiku, GPT-6-luna, Grok).
- **The Mac slept twice during the batch, on battery:** 16:02:40–16:17:57 UTC (idle sleep) and 16:36:42–16:54:14 UTC (lid closed), according to `pmset -g log`. The game server and the agents stopped together, and each run's timer fired late, at wake. 7 runs overlap a sleep:
  - **3 crafting runs**, all failed, ran for 1,091–1,485 s against a 500 s limit: cyan bed (Haiku, `20261228-182920`) and cyan banner (Haiku `20261228-183156`, Grok `20261228-183553`). **They are left out below.**
  - **All 4 churches.** Three (Haiku, GPT-6-luna, Grok) slept in their last 2 minutes, which barely matters. DeepSeek's slept at 13.5 min and again later, so its run was cut into parts. They are kept, with this note.
- **The runs are still in the batch folder.** Moving them to `_invalid_mac_sleep` (the precedent from Nov 25) is waiting for a decision.

## Crafting: one agent beats every team

| Task | Solo: passed | Median time to success | 3 agents | Median | 6 agents | Median |
|---|---|---|---|---|---|---|
| cyan stained glass | 8/8 | 19 s | 12/12 | 102 s | 10/12 | 228 s |
| dark prismarine | 8/8 | 15 s | 12/12 | 105 s | 8/12 | 322 s |
| chest minecart | 6/6 | 34 s | 4/8 | 240 s | 1/8 | 290 s |
| spectral arrow | 5/5 | 25 s | 5/8 | 165 s | 1/8 | 386 s |
| cyan bed | 6/7 | 38 s | 2/8 | 226 s | 1/8 | 435 s |
| polished granite | 4/8 | 30 s | 5/12 | 188 s | 0/12 | – |
| lectern | 2/6 | 202 s | 1/12 | 113 s | 0/12 | – |
| cyan banner | 1/6 | 156 s | 3/8 | 385 s | 0/8 | – |
| **All 8** | **40/54 (74%)** | **26 s** | **44/80 (55%)** | **126 s** | **21/80 (26%)** | **268 s** |

- **Tests** (Cochran–Mantel–Haenszel over tasks): solo vs 3 agents p = 0.009; solo vs 6 agents p < 10⁻⁹.
- **Cost:**

  | | Solo | 3 agents | 6 agents |
  |---|---|---|---|
  | Per pass | $0.017 | $0.135 (8×) | $0.778 (46×) |
  | Input per pass | 0.13M | 1.03M | 6.22M |
  | Model calls per run | 33 | 192 | 541 |

- **By model:**

  | Model | Solo | 3 agents | 6 agents |
  |---|---|---|---|
  | GPT-6-luna | 11/14 | 14/20 | 7/20 |
  | Haiku | 8/11 | 15/20 | 4/20 |
  | Grok | 10/14 | 8/20 | 7/20 |
  | DeepSeek | 11/15 | 7/20 | 3/20 |

  Haiku is the only model that does as well in a 3-agent team as alone (75% against 73%). DeepSeek gains the most from working alone.
- **Reading:** with the same materials and no partner, the tasks that teams fail on hand-overs become trivial: chest minecart, spectral arrow and cyan bed go from 25–63% to 86–100%, in 30–40 s. **At 3 agents, teamwork costs about 20 points of pass rate and 8× the cost per pass; at 6 agents, 48 points and 46×.**

## What a single agent still fails

13 of the 14 clean failures are on three tasks: cyan banner 5, polished granite 4 and lectern 4. These are the crafting floor, which teams don't get below either. Two causes show in the logs:

- **Multi-count crafts that return less than asked.**
  - In 11 of the 14 clean failed runs (counting the 3 left-out runs, 13 of 17), a `!craftRecipe(item, N)` with N ≥ 2 yielded less than N crafts' worth. Examples: "cyan_wool x6: got 1/6", "cyan_dye x3: got 1/6", "book x3: got 1/3", "granite x3: got 1/3".
  - The same happened in 3 of the 40 passed runs.
  - This is consistent with H19 (multi-count crafts lose ingredients), but this check compares output only. A shortfall can also mean the inputs ran out, so the ingredient loss is not verified.
- **Agent mistakes in recipes and amounts:**
  - Grok crafted 12 oak slabs where the lectern needs 4. It ended 1 plank short of the bookshelf, holding 3 books.
  - Grok's other lectern run crafted a chiseled bookshelf instead of a bookshelf.
  - A DeepSeek banner run noted in memory: "tried 5 from black_wool but only made 4".

## Builds

| Task | Model | Solo | 3 agents, guard on (hard3-protect) | 3 agents (hard3-20261202) | 6 agents (hard3x6-20261216) |
|---|---|---|---|---|---|
| flower | Haiku | **passed, 6.8 min, 7 calls, $0.02** | passed, 17.2 min | 97.1% | 97.1% |
| flower | GPT-6-luna | **passed, 9.6 min, 13 calls, $0.02** | passed, 8.9 min | passed | 97.8% |
| flower | Grok | **passed, 9.9 min, $0.11** | invalid (cheat) | 93.5% | 93.9% |
| flower | DeepSeek | **passed, 8.6 min, $0.12** | passed, 13.1 min | 98.2% | 86.2% |
| church | GPT-6-luna | 99.4% (best 99.7%) | 90.2% | 85.5% | 72.4% |
| church | DeepSeek | 93.9% (best 97.9%) | 86.8% | 42.1% | 46.0% |
| church | Haiku | 76.6% | 99.4% | 54.9% | 43.0% |
| church | Grok | 64.7% | 99.1% | 44.4% | 40.5% |

- **Flower: one agent writes one program.**
  - Haiku built all 551 blocks with 2 `!newAction` code runs ("Build level 0 of the blueprint: place every block … at its exact X, Y, Z coordinates … working row by row"). It placed nothing wrong and nothing twice.
  - All 4 solo flowers passed in under 10 minutes, for 2–12 cents.
- **Church:** mean 83.7% alone, against 93.9% for 3 agents with the guard, 56.7% for 3 agents without it (archived harness) and 50.5% for 6 agents.
  - The solo agents removed their own correct blocks 17–102 times; the guard was off.
  - GPT-6-luna was 2 blocks short of a pass.
  - Haiku (88 model calls in 64 min) and Grok (180 calls) left the roof (level 6) at 14 of 77 and 0 of 77. **Their code kept hanging.** Haiku had 8 code runs time out after 5 minutes, and Grok 6 plus 2 action time-outs. That leaves 36–41 of their ~48 minutes with no model call. With one agent, nobody else builds while its code hangs.
  - **DeepSeek had only 32 minutes of play.** The task timer counts wall-clock time, so both sleeps were charged to it. Its 93.9% came in those 32 minutes.

### Time and tokens: one agent against the protected 3-agent team (hard3-protect-20261228)

Times are seconds of play from "Starting task", with the Mac's sleep removed. Script: `fc.py` in the session scratchpad (`flowchurch/`).

| Task | Model | Solo: time to 100% (flower) or final (church) | 3 agents | Solo time to 90% | 3 agents | Solo input / output tokens | 3 agents | Solo calls | 3 agents | Solo cost | 3 agents |
|---|---|---|---|---|---|---|---|---|---|---|---|
| flower | Haiku | 404 s | 1,030 s | 373 s | 920 s | 0.14M / 9k | 4.45M / 94k | 7 | 438 | $0.018 | $0.49 |
| flower | GPT-6-luna | 571 s | 529 s | 527 s | 437 s | 0.21M / 9k | 1.79M / 60k | 13 | 216 | $0.022 | $0.18 |
| flower | DeepSeek | 511 s | 781 s | 463 s | 424 s | 0.65M / 4k | 2.51M / 36k | 31 | 458 | $0.12 | $0.47 |
| flower | Grok | 590 s | (cheat) | 548 s | – | 0.64M / 4k | (3.57M / 56k) | 28 | (464) | $0.11 | ($0.56) |
| church | Haiku | 76.6% | 99.4% | – | 1,442 s | 0.67M / 22k | 7.64M / 220k | 88 | 1,739 | $0.08 | $0.87 |
| church | GPT-6-luna | 99.4% | 90.2% | 445 s | 1,569 s | 1.35M / 131k | 6.11M / 386k | 426 | 1,579 | $0.17 | $0.68 |
| church | Grok | 64.7% | 99.1% | – | 808 s | 1.07M / 22k | 5.78M / 154k | 180 | 1,796 | $0.17 | $0.80 |
| church | DeepSeek | 93.9% (32 min of play) | 86.8% | 584 s | 810 s | 1.37M / 33k | 5.21M / 112k | 388 | 1,621 | $0.26 | $0.95 |

- **Flower.** The team reaches 50% sooner (164–238 s, against 224–316 s alone) but is slow at the end. From 50% to 100%, one agent takes 180–293 s and the team 306–792 s; the last 10% takes 31–48 s alone and 92–357 s for the team.
  - Over the 3 valid models, the team used 8.8× the input (8.75M against 0.99M) and cost 7× ($1.14 against $0.16), for one run that was faster (GPT-6-luna, by 42 s).
  - One agent sent 0 messages and ran 2–10 code actions. The teams sent 17–60 messages.
- **Church.** The team used 5.5× the input (24.7M against 4.5M) and cost 4.9× ($3.30 against $0.67).
  - One agent is all or nothing: GPT-6-luna reached 90% in 7.4 min, faster than any team (13.5–26 min), while Haiku and Grok stalled on hanging code.
  - The team with the guard is steadier: all 4 reached 90%. But the guard is on only in the team batch, so this is not a clean comparison of team size.
  - For both, the last few percent (roof and spire) took most of the run. GPT-6-luna alone reached 98% in under 10 minutes, then spent the remaining 38 minutes on the last few blocks.

## Cost and time

- **Batch total:** $1.68 at dashboard prices; 11.6M input and 0.49M output tokens (21% of input cached). The run times add up to 8.3 h; the two sleeps inflate that.
- **Crafting:** $0.67 for 54 runs.
- **Builds:** flower $0.27 for 4 runs, church $0.67 for 4.

## Caveats

- The team batches are on older harnesses (see Condition), so part of the solo advantage may be harness changes. The cleanest comparison is the builds against hard3-protect, which runs on nearly the same code but with the guard on.
- 1–2 runs per cell; 7 cells have one run.
- The solo agent gets every command, while in a team some agents had `!getCraftingPlan` blocked (the team as a whole always had it).
