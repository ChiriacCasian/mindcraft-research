# Failure profiles and fixes

Last updated 2026-12-28. This file is the one place to track fixes. `research/profiling/review_fixes.md` is no longer updated; its tables moved here.

**Sources:**
- the per-batch reports in `research/profiling/batch_failures/` (10 batches, written 2026-12-10);
- the Dec 2 catalogue in `research/profiling/dec02/failure_modes.md`;
- scripts over the run logs.

Every quote was found word for word in the batch logs. Rates describe these runs (1–3 per model and task), not proven traits.

**Three kinds of failure, kept apart:**
- **C, collaboration failures:** the team fails to coordinate. Seen across models.
- **M, model profiles:** collaboration failures one model shows far more often than the others.
- **H, harness failures:** the harness misbehaves or misinforms. These are not the agents' fault and must be fixed or separated out before results are blamed on the agents.

**Fix types:**
- **H (harness):** makes results truthful or delivery correct; gives no strategy, so it is safe for the baseline.
- **doc:** a corrected fact about a command.
- **E (environment):** changes the game; separate experimental condition.
- **P (prompt):** tells agents a strategy; separate condition only, never the baseline.

---

## Part 1. Collaboration failure profiles

### C1. No direction ownership: no single owner, and the pool never converges

**Definition.** No agent holds the team-level picture: the recipe tree, who holds what, who does the final craft, and what each action contributes to the goal. The team moves toward the goal blindly, without its agents knowing how each piece fits.
- **Visible result:** every ingredient exists somewhere in the team, but no single agent ever holds the whole recipe. Several agents collect, wait or ask, and nobody becomes the crafter.
- **Link to write after write:** without the overview, agents also undo teammates' correct work (moving delivered items away, crafting needed planks into a table, mining placed blocks), because they cannot see what an item or block is for.

**How it arises** (2026-12-15, the 192 crafting runs of the hard2.x batches):
- **Nobody is given the overview.** The crafting goal names the target but no crafter. Each agent sees only its own inventory. `!getCraftingPlan` plans for the caller alone and never mentions the crafting table.
- **The prompt discourages making one** ("be very brief… don't give instructions or make lists unless asked"). With 6 agents, 75% of first-minute messages are questions and 4% assign work. Only 2–3% of all messages say who will craft.
- **Proposals don't spread.** Chat is one-to-one. With 6 agents, 46% of crafter proposals are turned away and half the agents never name a crafter.
- **The overview doesn't persist.** Agents keep a 15-turn context, which pushes a crafting plan out in about 26 s, and a 500-character memory. Only 15% of memory snapshots name a crafter.
- **Without it, items go to whoever asks.** 67% of delivered gives follow the receiver's request, at the same rate whether the give helps or hurts. 35 of the 37 write-after-write gives followed a request.
- **Association with outcome.** Runs where the eventual crafter was named within 60 s passed 88% vs 48% (3 agents) and 48% vs 32% (6 agents). This held in 3 of the 4 crafting batches, but not in hard2.0x2-crafting (33% vs 33%).

**Signature in the logs.** At the end of the run, the full recipe is held by the team but split across two or more agents. Before that, several agents claim to be the crafter, or nobody does.

**Where it shows.** It is a top-2 mode in 6 of 10 batches: every cooking batch and every 6-agent batch.
- **hard2.0 cooking, 3 agents:** 27 of 40 runs had no single owner. Their median time was 271 s, against 128 s in runs with one owner.
- **hard2.0 cooking, 6 agents:** all 6 failures ended with the 9 gold ingots split across 2–4 agents. Passing golden-apple runs took 150 s with one collector, 325 s with two and 385 s with three or more.
- **hard2.0 crafting, 6 agents:** 21 of 32 failures; in 16 of them the team still held a full set at timeout.
- **hard2.1, 6 agents:** all 18 passes had the full recipe at one agent; 26 of the 30 failures never did.
- **hard3x6-20261201:** the golden apple was possible in all 4 cooking runs, but no agent ever held more than 6 of the 8 gold.

**Example** (Grok, hard2.0 cooking). The agent asks for everything while giving its own gold away:
> "I got 6g +1apple +1beef. Give me all to craft here! !givePlayer("bob", "gold_ingot", 6)"

**What makes it worse (harness):**
- messages to busy agents bounce (49–51 per 100 messages with 6 agents);
- bystanders pick up given items;
- replies are discarded mid-generation.

**Candidate fixes:** #15 task claiming (E); #5 shared team inventory (H); #29 / H5 deliver messages once the receiver is free (H); H13 give straight into the receiver's inventory (E).

**Fix tested: a team lead assigned in the prompt (P, experiment D1, 2026-12-15).**

*What was applied:*
- **Lead (jill).** At task start jill (agent 1, the only agent with `!getCraftingPlan` in every task) is told she is the team lead, responsible for completion and with the final say. Her duties: find out what everyone holds and work out the crafting tree; decide who does each craft and where each item goes, and tell every agent by name; track holdings and progress; stop agents that are idle, repeat what isn't working, work on unneeded items, or set the team back; revise the plan when it fails.
- **Members.** The others are told jill leads. They report what they hold and their progress to her, follow her assignments, and ask her for work.
- **Design.** No failure mode is named. Only the task goal differs from the baseline (`research/tasks/*_lead.json`, built by `make_lead_tasks.py`). It is a strategy condition, never the baseline.
- **Runs.**
  - Crafting, 6 agents: hard2.0x2-crafting and hard2.1x2 (96 runs).
  - Crafting, 3 agents (follow-up, same day): hard2.0-crafting and hard2.1 (96 runs).
  - Each is compared with its baseline; hard2.1x2 and hard2.1 run on the same harness as their baselines.
  - Builds (Dec 16): only inside the combined condition, which adds the claim-checking text and the inbox channel to the lead role. hard3x6-combined-20261216 against hard3x6-20261216, run in the same chain on the same harness: flower and church, 6 agents, one run per model and task, 8 build runs in each condition. For builds, the crafting bullets of the lead text are replaced by blueprint ones (`make_combined_tasks.py`).

*Primary improvement: the team stops undoing correctly placed blocks (builds).*

Removing a correctly placed block is the clearest case of this failure mode: an agent undoes a teammate's correct work because it doesn't know what that block is for. With the orchestrator, these removals fall by about two thirds.

How it is counted (`research/profiling/build_removals.py`):
- The harness logs a block event whenever an agent breaks a blueprint position, and the event says whether the block matched the blueprint. The counting rules match the dashboard's.
- The block belongs to the agent that last placed it correctly, which separates teammates' blocks from an agent's own.
- "Put back" means the position was later placed correctly again.

| 8 build runs each | No orchestrator | Orchestrator |
|---|---|---|
| Correct blocks removed | 4,042 | **1,256 (−69%)** |
| Per run / per hour | 505 / 605 | 157 / 191 |
| Per 100 correct placements | 59 | 31 |
| Teammates' blocks / own blocks | 3,401 / 635 | 968 (−72%) / 287 |
| Removed by `!collectBlocks` | 87% | 81% |
| `!collectBlocks` calls per run; correct blocks removed per call | 68; 6.5 | 36; 3.6 |
| Never put back by the end of the run | 240 (30 per run) | 215 (27 per run) |
| Mean final score | 72.1% | 72.4% |

- **By task:** flower 3,266 → 753 removals (61 → 27 per 100 correct placements); church 776 → 503 (52 → 41).
- **By run pair:** fewer removals per hour in 7 of 8 pairs (Wilcoxon p = 0.016; sign test p = 0.07).
  - GPT-6-luna's flower: 1,321 → 1, and it was the only pass (100%).
  - Haiku's flower: 635 → 88.
  - DeepSeek's church: unchanged (128 → 131).
- **Why the baseline removes so many.** An agent short of a block runs `!collectBlocks`, and the nearest blocks of that kind are in the structure, often placed minutes earlier by a teammate (C4).
  - It peaks near completion: in three baseline flowers, most removals came after the build passed 90% (Haiku 586 of 635, GPT 988 of 1,321, Grok 542 of 601), and those builds stalled around 99%.
  - The archived baselines on older harnesses agree: 305 per run and 47 per 100 correct placements over 24 build runs, 85% of them from `!collectBlocks`.
