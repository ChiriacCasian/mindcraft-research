// Info tips: every (i) icon in the dashboard reads its text from TIPS below — edit here to change the docs.
// tip(key[, fallback]) returns the icon markup; hover, focus or tap shows the text in a floating box.
const TIPS = {
  // ---------- home / runs ----------
  'home.matrix': 'One row per task, one column per model (or model combination for mixed teams). Each cell:\n• first line (bold): the best result of any run: pass/fail, plus the % for construction (pass = 100%). Click to open that run. Ties go to the run that got there first.\n• ⏱: the quickest run that passed (time from start to success); click to open it. "no pass" = no run passed. Construction without a pass: "peak @" = when the best run reached its best %.\n• grey line: how many of this model\'s runs on this task passed ("1 of 2 runs passed"), plus the average % for construction.\nHover a model name for its price per 1M tokens; click a task name to open it in the launcher. Sort/filter columns from the header (e.g. >50 on a model column). The filters of the runs table below apply here too.',
  'tbl.help': 'Click a column header to sort: once = sorted (numbers biggest first), twice = reversed, three times = original order.\nThe box under a header filters that column:\n• text: matches anywhere, case-insensitive · !text excludes · a|b matches either\n• numbers, %, $, durations: >10  <=5  =3  !=0  10..20  >5m  <$0.10  >=40%\n• dropdowns appear when a column has a handful of distinct values\nColumns where every row has the same value have no filter. Filters on several columns combine (all must match).',
  'home.runs': 'The runs of this batch (every run folder with an agents.log). Click a row for the full analysis.\nTick the boxes on the left to move runs into another batch or delete them. Rows marked "running…" are live and refresh every 15s.',
  'home.excluded': 'Runs in research/results/_* folders (and batches whose name starts with _): invalid runs such as connection/API errors, rate limits, harness crashes, Mac sleep or launcher tests. They are left out of "All runs" so they don\'t distort the averages.\nMove runs into one (or name a batch _something) to exclude them.',
  'home.batch': 'The BATCH label a run was launched with (e.g. "hard5-20261125/haiku" from the batch scripts, or the launcher\'s batch label field). It is only a label stored in run_config.json; the batch a run belongs to is the folder it sits in.',
  'home.outcome': 'Why the run ended: "Task timeout reached", a success message, "crashed", "preflight failed", "cancelled"…\nGreen = success, red = timeout/failure, orange = running.',
  'home.score': 'Pass/fail plus, for construction, the % of blueprint blocks that match at the end.\nConstruction passes only at 100% (the whole blueprint built); the % shows how far it got.\nCrafting/techtree passes when an agent holds the target item.\nComputed by mindcraft\'s own validator: deterministic, no AI judging.',
  'home.calls': 'Total agent turns = successful LLM calls, summed over all agents. In mindcraft every turn is one model call: the agent reads the latest messages/command results and replies with text, usually plus one command.\nFailed/filtered requests are not counted (shown as "+N err" on the run page).',
  'home.tokens': 'Input / output tokens summed over all agents. Input includes cached prompt tokens; output includes reasoning tokens for reasoning models.',
  'home.msgs': 'Messages one agent sent directly to another through mindcraft\'s conversation channel (opened with !startConversation, then each reply is a message).\nExample: bob → andy: "Level 0 needs about 76 oak planks. Can you share some?"\nPublic in-game chat is not counted.',
  'home.cmds': 'Built-in actions agents invoked by writing !command(args) in a reply, e.g. !collectBlocks("oak_log", 10), !craftRecipe("crafting_table", 1), !givePlayer("jill", "oak_planks", 20), !goToPlayer, !inventory, !checkBlueprintLevel(0). !newAction (write code) is counted under code runs instead.\nIn brackets: how many failed, by a keyword heuristic on the command output ("could not", "don\'t have", …), so approximate.',
  'home.cost': 'Estimated USD: tokens × list price per model (PRICES table in research/dashboard/parse.mjs). Cached input is charged at 10%. Your real invoice can differ slightly.',
  'home.logts': '"yes" = run used timestamped logs (every line has an ISO time + agent), so the timeline has commands, messages, code runs etc.\n"legacy" = older run without timestamps: only LLM calls and chat could be placed on the timeline.',

  // ---------- run page ----------
  'run.rerun': 'Opens the launcher pre-filled with this run\'s exact configuration (task incl. edits, models and their params, settings, blocked actions) so you can repeat or tweak it.',
  'run.args': 'Everything recorded in run_config.json at launch: model per agent, slot, task file (and task_source if it was an edited copy), settings overrides and the task definition (blueprint omitted).',
  'run.outcome': 'The task\'s end message from mindcraft ("Task timeout reached", "Task successful", …) or "crashed"/"cancelled" detected by the runner.',
  'run.score': 'Final validator result. Construction: pass only when the whole blueprint is built (100%); the % is how much of it matches at the end. Crafting: pass if the target item is in an agent\'s inventory. Deterministic.',
  'run.duration': 'Wall-clock seconds from agents starting until they exited (server start-up not included). Runs that hit the timeout last ≈ the task timeout.',
  'run.cost': 'Estimated USD from token usage × list prices (cached input at 10%).',
  'run.calls': 'Total agent turns: one turn = one successful LLM call (the agent reads new messages/command output and replies, usually with one command). Per-agent turns are in the Agents table; failed or content-filtered calls show there as "+N err".',
  'run.tokens': 'Total input / output tokens. Input grows with conversation history (max_messages setting); output includes reasoning tokens.',
  'run.msgs': 'Agent→agent messages over the mindcraft conversation channel. A measure of how much the team talks; see the Communication matrix for who talks to whom.',
  'run.cmds': 'Commands executed by all agents and the % that failed (keyword heuristic on command output). High failure % often means agents are guessing coordinates or lack items.',
  'run.code': 'Times an agent wrote and executed JavaScript via !newAction (only possible when code execution is allowed).',
  'run.gives': 'Successful item hand-overs between agents (!givePlayer). Direct evidence of resource sharing.',
  'run.scorechart': 'Blueprint completion over time, sampled each time the task checks progress. Steps down when blocks are broken/misplaced. Only construction tasks have incremental scores.',
  'run.tokenpie': 'Every model call of the run, grouped by what it was for. Conversation calls are split by what happened to the reply (matched to the next "full response to …" line in agents.log): a reply to another agent, a self-prompted turn (the agent deciding its next step alone), or a reply discarded because a newer message arrived while it was generated. Switch between tokens (input + output), cost and number of calls. Below: the same split per agent, in tokens.',
  'run.metrics': 'Research metrics computed from this run\'s logs (agents.log, token_usage.jsonl). Hover a metric name for its exact definition. Per-agent values: for communication metrics, the agent as sender or requester. Empty = not applicable or nothing to count. Text matching (questions, requests, promises) uses simple patterns, so treat those as approximate.',
  'run.work': 'Shows whether the team shares the work or one agent does it while the others talk or wait. One row per agent:\n• Results (crafting and cooking): successful crafts and smelts, and items the agent handed over that arrived.\n• Blocks (construction): blocks placed or removed inside the blueprint, by the agent that did it (needs the block log, runs after 2026-11-30 21:27).\n• Commands: every command the agent ran except starting or ending conversations; waiting (!stay) is shown separately.\n• Messages sent: messages to other agents (automatic busy replies excluded).\nEach column has its own scale, shared by all agents; the % is the agent\'s share of the team total. The summary flags a run when one agent did 60% or more of the results (or correct blocks).',
  'run.comm':'Cell = number of messages the row agent sent to the column agent. Darker = more. Asymmetry shows who leads/coordinates.',
  'run.agents': 'Per-agent breakdown. max context = largest single prompt (input tokens) sent; avg latency = mean seconds per LLM call; rsn = reasoning tokens inside output; errors = error lines in that agent\'s log.',
  'run.timeline': 'Horizontal timeline, one lane per agent with three rows: talk (chat + messages), act (commands, code, gives, crafts), llm (calls; bar width = latency).\nThe top "task" lane holds the score line and task/server events (dashed lines).',
  'run.zoom': 'Pixels per second of run time. Zoom in to separate dense events; zoom keeps the centre of the view in place. Scroll horizontally to move through time.',
  'run.legend': 'Toggle event types on the timeline. LLM calls are hidden by default because they are very dense; turn them on to see thinking time vs acting.',
  'run.tabs': 'Timeline = visual lanes. Conversation = only what the agents actually exchanged: messages delivered to another agent, and messages that were lost. All events = every parsed event, including each model reply. Click any event for its full text below.',

  // ---------- launcher: tasks ----------
  'l.tasks': 'Task files found in tasks/, research/tasks/ and research/dashboard/task_overrides/ (copies created when you edit a task here).\n"past runs" counts the valid runs of that task id in every batch (runs in excluded _ folders are not counted).',
  'l.overview': 'Overview of the task you are about to run: its id and file, type, number of agents and what success means (blueprint size or crafting target). "blueprint materials" lists the blocks the build needs in total.',
  'l.past': 'Every valid run of this task (newest first), with its own score, time to peak (when it first reached its best score / succeeded) and cost. Click a row to open its analysis; "load config" fills the form with that run\'s exact setup. Sort and filter from the headers.',
  'l.quick': 'Shortcuts to the three focus tasks: cake (2 agents, crafting), compass (2 agents, crafting), church ×3 (3 agents, construction).',
  'l.reset': 'Discard your edits and go back to the task exactly as defined in its file.',
  'l.modified': 'You changed the task. On queueing, the edited task is written to research/dashboard/task_overrides/<task>__<hash>.json and the run uses that; the original file stays untouched and run_config.json records task_source.',
  'l.timeout': 'Seconds from task start until the run is stopped and scored (mindcraft default 300 if unset).\nThe score is taken at that moment. Slow or rate-limited models get fewer turns in the same time, so keep it equal when comparing models.',
  'l.agentcount': 'Number of bots spawned. Goals, inventories and blocked actions are keyed by agent index 0…n-1. Up to 6 agents (andy, jill, bob, alex, kate, sam). Change it in the raw JSON and add matching per-agent entries.',
  'l.target': 'What the validator checks. Crafting: the item that must end up in an inventory (e.g. "compass"); can also be an object of item→count.',
  'l.numtarget': 'How many of the target item are required for success.',
  'l.conversation': 'Opening message that starts the collaboration: agent 0 sends it to the others when the task begins.',
  'l.goal': 'The objective text placed in each agent\'s prompt. Per-agent goals let you give agents different information or roles (asymmetric tasks).',
  'l.inventory': 'Items each agent receives at start (inventory is cleared, then /give). Use Minecraft ids without "minecraft:" (oak_planks, iron_ingot…).\nGive an item to only one agent to force sharing; set counts below the recipe needs to create scarcity.',
  'l.blockedper': 'Commands removed from that agent\'s command list and prompt docs, so it cannot use them. The menu lists every command in this mindcraft version (actions do things, queries read information); hover a chip for its description, ✕ unblocks.\nUseful for forcing cooperation: block !craftRecipe for one agent (must ask others to craft), !collectBlocks (can\'t gather), !givePlayer (can\'t share), !newAction (no code).',
  'l.raw': 'The full task definition as JSON (blueprint omitted, it is kept from the original). Edit anything here, e.g. recipes, missing_items, requires_ctable, blocked_access_to_recipe (cooking), agent_count, then press "apply JSON".',

  // ---------- launcher: models ----------
  'l.models': 'Per agent: choose a model for each agent (mixed teams allowed).\nSweep models: tick several models; one run is queued per model with all agents on it (× repeats).',
  'l.setall': 'Assign the same model to every agent in one go.',
  'l.price': 'List price in USD per 1M tokens, input / output. Cached input is billed at ~10%.',
  'l.spec': 'The exact JSON written into the agent profile\'s "model" field.\napi "foundry" = your Azure Foundry resource via Entra ID (az login); family/resource/endpoint route the call and are stripped before sending.\nOther params go to the API: max_tokens (Claude), max_completion_tokens (GPT), temperature, reasoning_effort…\nA plain string (e.g. "claude-haiku-5-5") uses mindcraft\'s built-in provider with keys from the env file.',
  'l.custom': 'Pick "custom model string…" in a model menu to use any mindcraft model id (e.g. claude-sonnet-5-5). It needs the provider\'s API key in the env file.',

  // ---------- launcher: run options ----------
  'l.repeats': 'Identical runs to queue. LLM agents are non-deterministic, so one run says little: 3–5 per task × model is a sensible minimum.',
  'l.batch': 'Label stored with the run (home page "batch" filter). With sweeps or repeats the model is appended: <label>/<model>. Empty = ui-<date-time>.',
  'l.slot': 'Each slot is an isolated Minecraft server + ports: MC 55916+n, MindServer 8080+n (live view), bot viewers 3000+10n…\n"auto" takes the first free slot; pin a slot only if you need a predictable port.',
  'j.page': 'AI judges are LLM evaluators. After a run, each judge gets its prompt plus evidence extracted from the run logs (the sources you pick below) and returns JSON: a 0-10 score, a label, a short summary, its reasoning and quoted evidence with times.\nThe config is research/dashboard/judges.json; results go into each run folder under judges/.',
  'j.auto': 'When on, run_task.sh starts all enabled judges (whose filters match) in the background as soon as a run finishes, for runs from the launcher and the batch scripts alike. NO_JUDGES=1 skips them for a run.',
  'j.id': 'Short identifier, used for the result file name (judges/<id>.json). Changing it starts a new history: old reports keep the old id.',
  'j.model': 'Which model judges. The list is research/models.json; prices are $ per 1M input / output tokens. Stronger models give more reliable verdicts on long logs.',
  'j.enabled': 'Enabled judges run automatically after each run and with "run all enabled judges". Disabled judges can still be run by hand from a run page.',
  'j.score': 'Ask for a 0-10 score (define what it means in the prompt). Off: the judge only gives a label and explanation.',
  'j.labels': 'Optional comma-separated list. If set, the judge must pick exactly one of these labels (good for classifying failure causes). Empty: the judge names a short label itself.',
  'j.types': 'Run this judge automatically only for these task types (crafting = techtree tasks). None ticked = all types. Manual runs ignore this.',
  'j.outcomes': 'Run this judge automatically only for failed or only for successful runs. Manual runs ignore this.',
  'j.budget': 'Upper limit for all evidence together, in characters (about 4 characters per token). Each source also has its own limit; if the total is still too big every source is shortened proportionally. Shortened sections are marked so the judge knows.',
  'j.prompt': 'What the judge should evaluate and how. The fixed part (JSON output format, label/score rules, "base claims on the evidence") and the evidence sections are added automatically. Refer to sources by name, e.g. "use the harness events to...".',
  'j.sources': 'Evidence extracted from the run and injected into the prompt. Per-agent sources can be limited to some agents (andy = agent 0, jill = 1, bob = 2, alex = 3, kate = 4, sam = 5). "max chars" caps each source; "keep head/tail/middle" says which part survives when it is cut. Use "preview context" to see the exact text.',
  'j.preview': '"preview context" builds the exact prompt this judge would get for the chosen run (including unsaved edits) and estimates tokens and cost, without calling a model. "run on this run" runs the saved judge and opens the run page.',
  'j.bulk': 'Run this judge (or all enabled judges) on many existing runs, e.g. to add a new judge to old runs. "only runs without a current result" skips runs that already have an up-to-date report. Runs are judged one after another in the background.',
  'ev.say': "Each reply the agent's model produced: its text plus the command it chose (one per turn). It is the agent's reasoning and decision, not communication: it reaches another agent only if it is also sent as a 'message to agent'. 'to' is whatever prompted it (another agent, or 'system' when it prompts itself). Hidden by default; tick to see why an agent did something.",
  'ev.msg': "A message actually sent to another agent through mindcraft's server: a reply inside an open conversation, or the opening text of !startConversation. A faint line drops to the receiver's row. If the receiver had already ended the conversation it ignores it; from now on that shows up as 'message lost' for the sender.",
  'ev.lost': "A message this agent meant for another agent that never arrived, so the agent was sent a system note saying so (from runs after 2026-11-25). Causes: the conversation had already ended on either side (mindcraft then drops messages silently), or a newer message from the partner arrived while the reply was being generated (reply not sent, its command not run). Click for the reason and the text that was lost.",
  'run.lost': "Messages this agent sent to another agent that never arrived (see 'message lost' in the timeline). Only recorded for runs after 2026-11-25, when delivery notices were added; older runs show 0.",
  'ev.cmd': "A command the agent ran (!goToPlayer, !craftRecipe, !givePlayer, !newAction, ...) whose result looks successful. The dashboard decides from the result text: no 'error', 'failed', 'cannot', 'not found', \"don't have\", 'not enough', 'invalid', 'interrupted' and similar phrases.",
  'ev.fail': "A command the agent ran whose result text contains a failure phrase ('error', 'failed', 'could not', \"don't have\", 'not enough', 'invalid', 'interrupted', ...). This is a text check, so a few may be misjudged: click the event to read the full result.",
  'ev.code': "The bot started an action. That includes every command that runs as an action (moving, collecting, crafting, giving), JavaScript the agent wrote with !newAction, and automatic behaviours (modes) such as unstuck or self-defence. Its result appears separately as command ok / failed.",
  'ev.give': "The agent's log confirmed that another agent picked up items it handed over (with !givePlayer). A line goes to the receiver's row.",
  'ev.drop': "Items the agent threw on the ground. !givePlayer works by dropping items next to the receiver, so every hand-off also shows an item dropped just before the item given.",
  'ev.place': "A block this agent placed inside the blueprint that matches it (research_log.js 'Block event'). Hidden by default: hundreds per run.",
  'ev.misplace': "A block this agent placed inside the blueprint that does NOT match it: wrong block type, or a block where the blueprint wants air (often scaffolding).",
  'ev.unbuild': "This agent removed a block that matched the blueprint: it undid finished work (e.g. !collectBlocks mining the build for materials, or the pathfinder digging through a wall).",
  'ev.cleanup': "This agent removed a block that did not match the blueprint (fixing a mistake or taking down scaffolding).",
  'ev.inventory': "The agent's inventory changed (changes within 2 s are merged). Hover for what changed; the line is the inventory afterwards. Hidden by default.",
  'ev.craft': "The agent successfully crafted an item ('Successfully crafted ...').",
  'ev.llm': "A call to the agent's language model (from its token usage log). The bar ends when the answer arrived; its length is how long the call took. Hidden by default because there are many.",
  'ev.error': "A log line from the agent containing 'error' (embedding-model warnings excluded): exceptions in its code, rejected command parameters, failed model calls, and so on.",
  'ev.score': "Blueprint completion % (construction tasks), drawn across all rows with a marker at every change. Untick to hide it.",
  'tl.talk': "What the agent said. Blue block = a reply the agent's model generated (its text, including the command it chose). Purple arrow = a message sent to another agent; a faint line drops to the receiving agent's row.",
  'tl.act': "What the agent did in the world: commands that worked (green) or failed (red), code it ran with !newAction (teal), items given (orange, with a line to the receiver) or dropped, things crafted (yellow) and errors (dark red).",
  'tl.llm': "Calls to the agent's language model. Each bar ends when the answer arrived and its length is how long the call took. Hidden by default: tick 'LLM call' in the event types above to show it.",
  'run.overlay': "Score: the blueprint completion % drawn over all lanes (bottom = 0%, top = 100%). Every change gets a vertical marker (green = up, red dashed = down); a rise after 60 s or more without any change is a plateau break: thicker, with a label. Click a marker to list all events from 'look back' seconds before it to 5 s after, to see which actions caused it.",
  'run.live': "Shown while the run is in progress: each agent's first-person 3D view from mindcraft's built-in viewer (prismarine-viewer), streamed from the run's slot (ports 3000 + 10 x slot + agent number). 'mindcraft agents page' opens mindcraft's own dashboard for this slot (port 8080 + slot), with agent status and controls. The views run in your browser, so many open viewers use a lot of GPU.",
  'run.judges': 'Reports from the AI judges for this run. ⟳ runs a judge again (also on older runs that never had one). "outdated" means the judge\'s prompt, model or context settings changed since the report was made. "show the exact context sent" shows what the judge read.',
  'home.judges': 'AI judge results: judge initials and score (or label). Hover for the judge name and label. Faded = outdated report. Sorting uses the average score.',
  'l.insecure': 'allow_insecure_coding. When on, agents can use !newAction: the model writes JavaScript that runs inside the bot process (not sandboxed). Many building strategies depend on it.\nOff = agents only have the built-in commands.',
  'l.blocked': 'Commands blocked for all agents (merged with per-agent ones).\nDefault blocks the blueprint helpers (!checkBlueprint, !checkBlueprintLevel, !getBlueprint, !getBlueprintLevel).\n"none" unblocks them so construction agents can ask what is still missing. Outside construction tasks they always stay blocked (they crash without a blueprint).',
  'l.settings': 'Mindcraft agent settings. Empty = default from settings.js (shown greyed). Only changed values are sent and they are recorded in run_config.json → extra_settings.',
  'l.extra': 'Any other settings.js key as JSON, merged after the fields above, e.g. {"init_message": "…", "only_chat_with": []}.',
  'l.preview': 'Dry run: resolves models and writes the profiles + run_config to a temp folder, without starting Minecraft or calling any model. Free; use it to check what will actually launch.',
  'l.estimate': 'Estimated cost = average cost of past valid runs with the same task and model(s) × number of runs. Shown only when there is history for every model config.',

  'run.blocks': "From research_log.js (runs started after 2026-11-30 21:27). Each block an agent placed or broke inside the blueprint is recorded once, by the agent that did it, with the block the blueprint expects there.\nplaced correct / wrong: the placed block matches the blueprint or not (wrong includes blocks where the blueprint wants air, e.g. scaffolding).\nremoved correct: the agent removed a block that was already right (undoing work). removed wrong: it removed a mistake or scaffolding.\nnet useful = placed correct - removed correct; share = each agent's part of the team's net useful blocks.\ninventory now: the agent's latest inventory.",
  'b.cards': 'One card per batch: a folder in research/results/batches/ holding the runs that belong together.\nCard: name · first run started → last run ended · total cost (agent model calls + AI judges) · runs, runs passed, distinct tasks · models used.\nClick a card for its task × model table and its runs. Create a batch from any runs table: tick runs → "move to batch" → "＋ new batch…".\nHover a card for its delete button: delete the batch together with its runs, or keep the runs (they go back to Unbatched runs).',
  'b.special': 'All runs: every run outside the excluded folders, across all batches (the old Runs page).\nUnbatched runs: runs that are in no batch yet. New runs land here (research/results/runs/) until you move them.',
  'b.select': 'Tick runs (the box in the header ticks every row shown, so filter first to pick e.g. one model), then:\n• move to batch: an existing batch, Unbatched runs, an excluded folder, or "＋ new batch…" to create one. The run folder moves with everything in it (logs, judge reports).\n• delete…: removes the run folders from disk for good, after a confirmation.\nRunning runs, and runs AI judges are still working on, cannot be moved or deleted until they finish.',
  'b.manage': 'rename: renames the batch folder (runs keep their reports).\ndelete batch…: asks what happens to the runs: delete them with the batch (permanent, removed from disk), or keep them (they go back to Unbatched runs). To delete only some runs, tick them below and use delete….',
  'b.cost': 'Agents: cost of every model call the agents made in this batch\'s runs. AI judges: cost of the judge reports on those runs. Total = both.',
  'run.manage': 'Move this run into a batch (or "＋ new batch…"), or delete it from disk for good (asks first). Not available while the run is in progress.',

  // ---------- settings fields ----------
  'set.max_messages': 'How many recent messages stay in the prompt (context window). Higher = more memory of the conversation, more input tokens per call. Older messages get summarised into memory.',
  'set.num_examples': 'Number of few-shot example conversations inserted into each prompt (chosen by similarity). More examples = better command usage, more tokens.',
  'set.relevant_docs_count': 'How many code-API docs are included in the prompt when writing !newAction code. -1 = all of them.',
  'set.max_commands': 'Max consecutive commands the agent may run in a row before it must respond/stop. -1 = unlimited. Lower values reduce runaway loops.',
  'set.code_timeout_mins': 'Minutes generated code (!newAction) may run before being killed. -1 = no limit.',
  'set.spawn_timeout': 'Seconds a bot may take to join the server before the agent fails. Raise it if many slots run at once and spawning is slow.',
  'set.block_place_delay': 'Delay (ms) between block placements in generated code. Helps on servers with anti-cheat; 0 on our local servers.',
  'set.show_command_syntax': 'How command docs appear in the prompt: full (with params and descriptions), shortened, or none. Less = fewer tokens but more mistakes.',
  'set.base_profile': 'Base behaviour profile merged under each agent profile: survival (normal), assistant, creative, god_mode (cheats). Affects modes like self-defence and item collection.',
  'set.language': 'Chat is translated to/from this language (Google Translate). Keep "en" for experiments.',
  'set.narrate_behavior': 'Agents announce automatic behaviours in chat ("Picking up item!"). Adds chat noise but shows what modes are doing.',
  'set.chat_bot_messages': 'Also post agent-to-agent messages in public Minecraft chat (visible in the game/viewer). Doesn\'t change what agents receive.',
  'set.chat_ingame': 'Show agent responses in Minecraft chat. Turning off keeps chat clean; logs are unaffected.',
  'set.load_memory': 'Load each agent\'s saved memory from a previous session. Keep off for independent, comparable runs.',
  'set.log_all_prompts': 'Write every full prompt sent to the model to the bot\'s log folder. Great for debugging prompts; large files.',
  'set.allow_vision': 'Let agents take screenshots and send them to a vision model. Needs a vision-capable model; increases cost.',

  // ---------- queue ----------
  'q.queue': 'Jobs wait here and start automatically whenever a slot is free and the limits below allow it. The queue is saved to disk and keeps working across dashboard restarts.',
  'q.parallel': 'Maximum runs at the same time. Each run needs ~3.5 GB RAM (Minecraft server + agents); 6 is safe on 32 GB.',
  'q.slots': 'Slot numbers the scheduler may use (1…N). Max 18: slot 19 would use port 8099, which is this dashboard.',
  'q.slotchips': 'Slot status: grey = free, orange = running a queued job, red dashed = ports used by another program (e.g. a CLI run or another app), so it is skipped.',
  'q.pause': 'Paused: running jobs continue, queued jobs wait until you resume.',
  'q.caps': 'Max runs at once that use a given model deployment. Protects against rate limits: a throttled model gets fewer turns before the timeout, which unfairly lowers its score. DeepSeek (250K tokens/min) fits ~1 church or ~3 crafting runs.',
  'q.status': 'queued → running → done / failed (preflight: a model didn\'t answer the test ping, nothing was started) / cancelled.',
  'q.links': 'live = MindServer UI of that slot (agents, chat, bot views) while running. analyze = this run\'s analysis page. log = runner output (preflight, server start, result).',
  'q.actions': 'stop = terminate the whole run (server + agents); it is recorded as "cancelled". run again = queue an identical job. ▲▼ = reorder queued jobs. ✕ = remove from the list (results stay on disk).',
};

