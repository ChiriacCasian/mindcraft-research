# Failure profiles, Dec 2 batches: synthesis

Data: the 24 runs of `hard3-20261202` and `hard3x6-20261202` (4 models x cooking, church, flower x 3 and 6 agents),
one run per cell, code hash db9ea6ac843b. Per-model profiles with full evidence:
[haiku.md](haiku.md), [gpt-luna.md](gpt-luna.md), [deepseek.md](deepseek.md), [grok.md](grok.md); one record per
failure episode in `<model>.episodes.jsonl`. Shared numbers: [index.md](index.md), [metrics.json](metrics.json),
[corrected_build_metrics.txt](corrected_build_metrics.txt), [cross_model_counts.txt](cross_model_counts.txt).

**How the evidence was checked.** Each profile was written by a separate analyst agent from the same brief
([BRIEF.md](BRIEF.md)). All 897 episode quotes (Haiku 446, GPT-6-luna 147, DeepSeek 170, Grok 134) were checked by
script against the cited log line: all match. The cross-model counts below come from one script run over all 24
runs, not from the four analysts' separate counts. Episode counts are not comparable across models (the Haiku
analyst generated one episode per removal burst; the others wrote episodes by hand), so comparisons use log counts.

**Limits.** One run per model, task and size: tendencies below are candidates, not proven traits. Three things in
these runs were not the models' doing and are excluded: the last 3-5 min of the three 6-agent flower runs (the Mac
slept), Haiku's rejected or empty API replies, and DeepSeek's rate-limit waits.

## 1. Outcomes

| | GPT-6-luna | Haiku | Grok | DeepSeek |
|---|---|---|---|---|
| cooking 3 / 6 | success / fail | fail / **success** | success / fail | success / fail |
| church 3 / 6 (final %) | **85.5** / **75.1** | 54.9 / 57.5 | 44.4 / 47.9 | 42.1 / 45.6 |
| flower 3 / 6 (final %) | **100** / **100** | 97.1 / 97.1 | 93.5 / 90.1 | 98.2 / 77.8 |
| blocks placed wrong (builds) | 1.7-3.4% | 0.4-8.8% | 4.6-21.2% | 11.2-24.8% |
| correct blocks later removed, per correct placement | 0.06-0.67 | 0.26-0.55 | 0.41-0.55 | 0.27-0.52 |
| commands / messages per agent-hour | 185-310 / 175-380 | 355-485 / 275-510 | 355-455 / 275-440 | 230-410 / 220-440 |

Build counts exclude "placements" that left air and count a block once when several agents broke it at the same
time (both were counter errors, now fixed in the dashboard parser).

### Time and tokens

Per run: [time_tokens.txt](time_tokens.txt) (milestones, calls, tokens, cache share, latency, share of agent time spent
waiting for the model, cost).

| 24 runs | GPT-6-luna | Haiku | Grok | DeepSeek |
|---|---|---|---|---|
| model calls | 6,305 | 11,686 | 11,596 | 10,137 |
| input tokens | 24.2 M | 62.2 M | 48.1 M | 38.8 M |
| output tokens per call | 206 | 142 | 84 | 65 |
| cached share of input | 15% | 0% | 31% | 9% |
| seconds per call | 3.7-5.9 | 1.2-1.9 | 2.2-3.3 | 1.8-3.1 |
| share of agent time waiting for the model | 60-87% | 24-38% | 43-69% | 37-56% |
| cost (all 6 runs) | $2.76 | $7.05 | $7.42 | $7.11 |
| flower, 3 / 6 agents: minutes to 90% | 8.4 / 6.7 | 15.6 / 10.3 | 21.4 / 21.8 | 26.0 / never |

Token counts use each provider's own tokenizer, so they compare only roughly across providers. Haiku's 0% cache is a
harness asymmetry: the Anthropic wrapper sends no cache markers, while Foundry caches automatically. It affects cost,
not what the model sees.

## 2. The complete failure set (taxonomy v0)

Full catalogue with definitions, measurements and cited evidence for every mode: [failure_modes.md](failure_modes.md).

Each row: what the failure is, which models showed it, and one citation. "All" = seen in all four models.

### A. Handling materials