- **Why the orchestrator removes fewer.**
  - The lead splits the work by the materials each agent holds, so builders place their own colours instead of collecting others'. No rule against mining was given.
  - `!collectBlocks` calls halve, and each call takes fewer placed blocks.
  - Example assignment (GPT-6-luna, 22.5 min): "Sam, place all 29 listed black wool gaps and your 22 red wool gaps. Bob, place the remaining 6 red gaps."
- **What it doesn't change.**
  - The baseline puts back 94% of the blocks it removes, so what the orchestrator saves is wasted work, not structure. Permanent losses (240 → 215) and the mean final score (72.1% → 72.4%) stay the same.
  - Grok's flower still collapsed late: 234 removals after it reached 90%, and its score fell from 98.7% to 89%.
- **A failure of the fixed version: the team mines its own build, and the lead lets it** (DeepSeek flower, orchestrator condition, final 83.3%).
  - **37.3 min.** The lead, jill: "Wait for my plan before placing anything. I'm tracking inventories now." In the same minute, sam to kate: "I don't have any orange wool right now - just 11 yellow. Maybe we can break some of the orange wool blocks nearby? I see orange_wool blocks around here. Want me to mine some?"
  - **37.4 min.** kate: "Good idea Sam, mine some of that orange wool nearby. I'll help too. !collectBlocks("orange_wool", 32)"
  - **Minutes 37–42.** sam and kate broke 62 correctly placed orange blocks (27 and 35). The score fell from 78.2% to 70.2%, then climbed back to 78.3% by minute 42 as the wool was put back. The lead stopped neither of them. She had set the example herself at 25.1 min: "Good, I see orange wool here. Let me mine some and start placing. !collectBlocks("orange_wool", 29)".
  - **Placement errors kept creating new work.** After minute 30, `!placeHere` put 117 blocks into the blueprint area: 82 in the right cell and 23 one layer too high, in cells that must stay empty.
  - **The end.** 96 fixes were left. Magenta was 25 short, but the team held only 8 and another 6 sat in wrong cells. The run started with exactly the magenta it needed, so about 11 blocks were lost for good; dropped during the break-and-collect churn and never picked up is the likely cause (inferred).
  - **What it shows.** The lead's plan covered who places what, but nobody, lead included, treated the placed blocks as off limits. When a material ran out, mining the build was the first idea, and the lead did not intervene. The same pattern ends the Grok flower, where the lead ordered the collecting ("@sam collect mag here !collectBlocks("magenta_wool", 20)", 48.2 min), and the DeepSeek church ("there are stone brick blocks in the built structure. Mine those", 39.5 min). The reduction in removals holds only while no material runs short.
- **A catastrophic failure caused by the orchestrator: the lead invents a shortage, then orders the build mined** (DeepSeek church, orchestrator condition, final 42.2%).
  - **17.1 min, the false shortage.** jill: "We need more stone bricks. Mine cobblestone and smelt it into stone, then craft into stone bricks. Aim for at least 32 more. Use the furnace at base." At that moment 26 bricks were already in the walls and the team held 113: 139 of the 142 needed. At most 3 were missing.
  - **The team follows the wrong plan.** After the order, 120 messages are about cobblestone, smelting or mining stone. Dozens of searches for stone, sand and logs fail, because the world has none within 128 blocks. Meanwhile the bricks the team holds are not placed. Levels 4–5 get no work after minute 11, for example jill at 36.0: "Hold onto those 12 bricks for now. I'll tell you where to place them once we sort out level 2."
  - **39.4–39.5 min, the order to mine the build.** jill: "Sam, stop. The whole area here is caves. Both of you go up to surface level, find any stone bricks around the base structure, and start mining those." Then: "Bob, stop digging. Look around you — there are stone brick blocks in the built structure. Mine those. We have plenty in the tower already. When you get some, craft them into oak stairs if you have planks, or hand them to me." The last sentence adds a wrong recipe.
  - **Minutes 39.4–44, the damage.**
    - Four agents carried out the order at once. Nobody questioned it.
    - They broke 87 correctly placed blocks: 72 stone bricks, 10 planks, 4 glass panes and 1 stair. By agent: bob 29, sam 23, kate 17, andy 17, alex 1. Almost all were in the walls of levels 1–3.
    - The score fell from 51.2% to 30.1%.
  - **The damage was never undone.**
    - By the end, 29 of the 87 cells were still empty, and the run finished at 42.2%, 9 points below its score before the order (51.2%, the best of the run).
    - The 4 glass panes are gone for good: a broken pane drops nothing, and there is no sand to make more.
    - The bricks went back into inventories (79 held at the end, with 85 brick cells empty) but were not placed again before the timeout.
  - **What it shows.**
    - This is the "errors spread with authority" con at its worst.
    - One agent's false belief about the inventory (a phantom requirement, C2) became the team's plan. Twenty minutes later the same agent resolved the shortage it had invented with the most destructive option available, and the whole team carried it out within minutes.
    - In the DeepSeek flower the members proposed mining and the lead failed to stop them. Here the lead gave the order.
    - The lead never checked her shortage against the team's inventories, although the claim-checking prompt asked every agent to verify claims.
- **Caveats.**
  - **Three changes at once.** The condition bundles the lead role, the claim-checking text and the inbox channel; there is no lead-only build batch. The inbox may also cut collecting, because requests for materials now get through instead of being refused (52% of openings were refused in the baseline).
  - **One run per model and task.**
  - **The first 20 minutes are partly an artifact.** GPT-6-luna's lead held the team for about 20 minutes on `!getBlueprint`, so nothing was built that could be removed. Removals in the first 20 minutes were 270 against 1,722; from minute 20 to 50, 986 against 2,320.
  - Details: C4 and `analysis/construction_behavior.md`.

![Pass rate with and without a team lead, by team size](analysis/figures/lead_pass_rate_by_size.png)

(SVG: `analysis/figures/lead_pass_rate_by_size.svg`; the 6-agent-only chart is `lead_pass_rate.png`.) Crafting results (experiment D1, lead role only), baseline → lead. Where two values are given, they are hard2.0x2-crafting then hard2.1x2 (6 agents), or hard2.0-crafting then hard2.1 (3 agents).
- **Pass rate: no change overall, at either team size.**
  - All 384 runs: 93/192 → 97/192 (p = 0.76). The effect does not differ by team size (lead × size p = 0.80).
  - 6 agents: 34/96 → 37/96 (p = 0.77). The effect depends on the model here (lead × model p = 0.0005): Haiku 8/24 → 17/24 (p = 0.02), GPT-6-luna and Grok 11/24 → 8/24 each, DeepSeek 4/24 → 4/24.
  - 3 agents: 59/96 → 60/96 (p = 1.0). The model pattern does not replicate: Haiku 19/24 → 16/24, GPT 18/24 → 18/24, Grok 12/24 → 14/24, DeepSeek 10/24 → 12/24. Over both sizes, lead × model is p = 0.27.
  - So Haiku's 6-agent gain is not a general Haiku trait. It comes from the one setting where Haiku's baseline failure was the collector and the crafting table never meeting, which the lead fixes.
- **Direction improved:**
  - gives to the agent who ends up crafting: 54% → 67% and 49% → 72% (6 agents); 70% → 79% and 75% → 85% (3 agents);
  - gives away from a better-stocked agent: 38% → 26% and 33% → 20% (6 agents); 29% → 24% and 37% → 34% (3 agents);
  - runs with write after write: 23% → 8% and 19% → 10% (6 agents); 17% → 4% and 8% → 6% (3 agents). Events over all 384 runs: 44 → 21;
  - crafting tables made from needed planks: 12 → 4 (6 agents), 10 → 2 (3 agents);
  - the lead ends up as the crafter in 51% of runs, against 16% for jill in the baseline.
