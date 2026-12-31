# Review: custom metrics for the run page

Status: written, shown only in the local preview (http://localhost:8098/preview). Not in the main dashboard until approved.
Mark each row: keep / drop / change (and how). Definitions are exactly what the code computes (research/dashboard/metrics.mjs).

How computed: all deterministic (scripts over the run logs, no LLM): free, instant, same answer every time. "exact" = counted from structured log lines. "text pattern" = rules over message wording: deterministic but approximate (samples were checked by hand); an LLM classifier would read intent better (e.g. a request phrased unusually) at a cost of roughly one small model call per message (thousands per run) and some run-to-run variation.

| # | group | metric | exact definition | unit | how computed | tracks | keep / drop / change |
|---|---|---|---|---|---|---|---|
| 1 | Communication | Average words per message | Words in each agent-to-agent message, commands like !givePlayer(...) left out. | words | exact: word count of each delivered message, command text removed | how each model talks (style) |  |
| 2 | Communication | Messages per agent-hour | Agent-to-agent messages sent, per agent per hour of run time. | count | exact: counted from structured log lines (delivered messages, run duration) | how much each model talks |  |
| 3 | Communication | Share of messages that are questions | Messages containing a "?". | % | exact count, with "contains a ?" as the test for a question (a proxy: misses questions without "?", counts the rare rhetorical one) | how much talk is asking |  |
| 4 | Communication | Share of messages asking who has what | "Do you have / got any / how many / who has" questions. | % | text pattern: "do you have / got any / how many / who has" phrases | ask_instead_of_track: nobody tracks who holds what |  |
| 5 | Communication | Messages answered within 60 s | The receiver sent a message back to the sender within 60 s. | % | exact: counted from structured log lines (message timestamps, sender and receiver) | responsiveness |  |
| 6 | Communication | Questions and requests turned away | Questions or item requests answered automatically with "I'm talking to someone else, try again later" (the receiver was in another conversation). | % | text pattern finds questions and requests; the turn-away itself is exact (harness auto-reply) | turned_away_resend (bounced requests) |  |
| 7 | Communication | Turned-away asks re-sent within 2 min | Of the turned-away questions and requests, how many the sender sent to the same agent again within 2 minutes. | % | text pattern + exact timestamps (same sender to same receiver within 2 min) | turned_away_resend (re-send loop) |  |
| 8 | Communication | Undelivered messages | Messages the harness could not deliver (the sender was told). | count | exact: counted from structured log lines (harness "undelivered message" lines) | harness delivery problems |  |
| 9 | Communication | Item requests fulfilled (receiver had the item) | Requests for an item the receiver held at the time, followed by a !givePlayer of that item to the requester within 3 min. Per agent: requests that agent made. | % | text pattern finds requests and item names; holding and giving are exact (inventory log, !givePlayer commands) | hoarding, partial_resolution, ignored_input |  |
| 10 | Communication | Promises to give that were kept | "Here you go / I'll send…" naming an item, followed by a !givePlayer to that agent within 60 s. | % | text pattern finds promises ("here you go", "I'll send"); the give is exact | trusts_intent_over_result, false promises |  |
| 11 | Communication | Item questions asked again after an answer | A "do you have X" question asked again to the same agent within 5 min, after that agent had replied in between. | % | text pattern for item questions; replies and timing exact | lost_history, stale_secondhand_info |  |
| 12 | Communication | Replies with several commands | Replies containing two or more commands; only the first one runs. | % | pattern on command syntax (!name), close to exact | multi_command (Grok) |  |
| 13 | Time and effort | Commands per agent-hour | Commands the harness ran, per agent per hour. | count | exact: counted from structured log lines (parsed commands) | effort / busyness |  |
| 14 | Time and effort | Model calls per agent-hour | Successful model calls of any kind, per agent per hour. | count | exact: counted from structured log lines (token_usage.jsonl) | effort / token use |  |
| 15 | Time and effort | Seconds per model call | Average model latency. | s | exact: counted from structured log lines (latency per call) | time: model speed |  |
| 16 | Time and effort | Share of time waiting for the model | Sum of model call latencies divided by the run time (per agent; calls of one agent can overlap, so this can exceed 100% at times). | % | exact: counted from structured log lines (sum of call latencies / run time) | time: how much of the run is waiting for the model |  |
| 17 | Time and effort | !stay waits | How often agents parked themselves with !stay. | count | exact: counted from structured log lines (parsed !stay commands) | waiting (Haiku) |  |
| 18 | Time and effort | Failed searches | "Could not find any …" results of !searchForBlock / !searchForEntity, counted over the whole run. | count | exact: counted from structured log lines ("Could not find any" results) | futile_search | changed (your decision): total count instead of per agent-hour |
| 19 | Time and effort | Minutes to 50% of the build | From the run start to the first score of 50% or more. | min | exact: counted from structured log lines (score log) | time: build speed |  |
| 20 | Time and effort | Minutes to 90% of the build | From the run start to the first score of 90% or more. | min | exact: counted from structured log lines (score log) | time: build speed |  |
| 21 | Time and effort | Minutes to the best score | From the run start to the first time the run reached its best score (85.5%). | min | exact: counted from structured log lines (score log) | time: when progress stopped |  |
| 22 | Tokens and cost | Input tokens per call | Average prompt size (system prompt, history, memory, docs). | tokens | exact: counted from structured log lines (token_usage.jsonl) | tokens: prompt size |  |
| 23 | Tokens and cost | Output tokens per call | Average reply length in tokens (reasoning included where reported). | tokens | exact: counted from structured log lines (token_usage.jsonl) | tokens: reply size |  |
| 24 | Tokens and cost | Cached share of input | Input tokens served from the provider's prompt cache (cheaper). | % | exact: counted from structured log lines (token_usage.jsonl) | cost: prompt caching |  |
| 25 | Tokens and cost | Share of tokens spent replying to teammates | The "Replies to teammates" slice of the token pie. | % | exact matching by time: each model call is paired with the reply logged right after it (a few calls stay unattributed) | tokens spent on talking |  |
| 26 | Tokens and cost | Cost per agent-hour | Model cost per agent per hour. | $ | exact: counted from structured log lines (tokens x price list) | cost |  |
| 27 | Tokens and cost | Cost per 100 correct blocks placed | Run cost divided by correct placements, x100. | $ | exact: counted from structured log lines (cost, block events) | cost per unit of progress |  |
| 28 | Building | Blocks placed wrong | Wrong block or wrong position, of all blueprint placements. | % | exact: counted from structured log lines (block events vs blueprint) | misplacement |  |
| 29 | Building | Correct blocks removed per correct block placed | How much correct work was undone (self-demolition). | count | exact: counted from structured log lines (block events vs blueprint) | self_demolition |  |
| 30 | Building | Correct placements per !newAction | Correct blueprint placements divided by the number of !newAction commands (code the model wrote). High = the agent builds in batches through code; low = block by block. | count | exact: counted from structured log lines (block events, !newAction commands) | building in code vs by hand |  |
| 31 | Building | Placements by hand (!placeHere) | !placeHere commands as a share of !placeHere plus !newAction commands. | % | exact: counted from structured log lines (parsed commands) | misplacement (hand placement) |  |
| 32 | Time and effort | Minutes to success | Run time when the task succeeded (empty if it did not). | min | exact: counted from structured log lines (run outcome) | time: task speed |  |

Builds only: minutes to 50% / 90% / best, cost per 100 correct blocks, and the four Building metrics. Cooking and crafting only: minutes to success.

## Token pie ("Where the tokens went")

Toggle tokens / cost / calls; legend table; one bar per agent. How computed: exact. Each model call carries its purpose in token_usage.jsonl (conversation, code, memory, should-reply, goal); conversation calls are split by the reply logged right after them (to a teammate, to the self-prompt, or discarded). No LLM.

| slice | what it counts | keep / drop / change |
|---|---|---|
| Replies to teammates | conversation turns answering a message from another agent | |
| Self-prompted turns | conversation turns answering the harness's self-prompt ("You are self-prompting with the goal…"): the agent deciding its next action on its own | |
| Discarded replies | conversation turns whose reply was thrown away because a newer message arrived while it was being generated | |
| Empty replies | conversation turns that returned no text | |
| Code writing (!newAction) | calls that write the JavaScript for !newAction, retries included | |
| Memory summaries | calls that compress old conversation turns into the agent's memory | |
| Should-I-reply checks | short calls deciding whether to answer another agent now | |
| Goal setting | calls that set a new self-prompting goal | |
| Unattributed conversation | conversation turns whose outcome could not be matched in agents.log | |
| Failed calls | calls that returned an error (usually no tokens billed) | |

## Proposed additions (not built)

| # | metric | definition | how computed | approve / reject / change |
|---|---|---|---|---|
| A1 | Tokens per call (input + output) | All model tokens of the run divided by the number of successful model calls; for the run and per agent. | exact (token_usage.jsonl) | |
| A2 | Tokens per call, per pie slice | For each slice of the token pie (reply to a teammate, self-prompted turn, discarded reply, code writing, memory summary, should-reply check): average input, output and total tokens per call. Shown as extra columns in the pie legend. | exact (token_usage.jsonl + the same call-to-reply matching as the pie) | |
| A4 | Correct blocks removed, by cause | The removals in metric 29 split by what the agent was doing when the block went: !collectBlocks, its own code (!newAction), the pathfinder digging a way through, or other. | exact (block events matched to the action running at that moment in actions.jsonl) | |
| A3 | Tokens per call over time | Input tokens per call through the run (does the prompt keep growing?), as a small line chart. | exact (token_usage.jsonl) | |
