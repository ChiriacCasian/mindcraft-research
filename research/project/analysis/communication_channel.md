# The one-conversation channel: failure modes and alternatives

2026-12-15. Scope: the six good-harness batches (hard2.0 and hard2.0x2 cooking and crafting, hard2.1, hard2.1x2), every repeat: **272 runs, 166 succeeded**; 136 with 3 agents, 136 with 6. Sections 1–6 describe the lock channel as it was on Dec 15, before anything was built; section 6 lists the proposals. Section 7 covers what was then built and run (Dec 15–16).

**Results in short** (section 7):
- **Inbox alone** (every message delivered): refusals, forced ends and gridlock go to 0, and successful runs finish 29% faster. The pass-rate gain is small and not significant (34 → 40 of 96 over two 6-agent batches, p = 0.25), and agents throw away about a third of their replies (H2).
- **Inbox + queueing** (one model turn at a time, 1 s batching window; hard2.1x2 only): **18 → 29 of 48 passed (p = 0.003)**. Every model gained 17–25 points, cost per pass fell 19% and time to success 38%. One batch so far, not yet replicated.
- **Combined** (lead + claim checking + inbox, no queueing): no significant change; model effects go both ways.

**How the numbers were made.** Every number comes from `agents.log` and `bot_*/token_usage.jsonl`, using one script. No model judged anything.

| File | What it does |
|---|---|
| `research/profiling/comm_channel_analysis.py` | Follows every agent-to-agent message: delivered, turned away, got through later, or lost; preemptions; model calls by trigger, with tokens and cost |
| `research/profiling/comm_channel_tables.py` | Builds the tables in section 3 |
| `research/profiling/comm_channel_out.json` | Saved output |

```
python3 research/profiling/comm_channel_analysis.py      # 272 runs, about 5 s
python3 research/profiling/comm_channel_tables.py
```

Five turn-away cases (three phantom, two that never got through) were read in the logs; each matched the script's label. Keyword measures (F9, F7) are approximate.

---

## 1. How the channel works (code facts)

- **One conversation at a time.** A message from B to an agent already talking to C is refused automatically with `I'm talking to someone else, try again later. !endConversation("B")` (`src/agent/conversation.js:216-224`). The refused message is not kept anywhere on the receiver's side: the receiver never learns that B tried.
- **Opening a conversation ends the current one.** `!startConversation` while talking to someone else sends that partner an automatic `!endConversation` (`src/agent/commands/actions.js:416-417`, `forceEndCurrentConversation`).
- **Closing messages are held back.** A received message that contains any command counts as "the other agent is busy" (`conversation.js:321`). It is processed after 5 s (`longDelay`, `:346-348`), or only once the receiver is idle if it is running an action (`:338-344`). The busy reply and every `!endConversation` contain a command. Until that message is processed, the agent that was refused or dropped still counts as "in a conversation" and refuses everyone else.
- **Public chat goes nowhere.** A reply written when no conversation is open goes to public chat, which agents do not read (`src/agent/agent.js:446-470`).
- **Self-prompting pauses** while a conversation is open, and resumes 5 s after the last one ends (`conversation.js:411-412`).
- The busy reply tells agents to use `!endConversation`, which these tasks block (`src/agent/tasks/tasks.js:294`, tracker row H1).

---

## 2. Headline numbers

| | 3 agents | 6 agents | All |
|---|---|---|---|
| Conversation openings turned away | 41% | 59% | 56% |
| Turn-aways per 100 model messages | 20.5 | 36.2 | 32.5 |
| Turn-aways by agents whose own conversation had already been closed ("phantom busy", harness bug) | 20% | 37% | 35% |
| Sender got a later message through to that agent | 83%, median 23 s later | 71%, median 59 s later | 73%, median 52 s |
| Sender never got through to that agent again (60 s or more of the run left) | 7% | 18% | 16% |
| Openings that cut off the opener's current conversation | 32 per 100 | 26 per 100 | 27 per 100 |
| ... of which cut off a live dialogue (partner wrote in the last 60 s) | 54% | 66% | 64% |
| Model calls spent reacting to a turn-away notice | 12% of calls, 13% of cost | 22% of calls, 25% of cost | 20% of calls, 22% of cost ($7.87 of $35.64) |
| Memory notes that say a teammate is busy or unavailable | 36% | 65% | 58% |
| Gridlock (one agent refused by every teammate within 60 s) | 5.1 per run | 5.7 per run | in 264 of 272 runs |