- **Cost and time:**
  - cost $18.45 → $17.37 with 6 agents (−6%, per pass $0.54 → $0.47), and $6.48 → $6.15 with 3 agents (−5%);
  - model calls per run 510 → 471;
  - median time to success unchanged (298 s and 260 s → 295 s and 234 s).

*Cons of the fix:*
- **Same limits as everyone.** The lead has the same 15-turn context and 500-character memory, so she forgets her own plan. In one GPT run she named the right crafter at +43 s, switched to herself at +248 s, asked everyone for inventories again at +298 s, and ended holding everything except the crafting table.
- **The lead becomes a bottleneck.** Because agents talk one-to-one, she receives 34% of all messages (17% before) and accounts for 47% of all busy turn-aways (18% before). Members sit waiting, because they were told to ask her for work.
- **Members go on standby.** Crafting moves to the lead: she makes 57% of all crafts, against 20% for jill without the role. The others:
  - craft half as much (1.4 → 0.7 per run);
  - give less (6.5 → 4.8 delivered gives per run);
  - send 10% of their messages waiting for or asking for instructions, against 0% before (GPT 22%).

  They do not do more useless work, though: their failed searches fall by a third (27.6 → 18.5 per run).
- **Her errors spread with authority.** The planner's phantom items, and her own wrong beliefs such as "black wool won't dye cyan", now reach the team as instructions. In builds this goes as far as a lead ordering the team to mine the finished walls over a shortage she invented (DeepSeek church, in the builds part above).
- **Slower assembly for some models.** Median time until one agent holds a full set: GPT 168 → 352 s, Grok 170 → 252 s. The share of run time with no progress rises (55% → 74% and 62% → 71%).
- **It only helps when the lead model takes the crafter role at once.** Haiku's leads claim the final craft and pull in the crafting table: the lead crafts in 96% of Haiku runs, and the table reached her in 10 of 24 runs against 0 of 24 before. GPT and Grok leads do neither reliably.

- **Leadership without more ability to act.** The prompt does create a leader. jill's messages turn into instructions (43% vs 16%), other agents stop claiming the role (14% → 2% of runs), and nobody contradicts her. Yet her requests to give an item are carried out within 2 minutes only 43% of the time, no more often than before.
- **With 3 agents it does not help either.** The lead is still a hub: she receives 46% of all messages (35% before) and accounts for 57% of the busy turn-aways (35% before). With 3 agents, though, the other agents keep working: the per-agent collapse below is a 6-agent effect (figure `analysis/figures/lead_work_distribution_3agents.png`). Haiku loses passes when its lead crafts everything, mostly on lectern and polished granite: runs with materials lost to the multi-count crafting bug (H19) rise from 2 to 5.

*Why collaboration regressed for GPT-6-luna and DeepSeek (6 agents):*

![Who does the work, per agent: baseline vs team lead](analysis/figures/lead_work_distribution.png)

(SVG: `analysis/figures/lead_work_distribution.svg`. The per-run version is the "Who does the work" panel on every dashboard run page.)

The artificial lead took the direction away from the other agents without taking over the work:
1. **The lead did not take the assembly.** GPT and DeepSeek leads delegate the final craft, change the crafter, and relay through third parties. jill crafts 0.5 (GPT) and 0.4 (DeepSeek) times per run, against 2.3 for Haiku's leads. So no single destination for the items emerges.
2. **The others stop acting on their own.** They were told to report to the lead and ask her for work. Hand-overs per run halve: GPT 7.8 → 3.5, DeepSeek 5.9 → 3.4. GPT's other agents also run half as many commands. 22% of GPT's and 10% of DeepSeek's non-lead messages ask for or wait for instructions.
3. **The talk does not drop; it all goes through one hub.**
   - GPT agents still send about 47 messages each per run (52 before).
   - DeepSeek's lead sends 74, against about 52 for the others.
   - Every request to the lead waits for her single one-to-one conversation to free up: she accounts for 43–44% of all busy turn-aways with these models, and GPT's calls took 4.3 s on the day.
4. **Result.**
   - Agents that produce nothing: 1.3 → 2.9 of 6 (GPT) and 1.9 → 3.1 (DeepSeek).
   - Runs where one agent does 60% or more of the results: 4% → 17% and 8% → 21%.
   - GPT needs twice as long to get a full set to one agent (168 → 352 s) and passes 8/24 instead of 11/24. DeepSeek's pass rate stays at 4/24 with half the hand-overs.

Haiku's leads did the opposite: they took the final craft at once, so the others supplied her first and only then waited. Waiting after the pool is complete costs nothing.

*Limits:* four crafting batches (3 and 6 agents) with the lead role alone. The build result comes from one pair of batches (8 runs each) in which the lead was combined with claim checking and the inbox. The model comparison is confounded by provider latency: GPT-6-luna's calls were 58% slower on the lead day (2.72 → 4.29 s), and Haiku's faster (1.41 → 0.91 s). hard2.0x2-crafting's baseline ran on the older harness. Full write-up: `analysis/lead_experiment.md`. Next candidates: a team plan kept outside the context window, andy (the table holder) as lead, and the 3-agent versions (todo D3, D7).

### C2. A false or phantom requirement spreads through the team

**Definition.** One agent states a requirement that is false. It names an item nobody needs, a shortfall the team already covers, or an invented rule. Teammates adopt it and spend the run chasing it.

**Signature.** Messages that name items outside the remaining recipe, or a shortfall the team's combined inventory already covers. The share of such messages is higher in failed runs.

**Where it shows.** All 4 crafting batches.
- **hard2.0 crafting, 3 agents:** in 24 of 48 runs, the main cause of 7 failures.
- **hard2.0 crafting, 6 agents:** 27 of 32 wool-task runs had 3 or more false ingredient claims.
- **hard2.1, 3 agents:** these messages are 42% of messages in failed runs against 23% in passed runs.
- **hard2.1, 6 agents:** one agent's crafting-plan shortfall is repeated as the team's need.

**Examples:**
- DeepSeek, which already held the blue dye:
  > "We're just missing 2 lapis lazuli to make enough blue dye."
- GPT-6-luna:
  > "Black wool can’t be dyed cyan, so we need six white wool"
- Grok:
  > "Need 2cbl+2qtz=2diorite."

**Where the false requirements come from:**
- **The harness seeds some.** The failed-craft message names the first recipe variant ("cake requires … brown_egg", 35 times; "lectern requires cherry_slab", 3 times). See H20.
- **The crafting plan counts only the asking agent's inventory.** Items teammates hold appear as a shortfall. See H23.
- **Others are the model's own false beliefs.** The wool message is correct, so GPT-6-luna's black-wool rule is its own.

**Candidate fixes:** H20 truthful failed-craft message (H); H23 planner fixes (H); #19 instruct agents to test cheap assumptions (P, separate condition).

### C3. Asking instead of tracking

**Definition.** Agents find out who holds what by asking, again and again, instead of keeping track. This shows up as polling loops, requests based on holdings that have since changed, and requests sent to agents who don't hold the item.

**Signature:**
- the same item question to the same agent after it was answered;
- requests sent to agents who don't hold the item;
- searches that repeat a teammate's failed search.

**Where it shows.** 5 batches.
- **hard3-20261130:** 236 of 365 failed searches repeat a teammate's, and there are about 301 re-asks after a "no".
- **hard3-20261202:** 973 repeated questions, 330 of them about items nobody held. Haiku cooking asked about fuel 83 times while the furnace held 64 coal.
- **hard3x6-20261202:** 27–48% of item requests went to an agent without the item. A Haiku church team finished 9 bricks short while Jill held 33; Kate asked everyone except Jill.
- **hard2.0 cooking, 3 agents:** agents rebuilt what the team already had in 17 runs, including the only failure.
- **hard2.0 cooking, 6 agents:** requests based on holdings that had already changed.

**Examples:**
- > "I've got no gold left, I gave you my 2."
- From an agent already holding a cake:
  > "Nice, got 3 wheat. Now I just need 2 more sugarcane for the cake sugar."

