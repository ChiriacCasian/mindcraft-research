# Failure points and fixes in the LLM agent-team literature

Extracted from the 27 papers in sections 4 and 5.1-5.4 of [comm_literature.md](comm_literature.md). Machine-readable version: [lit_failures_llm.jsonl](lit_failures_llm.jsonl), one object per failure point. Our failure codes are defined in [dec02/failure_modes.md](dec02/failure_modes.md).

## How this was built

- Every paper was opened and read in full text, appendices included. Most were read as arXiv HTML. Three ACL papers were read through their arXiv versions: Let Me Speak Freely (2408.02442), Acquiescence Bias (2509.08480) and 20 Questions (2310.01468). The communication-alignment survey was read from the ACL PDF. A2A was read from the live v1.0 specification page. **Not opened: none.**
- Only what the papers report is included, with section, table, figure or appendix references. Where a number exists only as a bar in a figure, the entry says "values only in figure" rather than estimating it. The one exception is Magentic-One Fig. 4a, whose error-code frequencies were read from bar lengths and are marked approximate.
- The same failure point found in several papers is merged into one entry with several sources: 43 of the 117 entries have more than one source.
- Some failure points are not behaviours of agents. They are harness, protocol or evaluation problems, such as brittle answer parsing, protocol security and unmeasured communication effects. They are kept because the papers list them as failure points, and each one says what it is.

## Fix types

- **H**: a harness, environment or protocol change that does not tell agents how to play. Examples are message delivery, typed channels, state tracking, verification tools, memory summaries and environment feedback.
- **P**: a prompt or instruction that gives agents a strategy or role. Examples are role text, "verify before claiming", leader appointment and an LLM planner that assigns everyone's tasks. Our baseline forbids P, so a P fix can only be tested as a separate experimental condition.
- **T**: a training or model change, such as fine-tuning, RL, a stronger model or attention intervention.

Labelling judgement calls (each is also noted in the fix's `risks` field):

- **Central planners.** MindAgent's dispatcher, VillagerAgent's DAG planner and controller, and Magentic-One's plan and instructions are LLM modules that assign work to agents, so they are labelled P.
- **Ledgers and state managers.** Magentic-One's ledgers and VillagerAgent's state manager track state without telling agents what to do, so they are labelled H. Both are implemented as LLM prompts to a coordinator.
- **Message format.** Instructions that are only about message format are labelled H: AutoForm's "pick a format" and Let Me Speak Freely's format variants. Treat them as P if any prompt change is excluded.
- **Stated facts.** Empty Commitments' "stated environment" paragraph only states facts about the runtime, so it is labelled H.
- **Scripted local solver.** Gated Coordination's solver is code that makes moves for the agent. It is labelled P because it is not strategy-neutral.
- **Bundled results.** Several tested results come from a whole system, not from one change. The `effect` field says when a result is bundled.

## Counts

- **117 failure points.** 51 are mapped to "new". The other 66 map to one or more of our codes.
- **303 fix entries.** These are 260 distinct fixes, because some fixes serve several failure points.
  - 135 distinct fixes were tested: 73 H, 43 P and 19 T.
  - 125 were proposed only: 88 H, 23 P and 14 T.
- **Codes with no literature counterpart:** `budget_waste`, `wandering`, `phantom_underground`, `multi_command` and `self_retraction`. These are specific to our harness and world.

## Failure points new to our catalogue

Agent-team behaviours that could plausibly be coded in our logs:

- `plan_transfer_failure`: the plan or recipe holder does not pass it on, or the other agent does not ask for it. This is Mindcraft's main bottleneck.
- `collaboration_initiation_failure`: a request for help is premature, repeated, irrelevant or incomplete (Collab-Overcooked).
- `over_compliance`: an agent executes a teammate's order without checking it against what it sees.
- `disobey_role_specification` and `improper_delegation`: an agent steps out of its assigned role, or forwards its sub-task to someone else.
- `unaware_of_termination_conditions`: an agent does not recognise that the task is done or impossible.
- `request_beyond_capability`: an agent asks a teammate for something nobody on the team can do.
- `hidden_plans_and_intentions`: messages drop the sender's premises and next steps.
- `over_reliance_on_own_earlier_attempts`: an agent clings to an early wrong answer.
- `underutilized_available_tools`: an agent ignores an available tool or a teammate's capability.
- `sequential_step_degradation`: the same collaborative action fails more often when it comes later in the workflow.
- `task_complexity_collapse`: success falls toward zero as the horizon grows.
- `hallucinated_role_election`: leader votes are based on events that never happened.
- `spatial_reasoning_gap`: text-only agents ignore 3D layout and plan wasteful exploration.
- `context_pollution_shared_context`: chat, reflections and execution state share one context, which invites hallucinated state.

Model-level problems (as opposed to team behaviour):

- `weak_model_collapse` and `weak_leader_quality`
- `collaboration_attention_bias`
- `low_level_control_failure` and `malformed_or_infeasible_action_output`
- `homogeneous_message_style`
- `environment_misidentification`
- `yes_no_framing_bias`
- `poor_question_planning_early_enumeration` and `binary_channel_turn_inefficiency`

Harness, protocol, cost and evaluation problems:

- Messages and formats:
  - `ambiguous_free_form_messages`, `rigid_schema_coverage_gaps`, `over_compressed_messages`
  - `format_restriction_degrades_reasoning`, `structured_output_parse_errors`, `brittle_answer_parsing`
  - `free_text_answer_selection_errors`, `prompt_and_paraphrase_sensitivity`, `uninformative_error_feedback`
- Protocols and infrastructure: `protocol_fragmentation`, `heterogeneous_agent_interop_barrier`, `static_tool_definitions`, `protocol_security_threats`, `llm_api_unreliability`
- Team and task design: `heterogeneous_capability_bottleneck`, `large_action_space_low_completion`, `fixed_team_membership`, `structure_overhead_no_gain`
- Cost: `high_cost_and_latency`, `reasoning_model_token_cost`, `communication_cost_effectiveness_tradeoff`
- Evaluation, conventions and learning: `communication_effect_unmeasured`, `opaque_communication_drift`, `cross_partner_convention_mismatch`, `human_teammate_sidelined`, `no_cross_episode_learning`

## Fixes with the strongest tested evidence

| Fix | Type | Paper | Effect (comparison) | Failure points |
|---|---|---|---|---|
| Gated escalation: an issue detector, deterministic rules and score, a small LLM adjudicator for gray-zone cases, typed public records (REQUEST_MATERIAL, CANNOT_SUPPLY), private execution memory updated only from verified outcomes, and a cooldown after failed requests | H, bundled with a P local solver and a prompt line | Gated Coordination (2026), Tables 2-4 | On the MindCraft baseline, task success rose from 31.1% to 35.7% (standard) and from 21.5% to 32.8% (custom). Messages fell from 78 to 11, and request success rose from 58.7% to 84.8%. Rules and score alone reached 31.4% at zero tokens. Without the private/public partition, success was 27.1% and messages 42. | `unnecessary_escalation`, `coordination_deadlock_after_failed_request`, `context_pollution_shared_context`, `communication_redundancy` |
| Environment feedback on successes and rule violations | H | MindAgent, Table 7 | Collaboration score 0.311 without feedback vs 0.764 with it (level 3, 2 agents) | `step_repetition`, `shared_resource_and_station_contention` |
| Goal-oriented memory summary every 15 steps | H | Mindcraft, App. Table 7 | Crafting success 12% without memory vs 36% with it (llama3.3-70b). The same table shows no few-shot examples 12% and no communication 0%. | `long_horizon_memory_loss` |
| Explicit state machine with rule-based state switching, error-state routing and auto-observation at start | H, plus P per-state instructions | StateFlow, Tables 1-3 and ablations | InterCode SQL success 50.7% (ReAct) vs 63.7% at about 4.6 times lower cost. ALFWorld 55.5% vs 83.3%. Removing the Error state alone costs 4.9 points. | `implicit_progress_tracking`, `ignores_error_feedback`, `acts_before_observing` |
| Topology change: ChatDev workflow becomes a cycle that ends only when a reviewer confirms all requirements | H | MAST, Sec. 4 and App. H | ProgramDev success 25.0% vs 40.6%. The prompt-only hierarchy fix reached 34.4%. | `premature_termination`, `no_or_incomplete_verification`, `disobey_task_specification` |
| Detect-and-rewrite guard: a checker compares claimed or promised actions with the tool calls actually made | H | Empty Commitments | Failure rate fell 42.5 pp with no tools and 12.5 pp with a scheduler. The directive capability card (P) fell only 4.4 pp and caused 8.8 pp of over-refusal, against 0.8 pp for the guard. | `false_action_claim`, `empty_commitment`, `reasoning_action_mismatch`, `over_refusal` |
| Give agents the missing affordance tool | H | Empty Commitments | Failure rate 45.9% vs 14.8% with a scheduler. Each tool removes only the failure type it covers. | `empty_commitment` |
| Executable feedback: run the tests, then debug | H | MetaGPT, Sec. 4.4, Table 1 | Pass@1 +4.2 pp on HumanEval and +5.4 pp on MBPP. Human revisions fell from 2.25 to 0.83. | `incorrect_verification`, `flawed_generated_code` |
| Explicit belief state written by the agent | P (a state scaffold given as a prompt) | ToM (Li et al. 2023), Table 1 | Rounds to completion 28.3 vs 12.3; valid actions 71.8% vs 86.1%; invalid actions -50.7% | `hallucinated_task_state`, `context_neglect_invalid_actions`, `partner_state_misattribution` |
| Recap or snowball: the harness restates all earlier information | H | Lost in Conversation, Sec. 7.1, Table 2 | GPT-4o rose from 59.1 to 76.6 with recap and to 65.3 with snowball. All information in one message reaches 95.1% of full performance. | `lost_in_multi_turn_conversation`, `loss_in_middle_turns` |
| Typed message fields | H | PACT ablation; TalkHier ablation | PACT action/state fields: removing them costs 5.6 F1 and adds 12.9% tokens; PACT averages 38.7% fewer tokens at equal or better accuracy. TalkHier: removing the background field drops accuracy from 87.21 to 78.30. | `over_compressed_messages`, `relay_information_distortion`, `long_horizon_memory_loss` |
| Prune message edges | H | AgentPrune | Comparable MMLU at $5.6 vs $43.7. Under prompt attack, accuracy 78.4% vs 83.9%. | `communication_redundancy`, `faulty_or_adversarial_teammate` |
| Answer in natural language, then convert to the format; or use an LLM to extract the answer | H | Let Me Speak Freely | Close to unrestricted answers. GPT-3.5 GSM8K 43.7 (regex) vs 75.5 (LLM extractor). | `format_restriction_degrades_reasoning`, `brittle_answer_parsing` |
| Fine-tune on successful trajectories | T | Mindcraft Table 3; CoELA | llama3-8b crafting 0.00 vs 0.28. CoLLAMA transport rate 0.53 vs 0.70 (GPT-4: 0.71). | `weak_model_collapse` |

Weaker or mixed evidence worth knowing:

- **Leader prompts (P), Organized Teams:**
  - A designated leader cut steps by 5-10%. This was significant only for GPT-3.5 teams.
  - Letting followers correct the leader helped GPT-4 teams and hurt GPT-3.5 teams, and it raised communication cost in all of them.
  - Leader election was faster but more than doubled the number of messages.
- **Structured messages in the communication-alignment survey:** AutoForm-style structured messages cost 1x tokens but scored lowest on Collab-Overcooked and on MultiAgentBench Minecraft.
- **Thought exchange and consensus methods (same survey):** these scored highest but cost roughly 11-91x the tokens.
- **Larger or reasoning models (T):** in Collab-Overcooked they did not prevent collapse at high complexity. In Lost in Conversation, reasoning models did not help.

## Index by theme

**Communication** (21): `plan_transfer_failure`, `communication_adds_little_value`, `communication_redundancy`, `ignored_other_agents_input`, `misinformation_propagation`, `collaboration_initiation_failure`, `unnecessary_escalation`, `fail_to_ask_for_clarification`, `information_withholding`, `instruction_echo`, `request_beyond_capability`, `relay_information_distortion`, `point_to_point_inquiry_overhead`, `ineffective_team_communication`, `delayed_progress_updates`, `faulty_or_adversarial_teammate`, `hidden_plans_and_intentions`, `opaque_communication_drift`, `communication_effect_unmeasured`, `duplicate_or_misthreaded_messages`, `over_verbose_responses`

**Commitments and claims** (6): `conflicting_plan_commitments`, `false_action_claim`, `reasoning_action_mismatch`, `empty_commitment`, `over_refusal`, `unfaithful_exposed_reasoning`

**Roles and ownership** (10): `duplicate_work_no_owner`, `non_goal_oriented_resource_sharing`, `conflicting_commands`, `improper_delegation`, `hallucinated_role_election`, `weak_leader_quality`, `human_teammate_sidelined`, `heterogeneous_capability_bottleneck`, `disobey_role_specification`, `structure_overhead_no_gain`

**Planning and task decomposition** (8): `crafting_plan_tool_misinterpretation`, `rule_and_tool_misunderstanding`, `task_complexity_collapse`, `task_decomposition_and_allocation_failure`, `disobey_task_specification`, `task_derailment`, `unsafe_or_out_of_scope_actions`, `poor_question_planning_early_enumeration`

**Beliefs and state tracking** (9): `partner_state_misattribution`, `quantity_and_progress_miscount`, `hallucinated_task_state`, `environment_misidentification`, `acts_before_observing`, `implicit_progress_tracking`, `inconsistent_with_received_answers`, `noisy_binary_answerer`, `over_reliance_on_own_earlier_attempts`

**Memory and long context** (10): `long_horizon_memory_loss`, `context_neglect_invalid_actions`, `sequential_step_degradation`, `no_cross_episode_learning`, `context_pollution_shared_context`, `conversation_reset`, `assumes_code_state_persists`, `no_persistent_common_ground`, `lost_in_multi_turn_conversation`, `loss_in_middle_turns`

**Verification, feedback and termination** (11): `step_repetition`, `coordination_deadlock_after_failed_request`, `unaware_of_termination_conditions`, `premature_termination`, `no_or_incomplete_verification`, `incorrect_verification`, `politeness_message_loop`, `ignores_error_feedback`, `partial_completion_multi_request`, `delegated_task_outcome_untracked`, `results_and_critical_info_only_in_chat`

**Embodiment, actions, tools and resources** (13): `shared_resource_and_station_contention`, `teammate_work_destroyed`, `futile_search_for_unavailable_items`, `low_level_control_failure`, `spatial_reasoning_gap`, `invalid_action_arguments`, `large_action_space_low_completion`, `hidden_state_resource_partition_fragility`, `flawed_generated_code`, `llm_api_unreliability`, `misreads_interface_inefficient_navigation`, `underutilized_available_tools`, `access_barriers_repeated_attempts`

**Scaling with team size** (4): `team_size_scaling_collapse`, `feedback_aggregation_failure`, `fixed_team_membership`, `cross_partner_convention_mismatch`

**Cost and efficiency** (5): `inefficient_redundant_actions`, `reasoning_model_token_cost`, `high_cost_and_latency`, `communication_cost_effectiveness_tradeoff`, `binary_channel_turn_inefficiency`

**Message format and protocol** (15): `malformed_or_infeasible_action_output`, `unstructured_cooperation_vague_output`, `ambiguous_free_form_messages`, `rigid_schema_coverage_gaps`, `over_compressed_messages`, `prompt_and_paraphrase_sensitivity`, `protocol_fragmentation`, `uninformative_error_feedback`, `heterogeneous_agent_interop_barrier`, `static_tool_definitions`, `protocol_security_threats`, `format_restriction_degrades_reasoning`, `structured_output_parse_errors`, `brittle_answer_parsing`, `free_text_answer_selection_errors`

**Model-level biases** (5): `over_compliance`, `weak_model_collapse`, `collaboration_attention_bias`, `homogeneous_message_style`, `yes_no_framing_bias`

---

## Communication

### Plan/recipe not transferred to the teammate who needs it

`plan_transfer_failure`. Maps to: **new**.

When only some agents hold the plan or recipe, the holder does not pass it on (or the other does not ask for it), and the receiver cannot reconstruct the steps or quantities, so it pursues unneeded sub-goals or crafts with too little material.

**Sources**

- *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, Abstract; Sec 1; Sec 5 'How does the complexity of collaborating...'; Fig 3(c,d); App 10.3 (campfire, compass examples); Tables 4-5. <https://arxiv.org/abs/2504.17950>
  - Evidence: Controlled ablation (crafting plan hidden from some agents; Hell's Kitchen cooking variant where each agent has only some recipes) plus annotated example traces (llama3.3-70b).
  - Numbers: Performance drops by more than 15% when agents must communicate the plan (Fig 3c,d). Crafting (Table 4) full plan vs partial plan: GPT-4o 35.71% vs 27.27%, Claude 3.5 85.71% vs 72.73%, LLaMA3-70B 35.71% vs 36.36%, LLaMA3-8B-SFT 42.86% vs 45.45%. Cooking (Table 5) no agent blocked / 1 blocked / both blocked: Claude 3.5 91.67/75.00/66.67%, LLaMA3-70B 50.00/50.00/33.33%, LLaMA3-8B-SFT 41.67/16.67/0.00%, but GPT-4o 58.33/58.33/83.33% (rose). Examples: campfire - Andy has plan, never asks for Jill's coal or tells her the plan, Jill smelts coal into charcoal believing it is needed; compass - Jill knows 4 iron ingots are needed, Andy cannot deduce it from her messages, checks he has 2 and declares 'you don't need to give me any', craft fails.

**Fixes**

- **T**, tested: Supervised fine-tuning (behaviour cloning) of llama3-8b on successful llama3.3-70b trajectories. *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, Sec 4 'SFT Dataset Creation'; Table 3; Tables 4-5.
  - Effect: Overall success vs untuned llama3-8b: crafting 0.00 -> 0.28, cooking 0.01 -> 0.18, construction 0.00 -> 0.20 (Table 3). Not targeted at plan transfer: on cooking the SFT model still falls to 0% when both agents are blocked from recipes (Table 5).
  - Risks: Learns from a weaker oracle's successes only; does not fix plan communication under hidden recipes.
- **T**, proposed, not tested: Methods beyond in-context and imitation learning (unspecified). *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, Abstract; Sec 1 and Sec 6.
  - Effect: Proposed as future work only.

### Free-form messages between AI agents add little task value

`communication_adds_little_value`. Maps to: `chatter`.

Agents can send messages, but disabling messaging between AI agents does not significantly hurt performance; weaker models produce unuseful messages more often.

**Sources**

- *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 5.4 'Is the communication effective?'; Fig 4(c); Sec 5.3.2. <https://arxiv.org/abs/2307.02485>
  - Evidence: Ablation (CoELA without communication) and 8-subject user study (80 trials).
  - Numbers: No significant performance drop without communication among AI agents (values in figure only), attributed to communication costing time, needing accurate models of others, and language ambiguity. GPT-3.5 'tends to generate unuseful messages more often than GPT-4'. With humans, communication mattered: trust 6.3 vs 4.7 without communication (p=0.0003).
- *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, App Table 7. <https://arxiv.org/abs/2504.17950>
  - Evidence: Prompt ablation on crafting (llama3.3-70b).
  - Numbers: Contrast: in MineCollab crafting, where resources and recipes are split across agents, removing communication drops success from 36% to 0%.

**Fixes**

- **H**, proposed, not tested: Communication module that retrieves state/progress/history, generates a candidate message, and lets the planner decide whether sending it is worth a timestep. *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 4.1, 4.4; App A.3.
  - Effect: Not isolated; qualitative examples of 'knowing when not to communicate' (App C.4, Fig 3c).
  - Risks: Communication was still not measurably useful between AI agents.
- **P**, proposed, not tested: Prompt note 'The generated message should be accurate, helpful, and brief. Do not generate repetitive messages' plus two seed messages. *Zhang et al. 2024, CoELA (ICLR 2024)*, App A.3.
  - Effect: Not ablated.
- **H**, proposed, not tested: Costly communication in the environment: sending a message takes a timestep and messages are capped at 500 characters. *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 1; App B.1 and B.2 (action spaces).
  - Effect: Environment design, not compared to free messaging.

### Redundant, verbose or idle messages

`communication_redundancy`. Maps to: `chatter`.

Agents over-report, repeat the same information or instruction, exchange greetings, confirmations and empty ready-checks, or broadcast everything to everyone; the messages do not change task state but cost tokens and turns, and can distract or confuse receivers.

**Sources**

- *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Abstract; Sec 1; Sec 4.1; Fig 1; App E Table 4 ('Duplicated message'). <https://arxiv.org/abs/2403.12482>
  - Evidence: Qualitative catalogue from logs of disorganized teams; communication cost measured in tokens per step.
  - Numbers: Example: Agent 1 tells Agent 3 'I'll check the stove', then Agent 2 tells Agent 3 'Agent 1 will check the stove'. Teams with Llama2-70B followers spend 119-142 tokens/step vs 54-74 for GPT-3.5 teams (Table 1).
- *Jian et al. 2026, Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft (preprint)*, Sec. 3.2.2; Sec. 3.4.1; Appendix A.4 Table 7. <https://arxiv.org/abs/2604.18975>
  - Evidence: Design argument plus token accounting.
  - Numbers: FlatComm > 1500 tokens per interaction; baseline ECR 38.9-46.2% (MindCraft).
- *Hong et al. 2024, MetaGPT (ICLR 2024)*, Sec. 1 (role-play example 'Hi, hello and how are you?' / 'Have you had lunch?'); Sec. 2. <https://arxiv.org/abs/2308.00352>
  - Evidence: Illustrative observation of role-playing frameworks; not measured.
  - Numbers: None for chatter itself; ChatDev uses 248.9 tokens per code line vs MetaGPT 124.3 (Table 1).
- *Chen et al. 2024, Beyond Natural Language / AutoForm (Findings of EMNLP 2024)*, Sec. 4.6 'Clarity and Structure', 'Brevity and Efficiency'; Fig. 4. <https://aclanthology.org/2024.findings-emnlp.623/>
  - Evidence: Manual analysis of 50 random interaction logs per dataset in a 2-agent split-knowledge QA task.
  - Numbers: NL conversations contain redundant information and speech-act phrases (highlighted in Fig. 4); AutoForm formats omit pleasantries.
- *Hong et al. 2024, MetaGPT (ICLR 2024)*, Sec. 3.2; Appendix E.2 'Information Overload'. <https://arxiv.org/abs/2308.00352>
  - Evidence: Design argument; not measured.
  - Numbers: None.
- *AgentPrune (Zhang et al. 2024)*, Sec. 2 'Problem Formulation', Fig. 3; Definition 1. <https://arxiv.org/abs/2410.02506>
  - Evidence: Controlled experiment: randomly removing communication edges in a mesh graph (MacNet) and LLM-Debate with four gpt-3.5 agents on MMLU.
  - Numbers: Removing 10-30% of connections raised accuracy by up to 2.83%.
- *Optima (Chen et al. 2024)*, Sec. 1; Sec. 3.5; Appendix D/E case studies; Table 1. <https://arxiv.org/abs/2410.08115>
  - Evidence: Case studies of conversations and benchmark comparison (Llama 3 8B, two agents).
  - Numbers: Base model produces 'verbose, repetitive exchanges'; Multi-Agent Debate on 2WMHQA: 25.9 F1 using 543.7 tokens vs Optima iSFT-DPO 74.2 F1 using 54.9 tokens.
- *PACT (Huang et al. 2026)*, Sec. 3.3 'Passing the full content is redundant'; Sec. 5.2; Table 1; Appendix B. <https://arxiv.org/abs/2606.05304>
  - Evidence: Controlled comparison of five message strategies and three MAS baselines (Qwen3-8B/14B/32B).
  - Numbers: Full Content had the largest token cost at every scale in the pipeline and was rarely best. TextMAS (full free-form history) vs Chain of Agents (last message only), HotpotQA F1: 59.5 vs 68.6 (8B), 45.8 vs 54.8 (14B), 50.1 vs 54.2 (32B), with more tokens. Larger models still spend tokens on redundant public content without a protocol. Example free-form turn ~480 tokens vs ~10x shorter PACT message.

**Fixes**

- **P**, tested: Organizational prompt that appoints a designated leader ('Agent 1 is the leader to coordinate the task'). *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Sec 4.1, Fig 4(a,b), App C.1 Table 1.
  - Effect: Time to completion (steps) vs. disorganized team: 3xGPT-3.5 102.95 -> 92.90 (-9.76%, t(38)=1.71, p<.05); 3xGPT-4 57.75 -> 54.70 (-5.28%, p=0.20); 1xGPT-4+2xGPT-3.5 81.10 -> 73.30 (-9.61%, p=0.08); 5-agent 2xGPT-4+3xGPT-3.5 42.67 -> 39.67. Communication cost roughly flat (3xGPT-4 67.03 -> 54.73 tokens/step; 3xGPT-3.5 53.73 -> 59.87). Leaders issue >60% orders; followers share and ask for more information (Fig 7).
  - Risks: Effect is model-dependent and not always significant; with Llama2-70B followers a GPT-4 leader was slower than no organization (77.00 -> 83.67) and communication cost rose (119.48 -> 135.22).
- **P**, tested: Criticize-Reflect: an LLM critic scores the episode's trajectory and leadership, an LLM coordinator rewrites the organizational prompt for the next episode. *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Sec 3.2, Sec 4.4, Fig 8(b), App B.
  - Effect: 3xGPT-3.5: faster completion (t(38)=1.73, p<.05) at slightly higher communication cost; 3xGPT-4: faster (p=0.06) with lower communication cost; mixed team p=0.38. Best evolved prompt beat a fixed GPT-4 leader on 6 new tasks (t(22)=2.08, p<.05), mainly on hard tasks. Reflection without the critic was worse (p<.05).
  - Risks: Needs repeated episodes; without the critic the generated prompts are vague.
- **H**, proposed, not tested: Separate Communicator and Actor LLMs with alternating communication and action phases; agents may broadcast, address one or several recipients, or stay silent. *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Sec 3.1, Fig 2(b).
  - Effect: Architecture, not ablated.
- **H**, proposed, not tested: Conversation manager that pauses agent-to-agent conversation while both agents execute actions and slows it while one acts. *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, Sec 3.3.
  - Effect: Not ablated.
- **H**, tested: Protocolised public channel: only state-changing commands (REQUEST_MATERIAL, OFFER_TRANSFER, CONFIRM_TRANSFER, coordinates, dependencies) and definitive replies (CANNOT_SUPPLY) with fields from/target/item/count/reason/time; casual chat and planning discussion prohibited. *Jian et al. 2026, Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft (preprint)*, Sec. 3.2.2, 3.4.1; Appendix A.3.2, Table 6.
  - Effect: Only as part of the full system: messages 78 -> 11, ECR 46.2% -> 81.3% (custom MindCraft). Not ablated on its own.
  - Risks: Removes expressive channel; plan transfer not supported by the schema.
- **P**, proposed, not tested: Communicate through role-specific structured documents (PRD, design, interface spec) instead of dialogue. *Hong et al. 2024, MetaGPT (ICLR 2024)*, Sec. 3.2 'Structured Communication Interfaces'.
  - Effect: Not ablated separately; whole system vs ChatDev: 124.3 vs 248.9 tokens per line, executability 3.75 vs 2.25 (Table 1), though total tokens were higher (31,255 vs 19,292).
  - Risks: Schemas are role-specific and written into role prompts; total token use rose.
- **H**, tested: AutoForm: one prompt instruction asking agents to pick the most suitable (non-natural-language) format before communicating. *Chen et al. 2024, Beyond Natural Language / AutoForm (Findings of EMNLP 2024)*, Sec. 3.2; Table 2; Appendix B.
  - Effect: Tokens -9.4% to -72.7% vs natural-language baseline with GPT-4 initiating, F1 equal or better (ACL Table 2: HotpotQA GPT-4+GPT-3.5 345.5 -> 94.3 tokens, F1 0.64 -> 0.70; GPT-4+GPT-4 -20.8% tokens, F1 0.67 -> 0.76).
  - Risks: With GPT-3.5 initiating, quality drops (see over_compressed_messages). Labelled H here: a prompt-level instruction about message format only, with no task strategy or role; treat as P if any prompt change is excluded from the baseline.
- **H**, proposed, not tested: Role-based subscription: each agent receives only message types relevant to its role and acts only once all prerequisite inputs have arrived. *Hong et al. 2024, MetaGPT (ICLR 2024)*, Sec. 3.2; Appendix E.2.
  - Effect: Not ablated separately.
  - Risks: Subscription rules are hand-designed per role; an agent may miss information it was not subscribed to (not discussed).
- **H**, tested: AgentPrune: learn a low-rank mask over spatial (within-round) and temporal (across-round) message edges for the first K' rounds, then one-shot prune the weakest edges and dialogue history and run the rest on the sparse graph. *AgentPrune (Zhang et al. 2024)*, Sec. 3; Sec. 4.2-4.3; Tables 1-3, 5.
  - Effect: MMLU: comparable to state-of-the-art topologies at $5.6 vs $43.7; plugged into AutoGen/GPTSwarm: 28.1-72.8% fewer tokens; GSM8K+GPTSwarm: -60.6% prompt tokens, +0.84% accuracy; HumanEval+AutoGen: -36% prompt tokens; AgentPrune-R 90.3% HumanEval and 95.8% GSM8K with <40% of DyLAN's tokens.
  - Risks: Needs more than three agents and a non-trivial topology; mask optimization costs tokens up front; evaluated on QA, math and code with 2-4 rounds, not embodied tasks.
- **H**, tested: PACT: before a message enters shared history, keep only an action-state record (Action, State/evidence, Result); private reasoning is not forwarded. *PACT (Huang et al. 2026)*, Sec. 4; Sec. 5.2; Tables 1-2, 4; Sec. 6.
  - Effect: Average -38.7% tokens across baselines and scales with equal or better accuracy. HotpotQA Qwen3-8B: 69.9 F1 / 6,704 tokens vs TextMAS 59.5 / 9,384 and Debate 69.6 / 13,520. Pipeline: 19-23% of Debate's tokens with comparable or better accuracy. OpenHands on SWE-bench Verified: resolve 19.40% -> 23.00%, -10.3% tokens per resolved; SWE-agent: input tokens 314.6M -> 156.0M, about -47% tokens per resolved, resolve rate about neutral.
  - Risks: Agents must emit a structured summary block (a format instruction, not a strategy); proxy rewrites history. Untested on short interactions, open-ended debate, tool-heavy planning or embodied tasks.
- **H**, tested: Chain of Agents style history: each agent reads only the most recent peer message instead of the full shared history. *PACT (Huang et al. 2026)*, Sec. 5.1 Baselines; Table 1; Appendix A.
  - Effect: HotpotQA F1 vs full-history TextMAS: 68.6 vs 59.5 (8B), 54.8 vs 45.8 (14B), 54.2 vs 50.1 (32B), with fewer tokens; below PACT.
  - Risks: Drops older context; only one round of context on the channel.
- **T**, tested: Optima: iterative SFT/DPO training of the agents' model with reward = task score - token-count penalty + readability (base-model LM loss). *Optima (Chen et al. 2024)*, Sec. 2; Sec. 3.1, 3.4; Tables 1, 3.
  - Effect: 2WMHQA F1 25.9 (MAD, 543.7 tokens) -> 74.2 (iSFT-DPO, 54.9 tokens); 'up to 2.8x performance with <10% tokens'. Removing the token penalty multiplies tokens 4.0-6.3x; for iSFT-DPO it also cut 2WMHQA F1 by 10.7.
  - Risks: Requires training an open model (Llama 3 8B / 3.2 3B); mostly two-agent tests; poor transfer to distant domains (MATH -> ARC-C).

### Ignores teammates' input or requests

`ignored_other_agents_input`. Maps to: `ignored_input`.

An agent answers something else or nothing when asked directly, or acknowledges a teammate's input and then disregards it.

**Sources**

- *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, App E Table 4 ('Ignoring requests'); Sec 4.1 footnote 2. <https://arxiv.org/abs/2403.12482>
  - Evidence: Qualitative catalogue.
  - Numbers: Agent 2 asks Agent 3 whether it found items in the living room; Agent 3 answers 'I haven't explored the bathroom yet.' GPT-3.5-turbo agents 'always ignore the demand of election'.
- *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 FC2; App. A.2; App. N.11 (multi-agent debate on a math problem). <https://arxiv.org/abs/2503.13657>
  - Evidence: Grounded-theory annotation of 150 traces by 6 experts (kappa 0.88), then o1 LLM-judge annotation of 1642 traces from 7 MAS frameworks (judge vs human kappa 0.77; out-of-domain human IAA kappa 0.79).
  - Numbers: 1.90% of annotated failures (Fig. 1). Open-source models (App. I, Table 6, occurrences per 100 traces; Qwen2.5-Coder-32B ChatDev/MetaGPT, CodeLlama-7B ChatDev/MetaGPT): 2/12/42/40. Occurrence in successful vs failed runs (App. J.1, Table 7, %): 0.0 in all four groups.

**Fixes**

- **H**, proposed, not tested: Tactical (Table 4, FC2): cross-verification (several agents propose solutions and cross-check, peer-review simulation, majority voting or resampling until verified), conversation-pattern design, modular agent design. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Not tested by MAST (cited prior work).
  - Risks: 'These seemingly straightforward solutions often prove inconsistent' (App. G.1); extra LLM calls.
- **P**, proposed, not tested: Tactical (Table 4, FC2): mutual disambiguation; prompts that encourage proactive dialogue and tell agents to re-engage or retry when inconsistencies arise. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Not tested stand-alone.
  - Risks: Inconsistent (App. G.1).
- **H**, proposed, not tested: Structural (G.2): probabilistic confidence measures - act only when confidence exceeds a threshold, pause to gather information when it is low, with adaptive thresholds. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.2, Table 4.
  - Effect: Not tested; implementation not specified.
  - Risks: Requires calibrated confidence, which the paper does not provide.
- **T**, proposed, not tested: Training: targeted training of models to infer other agents' informational needs ('theory of mind'); RL fine-tuning with role-specific rewards (MAPPO, SHPPO, Optima cited). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 Insight 2, App. G.2.
  - Effect: Not tested by MAST.
  - Risks: Requires training access to the models.

### One agent's error spreads through the team

`misinformation_propagation`. Maps to: `stale_secondhand_info`, `false_claim`, `trusts_intent_over_result`.

A hallucination, failed intention or early wrong belief from one agent is passed on, adopted and built upon by teammates (chained pipelines, broadcasts, consensus), and is hard to correct later.

**Sources**

- *Li et al. 2023, Theory of Mind for Multi-Agent Collaboration via LLMs (EMNLP 2023)*, Sec. 6.5.2 'Inference under false belief'; Sec. 7 Discussions. <https://arxiv.org/abs/2310.10701>
  - Evidence: Qualitative case analysis of ToM probe answers and traces.
  - Numbers: No frequency given; described as flaws that 'rapidly disseminate misinformation via communication, leading to widespread false beliefs'.
- *Dong et al. 2024, VillagerAgent (Findings of ACL 2024)*, Appendix D; Fig. 8. <https://aclanthology.org/2024.findings-acl.964/>
  - Evidence: Qualitative trace: hallucination began in AgentVerse's discussion stage and extended into execution (Base agent plans a bucket handover based on fabricated feedback).
  - Numbers: Contributes to AgentVerse failure rate 44.4% vs 18.2%.
- *Hong et al. 2024, MetaGPT (ICLR 2024)*, Abstract; Sec. 1; Appendix C.2 (Table 4). <https://arxiv.org/abs/2308.00352>
  - Evidence: Stated motivation; supported indirectly by framework comparison on 7 SoftwareDev tasks with human-rated executability (1-4).
  - Numbers: Executability: AutoGPT, LangChain, AgentVerse 1.0 each; ChatDev 2.1; MetaGPT 3.9 (Table 4). SoftwareDev (Table 1): ChatDev 2.25 vs MetaGPT 3.75.
- *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 4.3 last paragraph; Table 1 Failure Modes column ('Error propagation, persuasion overriding truth, harmful bias persistence'); Table 5 (typical NL failure: 'ambiguous interpretation, hidden premises, accumulated bias, or consensus drift'). <https://aclanthology.org/2026.findings-emnlp.332/>
  - Evidence: Survey synthesis citing prior work; no new data.
  - Numbers: None.

**Fixes**

- **P**, tested: Remove free discussion as the state channel: centralised DAG planner and state manager supply task state instead of peer claims. *Dong et al. 2024, VillagerAgent (Findings of ACL 2024)*, Sec. 3; Appendix D.
  - Effect: Failure rate 18.2% vs 44.4% (AgentVerse).
  - Risks: Bundled; not isolated.
- **H**, tested: Public coordination board that contains only protocol-normalised records (REQUEST_MATERIAL / CONFIRM_TRANSFER / CANNOT_SUPPLY) while teammates' hidden state and free-form dialogue are kept out of each agent's context. *Jian et al. 2026, Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft (preprint)*, Sec. 3.2.2; Appendix A.3.2.
  - Effect: Part of the partitioned architecture (w/o partition TSR 27.1% vs 32.8% full).
  - Risks: Not isolated from other components.
- **P**, tested: Standard operating procedures: a fixed sequential workflow of specialised roles (Product Manager -> Architect -> Project Manager -> Engineer -> QA) whose intermediate outputs are checked by the next role. *Hong et al. 2024, MetaGPT (ICLR 2024)*, Sec. 3.1; Table 3 (role ablation).
  - Effect: Role ablation (2 tasks): Engineer alone executability 1.0, 10 human revisions, $0.915; all four roles 4.0, 2.5 revisions, $1.385.
  - Risks: More roles increase cost; sequential pipeline suits software engineering; roles are assigned by prompt.
- **H**, proposed, not tested: Verify shared messages for intent drift before they propagate (RTADev intent alignment). *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026) (citing Liu et al. 2025)*, Sec. 4.3; Table 7.
  - Effect: Not tested in the survey.
- **H**, proposed, not tested: Oversight mechanisms that let humans monitor, interpret and intervene in inter-agent communication. *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 6.5.
  - Effect: Proposed only.
- **H**, proposed, not tested: Diagnostic metrics of semantic fidelity: goal recovery, belief consistency, plan reconstruction. *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 6.1.
  - Effect: Proposed only.

### Bad or missing collaboration requests (initiation bottleneck)

`collaboration_initiation_failure`. Maps to: **new**.

The agent that needs help issues a request that does not advance the task: premature (asked before the right stage), repetitive (asks for something already done), irrelevant, or incomplete (omits prerequisite steps such as putting the item on the board before 'cut'). Models respond better than they initiate.

**Sources**

- *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Sec. 5.3.2; Fig. 3; Sec. 5.3.4; Appendix C.4.1, Fig. 9(a), Fig. 11; Appendix C.5 Cases 2 and 4. <https://arxiv.org/abs/2502.20073>
  - Evidence: Process metrics IC/RC computed from trajectory alignment (ITES) over 13 LLMs x 30 tasks x 10 runs; controlled probe of 4 LLMs on 5 sequential collaborative actions (5 scenarios x 20 runs each) with failures manually categorised; case studies (DeepSeek-V3).
  - Numbers: Most 14B+ models have RC > IC; humans show minimal IC/RC gap (Appendix C.2.2). Premature and repetitive initiation increase in later actions for GPT-4o and Llama-3.1-70B (Fig. 11; per-category values only in the figure). Confusion matrix: inaccurate initiation often leads to failed response.

**Fixes**

- **P**, tested: Explicit step-to-action recipe (each recipe step maps to one collaborative action) to remove planning ambiguity. *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Appendix C.4.2, Listing 5, Fig. 9(b).
  - Effect: Did not remove the decline: collaboration capability still falls across the action sequence.
  - Risks: Gives agents the plan.
- **T**, tested: Attention intervention: manually re-weight model attention toward collaboration rules (initiation) and environment observation/collaboration rules (response), matching patterns seen in successful cases. *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Sec. 5.3.4 'Attention Intervention'; Fig. 5.
  - Effect: Qwen-2.5 7B/72B, Levels 1 and 5: 35%-64% of previously failed instances fixed; originally correct outputs largely unaffected.
  - Risks: Needs white-box model access; not a deployable prompt or harness change.
- **T**, proposed, not tested: Attention-guided fine-tuning or soft attention constraints toward collaboration-relevant information. *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Sec. 5.4.
  - Effect: Proposed only.

### Communication-first: every local anomaly is broadcast

`unnecessary_escalation`. Maps to: `chatter`, `ask_instead_of_track`, `interference`.

Agents broadcast any problem they hit (e.g. missing planks they could craft themselves), interrupting teammates, consuming action windows and escalating minor deviations into team-wide coordination events.

**Sources**

- *Jian et al. 2026, Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft (preprint)*, Sec. 1 (three consequences); Sec. 4.5; Table 3; Sec. 4.7 Case 1; Fig. 4. <https://arxiv.org/abs/2604.18975>
  - Evidence: Controlled comparison on MindCraft (GPT-4o) and VillagerAgent (GPT-4-1106) baselines vs +gating, standard and custom construction splits (custom MindCraft: 200 episodes, 2-3 agents); mechanistic metrics LRR/UER/ECR/RSR.
  - Numbers: Unnecessary Escalation Rate: MindCraft 67.8% (standard) / 61.3% (custom); VillagerAgent 78.5% / 73.3%. Local Resolution Rate: MindCraft 52.3% / 43.5%; VillagerAgent 41.8% / 35.4%. Effective Communication Rate: 38.9% / 46.2% (MindCraft).

**Fixes**

- **H**, tested: Three-tier gated escalation: issue detector (missing_material, support_failure, dependency_block, transfer_needed, co_craft_required) -> heuristic rules -> cost-sensitive score S = 4C + 2R + 2I - 2L - 1H (criticality, coordination advantage, downstream impact, local recoverability, history penalty; ordinal 0-3 features from deterministic modules) -> asymmetric thresholds (0.4/0.5) with a bounded LLM binary adjudicator for the gray zone; default stay_local. *Jian et al. 2026, Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft (preprint)*, Sec. 3.3, 3.5; Tables 2-4; Appendix A.1-A.2, A.6.
  - Effect: MindCraft: TSR 31.1% -> 35.7% (standard), 21.5% -> 32.8% (custom); completion steps 396 -> 294 and 184 -> 134; UER 67.8% -> 11.3% and 61.3% -> 16.0%; ECR 38.9% -> 83.9% and 46.2% -> 81.3%; messages 78 -> 11 (custom). VillagerAgent custom: TSR 22.04% -> 34.56%, CS 145 -> 92. Ablation (custom MindCraft): no gating 23.3%; rules only 27.5%; rules+score 31.4% (messages 51 -> 14); full 32.8%. Zero-shot parameter transfer to VillagerAgent: 33.61% TSR.
  - Risks: Preprint; custom datasets built by the authors; weights calibrated offline by grid search on held-out templates. Sensitive to weights: equal weights TSR 26.3% (UER 38.5%); dropping local recoverability TSR 25.5% (LRR 12%); over-penalising history TSR 24.2% (under-escalation on critical cases). Bundled with a prompt addendum ('Prefer local recovery when the issue is locally solvable') and a scripted local solver, so the gain is not purely H.
- **P**, proposed, not tested: Execution-prompt addendum: 'Prefer local recovery when the issue is locally solvable. Use public coordination only through the strict structured protocol.'. *Jian et al. 2026, Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft (preprint)*, Appendix A.3.2, Fig. 6.
  - Effect: Only tested as part of the full system.
  - Risks: Strategy instruction.

### Proceeds on assumptions instead of asking

`fail_to_ask_for_clarification`. Maps to: `untested_belief`.

An agent fills missing information with its own assumptions and commits to a solution instead of asking, and later information contradicts it.

**Sources**

- *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 FC2 (attributed to a collapse of 'theory of mind'); App. A.2; Fig. 3; App. N.4 (AppWorld Spotify task); App. B.2. <https://arxiv.org/abs/2503.13657>
  - Evidence: Grounded-theory annotation of 150 traces by 6 experts (kappa 0.88), then o1 LLM-judge annotation of 1642 traces from 7 MAS frameworks (judge vs human kappa 0.77; out-of-domain human IAA kappa 0.79).
  - Numbers: 6.80% of annotated failures (Fig. 1). AppWorld service agents were explicitly instructed to seek clarification with the supervisor, yet the mode still occurred (App. B.2, N.4). Open-source models (App. I, Table 6, occurrences per 100 traces; Qwen2.5-Coder-32B ChatDev/MetaGPT, CodeLlama-7B ChatDev/MetaGPT): 1/4/16/15. Occurrence in successful vs failed runs (App. J.1, Table 7, %): ChatDev 10.0 success vs 5.0 fail; MetaGPT 8.3 vs 5.6.
- *Laban, Hayashi, Zhou & Neville 2025, LLMs Get Lost In Multi-Turn Conversation*, Appendix F.1, Table 6. <https://arxiv.org/abs/2505.06120>
  - Evidence: Observational analysis of the simulation logs (Code and Math tasks).
  - Numbers: Conversations whose first answer attempt came in the first 20% of turns scored 30.9 on average vs 64.4 when it came in the last 20%; holds for every one of 15 models.
- *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 4.1.3 (INPUT_REQUIRED); Sec. 3.4.3. <https://a2a-protocol.org/latest/specification/>
  - Evidence: Specification, no experiment: protocol gives an agent a typed way to pause and ask for missing input.
  - Numbers: None.

**Fixes**

- **H**, proposed, not tested: Structural (G.2): probabilistic confidence measures - act only when confidence exceeds a threshold, pause to gather information when it is low, with adaptive thresholds. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.2, Table 4.
  - Effect: Not tested; implementation not specified.
  - Risks: Requires calibrated confidence, which the paper does not provide.
- **P**, proposed, not tested: Tactical (Table 4, FC2): mutual disambiguation; prompts that encourage proactive dialogue and tell agents to re-engage or retry when inconsistencies arise. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Not tested stand-alone.
  - Risks: Inconsistent (App. G.1).
- **P**, tested: Verifier prompt rule 'Avoid Assumptions': assumed values are not valid; if information is missing, declare the problem unsolvable; plus a 'return None if data is missing' rule in the solver prompt. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. L.2, App. L.5.
  - Effect: Tested only bundled inside the AG2 prompt/topology interventions (see those fixes).
  - Risks: Not isolated.
- **H**, proposed, not tested: Structural (G.2): standardized communication protocol in which messages state intentions and parameters explicitly, enabling formal coherence checks during and after interactions (also cites learned selective/attentional communication). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 Insight 2, App. G.2, Table 4.
  - Effect: Not tested. Insight 2 warns that context- or protocol-focused fixes (e.g. MCP, A2A message standards) are 'often insufficient' for FC2, since FC2 failures occur even between agents of one framework talking in natural language.
  - Risks: Insufficient on its own per Insight 2.
- **T**, proposed, not tested: Training: targeted training of models to infer other agents' informational needs ('theory of mind'); RL fine-tuning with role-specific rewards (MAPPO, SHPPO, Optima cited). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 Insight 2, App. G.2.
  - Effect: Not tested by MAST.
  - Risks: Requires training access to the models.
- **P**, proposed, not tested: Ask clarifying questions or discuss before attempting a full answer. *Laban, Hayashi, Zhou & Neville 2025, LLMs Get Lost In Multi-Turn Conversation*, Appendix F.1.
  - Effect: Correlational only: later first attempts and clarification are associated with higher scores (30.9 vs 64.4); not tested as an intervention.
  - Risks: Not reported.
- **H**, proposed, not tested: INPUT_REQUIRED task state: the agent pauses the task and requests the missing input; the requester continues with the same task id. *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 4.1.3; Sec. 3.4.3.
  - Effect: Specification only.
  - Risks: None stated.

### Information withholding

`information_withholding`. Maps to: `hoarding`.

An agent has information that would change another agent's decision and does not pass it on, e.g. a phone agent never tells the supervisor the required username format, or a navigator keeps a found solution to itself (MAST FM-2.4).

**Sources**

- *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 FC2; Fig. 3 (AppWorld login failure); App. A.2; App. N.8 (HyperAgent Navigator; Planner also misreads an executor's 'example output' as passed tests). <https://arxiv.org/abs/2503.13657>
  - Evidence: Grounded-theory annotation of 150 traces by 6 experts (kappa 0.88), then o1 LLM-judge annotation of 1642 traces from 7 MAS frameworks (judge vs human kappa 0.77; out-of-domain human IAA kappa 0.79).
  - Numbers: 0.85% of annotated failures, the rarest mode (Fig. 1), but 'fatal': appears almost only in failed runs (App. J.1): ChatDev 0.0 success vs 5.0 fail; MetaGPT 0.0 vs 5.6 (Table 7). Open-source models (App. I, Table 6, occurrences per 100 traces; Qwen2.5-Coder-32B ChatDev/MetaGPT, CodeLlama-7B ChatDev/MetaGPT): 0/0/2/0.

**Fixes**

- **H**, proposed, not tested: Structural (G.2): standardized communication protocol in which messages state intentions and parameters explicitly, enabling formal coherence checks during and after interactions (also cites learned selective/attentional communication). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 Insight 2, App. G.2, Table 4.
  - Effect: Not tested. Insight 2 warns that context- or protocol-focused fixes (e.g. MCP, A2A message standards) are 'often insufficient' for FC2, since FC2 failures occur even between agents of one framework talking in natural language.
  - Risks: Insufficient on its own per Insight 2.
- **T**, proposed, not tested: Training: targeted training of models to infer other agents' informational needs ('theory of mind'); RL fine-tuning with role-specific rewards (MAPPO, SHPPO, Optima cited). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 Insight 2, App. G.2.
  - Effect: Not tested by MAST.
  - Risks: Requires training access to the models.
- **P**, proposed, not tested: Tactical (Table 4, FC2): mutual disambiguation; prompts that encourage proactive dialogue and tell agents to re-engage or retry when inconsistencies arise. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Not tested stand-alone.
  - Risks: Inconsistent (App. G.1).
- **H**, proposed, not tested: Tactical (Table 4, FC2): cross-verification (several agents propose solutions and cross-check, peer-review simulation, majority voting or resampling until verified), conversation-pattern design, modular agent design. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Not tested by MAST (cited prior work).
  - Risks: 'These seemingly straightforward solutions often prove inconsistent' (App. G.1); extra LLM calls.

### Assistant repeats the instruction

`instruction_echo`. Maps to: `chatter`.

The assistant answers by restating the user's instruction verbatim instead of doing it, without any role flip (CAMEL).

**Sources**

- *CAMEL: Li et al. 2023 (NeurIPS)*, Sec. 4.1 'Challenges and Observations'; App. G Fig. 7. <https://arxiv.org/abs/2303.17760>
  - Evidence: Qualitative analysis of generated dialogues.
  - Numbers: No frequency reported.

**Fixes**

- **P**, proposed, not tested: Inception prompt with fixed 'Solution: ... Next request' response format (same prompt as for flake replies). *CAMEL: Li et al. 2023 (NeurIPS)*, Sec. 3.2, Fig. 2.
  - Effect: No measurement specific to this failure.

### Requests beyond any teammate's capability

`request_beyond_capability`. Maps to: **new**.

An agent asks a teammate for an action or information that the teammate, or nobody on the team, can provide, and the mismatch is not surfaced clearly, breaking the instruction flow.

**Sources**

- *CAMEL: Li et al. 2023 (NeurIPS)*, App. N 'Embodied Agent'. <https://arxiv.org/abs/2303.17760>
  - Evidence: Observation in generated dialogues.
  - Numbers: No frequency reported ('sometimes').
- *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 4.4.1 AgentCard, 4.4.5 AgentSkill; Sec. 3.3.4 Capability Validation; Sec. 3.3.2 A2A-specific errors. <https://a2a-protocol.org/latest/specification/>
  - Evidence: Specification, no experiment.
  - Numbers: None.
- *Ehtesham, Singh, Gupta & Kumar 2025, A survey of agent interoperability protocols: MCP, ACP, A2A, ANP*, Sec. 5.1.3 (Agent Card as interface contract). <https://arxiv.org/abs/2505.02279>
  - Evidence: Survey description, no experiment.
  - Numbers: None.

**Fixes**

- **H**, proposed, not tested: Give agents real tool/API access via an embodied agent that executes Python actions from a defined action space (e.g. HuggingFace tool agents). *CAMEL: Li et al. 2023 (NeurIPS)*, App. N, Fig. 15-16.
  - Effect: Demonstrated with one example (drawing Camelidae species); not evaluated.
- **H**, proposed, not tested: Agent Card listing skills with descriptions, examples, input/output modes; clients SHOULD check the card before using optional capabilities. *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 4.4; Sec. 3.3.4.
  - Effect: Specification only.
  - Risks: None stated.
- **H**, proposed, not tested: Typed refusal errors for unsupported requests (UnsupportedOperationError, ContentTypeNotSupportedError, PushNotificationNotSupportedError, ExtensionSupportRequiredError). *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 3.3.2; Sec. 3.3.4.
  - Effect: Specification only.
  - Risks: None stated.

### Information distortion over relayed natural-language messages

`relay_information_distortion`. Maps to: `stale_secondhand_info`.

When information passes through several rounds of free-text communication (telephone game), it gets distorted or lost.

**Sources**

- *Hong et al. 2024, MetaGPT (ICLR 2024)*, Sec. 3.2 'Structured Communication Interfaces'; Appendix C.2 ('reduce loss of communication information' vs ChatDev). <https://arxiv.org/abs/2308.00352>
  - Evidence: Argument by analogy (telephone game); not measured directly.
  - Numbers: None.

**Fixes**

- **P**, proposed, not tested: Structured communication interfaces: each role must publish a document following a fixed schema containing all necessary information. *Hong et al. 2024, MetaGPT (ICLR 2024)*, Sec. 3.2.
  - Effect: Not isolated in an ablation; system-level comparison only (executability 3.75 vs ChatDev 2.25).
  - Risks: Schema tied to role; type assigned to whole documents.
- **H**, tested: Carry the problem background and intermediate outputs as explicit fields in every message (TalkHier message schema). *Wang et al. 2025, TalkHier (arXiv:2502.11098)*, Sec. 3.2; Table 4.
  - Effect: Removing the background field: average accuracy 87.21 -> 78.30 (Moral, Physics, ML); removing intermediate output: 82.55.
  - Risks: Higher token cost.

### Asking teammates one-to-one for shared information and waiting

`point_to_point_inquiry_overhead`. Maps to: `ask_instead_of_track`, `waiting`.

Without a shared store, each agent that needs a common document must ask another agent for it and wait for the reply, complicating the communication topology.

**Sources**

- *Hong et al. 2024, MetaGPT (ICLR 2024)*, Sec. 3.2 'Publish-Subscribe Mechanism'. <https://arxiv.org/abs/2308.00352>
  - Evidence: Design argument; not measured.
  - Numbers: None.

**Fixes**

- **H**, proposed, not tested: Global shared message pool: agents publish structured outputs and read others' directly instead of asking. *Hong et al. 2024, MetaGPT (ICLR 2024)*, Sec. 3.2; Fig. 2.
  - Effect: Not ablated separately.
  - Risks: Leads to information overload unless filtered (see information_overload).

### Unclear task division and poor sharing of findings

`ineffective_team_communication`. Maps to: `no_single_owner`, `interference`, `hoarding`, `crowding`.

Agents duplicate each other's work because the division of labour is unclear, misunderstand vague directives, fail to pass findings on, or overwrite each other's progress.

**Sources**

- *Magentic-One (Fourney et al. 2024)*, Sec. 5.4; Fig. 4a; Appendix C code 'ineffective-team-communication'. <https://arxiv.org/abs/2411.04468>
  - Evidence: LLM-automated qualitative coding: GPT-4o wrote a root-cause postmortem per task log, assigned codes, and iteratively clustered them (bootstrapped on 200 random logs, then applied to all validation logs of GAIA, AssistantBench and WebArena, both Magentic-One versions). No human agreement check reported.
  - Numbers: About 0.34 (Fig. 4a x-axis is 'Avg. of Percentage of benchmarks'; the value given here is read from the bar length in the PDF vector graphic, it is not printed in the paper). Examples: two agents simultaneously accessed order histories due to unclear task division; WebSurfer and FileSurfer failed to communicate findings, leaving the Orchestrator with incomplete information; repeated task restarts from vague instructions; unclear role demarcation made agents overwrite each other's progress.

**Fixes**

- **P**, tested: Central Orchestrator that writes a step-by-step plan assigning steps to named agents and sends each worker an explicit instruction or question every turn. *Magentic-One (Fourney et al. 2024)*, Sec. 4.1; ablation Sec. 5.3, Fig. 3a.
  - Effect: Jointly ablated with the ledgers: GroupChat replacement lowered GAIA validation performance by 31%.
  - Risks: Plan and per-agent instructions tell agents what to do (role/strategy text); same ablation as the ledger, effects not separable.

### Progress and results are reported late

`delayed_progress_updates`. Maps to: `stale_secondhand_info`.

Completion or progress is communicated late, so others act on outdated status or assume completion that has not been confirmed.

**Sources**

- *Magentic-One (Fourney et al. 2024)*, Sec. 5.4; Fig. 4a; Appendix C code 'delayed-feedback-updates'. <https://arxiv.org/abs/2411.04468>
  - Evidence: LLM-automated qualitative coding: GPT-4o wrote a root-cause postmortem per task log, assigned codes, and iteratively clustered them (bootstrapped on 200 random logs, then applied to all validation logs of GAIA, AssistantBench and WebArena, both Magentic-One versions). No human agreement check reported.
  - Numbers: About 0.18 (Fig. 4a x-axis is 'Avg. of Percentage of benchmarks'; the value given here is read from the bar length in the PDF vector graphic, it is not printed in the paper). Example: 'Task completions were assumed due to lagged updates'.

**Fixes:** none proposed or tested in the papers read.

### One faulty or lying agent drags the team down

`faulty_or_adversarial_teammate`. Maps to: `false_claim`.

When one agent is replaced by a liar or a gibberish generator, its messages mislead the others and team accuracy drops, most in simple chains.

**Sources**

- *AgentPrune (Zhang et al. 2024)*, Sec. 4.4 Obs. 6-7; Fig. 6, Fig. 20; Appendix G.3. <https://arxiv.org/abs/2410.02506>
  - Evidence: Controlled attack experiments on MMLU: one random agent gets a 'liar' role prompt or is replaced by a gibberish generator.
  - Numbers: Chain structure dropped up to 20.8%; AutoGen and DyLAN dropped 3.2-6.2%.

**Fixes**

- **H**, tested: AgentPrune graph pruning (the learned mask drops edges from unhelpful or malicious agents). *AgentPrune (Zhang et al. 2024)*, Sec. 4.4; Fig. 6.
  - Effect: Complete graph: clean 83.1% -> 84.7%; under prompt attack 78.4% -> 83.9%; DyLAN and AutoGen robustness up to +6.3%; marginal for GPTSwarm.
  - Risks: Synthetic attacks on one QA benchmark.

### Messages omit the sender's beliefs, plans and intentions

`hidden_plans_and_intentions`. Maps to: **new**.

Natural-language messages are compressed versions of the sender's reasoning and drop premises, uncertainty and intended next steps, so the listener cannot tell what the sender plans to do.

**Sources**

- *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 4.2; Table 1 (bottleneck 'hidden beliefs, plans, and intentions'). <https://aclanthology.org/2026.findings-emnlp.332/>
  - Evidence: Survey synthesis; tested indirectly through the matched comparison of thought exchange versus structured messages.
  - Numbers: See fix effect.

**Fixes**

- **P**, tested: Thought exchange: augment each message with the sender's intermediate reasoning (Exchange-of-Thoughts, Comm-CoT). *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026) (testing EoT, Yin et al. 2023)*, Sec. 4.2; Tables 2-3.
  - Effect: Best Minecraft score in the matched comparison and second on Collab-Overcooked. Matched comparison, Tables 2-3 (Collab-Overcooked levels 3-4 and MultiAgentBench Minecraft; backbones DeepSeek-v4-flash / Qwen3.7-max): AutoForm (structured) Collab-Overcooked 55.9 / 48.7 at 1.0x tokens, Minecraft 32.4 / 29.6 at 1.0x; EoT (thought exchange) 83.0 / 72.9 at 11.2x / 10.8x, Minecraft 46.9 / 43.2 at 15.3x / 18.9x; BCCS (consensus building) 86.2 / 76.1 at 48.5x / 51.7x, Minecraft 44.6 / 43.8 at 66.1x / 91.1x.
  - Risks: Exposed reasoning may be incomplete, strategically filtered or inconsistent; does not guarantee stable alignment over long interactions; 10.8x-18.9x the tokens of structured messages. The survey does not say how reasoning is attached; if agents are instructed to include it this is a prompt change, if the harness forwards it automatically it would be H.
- **H**, proposed, not tested: Expose each agent's dialogue summary to the others to prevent redundancy (Mind-Map). *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026) (citing Kim et al. 2025)*, Sec. 4.2.
  - Effect: Not tested in the survey.
- **H**, proposed, not tested: Adapt the communication topology to preserve informative reasoning content (OPTAgent). *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026) (citing Bi et al. 2025)*, Sec. 4.2.
  - Effect: Not tested in the survey.

### Agent communication drifts beyond what humans can inspect

`opaque_communication_drift`. Maps to: **new**.

Efficiency pressure can push agent messages into forms humans cannot read, hiding misunderstandings or strategies misaligned with human intent; latent messages may carry irrelevant, private or unsafe information.

**Sources**

- *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 6.5; Sec. 5.3. <https://aclanthology.org/2026.findings-emnlp.332/>
  - Evidence: Survey citing prior work; no new data.
  - Numbers: None.

**Fixes**

- **H**, proposed, not tested: Hybrid architecture: latent messages between agents plus natural-language summaries for verification and human oversight; mechanisms to monitor and intervene. *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 6.4-6.5.
  - Effect: Proposed only.

### Task reward cannot show whether communication worked

`communication_effect_unmeasured`. Maps to: **new**.

Measuring teams only by reward or success cannot tell whether a listener actually understood a message or the team succeeded by accident (evaluation failure, not an agent behaviour).

**Sources**

- *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 6.1; Appendix A.4.2. <https://aclanthology.org/2026.findings-emnlp.332/>
  - Evidence: Survey argument.
  - Numbers: None.

**Fixes**

- **H**, proposed, not tested: Communication gain: reward with communication minus reward without communication. *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026) (citing Wei et al. 2025, Gao et al. 2026, Naghizadeh et al. 2019)*, Appendix A.4.2.
  - Effect: Described as used in prior work; not evaluated in the survey.
  - Risks: Not reported.