function tip(key, fallback) {
  const t = TIPS[key] ?? fallback;
  return t ? `<span class="i" tabindex="0" role="button" aria-label="info" data-tip="${String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}">i</span>` : '';
}

(() => {
  const box = document.createElement('div'); box.id = 'tipbox'; box.setAttribute('role', 'tooltip');
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(box));
  let pinned = null;
  const show = el => {
    box.textContent = el.dataset.tip; box.style.display = 'block';
    const r = el.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight;
    const x = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8));
    let y = r.bottom + 8; if (y + h > innerHeight - 8) y = Math.max(8, r.top - h - 8);
    box.style.left = x + 'px'; box.style.top = y + 'px';
  };
  const hide = () => { box.style.display = 'none'; pinned = null; };
  // .i = (i) icons; .hover-tip = any element that shows its data-tip on hover (clicks on it work as usual)
  document.addEventListener('mouseover', e => { const el = e.target.closest?.('.i, .hover-tip'); if (el) show(el); else if (!pinned) box.style.display = 'none'; });
  document.addEventListener('focusin', e => { const el = e.target.closest?.('.i, .hover-tip'); if (el) show(el); });
  document.addEventListener('focusout', e => { if (e.target.closest?.('.i, .hover-tip') && !pinned) box.style.display = 'none'; });
  // Capture phase: an (i) inside a label/summary/sortable header must not toggle or sort.
  document.addEventListener('click', e => {
    const el = e.target.closest?.('.i');
    if (el) { e.preventDefault(); e.stopPropagation(); if (pinned === el) hide(); else { pinned = el; show(el); } }
    else if (pinned) hide();
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  addEventListener('scroll', () => { if (!pinned) box.style.display = 'none'; else show(pinned); }, true);
})();
