# Flower task deep-dive: GPT-6-luna vs Haiku (Dec 2 runs)

Same task, same harness, same starting inventories, same team size: the only difference is the model. GPT-6-luna
finished the flower in both sizes (3 agents: 100% at 11.6 min, $0.16; 6 agents: 100% at 24.2 min, $0.58). Haiku did
not (3 agents: best 99.8%, final 97.1% after 50 min, $1.27; 6 agents: best 97.8%, final 97.1%, $2.60). Explain why,
with evidence.

## Inputs

- Runs and shared numbers: `research/profiling/flower/data.json`: run folders, totals, per-agent counts and command
  counts, the token pie (where the tokens went), 30+ custom metrics, and a per-minute timeline (best score, correct and
  wrong placements, correct blocks removed, messages, commands).
- Log guide, task facts and known harness problems: `research/profiling/dec02/BRIEF.md` (sections "Data", "Line types",
  "Task facts", "Known harness problems"). Read them first.
- Failure-mode codes with definitions and evidence: `research/profiling/dec02/failure_modes.md`.
- Earlier per-model profiles (starting points only; verify anything you reuse): `research/profiling/dec02/gpt-luna.md`,
  `research/profiling/dec02/haiku.md`.
- The task: `research/tasks/hard3.json` (flower_three_agents) and `research/tasks/hard3x6.json` (flower_six_agents);
  the blueprint is in the task's `blueprint` field; starting inventories in `initial_inventory`.

Excluded: in the 6-agent Haiku run the Mac slept at 13:37:41 UTC; the last minutes of that run are not agent
behaviour. Haiku's API errors and "My brain disconnected / No response from Claude" messages are harness problems.

## Questions to answer (head to head, same size)

1. **Timeline.** How did progress unfold (score curve, milestones 50/90/best, plateaus, regressions)? Where exactly did
   the two runs diverge, and when?
2. **Organisation.** How did each team divide the work (who placed which colours or areas, who coordinated), pool
   materials, and use the blueprint (!getBlueprint, !checkBlueprintLevel)? Who did what (per-agent placements,
   removals, gives, messages)?
3. **How they built.** Code (!newAction) vs hand placement (!placeHere); placements per action; accuracy; whether
   code consulted the blueprint; verification habits.
4. **The endgame.** What happened after 90%? For Haiku: why the last blocks were never finished (3 agents: stuck at
   550/551; 6 agents: orange-wool churn). For GPT-6-luna: how it closed the last gaps.
5. **Failures.** Which failure modes (codes from failure_modes.md) occurred in each run, how often, and at what cost
   (score points, minutes, blocks). Add new modes if needed, with a definition.
6. **Communication.** Volume, style, what the messages were for, misunderstandings, turned-away requests, requests
   fulfilled.
7. **Time and tokens.** Calls, tokens (in/out, per call), latency, share of time waiting for the model, cost, tokens
   and cost per correct block, the token pie slices; where each run spent its time.
8. **The decisive difference.** The smallest set of differences in behaviour that explains the outcome. What would
   Haiku have had to do differently, at which moment (cite it)? Is anything here a harness or environment effect
   rather than model behaviour?

## Evidence rules

Every claim cites a log line (`path:line` with a short quote) or a reproducible count (say how you counted). Read only
the parts of the logs you need (`grep -n`, `sed -n`, small scripts); logs are large. Scratch files go in your own
folder under `/private/tmp/claude-501/-Users-user-IdeaProjects-mindcraft/8348d8b7-c691-409c-93b7-dac14b8f567b/scratchpad/`
(the name given in your prompt), never in the repo. Read-only except your one output file. No runs, no model or judge
calls, no edits to code or dashboards.

## Output

One markdown file (path given in your prompt) with sections matching the 8 questions, a short summary at the top
(5-8 bullets, each cited), and a closing list of candidate fixes for what held Haiku back, each labelled H (harness:
truthful results, delivery, tools; does not tell agents how to play), E (environment change) or P (prompt/strategy
text, separate experimental condition only). Fixes are proposals for review, not to be built.