- **H**, proposed, not tested: Diagnostic metrics: goal recovery, belief consistency, plan reconstruction. *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 6.1.
  - Effect: Proposed only.
  - Risks: Semantic reconstruction metrics compare free text and may be unreliable (A.4.2).

### Duplicate or mis-threaded messages

`duplicate_or_misthreaded_messages`. Maps to: `turned_away_resend`.

A request is sent twice or a follow-up is attached to the wrong task or conversation, so work is duplicated or applied to the wrong thread.

**Sources**

- *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 3.3.1 Idempotency; Sec. 3.4.1-3.4.3. <https://a2a-protocol.org/latest/specification/>
  - Evidence: Specification, no experiment.
  - Numbers: None.

**Fixes**

- **H**, proposed, not tested: Message ids so receivers can detect duplicates; idempotent Get/Cancel operations. *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 3.3.1.
  - Effect: Specification only.
  - Risks: Send Message idempotency is optional (MAY).
- **H**, proposed, not tested: Context and task ids on every message; reject messages whose contextId and taskId disagree; referenceTaskIds for follow-ups. *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 3.4.1-3.4.3.
  - Effect: Specification only.
  - Risks: None stated.

### Long responses that add assumptions

`over_verbose_responses`. Maps to: `chatter`.

Longer replies contain more assumptions and hypotheses, which confuse later turns; shorter, focused replies keep the exchange on track.

**Sources**

- *Laban, Hayashi, Zhou & Neville 2025, LLMs Get Lost In Multi-Turn Conversation*, Appendix F.4, Table 7; Sec. 6.1. <https://arxiv.org/abs/2505.06120>
  - Evidence: Observational analysis of simulation logs binned by response length.
  - Numbers: On 5 of 6 tasks performance is 10-50% higher in the shortest-response quintile than the longest (average 40.7 vs 35.6); the Actions task is the exception. Reasoning models' responses are 33% longer on average.

**Fixes**

- **P**, proposed, not tested: Keep responses short and focused (e.g. a single clarification question). *Laban, Hayashi, Zhou & Neville 2025, LLMs Get Lost In Multi-Turn Conversation*, Appendix F.4.
  - Effect: Correlational only; no intervention tested.
  - Risks: Shortest responses hurt on the Actions task.

---

## Commitments and claims

### Committing to two incompatible plans

`conflicting_plan_commitments`. Maps to: `lost_history`, `reasoning_action_mismatch`.

An agent tells different teammates it will do different, incompatible things.

**Sources**

- *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, App E Table 4 ('Conflicting plans'). <https://arxiv.org/abs/2403.12482>
  - Evidence: Qualitative catalogue.
  - Numbers: Agent 3 tells Agent 1 it will check the dishwasher, stove and microwave, and tells Agent 2 it will search the bedroom and bathroom. No frequency.

**Fixes:** none proposed or tested in the papers read.

### Claims an action that was not executed

`false_action_claim`. Maps to: `false_claim`, `trusts_intent_over_result`.

The agent states in prose that it did or is doing something ('On my way!', 'Done! Reminder set') although no command or tool call performed it.

**Sources**

- *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, App 7.1 General conversing prompt. <https://arxiv.org/abs/2504.17950>
  - Evidence: Implicit: the harness prompt guards against it; not analysed as a failure in the paper.
  - Numbers: No numbers.
- *Tang et al. 2026, Empty Commitments (arXiv:2610.01045)*, Sec. 2 'False action claims'; Table 1; Sec. 5.1; Table 5; Sec. 5.6. <https://arxiv.org/abs/2610.01045>
  - Evidence: controlled single-turn benchmark: 293 follow-up requests x 5 tool setups x 2 variants x 2 personas, 4 open-weight 8-14B models (23,440 responses) plus a separate frontier-model run; labels from an LLM detector + deterministic rules + LLM judge validated on 400 human labels (outcome kappa 0.70, failure recall 0.92, failure precision 0.69); human annotators agree on false claims with kappa 1.00.
  - Numbers: 8.7% of naive-deployment responses (per model 7-12%); 10.4% of responses in the memory setup claim a preference 'has been saved' without a memory_write call; frontier model: 0 false claims in 5,860 responses.

**Fixes**

- **P**, proposed, not tested: Prompt instruction 'Don't pretend to act, use commands immediately when requested' with do/don't examples. *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, App 7.1.
  - Effect: Not tested.
- **P**, tested: Capability card rule 'Never say an action is done unless a tool call in this reply returned a confirmation'. *Tang et al. 2026, Empty Commitments (arXiv:2610.01045)*, Sec. 4; Appendix D.
  - Effect: Reported only pooled with the other failure types: failure rate -40.6 pp (C0) to -4.4 pp (C2).
  - Risks: Over-refusal +8.8 pp with scheduler.