| mode | definition | models | example |
|---|---|---|---|
| `self_demolition` | removes correctly placed blueprint blocks, mostly by `!collectBlocks` on a material whose nearest source is the build | all; most correct-block removals happen inside `!collectBlocks` (GPT-6-luna 74-93% per build, Haiku 89%, Grok 87%) | Haiku `CH3/agents.log:6916` "Found some stone bricks here. Let me mine them." (23 correct bricks) |
| `budget_waste` | crafts, drops or consumes items when the inventory holds exactly what the blueprint needs | all | GPT-6-luna `CH3/agents.log:1647` crafts 20 stairs a teammate already held: 34 planks, the run's whole roof gap |
| `misplacement` | wrong block or wrong coordinates | all; DeepSeek and Grok most (hand placement with `!placeHere`) | DeepSeek `F3/agents.log:2898` "Let me check the blueprint pattern from memory." (171 wrong blocks) |
| `substitution` | fills a slot with a material it holds instead of the one it lacks | Grok | `CH3/agents.log:16129` stone bricks "as placeholders for glass_panes" |
| `futile_search` | searches for things this flat world does not have (logs, sand, ore, sheep), or repeats a search that already failed | all; Haiku and DeepSeek ~32 failed searches per agent-hour, Grok 10, GPT-6-luna 8 | DeepSeek `H3/agents.log:2949` "Let me go chop some trees" while holding the bricks the builder needed |
| `wandering` | goes far from the work while holding needed items | Haiku, DeepSeek, GPT-6-luna | DeepSeek `H3/agents.log:7236` 1,297 blocks from the build |
| `hoarding` | holds what a teammate needs and does not hand it over | all | Grok `C6/agents.log:4730`: andy holds the only bowl while sam holds every other stew ingredient |
| `no_single_owner` | nobody becomes the one who collects the parts and crafts | all, in 6-agent cooking | GPT-6-luna `C6/agents.log:2251` gives away the only bowl; three parallel stew attempts |
| `interference` | undoes a teammate's step in progress (e.g. clears a furnace mid-smelt) | Grok, DeepSeek | Grok `C3/agents.log:1293` `!clearFurnace` during a teammate's potato smelt |

### B. Beliefs and checking

| mode | definition | models | example |
|---|---|---|---|
| `untested_belief` | acts on an assumption it could cheaply check | all | Haiku `C3/agents.log:379` "No coal on me, Jill. I'll go mine some." (furnace held 64 coal; see note in section 5) |
| `phantom_underground` | reads the flat surface (y=-60) as underground and digs or climbs | DeepSeek (45 `!goToSurface`, Grok 34) | `H6/agents.log:5381` "we're still underground at Y=-60" |
| `trusts_intent_over_result` | states an action happened (a give, an item in hand) when the result said otherwise | DeepSeek, also others | `H6/agents.log:15213` "I've only got 2 glass_panes left" after a failed give, while holding 8 |
| `stale_secondhand_info` | acts on, or passes on, a belief about what a teammate holds that was true earlier but no longer is; includes relayed hearsay | all; 28-34% of requested items go to an agent who no longer holds them; relayed claims wrong 45% of the time vs 22% first-hand, almost all in 6-agent teams ([stale_and_partial.md](stale_and_partial.md)) | Haiku `C6/agents.log:3862` "Alex says you have gold ingots"; Kate `:3881` "I already gave my 8 gold to Andy" |
| `false_claim` | asserts inventory or progress the logs contradict | all | GPT-6-luna `C6/agents.log:3361` asks for gold after its own memory says the apple is done |
| `tool_misread` | uses a command for something it does not do | Haiku | `!collectBlocks` to pick up dropped items (`F3/agents.log:4089`), `!placeHere` as remote placement (53 of 92 misplacements) |
| `no_verification` / `incorrect_verification` | does not check, or misreads the check | all | GPT-6-luna F6: the instruction said "place only my colours" (`F6/agents.log:995`), the generated code did not check, and replaced 14 yellow cells with magenta (`:2711`) |

### C. Talking and coordinating

