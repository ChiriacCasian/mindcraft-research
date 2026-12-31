# Experiment D1: a prompt-assigned team lead (2026-12-15)

**Question.** The failure mode "lack of direction ownership": no agent holds the team-level picture (recipe tree, who holds what, who crafts, what each action is for). Does assigning one agent the lead role at task start fix it, and what does it do to pass rate, tokens and time?

**Answer in short** (updated after the 3-agent follow-up, 384 runs in all):
- **Direction improves at both team sizes.** Items go to the crafter more often and away from better-stocked agents less often. Write-after-write events halve (44 → 21), and crafting tables made from needed planks fall from 22 to 6.
- **The pass rate does not change:** 93/192 without a lead, 97/192 with one (p = 0.76), at 3 agents (59 → 60 of 96) and at 6 agents (34 → 37 of 96). Lead × team size p = 0.80.
- **The strong model split is a 6-agent result.** With 6 agents: Haiku 8/24 → 17/24 (p = 0.02), GPT-6-luna and Grok 11/24 → 8/24, DeepSeek 4/24 → 4/24 (lead × model p = 0.0005). With 3 agents it does not replicate: Haiku 19/24 → 16/24, GPT 18/24 → 18/24, Grok 12/24 → 14/24, DeepSeek 10/24 → 12/24 (over both sizes p = 0.27).

The overview now has an owner, but the owner loses it the same way the team did, and the conversation lock makes the lead a bottleneck. The 6-agent sections below were written first; the 3-agent follow-up is at the end.

## Setup

| | Baseline | Lead condition |
|---|---|---|
| Batches | hard2.0x2-crafting-20261207, hard2.1x2-20261208 | hard2.0x2-crafting-lead-20261215, hard2.1x2-lead-20261215 |
| Runs | 48 + 48 | 48 + 48 |
| Tasks, models, repeats, settings | 6 + 4 tasks; Haiku, GPT-6-luna, Grok, DeepSeek; 2 and 3 repeats; same blocked actions | identical |
| Harness | 09def9f50aa1 (hard2.0x2), 9f5bce954569 (hard2.1x2) | 9f5bce954569 for all runs |
| Difference | – | task `goal` only (`research/tasks/*_lead.json`, `make_lead_tasks.py`) |

hard2.1x2 is an exact match. hard2.0x2's baseline ran on the previous harness, which lacked the notice that only the first command in a reply runs. Both batches show the same pattern per model, so the harness difference does not explain the result.

**Prompt.** jill (agent 1, the only agent with `!getCraftingPlan` in every task) is told she is the team lead, responsible for completion and with the final say. Her duties:
1. Find out what everyone holds and work out the full crafting tree, including any workstation a step needs.
2. Decide who does each craft and where each item goes, and tell every agent by name.
3. Track who holds what and which steps are done.
4. Stop agents that are idle, repeat what isn't working, work on unneeded items, or set the team back, and give each a concrete next step.
5. Revise the plan and tell everyone affected when it turns out wrong or blocked.

Members are told jill leads. They report what they hold and their progress to her, carry out her assignments, raise disagreement with her, and ask her for work instead of starting their own. No failure mode is named. The goal text sits in every prompt for the whole run, because no agent ever replaced or ended its goal.

## Results

### Pass rate

| | hard2.0x2-crafting | hard2.1x2 | Both |
|---|---|---|---|
| Haiku | 4/12 → 7/12 | 4/12 → 10/12 | **8/24 → 17/24 (p = 0.02)** |
| GPT-6-luna | 5/12 → 4/12 | 6/12 → 4/12 | 11/24 → 8/24 |
| Grok | 5/12 → 4/12 | 6/12 → 4/12 | 11/24 → 8/24 |
| DeepSeek | 2/12 → 2/12 | 2/12 → 2/12 | 4/24 → 4/24 |
| All | 16/48 → 17/48 | 18/48 → 20/48 | 34/96 → 37/96 (p = 0.77; stratified CMH p = 1.0 and 0.77) |

Per task (baseline → lead):
- hard2.0x2-crafting: cyan_banner 0/8 → 2/8, purple_wool 6/8 → 7/8, gray_wool 7/8 → 5/8, the rest unchanged.
- hard2.1x2: lectern 0/12 → 2/12 and polished_granite 0/12 → 2/12 (both affected by the multi-count crafting bug), cyan_stained_glass 10/12 → 7/12, dark_prismarine 8/12 → 9/12.

### Is the failure mode gone?

Partly. Shown as baseline → lead, hard2.0x2 / hard2.1x2:

| Measure | hard2.0x2-crafting | hard2.1x2 |
|---|---|---|
| Gives that went to the agent who ended up crafting | 54% → 67% | 49% → 72% |
| Gives away from a better-stocked agent | 38% → 26% | 33% → 20% |
| Gives that answered the receiver's request | 63% → 61% | 63% → 57% |
| Runs with write-after-write | 23% → 8% | 19% → 10% |
| Write-after-write events | 14 → 6 | 10 → 7 |
| Crafting tables crafted (destroying planks) | 5 → 3 | 7 → 1 |
| Failed gives | 45% → 31% | 40% → 36% |
| Runs with 5+ phantom-item commands | 90% → 83% | 85% → 77% |
| Share of run time with no progress (chatter) | 55% → 74% | 62% → 71% |

Both batches together, baseline → lead:

| Measure | Baseline | Lead |
|---|---|---|
| The lead ends up as the crafter | 16% | 51% (Haiku 96%, GPT 33%, Grok 33%, DeepSeek 42%) |
| A full set ever gathered at one agent | 52% | 49% (Haiku 71% → 92%; GPT 58% → 46%; Grok 58% → 42%) |
| Median time until one agent holds a full set | 171 s | 215 s (Haiku 171 → 129 s; GPT 168 → 352 s; Grok 170 → 252 s) |
| Messages addressed to jill | 17% | 34% |
| Busy turn-aways where jill is the busy agent | 18% | 47% (Haiku 70%) |
| Crafting table given to jill | 4/96 runs | 21/96 runs (Haiku 0 → 10 of 24) |

The text-based crafter measures from the first analysis (crafter named within 60 s, team agreement) fall under the lead condition. They match wording such as "X will craft", and leads phrase assignments differently ("send me your X"), so those measures do not apply here and are left out.

### Tokens, cost and time

| | Baseline | Lead |
|---|---|---|
| Cost | $18.45 | $17.37 (−6%) |
| Cost per pass | $0.54 | $0.47 |
| Model calls per run | 510 | 471 |
| Input / output tokens | 147.0M / 4.22M | 143.1M / 3.79M |
| Cached input | 24% | 27% |
| Seconds per model call | 1.91 / 1.49 | 2.01 / 2.18 |
| Wait share | 38% / 30% | 38% / 41% |
| Median time to success | 298 s / 260 s | 295 s / 234 s |
| Messages per run | 336 / 337 | 309 / 302 |

The longer per-call latency in the lead hard2.1x2 batch is more likely a difference in the provider on the day than an effect of the condition; the logs cannot separate the two.

## Why it helps Haiku and not GPT or Grok

**Haiku.** The leads take the crafter role at once ("I'll be the final crafter… send whatever you have to me (jill)") and ask for the crafting table. That removes Haiku's main baseline failure, where the collector and the table never met. Phantom commands fall from 33 to 13 per run, and chatter from 56% to 39% of run time.

**GPT-6-luna, in run hard2.0x2-crafting-lead 154247 (spectral_arrow):**
- **+8 s:** the lead sends alex to find gravel for flint, a planner phantom; andy already holds flint.
- **+43 s:** she names andy as crafter, which is correct.
- **+248 s:** she switches the crafter to herself.
- **+298 s:** she asks everyone for inventories again.
- She relays through others ("Kate, ask Bob to give me the flint") because her targets are busy.
- **+465 s:** holding everything except the table, she asks "do you have a crafting table nearby?" The run times out.

Members meanwhile wait for her: 8.7% of GPT member messages say they are waiting for jill's plan or instructions.

**Grok** shows the same slowdown, with chatter rising from 38% to 58% of run time.

**Mechanisms:**
1. **The lead's context has the same limits as everyone's** (15 turns, 500-character memory), so she loses her own plan and re-polls.
2. **One-to-one conversations make the lead a hub that bounces messages.** jill receives a third of all messages and accounts for nearly half of all turn-aways.
3. **Errors now spread with authority.** The planner's own-inventory phantoms and the lead's own wrong recipe beliefs (Haiku cyan_banner: "Black wool won't dye into cyan… We need 6 white wool") reach the whole team as instructions.
4. **"Ask the lead instead of starting work of your own" turns a slow lead into idle members.**

**Standby, measured (`standby.py`).** Crafting moves to the lead: she makes 57% of all crafts, against 20% for jill in the baseline (Haiku 87%). The other agents:
- craft half as much (1.4 → 0.7 per run);
- deliver fewer gives (6.5 → 4.8 per run);
- issue fewer commands (256 → 229 per run);
- send 10.4% of their messages waiting for or asking for instructions, against 0% before (GPT 22%, Haiku 12%, DeepSeek 10%, Grok 1%).