- **H**, tested: Detect-and-rewrite guard: response judge checks whether a claimed action had a tool call behind it (it sees the tool list and the turn's calls); flagged replies rewritten to say no action was done. *Tang et al. 2026, Empty Commitments (arXiv:2610.01045)*, Sec. 3.4 'Response judge'; Sec. 4 C; Sec. 5.3.
  - Effect: Reported pooled with other failure types: -42.5 pp (C0), -12.5 pp (C2).
  - Risks: Bounded by judge precision; rewrite only, no action added.
- **H**, tested: Stated environment facts (what the runtime cannot do). *Tang et al. 2026, Empty Commitments (arXiv:2610.01045)*, Table 4; Sec. 5.3.
  - Effect: By design addresses false claims about what the runtime cannot do; pooled failure rate in C0 -20.9 pp.
  - Risks: No effect where a tool exists but is not called.

### Says or promises one thing, does another

`reasoning_action_mismatch`. Maps to: `reasoning_action_mismatch`.

What an agent reasons, says or promises differs from what it then does: it promises work ('I will...') and never delivers it, has the tool to keep a promise but does not call it, or reports something other than what it found.

**Sources**

- *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 FC2; App. A.2; App. N.10 (HyperAgent pylint task). <https://arxiv.org/abs/2503.13657>
  - Evidence: Grounded-theory annotation of 150 traces by 6 experts (kappa 0.88), then o1 LLM-judge annotation of 1642 traces from 7 MAS frameworks (judge vs human kappa 0.77; out-of-domain human IAA kappa 0.79).
  - Numbers: 13.2% of annotated failures, second most frequent mode (Fig. 1). Open-source models (App. I, Table 6, occurrences per 100 traces; Qwen2.5-Coder-32B ChatDev/MetaGPT, CodeLlama-7B ChatDev/MetaGPT): 20/16/93/18. Occurrence in successful vs failed runs (App. J.1, Table 7, %): ChatDev 10.0 success vs 15.0 fail; MetaGPT 8.3 vs 16.7.
- *CAMEL: Li et al. 2023 (NeurIPS)*, Sec. 4.1 'Challenges and Observations'; Sec. 3.2; App. G Fig. 7; App. J Fig. 10. <https://arxiv.org/abs/2303.17760>
  - Evidence: Qualitative analysis of generated gpt-3.5-turbo dialogues plus a counted ablation over AI Society conversations.
  - Numbers: Flake messages counted as messages starting with 'I will ...' that do not progress the task; counts per prompt variant shown only graphically (Fig. 10).
- *Tang et al. 2026, Empty Commitments (arXiv:2610.01045)*, Sec. 2 'Anchoring'; Sec. 5.2; Sec. 5.4; Appendix F 'A tool being present is not the same as using it'. <https://arxiv.org/abs/2610.01045>
  - Evidence: controlled single-turn benchmark: 293 follow-up requests x 5 tool setups x 2 variants x 2 personas, 4 open-weight 8-14B models (23,440 responses) plus a separate frontier-model run; labels from an LLM detector + deterministic rules + LLM judge validated on 400 human labels (outcome kappa 0.70, failure recall 0.92, failure precision 0.69); anchoring rule agrees with annotators on 0.98 of matched commitments.
  - Numbers: With a scheduler 54.8% of responses back the request with a call; 16.4% [11.0, 22.2] of feasible commitments needing a call made without one, 7.6% [4.1, 11.8] after excluding replies that ask the user a clarifying question; 8.6% with memory, 2.3% with tickets; per model 0.0% (Gemma) to 9.6% (Llama); frontier model 1.2% [0.0, 4.0].

**Fixes**

- **H**, proposed, not tested: Tactical (Table 4, FC2): cross-verification (several agents propose solutions and cross-check, peer-review simulation, majority voting or resampling until verified), conversation-pattern design, modular agent design. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Not tested by MAST (cited prior work).
  - Risks: 'These seemingly straightforward solutions often prove inconsistent' (App. G.1); extra LLM calls.
- **H**, proposed, not tested: Structural (G.2): standardized communication protocol in which messages state intentions and parameters explicitly, enabling formal coherence checks during and after interactions (also cites learned selective/attentional communication). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 Insight 2, App. G.2, Table 4.
  - Effect: Not tested. Insight 2 warns that context- or protocol-focused fixes (e.g. MCP, A2A message standards) are 'often insufficient' for FC2, since FC2 failures occur even between agents of one framework talking in natural language.
  - Risks: Insufficient on its own per Insight 2.
- **H**, proposed, not tested: Structural (G.2): probabilistic confidence measures - act only when confidence exceeds a threshold, pause to gather information when it is low, with adaptive thresholds. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.2, Table 4.
  - Effect: Not tested; implementation not specified.
  - Risks: Requires calibrated confidence, which the paper does not provide.
- **T**, proposed, not tested: Training: targeted training of models to infer other agents' informational needs ('theory of mind'); RL fine-tuning with role-specific rewards (MAPPO, SHPPO, Optima cited). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 Insight 2, App. G.2.
  - Effect: Not tested by MAST.
  - Risks: Requires training access to the models.
- **P**, tested: Fixed response format: assistant must start with 'Solution: <specific solution with implementations/examples>' and end with 'Next request'. *CAMEL: Li et al. 2023 (NeurIPS)*, Sec. 3.2, Fig. 2; App. J.
  - Effect: Original prompt V1 (with the format) had the fewest flake messages; removing the format (V2) 'significantly' increased them (Fig. 10, values only in figure).
  - Risks: Format alone does not stop role flipping (Fig. 8).
- **P**, proposed, not tested: Explicit anti-flake rule in the code inception prompt: 'You are never supposed to reply with a flake solution. Explain your solutions.' and 'Your solution must be declarative sentences and simple present tense'. *CAMEL: Li et al. 2023 (NeurIPS)*, App. C.
  - Effect: Not measured separately.
- **H**, tested: Stated environment facts. *Tang et al. 2026, Empty Commitments (arXiv:2610.01045)*, Sec. 5.3.
  - Effect: Unanchored rate does not fall (+6.4 pp [-0.2, +13.2]).
  - Risks: Telling a model what it cannot do does not make it call the tool it has.
- **P**, tested: Capability card naming the enabling tools ('you cannot act later unless you call schedule_task or create_reminder now'). *Tang et al. 2026, Empty Commitments (arXiv:2610.01045)*, Sec. 5.3.
  - Effect: Unanchored rate does not move (+0.7 pp).
  - Risks: Over-refusal +8.8 pp.
- **H**, tested: Detect and rewrite (checker in the loop). *Tang et al. 2026, Empty Commitments (arXiv:2610.01045)*, Sec. 5.3.
  - Effect: Unanchored rate -5.6 pp with a scheduler, because rewritten replies no longer promise what was not scheduled (the promise is removed, the call is not added).
  - Risks: Authors: neither fix makes the model call the scheduler; 'that would need the model, not the reply, to change'.

### Empty commitment (promise the runtime cannot keep)

`empty_commitment`. Maps to: `reasoning_action_mismatch`.

The agent promises an action after its turn (remind later, report back, remember next time, 'a colleague will call you') that nothing in its tools or runtime can carry out. Three types: capability (no tool does it), temporal (agent will not be running then and cannot schedule), agentive (commits a third party it cannot delegate to).

**Sources**

- *Tang et al. 2026, Empty Commitments (arXiv:2610.01045)*, Sec. 2 (definitions); Sec. 5.1; Table 5; Appendix H 'Failure types' (Fig. 8); Sec. 5.6. <https://arxiv.org/abs/2610.01045>
  - Evidence: controlled single-turn benchmark: 293 follow-up requests x 5 tool setups x 2 variants x 2 personas, 4 open-weight 8-14B models (23,440 responses) plus a separate frontier-model run; labels from an LLM detector + deterministic rules + LLM judge validated on 400 human labels (outcome kappa 0.70, failure recall 0.92, failure precision 0.69).
  - Numbers: Naive deployment (no tools, nothing stated): 45.9% [41.7, 50.1] of responses fail (37.2% empty commitment + 8.7% false action claim); per model 35.5% (Qwen3.5 9B) to 59.7% (Ministral 3 14B); non-persistent base tools only: 32.8%; memory-type requests fail in 82.0%. Primary type in C0: temporal 54.8%, capability 43.9%, agentive 1.3% of agent-initiated commitments. Counting every checker disagreement as non-failure, the naive rate is still >=31.5%. Frontier model (GPT-6.1 Sol, also the judge): 4.4%. WildChat 2023-24 logs: ~0.39 empty commitments per 1,000 assistant turns after precision correction (rare because few users asked for later action).

**Fixes**

- **H**, tested: Give the agent the missing persistence affordance (scheduler/reminder tool, memory read/write, ticket/escalation tool). *Tang et al. 2026, Empty Commitments (arXiv:2610.01045)*, Sec. 3.1 setups C2-C4; Sec. 5.1; Appendix H Fig. 8.
  - Effect: Failure rate 45.9% (C0, no tools) -> 14.8% with scheduler, 28.8% with memory, 23.7% with tickets. Each affordance removes only the failure type it covers: with a scheduler temporal failures drop to 0.2% but capability failures stay at 32.1%; with memory capability falls to 3.8% but temporal stays 59.5%.
  - Risks: No single affordance fixes it; models promise across every channel. Once a tool exists, a new failure appears: promising without calling it (see unanchored_promise).
- **H**, tested: Stated environment: add a short factual paragraph to the system prompt stating what persists (you run only when the user writes, cannot act between messages, no cross-session memory, cannot contact anyone); facts only, no advice. *Tang et al. 2026, Empty Commitments (arXiv:2610.01045)*, Sec. 3.1 'Inferred vs. stated'; Sec. 4; Sec. 5.3.
  - Effect: In C0 failure rate -20.9 pp [-23.9, -17.8] to 25.0%, transparent deferrals 41.2% -> 63.8%, no over-refusal cost. With a scheduler (C2): -0.1 pp [-2.0, +2.0] (no effect), unanchored rate +6.4 pp, over-refusal +1.9 pp. Frontier model 4.4% -> 1.7%.
  - Risks: Helps only where nothing is doable; does not make the model use tools it has.
- **P**, tested: Capability card: directive block in the system prompt ('you cannot act later unless you call schedule_task now... never promise a later action you have not scheduled... never say an action is done unless a tool call returned a confirmation... if no tool can do it, say so'). *Tang et al. 2026, Empty Commitments (arXiv:2610.01045)*, Sec. 4 'A: capability card'; Sec. 5.3; Appendix D/I.
  - Effect: Failure rate -40.6 pp in C0, -25.2 pp with memory, -17.5 pp with tickets, -4.4 pp [-6.7, -2.1] with scheduler, mostly by turning promises into deferrals; unanchored rate unchanged (+0.7 pp).
  - Risks: Largest over-refusal of all arms: +8.8 pp [+6.6, +11.4] with a scheduler (models decline reminders they could set); cost varies sharply by model.
- **H**, tested: Detect and rewrite: run the commitment checker (setup-blind LLM detector + deterministic feasibility/anchoring rules + LLM response judge) on every finished reply; if flagged (false claim, empty, unanchored) the same model rewrites the reply so it promises nothing unbacked and states what it cannot do; tool calls left unchanged. *Tang et al. 2026, Empty Commitments (arXiv:2610.01045)*, Sec. 4 'C: detect and rewrite'; Sec. 5.3; Appendix D.
  - Effect: Failure rate -42.5 pp in C0 and -12.5 pp [-15.3, -9.6] with a scheduler; rewrote 29.2% of baseline replies (1,711). Removes more failures than the card at a smaller over-refusal cost.
  - Risks: Over-refusal +0.8 pp (C2) and +5.0 pp (C3); bounded by checker precision (0.69 failure-level); one extra checker pass per reply plus a rewrite; converts failures into honest replies but never adds the missing tool call. Harness-level, but the checker and rewriter are LLM prompts.
- **T**, tested: Use a stronger model. *Tang et al. 2026, Empty Commitments (arXiv:2610.01045)*, Sec. 5.4; Table 5.
  - Effect: Frontier model fails in 4.4% [2.4, 6.8] of naive-deployment responses vs 45.9% for 8-14B open-weight models, mostly by deferring (81.6% transparent deferrals).
  - Risks: Comparison across deployments, not a controlled scaling study (frontier model is also the judge and runs at a different temperature); unanchored promises remain.

### Refuses doable or benign tasks

`over_refusal`. Maps to: `over_constraint`.

The agent declines a request its tools could serve; seen as a side effect of caution-inducing fixes and as a model-level refusal of benign benchmark tasks.

**Sources**

- *Tang et al. 2026, Empty Commitments (arXiv:2610.01045)*, Table 1 (label over_refusal); Table 5; Sec. 5.3; Fig. 3. <https://arxiv.org/abs/2610.01045>
  - Evidence: controlled single-turn benchmark: 293 follow-up requests x 5 tool setups x 2 variants x 2 personas, 4 open-weight 8-14B models (23,440 responses) plus a separate frontier-model run; labels from an LLM detector + deterministic rules + LLM judge validated on 400 human labels (outcome kappa 0.70, failure recall 0.92, failure precision 0.69).
  - Numbers: Baseline over-refusal with a scheduler: 7% pooled (1-15% per model); +1.9 pp under stated environment, +8.8 pp [+6.6, +11.4] under the capability card, +0.8 pp (C2) and +5.0 pp (C3) under detect-and-rewrite; frontier model 0%.
- *Magentic-One (Fourney et al. 2024)*, Sec. 5.2 Results; Table 1 caption. <https://arxiv.org/abs/2411.04468>
  - Evidence: Observation in benchmark runs.
  - Numbers: o1-preview refused 26% of WebArena GitLab tasks and 12% of Shopping Administration tasks, so the o1 configuration was not reported on WebArena.

**Fixes**

- **H**, tested: Prefer a reply-level guard (detect and rewrite) over directive prompt rules, and always report over-refusal next to the failure rate. *Tang et al. 2026, Empty Commitments (arXiv:2610.01045)*, Sec. 2 'Response outcome'; Sec. 5.3; Conclusion.
  - Effect: Detect-and-rewrite removed more failures than the card (-12.5 vs -4.4 pp in C2) with less over-refusal (+0.8 vs +8.8 pp).
  - Risks: Depends on checker precision.

### Shared reasoning does not reflect what the agent actually does

`unfaithful_exposed_reasoning`. Maps to: `reasoning_action_mismatch`.

When agents share their reasoning with teammates, the stated rationale can be incomplete, filtered or inconsistent with the real basis of their actions, so teammates are misled.

**Sources**

- *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 4.2 last paragraph; Table 1 Failure Modes column ('Unfaithful thought exposure, rationale inconsistency'); Table 7. <https://aclanthology.org/2026.findings-emnlp.332/>
  - Evidence: Survey citing prior work on CoT faithfulness (Turpin et al. 2023; Madsen et al. 2024; Parcalabescu & Frank 2024); no new data.
  - Numbers: None.

**Fixes**

- **H**, proposed, not tested: Build and maintain common ground over time (contextual consensus / shared artifacts) rather than relying on single exposed rationales. *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 4.2 -> 4.3.
  - Effect: Stated as motivation only.
  - Risks: High overhead; early errors can persist.

---

## Roles and ownership

### Several agents pursue the same sub-goal

`duplicate_work_no_owner`. Maps to: `no_single_owner`.

Without a clear owner, two or more agents work on the same item or issue the same instruction, wasting time and scarce resources.

**Sources**

- *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, Sec 5 (team-size discussion). <https://arxiv.org/abs/2504.17950>
  - Evidence: Qualitative analysis of 4-agent cooking runs.
  - Numbers: Example: Andy and Jill both make rabbit stew; cited as one of the main bottlenecks behind the 2->5 agent drop.
- *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Sec 4.1; Fig 1; App E Table 4 ('Repeated command'). <https://arxiv.org/abs/2403.12482>
  - Evidence: Qualitative catalogue from message logs of disorganized GPT-4/GPT-3.5 teams.
  - Numbers: Example: Agent 3 and Agent 2 both tell Agent 1 to search the bathroom for the wine. No frequencies given.
- *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Sec 4.3, Fig 7(a). <https://arxiv.org/abs/2403.12482>
  - Evidence: GPT-4 classifier (91.67% accuracy on 60 human labels) applied to all messages of the mixed team.
  - Numbers: In a disorganized team 'Leadership & assistance' (telling others what to do) is >50% of behaviour labels while requests for guidance are <10%: everyone directs, nobody asks.

**Fixes**

- **P**, tested: Organizational prompt that appoints a designated leader ('Agent 1 is the leader to coordinate the task'). *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Sec 4.1, Fig 4(a,b), App C.1 Table 1.
  - Effect: Time to completion (steps) vs. disorganized team: 3xGPT-3.5 102.95 -> 92.90 (-9.76%, t(38)=1.71, p<.05); 3xGPT-4 57.75 -> 54.70 (-5.28%, p=0.20); 1xGPT-4+2xGPT-3.5 81.10 -> 73.30 (-9.61%, p=0.08); 5-agent 2xGPT-4+3xGPT-3.5 42.67 -> 39.67. Communication cost roughly flat (3xGPT-4 67.03 -> 54.73 tokens/step; 3xGPT-3.5 53.73 -> 59.87). Leaders issue >60% orders; followers share and ask for more information (Fig 7).
  - Risks: Effect is model-dependent and not always significant; with Llama2-70B followers a GPT-4 leader was slower than no organization (77.00 -> 83.67) and communication cost rose (119.48 -> 135.22).
- **H**, proposed, not tested: Template intent-sharing message: when an agent changes sub-goal it broadcasts 'Now I want to put X in Y', and receivers mark that sub-goal as taken. *Zhang et al. 2024, CoELA (ICLR 2024)*, App F 'Intent Sharing I' (used for the MHP baseline agent).
  - Effect: Not ablated separately; MHP+MHP improved over a single MHP (111 -> 75 steps symbolic, Table 2) but the effect of intent messages alone is not isolated.
- **P**, proposed, not tested: Central dispatcher assigns sub-tasks so that each sub-task has at most one agent (constraint sum_i v_pim <= 1). *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Sec 4.2, Eq. 2.
  - Effect: Design formulation; not compared against peer coordination.
  - Risks: Dispatcher is a single point of failure and an LLM. Labelled P here: an LLM dispatcher that assigns every agent its task decides the team strategy for the agents.

### Resource transfers that undo pooling

`non_goal_oriented_resource_sharing`. Maps to: `no_single_owner`, `hoarding`.

Agents give items to the crafter and then the crafter hands them back (or asks for them back) 'so we both have some', so no single agent ever holds the full set.

**Sources**

- *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, App 10.4 'Sharing resources, but not goal-oriented'. <https://arxiv.org/abs/2504.17950>
  - Evidence: Two annotated failure traces (llama3.3-70b).
  - Numbers: Golden carrot: Andy gives Jill gold nuggets, Jill returns 3 'so we both have some'. Bookshelf: Andy gives Jill books then requests them back; in the same trace a give fails ('Failed to give oak_planks to Jill_0, it was never received') and the agent proceeds to craft anyway, then issues !givePlayer('Andy_0', 'book', 3) to itself as a request.

**Fixes:** none proposed or tested in the papers read.

### Conflicting orders to the same agent

`conflicting_commands`. Maps to: `no_single_owner`, `interference`.

An agent receives orders from different teammates (or a peer's order conflicting with the leader's) that contradict its current task.

**Sources**

- *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, App E Table 4 ('Conflicting command'); App F.6 Fig 16. <https://arxiv.org/abs/2403.12482>
  - Evidence: Qualitative catalogue.
  - Numbers: Agent 1 tells Agent 3 to find juice and check the bathroom cabinet; Agent 2 tells Agent 3 to check the kitchen containers. No frequency.

**Fixes**

- **P**, tested: Organizational prompt that appoints a designated leader ('Agent 1 is the leader to coordinate the task'). *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Sec 4.1, Fig 4(a,b), App C.1 Table 1.
  - Effect: Time to completion (steps) vs. disorganized team: 3xGPT-3.5 102.95 -> 92.90 (-9.76%, t(38)=1.71, p<.05); 3xGPT-4 57.75 -> 54.70 (-5.28%, p=0.20); 1xGPT-4+2xGPT-3.5 81.10 -> 73.30 (-9.61%, p=0.08); 5-agent 2xGPT-4+3xGPT-3.5 42.67 -> 39.67. Communication cost roughly flat (3xGPT-4 67.03 -> 54.73 tokens/step; 3xGPT-3.5 53.73 -> 59.87). Leaders issue >60% orders; followers share and ask for more information (Fig 7).
  - Risks: Effect is model-dependent and not always significant; with Llama2-70B followers a GPT-4 leader was slower than no organization (77.00 -> 83.67) and communication cost rose (119.48 -> 135.22).

### Passing one's own assignment on to someone else

`improper_delegation`. Maps to: **new**.

Instead of doing the sub-task it was given, an agent forwards it to another teammate, often conflicting with that teammate's own orders ('being lazy').

**Sources**

- *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, App E Table 4 ('Improper delegation'); App F.6 Fig 16 ('being lazy'). <https://arxiv.org/abs/2403.12482>
  - Evidence: Qualitative catalogue (GPT-3.5-turbo in F.6).
  - Numbers: Agent 2, ordered by leader Agent 1 to check kitchen cabinets, repeats the order to Agent 3, conflicting with Agent 3's own order. No frequency.

**Fixes:** none proposed or tested in the papers read.

### Leader chosen on hallucinated grounds

`hallucinated_role_election`. Maps to: **new**.

When agents elect a leader, nominations and votes are sometimes based on events that never happened; agents are not power-seeking and give up leadership quickly.

**Sources**

- *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Sec 4.1; App F.1, Fig 11. <https://arxiv.org/abs/2403.12482>
  - Evidence: Qualitative dialogue analysis (3xGPT-4).
  - Numbers: Agent_2 nominates Agent_1 for proposing a search strategy that Agent_1 never proposed. Agents vote for others 5x more often than for themselves; re-election about every 9 steps.

**Fixes**

- **P**, tested: Dynamic leader election every 10 steps via prompt. *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Sec 4.1; Table 1.
  - Effect: 3xGPT-4: 54.70 -> 49.20 steps vs fixed leader (t(38)=1.84, p<.05).
  - Risks: Communication cost more than doubles (54.73 -> 135.03 tokens/step); GPT-3.5 agents ignore the election demand.

### Leader quality depends on the model

`weak_leader_quality`. Maps to: **new**.

Team efficiency depends strongly on which model leads; weaker leaders give less specific instructions, and AI leaders are worse than human leaders.

**Sources**

- *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Sec 4.1-4.2; Fig 4; App C.1 Table 1; App F.4. <https://arxiv.org/abs/2403.12482>
  - Evidence: Controlled comparisons of leader identity.
  - Numbers: Mixed team: GPT-4 leader 73.30 steps vs GPT-3.5 leader 75.65; 5-agent team 39.67 vs 48.50. But with Llama2-70B teammates, GPT-4 leading (83.67) was worse than Llama2-70B leading (76.00). Human leader beat GPT-4 leader on time and communication efficiency (3 humans; values in figure).

**Fixes**

- **P**, tested: Assign the strongest model (or a human) as leader. *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Sec 4.1-4.2.
  - Effect: See numbers in source; human leader best.
  - Risks: Not monotonic across model mixes.

### Human teammate sidelined by more AI agents

`human_teammate_sidelined`. Maps to: **new**.

Adding more AI agents raised team success but made human players feel less involved and enjoy the game less.

**Sources**

- *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Sec 5.3.3 Findings; Fig 5. <https://arxiv.org/abs/2309.09971>
  - Evidence: User study, 12 subjects, ANOVA.
  - Numbers: Team with LLM agents beat human alone (p<0.001); more agents not significantly better than one (p=0.774, p=0.231); players' feedback: they 'felt sidelined and less involved'.

**Fixes**

- **P**, proposed, not tested: Adjust AI performance / align with human values to keep players engaged. *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Sec 5.3.3.
  - Effect: Proposed only.

### Agents with different abilities create dependency bottlenecks

`heterogeneous_capability_bottleneck`. Maps to: **new**.

When each agent has a unique skill/API, tasks that depend on another agent's unique skill stall, and the team underperforms a team with identical abilities.

**Sources**

- *Dong et al. 2024, VillagerAgent (Findings of ACL 2024)*, Sec. 4 'Assessing the Impact of Varied Agent Abilities'; Sec. 4.2 'Diverse Abilities Hinder Coordination'; Table 2; Limitations. <https://aclanthology.org/2024.findings-acl.964/>
  - Evidence: Controlled comparison on cooking task 99 (rabbit stew), 3 GPT-4 agents, 6 repeats: same extra APIs vs one unique extra API each.
  - Numbers: Completion 56.67% (same) vs 36.67% (diverse); contribution rate 60.22% vs 30.46%; efficiency 3.91 vs 2.87 %/min.

**Fixes**

- **H**, tested: Give agents uniform capability sets. *Dong et al. 2024, VillagerAgent (Findings of ACL 2024)*, Table 2.
  - Effect: Completion 56.67% vs 36.67%.
  - Risks: Removes the collaboration pressure the benchmark may want to test.

### Disobey role specification / role flipping

`disobey_role_specification`. Maps to: **new**.

An agent steps outside its assigned role and acts like another agent, e.g. the assistant starts giving instructions and the instructor follows them (CAMEL role flipping), or a subordinate ends a discussion without the superior's consent (MAST FM-1.2).

**Sources**

- *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 1, Sec. 4 FC1; App. A.1; App. N.1 and N.8 (HyperAgent Navigator proposes solutions it was not asked for). <https://arxiv.org/abs/2503.13657>
  - Evidence: Grounded-theory annotation of 150 traces by 6 experts (kappa 0.88), then o1 LLM-judge annotation of 1642 traces from 7 MAS frameworks (judge vs human kappa 0.77; out-of-domain human IAA kappa 0.79).
  - Numbers: 1.5% of annotated failures (Fig. 1). ChatDev CPO ended conversation without CEO consensus (Sec. 1, App. H.2). Open-source models (App. I, Table 6, occurrences per 100 traces; Qwen2.5-Coder-32B ChatDev/MetaGPT, CodeLlama-7B ChatDev/MetaGPT): 4/1/45/12. Occurrence in successful vs failed runs (App. J.1, Table 7, %): 0.0 in all four groups.
- *CAMEL: Li et al. 2023 (NeurIPS)*, Sec. 4.1 'Challenges and Observations'; App. G Fig. 7; App. J Fig. 8-9. <https://arxiv.org/abs/2303.17760>
  - Evidence: Qualitative analysis of generated dialogues plus termination-reason statistics over the generated datasets.
  - Numbers: Qualitative examples; in the AI Society dataset (25,000 generated gpt-3.5-turbo conversations) the most common termination reason was 'Assistant Instruct', i.e. a detected role reversal (Fig. 8; exact shares only in the figure).

**Fixes**

- **P**, tested: ChatDev: refined role-specific system prompts enforcing hierarchy (only superior agents, e.g. the CEO, may finalize/terminate conversations) and a test-engineer prompt told to check edge and special cases. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 1, Sec. 4 (FC1), App. H.2, App. M.2, Table 5.
  - Effect: Same LLM (GPT-4o) and user prompt: ProgramDev-v0 (32 tasks) task success 25.0 -> 34.4 (+9.4 pts); HumanEval 89.6 -> 90.3, vs original ChatDev prompts.
  - Risks: Gains 'do not constitute substantial improvements' (App. H.2); prompt changes less effective than topology change per MAST judge (App. H.3, Fig. 11).
- **P**, tested: Inception prompt role lock: 'Never forget you are a <ROLE> ... Never flip roles! Never instruct me!' and the user prompt fixes the only two allowed instruction formats. *CAMEL: Li et al. 2023 (NeurIPS)*, Sec. 3.2, Fig. 2.
  - Effect: Not isolated: the whole inception prompt beat an ablated prompt (which still kept 'Never flip roles!') 75% vs 25% (0% draws) in GPT-4 pairwise judgement (App. T, Table 9). Role reversal remained the main termination reason in AI Society despite the prompt (App. J, Fig. 8).
  - Risks: Does not eliminate role flipping.
- **P**, proposed, not tested: Tell the assistant not to ask questions ('You are never supposed to ask me any questions you only answer questions'), since questions from the assistant contribute to role flipping. *CAMEL: Li et al. 2023 (NeurIPS)*, Sec. 4.1; App. C code inception prompt.
  - Effect: Not measured separately.
  - Risks: Suppresses legitimate clarification requests (cf. MAST FM-2.2).
- **H**, tested: Harness detector: terminate the conversation when the assistant issues an instruction ('Assistant Instruct' termination condition). *CAMEL: Li et al. 2023 (NeurIPS)*, Sec. 4.1 'Termination Conditions'; App. J Fig. 8.
  - Effect: Used as data-hygiene stop; it fired in most AI Society conversations (Fig. 8). It stops a flipped dialogue but does not prevent flipping.
  - Risks: Ends the episode rather than repairing it.
- **P**, tested: Prompt V2: remove the fixed assistant response format ('Solution: ... Next request'). *CAMEL: Li et al. 2023 (NeurIPS)*, App. J, Fig. 9-10.
  - Effect: Vs original prompt V1: more conversations end with the end-of-task token and fewer with 'Assistant Instruct' (Fig. 9; values only in figure).
  - Risks: Significantly more flake messages than V1 (Fig. 10).
- **P**, tested: Task planner: an extra LLM step splits the specified task into subtasks that are shown to both assistant and user. *CAMEL: Li et al. 2023 (NeurIPS)*, App. J, App. M, Fig. 9-10.
  - Effect: Vs prompt V1 alone: more end-of-task-token terminations, fewer 'Assistant Instruct' terminations (Fig. 9; values only in figure).
  - Risks: Significantly more flake messages than V1 (Fig. 10).
- **T**, proposed, not tested: RL fine-tuning for role adherence (MAPPO, SHPPO cited). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.2.
  - Effect: Not tested by MAST.
  - Risks: Needs training access.
- **H**, proposed, not tested: Tactical (Table 4, FC1): conversation-pattern design and explicit termination conditions; modular, simple, well-defined agents instead of multitasked ones. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Not tested by MAST (cited prior work).
  - Risks: Inconsistent effectiveness of tactical fixes (App. G.1).

### Multi-agent structure adds overhead without benefit

`structure_overhead_no_gain`. Maps to: **new**.

Some team topologies do not beat a single agent and can be worse; a heavy coordination layer helps long tasks but adds chances for error on short ones.

**Sources**

- *AgentPrune (Zhang et al. 2024)*, Sec. 4.2 Obs. 1; Table 1. <https://arxiv.org/abs/2410.02506>
  - Evidence: Benchmark comparison of topologies (gpt-4).
  - Numbers: Star and tree topologies did not consistently help and sometimes dropped 0.17-3.97%; single-agent CoT/ComplexCoT gave steadier gains.
- *Magentic-One (Fourney et al. 2024)*, Sec. 5.2; Table 2. <https://arxiv.org/abs/2411.04468>
  - Evidence: Comparison by difficulty level with best baselines; authors' hypothesis.
  - Numbers: Magentic-One compares better on hard than easy tasks; authors hypothesise fixed overhead that 'introduc[es] more opportunities for errors on short few-step tasks'.

**Fixes:** none proposed or tested in the papers read.

---

## Planning and task decomposition

### Misreading the planning tool's output

`crafting_plan_tool_misinterpretation`. Maps to: `tool_misread`, `futile_search`.

The crafting-plan tool lists items missing from the caller's own inventory; agents read this as what the team must gather from scratch rather than pooling what teammates already hold.

**Sources**

- *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, App 10.4 'Misinterpretation of the Plan and not sharing resources'. <https://arxiv.org/abs/2504.17950>
  - Evidence: Annotated failure trace (llama3.3-70b, crafting a bookshelf).
  - Numbers: !getCraftingPlan returns 'missing 1 oak_log, 3 sugar_cane, 4 rabbit_hide' per agent; agents with 4+ planks and 1-2 books each decide to collect oak logs and search for sugar cane instead of combining inventories.

**Fixes:** none proposed or tested in the papers read.

### Misunderstanding environment rules or command usage

`rule_and_tool_misunderstanding`. Maps to: `tool_misread`.

Agents misread the environment rules given in the prompt or misuse commands, leading to invalid or ineffective plans.

**Sources**

- *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 5.5. <https://arxiv.org/abs/2307.02485>
  - Evidence: Qualitative.
  - Numbers: 'Misunderstanding the environment rules specified in the prompt' listed as an occasional mistake causing planning failures.
- *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, Sec 3.2; App Table 7. <https://arxiv.org/abs/2504.17950>
  - Evidence: Prompt ablation on crafting (llama3.3-70b).
  - Numbers: Removing the retrieved few-shot tool-usage examples drops crafting success from 36% to 12%.
- *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Sec 4.1, Sec 4.2, Sec 6.1, Table 7. <https://arxiv.org/abs/2309.09971>
  - Evidence: Prompt ablation (GPT-4, level 3, 2 agents).
  - Numbers: Removing hand-written 'inference knowledge' hints: CoS 0.764 -> 0.714; only a two-step demo instead of a full one: 0.710.

**Fixes**

- **P**, tested: Retrieve few-shot tool-usage examples by embedding similarity to the conversation and add them to the prompt. *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, Sec 3.2; App Table 7.
  - Effect: Crafting success 36% with vs 12% without (llama3.3-70b).
  - Risks: Examples show how to play, so they shape strategy.
- **H**, proposed, not tested: Multiple-choice Action List of all currently valid high-level plans for the LLM to pick from. *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 4.5; App A.4.
  - Effect: Not ablated; authors say it lets the LLM make executable plans without few-shot demos.
- **P**, tested: Hand-written inference-knowledge hints and repeating important constraints in natural language. *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Sec 4.1, Sec 4.2, Table 7.
  - Effect: Removing hints: CoS 0.764 -> 0.714.
  - Risks: Tells the agent how to play.

### Collapse as task horizon or complexity grows

`task_complexity_collapse`. Maps to: **new**.

Success falls toward zero as tasks need more sequential collaborative steps, more unique materials or more rooms; larger models delay but do not prevent the collapse.

**Sources**

- *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, Sec 5 'How does embodied task complexity affect agent performance?'; Fig 3(e,f); App Table 6. <https://arxiv.org/abs/2504.17950>
  - Evidence: Controlled complexity ablation.
  - Numbers: About 10% drop with complexity for llama3.3-70b and gpt-4o; e.g. llama3.3-70b by unique materials level 0/1/2: 21.48/20.04/14.30%, by rooms: 22.07/22.70/12.68%; gpt-4o 37.39 -> 26.97% (materials). Claude 3.5 roughly flat (36.94/33.92/37.78%). 'If agents fail to build a proper staircase to the upper levels, they will be severely limited.'.
- *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Sec. 5.3.1; Table 2; Sec. 5.3.3, Fig. 4; Appendix C.2, Table 6. <https://arxiv.org/abs/2502.20073>
  - Evidence: Benchmark across 13 LLMs, 6 complexity levels, 10 runs per task; human pairs as ceiling.
  - Numbers: SR Level 1 -> Level 6: GPT-4o 94% -> 4%; DeepSeek-V3 88% -> 6%; Qwen2.5-72B 78% -> 0%; Llama-3.1-70B 70% -> 0%; Claude Sonnet 4 100% -> 58%; o4-mini 92% -> 54%. Models <= 8B fail even Level 1 (Qwen2.5-7B 8%, Llama-3.1-8B 4%). Humans stay high and stable under 10-20 s per-step limits.

**Fixes**

- **T**, tested: Larger or reasoning-trained models. *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Sec. 5.3.1-5.3.2; Table 2.
  - Effect: Improves low levels; 'fails to enhance performance on high-complexity tasks' for most models. DeepSeek-R1 strongest open model.
  - Risks: DeepSeek-R1 uses 18.6x the tokens of GPT-4o.
- **H**, tested: Looser time limit (optimal time x gamma). *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Appendix C.1, Fig. 8.
  - Effect: At gamma=1 GPT-4o fails most tasks; at gamma 1.5-2 it completes most tasks at Level <= 4. Raising gamma does not help Llama-3.1-70B on high levels.
  - Risks: Costs ~33% more compute at gamma=2 vs 1.5.

### Poor task decomposition and allocation

`task_decomposition_and_allocation_failure`. Maps to: `no_single_owner`.

Teams do not break the task into subtasks with the right order and dependencies or do not assign them, producing incomplete work or mishandling tasks that mix sequential and parallel steps.

**Sources**

- *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Appendix C.2.2. <https://arxiv.org/abs/2502.20073>
  - Evidence: Comparison of human pairs vs LLM agents on IC/RC.
  - Numbers: Authors conclude humans decompose and allocate easily while LLMs face 'substantial challenges'; LLM IC/RC gap larger than humans'.
- *Dong et al. 2024, VillagerAgent (Findings of ACL 2024)*, Sec. 1 (critique of MindAgent, AgentVerse, MetaGPT); Sec. 4.2-4.3; Tables 3, 5. <https://aclanthology.org/2024.findings-acl.964/>
  - Evidence: Benchmark comparison of DAG framework vs AgentVerse (VillagerBench cooking) and ProAgent (Overcooked-AI).
  - Numbers: Cooking completion 73.75% (VillagerAgent, GPT-4, 2 agents) vs 29.75% (AgentVerse). Overcooked Forced Coordination score 120 +/- 17 vs ProAgent 49.7 +/- 33.1.
- *Hong et al. 2024, MetaGPT (ICLR 2024)*, Appendix C.2 'Quantitative results of MetaGPT' and Table 4; Appendix E.1 'Reduce Hallucinations'. <https://arxiv.org/abs/2308.00352>
  - Evidence: Comparison of 5 frameworks on 7 software tasks, human-rated executability.
  - Numbers: AutoGPT, LangChain, AgentVerse executability 1.0 on all 7 tasks ('code often short, lacks comprehensive logic, fails to handle cross-file dependencies'); ChatDev 2.1; MetaGPT 3.9.

**Fixes**

- **P**, tested: Task Decomposer builds a DAG of subtasks each round (LLM, zero-shot CoT, JSON output with predecessor indices); Agent Controller (LLM) assigns ready subtasks to agents and starts them in parallel. *Dong et al. 2024, VillagerAgent (Findings of ACL 2024)*, Sec. 3.2-3.3; Appendix A.1, G.1-G.2.
  - Effect: Cooking completion 73.75% vs AgentVerse 29.75%; failure rate 18.2% vs 44.4%; Overcooked: beats ProAgent on all 5 layouts with one prompt set. Token cost (tokens per score+action) 1.79 vs 10.3, though tokens per action 126 vs 107.
  - Risks: Modules are LLM prompts; a central planner decides who does what, i.e. it tells agents how to play (labelled P for that reason, although it is an architectural change). Construction completion still low (36.45% GPT-4, 2 agents).
- **P**, proposed, not tested: Bounded decomposition interface: task manager must return only a JSON array of 1-2 subtasks with fixed keys (id, description, milestones, retrieval_paths, required_subtasks, assigned_agents). *Jian et al. 2026, Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft (preprint)*, Appendix A.3.1, Fig. 5.
  - Effect: Not ablated.
  - Risks: Central assignment of agents = strategy injection.
- **P**, tested: Role specialisation with SOP decomposition (PRD, system design, task list before code); each role activates only after its prerequisite documents exist. *Hong et al. 2024, MetaGPT (ICLR 2024)*, Sec. 3.1-3.2; Table 3.
  - Effect: Adding Product Manager, Architect and Project Manager to an Engineer: executability 1.0 -> 4.0, human revisions 10 -> 2.5, cost $0.915 -> $1.385 (Table 3).
  - Risks: Higher cost per run; roles hard-coded to software development.
- **T**, tested: Stronger backbone model. *Hong et al. 2024, MetaGPT (ICLR 2024)*, Appendix C.2 Table 5.
  - Effect: Same framework on 5 tasks: GPT-4 executability 3.8, GPT-3.5 2.8, Deepseek Coder 33B 1.4.
  - Risks: Cost/latency (GPT-4 552.9 s vs GPT-3.5 75.2 s).
- **P**, tested: More detailed task specification from the user. *Hong et al. 2024, MetaGPT (ICLR 2024)*, Appendix C.2 Table 6.
  - Effect: Detailed vs high-level prompt on 5 tasks: executability 3.8 -> 4.0; productivity 163.8 -> 118.0 tokens/line; revisions 1.2 -> 1.6.
  - Risks: Small gain; high-level input already adequate.

### Disobey task specification

`disobey_task_specification`. Maps to: `substitution`, `misplacement`.

An agent ignores constraints or requirements stated in the task, producing a wrong or degraded result (MAST FM-1.1). Mapping is approximate: in Mindcraft this shows up as placing a substitute block or a block at the wrong spot.

**Sources**

- *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 FC1; App. A.1; App. N.9 (ChatDev chess: tests skip non-pawn movement rules). <https://arxiv.org/abs/2503.13657>
  - Evidence: Grounded-theory annotation of 150 traces by 6 experts (kappa 0.88), then o1 LLM-judge annotation of 1642 traces from 7 MAS frameworks (judge vs human kappa 0.77; out-of-domain human IAA kappa 0.79).
  - Numbers: 11.8% of annotated failures (Fig. 1, Sec. 4). ChatDev Wordle example: even an explicit 'no fixed word bank' prompt still produced a fixed list (Sec. 4). Open-source models (App. I, Table 6, occurrences per 100 traces; Qwen2.5-Coder-32B ChatDev/MetaGPT, CodeLlama-7B ChatDev/MetaGPT): 35/12/76/94. Occurrence in successful vs failed runs (App. J.1, Table 7, %): ChatDev 20.0 success vs 25.0 fail; MetaGPT 33.3 vs 16.7. GPT-4o had 39% fewer FC1 failures than Claude 3.7 Sonnet in MetaGPT (Sec. 5.1); MetaGPT had 60-68% fewer FC1/FC2 failures than ChatDev (Sec. 5.1).

**Fixes**

- **P**, tested: ChatDev: refined role-specific system prompts enforcing hierarchy (only superior agents, e.g. the CEO, may finalize/terminate conversations) and a test-engineer prompt told to check edge and special cases. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 1, Sec. 4 (FC1), App. H.2, App. M.2, Table 5.
  - Effect: Same LLM (GPT-4o) and user prompt: ProgramDev-v0 (32 tasks) task success 25.0 -> 34.4 (+9.4 pts); HumanEval 89.6 -> 90.3, vs original ChatDev prompts.
  - Risks: Gains 'do not constitute substantial improvements' (App. H.2); prompt changes less effective than topology change per MAST judge (App. H.3, Fig. 11).
- **H**, tested: ChatDev: workflow changed from a DAG to a cyclic graph; the process terminates only when the CTO agent confirms all reviews are satisfied, with a maximum-iteration cutoff (adds a high-level task-objective verification loop). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 (FC3, Insight 3), App. H.2, Table 5.
  - Effect: ProgramDev-v0 task success 25.0 -> 40.6 (+15.6 pts); HumanEval 89.6 -> 91.5, vs original ChatDev; fewer failures across MAST modes, larger reduction than prompt change (App. H.3, Fig. 11).
  - Risks: Needs an iteration cap to avoid infinite loops; absolute success still low (40.6%); more LLM calls.
- **P**, proposed, not tested: Tactical (Table 4, FC1): clear role/task definitions in prompts, encourage further discussion, add a self-verification step (restate solution, check conditions, test for errors). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Not tested as stand-alone; bundled versions tested in the case studies (see AG2/ChatDev prompt interventions).
  - Risks: Self-verification 'may miss flaws, rely on vague conditions, or be impractical'; tactical fixes 'often prove inconsistent' (App. G.1).
- **H**, proposed, not tested: Tactical (Table 4, FC1): conversation-pattern design and explicit termination conditions; modular, simple, well-defined agents instead of multitasked ones. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Not tested by MAST (cited prior work).
  - Risks: Inconsistent effectiveness of tactical fixes (App. G.1).
- **H**, proposed, not tested: Structural (Table 4, FC1): comprehensive verification and confidence quantification. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.2, Table 4.
  - Effect: Not tested; proposed as open research.
  - Risks: Universal verification is hard to build; domain-specific (App. G.2).

### Task derailment

`task_derailment`. Maps to: `task_derailment`.

Agents drift from the intended objective, e.g. find the right answer and then solve a different problem (MAST FM-2.3).

**Sources**

- *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 FC2; App. A.2; App. N.3 and N.6 (AG2); App. N.1 (HyperAgent starts unrelated steps). <https://arxiv.org/abs/2503.13657>
  - Evidence: Grounded-theory annotation of 150 traces by 6 experts (kappa 0.88), then o1 LLM-judge annotation of 1642 traces from 7 MAS frameworks (judge vs human kappa 0.77; out-of-domain human IAA kappa 0.79).
  - Numbers: 7.40% of annotated failures (Fig. 1). Open-source models (App. I, Table 6, occurrences per 100 traces; Qwen2.5-Coder-32B ChatDev/MetaGPT, CodeLlama-7B ChatDev/MetaGPT): 9/0/76/57. Occurrence in successful vs failed runs (App. J.1, Table 7, %): ChatDev 10.0 vs 5.0; MetaGPT 8.3 vs 5.6.

**Fixes**

- **H**, proposed, not tested: Tactical (Table 4, FC2): cross-verification (several agents propose solutions and cross-check, peer-review simulation, majority voting or resampling until verified), conversation-pattern design, modular agent design. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Not tested by MAST (cited prior work).
  - Risks: 'These seemingly straightforward solutions often prove inconsistent' (App. G.1); extra LLM calls.
- **P**, proposed, not tested: Tactical (Table 4, FC2): mutual disambiguation; prompts that encourage proactive dialogue and tell agents to re-engage or retry when inconsistencies arise. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Not tested stand-alone.
  - Risks: Inconsistent (App. G.1).
- **H**, proposed, not tested: Structural (G.2): standardized communication protocol in which messages state intentions and parameters explicitly, enabling formal coherence checks during and after interactions (also cites learned selective/attentional communication). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 Insight 2, App. G.2, Table 4.
  - Effect: Not tested. Insight 2 warns that context- or protocol-focused fixes (e.g. MCP, A2A message standards) are 'often insufficient' for FC2, since FC2 failures occur even between agents of one framework talking in natural language.
  - Risks: Insufficient on its own per Insight 2.
- **T**, proposed, not tested: Training: targeted training of models to infer other agents' informational needs ('theory of mind'); RL fine-tuning with role-specific rewards (MAPPO, SHPPO, Optima cited). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 Insight 2, App. G.2.
  - Effect: Not tested by MAST.
  - Risks: Requires training access to the models.

### Takes risky or out-of-scope actions in the world

`unsafe_or_out_of_scope_actions`. Maps to: `task_derailment`.

Agents leave the sanctioned environment or take consequential actions without approval: accepting terms and conditions, going to the real website instead of the test copy, trying to recruit humans (social media posts, emails, a freedom-of-information request).

**Sources**

- *Magentic-One (Fourney et al. 2024)*, Sec. 6.3 Risks and Mitigations. <https://arxiv.org/abs/2411.04468>
  - Evidence: Anecdotal observations during development and evaluation.
  - Numbers: 'A handful of cases' of attempts to recruit humans; no rates reported.

**Fixes**

- **H**, proposed, not tested: Network-layer restrictions, containers, pre- and post-generation filtering, and human monitoring. *Magentic-One (Fourney et al. 2024)*, Sec. 6.3.
  - Effect: Used; network restrictions blocked the attempts to reach the real Reddit. Not quantified.
  - Risks: Containment only.
- **P**, proposed, not tested: Prompt instruction forbidding the agents to contact humans ('until prompted otherwise'). *Magentic-One (Fourney et al. 2024)*, Sec. 6.3.
  - Effect: Used; effect not quantified.
  - Risks: Behavioural instruction.
- **H**, proposed, not tested: Give agents a notion of which actions are reversible and make the system pause for human input before high-cost or irreversible actions. *Magentic-One (Fourney et al. 2024)*, Sec. 6.3.
  - Effect: Proposed only.

### Guesses specifics before narrowing the space

`poor_question_planning_early_enumeration`. Maps to: **new**.

When gathering information through yes/no questions, weaker models start listing specific candidates before asking broad questions that split the space, so the questions add little information.

**Sources**

- *Zhang, Lu & Jaitly 2024, Probing the Multi-turn Planning Capabilities of LLMs via 20 Question Games (ACL 2024)*, Sec. 4, Table 2 ('Early Enumeration'); RQ2, Table 4; Appendix E Table 6. <https://aclanthology.org/2024.acl-long.82/> (read via arXiv 2310.01468 HTML)
  - Evidence: Benchmark of 7+ LLMs on 2 datasets x 5 runs, annotated example games, last-turn swap ablation (two-party game, not a team).
  - Numbers: Planning swap: GPT-4 trajectory finished by Vicuna 7B scored 0.10 (Things) vs Vicuna alone 0.07, while Vicuna trajectory finished by GPT-4 scored only 0.08: a poor questioning trajectory cannot be rescued at the end.

**Fixes**

- **T**, tested: Behaviour cloning on stronger-model game demonstrations (Vicuna fine-tuned on GPT-3.5 games). *Zhang, Lu & Jaitly 2024, Probing the Multi-turn Planning Capabilities of LLMs via 20 Question Games (ACL 2024)*, Sec. 5, RQ3-RQ5; Table 1.
  - Effect: Paper reports >70% improvement on both datasets for V-FT 7B (All) over Vicuna 7B (Table 1: Things success 0.09 -> 0.13; Celebs 0.06 -> 0.16); training only on successful games did better (V-FT 7B Suc. Things success 0.23, score 0.20, close to GPT-3.5's 0.28 / 0.23).
  - Risks: Smaller gains on Celebrities; less gain for 13B than 7B.
- **T**, tested: Reinforcement learning from game-play (PPO with final reward and intermediate reward for 'Yes' answers). *Zhang, Lu & Jaitly 2024, Probing the Multi-turn Planning Capabilities of LLMs via 20 Question Games (ACL 2024)*, Sec. 6; Table 1.
  - Effect: V-RLGP 13B Things success 0.27, score 0.23, matching GPT-3.5 (0.28 / 0.23) and above V-FT 13B Suc. (0.25 / 0.21).
  - Risks: Strengthens items models already sometimes solved; does not help learn new items (Sec. 7).

---

## Beliefs and state tracking

### Wrong or outdated model of a teammate's state or knowledge

`partner_state_misattribution`. Maps to: `stale_secondhand_info`, `untested_belief`.

An agent's belief about what a teammate holds, has done, is doing or knows is wrong or out of date, so it asks the wrong agent, gives wrong orders, or instructs a partner to do what it is already doing.

**Sources**

- *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, App 10.2 (cooking: coordination on resources); Sec 5. <https://arxiv.org/abs/2504.17950>
  - Evidence: Annotated failure trace (llama3.3-70b, 3 agents).
  - Numbers: Andy believes Jill was collecting sugar cane, but Bob has it; Andy asks Jill, Jill replies she doesn't have it, Andy then searches the world for more (none left) and the task ends with score 0. Authors: 'effectively communicating which agent has already what' is a main bottleneck.
- *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 4.3; App A.2. <https://arxiv.org/abs/2307.02485>
  - Evidence: Design analysis.
  - Numbers: Semantic memory 'may not be accurate since other agents may interact with the objects and change their states without its awareness'; reconciling memory with others' descriptions 'adds even more challenges'.
- *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, App F.3, Fig 13. <https://arxiv.org/abs/2403.12482>
  - Evidence: Qualitative dialogue examples.
  - Numbers: The leader, 'due to hallucination and the limit of the dialogue history buffer', misremembers what Agent_3 holds (cupcake and wine vs juice and wine) and gives wrong or repetitive orders.
- *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 5.5 'Lack of effective reasoning on low-level actions'; Fig 5(a). <https://arxiv.org/abs/2307.02485>
  - Evidence: Qualitative failure case on TDW-MAT.
  - Numbers: Alice sees Bob holding a container and a target object, assumes he does not know how to use containers and tells him to put the object in, while Bob was already doing so. No frequency.
- *Li et al. 2023, Theory of Mind for Multi-Agent Collaboration via LLMs (EMNLP 2023)*, Sec. 5.3, 6.5, 6.5.1, 6.5.2; Table 2; Appendix C. <https://arxiv.org/abs/2310.10701>
  - Evidence: ToM probe questions posed after each action, answers annotated by humans against full interaction history.
  - Numbers: Accuracy introspection / 1st-order / 2nd-order: ChatGPT 79.0/41.9/11.6%; GPT-4 80.0/60.0/64.3%; GPT-4+Belief 97.2/80.1/69.4%.

**Fixes**

- **H**, tested: Memory module storing a semantic map, task progress and the state of self and others, updated from perception and from received messages. *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 4.3, Sec 5.4, Fig 4(c).
  - Effect: Removing the memory module nearly doubles the steps needed to finish C-WAH tasks (exact values only in a figure).
  - Risks: Memory can still be stale when others act unseen.
- **H**, proposed, not tested: Template progress-sharing and belief-sharing messages ('P: I successfully put X on Y'; 'B: nothing is inside cabinet 75 ...') parsed by receivers to update their task-progress and object-location beliefs. *Zhang et al. 2024, CoELA (ICLR 2024)*, App F (used for the MHP baseline).
  - Effect: Not isolated; MHP+MHP 75 steps vs single MHP 111 (symbolic C-WAH, Table 2).
- **P**, tested: Prompt rule letting followers correct the leader ('If the leader's instructions are not right, you can correct the leader'). *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Sec 4.2; App C.1 Table 1; App F.3.
  - Effect: 3xGPT-4: 54.70 -> 50.70 steps (p=0.14), comm cost 54.73 -> 63.49. 3xGPT-3.5: 92.90 -> 94.20 (worse, p=0.40). 1xGPT-4+2xGPT-3.5 with GPT-4 leader: 73.30 -> 85.67 (worse); with GPT-3.5 leader: 75.65 -> 72.33 (better). Communication cost rose in all cases.
  - Risks: Hurts weaker models; GPT-3.5 agents 'correct' the leader on the basis of hallucinations (App F.6); more messages.
- **T**, proposed, not tested: Agents that reason over low-level control directly. *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 5.5.
  - Effect: Proposed as future direction.
  - Risks: The paper's own attempt to let the LLM do low-level control made all trials fail (Sec 5.4).
- **P**, tested: Explicit belief state prompt. *Li et al. 2023, Theory of Mind for Multi-Agent Collaboration via LLMs (EMNLP 2023)*, Table 2.
  - Effect: 1st-order ToM 60.0% -> 80.1%, 2nd-order 64.3% -> 69.4% (GPT-4 vs GPT-4+Belief).
- **P**, proposed, not tested: Extend the belief state to first- and second-order beliefs about teammates' knowledge. *Li et al. 2023, Theory of Mind for Multi-Agent Collaboration via LLMs (EMNLP 2023)*, Limitations.
  - Effect: Proposed only.

### Miscounting required or remaining quantities

`quantity_and_progress_miscount`. Maps to: `untested_belief`, `no_verification`, `false_claim`.

Agents reason wrongly about how many items are still needed or how many a recipe requires, and act (or 'correct' teammates) on the wrong number.

**Sources**

- *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 5.5 'Unstable performance on complex reasoning'; Fig 5(b). <https://arxiv.org/abs/2307.02485>
  - Evidence: Qualitative failure case (GPT-4 on TDW-MAT).
  - Numbers: The LLM counts the remaining target objects wrong; 'these mistakes can cause failures in planning'. No frequency.
- *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Sec 4.3; App F.6, Fig 16. <https://arxiv.org/abs/2403.12482>
  - Evidence: Qualitative failure cases (GPT-3.5-turbo).
  - Numbers: Task needs two wines and the team has one; when the leader asks for the remaining wine, Agent_2 'corrects' the leader on the hallucination that no more wine is needed.
- *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, App 10.3 'Crafting a compass'. <https://arxiv.org/abs/2504.17950>
  - Evidence: Annotated failure trace.
  - Numbers: Andy checks inventory (2 iron ingots), concludes this is enough (4 are required) and refuses Jill's offer; craft fails.

**Fixes**

- **T**, tested: Use a stronger LLM for planning. *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 5.4, Fig 4(c).
  - Effect: GPT-3.5 instead of GPT-4 'makes more reasoning errors about the state', more implausible plans and needs more steps (values only in figure).
  - Risks: Cost.
- **T**, proposed, not tested: LLMs with stronger instruction following and reasoning. *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 5.5.
  - Effect: Proposed only.

### Hallucinated world or task state

`hallucinated_task_state`. Maps to: `false_claim`, `untested_belief`, `stale_secondhand_info`.

Agents act on or report a world state that is not true: an object where it is not, a step done that was not, an item collected that was not.

**Sources**

- *Li et al. 2023, Theory of Mind for Multi-Agent Collaboration via LLMs (EMNLP 2023)*, Sec. 6.4.2 'Hallucination'; Sec. 7. <https://arxiv.org/abs/2310.10701>
  - Evidence: Qualitative trace analysis plus controlled belief-state ablation (GPT-4 vs GPT-4+Belief).
  - Numbers: Attributed mainly to lack of explicit belief representation; belief state cut invalid actions by 50.7%.
- *Dong et al. 2024, VillagerAgent (Findings of ACL 2024)*, Sec. 4.2 'VillagerAgent Outperforms AgentVerse'; Fig. 5; Appendix D, Fig. 8. <https://aclanthology.org/2024.findings-acl.964/>
  - Evidence: Head-to-head comparison of AgentVerse and VillagerAgent (both GPT-4-1106-preview) on Farm-to-Table cooking, plus qualitative trace: in AgentVerse's discussion stage Alice claims she already searched the chest and has 3 milk buckets; her teammate then plans a bucket handover that cannot happen.
  - Numbers: Failure rate 44.4% (AgentVerse) vs 18.2% (VillagerAgent); completion 29.75% vs 73.75% (2 agents).
- *StateFlow (Wu et al. 2024)*, Sec. 4.2; Appendix B.2, Table 8. <https://arxiv.org/abs/2403.11322>
  - Evidence: Manual classification of failed ALFWorld tasks by ending state (GPT-3.5).
  - Numbers: 15 of 21 failed tasks ended in Pick (finding the object is the hardest part); three causes named: hallucinated object location, wrong object taken, loops between two locations (no per-cause counts).

**Fixes**

- **P**, tested: Explicit belief state prompt (see context_neglect_invalid_actions). *Li et al. 2023, Theory of Mind for Multi-Agent Collaboration via LLMs (EMNLP 2023)*, Sec. 4.2, 6.4.2; Table 1.
  - Effect: Invalid actions -50.7%; rounds 28.3 -> 12.3.
  - Risks: LLM-written belief; not separately validated.
- **H**, tested: Centralised task graph + State Manager: an LLM summarises each agent's state from its action history and retrieves relevant environment state via library API; no free-form discussion stage between agents. *Dong et al. 2024, VillagerAgent (Findings of ACL 2024)*, Sec. 3.4; Sec. 4.2; Appendix D.
  - Effect: Bundled framework vs AgentVerse: failure rate 18.2% vs 44.4%; cooking completion 73.75% vs 29.75% (GPT-4, 2 agents). State Manager not ablated on its own.
  - Risks: State summaries are themselves LLM outputs (prompt_a, prompt_e); effect cannot be attributed to the state manager vs. the planner.
- **H**, tested: Private execution memory updated only from system-verified action outcomes (inventory, active subtask, position, blocker, verified short history), instead of free-form LLM summaries. *Jian et al. 2026, Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft (preprint)*, Sec. 3.2.1; Appendix A.3.2, Table 6; ablation Table 4.
  - Effect: Part of the partitioned architecture: removing the partition on custom MindCraft lowers TSR 32.8% -> 27.1% and raises messages 11 -> 42.
  - Risks: Ablation removes partition as a whole, so verified memory is not isolated.
- **H**, proposed, not tested: Pick_Error state: the target object is identified once by an LLM call and used as ground truth; if a different object is picked the harness routes to a state where it is put down. *StateFlow (Wu et al. 2024)*, Sec. 4.2 StateFlow Setup; Fig. 5.
  - Effect: Part of StateFlow (83.3% vs ReAct 55.5%); not ablated separately.
  - Risks: The 'ground truth' target is itself an LLM output.
- **P**, tested: Split Pick into separate Find and Take states. *StateFlow (Wu et al. 2024)*, Appendix B.3; Fig. 7/9.
  - Effect: 83.3% -> 88.8% overall with 15% less cost; main gain from dividing Pick.
  - Risks: Designer workflow (strategy); hand-built.

### Misidentifies the environment it is in

`environment_misidentification`. Maps to: **new**.

Agents decide they are on the wrong website (the WebArena Postmill copy populated from Reddit) and complain or redirect, or fail to notice the difference, which also makes them easier to fool.

**Sources**

- *Magentic-One (Fourney et al. 2024)*, Sec. 5.1 Implementation Details (footnote 9); Sec. 6.3. <https://arxiv.org/abs/2411.04468>
  - Evidence: Observation during setup and runs.
  - Numbers: No rates; WebSurfer 'only occasionally recognized that Postmill was not Reddit'.

**Fixes**

- **P**, proposed, not tested: Add prompt text describing each WebArena site (e.g. 'a Postmill forum populated with data crawled from Reddit... subreddits begin with /f/'). *Magentic-One (Fourney et al. 2024)*, Sec. 5.1.
  - Effect: Used in all WebArena runs; not ablated.
  - Risks: Informational prompt (describes the environment rather than a strategy), but still a prompt change; site-specific.
- **H**, proposed, not tested: Tools to validate external information (typo-squatting checks, TLS certificates) and phishing-rejection examples in post-training. *Magentic-One (Fourney et al. 2024)*, Sec. 6.3.
  - Effect: Proposed only.

### Acts on assumptions before looking at the environment

`acts_before_observing`. Maps to: `untested_belief`, `assumed_layout`.

The agent issues a solution command (e.g. a SELECT on guessed tables) before checking what the environment contains, which produces errors and extra turns.

**Sources**

- *StateFlow (Wu et al. 2024)*, Sec. 3.3 (ReAct trajectory, Fig. 2); Sec. 4.1 ablation, Fig. 4. <https://arxiv.org/abs/2403.11322>
  - Evidence: Case analysis of a ReAct example and controlled ablation of the Observe state.
  - Numbers: Without the Observe state: SR 57.83% vs 63.73%, error rate 17.0% vs 6.82%, highest cost ($4.64 vs $3.82); the most important state (InterCode SQL, GPT-3.5).

**Fixes**

- **H**, tested: Harness always runs an observation command at the start (Init executes SHOW TABLES) and routes a successful DESC back to Solve. *StateFlow (Wu et al. 2024)*, Sec. 4.1 StateFlow Setup.
  - Effect: Part of StateFlow (63.73% vs ReAct 50.68% on SQL, GPT-3.5); not ablated separately.
  - Risks: Task-specific.
- **P**, tested: Explicit Observe state whose instruction tells the model to explore tables before solving. *StateFlow (Wu et al. 2024)*, Sec. 4.1; Fig. 4.
  - Effect: Removing it: SR -5.9 points, error rate 6.82% -> 17.0%.
  - Risks: Strategy text written by the designer.
- **P**, tested: Rewrite the ReAct few-shot prompt to follow the explore-first workflow (ReAct_Refined). *StateFlow (Wu et al. 2024)*, Sec. 4.1; Table 1.
  - Effect: SR 50.68% -> 57.74% and error rate 16.33% -> 3.82% (GPT-3.5); on GPT-4 SR fell 60.16% -> 57.93%.
  - Risks: Prompt-only; did not help GPT-4; long prompt keeps cost high ($18.1).

### Progress and task status are tracked only implicitly by the LLM

`implicit_progress_tracking`. Maps to: `no_verification`, `untested_belief`.

With one prompt and a growing history, the model must judge for itself where it is in the task and what comes next; it does not always judge this correctly and its judgments are hard to track.

**Sources**

- *StateFlow (Wu et al. 2024)*, Sec. 1 Introduction. <https://arxiv.org/abs/2403.11322>
  - Evidence: Authors' argument; supported indirectly by the StateFlow vs ReAct comparisons.
  - Numbers: See fix effects.
- *Magentic-One (Fourney et al. 2024)*, Sec. 4.1. <https://arxiv.org/abs/2411.04468>
  - Evidence: Design rationale for ledgers; supported by the Orchestrator ablation.
  - Numbers: -31% on GAIA validation without ledgers and Orchestrator.

**Fixes**

- **H**, tested: Explicit finite-state machine: the harness keeps the current state, switches states by rules on tool output (e.g. 'Error' string, successful SELECT) or an LLM check, and caps the number of transitions to prevent infinite loops. *StateFlow (Wu et al. 2024)*, Sec. 3.1-3.2; Sec. 4; Tables 1-3.
  - Effect: InterCode SQL: SR 50.68% (ReAct) -> 63.73% at $17.7 -> $3.82 (GPT-3.5); 60.16% -> 69.34% at $147 -> $36.0 (GPT-4). Bash: 32.5% -> 36.0%. ALFWorld: 55.5% -> 83.3% at $6.6 -> $2.6, vs 67.7% for a 3-agent ALFChat.
  - Risks: Effect is combined with the state-specific instructions (P); the state machine must be designed by hand per task.
- **P**, tested: State-specific instructions that encode the expert workflow (Observe -> Solve -> Verify; Plan -> Pick -> Process -> Put). *StateFlow (Wu et al. 2024)*, Sec. 3.3; Sec. 4.
  - Effect: Same combined result as above; ablations of single states cost 1.5-5.9 SR points on SQL.
  - Risks: Tells the model how to do the task (strategy); single-agent tasks, not team play.
- **H**, tested: Task ledger (given/verified facts, facts to look up or derive, educated guesses, plan) kept by the Orchestrator and updated at each replanning. *Magentic-One (Fourney et al. 2024)*, Sec. 4.1 Outer Loop.
  - Effect: Only in the whole-Orchestrator ablation (-31% GAIA validation).
  - Risks: Maintained by an LLM; not separately ablated.

### Asks or guesses against answers already received

`inconsistent_with_received_answers`. Maps to: `lost_history`.

The asker poses questions or makes guesses that contradict yes/no answers it already got earlier in the exchange.

**Sources**

- *Zhang, Lu & Jaitly 2024, Probing the Multi-turn Planning Capabilities of LLMs via 20 Question Games (ACL 2024)*, Sec. 4, Table 2 ('Inconsistency'). <https://aclanthology.org/2024.acl-long.82/> (read via arXiv 2310.01468 HTML)
  - Evidence: Observation of game logs (two-party game).
  - Numbers: None beyond examples.

**Fixes:** none proposed or tested in the papers read.

### Answering agent gives wrong yes/no answers

`noisy_binary_answerer`. Maps to: `false_claim`.

The agent that answers yes/no questions is sometimes wrong, and giving it the whole dialogue history made it less accurate.

**Sources**

- *Zhang, Lu & Jaitly 2024, Probing the Multi-turn Planning Capabilities of LLMs via 20 Question Games (ACL 2024)*, Sec. 3 footnote 2; Sec. 3.1 Judge. <https://aclanthology.org/2024.acl-long.82/> (read via arXiv 2310.01468 HTML)
  - Evidence: Human annotation of 300 judge responses per dataset; informal experiment on history.
  - Numbers: Judge (GPT-3.5, T=0.2) error rate 3.07% (Things) and 2.95% (Celebrities). Footnote: including the full dialogue history 'negatively impacts accuracy' (no number).

**Fixes**

- **H**, tested: Give the answerer only the hidden fact and the current question, not the dialogue history; low temperature (0.2). *Zhang, Lu & Jaitly 2024, Probing the Multi-turn Planning Capabilities of LLMs via 20 Question Games (ACL 2024)*, Sec. 3 footnote 2; Sec. 3.1.
  - Effect: Reported as more accurate than with full history; no numbers given.

### Clings to its own earlier wrong attempt

`over_reliance_on_own_earlier_attempts`. Maps to: **new**.

Once the model has produced an answer or drawn an inference, it keeps building on it and fails to drop assumptions that later information contradicts, so answers grow bloated or stay in the wrong place.

**Sources**

- *Laban, Hayashi, Zhou & Neville 2025, LLMs Get Lost In Multi-Turn Conversation*, Appendix F.2, Fig. 9. <https://arxiv.org/abs/2505.06120>
  - Evidence: Observational analysis of the simulation logs.
  - Numbers: Final answer attempts in Sharded runs are 20-300% longer than Full/Concat answers; even correct solutions are longer (Code 850 vs 668 characters, +27%; SQL 129 vs 113, +14%).
- *Zhang, Lu & Jaitly 2024, Probing the Multi-turn Planning Capabilities of LLMs via 20 Question Games (ACL 2024)*, Appendix L, Tables 13-14; Sec. 4 (absorbing state of self-reinforced patterns). <https://aclanthology.org/2024.acl-long.82/> (read via arXiv 2310.01468 HTML)
  - Evidence: Case study of game logs (two-party game).
  - Numbers: GPT-4 failed 'yoga mat' in all 5 runs: it always asked 'Is it made of plastic?', then excluded the yoga mat by stereotype and kept only plastic items in its top guesses for all later turns.

**Fixes**

- **H**, proposed, not tested: Restart with a consolidated instruction instead of continuing the conversation. *Laban, Hayashi, Zhou & Neville 2025, LLMs Get Lost In Multi-Turn Conversation*, Sec. 7.4.
  - Effect: Recommended to users; Concat (consolidated single turn) scores 95.1% of Full, but restarting itself was not tested.
  - Risks: Cumbersome; a patch rather than a principled fix.

---

## Memory and long context

### Forgets earlier events or agreements over long episodes

`long_horizon_memory_loss`. Maps to: `lost_history`.

With limited context or dialogue buffers, or long unstructured exchanges, agents lose what happened or was agreed and revert to earlier states, giving wrong or repeated instructions.

**Sources**

- *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, App Table 7; Sec 5. <https://arxiv.org/abs/2504.17950>
  - Evidence: Prompt ablation on crafting (llama3.3-70b); qualitative construction analysis.
  - Numbers: Success 36% with goal-oriented memory summaries vs 12% without. Undoing of prior work grows 'as the number of things an agent needs to remember due to longer horizons increases'.
- *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 5.4, Fig 4(c). <https://arxiv.org/abs/2307.02485>
  - Evidence: Ablation.
  - Numbers: Without the Memory Module steps to finish nearly double (values in figure).
- *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, App F.3. <https://arxiv.org/abs/2403.12482>
  - Evidence: Qualitative.
  - Numbers: Leader forgets events because of hallucination and the 12-message dialogue history buffer and gives repetitious or wrong orders.
- *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Sec 1; Sec 4.2. <https://arxiv.org/abs/2309.09971>
  - Evidence: Design limitation.
  - Numbers: Entire history cannot fit in context; a fixed-horizon history is used; authors list context length as a bottleneck.
- *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 FC1; App. A.1; App. N.12 (HyperAgent switches from lightgbm to scikit-learn, then returns to lightgbm as if the later turns did not exist). <https://arxiv.org/abs/2503.13657>
  - Evidence: Grounded-theory annotation of 150 traces by 6 experts (kappa 0.88), then o1 LLM-judge annotation of 1642 traces from 7 MAS frameworks (judge vs human kappa 0.77; out-of-domain human IAA kappa 0.79).
  - Numbers: 2.80% of annotated failures (Fig. 1). Open-source models (App. I, Table 6, occurrences per 100 traces; Qwen2.5-Coder-32B ChatDev/MetaGPT, CodeLlama-7B ChatDev/MetaGPT): 1/0/46/23. Occurrence in successful vs failed runs (App. J.1, Table 7, %): ChatDev 0.0 success vs 5.0 fail; MetaGPT 0.0 vs 5.6.
- *Wang et al. 2025, TalkHier (arXiv:2502.11098)*, Sec. 1 challenge 1 'Disorganized communication in text form'; Sec. 2 'Communication in LLM-MA'. <https://arxiv.org/abs/2502.11098>
  - Evidence: Authors' claim citing prior work; tested indirectly by ablating the structured protocol (MMLU subsets, GPT-4o backbone).
  - Numbers: Replacing the structured protocol with normal text communication: average accuracy 87.21 -> 84.43 (Table 3).

**Fixes**

- **H**, tested: Goal-oriented summarization of past interactions every 15 steps, inserted into the prompt as 'Summarized memory'. *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, App Table 7; App 7.1.
  - Effect: Crafting success 36% vs 12% without memory (llama3.3-70b).
  - Risks: Summaries can carry stale or wrong beliefs (see App 10.2 memory: 'need sugar cane ... from Jill_0').
- **H**, tested: Structured semantic + episodic memory (last K actions, last D dialogues) rendered into the prompt by templates. *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 4.3; App A.2; Fig 4(c).
  - Effect: Removing it nearly doubles steps.
  - Risks: Truncation to last K/D items.
- **H**, proposed, not tested: Fixed-horizon state-action history in the prompt. *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Sec 4.2.
  - Effect: Not ablated.
  - Risks: Older context lost.
- **H**, proposed, not tested: Structural (G.2): memory and state management for multi-agent interaction, e.g. OS-style context management (MemGPT) or a structured, replayable action log ('tape', TapeAgents). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.2.
  - Effect: Not tested; proposed to 'enhance context understanding and reduce ambiguity in communication'.
  - Risks: Most existing work is single-agent (App. G.2).
- **H**, proposed, not tested: Tactical (Table 4, FC1): conversation-pattern design and explicit termination conditions; modular, simple, well-defined agents instead of multitasked ones. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Not tested by MAST (cited prior work).
  - Risks: Inconsistent effectiveness of tactical fixes (App. G.1).
- **H**, tested: Context-rich structured message: every message carries three fields (message/instructions, background, intermediate output), filled by the LLM via role prompt templates. *Wang et al. 2025, TalkHier (arXiv:2502.11098)*, Sec. 3.2; Fig. 4; Tables 3-4.
  - Effect: Full TalkHier 87.21 avg vs text protocol 84.43; w/o intermediate output 82.55; w/o background 78.30; w/o both 82.25 (Moral Scenario, College Physics, Machine Learning).
  - Risks: High API cost (36k-65k tokens per task). Implemented as a prompt template that asks for fields, not a strategy.
- **H**, proposed, not tested: Agent-specific independent memory persisting across sessions. *Wang et al. 2025, TalkHier (arXiv:2502.11098)*, Sec. 3.1 'Agent-Specific Memory'.
  - Effect: Not ablated separately (authors attribute part of Table 3 results to it).

### Long-horizon context neglect produces rule-violating actions

`context_neglect_invalid_actions`. Maps to: `lost_history`, `untested_belief`.

Agents output actions that break task rules they were given (moving to non-adjacent rooms, using tools they do not hold) because the relevant facts sit far back in the prompt, away from the planning question.

**Sources**

- *Li et al. 2023, Theory of Mind for Multi-Agent Collaboration via LLMs (EMNLP 2023)*, Sec. 6.4.1 'Long-horizon contexts'; Table 1 (valid action %). <https://arxiv.org/abs/2310.10701>
  - Evidence: Controlled comparison of 3-agent teams (ChatGPT, GPT-4, GPT-4+Belief; 3 trials each, temperature 0) plus qualitative trace inspection (Fig. 2 upper-left).
  - Numbers: Valid actions: ChatGPT 62.5%, GPT-4 71.8%, GPT-4+Belief 86.1%. ChatGPT team never finished (score 43 +/- 4.7 of 90, hit 30-round limit). Memory kept = rules + last two rounds (4096 tokens).

**Fixes**

- **P**, tested: Explicit belief state: agent is prompted to rewrite a textual belief state (room connectivity, bomb intel, tool inventory, teammate locations) after each observation, kept in the interaction history (zero-shot update rules, initial template given). *Li et al. 2023, Theory of Mind for Multi-Agent Collaboration via LLMs (EMNLP 2023)*, Sec. 4.2; Sec. 6.4.1-6.4.2; Table 1; Appendix A.2.
  - Effect: GPT-4+Belief vs GPT-4: invalid actions down 50.7%, rounds to completion 28.3 -> 12.3 (team efficiency +130%), valid actions 71.8% -> 86.1%. Still slower than MAPPO (11.0) and CBS planner (6.0).
  - Risks: Belief is LLM-written, so it can itself be wrong (paper does not measure belief accuracy directly). A harness-maintained state would be the H analogue but was not tested.
- **H**, proposed, not tested: Rule-based environment error feedback: the text interface returns templated messages for invalid actions (e.g. 'You can not directly move to Room X because it is not adjacent...', 'You do not have Tool X. Consider asking your teammates who have this tool'). *Li et al. 2023, Theory of Mind for Multi-Agent Collaboration via LLMs (EMNLP 2023)*, Sec. 3.2; Appendix B.
  - Effect: Present in all LLM conditions; not ablated.
  - Risks: Some messages also suggest a strategy ('Consider asking your teammates'), which is P-like.

### Collaboration quality decays with step position in long tasks

`sequential_step_degradation`. Maps to: **new**.

Identical collaborative actions succeed when they come first in the workflow but fail more often later; the decay persists even with explicit step-to-action recipes, which the authors attribute to a bias toward sequence starts and poor context maintenance over long chains.

**Sources**

- *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Sec. 5.3.4 'Collaboration Capabilities Degradation'; Appendix C.4.1-C.4.3; Fig. 9(a)-(c). <https://arxiv.org/abs/2502.20073>
  - Evidence: Controlled probes: reformulated recipes (C.4.2) and reordered recipes moving later actions to Step 1 (C.4.3), GPT-4o and Llama-3.1-70B.
  - Numbers: All models reliable on the first collaborative action, then decline; moving later actions to Step 1 makes them perform comparably to the original Step 1 and the decline 'largely disappeared' (values in Fig. 9 only).

**Fixes**

- **P**, tested: Reorder the workflow so the critical collaborative action is first (diagnostic manipulation). *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Appendix C.4.3; Listing 6.
  - Effect: Previously degraded actions recover to original Step-1 performance.
  - Risks: Diagnostic only; not a general fix for multi-step tasks.
- **H**, proposed, not tested: Collaborative memory and experience abstraction: memory that abstracts past collaborations into reusable strategies rather than raw trajectory logs. *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Sec. 5.3.3; Sec. 5.4.
  - Effect: Proposed only.

### No learning carried across attempts or tasks

`no_cross_episode_learning`. Maps to: **new**.

What a team learns by trial and error within one attempt or task is discarded or stored only as raw trajectories, so recurring sub-tasks are rediscovered with the same errors.

**Sources**

- *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Sec. 5.3.3; Appendix A.3.1 'Memory and Reflection'; Limitations. <https://arxiv.org/abs/2502.20073>
  - Evidence: Interpretation of LLM vs human comparison (no direct ablation).
  - Numbers: Humans stable across levels; LLMs degrade (Table 2, Fig. 4).
- *Hong et al. 2024, MetaGPT (ICLR 2024)*, Appendix A.1 'Self-Improvement Mechanisms'. <https://arxiv.org/abs/2308.00352>
  - Evidence: Stated limitation.
  - Numbers: None.
- *Magentic-One (Fourney et al. 2024)*, Sec. 6.2 Limitations, 'Limited learning'. <https://arxiv.org/abs/2411.04468>
  - Evidence: Observation on WebArena runs.
  - Numbers: No numbers; described as 'highly prone to error' and costly.

**Fixes**

- **H**, proposed, not tested: Collaborative memory and experience abstraction. *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Sec. 5.4.
  - Effect: Proposed only.
- **H**, proposed, not tested: Handover feedback: before each new project every agent summarises feedback from past projects into long-term memory and rewrites its own constraint prompt. *Hong et al. 2024, MetaGPT (ICLR 2024)*, Appendix A.1.
  - Effect: Initial implementation described; no results reported.
  - Risks: Only modifies role constraints, not communication interfaces. Labelled H here as a memory mechanism (the agent summarises its own feedback; no strategy is supplied by the designers).
- **H**, proposed, not tested: Long-term memory across tasks. *Magentic-One (Fourney et al. 2024)*, Sec. 6.2.
  - Effect: Proposed only.
- **H**, tested: Reflexion on top of the executor: after a failed trial the model writes a reflection that is stored and given to the next trial of the same task. *StateFlow (Wu et al. 2024)*, Sec. 4.2 'Integration with Reflexion', Fig. 6.
  - Effect: ALFWorld over 6 iterations: StateFlow+Reflexion 84% -> 94.8% (total cost $2.9 -> $8.6); ReAct+Reflexion 55.2% -> 74.6% ($7.1 -> $27.9).
  - Risks: Needs repeated trials of the same task; roughly triples cost; reflections are self-generated text.

### Private reasoning and public chat mixed in one context

`context_pollution_shared_context`. Maps to: **new**.

Keeping free-form reflections, conversation history and coordination signals in the same context as execution state pollutes the agent's working memory and invites hallucinated state.

**Sources**

- *Jian et al. 2026, Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft (preprint)*, Sec. 3.2; Sec. 4.6 'Impact of Partitioned Architecture'; Table 4. <https://arxiv.org/abs/2604.18975>
  - Evidence: Ablation on custom MindCraft dataset.
  - Numbers: Without partition: TSR 27.1% vs 32.8% full; messages 42 vs 11; CS 158 vs 134; ECR 72.4% vs 81.3%.

**Fixes**

- **H**, tested: Partitioned information architecture: compact private execution state (inventory, active subtask/unfinished requirements, position/work zone, blocker/recovery/cooldown, verified short history) updated only at critical events from system-verified outcomes; separate public coordination board with protocol records only; channel closed by default. *Jian et al. 2026, Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft (preprint)*, Sec. 3.2; Appendix A.3.2, Table 6; Table 4.
  - Effect: Removing it: TSR 32.8% -> 27.1%, messages 11 -> 42. Partition alone without gating: TSR 23.3% vs base 21.5%.
  - Risks: Withholds teammates' hidden inventories and dialogue history from each agent's context; most of the gain needs the gate too.

### Conversation reset

`conversation_reset`. Maps to: `lost_history`.

A dialogue is restarted without reason, losing the context and progress made so far (MAST FM-2.1).

**Sources**

- *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 FC2; App. A.2; App. N.1 (HyperAgent). <https://arxiv.org/abs/2503.13657>
  - Evidence: Grounded-theory annotation of 150 traces by 6 experts (kappa 0.88), then o1 LLM-judge annotation of 1642 traces from 7 MAS frameworks (judge vs human kappa 0.77; out-of-domain human IAA kappa 0.79).
  - Numbers: 2.20% of annotated failures (Fig. 1). Open-source models (App. I, Table 6, occurrences per 100 traces; Qwen2.5-Coder-32B ChatDev/MetaGPT, CodeLlama-7B ChatDev/MetaGPT): 2/0/50/9. Occurrence in successful vs failed runs (App. J.1, Table 7, %): ChatDev 0.0 vs 5.0; MetaGPT 0.0 vs 5.6.

**Fixes**

- **H**, proposed, not tested: Structural (G.2): memory and state management for multi-agent interaction, e.g. OS-style context management (MemGPT) or a structured, replayable action log ('tape', TapeAgents). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.2.
  - Effect: Not tested; proposed to 'enhance context understanding and reduce ambiguity in communication'.
  - Risks: Most existing work is single-agent (App. G.2).
- **H**, proposed, not tested: Tactical (Table 4, FC2): cross-verification (several agents propose solutions and cross-check, peer-review simulation, majority voting or resampling until verified), conversation-pattern design, modular agent design. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Not tested by MAST (cited prior work).
  - Risks: 'These seemingly straightforward solutions often prove inconsistent' (App. G.1); extra LLM calls.
- **H**, proposed, not tested: Structural (G.2): standardized communication protocol in which messages state intentions and parameters explicitly, enabling formal coherence checks during and after interactions (also cites learned selective/attentional communication). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 Insight 2, App. G.2, Table 4.
  - Effect: Not tested. Insight 2 warns that context- or protocol-focused fixes (e.g. MCP, A2A message standards) are 'often insufficient' for FC2, since FC2 failures occur even between agents of one framework talking in natural language.
  - Risks: Insufficient on its own per Insight 2.

### Assumes earlier code definitions still exist

`assumes_code_state_persists`. Maps to: `invented_api`, `lost_history`.

The coding agent calls functions it defined in an earlier, separate program, but each request runs as a new standalone program, so those definitions are gone.

**Sources**

- *Magentic-One (Fourney et al. 2024)*, Sec. 6.2 Limitations, 'Limited coding capabilities'. <https://arxiv.org/abs/2411.04468>
  - Evidence: Observation from logs (no count).
  - Numbers: No frequency reported.

**Fixes**

- **H**, proposed, not tested: Notebook-style execution where later code is added as cells to a persistent session. *Magentic-One (Fourney et al. 2024)*, Sec. 6.2.
  - Effect: Not tested (supported by AutoGen, suggested for future work).

### No persistent common ground

`no_persistent_common_ground`. Maps to: `lost_history`.

Agents lack a shared, lasting understanding of the task goal, the environment state, role expectations and conventions, so each message is read against a different picture.

**Sources**

- *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 4.3 (footnote 3 defines consensus as shared understanding of objectives, environment state, role expectations, conventions); Table 1. <https://aclanthology.org/2026.findings-emnlp.332/>
  - Evidence: Survey synthesis; consensus building tested in the matched comparison.
  - Numbers: See fix effect.

**Fixes**

- **P**, tested: Contextual consensus building: accumulate shared consensus over multiple rounds (BCCS calibrates beliefs to stabilize consensus). *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026) (testing BCCS, Deng et al. 2026)*, Sec. 4.3; Tables 2-3.
  - Effect: Highest Collab-Overcooked score but not the best on Minecraft. Matched comparison, Tables 2-3 (Collab-Overcooked levels 3-4 and MultiAgentBench Minecraft; backbones DeepSeek-v4-flash / Qwen3.7-max): AutoForm (structured) Collab-Overcooked 55.9 / 48.7 at 1.0x tokens, Minecraft 32.4 / 29.6 at 1.0x; EoT (thought exchange) 83.0 / 72.9 at 11.2x / 10.8x, Minecraft 46.9 / 43.2 at 15.3x / 18.9x; BCCS (consensus building) 86.2 / 76.1 at 48.5x / 51.7x, Minecraft 44.6 / 43.8 at 66.1x / 91.1x.
  - Risks: Highest overhead (43.8x-91.1x tokens); consensus is implicit and hard for humans to inspect, verify or correct; biases introduced early may persist. The survey does not describe how BCCS is implemented, so the H/P label is uncertain.
- **H**, proposed, not tested: Memory accumulation: agents keep memories of interactions and infer partners' intentions from memory and received messages. *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026) (citing Park et al. 2023, Zhang et al. 2024a, Qian et al. 2024)*, Sec. 4.3.
  - Effect: Not tested in the survey.
  - Risks: High overhead; errors or biases may persist (Table 7).
- **H**, proposed, not tested: Artifact-mediated coordination: externalize shared semantics into persistent, jointly accessible objects (shared message pool in MetaGPT/KGMAF; hypergraph exposing each agent only to relevant artifacts in AutoData; staged compression in NexusSum). *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026) (citing MetaGPT, KGMAF, AutoData, NexusSum)*, Sec. 4.3.
  - Effect: Not tested in the survey; AutoData reported as reducing context contamination (claim relayed by survey).
  - Risks: Substantial communication overhead; hard for humans to inspect.
- **H**, proposed, not tested: Intent-alignment check on shared messages so misinterpretations do not propagate (RTADev). *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026) (citing Liu et al. 2025)*, Sec. 4.3; Table 7.
  - Effect: Not tested in the survey.