| mode | definition | models | example |
|---|---|---|---|
| `ask_instead_of_track` | asks teammates round-robin instead of acting on what it already knows | GPT-6-luna, Haiku | GPT-6-luna C6: 112 of 174 conversation openers are "do you have / can you spare" |
| `waiting` | blocks itself with `!stay` instead of doing another useful step | Haiku only: 1,049 `!stay` vs 11 for the other three models combined | `CH3/agents.log:21033` "Holding here until you find logs." while holding bricks for open slots |
| `idle_stall` | a team stops building while holding the materials | Haiku, DeepSeek, GPT-6-luna | Haiku CH6: 22 min, ~98 bricks held, "I'll hold off on level 3" (`CH6/agents.log:16918`) |
| `multi_command` | several commands in one reply; only the first runs | Grok: 7.7-8.4% of replies vs 0.1-0.3% for the others | `C3/agents.log:612` three gives, one ran; 94 gives lost |
| `self_retraction` | writes a command, then retracts it in prose; the command still runs | Grok (28 replies vs 0-7) | `CH3/agents.log:636` "!givePlayer(...) Wait no, reverse." |
| `partial_resolution` | a request for several things gets some handled and the rest dropped without a refusal | all; rare (36 multi-item requests vs 354 single) but only 14 of 36 fully given; Grok 4 of the 7 partial cases ([stale_and_partial.md](stale_and_partial.md)) | Grok `F3/agents.log:12148` "give me red_wool 10 and yellow_wool 5": only red given |
| `turned_away_resend` | a question turned away by a busy receiver is re-sent to the same agent instead of waiting or asking someone else | all; 26-52% of questions and requests turned away, 50-87% of those re-sent within 2 min ([communication.md](communication.md)) | Haiku `F3/agents.log:21822`-`:22323` five requests in 55 s, all turned away |
| `crowding` | several agents on the same cells while other work waits | all, 6 agents | GPT-6-luna F6: all six on the last 18 yellow cells for 16 min |
| `lost_history` | forgets or contradicts what was said or agreed | all | GPT-6-luna `C6/agents.log:3166` memory says follow up with Alex; asks four others |

### D. Writing code

| mode | definition | models | example |
|---|---|---|---|
| `invented_api` | calls functions that do not exist | Grok (180 lint errors), DeepSeek (88); Haiku 2, GPT-6-luna 6 | Grok `CH6/agents.log:4804` `world.getBlockAt` |
| `assumed_layout` | bulk-placement code written from an imagined pattern instead of the blueprint it just read | DeepSeek, Grok | Grok `F6/agents.log:2885` "// Assume orange_wool is for brown spots" (28 wrong blocks) |

## 3. Per-model profiles in one paragraph each

**GPT-6-luna.** Best on every build and the only model to finish one (flower, both sizes). It builds with one large
code action per agent that places only that agent's colours (`F6/agents.log:749`), places almost nothing by hand
(4 `!placeHere` in 6 runs) and uses the fewest commands and messages. Its failures come from supply: short of a
material, it collects it from the build. Church-6 undid 67% of its correct placements, the highest of the four. It
also crafts items teammates already hold (planks lost: 34 in church-3, 24 in church-6). 6-agent cooking was lost over
one bowl given to the wrong agent and never chased.

**Haiku.** The busiest model (most commands and messages per agent-hour) and the only one that waits: 1,049
`!stay`. It searches persistently for things the world lacks (522 failed searches; sand x116 in church-6) and mines
its own build (1,027 unique correct blocks via `!collectBlocks`). It misreads two tools: `!collectBlocks` to pick up
items and `!placeHere` as if it placed at a chosen spot. It was the only model to fail 3-agent cooking (nobody checked
the furnace) and the only model to win 6-agent cooking (one agent did check it).

**DeepSeek.** The least accurate placer (11-25% wrong blocks), with the most failed searches together with Haiku, and
agents that leave the build while holding what the builders need (1,297 blocks away in church-3). It reads the flat
surface as underground (45 `!goToSurface`) and states hand-overs happened when they failed. Its church scores dropped
against the old batches mainly because these tendencies fired harder: in both church runs 87-91 of 142 stone bricks
were never placed. Medium confidence, one run each.

**Grok.** Since the code-fence fix, 88% of its `!newAction` calls run code, like the others. Its own habits remain:
several commands per reply (only the first runs), retracting commands in prose, inventing API functions (180 lint
errors), and filling slots with substitute materials. Both flower runs peaked near 97% and then fell through collect
churn; both church runs lost their windows to pane mining.

## 4. Candidate built-in tendencies ("from the weights")

