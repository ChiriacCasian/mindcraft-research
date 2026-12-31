"""Builds lit_vs_dec02.md: every failure point from the literature extraction (lit_failures_llm.jsonl,
lit_failures_classic.jsonl) with its verdict for the Dec 2 runs, where the evidence is, and its fixes.
Verdict sources: (1) mapped to one of our catalogue codes -> observed, evidence in dec02/failure_modes.md;
(2) counted by dec02/lit_measurable.py or from run outcomes (MEASURED below); (3) checked in the logs by the evidence
hunt (lit_points_in_dec02.md, summary table); (4) not observable in these runs (NOT_TESTABLE below, with the reason)."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
rows = []
for f, src in (('lit_failures_llm.jsonl', 'LLM papers'), ('lit_failures_classic.jsonl', 'classic papers')):
    for l in open(os.path.join(HERE, f)):
        if l.strip(): r = json.loads(l); r['_set'] = src; rows.append(r)

MEASURED = {
  'request_beyond_capability': ('observed', '15-32% of items named in requests or "do you have" questions were held by nobody on the team at that moment (5-12% by nobody so far): sand, glass, logs, stone, and coal in the rabbit-stew task. Overlaps futile_search. [dec02/lit_measurable.py]'),
  'llm_api_unreliability': ('observed (small)', 'Haiku: 8 server errors and 14 connection errors in 11,750 calls (plus 42 harness 400s, fixed 2026-12-07); DeepSeek: 2,252 s of rate-limit waits, no failed calls. [dec02/lit_measurable.py]'),
  'brittle_answer_parsing': ('observed (harness)', '735 commands silently dropped after the first command of a reply (Grok 735 of them is 652 replies); 46 copies of !endConversation taken from the harness auto-reply; 4 cases of text glued to a command; 834 requests delivered twice. All on the review list. [dec02/lit_measurable.py]'),
  'high_cost_and_latency': ('observed', 'Measured per run (dashboard metrics; dec02/time_tokens.txt). Cost and calls roughly double from 3 to 6 agents.'),
  'uninformative_error_feedback': ('mostly not observed', 'The most frequent failure results state what failed ("Could not find any oak_log in 128 blocks", "Don\'t have any glass_pane to place"); the vague ones are path timeouts and "Unable to reach x, y, z" (DeepSeek 105). [dec02/lit_measurable.py]'),
  'structure_overhead_no_gain': ('observed', 'From 3 to 6 agents (same model and task, one run each): better in 4 of 12 pairs, worse in 5, about the same in 3. [dec02/index.md]'),
  'low_level_control_failure': ('observed, overlaps invented_api', 'Model-written code fails lint for invented functions: Grok 180 lint errors, DeepSeek 88, GPT-6-luna 6, Haiku 2. [dec02/cross_model_counts.txt]'),
}
NOT_TESTABLE = {
  'weak_leader_quality': 'no leaders are assigned in these tasks', 'weak_model_collapse': 'no small or weak models in the Dec 2 runs',
  'task_complexity_collapse': 'three tasks, one run each: complexity is not varied', 'human_teammate_sidelined': 'no human players',
  'collaboration_attention_bias': 'about the model\'s internal attention; not visible in logs', 'no_cross_episode_learning': 'each run starts fresh by design; nothing is carried over to test',
  'reasoning_model_token_cost': 'no reasoning models in the Dec 2 runs', 'heterogeneous_capability_bottleneck': 'all agents have the same commands; only inventories differ',
  'large_action_space_low_completion': 'the command set is not varied', 'rigid_schema_coverage_gaps': 'communication is free text, not a schema',
  'prompt_and_paraphrase_sensitivity': 'prompts are not varied', 'protocol_fragmentation': 'no separate groups that could invent protocols',
  'fixed_team_membership': 'team composition is fixed by design, not varied', 'homogeneous_message_style': 'needs repeated sampling of the same conversation',
  'communication_cost_effectiveness_tradeoff': 'communication method is not varied', 'cross_partner_convention_mismatch': 'teams are a single model; no new partners',
  'opaque_communication_drift': 'needs training pressure on messages; none here', 'communication_effect_unmeasured': 'an evaluation problem, addressed by our metrics, not a behaviour',
  'heterogeneous_agent_interop_barrier': 'all agents run on the same stack', 'static_tool_definitions': 'about framework design, not behaviour',
  'protocol_security_threats': 'no adversaries or external protocols', 'format_restriction_degrades_reasoning': 'no structured output format is imposed',
  'structured_output_parse_errors': 'no structured output format (command parsing is covered by brittle_answer_parsing)', 'free_text_answer_selection_errors': 'no multiple-choice answers',
  'yes_no_framing_bias': 'no yes/no question format is imposed', 'poor_question_planning_early_enumeration': 'no 20-questions-style information gathering',
  'binary_channel_turn_inefficiency': 'no yes/no-only channel',
  'B08': 'question wording is not varied', 'D04': 'the channel is free text, not narrow', 'E02': 'teams are a single model; no new partners', 'E03': 'only matters when agents are trained on a team reward',
}

# Mapped to one of our codes, but the paper's specific form does not exist in these runs (or was not checked): only the
# general class of behaviour is evidenced.
LOOSE = {'access_barriers_repeated_attempts': 'web login barriers do not exist here; repeated failed steps do',
  'assumes_code_state_persists': 'not checked whether agents assume earlier code still exists; code failures are evidenced',
  'unsafe_or_out_of_scope_actions': 'no risky actions in this world; out-of-scope work is evidenced',
  'instruction_echo': 'role-play echo not checked; low-value talk is evidenced', 'politeness_message_loop': 'endless thank-you loops not checked; low-value talk is evidenced',
  'noisy_binary_answerer': 'no yes/no answerer role; false claims are evidenced', 'faulty_or_adversarial_teammate': 'no adversarial agents; false claims are evidenced',
  'feedback_aggregation_failure': 'no feedback aggregation step; ignored input is evidenced', 'unfaithful_exposed_reasoning': 'reasoning is not shared separately; says-one-thing-does-another is evidenced',
  'B02': 'agents never read values back; unverified understanding is evidenced', 'A09': 'withdrawn requests not checked; stale information is evidenced',
  'A10': 'over-commitment not checked; partly resolved requests are evidenced', 'crafting_plan_tool_misinterpretation': 'the crafting-plan tool is barely used in the Dec 2 tasks; tool misreading is evidenced',
  'empty_commitment': 'promises are mostly kept (85-100% of gives promised); says-one-thing-does-another is evidenced',
  'F02': 'the protocol rigidity in Mindcraft is the one-conversation-at-a-time rule (questions turned away); our over_constraint code is a self-imposed rule'}

hunt = {}
p = os.path.join(HERE, 'lit_points_in_dec02.md')
if os.path.exists(p):
    for l in open(p):
        cells = [c.strip().strip('`') for c in l.strip().strip('|').split('|')]
        if len(cells) >= 3 and cells[0] and not set(cells[0]) <= set('-: '):
            key = cells[0].split()[0]
            if any(key == r['id'] for r in rows): hunt[key] = (cells[1], ' | '.join(cells[2:]))

def best_fix(r):
    tested = [f for f in r.get('fixes', []) if f.get('tested')]
    if not tested: return None, len(r.get('fixes', [])), 0
    f = sorted(tested, key=lambda f: (f.get('type') != 'H', -len(str(f.get('effect') or ''))))[0]
    return f, len(r.get('fixes', [])), len(tested)

out = ['# Literature failure points vs our Dec 2 runs', '',
       'Built by [build_lit_vs_dec02.py](build_lit_vs_dec02.py). One row per failure point from the literature extraction '
       '([lit_failures_llm.md](lit_failures_llm.md), [lit_failures_classic.md](lit_failures_classic.md)). Verdicts: **observed** with evidence '
       '(in our failure catalogue [dec02/failure_modes.md](dec02/failure_modes.md), in the evidence hunt [lit_points_in_dec02.md](lit_points_in_dec02.md), '
       'or counted by script), **not found**, or **not testable** in these runs (with the reason). Fixes: count of fixes the papers give, how many were '
       'tested, and the tested harness-type fix with its reported effect where one exists (type H = harness, P = prompt/strategy, T = training).', '']
groups = {'observed': [], 'partly': [], 'not found': [], 'not testable': [], 'pending': []}
for r in rows:
    codes = [c for c in r['maps_to'] if c != 'new']
    if codes and r['id'] in LOOSE:
        verdict, ev = 'observed (general class only)', 'our catalogue: ' + ', '.join(f'`{c}`' for c in codes) + '. ' + LOOSE[r['id']]
    elif codes:
        verdict, ev = 'observed', 'our catalogue: ' + ', '.join(f'`{c}`' for c in codes)
    elif r['id'] in MEASURED: verdict, ev = MEASURED[r['id']]
    elif r['id'] in hunt: verdict, ev = hunt[r['id']]; ev = 'evidence hunt: ' + ev
    elif r['id'] in NOT_TESTABLE: verdict, ev = 'not testable', NOT_TESTABLE[r['id']]
    else: verdict, ev = 'pending', 'not yet checked'
    v = verdict.lower()
    if v.startswith('observed'): g = 'observed'
    elif v.startswith('not found') or v.startswith('mostly not'): g = 'not found'
    elif 'not testable' in v and 'observed' in v: g = 'partly'
    elif 'not testable' in v or 'not observed' in v: g = 'not testable'
    else: g = 'pending'
    f, nf, nt = best_fix(r)
    fix = f'{nf} fixes ({nt} tested)' + (f'; e.g. [{f["type"]}] {f["fix"][:140]}: {str(f.get("effect") or "")[:160]}' if f else '')
    groups[g].append((r, verdict, ev, fix))
for g, title in (('observed', 'Observed in the Dec 2 runs'), ('partly', 'Partly observed: the paper\'s exact form is not testable here, a related form is observed'), ('not found', 'Checked, not found (or not a real problem here)'), ('not testable', 'Not testable in the Dec 2 runs'), ('pending', 'Not yet checked')):
    if not groups[g]: continue
    out += [f'## {title} ({len(groups[g])})', '', '| id | failure point | from | verdict | evidence / reason | fixes |', '|---|---|---|---|---|---|']
    for r, verdict, ev, fix in groups[g]:
        out.append(f'| `{r["id"]}` | {r["name"]} | {r["_set"]} ({len(r["sources"])} source{"s" if len(r["sources"]) != 1 else ""}) | {verdict} | {ev.replace("|", "/")} | {fix.replace("|", "/")} |')
    out.append('')
open(os.path.join(HERE, 'lit_vs_dec02.md'), 'w').write('\n'.join(out) + '\n')
print({g: len(v) for g, v in groups.items()})