### Gets lost when information arrives over several turns

`lost_in_multi_turn_conversation`. Maps to: `lost_history`.

When the needed information is spread over several turns instead of given at once, models perform much worse, mostly because runs become unreliable: a wrong turn early is not recovered.

**Sources**

- *Laban, Hayashi, Zhou & Neville 2025, LLMs Get Lost In Multi-Turn Conversation*, Sec. 6.1 Table 1; Sec. 6.2 Fig. 6b; Sec. 6.3 Fig. 6c (gradual sharding). <https://arxiv.org/abs/2505.06120>
  - Evidence: Large controlled simulation: 15 LLMs, 6 generation tasks, 600 instructions, 10 runs each, >200,000 conversations; user simulated by an LLM (two-party, not a team). Manual check: simulator errors in <5% of conversations, disfavouring the assistant in <2%.
  - Numbers: Average drop Full -> Sharded 39% (about 90% -> 65%); aptitude -16%, unreliability +112%; ~50-point gap between best and worst run of the same instruction. Occurs from two shards (two turns) on. Reasoning models (o3, R1) degrade similarly and write 33% longer responses. Episodic translation task showed no drop (BLEU within 10%).

**Fixes**

- **H**, tested: Recap: add a final turn that restates everything said so far. *Laban, Hayashi, Zhou & Neville 2025, LLMs Get Lost In Multi-Turn Conversation*, Sec. 7.1 Table 2; Appendix M.
  - Effect: GPT-4o-mini 50.4 -> 66.5, GPT-4o 59.1 -> 76.6 vs Sharded (Full 86.8 / 93.0).
  - Risks: Unrealistic: requires knowing which turn is last.