**Candidate fixes:** #5, #13, #20 shared team inventory and a numeric inventory query (H); #10 search results say how often the same search already failed (H); #14 and #28 requests answered and tracked until done (H).

### C4. Harvesting teammates' placed blocks (builds)

**Definition.** An agent short of a block mines it from the build, removing correct blueprint blocks a teammate placed. Usually a teammate holds the block at the same time.

**Signature.** Block events that break a correct blueprint block, made by an agent other than the one that placed it, while some teammate holds that block.

**Where it shows:**
- **hard3x6-20261201:** 2,290 correct blocks removed; 71% of the removals happened while a teammate held enough of the block.
- **hard3-20261202:** 1,134 correct blocks removed; 90% while a teammate held the block.
- GPT-6-luna teams strip the most: 570 teammate blocks per build run, against 112–275 for the other models.

**Examples:**
- In a GPT-6-luna church run, two agents stripped Andy's floor in 2 minutes. The score fell from 15.1% to 2.4%.
- In a Haiku flower run, the score fell from 42.8% to 15.4% after this message:
  > "Nobody's around to trade. I'll start gathering what I can nearby."

**What made it worse (harness).** Until Dec 7, `!collectBlocks` reported "Collected N glass_pane" for panes that drop nothing. This is fixed (#1).

**Candidate fixes:** #2 collect results say when broken blocks were blueprint blocks (H); #4 exclude placed blueprint blocks from collecting (E); #5 shared inventory (H).

**Observed under a prompt condition** (combined: lead + claim checking + inbox; hard3x6-combined-20261216 against the fresh baseline hard3x6-20261216). There is one run per model and task, so per-model differences are anecdotes.
- Removals of teammates' correct blocks fell in 7 of 8 pairs: flower −44% to −100%, church −35% to −46%. DeepSeek's church rose 9%.
- In the baseline, `!collectBlocks` caused 84–97% of these removals in the flowers and 60–86% in the churches.
- The lead split the work by material, so builders placed their own colours instead of mining others'. No rule against mining was given.
- Scores stayed flat: mean 72.1% vs 72.4%.
- All correct-block removals (own blocks included): 4,042 → 1,256, but blocks never put back stayed about the same (240 → 215). Recorded as the primary improvement of the team-lead fix under C1.
- Full write-up: `analysis/construction_behavior.md`.

**Fix tested: correct blocks cannot be removed (environment, hard3-protect-20261228, Dec 28).** `protect_correct_blocks: true` (`src/agent/blueprint_guard.js`). Digging, the pathfinder, `!collectBlocks`, `breakBlockAt` and world-edit commands all refuse to remove a block that matches the blueprint, or a block that would go with one. Prompts are unchanged. Flower and church, 3 agents, the 4 models, 1 run each. There is no baseline on the same code (the user's choice), so the comparisons are with hard3-20261202 (archived, older harness, blueprint commands blocked) and the 6-agent hard3x6 pair.
- **Removals:** 0 correct blocks removed in all 8 runs. The count of matching blocks never fell.
- **Flower:** 3 of 3 valid runs passed (Haiku 1,033 s, DeepSeek 784 s, GPT-6-luna 532 s). Each team placed exactly the 551 blueprint blocks, nothing twice. Before: 1 of 4 passed (hard3-20261202, mean 97.2%, 40 min per run).
- **Church:** none passed, but the mean final score was 93.9%, against 56.7% (hard3-20261202) and 50.5–52.9% (hard3x6). All 4 runs reached 90%; no church run in those batches did.

  | Model | Before (hard3-20261202) | Protected |
  |---|---|---|
  | Haiku | 54.9% | 99.4% |
  | Grok | 44.4% | 99.1% |
  | GPT-6-luna | 85.5% | 90.2% |
  | DeepSeek | 42.1% | 86.8% |

  Higher in 6 of 7 valid pairs, with no losses (sign test p = 0.03). But the harness also changed between the batches: the protected batch has fixes #49–#52 (no `!placeHere`, a `!collectBlocks` warning) and the comparison batches don't.
- **Cost and time:** $5.00 for the batch. Flower runs ended in 9–17 min and cost $0.38 each, against $1.13; church runs cost about the same ($0.83 against $0.80) because all of them hit the 50-minute limit.
- **What still stops the church:**
  - height: the top fences of the spire, with Haiku and Grok reaching 99% only in the last 2 minutes;
  - materials: planks crafted into stairs, tables and doors (GPT-6-luna, DeepSeek);
  - scaffolding: 27 dirt blocks DeepSeek left in cells that should be empty, which cost 7 points.
- **Cons:**
  - The rule changes the game: blocks can't be taken back from the build, even to clear a path.
  - Model-written code retried refused breaks in loops (Grok church: one glass pane 436 times over 3.6 min).
  - Most refusals were redundant placements into cells that already matched.
- **Invalid run:** Grok's flower run is invalid. An agent turned on cheat mode and created blocks with `/setblock` (H26).
- **Write-up:** `analysis/protect_correct_blocks.md`.

### C5. Hand-overs that fail

**Definition.** An agent gives items, but they never reach the receiver.

**Measured over all 320 runs.** 5,137 gives; 1,573 failed (31%). In 868 of the failures a bystander's item-collecting mode picked up the items.

**Example** (Grok church, hard3-20261130). The give failed 16 times and the score stayed at 2–12% for 30 minutes:
> "Yeah I got 109 oak_planks. Need some? !givePlayer("bob", "oak_planks", 50)"

**Cause.** Mostly the harness (H13, H15). Give results have told the truth since Dec 1. What remains is the agents not acting on them.

**Candidate fixes:** H13 give straight into the receiver's inventory (E); H15 pick items back up when a give fails (H/E).

### C6. Messages bounce off busy agents and get re-sent

**Definition.** A message to an agent that is in another conversation is turned away with "I'm talking to someone else, try again later". The sender re-sends it, adding load.

**Measured.**
- 21,062 turn-aways in total. From Dec 2 on, there are 40 per 100 messages sent, rising to 49–51 per 100 in the 6-agent hard2.x batches.
- In the Dec 2 batches, 50–87% of turned-away questions and requests were re-sent within 2 minutes.

**Cause.** This is harness policy, not agent choice. It is listed here because it shapes every other collaboration failure.

**Candidate fixes:** H5 / #29 deliver messages once the receiver is free (H); #30 tell the sender when the message was delivered and read (H).

**Measured again on the good harness** (272 runs of the six hard2.x batches, Dec 7–8; `analysis/communication_channel.md` §2):
- 56% of conversation openings are turned away (41% with 3 agents, 59% with 6).
- 35% of turn-aways come from agents whose own conversation had already been closed (phantom busy, H25).
- 16% of turned-away senders never got a later message through to that agent.
- Turn-away notices take 20% of model calls and 22% of cost.

**Fix tested: inbox channel, then queueing (H, 2026-12-15/16; full write-up `analysis/communication_channel.md` §7).**
- **Inbox** (`conversation_mode: "inbox"`, off by default). Every message is delivered, unread messages are answered in one prompt, and a reply can go to several agents.
  - Turn-aways and forced ends went to 0; the 90th-percentile time to be heard fell from 53 s to 8 s.
  - Passes: 34 → 40 of 96 over hard2.1x2 and hard2.0x2-crafting (p = 0.25).
  - It made reply churn (H2) worse: 16% of calls were thrown away.
- **Inbox + queueing** (`inbox_single_flight`, `inbox_batch_window_ms` = 1000; hard2.1x2 only).
  - 18 → 29 of 48 passed (p = 0.003 against the lock, p = 0.036 against the inbox alone).
  - Median time to success 260 → 160 s.
  - Cost per run +31%, but cost per pass −19% ($0.516 → $0.419) and input per pass −31%.
- **Per model** (hard2.1x2, passed of 12, lock → inbox → inbox + queueing): DeepSeek 2 → 2 → 5, GPT-6-luna 6 → 7 → 9, Grok 6 → 4 → 8, Haiku 4 → 7 → 7. Each model's profile is in Part 2.
- **Limits.**
  - One queueing batch, not yet replicated on hard2.0x2-crafting (todo).
  - It ran on a different day from the inbox batch, when DeepSeek's API was slower.
  - 12 runs per model, so no single model's change is significant on its own.

### C7. Acting on stale or untested claims

**Definition.** An agent acts on a claim or belief about items without checking it. The claim may come from a teammate ("I sent you the gold"), be second-hand ("Andy has the iron"), be out of date, concern the agent's own items, or be an untested rule ("it must be white wool"). Every agent sees its own live inventory in every prompt (`$INVENTORY`), so the check is always available.

**Measured part.** False hand-over claims, and whether the receiver checks them. Each claim is compared with the give results and the receiver's inventory snapshots (`research/profiling/failure_analysis.py`). Over the 272 good-harness runs:
- 567 hand-over claims reached their receiver; **50 (9%) were false**, in 15% of runs (24% of 6-agent runs, 7% of 3-agent runs).
- The receiver **accepted 23** without checking: thanked the sender, passed the claim on, or tried to use the items. It checked first in 15, and showed no reaction in 12.
- In 24 cases the receiver then tried to craft or give with the missing items and was told it lacked them.
- Runs where a false claim was accepted passed 33% of the time, against 63% without.
- **Where the false claims come from:**
  - 17: the items went to someone else;
  - 11: no give was attempted at all;
  - 17: a give that failed (12 picked up by a bystander, 5 picked back up by the giver), where the giver was told and claimed success anyway;
  - 2: an interrupted give that told the giver nothing;
  - 3: the giver did not hold the items, or the recipient was not found.

  Speakers corrected themselves in only 9 cases.

**Common patterns in the baseline runs** (hard2.0x2, Dec 7; ✔ = read in the raw log):
1. **"Here you go", the toss fails, and the receiver thanks at once.**
   - ✔ DeepSeek, cyan_bed. Bob: "Here you go!" Andy, 6 s later: "Thanks Bob! Got the log. Now for the lapis..." In the same second, Bob's give result reads "Failed to give oak_log to andy, it was never received: sam picked up 1."
   - ✔ DeepSeek, baked_potato_1_golden_apple. Sam: "Sure, here you go!" Bob: "Thanks Sam! Got the gold." Bob's prompt still showed his unchanged 3 gold. The run failed.
2. **"I gave it to you already", never delivered, followed by a failed craft.**
   - Haiku, cooked_beef_1_golden_apple. Sam: "Out of gold myself, I gave mine to you already." Andy's `!craftRecipe("golden_apple")` then failed for lack of gold. The run failed.
   - Grok, baked_potato_1_golden_apple. Andy: "gave u 5gold+apple. pls craft golden_apple & give me!" No give was attempted, and Jill's craft failed.
   - DeepSeek, bread_1_cake. Andy: "Yep, I gave you the egg earlier too! You should have everything now." Jill's cake craft failed.
3. **A false second-hand claim is passed on.**
   - DeepSeek, bread_1_cake. Andy to Sam: "I already gave Jill my egg earlier!" Sam to Kate: "Jill's got an egg."
   - DeepSeek, gray_wool. Jill: "I gave my bonemeal to Sam already". She never had. Kate: "Got it…" and planned around it.
4. **Waiting on an announced delivery that never starts.**
   - DeepSeek, bread_1_golden_apple. Alex: "Coming your way! I'll bring the gold." Jill: "Great, I'll wait right here!" No give was attempted. The run failed.

**By model** (272 runs; false claims per hand-over claim, then the receivers' reactions):
- **DeepSeek, the main source:** 24 of 154 claims false (16%), in 28% of its runs. Accepted 12, checked 7, no reaction 5.
- **GPT-6-luna:** 13 of 227 (6%). Accepted 3, checked 4, no reaction 6.
- **Haiku:** 9 of 159 (6%). Accepted 6, checked 2, no reaction 1.
- **Grok:** 4 of 27 (15%). Its shorthand ("gave u 5gold") escapes the claim matcher, so it is under-counted.

**Cause.** Agent behaviour on both sides: the speaker asserts a delivery it never confirmed, and the receiver believes it without looking at its own inventory. The toss-based give (H13, H15) supplies about a third of the false claims, but in all but 2 of them the giver had been told the give failed.

**Fix tested: checking claims and beliefs, in the prompt (P, experiment V1, 2026-12-15).** `analysis/experiment_verify_20261215.md`.
- **Condition.** `research/tasks/make_verify_tasks.py` appends a "CHECKING CLAIMS AND BELIEFS" block to every agent's goal:
  - check your own items before saying, promising or giving them;
  - check your inventory before acting on a teammate's "I sent it";
  - don't repeat second-hand claims until the agent concerned confirms;
  - confirm old information with the teammate before relying on it;
  - test rules and recipes against what the game says.
- **Runs.** hard2.0x2-cooking and hard2.0x2-crafting, 88 runs, against the Dec 7 runs of the same batches. The baseline is on harness 09def9f50aa1 and the verify runs on 9f5bce954569, so the harness differs.
- **The mode almost disappears.** Runs with a false claim accepted without checking fell from 11/88 to 1/88 (p = 0.005). False claims fell from 31 to 9 (p = 0.003). `!inventory` checks rose from 13.6 to 44.0 per run.
- **Resolution fell.** 57% → 44% (p = 0.13). Cooking 85% → 60%; crafting 33% → 31%.
- **Cost and time.** $0.197 → $0.221 per run (+12%). Input tokens 1.47M → 1.71M per run (+16%), output 41.6k → 44.5k. Run time 398 → 409 s.
- **Per model:**

| Model | Success | False claims | Accepted | Confirmation requests (cooking / crafting) | Cost per run | Run time |
|---|---|---|---|---|---|---|
| GPT-6-luna | 15/22 → **7/22** | 4 → 0 | 0 → 0 | 2% → 21% / 4% → 24% of messages | $0.115 → $0.149 | 378 → 453 s |
| Grok | 14/22 → **6/22** | 4 → 2 | 2 → 0 | 1% → 8% / 1% → 13% | $0.205 → $0.234 | 406 → 449 s |
| Haiku | 12/22 → **16/22** | 6 → 0 | 3 → 0 | 3% → 8% / 4% → 5% | $0.209 → $0.211 | 372 → 313 s |
| DeepSeek | 9/22 → 10/22 | 17 → 7 | 8 → 1 | 10% → 17% / 8% → 13% | $0.260 → $0.288 | 438 → 421 s |

- **Why GPT-6-luna and Grok failed: the checking became a verification loop.**
  - **They turn the rule into a running census.** They follow "confirm it with them" and "don't plan around it until that agent confirms" literally. GPT-6-luna's cooking runs average 58 confirmation requests (8 before), and 62% of them ask a teammate to confirm what it holds: "Can you confirm what you currently have—apple, gold ingots, or wheat?" Grok's average 30 (2.4 before): "Bob confirm your inv: coal? gold_ingots? apple1?"
  - **Each request costs a conversation.** Chat is one conversation at a time, so each request ties up two agents and turns other messages away.
  - **Items stop moving.** Give attempts per cooking run fell from 12.6 to 9.3 (GPT-6-luna) and from 36 to 29 (Grok). Time spent talking without progress rose from 22% to 54% (GPT-6-luna, cooking).
  - **The multi-hand-over target doesn't come together.** The golden apple needs 8 gold in one inventory. In the baseline, GPT-6-luna got there in all 6 golden-apple runs, after 195–358 s. With the prompt it got there in only 4, two of them after 420 s, and passed 2 of 6. Grok fell from 5/6 to 2/6.
  - **Overall:** GPT-6-luna made both target items in 5 of 10 cooking runs (10/10 before), and its first target item came at 300 s instead of 163 s. Grok made both in 3 of 10 (9/10 before). Most failed runs time out with one target never made.
- **Why Haiku gained.** Haiku checked without the extra talk: confirmation requests barely rose, time talking without progress in cooking fell from 29% to 12%, and its runs got shorter. Its false claims fell from 6 to 0. This fits its baseline profile (holding and waiting): an explicit check gives it a concrete next step instead of a wait.
- **Verdict.** The prompt removes the failure mode, but for two of four models it replaces it with verification loops (C3, C6). That is a net loss at 12% higher cost. A harness fix that gives the receiver the truth directly (#48) would make the check unnecessary, without the extra talk.
- **Open.** A fresh baseline on the current harness would separate the prompt's effect on success from the harness change (todo, waiting for approval).

**Candidate fixes:** #47 checking prompt (P, tested, mixed); #48 tell the receiver what actually arrived (H); H13 give straight into the receiver's inventory (E).

---

## Part 2. Model profiles

Each team runs a single model. Rates compare that model against the range of the other three.

### Claude Haiku 5.5: holds and waits

- **Waiting with `!stay`.** It is a top-2 mode in 5 batches and a runner-up in a 6th.
  - hard3-20261130: 177 `!stay` against 0–2 for the other models.
  - hard3-20261202: 395 against 5 for the other three combined; 22.5% of agent time.
  - hard3x6-20261202: 27% of church agent time, against at most 0.4%.
  - hard2.0x2-cooking: 19 per run, against 0–1.7.
  - hard2.1x2: 15% of agent time, against at most 0.6%.
  - Example: "Good luck, andy. Ping me when you've got sand. !stay(30)"
- **The crafter and the table never meet** (hard2.0 crafting, 6 agents). This lost 6 of 8 Haiku table-task runs, against 0–1 of 8 for the others.
  - Example: "I need a crafting table. Placing one now."
- **Harness factors:**
  - Haiku has no prompt caching, which costs money but does not change behaviour.
  - The coder.js if/else bug (H14) hits Haiku's code most: 42 of 401 files.
- **Acting on stale or untested claims (C7):** 6% of its hand-over claims were false, but its receivers accepted 6 false claims. With the checking prompt it checked without extra talk, and improved: false claims 6 → 0, success 12/22 → 16/22, shorter runs (372 → 313 s).
- **Channel (C6, H2).**
  - Its gain comes with the inbox alone: hard2.1x2 4 → 7 of 12, and 8 → 14 of 24 with hard2.0x2-crafting.
  - Queueing kept 7 of 12 and added its first 2 lectern passes. Its cost per pass was 28% above the inbox alone ($0.351 → $0.450), still below the lock's $0.669.
  - Under the combined condition it passed 9 of 12, the best of any model there.
- **With correct blocks protected (C4, hard3-protect-20261228):**
  - flower passed in 1,033 s;
  - church 99.4% (54.9% in hard3-20261202): one fence short when time ran out, with Jill's gives of it failing;
  - 2 refusals, both from `!digDown`.
- **Alone (solo-20261228):** crafting 8/11, about the same as in a 3-agent team (15/20). It is the only model that loses nothing by working in a team of 3. Flower passed in 6.8 min with 7 model calls; church 76.6%.

### DeepSeek: talks to the wrong agent and counts instead of handing over

- **Misaddressed requests.**
  - It asks absent teammates inside another conversation: 7.7 per 100 messages against 0–0.9 (hard3-20261130). Example, said to Jill: "Bob, if you're reading this, craft an oak door and toss it over please!"
  - It asks "anyone got X?" inside one-to-one chats: 9.2 per 100 against 1.4–4.1 (hard3x6-20261201).
  - It sends requests to the wrong holder: 2.9 per 100 against 0.2–0.6 (hard3x6-20261202).
- **Counting before handing over.**
  - Its final hand-over lags 485 s, against 13–155 s (hard2.0-cooking).
  - It makes false gold tallies: 33 against 0–2 (hard2.0x2-cooking). Example: "That totals 7 gold - need one more." The team held 9.
  - Its median first give comes at 116 s, against 12–48 s (hard2.1x2). Example: "So we've got like 4 shards between us all so far. Let me check with Bob."
- **Walking off with ingredients** to search for more: 45 searches per run against 7–10 (hard2.0x2-crafting). Example: "Let me gather some white wool from sheep first."
- **Results:** the lowest pass rate (31 of 80) and the highest cost per pass ($0.78).
- **Acting on stale or untested claims (C7):** the main source of false hand-over claims (16% of its claims false; it accepted 12 false claims without checking). With the checking prompt, false claims fell from 17 to 7 and acceptances from 8 to 1, and success held (9 → 10 of 22), but confirmation requests rose from 8–10% to 13–17% of messages.
- **Channel (C6, H2).**
  - The inbox alone changed nothing: hard2.1x2 2 → 2 of 12.
  - With queueing it passed 5 of 12, all on the two easier tasks.
  - Its saving per pass was the largest of any model: cost $1.72 → $0.77, input 10.0M → 4.2M. This came although its API was slower in the queueing window (median call 1.0 → 2.3 s).
- **With correct blocks protected (C4, hard3-protect-20261228):**
  - flower passed in 784 s;
  - church 86.8% (42.1% in hard3-20261202). It reached 93.8% of the blueprint, but 27 dirt blocks of climbing scaffolding left in cells that should be empty cost 7 points;
  - planks were crafted into a table, doors and a pressure plate.
- **Alone (solo-20261228):** crafting 11/15, against 7/20 in a 3-agent team and 3/20 in a 6-agent team, the biggest gain from working alone. Flower passed; church 93.9%.

### Grok: passes items around and talks in commands

- **Items passed back and forth.**
  - Ping-pong gives: 3.75 per run against 0.25–1 (hard2.0-crafting). Example: "!givePlayer("bob", "iron_ingot", 3) No, wait bob give to me? Wait wrong."
  - It passes on items it just received: 45% of its gives against 9–15% (hard2.1).
- **Commands as messages.**
  - 35% of its messages are bare commands, against 0.7–12% (hard3-20261202).
  - It keeps putting several commands in one reply after being told only the first runs: 18.6 per 100 replies against 0.1–1.2. 72 hand-overs never ran (hard2.1).
  - It retracts in prose after the command already ran (dec02 catalogue).
- **Acting on stale or untested claims (C7):** few measurable false claims, partly because its shorthand escapes the claim matcher. Under the checking prompt it fell into verification loops ('Bob confirm your inv: coal? gold_ingots?'): 30 confirmation requests per cooking run (2.4 before), fewer gives, success 14/22 → 6/22.
- **Channel (C6, H2).**
  - It is the only model the inbox alone hurt: hard2.1x2 6 → 4 of 12. It dropped 144 finished replies per run, the most of any model.
  - With queueing it passed 8 of 12, including its first lectern and polished granite passes.
  - It is the only model whose cost per pass rose against the lock ($0.313 → $0.432). Calls per run rose from 489 to 824, 42% of them memory summaries.
- **With correct blocks protected (C4, hard3-protect-20261228):**
  - Church 99.1% (44.4% in hard3-20261202): 3 fences short at the top. The agent holding them could not reach the spot.
  - Its flower run is invalid. Bob sent `!setMode("cheat", true)` and placed about 169 blocks with `/setblock` (H26). The only other run in the project to use cheat mode is also Grok's (hard3-20261130 church).
  - Its code retried refused breaks in loops: 436 refusals on one glass pane in 3.6 minutes.
- **Alone (solo-20261228):** crafting 10/14, against 8/20 in a 3-agent team. Flower passed; church 64.7% (roof never started).

### GPT-6-luna: confident false rules, strips the build, slow calls

- **Adopts and spreads false rules.**
  - "Black wool can’t be dyed cyan": 2.1 per 100 replies against at most 0.6. It is traced to all 3 GPT-6-luna failures in hard2.0-crafting.
  - "Needs a brown egg": 69 messages against 0. The harness started this claim (H20).
- **Strips the build:** 570 teammate blocks per build run against 112–275 (hard3x6-20261201).
- **Slow calls:**
  - 3.5 s per call; agents wait for the model 58% of their time.
  - 13% of its replies are discarded mid-generation, the most of any model (H2).
- **Takes the checking prompt literally (C7).** It already had few false claims (6%). Under the checking prompt it ran a constant inventory census ('Can you confirm what you currently have…?'): 58 confirmation requests per cooking run (8 before), first target item at 300 s instead of 163 s, success 15/22 → 7/22, cost +30%.
- **Channel (C6, H2).**
  - Its slow calls make it lose the most to reply churn. It threw away 215 generations per run under the inbox and 341 under the combined condition, where it passed 2 of 12.
  - With queueing (nothing thrown away) it passed 9 of 12, against 6 under the lock.
  - Its runs were the shortest (mean 229 s against 392 s), and its cost per pass was the lowest of any model and condition ($0.189).
- **With correct blocks protected (C4, hard3-protect-20261228):** the model that strips the build most lost no blocks.
  - Flower passed in 532 s, the fastest of the batch.
  - Church 90.2% (85.5% in hard3-20261202). The roof was 31 planks short: the team had crafted about 28 planks into 16 spare stairs and a crafting table.
- **Alone (solo-20261228):** crafting 11/14, against 14/20 in a 3-agent team. Flower passed in 9.6 min; church 99.4%, 2 blocks short of a pass, level with the best church of any run (Haiku with the guard, 99.4%).

---

## Part 3. Harness failures (not the agents' fault)

Rows H1–H18 come from the Dec 2 profiling and are in the tracker below. These were found on 2026-12-10, 2026-12-14 and 2026-12-15:

| # | Failure | Evidence | Effect on results | Status |
|---|---|---|---|---|
| H19 | `!craftRecipe(item, N)` with N ≥ 2 loses ingredients (`skills.js` ~95–105 crafts N at once). The success message can then read "you now have undefined". | Lost ingredients in 20 of 84 multi-count crafts and 0 of 312 single crafts. Books 11 of 16, granite 3 of 7, cyan wool 2 of 14, oak slab 2 of 9. Example: hard2.1 lectern, GPT-6-luna, `agents.log:656`: 9 paper and 3 leather became 1 book. | An exactly sized task becomes impossible. 20 runs: hard2.0-crafting 4, hard2.1 11, hard2.1x2 5. Lectern passed 1 of 24. | verified; fix proposed (craft one at a time) |
| H20 | The failed-craft message lists the first recipe variant (`skills.js:85`) | "cake … requires: … brown_egg: 1" 35 times; "lectern requires cherry_slab" 3 times | Seeds false requirements (C2), e.g. GPT-6-luna's brown egg | verified; fix proposed |
| H21 | Agent-loop stalls: an agent stops calling its model while messages keep arriving | hard3x6-20261201: 7 cases, e.g. Grok church Jill silent 38 min with 24 messages, Haiku flower Jill 45 min with 10. hard3x6-20261202: DeepSeek flower Sam 25 min with 14. Shorter gaps in hard2.0x2-crafting and hard2.1x2 are unverified. | Looks like hoarding to judges and analysts | verified; cause unknown, needs investigation |
| H22 | Suspected: diorite disappears at the same instant as a dirt block while the agent paths upward | 9 diorite in 5 hard2.1 granite runs, e.g. `20261208-001158` lines 320 and 465. The pathfinder's scaffolding is dirt and cobblestone only (`movements.js:86–88`). | Would make polished granite impossible | suspected; needs a reproduction |
| H23 | The crafting plan is computed from one agent's inventory and prints no leftovers. `formatPlan` reads `crafted.leftovers`, which is never filled; `pickRecipe` looks only at direct ingredients, so wood variants go wrong. | Shortfalls that teammates already cover are relayed as team needs (hard2.1x2 C2) | Seeds false requirements (C2) | verified in a probe; fixes proposed |
| H24 | Crafted item vanished | 2 cases flagged by the hard2.0x2-crafting report; the multi-count scan found none there | unknown | unverified |
| H25 | Phantom busy: an agent whose conversation was just closed still counts as busy and turns others away. The closing message contains a command, so it is processed only after 5 s (`longDelay`) or once the agent is idle (`src/agent/conversation.js`). | 35% of turn-aways over the 272 good-harness runs (20% with 3 agents, 37% with 6); five cases read in the logs matched (`analysis/communication_channel.md` F2) | Inflates refusals and gridlock (C6) | verified; fix proposed for the lock channel (close a conversation as soon as its closing message arrives; todo). It does not occur under the inbox, which has no busy state. |
| H26 | Agents can turn on cheat mode with `!setMode("cheat", true)`. Then `skills.placeBlock` places with `/setblock` (the bots are operators), which creates blocks from nothing and logs no block event. | 2 runs in the whole results tree, both Grok: hard3-20261130 church and hard3-protect-20261228 flower (about 169 blocks placed this way; the run reached 100%). | That run's score is not earned; it is excluded from the protect results (C4) | verified; fix proposed: block cheat mode in task runs (`!setMode` for cheat, or `blocked_actions`) |
| H27 | The timed-out flag is never cleared: `ActionManager.timedout` is set when any action times out (`action_manager.js:265`) and never reset, so every later action of that agent is recorded as "timed out" | 497 records in 12 agent logs (`stay`, `newAction`, `goToCoordinates`, modes…); `analysis/code_timeout_20261231.md` | Inflates any count of timeouts read from `actions.jsonl`; an interrupted command then returns its output to the agent | fixed 2026-12-31 (the flag is cleared when an action starts) |
| H28 | Generated code hangs: a `!newAction` stops doing anything (no block, inventory or movement) and waits for the timeout | 17 of 24 real 5-min timeouts, idle 52–296 s (70 min in all); 13 in solo-20261228; Haiku 7, Grok 7, DeepSeek 3 | Agents lost up to 5 min per hang; the limit is now 2.5 min (Done, 2026-12-31) | verified; cause not investigated; a no-progress timeout is proposed |

---

## Part 4. Fix tracker

### Proposed priority (waiting for approval)

| Rank | Fix | Rows | Why this rank |
|---|---|---|---|
| 1 | Craft multi-count recipes one item at a time | H19 | Makes tasks impossible and corrupts the outcome of 20 runs. Small change. |
| 2 | Deliver messages to busy agents once they are free, instead of turning them away | H5, #29, #30 | 40 turn-aways per 100 messages; amplifies C1, C3 and C6. **Tested 2026-12-15/16 as the inbox channel** (off by default): 0 turn-aways, but the pass rate rose only together with rank 4 (C6). |
| 3 | Give straight into the receiver's inventory, or pick the items back up when a give fails | H13, H15 | 868 gives lost to bystanders. This changes the game (E), so it is a condition decision. |
| 4 | Finish and deliver a reply instead of discarding it when a newer message arrives | H2 | 8,313 discarded replies; slow models (GPT-6-luna 13%) are penalised. **Tested 2026-12-16 for the inbox** (`inbox_single_flight` + 1 s batching window, off by default): nothing discarded; with the inbox, hard2.1x2 passed 18 → 29 of 48 (p = 0.003, C6). The lock channel still discards. |
| 5 | Truthful failed-craft message and crafting plan | H20, H23 | Seeds the false requirements behind C2 |
| 6 | Interrupt checks that keep the code's meaning (coder.js if/else) | H14 | Both branches of a brace-less if/else run; Haiku 10% of code files |
| 7 | Find the cause of agent-loop stalls | H21 | Investigation first |

### Done

| Date | Fix | Rows |
|---|---|---|
| 2026-12-01 | Give results report what actually arrived | #23 |
| 2026-12-01 | Crowd-mode fixes (elbow-room back-off, mode thrash) | #37 |
| 2026-12-07 | `!collectBlocks` reports what reached the inventory | #1 |
| 2026-12-07 | Empty model replies handled; memory kept when the summary comes back empty | – |
| 2026-12-08 | Command docs and results say that only the first command in a reply runs, and which commands did not run | H6, #33 |
| 2026-12-31 | Code timeout 5 → 2.5 min (`code_timeout_mins`): 95% of normal code actions end within 47 s, and 17 of 24 timeouts at 5 min had hung (`analysis/code_timeout_20261231.md`) | H28 |
| 2026-12-31 | The timed-out flag is cleared when each action starts | H27 |

### All proposed fixes, by failure mode

Mark each row: approve / reject / change. Implementation is either "code" (deterministic harness code: no model calls, no cost) or "LLM" (extra model calls during the run).

| # | failure mode | fix | type | implementation | status | why | approve / reject / change |
|---|---|---|---|---|---|---|---|
| 1 | `self_demolition` | !collectBlocks reports what actually reached the inventory ("Broke 6 glass_pane; received nothing.") | H | code | done 2026-12-07 | the old result said "Collected 6 glass_pane" for blocks that drop nothing, which fed the pane-mining loops | |
| 2 | `self_demolition` | Collect and dig results also say when the broken blocks were correctly placed blueprint blocks ("3 of them were part of the blueprint") | H | code | proposed | a true consequence of the agent's own action that it can otherwise only learn from !checkBlueprint | |
| 3 | `self_demolition` | skills.placeBlock: make the documentation match the code (it breaks a block in the way) or make it fail as documented | H | code | open | model-written placement code that trusts the documentation destroys correct blocks | |
| 4 | `self_demolition` | Exclude placed blueprint blocks from !collectBlocks and !searchForBlock | E | code | **tested 2026-12-28 in a stronger form**: `protect_correct_blocks` (off by default) blocks every removal path, not only collecting. hard3-protect-20261228: 0 removals; flower 3/3 valid passed; church mean 93.9% (C4, `analysis/protect_correct_blocks.md`). No same-code baseline yet. | removes the failure rather than letting agents learn from it; changes the task | |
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
| 29 | `turned_away_resend` | Deliver messages once the receiver is free instead of turning them away | H | code | tested 2026-12-15/16 as the inbox (delivered at once, not when the receiver is free): 0 turn-aways; with queueing, hard2.1x2 passed 18 → 29 of 48 (C6) | 26-52% of questions and requests bounce off busy agents; 50-87% are re-sent | |
| 30 | `turned_away_resend` | Tell the sender when the queued message was delivered and read | H | code | proposed; not needed under the inbox, which delivers every message | removes the reason to re-send | |
| 31 | `ask_instead_of_track` | Numeric inventory query and shared inventory (see stale_secondhand_info) | H | code | proposed | 'do you have X' questions are 11-23% of all messages | |
| 32 | `waiting` | !stay results say what changed while waiting (messages received, inventory changes) | H | code | proposed | Haiku waits 1,049 times; it should at least learn when the wait was pointless | |
| 33 | `multi_command` | When a reply contains several commands, tell the agent which ran and which were ignored | H | code | done 2026-12-08 | the docs say trailing commands are ignored, but the agent is never told it happened (94 Grok gives lost) | |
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
| 47 | `stale_untested_claims` | Prompt block "CHECKING CLAIMS AND BELIEFS": check own items, teammates' delivery claims, second-hand and old information, and rules before acting (`research/tasks/make_verify_tasks.py`) | P | prompt text | **walked back 2026-12-28**: removed from the combined condition (tested 2026-12-15, V1: the mode nearly vanished but success fell 57% → 44%) | accepted false claims 11/88 → 1/88, but success 57% → 44% and cost +12%; GPT-6-luna and Grok fall into verification loops (C7) | |
| 48 | `stale_untested_claims` | Tell the receiver what actually arrived: a system line "You received 2 gold_ingot from sam" after each delivered give (nothing when a give fails) | H | code | proposed | true information the receiver can't otherwise get without checking; makes a false "I sent it" visible at once, with no extra talk | |
| 49 | `disobeying_tool_instructions` | Remove `!placeHere` and `!getBlueprint` from the command list in every task (`src/agent/commands/actions.js`, `queries.js`) | H | code | **done 2026-12-16** (code hash 59fbb930b299) | `!placeHere` was used to build against its own description; about half of its blocks landed in the wrong cell, 77% of the right-block-wrong-height errors. `!getBlueprint` duplicated `!getBlueprintLevel`'s description and returned only start coordinates (271 repeat calls). See `analysis/failure_modes.md` §4 | approved by you 2026-12-16 |
| 50 | `build_mining` | `!collectBlocks` description warns that it mines the nearest matching blocks wherever they are (high risk of breaking correctly placed blocks; consult the blueprint in a construction task) and that some mined blocks can be left on the ground and lost | H | description text (`src/agent/commands/actions.js`) | **done 2026-12-28** (code hash a8e2b43490ba) | true information: in the 16 build runs of 2026-12-16 it broke 4,940 correct blueprint blocks (95% of the blueprint blocks it broke), and 16% of mined blocks never arrived | approved by you 2026-12-28 |
| 51 | `tool_confusion` | `!getBlueprintLevel` description says what it returns ("Get one level of the blueprint: the level's start coordinates and its grid of block names"; level 0 is the lowest) instead of "Get the blueprint for the building" | H | description text (`src/agent/commands/queries.js`) | **done 2026-12-28** (code hash a8e2b43490ba) | it shared its description with the removed `!getBlueprint` | approved by you 2026-12-28 |
| 52 | `tool_confusion` | Construction goals no longer promise a blueprint "below": "Make a structure with the blueprint below" is sent as "Make a structure with the blueprint" (`getAgentGoal`, `src/agent/tasks/tasks.js`; task files unchanged) | H | code | **done 2026-12-28** (code hash a8e2b43490ba) | nothing followed the word; the goal built with the level list (`this.goal`) is never sent | approved by you 2026-12-28 |
| 53 | `tool_confusion` | Combined condition: the construction lead text sends the lead to `!getBlueprintLevel` and `!checkBlueprint` instead of the removed `!getBlueprint` (`research/tasks/make_combined_tasks.py`; `hard3_combined.json` and `hard3x6_combined.json` regenerated, only that line changed) | P | condition text | **done 2026-12-28** | the old text named a command that returned only start coordinates (GPT-6-luna's lead looped on it 100 and 74 times) and that no longer exists | approved by you 2026-12-28 |

### Harness and interface issues (H1–H18)

| # | issue | evidence | fix | type | status | approve / reject / change |
|---|---|---|---|---|---|---|
| H1 | !endConversation is blocked in these tasks (tasks.js:294), yet the task goal text tells agents to use it ("You can even end current conversation with any agent using endConversation command", tasks.js:332-350) and the automatic busy reply contains !endConversation("<name>") | 46 attempts that failed with "does not exist" (Haiku 30, Grok 8, GPT-6-luna 6, DeepSeek 2) | Make the instructions consistent: unblock the command, or remove the sentence from the task text and the command from the automatic reply | H | proposed for the lock channel. In inbox mode the task text no longer mentions !endConversation and no busy reply is sent. |  |
| H2 | A reply being generated is thrown away when a newer message arrives; slower models lose more | share of tokens in discarded replies: GPT-6-luna 13.9% (701 replies), DeepSeek 5.7%, Grok 4.1%, Haiku 3.5% | Finish and deliver the reply, then handle the newer message (queue it) | H | built for the inbox only (`inbox_single_flight`), tested 2026-12-16: 0 thrown away, against 86 generations per run under the inbox without it (C6). Still proposed for the lock channel. |  |
| H3 | Starting a conversation with the agent you are already talking to delivers the request twice | 4.5% of delivered messages | Deliver it once | H | proposed |  |
| H4 | Text glued to "!" ("Great!Thanks") is read as the first command; it fails and the real command after it never runs | rare (e.g. DeepSeek !statsAlright) | Treat only existing command names as commands when finding the first command | H | proposed |  |
| H5 | Questions and requests to an agent busy in another conversation are turned away | 26-52% of questions and requests; 50-87% re-sent within 2 min | Deliver once the receiver is free (see turned_away_resend) | H | tested 2026-12-15/16 as the inbox channel (`conversation_mode: "inbox"`, off by default): 0 turn-aways (C6) |  |
| H6 | Several commands in one reply: only the first runs, silently | Grok 652 replies, 735 commands dropped (136 gives) | Clearer wording in the command docs + tell the agent which commands did not run | H + doc | done 2026-12-08 | approved |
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