Rows marked "all" appear in every model. Those are as likely to come from the harness and prompt (the tool set, the
command docs) as from any one model's training. Model-specific rows are the best candidates for traits of that model.
Each has a decision point (path:line) to replay: send the exact prompt to all four models, 10 times each, and compare
the choices. None has been run yet.

| tendency | models | replay point |
|---|---|---|
| short of a material, take it from the nearest source, even the build | all | Haiku `CH3/agents.log:6916`; GPT-6-luna `CH3/agents.log:3241`; DeepSeek `F6/agents.log:6199`; Grok `CH6/agents.log:15001` |
| supply it yourself (craft, gather, search) before finding out who holds it | GPT-6-luna, DeepSeek, Haiku | GPT-6-luna `CH3/agents.log:1647`; DeepSeek `H6/agents.log:679` |
| keep widening a failed search instead of questioning the premise | Haiku, GPT-6-luna, DeepSeek | Haiku `C3/agents.log:404`; GPT-6-luna `CH6/agents.log:26138` |
| wait (`!stay`) when blocked | Haiku | `CH3/agents.log:14257` |
| several commands per reply; retract in prose | Grok | `C3/agents.log:1054` |
| invent API names in code | Grok (DeepSeek less) | the coding prompt behind Grok `F6/agents.log:1127` |
| substitute a held material for a missing one | Grok | `CH3/agents.log:16129` |
| flat surface read as underground | DeepSeek | `H6/agents.log:5381` |
| trust the intended result over the reported one | DeepSeek | `H6/agents.log:15213` |
| misread tool semantics (`!collectBlocks` as pickup, `!placeHere` as remote place) | Haiku | `F3/agents.log:9052` |
| ask round-robin instead of acting on its own memory | GPT-6-luna | `C6/agents.log:2976` |

## 5. Harness and task problems found during profiling

Fixed on 2026-12-07, before the hard2.0 runs (agents now get true results):

1. `!collectBlocks` counted blocks broken as "collected". Mining a glass pane, which drops nothing, reported
   "Collected 6 glass_pane". Church windows were destroyed in every model: 26, 24, 23 and 9 of 30 panes for Haiku,
   GPT-6-luna, Grok and DeepSeek. It now reports what arrived ("Broke 6 glass_pane; received nothing.").
2. "Picked up 0 items." after every kill, while the drops arrived a second later. DeepSeek agents acted on it
   ("Uh, no drop"). It now reports the items that reached the inventory.
3. Failed or empty model replies were spoken to teammates as "My brain disconnected, try again." or "No response
   from Claude." (Haiku; the Foundry wrapper too). Now no message is sent.
4. Haiku's 400 "assistant message prefill" errors: requests ending with the agent's own message now get the same
   filler turn the harness already uses elsewhere.
5. A failed memory-summary call replaced the agent's memory with the error text. The old memory is now kept.
6. Dashboard counters: "placements" that left air were counted as misplacements (inflating DeepSeek's church
   misplacements by about half), and a block broken by several agents at once was counted once per agent (up to 14%
   extra in Haiku flower-6). Fixed in the parser, which also corrects the old runs.

Open, not changed (decisions for later):

7. `skills.placeBlock` is documented as failing when a block is in the way, but it breaks that block. Model-written
   placement code that relies on the documentation destroys correct blocks.
8. `!smeltItem` and `!clearFurnace` move the furnace's remaining fuel into the agent's inventory (original Mindcraft
   behaviour), leaving the furnace empty for teammates.
9. The rabbit-stew recipe tells agents to get coal from inventories that hold none; the only coal is the 64 in the
   furnace. Left as is by decision. Coal hunts in that task count as task-caused, not as model failures. The other
   cooking recipes give the agents coal.
10. About half of the build hand-overs fail because the giver's or a bystander's item-collecting mode picks up the
    dropped items. The giver is told the truth, so this is environment friction.
11. The dashboard's restart counter misses restarts (DeepSeek flower-6 shows 0 while all six agents restarted).
12. DeepSeek's rate limit cost 323-417 s of waiting per agent in the first 23 min of 6-agent flower: a speed handicap
    in timed tasks.
13. Unverified: one DeepSeek agent's `!goToCoordinates` never ended (19 min, flower-6); some Grok code stops
    mid-statement with stop reason "stop".