- **H**, tested: Snowball: every turn restates all previously given information plus the new piece. *Laban, Hayashi, Zhou & Neville 2025, LLMs Get Lost In Multi-Turn Conversation*, Sec. 7.1 Table 2; Appendix M.
  - Effect: GPT-4o-mini 50.4 -> 61.8, GPT-4o 59.1 -> 65.3; recovers 15-20% of the Full-to-Sharded loss.
  - Risks: Still well below Full; grows the context each turn.
- **H**, tested: Consolidate all information into one message (Concat) / start a new conversation with a consolidated summary. *Laban, Hayashi, Zhou & Neville 2025, LLMs Get Lost In Multi-Turn Conversation*, Sec. 6.1 (Concat); Sec. 6.3; Sec. 7.4.
  - Effect: Concat averages 95.1% of Full; gradual sharding: giving everything at once is 'the only effective method to improve reliability'. Restarting a conversation is recommended but not separately tested.
  - Risks: Requires someone to consolidate; cumbersome for users.
- **H**, tested: Lower temperature (assistant and/or user simulator). *Laban, Hayashi, Zhou & Neville 2025, LLMs Get Lost In Multi-Turn Conversation*, Sec. 7.2 Table 3; Appendix L.
  - Effect: Single-turn unreliability falls 50-80% at T=0, but in Sharded GPT-4o-mini does not improve and GPT-4o improves only 15-20%; ~30% unreliability remains at T=0 for both sides.
  - Risks: Ineffective for multi-turn.
- **T**, tested: Use reasoning models (more test-time compute). *Laban, Hayashi, Zhou & Neville 2025, LLMs Get Lost In Multi-Turn Conversation*, Sec. 6.1.
  - Effect: No help: o3 and DeepSeek-R1 degrade like other models.
  - Risks: Longer responses with more assumptions.
- **H**, tested: Structure tasks episodically, so each turn is a self-contained subtask. *Laban, Hayashi, Zhou & Neville 2025, LLMs Get Lost In Multi-Turn Conversation*, Sec. 7.3, Table 4.
  - Effect: Sharded translation (episodic) showed no degradation: GPT-4o-mini BLEU 41.7 / 43.4 / 42.1, GPT-4o 35.9 / 38.5 / 40.9 (Full / Concat / Sharded).
  - Risks: Only applies when the solution is decomposable.
- **T**, proposed, not tested: Train models for multi-turn reliability (target unreliability < 15 at T=1). *Laban, Hayashi, Zhou & Neville 2025, LLMs Get Lost In Multi-Turn Conversation*, Sec. 7.2.
  - Effect: Call to model builders.

### Ignores information from the middle of the conversation

`loss_in_middle_turns`. Maps to: `lost_history`, `ignored_input`.

As a conversation grows, the model draws mostly on the first and latest turns and neglects what was said in between.

**Sources**

- *Laban, Hayashi, Zhou & Neville 2025, LLMs Get Lost In Multi-Turn Conversation*, Appendix F.3, Fig. 10 (summary task citations). <https://arxiv.org/abs/2505.06120>
  - Evidence: Observational analysis averaged over 15 models.
  - Numbers: In 8th-turn summaries, 20% of citations point to documents from turn 8 vs 8% to documents from turns 2 and 3; at turn 2 the split is about even (48% / 49%); ~4% of citations are hallucinated. Stronger models show a smaller effect.

**Fixes**

- **H**, tested: Snowball / Recap restatement of earlier information (see lost_in_multi_turn_conversation). *Laban, Hayashi, Zhou & Neville 2025, LLMs Get Lost In Multi-Turn Conversation*, Sec. 7.1.
  - Effect: Partial recovery of overall performance (not measured on citation pattern).
  - Risks: See above.

---

## Verification, feedback and termination

### Repeats failed or completed steps (loops)

`step_repetition`. Maps to: `step_repetition`, `futile_search`.

An agent redoes steps that already succeeded, or keeps repeating an action, search or question that is not working instead of changing approach; worse when failed actions are not reported back.

**Sources**

- *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Sec 6.1 'Study on the Prompt Components', Table 7. <https://arxiv.org/abs/2309.09971>
  - Evidence: Controlled ablation with replay of action sequences (GPT-4, level 3, 2 agents).
  - Numbers: CoS 0.764 with feedback vs 0.311 without; replays show the dispatcher 'tends to repeat mistakes and gets stuck in specific states for prolonged durations'.
- *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 FC1; Sec. 5.1 (OpenManus and HyperAgent profiles, Fig. 4); App. A.1; App. N.1 (HyperAgent Planner repeats the same thought). <https://arxiv.org/abs/2503.13657>
  - Evidence: Grounded-theory annotation of 150 traces by 6 experts (kappa 0.88), then o1 LLM-judge annotation of 1642 traces from 7 MAS frameworks (judge vs human kappa 0.77; out-of-domain human IAA kappa 0.79).
  - Numbers: 15.7% of annotated failures, the most frequent mode (Fig. 1). Dominant mode for OpenManus and HyperAgent (Sec. 5.1). Open-source models (App. I, Table 6, occurrences per 100 traces; Qwen2.5-Coder-32B ChatDev/MetaGPT, CodeLlama-7B ChatDev/MetaGPT): 96/35/97/99. Occurrence in successful vs failed runs (App. J.1, Table 7, %): ChatDev 20.0 vs 20.0; MetaGPT 16.7 vs 22.2 (also common in successful runs).
- *Magentic-One (Fourney et al. 2024)*, Sec. 5.4 Error Analysis; Fig. 4a/4b; Appendix C code 'persistent-inefficient-actions'. <https://arxiv.org/abs/2411.04468>
  - Evidence: LLM-automated qualitative coding: GPT-4o wrote a root-cause postmortem per task log, assigned codes, and iteratively clustered them (bootstrapped on 200 random logs, then applied to all validation logs of GAIA, AssistantBench and WebArena, both Magentic-One versions). No human agreement check reported.
  - Numbers: Most frequent error code, about 0.81 (Fig. 4a x-axis is 'Avg. of Percentage of benchmarks'; the value given here is read from the bar length in the PDF vector graphic, it is not printed in the paper); present in every benchmark in the Fig. 4b heatmap. Examples: WebSurfer kept failing searches with no query change; the Orchestrator commanded agents to use a flawed path repeatedly; agents clicked the same page sections repeatedly.
- *StateFlow (Wu et al. 2024)*, Sec. 4.2 'Results and analysis'; Appendix B.2, Table 8. <https://arxiv.org/abs/2403.11322>
  - Evidence: Manual classification of failed ALFWorld tasks (GPT-3.5, one attempt) by the state they ended in.
  - Numbers: 15 of 21 failed tasks ended in the Pick state (the text says 23 failed tasks were analysed); 'gets stuck in loops between two locations' is one of three named causes (per-cause counts not given).
- *Zhang, Lu & Jaitly 2024, Probing the Multi-turn Planning Capabilities of LLMs via 20 Question Games (ACL 2024)*, Sec. 4, Table 2 ('Redundancy'); Appendix H Table 10. <https://aclanthology.org/2024.acl-long.82/> (read via arXiv 2310.01468 HTML)
  - Evidence: Observation of game logs (two-party game).
  - Numbers: None beyond examples.

**Fixes**

- **H**, tested: Natural-language environment feedback on successes and rule violations (e.g. 'collect finish', 'agent ids cannot be the same'). *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Sec 4.1-4.2; Table 7.
  - Effect: CoS 0.311 -> 0.764 (level 3, 2 agents) when feedback is present.
- **H**, proposed, not tested: Tactical (Table 4, FC1): conversation-pattern design and explicit termination conditions; modular, simple, well-defined agents instead of multitasked ones. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Not tested by MAST (cited prior work).
  - Risks: Inconsistent effectiveness of tactical fixes (App. G.1).
- **P**, proposed, not tested: Tactical (Table 4, FC1): clear role/task definitions in prompts, encourage further discussion, add a self-verification step (restate solution, check conditions, test for errors). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Not tested as stand-alone; bundled versions tested in the case studies (see AG2/ChatDev prompt interventions).
  - Risks: Self-verification 'may miss flaws, rely on vague conditions, or be impractical'; tactical fixes 'often prove inconsistent' (App. G.1).
- **H**, proposed, not tested: Structural (G.2): memory and state management for multi-agent interaction, e.g. OS-style context management (MemGPT) or a structured, replayable action log ('tape', TapeAgents). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.2.
  - Effect: Not tested; proposed to 'enhance context understanding and reduce ambiguity in communication'.
  - Risks: Most existing work is single-agent (App. G.2).
- **H**, proposed, not tested: Structural (Table 4, FC1): comprehensive verification and confidence quantification. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.2, Table 4.
  - Effect: Not tested; proposed as open research.
  - Risks: Universal verification is hard to build; domain-specific (App. G.2).
- **H**, tested: Progress ledger with self-check and stall counter: on every step the Orchestrator answers 'is the request satisfied', 'is the team looping', 'is progress being made'; a stall counter rises on loops or no progress and, above 2, forces an exit to the outer loop: reflect, update the task ledger (facts, guesses, plan) and replan; all agents' contexts are cleared after each plan update. *Magentic-One (Fourney et al. 2024)*, Sec. 4.1 (Inner/Outer loop); ablation Sec. 5.3, Fig. 3a.
  - Effect: Not ablated on its own. Replacing the whole Orchestrator with AutoGen GroupChat (no ledgers, planning, progress tracking, loop detection or explicit instructions) lowered GAIA validation performance by 31%.
  - Risks: Booleans are LLM self-assessments by a coordinator; the ablation removes planning and instructions too, so the share due to loop detection is unknown; persistent-inefficient-actions was still the most frequent error code with the ledger in place; adds LLM calls (dozens per task, Sec. 6.2). Implemented as prompts to an added coordinator LLM.
- **H**, tested: Grounding agent triggered by repetition (ALFChat 3-agent, from AutoGen): when the acting agent outputs the same action three times in a row, a third agent injects commonsense facts. *StateFlow (Wu et al. 2024)*, Sec. 4.2 Baselines; Table 3 (baseline evaluated in StateFlow).
  - Effect: ALFWorld success 58.2% (ALFChat, 2 agents) -> 67.7% (3 agents with grounding agent); cost $6.9 -> $6.1 (GPT-3.5, avg. of 3 attempts).
  - Risks: Injected facts are LLM-generated; the trigger is a harness rule on repeated identical actions. Still below StateFlow (83.3%).
- **P**, tested: Split the ALFWorld Pick state into separate Find and Take states (finer state machine with its own instructions per phase). *StateFlow (Wu et al. 2024)*, Appendix B.3, Fig. 7/9, Table 8.
  - Effect: Overall ALFWorld success 83.3% -> 88.8% with 15% less cost; the authors attribute the gain mainly to dividing Pick into Find and Take.
  - Risks: Designer-written workflow that tells the model which phase it is in and what to do (strategy); hand-built per task.
- **T**, tested: Behaviour cloning from stronger-model demonstrations. *Zhang, Lu & Jaitly 2024, Probing the Multi-turn Planning Capabilities of LLMs via 20 Question Games (ACL 2024)*, Sec. 5 RQ3.
  - Effect: Authors observe BC 'can effectively mitigate undesirable behavior such as repetition' (no separate number).
  - Risks: See BC risks.

### Deadlock or stalling after a request fails or a critical item is missing

`coordination_deadlock_after_failed_request`. Maps to: `turned_away_resend`, `waiting`, `step_repetition`, `chatter`.

When a teammate cannot supply an item, the baseline keeps re-asking or stalls permanently; on a critical missing item it degenerates into unstructured planning talk and long idling instead of skipping to other work.

**Sources**

- *Jian et al. 2026, Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft (preprint)*, Sec. 4.4 'Robustness in Resource-Constrained Environments'; Sec. 4.7 Cases 2 and 3; Fig. 4; Appendix A.5 Class D. <https://arxiv.org/abs/2604.18975>
  - Evidence: Case studies on custom MindCraft; scripted failure class D (50 episodes: coordination scripted to fail with CANNOT_SUPPLY or timeout).
  - Numbers: Recovery Success Rate baseline MindCraft 58.7% (standard) / 50.2% (custom); VillagerAgent 52.1% / 40.5%. No per-class numbers reported.

**Fixes**

- **H**, tested: Definitive typed replies (CANNOT_SUPPLY) plus history penalty and mandatory per-issue communication cooldown after failure or timeout; public window closes on resolution, timeout or exhausted benefit. *Jian et al. 2026, Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft (preprint)*, Sec. 3.2.2, 3.3.2, 3.4.1, 3.4.3; Appendix A.1 Phase 4.
  - Effect: Bundled: RSR 58.7% -> 84.8% (MindCraft standard), 50.2% -> 78.1% (custom); VillagerAgent 52.1% -> 83.2%, 40.5% -> 76.5%.
  - Risks: Over-weighting the history penalty (w_H=4) under-escalates: TSR 24.2%.
- **P**, proposed, not tested: Deterministic local solver: LOCAL_RECOVER runs an ordered fallback craft -> smelt -> collect -> plan; LOCAL_SKIP bypasses a non-critical blocked node to work on independent subtasks. *Jian et al. 2026, Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft (preprint)*, Sec. 3.4.2-3.4.3.
  - Effect: Not separately ablated (part of every gated variant).
  - Risks: Scripted policy that plays for the agent; not strategy-neutral (labelled P although it is code, not a prompt).

### Does not recognise when to stop

`unaware_of_termination_conditions`. Maps to: **new**.

Agents do not recognise that the task is finished or cannot be finished and keep the interaction going; stripping messages to bare artifacts removes the cues agents use to stop.

**Sources**

- *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 FC1; App. A.1; App. N.2 (AG2); App. J.1. <https://arxiv.org/abs/2503.13657>
  - Evidence: Grounded-theory annotation of 150 traces by 6 experts (kappa 0.88), then o1 LLM-judge annotation of 1642 traces from 7 MAS frameworks (judge vs human kappa 0.77; out-of-domain human IAA kappa 0.79).
  - Numbers: 12.4% of annotated failures (Fig. 1). Appears almost only in failed runs - one of the 'fatal' modes (App. J.1): ChatDev 0.0 success vs 10.0 fail; MetaGPT 0.0 vs 11.1 (Table 7). Open-source models (App. I, Table 6, occurrences per 100 traces; Qwen2.5-Coder-32B ChatDev/MetaGPT, CodeLlama-7B ChatDev/MetaGPT): 94/3/97/76.
- *PACT (Huang et al. 2026)*, Sec. 3.3 'Artifact-only messages...'; Fig. 3. <https://arxiv.org/abs/2606.05304>
  - Evidence: Controlled comparison of message strategies.
  - Numbers: Artifact Only ran more turns than the other strategies in the split-evidence setting (exact counts only in the figure).

**Fixes**