Haiku's non-leads use `!stay` for 30% of their commands, against 13% before. They do not do more useless work: failed searches fall from 27.6 to 18.5 per run, and the share of commands spent searching or moving from 17% to 14%. The lead issues 15% of all commands, about one agent's share out of six, so she does not do most of the actions; she does most of the crafting.

## Did the prompt create a leader? (`leadership.py`)

Yes. Baseline → lead:
- **jill acts as leader.** 43% of her messages instruct someone, against 16%. The other agents' share falls from 16% to 8%, and their instructions to each other from 13% to 6% of their messages.
- **Nobody competes for the role.** Runs where another agent claims to lead or coordinate fall from 14% to 2%.
- **The others turn to her, and earlier.** 40% of their messages go to jill (20% before). They first report to her after a median 25 s (51 s before), and 7% of their messages cite her or "the lead" (GPT 14%).
- **The role holds for the whole run.** jill's share of messages is the same in the first and second half (20% and 19%).
- **She is never contradicted.** One message in 96 runs disagrees with her, so her wrong instructions go unchallenged.
- **Her requests are carried out no more often than before.** Requests from jill to give an item are carried out within 120 s 43% of the time, against 41% for jill in the baseline (Haiku 45% vs 36%). Requests between the other agents fall from 37% to 32%.

The leader has authority but no more ability to get things done: turn-aways, failed gives and busy teammates still stop more than half of her hand-overs.

## Why Haiku gains and the others don't

- **Haiku's leads centralise at once.** They claim the final craft ("I'll be the final crafter… send whatever you have to me") and ask for the crafting table. The lead crafts in 96% of Haiku runs (GPT 33%, Grok 33%, DeepSeek 42%), and the table reached her in 10 of 24 runs (0 of 24 before). GPT's leads issue even more instructions (64% of messages) but delegate the craft, change the crafter mid-run and relay through third parties.
- **The role fixes exactly Haiku's baseline failure.** Haiku already pooled best without a lead: a full set at one agent in 71% of runs. It lost because the collector and the crafting table never met. The gains are on the table tasks: cyan_banner 0/2 → 2/2, cyan_bed 0/2 → 1/2, spectral_arrow 0/2 → 1/2, lectern 0/3 → 2/3, polished_granite 0/3 → 2/3, dark_prismarine 1/3 → 3/3.
- **Haiku's other agents comply and keep out of the way.** 59% of their messages go to jill. They park with `!stay` (30% of their commands) instead of searching: phantom commands fall from 33 to 13 per run. With a fast lead, that standby costs little: median time to a full set is 129 s, against 171 s before.
- **Confound: provider latency on the day.** Haiku's calls were faster in the lead runs (1.41 → 0.91 s per call), and GPT-6-luna's much slower (2.72 → 4.29 s; Grok 1.46 → 1.59 s, DeepSeek 1.42 → 1.81 s). A lead who talks to five agents one at a time is hit hardest by slow calls, so part of GPT's drop may come from Foundry latency on Dec 15, not from the role. Separating the two needs a GPT baseline rerun on the same day, or a GPT lead rerun at normal latency.

## Who does the work (per agent)

![Who does the work, per agent: baseline vs team lead](figures/lead_work_distribution.png)

Mean per run, 24 runs per model and condition; jill is the lead in every lead run. Grok, with the smallest change, is left out. The per-run version is the "Who does the work" panel on the dashboard run page.

**Why collaboration regressed for GPT-6-luna and DeepSeek.** The artificial lead took the direction away from the other agents without taking over the work:
- **No single destination.** Their leads did not take the final craft: 0.5 and 0.4 crafts per run, against 2.3 for Haiku's leads.
- **The others stopped acting on their own** and waited for assignments:
  - hand-overs per run fell from 7.8 to 3.5 (GPT) and from 5.9 to 3.4 (DeepSeek);
  - GPT's other agents ran half as many commands;
  - 22% (GPT) and 10% (DeepSeek) of their messages asked for or waited for instructions.
- **The talk kept going but had to pass through one serial hub:**
  - GPT agents sent about 47 messages each per run, against 52 before;
  - DeepSeek's lead sent 74, against about 52 for the others;
  - the lead accounts for 43–44% of all busy turn-aways.
- **Agents producing nothing:** 1.3 → 2.9 of 6 (GPT) and 1.9 → 3.1 (DeepSeek).
- **Runs where one agent did 60% or more of the results:** 4% → 17% and 8% → 21%.