Turn-away rates were not logged before Dec 2. `progress.md` gives 49–51 per 100 messages for the 6-agent batches because it counts every automatic message: busy replies plus forced ends.

---

## 3. Failure modes of the channel

### F1. Refusal: most openings bounce

More than half of all conversation openings are refused: 41% with 3 agents, 59% with 6. All four models are affected about equally (35–47% with 3 agents, 56–62% with 6), so this comes from the protocol, not from model behaviour. In 47% of 6-agent turn-aways, two or more other agents had tried to reach the same receiver in the previous 10 s. The agents most in demand are the ones holding the table, the plan or key ingredients (andy, jill, bob).

### F2. Phantom busy: a refusal makes the refused agent refuse others (harness bug)

35% of turn-aways (37% with 6 agents) come from an agent that is "in a conversation" only because its partner had already closed it: the partner's busy reply, forced end or `!endConversation` had arrived but was not yet processed (section 1). The hold is exactly 5.0 s at the median and at the 90th percentile, and up to 295 s when the agent is running an action. Refusals therefore cascade.

> 21:04:22.519 jill turns alex away ("busy with sam") → 21:04:22.582 alex turns bob away ("busy with jill"). hard2.0x2-crafting, Haiku, `20261207-220137`.

### F3. Lost and late information

A refused message is dropped: no copy reaches the receiver, who never learns that someone tried. After a turn-away, the sender got some later message through to that agent in 73% of cases. That took a median of 52 s; with 6 agents it took 59 s, 12% of the 500 s limit. 16% never got through for the rest of the run (18% with 6 agents, 27% for Haiku with 6). Within 120 s, only 67% of the ordered agent pairs in a 6-agent team have exchanged a single delivered message (100% with 3 agents).

### F4. Preemption: starting a conversation silently ends another

There are 27 forced ends per 100 conversation openings. 64% of them cut off a live dialogue, where the partner had written within the last 60 s. The partner's next reply goes nowhere, or it gets a delivery notice.

### F5. Channel overhead eats model calls

Every turn-away notice triggers a model call, and those calls carry no task content: 17,328 calls, 20% of all calls, 25% of input tokens and 22% of cost (25% with 6 agents). Conversation-end notices add another 9% of calls. The extra history turns also feed the memory summarizer, which already makes 26% of all calls.

### F6. Redirect cascade

After a refusal, 44% of senders open a conversation with another agent at once (47% with 6 agents). 79% write to a different agent within 30 s. That opening often preempts something (F4) or is refused again (F1), so demand spreads instead of waiting. Only 1% wait with `!stay`, and almost none retry the same agent at once.

### F7. Availability bookkeeping crowds the 500-character memory

58% of memory updates say a teammate is busy or unavailable (65% with 6 agents). In 52%, the word is literally "busy". Agents come to believe the team is unreachable:

> "Sam, Bob, Jill, Kate all busy/unavailable. No white wool/dye found." (andy's memory, hard2.0x2-crafting, DeepSeek, `20261207-202010`)

### F8. Gridlock

An agent is refused by every teammate within 60 s 5.4 times per run, in 264 of 272 runs.

> "Everyone's busy. I'll wait a bit longer before trying again." (alex, hard2.0x2-crafting, Haiku)

### F9. No broadcast, so agents try to broadcast through one-to-one chats

These counts are by keyword, so they are approximate:
- 6% of messages address "everyone", "anyone" or "the team" inside a one-to-one conversation (7% with 6 agents);
- 7% address a third agent by name ("Bob, if you're reading this");
- 2% ask the partner to relay something;
- 1,812 replies named a teammate while no conversation was open, so they went only to public chat.

Finding who holds an item takes up to 5 sequential conversations, each of which can be refused (F1) or preempt another (F4). About half of all messages (49%, by keyword) ask for items or state what the sender holds.

### F10. Replies discarded mid-generation (related, already tracked as H2)

5,550 generations were discarded because a newer message arrived; 2,105 of them were replies that were never sent.

---

## 4. Does the channel cost passes?

**Not visible within runs.** Within the same batch, task and model, failed and passed runs have the same turn-away rate. For the whole run: 10 of 21 mixed strata are higher in failed runs, sign test p = 1.0. For the first 120 s with 6 agents, failed runs are higher in 7 of 11 strata, p = 0.55. Gridlock per minute is also the same: 1.12 vs 1.12 with 3 agents, 0.87 vs 0.80 with 6. Only 21 strata contain both outcomes, so the test is weak.

**What this means.** The channel's costs are structural: they roughly double from 3 to 6 agents and hit every run. They do not separate good runs from bad ones. Calls, cost, delay and lost messages are measured costs. Any effect on pass rate needs an intervention (section 6), because team size changes many other things too.

---

## 5. What other systems do

Every source was opened and checked on 2026-12-15; full notes and quotes are in `research/profiling/channel_lit.md`. Labels: CE controlled experiment, BM benchmark, OBS observational, SYS system or design paper, SPEC specification or documentation.

**Channel mechanics: queue, don't refuse.**
- **FIPA ACL** (SC00061G, 2002; SPEC). Every message carries a conversation-id "to distinguish between several concurrent conversations", plus reply-with and in-reply-to for when "multiple dialogues occur simultaneously". Concurrent conversations are part of the standard.
- **JADE** (programmer's guide 3.5; SPEC). Each agent has one private message queue, read by pattern matching, so one single-threaded agent can carry "many simultaneous conversations". This is the inbox-with-threads design.
- **AutoGen Core** (docs; SPEC). It uses the actor model with asynchronous messages. "Direct messaging is one to one … broadcast is one to many", implemented as publish-subscribe over topics.
- **AutoGen group chats** (round-robin and selector; SPEC). One shared thread is broadcast to every participant, and one agent speaks per turn.

None of these refuses a message because the receiver is busy.

**Topology results.**
- **Chen et al. 2024, multi-robot, ICRA (CE).** Success rates, decentralized turn-taking dialogue (DMAS) vs the best hybrid (HMAS-2): 25 vs 82.5% (BoxNet1), 0 vs 62.5% (Warehouse), 52.5 vs 100% (BoxLift). DMAS used the most tokens, because agents repeated each other over many rounds. A fully central planner scaled worst as agents were added; the hybrids scaled best.
- **Li et al. 2024, sparse debate, Findings of EMNLP (CE).** With 6 agents, a sparse ring matched or beat full connection: MATH 66.0 vs 64.0 at 41.5% lower cost, GSM8K 84.5 vs 84.5 at 43.6% lower cost. The effect is not monotonic in density.
- **MacNet, Qian et al. 2024 (BM, preprint).** Random graphs scored best (0.652); mesh scored 0.632, star 0.627, chain 0.608, tree 0.602, layered 0.563.
- **MultiAgentBench, Zhu et al. 2025, ACL (BM).** Graph topology did best and tree worst, but only in the research scenario, not in Minecraft. More agents (1 → 3/5/7) lowered the overall score.
- **S-Agents, Minecraft (SYS).** Each agent is "an independent asynchronous process that shares a message pool" and reports to a leader. This avoided waiting for the slowest agent, and the tree beat chain and graph structures on "mine 50 logs".
- **Generative Agents, Park et al. 2023 (OBS).** Information spread through two-person talks was slow: in 25 agents over 2 game days, news of a candidacy reached 4% → 32% of agents and a party invitation 4% → 52%.

**Boards and broadcast.**
- **Han & Zhang 2025 (SYS/BM).** Agents that communicate only through a blackboard beat static multi-agent setups by 5.0% at the second-lowest token cost.
- **Salemi et al. 2025 (SYS/BM).** A blackboard as "a broadcast channel" where helpers volunteer for posted requests improved end-to-end success by 13–57% (relative) over master-slave setups.
- **Jian et al. 2026, on Mindcraft itself (CE, preprint).** A gated public channel raised custom-task success from 21.5 to 32.8%.

**Leaders and the hub problem.**
- **Guo et al. 2024 (CE).** A designated leader gave up to 30% better efficiency for at most 3% more communication; agents could broadcast or message one teammate.
- **Leavitt 1951 / Shaw 1964** (secondary sources; originals not opened). Centralized networks win on simple tasks and decentralized ones on complex tasks. The central position saturates on complex tasks.

**Corrections to earlier claims in this project.** The literature check could not confirm the following:
- MultiAgentBench compared topologies in Minecraft. It did not; the comparison is in the research scenario only.
- MacNet tested small-world graphs. It did not; small-world is the authors' explanation for why random graphs do well.
- Project Sid describes how its agents message each other. It does not.

**For our design.**
- The lock channel is unusual. The usual default is a per-agent queue (mailbox), with concurrent conversations kept apart by thread ids.
- Free-for-all turn-taking dialogue is the costliest decentralized form in the one controlled comparison found (DMAS).
- Sparse or structured graphs are as good as or better than full broadcast at lower cost.
- A single hub saturates, which bears on the lead condition under the lock.

---

## 6. Options (for approval; nothing is built)

| # | Option | Type | Fixes | What it costs or risks |
|---|---|---|---|---|
| O1 | **Close a conversation the moment its closing message arrives.** A busy reply, forced end or `!endConversation` ends the conversation on receipt; the model is still shown the message afterwards. | H (bug: an agent that was refused is not in a conversation) | F2: 35% of turn-aways, 37% with 6 agents. Less of F1 and F8. | A few lines in `receiveFromBot`. No strategy is given. |
| O2 | **Queue, don't refuse.** A message to a busy agent is held and delivered when its conversation ends, with its age ("sent 40 s ago"). The sender is told the truth: "bob is talking to sam; your message will be delivered when they finish." | H (tracker #29/H5) | F1, F3, F5 (the turn-away calls disappear), F6, F7, F8 | Keeps the lock, so queued messages can arrive stale. Old and new batches stop being comparable; a fresh baseline is needed anyway (D2). |
| O3 | **Inbox with threads ("several channels open at once").** No conversation state: every message reaches the receiver. Its next prompt lists all unread messages, grouped by sender. A reply names its recipients, one or several. Opening a thread never closes another. | E (separate condition) | F1–F6 and F8; part of F9 (several recipients) | The agent is still one model and one body, so "parallel" means several threads in one context, answered in turn. Prompts get more input per turn, and replies can go to the wrong thread. Needs a rule for when to read the inbox; the current reply-timing logic (`_scheduleProcessInMessage`) can be kept. |
| O4 | **Team channel next to direct messages.** A `!broadcast` command, or "all" as a recipient. Team posts appear in a separate block of the prompt (the last N posts), not as history turns. | E | F9: one post replaces up to 5 one-to-one tries for "who has X?" | Every post reaches 5 contexts. Everyone may answer every post. With the 15-turn history, team posts as turns would push out task context, which is why they go in their own block. |
| O5 | **Shared team board.** The harness keeps a live list of each agent's inventory and any declared role ("crafter: jill"), in the prompt or behind a command. | E (changes what agents know) | About half of all messages exist to ask for items or report holdings (49% by keyword). Also the false tallies and phantom requirements (C2). | Largest change; overlaps the lead experiment, since a shared board is a form of direction. Test it separately from O3/O4. |
| O6 | **Free-for-all group chat only** (one room, everyone sees everything, no direct messages) | E | F1–F4, F9 | No speaker selection exists in a real-time game, so all 5 teammates can answer each message. Token cost grows with team size, and the chatter failures (over-reporting, loops) get worse. Not recommended as the main condition. |

**Recommendation.**
1. **O1 now.** It is a bug fix that removes a third of refusals and gives no strategy.
2. **O2 in the baseline** if #29 stays classed as H. It removes the refusal notices: 20% of calls and 22% of cost.
3. **One channel experiment: O3 + O4 against the fixed baseline (O1 + O2).** Use 6 agents, where every channel cost doubles, and the D1 task files, 96 runs per condition, analysed with the same stratified test. Report pass rate, time to success, calls, tokens, cost, wait share and the F-measures above.
4. **O5 later, as its own condition.**
5. **Lead × channel.** Under the lock, a lead is the most contacted agent, and a hub that can hold one conversation at a time becomes a bottleneck. Run `comm_channel_analysis.py` on the lead batches once they finish (D5). If the lead turns away much more than other agents, the lead effect measured under the lock understates what direction can do, and a 2 × 2 design (lead × channel) is the clean test.

---

## 7. Experiment: the inbox channel and the combined condition (Dec 15–16)

**What ran.**
- **Inbox (O3):** `settings.conversation_mode = "inbox"`. Every message is delivered; unread messages are answered in one prompt; a reply goes to every sender of that batch; `!startConversation` takes several names; an incoming message no longer stops the current action. Code in `src/agent/conversation.js` and five other files. It is off by default ("lock"), and lock behaviour was unchanged in 21 offline checks.
- **Combined:** lead role (`make_lead_tasks.py` texts) + claim checking (`make_verify_tasks.py` text) + inbox, built by `research/tasks/make_combined_tasks.py`.
- **Construction:** on construction and cooking tasks, only the crafting-specific lead bullets were replaced (blueprint, recipes).
- **Inbox + queueing (§7.4):** the inbox plus `inbox_single_flight` and `inbox_batch_window_ms` = 1000.
- **Harness version:** all new runs are on code hash 8e3a1cbc59dd (the current harness plus the inbox code), except the queueing batch (f91f829c7353: the same plus the two queueing settings). No run crashed.

| Batch | Condition | Runs | Compared with |
|---|---|---|---|
| hard2.1x2-inbox-20261215 | inbox | 48 | hard2.1x2-20261208 (same harness) |
| hard2.0x2-crafting-inbox-20261215 | inbox | 48 | hard2.0x2-crafting-20261207 (harness without the multi-command notice) |
| hard2.1x2-combined-20261216 | combined | 48 | hard2.1x2-20261208, -lead-, -inbox- |
| hard2.1-combined-20261216 | combined | 48 | hard2.1-20261208, hard2.1-lead-20261215 |
| hard3x6-20261216 | fresh plain baseline (lock, no extra prompts) | 12 | — |
| hard3x6-combined-20261216 | combined | 12 | hard3x6-20261216, run in the same chain |
| hard2.1x2-queue-20261216 | inbox + queueing | 48 | hard2.1x2-20261208, -inbox-, -combined- |

Rebuild every number with `bash research/profiling/comm_channel_conditions.sh`, then `python3 research/profiling/compare_channel.py`. The per-model tables in §7.4 come from the same `runs.json` and `comm.json` files (fields `success`, `duration_s`, `totals`, `discards`, `undel`).

### 7.1 Inbox vs lock (two 6-agent batches, 96 runs each)

| Measure | Lock | Inbox | Lead (lock) |
|---|---|---|---|
| Passed | 34 (35%) | 40 (42%) | 37 (39%) |
| Median / 75th pct time to success | 265 / 375 s | 188 / 251 s | 274 / 406 s |
| Cost per run / per pass | $0.192 / $0.542 | $0.218 / $0.524 | $0.181 / $0.469 |
| Model calls per run | 510 | 576 | 471 |
| Input tokens per run / output tokens per run | 1.53M / 44k | 1.62M / 58k | 1.49M / 39k |
| Cached input share | 23% | 17% | 28% |
| Wait share | 34% | 42% | 40% |
| Model messages per run | 336 | 764 | 305 |
| Openings turned away | 59% | 0% | 58% |
| Forced ends / gridlock episodes per run | 48 / 6.5 | 0 / 0 | 40 / 3.6 |
| Time to be heard, median / 90th pct | 5.0 / 53 s | 0.2 / 8 s | 5.0 / 66 s |
| Calls on channel notices (share of cost) | 34% (39%) | 0% | 32% (37%) |
| Memory notes saying someone is busy | 67% | 0% | 64% |
| Replies discarded unsent per run | 9.9 | 75.4 | 6.9 |
| Generations discarded (share of all calls) | 6.3% | 16.3% | – |
| Should-respond calls per run | 2.2 | 28.2 | 2.1 |
| Messages addressing the whole team / a third agent | 8% / 7% | 17% / 16% | 7% / 7% |

**Per batch and per model:**
- hard2.1x2: 18 → 20 of 48 passed (CMH p = 0.74).
- hard2.0x2-crafting: 16 → 20 of 48 (p = 0.33).
- Pooled: odds ratio 1.97, p = 0.25.
- Haiku gained most (8 → 14 of 24); DeepSeek 4 → 5, GPT-6-luna 11 → 12, Grok 11 → 9.
- In hard2.1x2, the whole gain is polished granite (0 → 3). On the two tasks free of the multi-count crafting bug (H19), 18 → 17 passed.

**Reading.**
- **The channel failures are gone.** No refusals, preemption, gridlock or availability bookkeeping. Every message is heard within seconds, and successful runs finish 29% faster.
- **The pass-rate gain is small and not significant.** 96 runs per arm detect about 20 points; the observed gain is 6.
- **The inbox creates a new failure: reply churn.** With every message delivered, a newer message often arrives while a reply is being generated. The existing rule then discards that reply (H2): 75 discarded replies per run instead of 10, and 16% of all model calls thrown away. Message volume is 2.3 times higher, because agents now write to several teammates at once.
- **Net cost.** Cost per run is 14% higher and cost per pass 3% lower.

### 7.2 Combined condition (lead + claim checking + inbox)

| Batch | Lock | Lead | Inbox | Combined | Combined vs lock (CMH) |
|---|---|---|---|---|---|
| hard2.1x2 (6 agents), passed of 48 | 18 | 20 | 20 | 21 | OR 1.56, p = 0.55 |
| median time to success | 260 s | 234 s | 152 s | 144 s | |
| cost per run / per pass | $0.193 / $0.516 | $0.173 / $0.416 | $0.215 / $0.516 | $0.210 / $0.481 | |
| hard2.1 (3 agents), passed of 48 | 30 | 27 | – | 29 | OR 0.73, p = 1.0 |
| median time to success | 108 s | 96 s | – | 98 s | |
| cost per run / per pass | $0.065 / $0.104 | $0.064 / $0.114 | – | $0.069 / $0.115 | |

- **hard2.1x2 per model** (combined vs lock): Haiku 4 → 9 of 12, DeepSeek 2 → 5, Grok 6 → 5, GPT-6-luna 6 → 2. GPT-6-luna also dropped under the lead alone (6 → 4).
- **Combined on hard2.1x2**:
  - output tokens 70k per run vs 44k;
  - wait share 57%;
  - discarded replies 46 per run: fewer than inbox alone (77), more than lock (9).
- **hard3x6** (fresh baseline vs combined, 12 runs each):
  - passed 0 vs 1; the one pass was GPT-6-luna's flower, at 100%.
  - The mean build score was flat: 72.1% vs 72.4%.
  - Church scores moved both ways by model: Haiku 43 → 70%, GPT-6-luna 72 → 53%.
  - The 6-agent golden apple + rabbit stew failed in all 8 runs.
  - Cost per run $1.50 → $1.33; calls per run 2,510 → 2,217.
  - Refusals 52% → 0%.
- **Claim checking alone** (verify, other session): hard2.0x2-crafting 16 → 15 of 48 (p = 1.0).

**Reading.**
- **No condition changes the pass rate significantly**: inbox, lead, claim checking, or all three together. The 3-agent batch does not move at all.
- **What the inbox reliably changes is speed.** Time to success falls 29–45% in the 6-agent crafting batches.
- **Model effects differ in direction.** Haiku gains under every condition with a lead; GPT-6-luna loses.
- **The next limit is not message delivery.** It is task blockers (H19 makes lectern and polished granite near impossible), reply churn (H2) and coordination content.

### 7.3 Next steps (for approval)

1. **Done (§7.4).** **H2 for the inbox.** Finish and send a reply instead of discarding it when newer messages arrive, and answer the newer ones in the next batch. Under the inbox it costs 16% of calls; it ranked 4th in the fix list before and should now rank higher.
2. **Rerun the inbox comparison without the H19-contaminated tasks** (lectern, polished granite) once H19 is fixed. They make 24 of the 48 hard2.1x2 runs near impossible.
3. **Decide whether the inbox becomes the default channel.** It removes the refusals and the channel-notice calls (34% of calls under the lock), and it is faster. It costs more per run and creates reply churn until H2 is fixed.

### 7.4 Queueing fix: one model turn at a time + 1 s fixed batching window (Dec 16)

**What changed.** Two settings, both off by default:
- `inbox_single_flight`: one model turn per agent at a time. A turn waits for the running one instead of starting a second call, which the prompter used to answer by throwing the first one away. A finished reply is always sent and its command run.
- `inbox_batch_window_ms` = 1000: a batch is answered 1 s after its first unread message; later messages join it without postponing it.

**The run.** hard2.1x2-queue-20261216: 48 runs, code hash f91f829c7353 (the inbox code plus these two settings), no crash. The smoke run checked zero thrown-away generations and zero dropped replies before the batch started.

| hard2.1x2, 48 runs each | Lock | Inbox | Inbox + queueing | Combined |
|---|---|---|---|---|
| Passed | 18 (38%) | 20 (42%) | **29 (60%)** | 21 (44%) |
| vs lock (CMH) | – | p = 0.74 | **p = 0.003** | p = 0.55 |
| Median / 75th pct time to success | 260 / 375 s | 152 / 251 s | 160 / 204 s | 144 / 228 s |
| Mean run duration | 418 s | 381 s | 295 s | 372 s |
| Generations thrown away / replies dropped per run | 29 / 9 | 86 / 77 | **0 / 0** | 109 / 46 |
| Model messages per run | 337 | 751 | 1,277 | 656 |
| Calls / input / output per run | 508 / 1.54M / 44k | 564 / 1.59M / 56k | 683 / 1.72M / 61k | 516 / 1.67M / 70k |
| Input / calls / cost **per pass** | 4.10M / 1,356 / $0.516 | 3.81M / 1,354 / $0.516 | **2.84M / 1,131 / $0.419** | 3.82M / 1,180 / $0.481 |
| Reply sent within (90th pct) | 52.6 s | 8.2 s | 5.0 s | 5.6 s |
| Messages per batch; batches with 2+ senders | – | 2.0; 28% | 3.1; 67% | 1.9; 20% |
| Memory-summary calls (share of calls) | 26% | 30% | 37% | 28% |

- **Per task** (passed of 12): cyan stained glass 10 → 11, dark prismarine 8 → 11, lectern 0 → 4, polished granite 0 → 3. The 4 lectern passes were read in the logs and are genuine (175–228 s); lectern is one of the two tasks the multi-count crafting bug (H19) makes near impossible.
- **Against the inbox without queueing:** p = 0.036.

**Per model.** 12 runs per model and condition, so one run is about 8 points and no single model's change is significant on its own. The evidence is the pooled test and the fact that all four models move the same way.

| hard2.1x2, passed of 12 | Lock | Inbox | Inbox + queueing | Combined | Lock → queueing |
|---|---|---|---|---|---|
| DeepSeek | 2 (17%) | 2 (17%) | **5 (42%)** | 5 (42%) | +25 pts |
| GPT-6-luna | 6 (50%) | 7 (58%) | **9 (75%)** | 2 (17%) | +25 pts |
| Grok | 6 (50%) | 4 (33%) | **8 (67%)** | 5 (42%) | +17 pts |
| Haiku | 4 (33%) | 7 (58%) | **7 (58%)** | 9 (75%) | +25 pts |
| All | 18 (38%) | 20 (42%) | **29 (60%)** | 21 (44%) | +23 pts |

Time and tokens per model, lock → inbox → inbox + queueing:

| Model | Median time to success | Mean run | Cost per run | Cost per pass | Input per pass | Calls per run | Thrown away / dropped per run | Memory-summary calls (queueing) |
|---|---|---|---|---|---|---|---|---|
| DeepSeek | 412 → 268 → **223 s** | 490 → 465 → 394 s | $0.287 → $0.286 → $0.321 | $1.72 → $1.71 → **$0.77** | 10.0M → 9.6M → **4.2M** | 618 → 646 → 749 | 30/10 → 52/67 → 0/0 | 37% |
| GPT-6-luna | 256 → 150 → **142 s** | 392 → 303 → 229 s | $0.107 → $0.177 → $0.142 | $0.215 → $0.303 → **$0.189** | 2.26M → 2.62M → **1.37M** | 422 → 547 → 501 | 47/9 → 215/38 → 0/0 | 40% |
| Grok | 248 → 325 → **156 s** | 371 → 443 → 264 s | $0.157 → $0.192 → $0.288 | $0.313 → $0.576 → **$0.432** | 2.78M → 4.39M → 2.71M | 489 → 566 → 824 | 19/10 → 28/144 → 0/0 | 42% |
| Haiku | 233 → 144 → **119 s** | 420 → 313 → 295 s | $0.223 → $0.205 → $0.263 | $0.669 → $0.351 → $0.450 | 5.89M → 3.00M → 3.96M | 505 → 498 → 660 | 19/9 → 48/59 → 0/0 | 28% |

"Thrown away" counts generations discarded mid-call; "dropped" counts finished replies discarded unsent.

Passes per task and model, of 3 (lock / inbox / inbox + queueing):

| Model | Cyan stained glass | Dark prismarine | Lectern | Polished granite |
|---|---|---|---|---|
| DeepSeek | 1 / 0 / 2 | 1 / 1 / 3 | 0 / 0 / 0 | 0 / 1 / 0 |
| GPT-6-luna | 3 / 3 / 3 | 3 / 3 / 3 | 0 / 0 / 1 | 0 / 1 / 2 |
| Grok | 3 / 2 / 3 | 3 / 2 / 3 | 0 / 0 / 1 | 0 / 0 / 1 |
| Haiku | 3 / 3 / 3 | 1 / 3 / 2 | 0 / 0 / 2 | 0 / 1 / 0 |

**Reading per model.**
- **Every model reached success sooner** than under the lock: median time to success fell 37% (Grok) to 49% (Haiku).
  - These medians mix tasks. Under queueing, three models also passed lectern or polished granite (142–228 s), which no lock run passed. Those slower passes raise the medians.
  - On the two tasks passed in both conditions (cyan stained glass, dark prismarine), the median fell by: DeepSeek 46% (412 → 223 s), Grok 52% (249 → 120 s), GPT-6-luna 56% (256 → 113 s), Haiku 58% (233 → 98 s).
  - Grok's smaller headline drop is therefore task mix, not slower teamwork. Each of these medians rests on 2–6 passes.
- **The gains come from different tasks.**
  - DeepSeek gained on the two easier tasks, which it mostly failed under the lock.
  - GPT-6-luna and Grok already passed those in every lock run, so their gains are on lectern and polished granite (the H19 tasks).
- **Grok is the model the inbox alone hurt** (6 → 4 of 12). It dropped 144 finished replies per run, the most of any model.
  - Queueing turned that into 8 of 12, including its first lectern and polished granite passes.
  - It is the only model whose cost per pass rose against the lock (+38%): calls per run rose from 489 to 824, and memory summaries are 42% of its calls.
- **GPT-6-luna, the slowest model, lost the most generations under the inbox** (215 per run). With queueing it has the shortest runs (mean 229 s) and the lowest cost per pass of any model and condition ($0.189).
- **Haiku's gain came with the inbox alone** (4 → 7). Queueing kept 7 of 12 and cost 28% more per pass than the inbox ($0.351 → $0.450), though still 33% less than the lock. It swapped two passes on the easier tasks for two lectern passes.
- **DeepSeek's cost per pass fell most** (−55%), although its API was slower in the queueing window.
- **Queueing is the only condition that raises all four models.** The combined condition (inbox without queueing, plus lead and claim checking) helps Haiku most (9 of 12) and hurts GPT-6-luna (2 of 12). GPT-6-luna threw away 341 generations per run there.

**Reading.**
- **Removing the waste is what made the inbox pay off.** Without queueing, the inbox delivered every message but then threw away a third of the replies to them. With queueing, every reply goes out.
- **The simulation predicted fewer calls (−15%); the runs made more (+21% against the inbox).** Teams talked 1.7 times as much, the feedback the replay could not model.
- **Per run** this costs more: calls +34%, input +12%, cost +31% against the lock.
- **Per pass** it costs less than any other condition: input −31%, cost −19% against the lock.
- **New cost centres:**
  - memory summaries are now 37% of calls, because more messages fill the 15-turn history faster;
  - should-respond calls run at 57 per run.

**Caveats.**
- **One batch.** Replicate on hard2.0x2-crafting before treating the gain as general.
- **Different time window.** The batch ran on Dec 16 at midday, the inbox batch on Dec 15 at night. DeepSeek's API was slower in this window (median call 1.0 → 2.3 s), which works against the new condition.
- **A later code change** (another session removed `!getBlueprint` at 14:02) came after the last run started and is not in these runs.