- **P**, tested: AG2 MathChat 'new topology': three agents set by role prompts (Problem Solver without tools, Coder that executes Python, Verifier that must see both solutions, rejects assumed values and is the ONLY agent allowed to terminate). MAST calls it a topology change; the who-may-terminate and turn-order parts are harness-enforceable (H), the role behaviour is prompt text (P). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. H.1, App. L.3-L.6, Table 5.
  - Effect: GSM-Plus vs baseline: GPT-4 84.75 -> 85.50+/-1.18 (not significant, Wilcoxon p=0.4); GPT-4o 84.25 -> 88.83+/-1.51 (p=0.03). Per MAST judge, topology changes reduced failure modes more than prompt changes (App. H.3, Fig. 10).
  - Risks: No gain with GPT-4; 'these strategies are not universal, and their effectiveness varies based on factors such as the underlying LLM' (App. H.1).
- **H**, tested: ChatDev: workflow changed from a DAG to a cyclic graph; the process terminates only when the CTO agent confirms all reviews are satisfied, with a maximum-iteration cutoff (adds a high-level task-objective verification loop). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 (FC3, Insight 3), App. H.2, Table 5.
  - Effect: ProgramDev-v0 task success 25.0 -> 40.6 (+15.6 pts); HumanEval 89.6 -> 91.5, vs original ChatDev; fewer failures across MAST modes, larger reduction than prompt change (App. H.3, Fig. 11).
  - Risks: Needs an iteration cap to avoid infinite loops; absolute success still low (40.6%); more LLM calls.
- **H**, proposed, not tested: Tactical (Table 4, FC1): conversation-pattern design and explicit termination conditions; modular, simple, well-defined agents instead of multitasked ones. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Not tested by MAST (cited prior work).
  - Risks: Inconsistent effectiveness of tactical fixes (App. G.1).
- **H**, tested: End-of-task token: the instructing agent must reply only '<CAMEL_TASK_DONE>' when the task is solved, and never otherwise; the harness ends the chat on that token. *CAMEL: Li et al. 2023 (NeurIPS)*, Sec. 3.2, Sec. 4.1 'Termination Conditions'.
  - Effect: Ablations that changed the prompt (V2, task planner) raised the share of conversations ending with this token (App. J, Fig. 9); no success numbers.
  - Risks: Relies on the agent judging completion correctly.
- **H**, proposed, not tested: PACT action-state record, whose Action field states what is done or still needed. *PACT (Huang et al. 2026)*, Sec. 4.
  - Effect: PACT was tested overall, but its effect on turn count or closure is not reported.

### Premature termination

`premature_termination`. Maps to: `no_verification`, `false_claim`, `trusts_intent_over_result`.

The dialogue or task ends before all needed information was exchanged or the objective met, e.g. an editor agent claims an edit that was never applied and the run ends (MAST FM-3.1).

**Sources**

- *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 FC3; Sec. 5.1 (AppWorld); App. A.3; App. N.13 (HyperAgent Flask bug: 'The editor claimed an edit that was not made'); App. H.2 (ChatDev CPO ends discussion early). <https://arxiv.org/abs/2503.13657>
  - Evidence: Grounded-theory annotation of 150 traces by 6 experts (kappa 0.88), then o1 LLM-judge annotation of 1642 traces from 7 MAS frameworks (judge vs human kappa 0.77; out-of-domain human IAA kappa 0.79).
  - Numbers: 6.20% of annotated failures (Fig. 1). Frequent in AppWorld, attributed to its star topology with no predefined workflow (Sec. 5.1). Open-source models (App. I, Table 6, occurrences per 100 traces; Qwen2.5-Coder-32B ChatDev/MetaGPT, CodeLlama-7B ChatDev/MetaGPT): 1/47/25/26. Occurrence in successful vs failed runs (App. J.1, Table 7, %): ChatDev 0.0 vs 5.0; MetaGPT 0.0 vs 5.6.

**Fixes**

- **P**, tested: ChatDev: refined role-specific system prompts enforcing hierarchy (only superior agents, e.g. the CEO, may finalize/terminate conversations) and a test-engineer prompt told to check edge and special cases. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 1, Sec. 4 (FC1), App. H.2, App. M.2, Table 5.
  - Effect: Same LLM (GPT-4o) and user prompt: ProgramDev-v0 (32 tasks) task success 25.0 -> 34.4 (+9.4 pts); HumanEval 89.6 -> 90.3, vs original ChatDev prompts.
  - Risks: Gains 'do not constitute substantial improvements' (App. H.2); prompt changes less effective than topology change per MAST judge (App. H.3, Fig. 11).
- **H**, tested: ChatDev: workflow changed from a DAG to a cyclic graph; the process terminates only when the CTO agent confirms all reviews are satisfied, with a maximum-iteration cutoff (adds a high-level task-objective verification loop). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 (FC3, Insight 3), App. H.2, Table 5.
  - Effect: ProgramDev-v0 task success 25.0 -> 40.6 (+15.6 pts); HumanEval 89.6 -> 91.5, vs original ChatDev; fewer failures across MAST modes, larger reduction than prompt change (App. H.3, Fig. 11).
  - Risks: Needs an iteration cap to avoid infinite loops; absolute success still low (40.6%); more LLM calls.
- **P**, tested: AG2 MathChat 'new topology': three agents set by role prompts (Problem Solver without tools, Coder that executes Python, Verifier that must see both solutions, rejects assumed values and is the ONLY agent allowed to terminate). MAST calls it a topology change; the who-may-terminate and turn-order parts are harness-enforceable (H), the role behaviour is prompt text (P). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. H.1, App. L.3-L.6, Table 5.
  - Effect: GSM-Plus vs baseline: GPT-4 84.75 -> 85.50+/-1.18 (not significant, Wilcoxon p=0.4); GPT-4o 84.25 -> 88.83+/-1.51 (p=0.03). Per MAST judge, topology changes reduced failure modes more than prompt changes (App. H.3, Fig. 10).
  - Risks: No gain with GPT-4; 'these strategies are not universal, and their effectiveness varies based on factors such as the underlying LLM' (App. H.1).
- **H**, tested: Structural (Insight 3, G.2): multi-level verification - check low-level correctness AND the high-level task objective, use external knowledge, collect test output throughout generation, generate unit tests; domain-specific verifiers (symbolic validation, certified data checks). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 Insight 3, App. G.2, Table 4.
  - Effect: High-level objective verification step in ChatDev: +15.6 pts task success on ProgramDev (25.0 -> 40.6) (Sec. 4, App. H.2). Other parts untested.
  - Risks: A universal verification mechanism is hard; covering all edge cases is hard even for experts (App. G.2).
- **H**, proposed, not tested: Tactical (Table 4, FC1): conversation-pattern design and explicit termination conditions; modular, simple, well-defined agents instead of multitasked ones. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Not tested by MAST (cited prior work).
  - Risks: Inconsistent effectiveness of tactical fixes (App. G.1).

### No or superficial verification before completion

`no_or_incomplete_verification`. Maps to: `no_verification`.

Outputs are not checked or only superficially, and tasks are declared done without checking the completion criteria, so errors propagate.

**Sources**

- *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 FC3 and Insight 3; App. A.3; App. N.5, N.6, N.7 (AG2); App. G.2; App. F. <https://arxiv.org/abs/2503.13657>
  - Evidence: Grounded-theory annotation of 150 traces by 6 experts (kappa 0.88), then o1 LLM-judge annotation of 1642 traces from 7 MAS frameworks (judge vs human kappa 0.77; out-of-domain human IAA kappa 0.79).
  - Numbers: 8.20% of annotated failures (Fig. 1). Systems with explicit verifiers (MetaGPT, ChatDev) show fewer total failures, but a verifier is 'not a silver bullet'; verifiers did only superficial checks 'despite being prompted to perform thorough verification' (Sec. 4). MetaGPT had 1.56x more FC3 failures than ChatDev (Sec. 5.1, App. F). Non-fatal: frequent in successful runs too (App. J.1): ChatDev 10.0 vs 10.0, MetaGPT 16.7 success vs 5.6 fail (Table 7). Open-source models (App. I, Table 6, occurrences per 100 traces; Qwen2.5-Coder-32B ChatDev/MetaGPT, CodeLlama-7B ChatDev/MetaGPT): 16/51/67/55.
- *Magentic-One (Fourney et al. 2024)*, Sec. 5.4; Fig. 4a/4b; Appendix C code 'insufficient-verification-steps'. <https://arxiv.org/abs/2411.04468>
  - Evidence: LLM-automated qualitative coding: GPT-4o wrote a root-cause postmortem per task log, assigned codes, and iteratively clustered them (bootstrapped on 200 random logs, then applied to all validation logs of GAIA, AssistantBench and WebArena, both Magentic-One versions). No human agreement check reported.
  - Numbers: Second most frequent code, about 0.75 (Fig. 4a x-axis is 'Avg. of Percentage of benchmarks'; the value given here is read from the bar length in the PDF vector graphic, it is not printed in the paper); present in all benchmarks. Example: 'An orchestrator concluded a task although necessary criteria were unverified.'.
- *StateFlow (Wu et al. 2024)*, Sec. 4.1 'Ablation of States', Fig. 4 table. <https://arxiv.org/abs/2403.11322>
  - Evidence: Controlled ablation on InterCode SQL (GPT-3.5) removing the Verify state.
  - Numbers: With Verify: SR 63.73%; without (No_Verify): 62.28%.

**Fixes**

- **H**, tested: ChatDev: workflow changed from a DAG to a cyclic graph; the process terminates only when the CTO agent confirms all reviews are satisfied, with a maximum-iteration cutoff (adds a high-level task-objective verification loop). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 (FC3, Insight 3), App. H.2, Table 5.
  - Effect: ProgramDev-v0 task success 25.0 -> 40.6 (+15.6 pts); HumanEval 89.6 -> 91.5, vs original ChatDev; fewer failures across MAST modes, larger reduction than prompt change (App. H.3, Fig. 11).
  - Risks: Needs an iteration cap to avoid infinite loops; absolute success still low (40.6%); more LLM calls.
- **P**, tested: AG2 MathChat: restructured prompt (explicit solution approaches, rule to return None when data is missing, mandatory VERIFICATION section before the final answer). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. H.1, App. L.2, Table 5.
  - Effect: GSM-Plus accuracy (200 problems, 6 repetitions) vs original prompt: GPT-4 84.75+/-1.94 -> 89.75+/-1.44 (reported as significant); GPT-4o 84.25+/-1.86 -> 89.00+/-1.38 (Wilcoxon p=0.03). MAST LLM-judge shows fewer failures across modes (Fig. 10).
  - Risks: Effect depends on the base LLM; self-verification 'may miss flaws, rely on vague conditions, or be impractical' (App. G.1); not all failure modes removed (Sec. 5.3).
- **H**, tested: Structural (Insight 3, G.2): multi-level verification - check low-level correctness AND the high-level task objective, use external knowledge, collect test output throughout generation, generate unit tests; domain-specific verifiers (symbolic validation, certified data checks). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 Insight 3, App. G.2, Table 4.
  - Effect: High-level objective verification step in ChatDev: +15.6 pts task success on ProgramDev (25.0 -> 40.6) (Sec. 4, App. H.2). Other parts untested.
  - Risks: A universal verification mechanism is hard; covering all edge cases is hard even for experts (App. G.2).
- **H**, proposed, not tested: Tactical (Table 4, FC3): cross-verification and topology redesign for verification. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Topology redesign tested in case studies (see ChatDev cyclic topology and AG2 Verifier topology).
  - Risks: Inconsistent across LLMs.
- **P**, proposed, not tested: Tactical (Table 4, FC3): self-verification prompting. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Tested only as part of the AG2 improved prompt (see that fix).
  - Risks: May miss flaws or rely on vague conditions (App. G.1); 'existing verifiers perform only superficial checks, despite being prompted to perform thorough verification' (Sec. 4).
- **P**, tested: Explicit Verify state: after a successful SELECT the workflow moves to Verify, where the LLM self-evaluates the output before it may submit. *StateFlow (Wu et al. 2024)*, Sec. 4.1 StateFlow Setup; Fig. 4 ablation.
  - Effect: SR 63.73% with Verify vs 62.28% without (InterCode SQL, GPT-3.5); without Verify, error rate 5.96% vs 6.82% and cost $3.68 vs $3.82.
  - Risks: Small gain; verification is LLM self-evaluation, not ground truth; the state's instruction to check and then submit is strategy text, enforced by the workflow.
- **H**, tested: Ledger question 'Is the request fully satisfied?' answered by the Orchestrator every step before termination (part of the progress ledger). *Magentic-One (Fourney et al. 2024)*, Sec. 4.1; Sec. 5.3.
  - Effect: Only tested inside the whole-Orchestrator ablation (-31% on GAIA validation without it). insufficient-verification-steps remained the second most frequent code with it in place.
  - Risks: LLM self-assessment; the error analysis shows it does not prevent unverified completion.

### Verification reaches the wrong verdict

`incorrect_verification`. Maps to: `no_verification`.

A check runs but approves a wrong result, e.g. tests that omit rules, or an LLM reviewer that reads code without executing it and assumes it is correct.

**Sources**

- *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 FC3; Sec. 5.1 (HyperAgent profile); App. A.3; App. N.9 (ChatDev chess); App. N.11. <https://arxiv.org/abs/2503.13657>
  - Evidence: Grounded-theory annotation of 150 traces by 6 experts (kappa 0.88), then o1 LLM-judge annotation of 1642 traces from 7 MAS frameworks (judge vs human kappa 0.77; out-of-domain human IAA kappa 0.79).
  - Numbers: 9.10% of annotated failures (Fig. 1); a dominant mode for HyperAgent (Sec. 5.1). Non-fatal: ChatDev 20.0 success vs 25.0 fail; MetaGPT 16.7 vs 27.8 (Table 7). Open-source models (App. I, Table 6, occurrences per 100 traces; Qwen2.5-Coder-32B ChatDev/MetaGPT, CodeLlama-7B ChatDev/MetaGPT): 12/32/69/56.
- *Hong et al. 2024, MetaGPT (ICLR 2024)*, Sec. 3.3; Sec. 4.4 'The Effectiveness of Executable Feedback Mechanism'; Table 1. <https://arxiv.org/abs/2308.00352>
  - Evidence: Observation in early versions; ablation on HumanEval, MBPP and SoftwareDev.
  - Numbers: Without executable feedback: executability 3.67, 2.25 human revisions per project.

**Fixes**

- **P**, tested: ChatDev: refined role-specific system prompts enforcing hierarchy (only superior agents, e.g. the CEO, may finalize/terminate conversations) and a test-engineer prompt told to check edge and special cases. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 1, Sec. 4 (FC1), App. H.2, App. M.2, Table 5.
  - Effect: Same LLM (GPT-4o) and user prompt: ProgramDev-v0 (32 tasks) task success 25.0 -> 34.4 (+9.4 pts); HumanEval 89.6 -> 90.3, vs original ChatDev prompts.
  - Risks: Gains 'do not constitute substantial improvements' (App. H.2); prompt changes less effective than topology change per MAST judge (App. H.3, Fig. 11).
- **H**, tested: ChatDev: workflow changed from a DAG to a cyclic graph; the process terminates only when the CTO agent confirms all reviews are satisfied, with a maximum-iteration cutoff (adds a high-level task-objective verification loop). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 (FC3, Insight 3), App. H.2, Table 5.
  - Effect: ProgramDev-v0 task success 25.0 -> 40.6 (+15.6 pts); HumanEval 89.6 -> 91.5, vs original ChatDev; fewer failures across MAST modes, larger reduction than prompt change (App. H.3, Fig. 11).
  - Risks: Needs an iteration cap to avoid infinite loops; absolute success still low (40.6%); more LLM calls.
- **P**, tested: AG2 MathChat: restructured prompt (explicit solution approaches, rule to return None when data is missing, mandatory VERIFICATION section before the final answer). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. H.1, App. L.2, Table 5.
  - Effect: GSM-Plus accuracy (200 problems, 6 repetitions) vs original prompt: GPT-4 84.75+/-1.94 -> 89.75+/-1.44 (reported as significant); GPT-4o 84.25+/-1.86 -> 89.00+/-1.38 (Wilcoxon p=0.03). MAST LLM-judge shows fewer failures across modes (Fig. 10).
  - Risks: Effect depends on the base LLM; self-verification 'may miss flaws, rely on vague conditions, or be impractical' (App. G.1); not all failure modes removed (Sec. 5.3).
- **P**, tested: AG2 MathChat 'new topology': three agents set by role prompts (Problem Solver without tools, Coder that executes Python, Verifier that must see both solutions, rejects assumed values and is the ONLY agent allowed to terminate). MAST calls it a topology change; the who-may-terminate and turn-order parts are harness-enforceable (H), the role behaviour is prompt text (P). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. H.1, App. L.3-L.6, Table 5.
  - Effect: GSM-Plus vs baseline: GPT-4 84.75 -> 85.50+/-1.18 (not significant, Wilcoxon p=0.4); GPT-4o 84.25 -> 88.83+/-1.51 (p=0.03). Per MAST judge, topology changes reduced failure modes more than prompt changes (App. H.3, Fig. 10).
  - Risks: No gain with GPT-4; 'these strategies are not universal, and their effectiveness varies based on factors such as the underlying LLM' (App. H.1).
- **H**, tested: Structural (Insight 3, G.2): multi-level verification - check low-level correctness AND the high-level task objective, use external knowledge, collect test output throughout generation, generate unit tests; domain-specific verifiers (symbolic validation, certified data checks). *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, Sec. 4 Insight 3, App. G.2, Table 4.
  - Effect: High-level objective verification step in ChatDev: +15.6 pts task success on ProgramDev (25.0 -> 40.6) (Sec. 4, App. H.2). Other parts untested.
  - Risks: A universal verification mechanism is hard; covering all edge cases is hard even for experts (App. G.2).
- **H**, proposed, not tested: Tactical (Table 4, FC3): cross-verification and topology redesign for verification. *MAST: Cemri et al. 2025, Why Do Multi-Agent LLM Systems Fail?*, App. G.1, Table 4.
  - Effect: Topology redesign tested in case studies (see ChatDev cyclic topology and AG2 Verifier topology).
  - Risks: Inconsistent across LLMs.
- **H**, tested: Executable feedback: the engineer writes and runs unit tests, receives the results, and debugs against PRD/design/memory until tests pass or 3 retries. *Hong et al. 2024, MetaGPT (ICLR 2024)*, Sec. 3.3; Sec. 4.4; Fig. 4; Table 1.
  - Effect: Pass@1 +4.2 pp on HumanEval and +5.4 pp on MBPP (to 85.9% and 87.7%); SoftwareDev executability 3.67 -> 3.75, human revision cost 2.25 -> 0.83.
  - Risks: Tokens 24,613 -> 31,255 and time 503 -> 541 s per project.

### Infinite loop of messages (politeness loop)

`politeness_message_loop`. Maps to: `chatter`.

After the task is done, or when stuck, agents keep exchanging empty messages ('thank you', 'goodbye') indefinitely; sometimes they say they are stuck in a loop but cannot get out because they remain in their role-play (CAMEL). Related to MAST FM-1.5.

**Sources**

- *CAMEL: Li et al. 2023 (NeurIPS)*, Sec. 3.2 (end-of-task token rationale); Sec. 4.1; App. G Fig. 7 and note; App. J. <https://arxiv.org/abs/2303.17760>
  - Evidence: Qualitative analysis of generated dialogues; cost reasoning.
  - Numbers: No frequency reported. Cost: chat cost 'grows quadratically with the length of the conversation'; without a safeguard a failed termination runs until the token limit, 'thousands of API calls and hundreds of USD' (App. J, Sec. 4.1).

**Fixes**

- **H**, tested: End-of-task token '<CAMEL_TASK_DONE>' that the harness treats as a stop signal. *CAMEL: Li et al. 2023 (NeurIPS)*, Sec. 3.2, Sec. 4.1.
  - Effect: Authors state it prevents the thank-you/goodbye loop; share of conversations ending this way shown in Fig. 8-9 (values only in figure).
  - Risks: Depends on the agent emitting the token at the right time.
- **H**, tested: Hard caps: stop if the user gives no instruction for 3 rounds, at either agent's token limit, or at 40 messages. *CAMEL: Li et al. 2023 (NeurIPS)*, Sec. 4.1 'Termination Conditions'; App. J Fig. 8.
  - Effect: Observational: few conversations reached the 40-message cap, so the cap rarely truncates useful work (Fig. 8); it bounds cost.
  - Risks: Can cut off long but productive conversations (Code dataset mostly ended at the token limit, Fig. 8).

### Ignores error messages and keeps going

`ignores_error_feedback`. Maps to: `step_repetition`, `trusts_intent_over_result`.

Agents see errors or warnings from tools or the environment (e.g. a ValueError, 'No results found') and continue with the same action or approach instead of handling the error.

**Sources**

- *Magentic-One (Fourney et al. 2024)*, Sec. 5.4; Fig. 4a; Appendix C code 'neglected-error-notifications'. <https://arxiv.org/abs/2411.04468>
  - Evidence: LLM-automated qualitative coding: GPT-4o wrote a root-cause postmortem per task log, assigned codes, and iteratively clustered them (bootstrapped on 200 random logs, then applied to all validation logs of GAIA, AssistantBench and WebArena, both Magentic-One versions). No human agreement check reported.
  - Numbers: About 0.52 (Fig. 4a x-axis is 'Avg. of Percentage of benchmarks'; the value given here is read from the bar length in the PDF vector graphic, it is not printed in the paper). Examples: repeated ValueErrors ignored; repeated submissions of the same form despite input errors; hotel pages revisited despite repeated 'No results found'.
- *StateFlow (Wu et al. 2024)*, Sec. 4.1 Table 1; Appendix A.3 Table 5. <https://arxiv.org/abs/2403.11322>
  - Evidence: Benchmark comparison on InterCode SQL; error rate = share of commands that fail.
  - Numbers: ReAct error rate 16.33% vs StateFlow 6.82% (GPT-3.5); InterCode 'Try Again' oracle setting had 34.73% error rate.

**Fixes**

- **H**, tested: Rule-based routing to an Error state: when the tool output contains an error string, the harness switches to an Error state with its own handling prompt. *StateFlow (Wu et al. 2024)*, Sec. 3.2/4.1; Fig. 4 ablation; Appendix A.2.
  - Effect: Removing the Error state: SR 63.73% -> 58.80%, error rate 6.82% -> 11.6%, cost $3.82 -> $4.05 (InterCode SQL, GPT-3.5). Error state visited in 20% of solved extra-hard tasks vs 9% of solved easy tasks.
  - Risks: The ablation removes routing and the error-handling instruction together.
- **P**, tested: Error-state instruction telling the model what to do after an error (for SQL: explore the tables). *StateFlow (Wu et al. 2024)*, Sec. 3.3.
  - Effect: Same ablation as above (combined effect -4.9 SR points).
  - Risks: Strategy text written by the designer for one task.

### Multi-part tasks only partly done

`partial_completion_multi_request`. Maps to: `partial_resolution`.

Tasks that contain two requests (retrieve information and change a configuration) end with only one part done, so they fail although much of the work is correct.

**Sources**

- *StateFlow (Wu et al. 2024)*, Sec. 4.1 'Result and analysis on Bash'; Appendix A.2. <https://arxiv.org/abs/2403.11322>
  - Evidence: Reward analysis of failed tasks.
  - Numbers: 58.5% of failed InterCode Bash tasks had reward > 0.5 (partly solved) vs 0.5% of failed SQL tasks with reward > 0.

**Fixes**

- **P**, proposed, not tested: Separate states for each request in the task. *StateFlow (Wu et al. 2024)*, Appendix A.2.
  - Effect: Proposed only.
  - Risks: Designer workflow (strategy).
- **H**, tested: Environment progress signal: the environment returns a reward after every command ('Try Again', InterCode oracle setting). *StateFlow (Wu et al. 2024)*, Appendix A.3, Tables 5-6.
  - Effect: Bash (GPT-3.5): SR 49.5% vs StateFlow 36.0% and ReAct 32.5%. SQL: 56.38% (below StateFlow 63.73%), error rate 34.73%, because SQL rewards are mostly 0/1.
  - Risks: Oracle ground-truth reward, not available in normal deployment; helps only when partial progress is scored.

### Delegated request has no tracked outcome

`delegated_task_outcome_untracked`. Maps to: `partial_resolution`, `ignored_input`.

After one agent asks another to do something, the requester cannot see whether the task was accepted, is in progress, finished, failed or was declined, so dropped or refused requests go unnoticed.

**Sources**

- *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 4.1.3 TaskState; Sec. 3.1.5 Cancel Task; Sec. 3.5 update delivery. <https://a2a-protocol.org/latest/specification/>
  - Evidence: Specification, no experiment: the lifecycle is designed against untracked delegated work.
  - Numbers: None.
- *Ehtesham, Singh, Gupta & Kumar 2025, A survey of agent interoperability protocols: MCP, ACP, A2A, ANP*, Sec. 5.1.2 (Client Agent error handling). <https://arxiv.org/abs/2505.02279>
  - Evidence: Survey description of A2A roles, no experiment.
  - Numbers: None.

**Fixes**

- **H**, proposed, not tested: Typed task lifecycle: SUBMITTED, WORKING, INPUT_REQUIRED, AUTH_REQUIRED (interrupted) and terminal COMPLETED, FAILED, CANCELED, REJECTED; each Task has a server-generated id and a status with timestamp. *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 4.1.1-4.1.3; Sec. 3.4.2.
  - Effect: Specification only.
  - Risks: None stated.
- **H**, proposed, not tested: Explicit REJECTED terminal state: the agent may decline at creation or later once it 'can't or won't proceed'. *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 4.1.3.
  - Effect: Specification only.
  - Risks: None stated.
- **H**, proposed, not tested: Status delivery by polling (Get Task), streaming (Subscribe to Task) or push notifications on state change. *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 3.5.1.
  - Effect: Specification only.
  - Risks: Polling has higher latency and unnecessary requests; streaming needs a persistent connection; push needs a reachable client.
- **H**, proposed, not tested: Cancel Task operation; TaskNotCancelableError if already terminal. *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 3.1.5; Sec. 3.3.2.
  - Effect: Specification only.
  - Risks: Cancellation is not guaranteed.
- **H**, proposed, not tested: Requester parses failure responses and recovers by retrying, choosing a fallback agent or notifying the user. *Ehtesham, Singh, Gupta & Kumar 2025, A survey of agent interoperability protocols: MCP, ACP, A2A, ANP*, Sec. 5.1.2.
  - Effect: Described only.
  - Risks: None stated.

### Results and critical information carried only in chat

`results_and_critical_info_only_in_chat`. Maps to: `false_claim`, `lost_history`.

Task outputs or important facts are passed as conversational messages, which may not be persisted or may be missed, instead of as durable results attached to the task.

**Sources**

- *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 3.7 Messages and Artifacts. <https://a2a-protocol.org/latest/specification/>
  - Evidence: Specification, no experiment. States that not all messages are persisted in task history, streaming clients may miss status messages after reconnecting, and 'Messages MUST NOT be considered a reliable delivery mechanism for critical information'.
  - Numbers: None.

**Fixes**

- **H**, proposed, not tested: Return results as Artifacts attached to the Task, separate from Messages (Messages SHOULD NOT deliver task outputs). *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 3.7; Sec. 4.1.7.
  - Effect: Specification only.
  - Risks: None stated.
- **H**, proposed, not tested: Persist important messages in Task history and let clients re-fetch task state and history (Get Task with history length). *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 3.7; Sec. 3.2.4.
  - Effect: Specification only.
  - Risks: Persistence is optional (MAY) unless negotiated.

---

## Embodiment, actions, tools and resources

### Contention for scarce items and shared stations

`shared_resource_and_station_contention`. Maps to: `interference`, `crowding`.

Agents compete for limited ingredients or a single furnace/tool, or are dispatched to the same location at the same time, blocking each other.

**Sources**

- *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, Sec 5 (team-size discussion). <https://arxiv.org/abs/2504.17950>
  - Evidence: Qualitative analysis.
  - Numbers: Examples: 'there is only enough milk for one cake'; 'they can't all use the furnace at the same time'. No frequency.
- *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Sec 3.1 (Action Space, State Space); Sec 4.1; Sec 4.2. <https://arxiv.org/abs/2309.09971>
  - Evidence: Environment design driven by observed conflicts.
  - Numbers: Dispatcher must order commands because they execute sequentially and multiple agents may target the same location; environment emits 'agent ids cannot be the same' when one agent is given two actions.

**Fixes**

- **H**, tested: Explicit occupancy state in the observation (occupy(location), occupy(agent)) plus environment feedback on rule-violating dispatches. *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Sec 3.1, Sec 4.1 'Current State', Sec 4.2.
  - Effect: Environment feedback as a whole tested in Table 7: removing it drops CoS on level 3 (2 agents) from 0.764 to 0.311; occupancy state alone not ablated.
- **H**, proposed, not tested: Look-ahead action validation that rejects infeasible dispatches with an error message. *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Sec 4.1 'Action Validation'.
  - Effect: Not ablated.

### Agents undo or interrupt teammates' completed work

`teammate_work_destroyed`. Maps to: `self_demolition`, `interference`.

One agent destroys blocks another just placed, or interrupts a teammate's action in progress; in construction this gets worse as the amount the agents must remember grows.

**Sources**

- *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, Sec 5 'How does embodied task complexity...'; App 10.1 (video). <https://arxiv.org/abs/2504.17950>
  - Evidence: Qualitative analysis of construction runs.
  - Numbers: 'We often see agents ... place a layer of stone blocks only to have other agents completely destroy it'; more frequent with longer horizons. No count given.
- *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Sec 1; Sec 4.1; Fig 1. <https://arxiv.org/abs/2403.12482>
  - Evidence: Qualitative observation of disorganized 3xGPT-4 teams.
  - Numbers: Uncoordinated agents 'interrupt others' actions', causing delay. No count.

**Fixes**

- **P**, tested: Organizational prompt that appoints a designated leader ('Agent 1 is the leader to coordinate the task'). *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Sec 4.1, Fig 4(a,b), App C.1 Table 1.
  - Effect: Time to completion (steps) vs. disorganized team: 3xGPT-3.5 102.95 -> 92.90 (-9.76%, t(38)=1.71, p<.05); 3xGPT-4 57.75 -> 54.70 (-5.28%, p=0.20); 1xGPT-4+2xGPT-3.5 81.10 -> 73.30 (-9.61%, p=0.08); 5-agent 2xGPT-4+3xGPT-3.5 42.67 -> 39.67. Communication cost roughly flat (3xGPT-4 67.03 -> 54.73 tokens/step; 3xGPT-3.5 53.73 -> 59.87). Leaders issue >60% orders; followers share and ask for more information (Fig 7).
  - Risks: Effect is model-dependent and not always significant; with Llama2-70B followers a GPT-4 leader was slower than no organization (77.00 -> 83.67) and communication cost rose (119.48 -> 135.22).

### Searching for items that are gone or not needed

`futile_search_for_unavailable_items`. Maps to: `futile_search`, `step_repetition`.

After a coordination mix-up, agents search the world for items that are exhausted or that the plan does not require, instead of getting them from a teammate.

**Sources**

- *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, App 10.2; App 10.3 (campfire); App 10.4 (bookshelf). <https://arxiv.org/abs/2504.17950>
  - Evidence: Annotated failure traces (llama3.3-70b).
  - Numbers: 10.2: !searchForBlock('sugar_cane', 64) fails, agent repeats with radius 128 even after 'Task ended with score: 0'. 10.3: agents 'are off searching for items they didn't need' (dark_oak_log) because the plan was not shared. 10.4: agents go collect oak logs and search for sugar cane although together they already hold planks and books.

**Fixes:** none proposed or tested in the papers read.

### LLMs cannot handle low-level control

`low_level_control_failure`. Maps to: **new**.

When the LLM must choose primitive actions or write low-level API code itself, it is slow and fails; agents need high-level parameterized actions.

**Sources**

- *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 4.6; Sec 5.4. <https://arxiv.org/abs/2307.02485>
  - Evidence: Ablation (remove the Execution Module).
  - Numbers: Letting the Planning Module do low-level control at every step 'slows down the inference process largely and all our trials perform poorly and struggle to finish any task'.
- *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, Sec 3.1-3.2. <https://arxiv.org/abs/2504.17950>
  - Evidence: Design rationale.
  - Numbers: 47 parameterized high-level commands (e.g. !givePlayer) so agents are 'not handicapped by low-level challenges such as syntax and bugs specific to the Mineflayer API'.

**Fixes**

- **H**, tested: Execution module / library of high-level parameterized actions that compiles a chosen plan into primitives (A* navigation, scripted interaction). *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 4.6, Sec 5.4, App A.5.
  - Effect: Without it, trials 'struggle to finish any task'; with it, CoELA+CoELA reaches TR 0.71 on TDW-MAT (Table 1).
  - Risks: Hides execution details from the planner, which causes misreading of partners' actions (Sec 5.5).
- **H**, proposed, not tested: 47 high-level tools callable by name instead of generated Mineflayer code. *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, Sec 3.1, App 12.
  - Effect: Not ablated.
  - Risks: Same abstraction trade-off.

### No use of spatial layout in plans

`spatial_reasoning_gap`. Maps to: **new**.

Text-only agents ignore 3D positions of rooms and objects, so they choose exploration plans that sound sensible but waste travel time.

**Sources**

- *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 5.5 'Limited usage of 3D spatial information'. <https://arxiv.org/abs/2307.02485>
  - Evidence: Qualitative.
  - Numbers: No numbers.

**Fixes**

- **T**, proposed, not tested: Multimodal models that process visual input. *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 5.5.
  - Effect: Proposed only.
- **H**, proposed, not tested: Visual input (screenshots) to the agent. *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, Sec 3.1; Sec 3.4.
  - Effect: Initial, not rigorous tests: vision inputs 'do not dramatically affect performance'.

### Invalid action arguments break the helper's plan

`invalid_action_arguments`. Maps to: `invented_api`, `tool_misread`.

An agent issues an action with an argument the environment does not accept (e.g. pickup(cauliflower, dispenser) instead of ingredient_dispenser); the first invalid action blocks the rest of its planned sequence.

**Sources**

- *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Appendix C.5 Case 3; Sec. 4.1.1 (action validator). <https://arxiv.org/abs/2502.20073>
  - Evidence: Case study (DeepSeek-V3).
  - Numbers: No frequency given.