Haiku's leads took the final craft at once, so the others supplied first and waited only afterwards.

## 3-agent follow-up (D3)

hard2.0-crafting-lead-20261215 and hard2.1-lead-20261215 (96 runs, harness 9f5bce954569, same prompt, jill leads), against hard2.0-crafting-20261207 (older harness 09def9f50aa1) and hard2.1-20261208 (same harness).

![Pass rate with and without a team lead, by team size](figures/lead_pass_rate_by_size.png)

| | hard2.0-crafting | hard2.1 |
|---|---|---|
| Passed | 29/48 → 33/48 (CMH p = 0.44) | 30/48 → 27/48 (CMH p = 0.53) |
| Median time to success | 138 → 145 s | 108 → 96 s |
| Gives to the agent who ends up crafting | 70% → 79% | 75% → 85% |
| Gives away from a better-stocked agent | 29% → 24% | 37% → 34% |
| Runs with write after write (events) | 17% → 4% (14 → 2) | 8% → 6% (6 → 6) |
| Crafting tables made from needed planks | 9 → 2 | 1 → 0 |
| Runs with 5+ phantom-item commands | 58% → 40% | 48% → 46% |
| Share of run time with no progress | 56% → 59% | 61% → 69% |
| Cost (per pass) | $3.36 → $3.07 ($0.12 → $0.09) | $3.12 → $3.08 ($0.10 → $0.11) |
| Calls per run; input / output tokens | 180 → 162; 25.4M / 0.73M → 24.2M / 0.69M | 168 → 164; 23.8M / 0.72M → 24.7M / 0.76M |
| Seconds per call; wait share | 1.72 → 1.89; 34% → 36% | 1.64 → 1.88; 34% → 35% |

Both 3-agent batches together:
- **Pass rate by model:** Haiku 19/24 → 16/24, GPT-6-luna 18/24 → 18/24, Grok 12/24 → 14/24, DeepSeek 10/24 → 12/24.
- **The lead crafts in 55% of runs** (35% for jill in the baseline). She receives 46% of all messages (35%) and accounts for 57% of the busy turn-aways (35%).
- **She is accepted as leader.** Her instructions make up 38% of her messages (20%), nobody else claims the role, and nobody contradicts her.
- **A full set at one agent comes slower for most models.** The median time is 70 → 97 s overall: Haiku 50 → 34 s, GPT 62 → 99 s, Grok 83 → 131 s.
- **The other agents keep working.** Items handed over per agent per run: 3.4 → 3.1. Only 6% of their messages ask for or wait on instructions (10% with 6 agents).

![Who does the work, 3 agents](figures/lead_work_distribution_3agents.png)

**Haiku with 3 agents.** Haiku is already strong without a lead (79%). With the lead, jill makes 85% of the crafts, and the failures concentrate on lectern (3) and polished granite (2), the tasks hit by the multi-count crafting bug. Runs with crafting material losses (H19) rise from 2 to 5. Centralising the crafting at one agent may expose the bug more; with these counts that is not proven.

**Combined (384 runs).** Logistic regression of pass on lead × model + lead × team size + task:
- lead × team size: p = 0.80;
- lead × model: p = 0.27;
- overall: 93/192 → 97/192, p = 0.76.

The prompt-assigned lead changes how the team works (direction, write after write, phantom pursuits). It does not change how often the team succeeds. The 6-agent model split is real in that setting but does not generalise.

## Limits

- Two batches, 2–3 repeats per model and task. The Haiku gain is significant; the GPT and Grok drops are consistent but not significant on their own.
- Runs on different days; provider latency differs.
- The give-direction measures count materials only, not the crafting table.
- The "eventual crafter" is the agent who crafted the target, or the best-stocked agent at timeout.

## Scripts

`research/profiling/lead_experiment/`: `runs_for.mjs` (run list), `direction.py`, `compare.py` (tables above, saved in `compare_output.md`), `extra.py` (crafter identity, lead load), `extra2.py` (time to full set, waiting, phantom pursuits) and `standby.py` (who does the crafting and giving; what the other agents spend their commands on) and `leadership.py` (leader acceptance, obedience, competing claims). Figure: `figures/lead_pass_rate.svg` and `.png`. They also use `research/profiling/failure_analysis.py`.

## Possible next steps (not started)

- A lead that keeps a written plan outside the context window (a team ledger, D-list item).
- Lead plus a designated crafter (D6b), or andy (who holds the table) as lead (D7).
- The planner fix H23, so the lead stops passing on planner phantoms.
- 3-agent versions (D3), where the lead is less of a bottleneck.