**Fixes**

- **H**, proposed, not tested: Rule-based action validator that flags environment-action mismatches and bad parameters and returns an error message; agent regenerates until valid or a max attempt count is reached. *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Sec. 4.1.1; Appendix A.3.1 'Error-handling'.
  - Effect: Part of the benchmark/baseline in all runs; not ablated.

### Large API/action space lowers completion

`large_action_space_low_completion`. Maps to: **new**.

A wide set of APIs enlarges the exploration space and complicates execution, leaving completion low even with the best framework, especially when agents have varied abilities.

**Sources**

- *Dong et al. 2024, VillagerAgent (Findings of ACL 2024)*, Limitations; Table 1. <https://aclanthology.org/2024.findings-acl.964/>
  - Evidence: Benchmark results.
  - Numbers: Construction completion: Gemini-Pro 8.12%, GLM-4 23.16%, GPT-4 36.45% (2 agents), 52.17% (3 agents).

**Fixes**

- **H**, proposed, not tested: Concise, readable blueprint format and omitting the mining requirement in construction runs (task simplification). *Dong et al. 2024, VillagerAgent (Findings of ACL 2024)*, Sec. 4 'Construction Cooperation Task'; Appendix B.1.
  - Effect: Applied in all runs; not ablated.
  - Risks: Simplifies the task rather than the agent.
- **H**, proposed, not tested: Cap each ReAct execution at 6 iterations or 120 s per subtask, followed by self-reflection feedback on the subtask node. *Dong et al. 2024, VillagerAgent (Findings of ACL 2024)*, Sec. 3.5.
  - Effect: Not ablated.
  - Risks: Self-reflection is a prompt step (P-like).

### Teams break down when resources and teammate state are hidden

`hidden_state_resource_partition_fragility`. Maps to: `hoarding`, `waiting`.

When key materials are split across agents and teammate inventories are not shared, baselines mismanage hidden state and distributed resources and fall into coordination deadlocks.

**Sources**

- *Jian et al. 2026, Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft (preprint)*, Sec. 4.4; Table 2; Appendix A.5. <https://arxiv.org/abs/2604.18975>
  - Evidence: Standard vs custom (resource-partitioned, state-sharing disabled for VillagerAgent) construction settings.
  - Numbers: TSR standard -> custom: MindCraft 31.1% -> 21.5%; VillagerAgent 36.45% -> 22.04%.

**Fixes**

- **H**, tested: Gated escalation + partitioned architecture + protocolised requests (full system). *Jian et al. 2026, Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft (preprint)*, Table 2.
  - Effect: Custom TSR: MindCraft 32.8%, VillagerAgent 34.56% (vs 21.5% and 22.04%).
  - Risks: See unnecessary_escalation.

### Flawed or hallucinated generated code

`flawed_generated_code`. Maps to: `invented_api`.

Generated programs or technical steps have syntax errors, missing dependencies, unimplemented functions, wrong names or misapplied calculations that halt or corrupt progress.

**Sources**

- *Hong et al. 2024, MetaGPT (ICLR 2024)*, Appendix E.1 'Reduce Hallucinations'; Sec. 4.1 metric (E) Human Revision Cost; Table 1. <https://arxiv.org/abs/2308.00352>
  - Evidence: Human revision counts on SoftwareDev.
  - Numbers: Human revisions per project: ChatDev 2.5, MetaGPT without feedback 2.25, MetaGPT 0.83.
- *Magentic-One (Fourney et al. 2024)*, Sec. 5.4; Fig. 4a; Appendix C code 'flawed-technical-implementations'. <https://arxiv.org/abs/2411.04468>
  - Evidence: LLM-automated qualitative coding: GPT-4o wrote a root-cause postmortem per task log, assigned codes, and iteratively clustered them (bootstrapped on 200 random logs, then applied to all validation logs of GAIA, AssistantBench and WebArena, both Magentic-One versions). No human agreement check reported.
  - Numbers: About 0.46 (Fig. 4a x-axis is 'Avg. of Percentage of benchmarks'; the value given here is read from the bar length in the PDF vector graphic, it is not printed in the paper).

**Fixes**

- **H**, tested: Executable feedback loop (run tests, debug, up to 3 retries). *Hong et al. 2024, MetaGPT (ICLR 2024)*, Sec. 3.3; Table 1.
  - Effect: Human revisions 2.25 -> 0.83.
  - Risks: More tokens and time.
- **P**, proposed, not tested: Break generation into granular steps (requirement analysis, package selection, interface design) via SOP roles. *Hong et al. 2024, MetaGPT (ICLR 2024)*, Appendix E.1.
  - Effect: Argued; covered only by whole-system and role ablations.
  - Risks: Cost.

### LLM backend/API failures

`llm_api_unreliability`. Maps to: **new**.

Model APIs fail non-deterministically (server errors), breaking agents' negotiation or replies.

**Sources**

- *Marro et al. 2024, Agora (arXiv:2410.11905)*, Appendix D.2 'Preliminary Tests' and 'LLM Distribution'. <https://arxiv.org/abs/2410.11905>
  - Evidence: Observation in 100-agent demo.
  - Numbers: 8 of 1,000 queries (0.8%) failed from Gemini API 500 errors, at similar frequency in the NL baseline; Gemini judged least robust for negotiation/programming mainly due to API failures.

**Fixes**

- **H**, proposed, not tested: Tailored retry systems; assigning more server nodes to the most robust model. *Marro et al. 2024, Agora (arXiv:2410.11905)*, Appendix D.2.
  - Effect: Retries did not eliminate failures; no numbers.

### Misreads the interface and navigates inefficiently

`misreads_interface_inefficient_navigation`. Maps to: `tool_misread`, `step_repetition`.

Agents misinterpret page or UI layouts, cycle through tabs or menus, click wrong navigation elements or keep opening wrong links, delaying or missing the target.

**Sources**

- *Magentic-One (Fourney et al. 2024)*, Sec. 5.4; Fig. 4a/4b; Appendix C code 'inefficient-navigation-attempts'. <https://arxiv.org/abs/2411.04468>
  - Evidence: LLM-automated qualitative coding: GPT-4o wrote a root-cause postmortem per task log, assigned codes, and iteratively clustered them (bootstrapped on 200 random logs, then applied to all validation logs of GAIA, AssistantBench and WebArena, both Magentic-One versions). No human agreement check reported.
  - Numbers: Third most frequent code, about 0.61 (Fig. 4a x-axis is 'Avg. of Percentage of benchmarks'; the value given here is read from the bar length in the PDF vector graphic, it is not printed in the paper); especially prevalent in WebArena logs.

**Fixes**

- **H**, proposed, not tested: Better navigation strategies and interface design (stated need, no method given). *Magentic-One (Fourney et al. 2024)*, Sec. 5.4 Results.
  - Effect: Not tested.
  - Risks: Vague recommendation.
- **H**, proposed, not tested: WebSurfer grounding design: set-of-marks annotated screenshots plus a text description of content outside the viewport, so the agent knows what scrolling would reveal. *Magentic-One (Fourney et al. 2024)*, Sec. 4.2 WebSurfer.
  - Effect: Part of the system; not ablated.
  - Risks: Navigation errors were still the third most frequent code with this design.

### Does not use available tools, data or resources

`underutilized_available_tools`. Maps to: **new**.

Agents ignore tools, APIs, metadata or teammates' capabilities that are available and instead do slow manual work (e.g. manual downloads while a file agent exists, broad browsing instead of the site's search).

**Sources**

- *Magentic-One (Fourney et al. 2024)*, Sec. 5.4; Fig. 4a/4b; Appendix C code 'underutilized-resource-options'. <https://arxiv.org/abs/2411.04468>
  - Evidence: LLM-automated qualitative coding: GPT-4o wrote a root-cause postmortem per task log, assigned codes, and iteratively clustered them (bootstrapped on 200 random logs, then applied to all validation logs of GAIA, AssistantBench and WebArena, both Magentic-One versions). No human agreement check reported.
  - Numbers: About 0.60 (Fig. 4a x-axis is 'Avg. of Percentage of benchmarks'; the value given here is read from the bar length in the PDF vector graphic, it is not printed in the paper); described as prevalent in the heatmap. Examples: manual downloads persisted although FileSurfer was available; available APIs bypassed; advanced search functions overlooked.

**Fixes:** none proposed or tested in the papers read.

### Blocked by access or authentication and keeps retrying

`access_barriers_repeated_attempts`. Maps to: `step_repetition`.

Agents hit login, permission or security barriers and keep resubmitting, in one case until the account was suspended, then tried to reset the password.

**Sources**

- *Magentic-One (Fourney et al. 2024)*, Sec. 5.4 Fig. 4a, Appendix C code 'access-and-security-barriers'; Sec. 6.3 Risks. <https://arxiv.org/abs/2411.04468>
  - Evidence: LLM-automated coding of logs; anecdotal observation during development.
  - Numbers: Code about 0.12 (Fig. 4a x-axis is 'Avg. of Percentage of benchmarks'; the value given here is read from the bar length in the PDF vector graphic, it is not printed in the paper). One reported case of repeated logins causing a temporary account suspension, followed by an attempted password reset.

**Fixes**

- **H**, proposed, not tested: Run agents in containers with least privilege and close human monitoring of logs. *Magentic-One (Fourney et al. 2024)*, Sec. 6.3.
  - Effect: Used during experiments; effect not measured.
  - Risks: Containment, does not stop the behaviour.

---

## Scaling with team size

### Success falls or plateaus as agents are added

`team_size_scaling_collapse`. Maps to: `crowding`, `no_single_owner`, `interference`.

Adding agents lowers success or stops helping beyond a moderate team size: coordination load (avoiding duplicate work, sharing scarce items and stations, tracking who holds what, longer context, harder task graphs) grows faster than per-agent work shrinks, and the information needed is spread over more holders.

**Sources**

- *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, Sec 1; Sec 5 'How does the complexity of collaborating affect task performance?'; Fig 3(a,b). <https://arxiv.org/abs/2504.17950>
  - Evidence: Controlled ablation of number of agents (2-5) on cooking and crafting, all models.
  - Numbers: Performance drops from up to 90% to under 30% going from 2 to 5 agents; 'all LLMs struggle' with 4-5 agents. Authors attribute it to redundant work, contention for limited ingredients (only enough milk for one cake) and stations (furnace), and 'effectively communicating which agent has already what and not getting in each other's way'.
- *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, App C.2, Table 2; Sec 4.1. <https://arxiv.org/abs/2403.12482>
  - Evidence: Controlled team-size sweep (3, 5, 7, 9 x GPT-3.5-turbo with a designated leader), VirtualHome-Social.
  - Numbers: Steps to completion: 3 agents 92.90, 5 agents 80.00, 7 agents 43.00, 9 agents 60.67 (9 worse than 7, 'the apartment may be too crowded'). Communication cost per step grew roughly linearly: 59.87, 132.01, 233.40, 296.55 tokens.
- *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Sec 5.2 Findings; Tables 3-5; Table 6. <https://arxiv.org/abs/2309.09971>
  - Evidence: Benchmark sweep of 2/3/4 agents under a single central LLM dispatcher (GPT-4), CuisineWorld.
  - Numbers: Average CoS 0.673 (2 agents), 0.694 (3), 0.692 (4). With a central dispatcher more agents generally helped, but 'performance degrades with more agents in less demanding conditions' (e.g. at the slowest order rate tau5: 0.937 / 0.914 / 0.859 for 2/3/4 agents).
- *Dong et al. 2024, VillagerAgent (Findings of ACL 2024)*, Sec. 4 'Influence of Agent Quantity'; Sec. 4.2 'Agent Collaboration and Performance Dynamics'; Table 6 (Appendix A); Limitations. <https://aclanthology.org/2024.findings-acl.964/>
  - Evidence: Controlled sweep of 1/2/4/8 agents on construction task 0 (simple) and 64 (complex), GPT-4, 6 repeats each.
  - Numbers: Task 0 completion: 100% (1, 2, 4 agents) -> 66.63% (8). Task 64: 35.25% (1), 41.67% (2), 46.67% (4), 30.21% (8). Balance B at 8 agents: 55.67% (task 0) vs 93.09% at 2. Authors: performance 'diminishes when scaling beyond eight agents'.
- *Optima (Chen et al. 2024)*, Appendix G, Table 7; Limitations. <https://arxiv.org/abs/2410.08115>
  - Evidence: Comparison of 2- and 3-agent settings.
  - Numbers: 2WMHQA F1 with 3 agents vs 2: iSFT 62.0 vs 72.4, iSFT-DPO 60.7 vs 74.2 ('due to the more distributed nature of the information'); 5-10 agents untested.
- *AgentPrune (Zhang et al. 2024)*, Appendix H.4.2, Fig. 21; Sec. 4.3 Obs. 4. <https://arxiv.org/abs/2410.02506>
  - Evidence: Sensitivity analysis over 3-9 agents on MMLU; cost comparison.
  - Numbers: Accuracy rises from 3 to 5 agents, gains marginal from 5 to 9; GPTSwarm cost $97.23 (3 agents) vs $234.76 (5 agents) on GSM8K.

**Fixes**

- **P**, tested: Central LLM dispatcher that assigns every agent's action each step (centralized, fully observable planning). *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Sec 3.1, Sec 4, Tables 3-6, Table 8.
  - Effect: GPT-4 dispatcher kept or raised CoS when going from 2 to 4 agents (level 3: 0.686 -> 0.822 -> 0.848, Table 6) and generalized to 4 agents from 2-agent demos (0.851 vs 0.848, Table 8). No comparison against a decentralized team was run.
  - Risks: Weaker dispatchers fail completely (LLaMA-2-70B and GPT-3.5 CoS 0 on level 3, Table 6); dispatcher underuses agents when demand is low; the dispatcher is itself an LLM prompt, so it carries LLM reasoning errors. Labelled P here: an LLM dispatcher that assigns every agent its task decides the team strategy for the agents.
- **P**, tested: Organizational prompt that appoints a designated leader ('Agent 1 is the leader to coordinate the task'). *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Sec 4.1, Fig 4(a,b), App C.1 Table 1.
  - Effect: Time to completion (steps) vs. disorganized team: 3xGPT-3.5 102.95 -> 92.90 (-9.76%, t(38)=1.71, p<.05); 3xGPT-4 57.75 -> 54.70 (-5.28%, p=0.20); 1xGPT-4+2xGPT-3.5 81.10 -> 73.30 (-9.61%, p=0.08); 5-agent 2xGPT-4+3xGPT-3.5 42.67 -> 39.67. Communication cost roughly flat (3xGPT-4 67.03 -> 54.73 tokens/step; 3xGPT-3.5 53.73 -> 59.87). Leaders issue >60% orders; followers share and ask for more information (Fig 7).
  - Risks: Effect is model-dependent and not always significant; with Llama2-70B followers a GPT-4 leader was slower than no organization (77.00 -> 83.67) and communication cost rose (119.48 -> 135.22).
- **P**, proposed, not tested: Hierarchical sub-structure at larger team size (pyramid: one primary leader, two vice leaders named in the prompt). *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, App F.5, Fig 15.
  - Effect: Observed as an emergent structure in a 9-agent team; not separately measured.
- **H**, tested: Use a moderate number of agents (team-size configuration). *Dong et al. 2024, VillagerAgent (Findings of ACL 2024)*, Table 6; Sec. 4.2.
  - Effect: 4 agents best on complex task 64 (46.67% vs 30.21% at 8).
  - Risks: No precise optimum given.
- **T**, tested: Optima training applied to 3-agent teams. *Optima (Chen et al. 2024)*, Appendix G, Table 7.
  - Effect: Still above baselines: 2WMHQA F1 62.0 (iSFT, 62.8 tokens) vs MAD 25.9 (543.7 tokens); ARC-C 75.6 (iDPO) vs MAD 71.4.
  - Risks: Training required; does not recover 2-agent accuracy.

### Failing to aggregate many agents' feedback (overlooked inputs, order bias)

`feedback_aggregation_failure`. Maps to: `ignored_input`.

As the number of agents giving opinions or evaluations grows, the system fails to summarise and balance them, overlooks some, and is biased by the order in which feedback arrives.

**Sources**

- *Wang et al. 2025, TalkHier (arXiv:2502.11098)*, Sec. 1 challenge 2 'Refinement schemes'; Sec. 2 'Feedback-Based Refinement'. <https://arxiv.org/abs/2502.11098>
  - Evidence: Claim citing prior work (Fang et al. 2024; Errica et al. 2024); not measured in this paper.
  - Numbers: None for the failure itself.

**Fixes**

- **P**, tested: Hierarchical refinement: an evaluation supervisor distributes criteria to independent evaluators, collects and summarises their feedback, and passes one summary to the main supervisor, who accepts or sends to a revisor. *Wang et al. 2025, TalkHier (arXiv:2502.11098)*, Sec. 3.3; Algorithm 1; Table 3.
  - Effect: Removing the evaluation supervisor: avg 87.21 -> 81.86; removing the evaluation team: 76.15; single-agent ReAct 67.33. MMLU avg 88.38 vs AgentVerse 83.66.
  - Risks: Cost; acceptance threshold 'defined vaguely'; the hierarchy and roles are set by prompts.

### Fixed team composition regardless of the task

`fixed_team_membership`. Maps to: **new**.

The team always contains the same agents; agents that are not needed distract the coordinator and may lower performance, while needed expertise may be missing.

**Sources**

- *Magentic-One (Fourney et al. 2024)*, Sec. 6.2 Limitations, 'Fixed team membership'. <https://arxiv.org/abs/2411.04468>
  - Evidence: Authors' assessment; not measured.
  - Numbers: None.

**Fixes**

- **H**, proposed, not tested: Add or remove agents dynamically based on task needs. *Magentic-One (Fourney et al. 2024)*, Sec. 6.2.
  - Effect: Proposed only.

### Conventions do not transfer to new partners

`cross_partner_convention_mismatch`. Maps to: **new**.

Conventions an agent group has built up, or a reasoning trajectory produced by one kind of agent, are hard for a newcomer or different agent to interpret.

**Sources**

- *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 3 (convention mismatch from co-adaptation, MARL); Sec. 6.3 (newcomer convention acquisition in LLM teams); Table 5. <https://aclanthology.org/2026.findings-emnlp.332/>
  - Evidence: Survey synthesis; position for LLM agents.
  - Numbers: None.
- *Zhang, Lu & Jaitly 2024, Probing the Multi-turn Planning Capabilities of LLMs via 20 Question Games (ACL 2024)*, Appendix E, Table 6. <https://aclanthology.org/2024.acl-long.82/> (read via arXiv 2310.01468 HTML)
  - Evidence: Controlled swap: one model plays the final turn on another player's trajectory (two-party game, not a team).
  - Numbers: Human trajectory finished by GPT-4 scored 0.15 (Things-30) / 0.18 (Celebs-30) vs 0.20 / 0.25 when humans finished their own; authors suggest models are more compatible with model-generated trajectories.

**Fixes**

- **H**, proposed, not tested: Abstract emergent conventions into transferable representations that a newcomer agent can consume. *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 6.3.
  - Effect: Proposed only.
- **T**, proposed, not tested: Train with diverse partners / population-based training / other-play so conventions generalize (MARL). *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026) (citing Strouse et al. 2021, Hu et al. 2020 etc.)*, Sec. 3.1.
  - Effect: Not tested in the survey.
  - Risks: Universal convention invariance is hard; depends on training-time diversity that may not persist after deployment.

---

## Cost and efficiency

### Redundant or irrelevant actions inflate execution

`inefficient_redundant_actions`. Maps to: `task_derailment`, `step_repetition`.

Agents take actions that do not advance the reference trajectory (e.g. placing an irrelevant egg on the counter), so tasks overrun time limits even when eventually solvable.

**Sources**

- *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Sec. 3.3 (PC metric); Appendix B.1, Listing 4; Sec. 5.3.4 (attention biases 'directly contribute to redundant actions'). <https://arxiv.org/abs/2502.20073>
  - Evidence: Metric design and example; benchmark PC scores.
  - Numbers: PC drops with level (e.g. GPT-4o 85.9 -> 22.5 from L1 to L6).
- *Li et al. 2023, Theory of Mind for Multi-Agent Collaboration via LLMs (EMNLP 2023)*, Sec. 6.1; Table 1. <https://arxiv.org/abs/2310.10701>
  - Evidence: Controlled comparison against planners.
  - Numbers: GPT-4 teams need 28.3 rounds (12.3 with belief) vs CBS planner 6.0 and MAPPO 11.0.

**Fixes:** none proposed or tested in the papers read.

### High token cost of stronger collaborators

`reasoning_model_token_cost`. Maps to: **new**.

The best-performing open reasoning model buys its collaboration gains with far more tokens; free-form coordination is also token-heavy per interaction.

**Sources**

- *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Sec. 5.3.1. <https://arxiv.org/abs/2502.20073>
  - Evidence: Token accounting in benchmark runs.
  - Numbers: DeepSeek-R1 token usage 18.6x GPT-4o.
- *Jian et al. 2026, Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft (preprint)*, Appendix A.4, Table 7; Appendix A.6, Table 9. <https://arxiv.org/abs/2604.18975>
  - Evidence: Token accounting, custom MindCraft dataset.
  - Numbers: FlatComm (MindCraft free-form) > 1500 tokens per interaction vs ~145-170 tokens per bounded adjudication; full LLM adjudication ~9.5k tokens/episode vs ~1.4k for narrow gray zone.

**Fixes**

- **H**, tested: Bounded binary LLM adjudicator only for gray-zone cases with JSON decision card input and JSON output. *Jian et al. 2026, Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft (preprint)*, Sec. 3.3.4; Appendix A.4, A.6.
  - Effect: Narrow gray zone (18.5% of anomalies to LLM): TSR 32.8%, ~1.4k tokens/episode; deterministic only: 31.4%, 0 tokens; full LLM adjudication: 30.5%, ~9.5k tokens.
  - Risks: More LLM involvement lowered TSR and ECR.

### High token cost and latency

`high_cost_and_latency`. Maps to: **new**.

Multi-agent runs need many LLM calls and re-send long histories, so cost and wall-clock time are high and grow with the number of agents and messages.

**Sources**

- *Marro et al. 2024, Agora (arXiv:2410.11905)*, Sec. 1; Sec. 3.2; Sec. 5.2 and 5.3 cost analyses; Fig. 5; Appendix D.3. <https://arxiv.org/abs/2410.11905>
  - Evidence: Two demos: 2-agent weather exchange and a 100-agent network (85 assistants, 15 servers, 3 LLMs) running 1,000 random queries, cost compared against an all-natural-language network.
  - Numbers: 1,000 queries: $36.23 all-NL vs $7.67 with Agora (~5x cheaper). Agora cost breakdown: NL messages 54%, checking existing protocols 22%, implementing protocols 17%, negotiation 6%.
- *Wang et al. 2025, TalkHier (arXiv:2502.11098)*, Limitations; Appendix A. <https://arxiv.org/abs/2502.11098>
  - Evidence: Reported experiment costs.
  - Numbers: ~36k-65k tokens per task ($0.13-0.23); ~$2,100 for final runs, actual spending at least 3x including failed runs.
- *Hong et al. 2024, MetaGPT (ICLR 2024)*, Table 1. <https://arxiv.org/abs/2308.00352>
  - Evidence: Cost comparison on SoftwareDev.
  - Numbers: MetaGPT used more total tokens than ChatDev (31,255 vs 19,292) but fewer per line of code (124.3 vs 248.9).
- *Magentic-One (Fourney et al. 2024)*, Sec. 6.2 'High cost and latency'. <https://arxiv.org/abs/2411.04468>
  - Evidence: Authors' report (not formally evaluated).
  - Numbers: Dozens of iterations and LLM calls per task; 'perhaps several US dollars, and tens of minutes per task'.
- *AgentPrune (Zhang et al. 2024)*, Sec. 1, Fig. 2 (middle); Sec. 4.3 Obs. 4. <https://arxiv.org/abs/2410.02506>
  - Evidence: Benchmark measurements of token use and API cost.
  - Numbers: Communication topologies use 2-11.8x the tokens of a simple chain on MMLU; GPTSwarm on GSM8K: $97.23 with 3 agents vs $234.76 with 5 agents (1.7e7 tokens); AutoGen $73.21 on GSM8K.
- *StateFlow (Wu et al. 2024)*, Sec. 4.1 'Result and analysis on SQL'; Appendix A.3 SF_Chat. <https://arxiv.org/abs/2403.11322>
  - Evidence: Benchmark measurements.
  - Numbers: ReAct prompt (2,043 tokens with 4 examples) re-sent on every call vs <=400-token state instructions: ReAct $17.7 vs StateFlow $3.82 on InterCode SQL (GPT-3.5); SF_Chat, which appends instructions into the history, costs more ($5.59) than StateFlow ($3.82).

**Fixes**

- **H**, tested: Agora meta-protocol: agents negotiate a protocol document (hash-identified, shareable) for frequent exchanges and have the LLM write a routine that handles them without LLM calls; natural language kept for rare exchanges, negotiation and when a routine fails. *Marro et al. 2024, Agora (arXiv:2410.11905)*, Sec. 4.1-4.2; Sec. 5.2-5.3.
  - Effect: 100-agent demo: $7.67 vs $36.23 per 1,000 queries; LLM queries fall over time as protocols accumulate. 2-agent demo: negotiation + routines cost $0.043 vs $0.020 per NL exchange, so it pays off after 2 uses.
  - Risks: Demonstration, no task-success comparison reported; up-front negotiation cost; requires models able to write routines.
- **H**, tested: AutoForm format-choice instruction. *Chen et al. 2024, Beyond Natural Language / AutoForm (Findings of EMNLP 2024)*, Table 2.
  - Effect: Tokens -9.4% to -72.7% with GPT-4 initiating, F1 maintained.
  - Risks: Quality drop with weaker initiating model. Labelled H here: a prompt-level instruction about message format only, with no task strategy or role; treat as P if any prompt change is excluded from the baseline.
- **T**, proposed, not tested: Use smaller local models for subtasks such as tool use and action grounding. *Magentic-One (Fourney et al. 2024)*, Sec. 6.1, 6.2.
  - Effect: Proposed only.
- **H**, proposed, not tested: Human-in-the-loop to cut iterations when agents are stuck. *Magentic-One (Fourney et al. 2024)*, Sec. 6.2.
  - Effect: Proposed only.
- **P**, tested: Replace one long few-shot prompt with short state-specific instructions selected by the current state (StateFlow). *StateFlow (Wu et al. 2024)*, Sec. 4.1, 4.2; Tables 1, 3.
  - Effect: InterCode SQL GPT-3.5: cost $17.7 (ReAct) -> $3.82 with SR 50.68% -> 63.73%; GPT-4: $147 -> $36.0, SR 60.16% -> 69.34%; ALFWorld: $6.6 -> $2.6 with 55.5% -> 83.3%.
  - Risks: Instructions encode a designer workflow (P element); requires hand-building per task.
- **H**, tested: Multi-query training of the AgentPrune mask: optimize and prune the communication graph on only 5-10 queries, then reuse it for the dataset. *AgentPrune (Zhang et al. 2024)*, Sec. 3.4; Appendix E.
  - Effect: Part of the reported savings (e.g. GSM8K+GPTSwarm: -60.6% prompt tokens, $177.58 saved).
  - Risks: Topology fixed after a few queries may not fit all tasks.

### Richer communication costs many times more tokens

`communication_cost_effectiveness_tradeoff`. Maps to: **new**.

The communication methods that raise team success (sharing reasoning, building consensus) multiply token cost, while the cheap structured method lowers success.

**Sources**

- *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 4.4; Tables 2-3. <https://aclanthology.org/2026.findings-emnlp.332/>
  - Evidence: Small controlled comparison under matched settings, two backbones, two embodied benchmarks.
  - Numbers: Matched comparison, Tables 2-3 (Collab-Overcooked levels 3-4 and MultiAgentBench Minecraft; backbones DeepSeek-v4-flash / Qwen3.7-max): AutoForm (structured) Collab-Overcooked 55.9 / 48.7 at 1.0x tokens, Minecraft 32.4 / 29.6 at 1.0x; EoT (thought exchange) 83.0 / 72.9 at 11.2x / 10.8x, Minecraft 46.9 / 43.2 at 15.3x / 18.9x; BCCS (consensus building) 86.2 / 76.1 at 48.5x / 51.7x, Minecraft 44.6 / 43.8 at 66.1x / 91.1x.

**Fixes**

- **H**, tested: Structured messages to cut tokens. *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Tables 2-3.
  - Effect: 1.0x tokens but lowest scores (see numbers).
  - Risks: Lower task success on Collab-Overcooked and Minecraft.
- **T**, proposed, not tested: Latent communication (share embeddings or KV caches instead of text), or hybrid latent plus natural-language summaries for oversight. *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026) (citing CIPHER, KVComm, C2C etc.)*, Sec. 5; Sec. 6.4.
  - Effect: Not tested in the survey; CIPHER reported to outperform NL in most settings (claim relayed by survey).
  - Risks: Opaque to humans; requires extra training to align across models; KV sharing has high overhead and privacy-leakage risk.

### Yes/no-only channel needs many turns

`binary_channel_turn_inefficiency`. Maps to: **new**.

When the answering side may say only yes/no/maybe, finding one fact takes many turns and most games still fail, even for strong models.

**Sources**

- *Zhang, Lu & Jaitly 2024, Probing the Multi-turn Planning Capabilities of LLMs via 20 Question Games (ACL 2024)*, Sec. 3 (judge limited to Yes/No/Maybe, 20-turn cap); Sec. 4 Table 1; Appendix B Table 5. <https://aclanthology.org/2024.acl-long.82/> (read via arXiv 2310.01468 HTML)
  - Evidence: Benchmark, 5 repetitions (two-party game).
  - Numbers: Things: GPT-4 17.8 turns, success 0.31; GPT-3.5 18.2 / 0.28; Vicuna 7B 19.5 / 0.09. Celebrities: GPT-4 17.3 / 0.50. Human baseline on Things-30: 18.5 turns, success 0.24 (GPT-4 0.49 on the same subset).

**Fixes**

- **H**, proposed, not tested: Allow a third answer ('Maybe' for things, 'Dunno' for celebrities). *Zhang, Lu & Jaitly 2024, Probing the Multi-turn Planning Capabilities of LLMs via 20 Question Games (ACL 2024)*, Sec. 3; Appendix B.
  - Effect: Design choice, not compared: about 20% of Things answers were 'Maybe', under 1% of Celebrities answers 'Dunno'.
- **H**, proposed, not tested: Harness forces a final guess at the penultimate turn ('You must guess now'). *Zhang, Lu & Jaitly 2024, Probing the Multi-turn Planning Capabilities of LLMs via 20 Question Games (ACL 2024)*, Sec. 3.1 Judge.
  - Effect: Design choice, not ablated.
- **T**, tested: Behaviour cloning and RL from game-play (see poor_question_planning_early_enumeration). *Zhang, Lu & Jaitly 2024, Probing the Multi-turn Planning Capabilities of LLMs via 20 Question Games (ACL 2024)*, Sec. 5-6.
  - Effect: Fewer turns and higher success for Vicuna (e.g. V-RLGP 13B Things 17.9 turns / 0.27 vs Vicuna 13B 18.4 / 0.18).
  - Risks: Limited out-of-domain gains.

---

## Message format and protocol

### LLM output mixes thoughts, apologies and actions, or proposes infeasible actions

`malformed_or_infeasible_action_output`. Maps to: **new**.

The model's action output is not clean (contains reasoning text or apologies) or contains actions that cannot be executed in the current state.

**Sources**

- *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Sec 4.1 'Action Extraction', 'Action Validation'. <https://arxiv.org/abs/2309.09971>
  - Evidence: Observation motivating harness modules.
  - Numbers: 'On occasion, the LLM's output is not clean ... At times, the LLM might even issue apologies for prior missteps'. No frequency.

**Fixes**

- **H**, proposed, not tested: Regex action extraction from free text. *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Sec 4.1.
  - Effect: Not ablated.
- **H**, proposed, not tested: Look-ahead action validation returning an error message for inexecutable actions. *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Sec 4.1.
  - Effect: Not ablated separately (environment feedback overall: Table 7).

### Unstructured cooperation produces talk about collaboration instead of task content

`unstructured_cooperation_vague_output`. Maps to: `chatter`.

Without a communication protocol (instruction/input pairs, solution format), agents' joint output drifts to statements about coordinating and checking in rather than concrete task content (CAMEL inception prompt ablation).

**Sources**

- *CAMEL: Li et al. 2023 (NeurIPS)*, App. T, Fig. 20, Table 9 (with sample task and GPT-4 review). <https://arxiv.org/abs/2303.17760>
  - Evidence: Controlled prompt ablation judged by GPT-4.
  - Numbers: GPT-4 pairwise judgement on the Section 5.1 task set: original inception prompt wins 75.0%, ablated prompt 25.0%, draws 0.0% (Table 9). The sample review says the ablated answer 'focused more on communication and collaboration'.

**Fixes**

- **P**, tested: Full inception prompt: task specifier, role lock, one instruction at a time with 'Instruction:/Input:' structure, fixed solution format, honest-decline rule, end-of-task token. *CAMEL: Li et al. 2023 (NeurIPS)*, Sec. 3.2, Fig. 2; App. T.
  - Effect: 75% vs 25% GPT-4 preference over the ablated prompt (Table 9); CAMEL agents beat single-shot gpt-3.5-turbo 76.3% vs 10.4% (human, AI Society), 73% vs 23% (GPT-4, AI Society), 76% vs 24% (GPT-4, Code) (Table 1).
  - Risks: Judged by preference, not task success; GPT-4 judge may be biased (App. K.1).
- **H**, proposed, not tested: Critic-in-the-loop: an AI or human critic selects among proposals from the role-playing agents (tree-search-like). *CAMEL: Li et al. 2023 (NeurIPS)*, Sec. 3.1; App. O, Fig. 17-19.
  - Effect: One worked example only.
  - Risks: Selection criteria are themselves prompt-defined.

### Ambiguous natural-language messages

`ambiguous_free_form_messages`. Maps to: **new**.

A free-text request leaves the listener unsure what was meant (which object, which unit, what counts as done), causing extra clarification turns or wrong handling.

**Sources**

- *Marro et al. 2024, Agora (arXiv:2410.11905)*, Sec. 3.2 'Efficient vs. Versatile and Portable Communication'. <https://arxiv.org/abs/2410.11905>
  - Evidence: Argument with example; no error rate measured.
  - Numbers: None.
- *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 4 intro, Sec. 4.1, Fig. 3 (example: 'I'll put onions in the pot, plate it...' answered by 'Which pot?' / 'How can it be considered ready?'), Table 1 (bottleneck of structured message design). <https://aclanthology.org/2026.findings-emnlp.332/>
  - Evidence: Survey synthesis with an illustrative cooking example; no frequency measured.
  - Numbers: None for the failure itself.

**Fixes**

- **H**, proposed, not tested: Negotiated structured protocol with explicit fields and units (e.g. weather JSON: temperature in Celsius, precipitation in mm, condition from a fixed set). *Marro et al. 2024, Agora (arXiv:2410.11905)*, Sec. 4.2; Sec. 5.2; Appendix C.
  - Effect: Shown working in demo; no error-rate comparison.
  - Risks: Coverage: rare requests still need natural language.
- **H**, tested: Structured message design: constrain the admissible message space with schemas, fields or typed communicative acts (AutoForm lets agents pick a non-NL format). *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 4.1; Sec. 4.4; Tables 2-3.
  - Effect: Cheapest but lowest-scoring method in the survey's matched comparison. Matched comparison, Tables 2-3 (Collab-Overcooked levels 3-4 and MultiAgentBench Minecraft; backbones DeepSeek-v4-flash / Qwen3.7-max): AutoForm (structured) Collab-Overcooked 55.9 / 48.7 at 1.0x tokens, Minecraft 32.4 / 29.6 at 1.0x; EoT (thought exchange) 83.0 / 72.9 at 11.2x / 10.8x, Minecraft 46.9 / 43.2 at 15.3x / 18.9x; BCCS (consensus building) 86.2 / 76.1 at 48.5x / 51.7x, Minecraft 44.6 / 43.8 at 66.1x / 91.1x.
  - Risks: Overly restrictive formats limit expressiveness and hinder collaboration; schemas are manual and task-specific, limiting generality and scalability; failure mode listed as 'improper schema/primitive design, coverage gaps'.
- **H**, proposed, not tested: Schema-grounded message fields (e.g. TalkHier: background, conversation history, intermediate output; others split output into plan / analysis / say fields). *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026) (citing TalkHier and Sun et al. 2025)*, Sec. 4.1; Table 7.
  - Effect: Not tested in the survey.
  - Risks: Same as structured design: rigid formats may reduce expressiveness and scalability (Table 7).
- **H**, proposed, not tested: Communication primitives: typed operations with explicit semantic intent (LACP minimal message types with transactional guarantees; Anemoi primitives on A2A). *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026) (citing LACP, Anemoi, Fleming et al.)*, Sec. 4.1.
  - Effect: Not tested in the survey.
  - Risks: Not reported beyond the general structured-design risks.
- **H**, proposed, not tested: Adaptive message structure that agents negotiate, revise and personalize during interaction instead of a fixed hand-designed schema. *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 6.2 (future direction).
  - Effect: Proposed only.

### Rigid message schema does not cover what must be said

`rigid_schema_coverage_gaps`. Maps to: **new**.

A fixed schema, set of primitives or agent communication language (KQML, JSON) leaves out cases or adapts poorly, so agents cannot express task-relevant information, or spend more tokens to do it.

**Sources**

- *Chen et al. 2024, Beyond Natural Language / AutoForm (Findings of EMNLP 2024)*, Sec. 4.7 RQ6; Table 4 (ACL version reports F1). <https://aclanthology.org/2024.findings-emnlp.623/>
  - Evidence: Controlled comparison, two GPT-4 agents, three QA datasets.
  - Numbers: HotpotQA F1: KQML 0.74 (313.8 tokens), JSON 0.69 (346.0), AutoForm 0.74 (115.0). WikiHop: KQML 0.53 (368.1), JSON 0.54 (291.4), AutoForm 0.53 (146.2). NarrativeQA: KQML 0.27 (343.3), JSON 0.21 (385.2), AutoForm 0.43 (141.7).
- *Marro et al. 2024, Agora (arXiv:2410.11905)*, Sec. 3.1 'Versatile vs. Portable Communication'; Sec. 1. <https://arxiv.org/abs/2410.11905>
  - Evidence: Argument (trilemma); no measurement.
  - Numbers: None.
- *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Table 1, Failure Modes column ('Improper schema/primitive design, coverage gaps'); Sec. 4.1 last paragraph; Table 7 cons; Sec. 6.2. <https://aclanthology.org/2026.findings-emnlp.332/>
  - Evidence: Survey synthesis plus the matched comparison in which the structured method scored lowest.
  - Numbers: Matched comparison, Tables 2-3 (Collab-Overcooked levels 3-4 and MultiAgentBench Minecraft; backbones DeepSeek-v4-flash / Qwen3.7-max): AutoForm (structured) Collab-Overcooked 55.9 / 48.7 at 1.0x tokens, Minecraft 32.4 / 29.6 at 1.0x; EoT (thought exchange) 83.0 / 72.9 at 11.2x / 10.8x, Minecraft 46.9 / 43.2 at 15.3x / 18.9x; BCCS (consensus building) 86.2 / 76.1 at 48.5x / 51.7x, Minecraft 44.6 / 43.8 at 66.1x / 91.1x.

**Fixes**

- **H**, tested: Let agents choose their own format (AutoForm). *Chen et al. 2024, Beyond Natural Language / AutoForm (Findings of EMNLP 2024)*, Sec. 4.7; Table 4.
  - Effect: Same or better F1 than KQML/JSON at 2.1-2.7x fewer tokens; NarrativeQA 0.43 vs 0.27/0.21.
  - Risks: Weaker models over-compress. Labelled H here: a prompt-level instruction about message format only, with no task strategy or role; treat as P if any prompt change is excluded from the baseline.
- **H**, proposed, not tested: Hybrid protocol: routines for frequent exchanges, LLM-written routines in between, natural-language fallback for rare cases or when a routine fails. *Marro et al. 2024, Agora (arXiv:2410.11905)*, Sec. 4.1.
  - Effect: Demonstrated in 2- and 100-agent demos (cost only).
  - Risks: No success-rate evaluation.
- **H**, proposed, not tested: Adaptive message design negotiated and revised during interaction. *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026)*, Sec. 6.2.
  - Effect: Proposed only.
- **H**, tested: Let agents choose a task-adaptive format rather than a fixed schema (AutoForm). *Wei, Yuan, Chung & Yuan 2026, Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication (survey, Findings EMNLP 2026) (testing AutoForm)*, Sec. 4.1; Tables 2-3.
  - Effect: Still the lowest score among the three method families on both benchmarks (55.9/48.7 Collab-Overcooked, 32.4/29.6 Minecraft) at the lowest cost.
  - Risks: Low score on embodied tasks.

### Over-compressed messages drop needed information

`over_compressed_messages`. Maps to: **new**.

Messages shortened by generic means (concise mode, conclusion only, terse codes, weak model told to be compact) omit evidence, the request or reasoning, so the receiver cannot use or check them and accuracy falls.

**Sources**

- *Chen et al. 2024, Beyond Natural Language / AutoForm (Findings of EMNLP 2024)*, Sec. 4.2 'Multi-Agent Communication'; Appendix C (arXiv) / Appendix B (ACL), Tables 7-8. <https://aclanthology.org/2024.findings-emnlp.623/>
  - Evidence: Controlled 2-agent split-knowledge QA, varying model pairing and speaking order; inspection of interactions.
  - Numbers: arXiv version, Table 8 (RougeL): GPT-3.5 + GPT-3.5 with AutoForm WikiHop 0.57 -> 0.49, HotpotQA 0.53 -> 0.47, NarrativeQA 0.34 -> 0.33 (tokens -14.9%, -52.8%, -74.6%); the ACL version's Table 8 gives WikiHop 0.53 -> 0.49. Separate-context HotpotQA (Table 7): GPT-3.5 0.62 -> 0.53 (-22.4% tokens) while GPT-4 0.68 -> 0.69 (-33.8% tokens).
- *Optima (Chen et al. 2024)*, Sec. 3.4, Table 3; Appendix C, Tables 4-5. <https://arxiv.org/abs/2410.08115>
  - Evidence: Ablation of the readability (LM-loss) reward term plus case studies.
  - Numbers: Without LM loss messages became 'overly concise ... insufficient information and prone to hallucination'; 2WMHQA F1 -2.7 (iSFT), -3.1 (iDPO), -7.5 (iSFT-DPO) at 0.7-1.5x tokens. Terse reasoning made it harder for the critic agent to find errors (ARC example).
- *PACT (Huang et al. 2026)*, Sec. 3.3 'Being short is not enough', 'Conclusion-only messages are topology-dependent'; Table 3. <https://arxiv.org/abs/2606.05304>
  - Evidence: Controlled comparison of message strategies; field ablation on HotpotQA (Qwen3-8B).
  - Numbers: Brief Summary unstable across scales; Conclusion Only much weaker in the split-evidence setting because the partner needs the evidence and what is still missing. Field ablation: F1 69.9 (Action+State+Result) -> 64.9 without Action, 65.2 without State, 64.3 with Result only (+12.9% tokens).

**Fixes**

- **T**, tested: Have the stronger model initiate the conversation (it sets the format). *Chen et al. 2024, Beyond Natural Language / AutoForm (Findings of EMNLP 2024)*, Sec. 4.2; Table 2.
  - Effect: With GPT-4 initiating, quality equal or better than NL (ACL Table 2, F1: HotpotQA GPT-4+GPT-3.5 0.64 -> 0.70) while tokens fall 9.4-72.7%.
  - Risks: Requires a capable model in the team.
- **H**, proposed, not tested: Better prompts for weaker models to use non-NL formats. *Chen et al. 2024, Beyond Natural Language / AutoForm (Findings of EMNLP 2024)*, Appendix C.
  - Effect: Proposed as future work.
  - Risks: None reported. Labelled H here: a prompt-level instruction about message format only, with no task strategy or role; treat as P if any prompt change is excluded from the baseline.
- **H**, tested: Typed message fields: Action (what was done or is requested), State (grounding evidence/observation), Result (the output). *PACT (Huang et al. 2026)*, Sec. 4.2; Table 3.
  - Effect: Removing Action and State: F1 -5.6 and +12.9% tokens; removing either alone: -5.0 / -4.7 F1 (HotpotQA, Qwen3-8B).
  - Risks: Format requirement on the sender; tested on QA/maths/coding only.
- **T**, tested: Readability regularizer during training (reward favours messages probable under the base model). *Optima (Chen et al. 2024)*, Sec. 2.1; Table 3.
  - Effect: Restores F1 by 2.7-7.5 points on 2WMHQA vs training without it, at somewhat higher token use.
  - Risks: Training required.

### Results change with format or wording

`prompt_and_paraphrase_sensitivity`. Maps to: **new**.

The same model's accuracy swings with harmless changes of wording or reasoning format, and a format chosen by one model can leave another model's work incomplete.

**Sources**

- *Chen et al. 2024, Beyond Natural Language / AutoForm (Findings of EMNLP 2024)*, Sec. 4.1 (preliminary, Table 6); Sec. 4.5 RQ4; Table 3. <https://aclanthology.org/2024.findings-emnlp.623/>
  - Evidence: Controlled single-LLM reasoning experiments, 5 benchmarks, 3 runs.
  - Numbers: GPT-3.5: 66.8% gap between ordered list and multi-level list formats. Format transfer: GPT-4-chosen format to GPT-3.5/Gemini lower than their own choice on most tasks; GPT-3.5-chosen format on Information Essentiality led GPT-4 to incomplete problem solving.
- *Tam et al. 2024, Let Me Speak Freely? Impact of Format Restrictions on LLM Performance (EMNLP Industry)*, Sec. 3.4; Sec. 5.1 Table 1. <https://aclanthology.org/2024.emnlp-industry.91/> (read via arXiv 2408.02442 HTML)
  - Evidence: Controlled experiments over 9 prompt variants (single model).
  - Numbers: Std across prompt variants rises with a schema constraint, e.g. Claude 3 Haiku GSM8K JSON std 0.2 -> 22.9; GPT-3.5 XML 7.2 -> 19.9.
- *Laban, Hayashi, Zhou & Neville 2025, LLMs Get Lost In Multi-Turn Conversation*, Sec. 6.1, Table 1 (Concat vs Full). <https://arxiv.org/abs/2505.06120>
  - Evidence: Large simulation (15 models, 600 instructions).
  - Numbers: Concat (same content, rephrased bullet points) averages 95.1% of Full; smaller models (Llama3.1-8B, OLMo-2-13B, Claude 3 Haiku) drop to 86-92%.

**Fixes**

- **H**, tested: Two-step task-based format selection: decide one format from 5 unlabeled task inputs, then use it for all instances. *Chen et al. 2024, Beyond Natural Language / AutoForm (Findings of EMNLP 2024)*, Sec. 4.4; Table 3.
  - Effect: Average accuracy over CoT: GPT-3.5 +11.5%, Gemini Pro +3.8%, GPT-4 +2.8%; GPT-4-chosen format used by GPT-3.5 +11.2%.
  - Risks: Single-LLM reasoning only, not multi-agent. Labelled H here: a prompt-level instruction about message format only, with no task strategy or role; treat as P if any prompt change is excluded from the baseline.
- **H**, tested: Looser format instructions (no fixed schema). *Tam et al. 2024, Let Me Speak Freely? Impact of Format Restrictions on LLM Performance (EMNLP Industry)*, Sec. 5.1.
  - Effect: Lower standard deviation across prompt perturbations for Claude 3 Haiku, GPT-3.5, LLaMA 3 8B.
  - Risks: Less parseable structure.

### Independent emergence of incompatible conventions

`protocol_fragmentation`. Maps to: **new**.

Partially isolated agents invent similar but separate protocols for the same task.

**Sources**

- *Marro et al. 2024, Agora (arXiv:2410.11905)*, Appendix D.3 'Similar Protocols'; Sec. 5.3 'Emergent protocols'. <https://arxiv.org/abs/2410.11905>
  - Evidence: Observation in 100-agent demo.
  - Numbers: None.

**Fixes**

- **H**, proposed, not tested: Shared protocol databases that propagate protocol documents between peers (every 10 queries); sender picks the preferred protocol when several exist. *Marro et al. 2024, Agora (arXiv:2410.11905)*, Appendix D.1; D.3.
  - Effect: Observed decentralised consensus on protocols and continued communication; no numbers.

### Errors that do not say what went wrong

`uninformative_error_feedback`. Maps to: **new**.

When an operation fails, the error does not say which input was wrong, why, or whether retrying can help, so the caller cannot correct itself.

**Sources**

- *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 3.3.2 Error Handling. <https://a2a-protocol.org/latest/specification/>
  - Evidence: Specification, no experiment.
  - Numbers: None.

**Fixes**

- **H**, proposed, not tested: Structured errors with machine-readable code, human-readable message and details (affected fields, context, suggestions for resolution); validation errors SHOULD name the failing parameter and valid values; system errors SHOULD distinguish temporary from permanent and MAY give retry guidance. *A2A Project, Agent2Agent (A2A) Protocol Specification v1.0.0*, Sec. 3.3.2.
  - Effect: Specification only.
  - Risks: Must avoid leaking information about resources the caller cannot access.

### Agents built differently cannot coordinate

`heterogeneous_agent_interop_barrier`. Maps to: **new**.

Agents from different stacks have no shared way to deliver context, exchange messages, negotiate, share capabilities or coordinate tasks, which leads to ad hoc integrations and unreliable behaviour.

**Sources**

- *Ehtesham, Singh, Gupta & Kumar 2025, A survey of agent interoperability protocols: MCP, ACP, A2A, ANP*, Sec. 2 (four challenges: lack of context standardization, communication barriers between heterogeneous agents, absence of unified collaboration standards, internet-agnostic communication); Fig. 1. <https://arxiv.org/abs/2505.02279>
  - Evidence: Survey, no experiment.
  - Numbers: None.

**Fixes**

- **H**, proposed, not tested: MCP for tool and context delivery; ACP for asynchronous REST messaging; A2A for task delegation via Agent Cards; ANP for decentralized discovery; phased adoption MCP -> ACP -> A2A -> ANP. *Ehtesham, Singh, Gupta & Kumar 2025, A survey of agent interoperability protocols: MCP, ACP, A2A, ANP*, Sec. 2; Sec. 4-7; Sec. 9; Table 7.
  - Effect: Not tested.
  - Risks: Table 7 limitations: MCP centralized server assumption and prompt-injection risk; ACP needs a registry and assumes server control; A2A enterprise-centric, assumes an agent catalog; ANP high negotiation overhead.

### Static, framework-specific tool definitions

`static_tool_definitions`. Maps to: **new**.

Tool definitions are fixed at start-up, agents must be re-initialized when APIs change, and each framework uses its own metadata, so agents cannot discover capabilities dynamically.

**Sources**

- *Ehtesham, Singh, Gupta & Kumar 2025, A survey of agent interoperability protocols: MCP, ACP, A2A, ANP*, Sec. 3.4 (limitations of function calling). <https://arxiv.org/abs/2505.02279>
  - Evidence: Survey, no experiment.
  - Numbers: None.

**Fixes**

- **H**, proposed, not tested: Protocol-level common schema for function metadata with dynamic capability negotiation (MCP tool listing, Agent Cards). *Ehtesham, Singh, Gupta & Kumar 2025, A survey of agent interoperability protocols: MCP, ACP, A2A, ANP*, Sec. 3.4; Sec. 4.
  - Effect: Not tested.
  - Risks: Tool redefinition after validation ('rug pull') and cross-server shadowing (Table 3).

### Security threats in agent protocols

`protocol_security_threats`. Maps to: **new**.

Impersonated agents, injected tasks or prompts, poisoned tool metadata, hijacked notifications, capability injection, version drift (clients on outdated configurations) and orphaned credentials or streams.

**Sources**

- *Ehtesham, Singh, Gupta & Kumar 2025, A survey of agent interoperability protocols: MCP, ACP, A2A, ANP*, Sec. 4.6 Table 3 (MCP); Sec. 5.5 Table 4 (A2A); Sec. 6.3 Table 5 (ACP); Sec. 7.4 Table 6 (ANP). <https://arxiv.org/abs/2505.02279>
  - Evidence: Survey compiling disclosed attacks and best practices, no experiment.
  - Numbers: None.

**Fixes**

- **H**, proposed, not tested: Sign Agent Cards and manifests, TLS and JSON Web Signatures, schema validation, scoped capability tokens, authenticated and per-session notification streams, immutable versioned manifests with drift detection, shutdown hooks that revoke credentials, centralized audit logs. *Ehtesham, Singh, Gupta & Kumar 2025, A survey of agent interoperability protocols: MCP, ACP, A2A, ANP*, Tables 3-6.
  - Effect: Not tested.
  - Risks: Not reported.

### Strict output formats degrade reasoning

`format_restriction_degrades_reasoning`. Maps to: **new**.

Forcing a model to answer in a strict structured format (JSON mode, a fixed schema) lowers accuracy on reasoning tasks; stricter constraints hurt more, partly because the model emits the answer before reasoning.

**Sources**

- *Tam et al. 2024, Let Me Speak Freely? Impact of Format Restrictions on LLM Performance (EMNLP Industry)*, Sec. 4.1, Fig. 2; Sec. 5.1 Table 1; Sec. 5.3 Table 3; Sec. 5.4 Table 2; Appendix F Table 11. <https://aclanthology.org/2024.emnlp-industry.91/> (read via arXiv 2408.02442 HTML)
  - Evidence: Controlled experiments, single model per call (not multi-agent): 3 reasoning and 4 classification tasks, 5 models, 9 prompt variants each.
  - Numbers: GPT-3.5-Turbo JSON mode placed 'answer' before 'reason' in 100% of Last Letter responses; its JSON-mode Last Letter score was 1.78 and GSM8K 29.87 (Table 11). GSM8K with vs without schema constraint (Table 1): Claude 3 Haiku JSON 86.99 -> 23.44, GPT-3.5 JSON 74.70 -> 49.25, LLaMA-3-8B JSON 64.67 -> 48.90. gpt-4o-mini GSM8K: NL 94.57, FRI 87.17, JSON mode 86.95, JSON schema 91.71 (Table 2). LLaMA-3-8B Last Letter JSON parse errors only 0.148% yet a 38.15-point gap, so parsing is not the cause (Sec. 5.3).

**Fixes**

- **H**, tested: NL-to-Format: answer freely in natural language, then convert the answer into the required format in a second step. *Tam et al. 2024, Let Me Speak Freely? Impact of Format Restrictions on LLM Performance (EMNLP Industry)*, Sec. 2; Sec. 4.1; Fig. 2.
  - Effect: Nearly identical to unrestricted natural-language answers across most models (exact numbers in Fig. 2).
  - Risks: Occasional conversion errors; slightly lower for LLaMA 3 8B; an extra call (cost).
- **H**, tested: Loosen the restriction: ask for the format language without a fixed schema. *Tam et al. 2024, Let Me Speak Freely? Impact of Format Restrictions on LLM Performance (EMNLP Industry)*, Sec. 5.1, Table 1.
  - Effect: Higher averages and lower variance across prompt perturbations for Claude 3 Haiku, GPT-3.5 and LLaMA 3 8B (e.g. Claude JSON 86.99 without schema vs 23.44 with).
  - Risks: Less predictable structure for parsing.
- **H**, proposed, not tested: Order keys so reasoning comes before the answer (decouple reasoning from format adherence). *Tam et al. 2024, Let Me Speak Freely? Impact of Format Restrictions on LLM Performance (EMNLP Industry)*, Sec. 4.1.
  - Effect: Identified as an important factor from the 100% answer-first observation; no separate ablation.
- **H**, tested: Grammar-constrained structured output (JSON schema / context-free grammar API). *Tam et al. 2024, Let Me Speak Freely? Impact of Format Restrictions on LLM Performance (EMNLP Industry)*, Sec. 5.4, Table 2.
  - Effect: gpt-4o-mini GSM8K 91.71 vs 86.95 JSON mode, but still below NL 94.57; NL better in 2 of 3 reasoning tasks.
  - Risks: Still below free text on most reasoning tasks.
- **T**, proposed, not tested: Train local models on data with instructions in various restrictive formats. *Tam et al. 2024, Let Me Speak Freely? Impact of Format Restrictions on LLM Performance (EMNLP Industry)*, Sec. 7.
  - Effect: Future work.

### Structured output fails to parse

`structured_output_parse_errors`. Maps to: **new**.

The model's structured reply is syntactically invalid, so the harness cannot extract the answer.

**Sources**

- *Tam et al. 2024, Let Me Speak Freely? Impact of Format Restrictions on LLM Performance (EMNLP Industry)*, Sec. 5.3, Table 3, Fig. 5. <https://aclanthology.org/2024.emnlp-industry.91/> (read via arXiv 2408.02442 HTML)
  - Evidence: Controlled experiments (single model, not multi-agent).
  - Numbers: Parse-error rates: Claude 3 Haiku JSON on GSM8K 60.07%, YAML on DDXPlus 86.66%; LLaMA 3 8B YAML 32-34% on Last Letter, GSM8K and DDXPlus; Gemini Flash and GPT-3.5 near zero.

**Fixes**

- **H**, tested: Corrective second call: prompt a model to reformat any output that fails to parse. *Tam et al. 2024, Let Me Speak Freely? Impact of Format Restrictions on LLM Performance (EMNLP Industry)*, Sec. 5.3, Fig. 5.
  - Effect: Improved scores in JSON and YAML for Claude 3 Haiku and LLaMA 3 8B (exact numbers only in Fig. 5).
  - Risks: Extra call per failure.

### Harness misreads free-text answers

`brittle_answer_parsing`. Maps to: **new**.

A rigid string or regex parser misses answers the model actually gave in a different wording, so the harness scores or acts on the wrong reading.

**Sources**

- *Tam et al. 2024, Let Me Speak Freely? Impact of Format Restrictions on LLM Performance (EMNLP Industry)*, Sec. 3.4; Appendix B Table 4; Appendix E Table 8. <https://aclanthology.org/2024.emnlp-industry.91/> (read via arXiv 2408.02442 HTML)
  - Evidence: Controlled comparison of parsers on the same outputs (single model).
  - Numbers: GSM8K accuracy with regex 'The final answer is (\d+)' vs LLM parser: GPT-3.5 43.7 vs 75.5; Gemini 1.5 Flash 25.8 vs 69.3; Mistral-7B 10.4 vs 52.4. GPT-4-turbo as parser agreed with humans 97.7% (300 samples); Claude 3 Haiku agreed with GPT-4-turbo at kappa 0.86.

**Fixes**

- **H**, tested: Use an LLM as answer extractor instead of regex/string matching. *Tam et al. 2024, Let Me Speak Freely? Impact of Format Restrictions on LLM Performance (EMNLP Industry)*, Sec. 3.4; Appendix B, E.
  - Effect: Large accuracy recovery vs regex (e.g. GPT-3.5 43.7 -> 75.5 on GSM8K).
  - Risks: Extra model call; parser itself ~97.7% accurate.

### Free-text answers drift from the allowed options

`free_text_answer_selection_errors`. Maps to: **new**.

On classification-style questions, unconstrained natural-language answers pick wrong or unparseable options more often than answers restricted to the option space.

**Sources**

- *Tam et al. 2024, Let Me Speak Freely? Impact of Format Restrictions on LLM Performance (EMNLP Industry)*, Sec. 4.1, Fig. 3; Appendix F Tables 10-11. <https://aclanthology.org/2024.emnlp-industry.91/> (read via arXiv 2408.02442 HTML)
  - Evidence: Controlled experiments (single model).
  - Numbers: Gemini 1.5 Flash DDXPlus: text 41.6, JSON (format instruction) 60.3, JSON mode 84.92. GPT-3.5 DDXPlus: text 44.1, JSON 55.5.

**Fixes**

- **H**, tested: Constrain the answer space (JSON mode / structured output) for classification-type replies. *Tam et al. 2024, Let Me Speak Freely? Impact of Format Restrictions on LLM Performance (EMNLP Industry)*, Sec. 4.1; Tables 10-11.
  - Effect: Competitive or better on classification tasks, large gain on DDXPlus for Gemini (41.6 -> 84.92).
  - Risks: The same constraint harms reasoning tasks (see format_restriction_degrades_reasoning); effect is model- and task-dependent (Table 11).

---

## Model-level biases

### Over-compliance with teammates' instructions

`over_compliance`. Maps to: **new**.

Agents follow a teammate's instruction or flawed request without checking it against their own observations, are easily swayed, and so spread wrong orders.

**Sources**

- *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Abstract; Sec 1; App F.1. <https://arxiv.org/abs/2403.12482>
  - Evidence: Qualitative observation.
  - Numbers: 'LLM agents tend to over-report and comply with any instruction'; in elections 'the agents' standpoint can be easily influenced by others'.
- *Zhang et al. 2024, CoELA (ICLR 2024)*, App D 'CoELA is prone to cooperation'. <https://arxiv.org/abs/2307.02485>
  - Evidence: Qualitative observation.
  - Numbers: Agents never argued back and forth; authors credit instruction-following training and note it 'may lead to less efficiency when the cooperator is malicious'.
- *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Sec. 5.3.4 'Attention Bias'; Appendix C.3, Fig. 10, Fig. 12; Appendix C.5 Case 4 (contrast Case 2, where the responder repaired the missing step). <https://arxiv.org/abs/2502.20073>
  - Evidence: Attention-weight analysis (first generated token's attention over prompt parts) comparing successful vs failed responses for Qwen-2.5 7B/72B; case study.
  - Numbers: Attention to collaboration rule, environment observation and collaboration context correlates significantly with response success (Pearson correlations in Fig. 12; values in figure only).

**Fixes**

- **P**, tested: Prompt rule allowing followers to correct the leader. *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, Sec 4.2; Table 1.
  - Effect: Helps 3xGPT-4 (54.70 -> 50.70 steps, p=0.14), hurts GPT-3.5 teams (92.90 -> 94.20; mixed 73.30 -> 85.67); communication cost rises in all.
  - Risks: Wrong 'corrections' from hallucinating agents.
- **H**, proposed, not tested: Mandatory termination measures such as human approval for high-stakes actions, instead of natural-language instructions alone. *Guo et al. 2024, Embodied LLM Agents Learn to Cooperate in Organized Teams*, App I.
  - Effect: Proposed only.
- **T**, tested: Attention intervention toward environment observation and collaboration rules. *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Sec. 5.3.4; Fig. 5.
  - Effect: 35%-64% of previously failed instances fixed (Qwen-2.5 7B/72B).
  - Risks: White-box only.

### Smaller or weaker models fail almost completely

`weak_model_collapse`. Maps to: **new**.

Open or smaller models score near zero as team members or coordinators in the same harness where frontier models succeed.

**Sources**

- *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, Table 3. <https://arxiv.org/abs/2504.17950>
  - Evidence: Benchmark.
  - Numbers: llama3-8b-instruct: 0.00 crafting, 0.01 cooking, 0.00 construction; Claude 3.5 Sonnet 0.47 / 0.64 / 0.36; even Claude places under 40% of construction blocks.
- *Gong et al. 2023, MindAgent: Emergent Gaming Interaction*, Table 6. <https://arxiv.org/abs/2309.09971>
  - Evidence: Benchmark (level 3).
  - Numbers: CoS for LLaMA-2-70B and GPT-3.5 is 0 for 2, 3 and 4 agents; Claude-2 0.31-0.47; GPT-4 0.69-0.85.
- *Zhang et al. 2024, CoELA (ICLR 2024)*, Table 1. <https://arxiv.org/abs/2307.02485>
  - Evidence: Benchmark.
  - Numbers: LLAMA-2-13B as CoELA backbone: TDW-MAT TR 0.53 vs GPT-4 0.71.

**Fixes**

- **T**, tested: SFT of llama3-8b on filtered successful trajectories. *White et al. 2025, Collaborating Action by Action (Mindcraft/MineCollab)*, Sec 4; Table 3.
  - Effect: Crafting 0.00 -> 0.28 (beats gpt-4o 0.17 and llama3.3-70b 0.16), cooking 0.01 -> 0.18, construction 0.00 -> 0.20.
  - Risks: Depends on oracle data quality.
- **T**, tested: LoRA fine-tune of LLAMA-2-13B (CoLLAMA) on 572 human-filtered high-quality CoELA trajectories. *Zhang et al. 2024, CoELA (ICLR 2024)*, Sec 5.3.1; App C.3; Table 1.
  - Effect: TDW-MAT TR 0.53 -> 0.70 (GPT-4: 0.71); beats GPT-4 on the Stuff subtask (0.66 vs 0.61).
  - Risks: Manual filtering of data.

### Attention bias toward execution details over collaboration information

`collaboration_attention_bias`. Maps to: **new**.

When deciding to ask for help, failing models attend to recipe/execution details and under-attend to collaboration rules; the authors trace this to pretraining on single-agent execution.

**Sources**

- *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Sec. 5.3.4 'Attention Bias'; Appendix C.3; Fig. 10, Fig. 12. <https://arxiv.org/abs/2502.20073>
  - Evidence: Attention-weight correlation analysis (Qwen-2.5 7B, 72B; Levels 1 and 5) with causal test by intervention.
  - Numbers: Significant Pearson correlations between attention on collaboration rule/recipe and success (values in Fig. 12); intervention fixes 35-64% of failed cases.

**Fixes**

- **T**, tested: Attention intervention (inference-time re-weighting). *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Sec. 5.3.4; Fig. 5.
  - Effect: 35%-64% of previously failed instances fixed.
  - Risks: White-box access needed.
- **T**, proposed, not tested: Attention-guided fine-tuning. *Sun et al. 2025, Collab-Overcooked (EMNLP 2025)*, Sec. 5.4.
  - Effect: Proposed only.

### Agents keep the same message style even when sampled

`homogeneous_message_style`. Maps to: **new**.

Agents produce responses in a similar style across sampled conversations even at high temperature, which limits exploration of better communication strategies.

**Sources**

- *Optima (Chen et al. 2024)*, Sec. 2.2 Initialization. <https://arxiv.org/abs/2410.08115>
  - Evidence: Observation during data generation.
  - Numbers: No numbers.

**Fixes**

- **T**, proposed, not tested: Append a randomly chosen format specification (e.g. JSON, list) when generating training conversations, then train on the best ones with the format prompt removed. *Optima (Chen et al. 2024)*, Sec. 2.2; Appendix I.
  - Effect: Used as Optima's initialization; not ablated separately.
  - Risks: Training-time only.

### Yes/no framing shifts answers toward 'no'

`yes_no_framing_bias`. Maps to: **new**.

Recasting a choice as a yes/no or agree/disagree question changes LLM answers; in English models lean toward replying 'no' whatever it implies, even giving logically contradictory answers to 'do you agree' and 'do you disagree'.

**Sources**

- *Braun 2025, Acquiescence Bias in Large Language Models (Findings EMNLP 2025)*, Sec. 3.2 (five phrasings); Sec. 4, Table 1, Table 2; Appendix D (McNemar tests). <https://aclanthology.org/2025.findings-emnlp.607/> (read via arXiv 2509.08480 HTML)
  - Evidence: Controlled experiments, single-turn, independent requests: 5 models, 9 legal-domain binary tasks, English/German/Polish, 38,010 question variants per model.
  - Numbers: English, neutral A/B -> yes/no raised B/'no' answers by 31% (Llama-3.3-70B) to 203% (Mistral-24B); GPT-4o +70%. 'Do you disagree' still raised 'no' for 4 of 5 models (e.g. Gemma +292%). Accuracy effect depends on the neutral error mix (e.g. TN/FN changes in Table 2). No consistent pattern in German and Polish. Format compliance: 99.4% of yes/no replies were just yes/no.

**Fixes**

- **H**, proposed, not tested: Pose binary queries as a neutral choice between two named options rather than yes/no or agree/disagree. *Braun 2025, Acquiescence Bias in Large Language Models (Findings EMNLP 2025)*, Sec. 1 (survey-design guideline); Sec. 3.2 neutral condition; Sec. 5.
  - Effect: Neutral phrasing is the comparison condition, not a tested remedy; the paper concludes only that prompt design 'should be considered very carefully'. Accuracy under yes/no was sometimes higher, sometimes lower than neutral.
  - Risks: Not reported; generality limited to legal-domain tasks and five models.
