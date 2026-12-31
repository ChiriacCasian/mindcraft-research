# Communication channel structure in LLM multi-agent teams: verified sources

Compiled 2026-12-15 to compare against the Mindcraft harness (each agent holds one 1:1 conversation at a time; a busy agent auto-refuses; starting a new conversation silently ends the current one; no broadcast; no shared board; teams of 3 or 6 same-model agents).

How each source was read:
- "Opened" means I fetched the page and read the passage myself. Quotes marked "verbatim" were checked against the raw page text.
- "(summarizer)" marks a detail I got only through a fetch tool's model summary and did not check against raw text.
- "Unverified" means I did not open the source.

Evidence labels:
- CE = controlled experiment
- BM = benchmark
- OBS = observational
- SYS = system or design paper
- SPEC = specification or docs

---

## 1. Zhu et al. 2025, MultiAgentBench / MARBLE

- **Citation:** Kunlun Zhu, Hongyi Du, Zhaochen Hong, Xiaocheng Yang, Shuyi Guo, Zhe Wang, Zhenhailong Wang, Cheng Qian, Xiangru Tang, Heng Ji, Jiaxuan You. "MultiAgentBench: Evaluating the Collaboration and Competition of LLM agents." ACL 2025 (Long), pp. 8580–8622; arXiv:2503.01935. The ACL venue is confirmed on the ACL Anthology page. The page numbers come from a citing paper's reference list, not from a page I opened.
- **Opened:** https://arxiv.org/abs/2503.01935 ; https://arxiv.org/html/2503.01935v1 (full text, both halves) ; https://arxiv.org/html/2503.01935v2 (first half) ; https://aclanthology.org/2025.acl-long.421/
- **Evidence:** BM.
- **Topology definitions (Sec. 3.1.1):**
  - Star: "a single central planner assigns tasks to all actors and consolidates their feedback."
  - Tree: "a top-level planner delegates tasks to subordinate planners."
  - Graph-mesh: "a network of interconnected actors that communicate directly."
  - Chain: "arranges actors sequentially."
- **Results (Sec. 4.3, verbatim):** "the graph-based protocol excels in research scenarios with the best task performance, planning efficiency, and token usage, while both the star and graph protocols yield similar task scores. In contrast, the tree-based protocol performs poorly, with high token consumption and the lowest task and coordination scores."
  - The abstract says "graph structure performs the best among coordination protocols in the research scenario."
  - In the same experiment, "group discussion" planning "scores the worst across all metrics, possibly because an overly large planning group hinders effectiveness."
- **Corrections to the recollection:**
  - (a) The protocol comparison was run **only in the Research scenario, not in Minecraft**.
  - (b) **No numbers are given in the text or tables** for star/chain/tree/graph, in either v1 or v2. The values exist only in Fig. 5, where token usage is rescaled to 0–100.
  - (c) The text does not rank chain.
- **Minecraft scenario (App. A.9):**
  - Agents build structures from a description. "All the needed blocks are provided in a container near the birthplace of the agents."
  - There is a `handoverBlock` tool ("Hand item to a target player you work with").
  - The turn cap is 20.
  - The text does not specify whether messages are broadcast or 1:1.
  - A "bad communication" example notes "(All rest of 15 iterations have no communication)."
- **Agent-count scaling (research scenario, 1/3/5/7 agents):** "increasing the number of agents leads to a decrease in the overall KPI." The coordination score "improves significantly when moving from 1 to 3 agents."

## 2. Chen et al. 2024, "Scalable Multi-Robot Collaboration with LLMs: Centralized or Decentralized Systems?"

- **Citation:** Yongchao Chen, Jacob Arkin, Yang Zhang, Nicholas Roy, Chuchu Fan. ICRA 2024; arXiv:2309.15943 (v2, 22 Mar 2024). ICRA 2024 is confirmed by the title of the project page. Pages 4311–4317 appear only in citing references and are unverified.
- **Opened:** https://arxiv.org/abs/2309.15943 ; https://arxiv.org/html/2309.15943v2 ; https://yongchao98.github.io/MIT-REALM-Multi-Robot
- **Evidence:** CE (2D environments, plus a 3D demonstration).
- **Framework definitions (verbatim):**
  - DMAS: "Each robot is assigned an LLM planner and another agent to whom it should send its comments. The agents use a turn-taking approach for dialogue … The comments from prior agents in the dialogue are concatenated and included as part of the prompt for the next agent; thus, the prompt length increases over the duration of the dialogue."
  - CMAS: one central LLM plans actions for every robot.
  - HMAS-1: a central LLM proposes an initial plan, then DMAS-style dialogue follows.
  - HMAS-2: a central planner plus a local LLM per robot. Each local LLM checks its assigned action and sends feedback, and the central planner re-plans.
- **Setup:** BoxNet1/2 used 4, 8, 16 and 32 robots. Warehouse and BoxLift used 4, 6, 8 and 10 robots. Each robot count had 10 trials, giving 40 runs per task.
- **Table I success rates (DMAS / HMAS-1 / CMAS / HMAS-2), checked against the raw table:**
  - BoxNet1: 25.0 / 52.5 / 75.0 / 82.5 %
  - BoxNet2: 0.0 / 7.5 / 27.5 / 57.5 %
  - Warehouse: 0.0 / 5.0 / 15.0 / 62.5 %
  - BoxLift: 52.5 / 67.5 / 90.0 / 100.0 %
- **Table I normalized tokens:**
  - BoxNet1: 48.56 / 13.80 / 4.09 / 9.00
  - BoxLift: 50.34 / 24.54 / 1.00 / 21.52
- **Text (verbatim):** "The DMAS framework uses the most API calls and tokens, and also has the lowest task success rate. We observe that the LLM agents in DMAS often take many rounds of dialogue per planning step to decide to act … the agents often repeat what previous agents have said without contributing anything new."
- **Scaling:** "For low numbers of agents, CMAS is competitive with HMAS-2; however, CMAS scales significantly worse to more agents." Per-count curves appear only in Fig. 6, with no numbers in the text.
- **3D demonstration:** CMAS and HMAS-2 both reached 100 % success with 3 and 6 robots.

## 3. Qian et al., MacNet, "Scaling Large Language Model-based Multi-Agent Collaboration"

- **Citation:** Chen Qian, Zihao Xie, YiFei Wang, Wei Liu, Kunlun Zhu, Hanchen Xia, Yufan Dang, Zhuoyun Du, Weize Chen, Cheng Yang, Zhiyuan Liu, Maosong Sun. arXiv:2406.07155 (v3, 17 Mar 2025). The arXiv page names no venue, and I did not confirm one.
- **Opened:** https://arxiv.org/abs/2406.07155 ; https://arxiv.org/html/2406.07155v3
- **Evidence:** BM / CE (topology ablation).
- **Topologies tested:** chain; tree (a "wider" star and a "deeper" tree); graph (mesh = fully connected, layer = MLP-like, random). Agents interact along DAG edges in topological order. Each adjacent pair refines an artifact, and "only the refined artifact, rather than the entire dialogue, is propagated."
- **Correction:** small-world and scale-free networks were **not** tested as named topologies. "Small-world" appears as the explanation for why random graphs do well. An ACL-ARR version abstract on OpenReview mentions a "small-world collaboration phenomenon". I saw that only as a search snippet and did not open it.
- **Table 1 average Quality, checked against the raw table:**

  | Method | Quality |
  |---|---|
  | MacNet-Random | 0.6522 (best) |
  | Mesh | 0.6316 |
  | Star | 0.6267 |
  | Chain | 0.6078 |
  | Tree | 0.6015 |
  | Layer | 0.5629 (worst MacNet variant) |
  | AgentVerse (baseline) | 0.5805 |
  | CoT (baseline) | 0.5757 |
  | AutoGPT (baseline) | 0.5655 |
  | GPTSwarm (baseline) | 0.5163 |

- **Verbatim:** "random topologies consume approximately 51.92% less time than mesh topologies." The abstract says "irregular topologies outperforming regular ones."
- **Collaborative scaling law (verbatim):** "the overall performance follows a logistic growth pattern as agents scale, with collaborative emergence occurring earlier than traditional neural emergence." Also: "most topologies reaching performance saturation with approximately a hundred agents." The paper supports networks of over a thousand agents.

## 4. Li et al. 2024, "Improving Multi-Agent Debate with Sparse Communication Topology"

- **Citation:** Yunxuan Li, Yibing Du, Jiageng Zhang, Le Hou, Peter Grabowski, Yeqing Li, Eugene Ie (Google / Google DeepMind). Findings of EMNLP 2024, pp. 7281–7294, doi:10.18653/v1/2024.findings-emnlp.427; arXiv:2406.11776.
- **Opened:** https://arxiv.org/html/2406.11776v1 ; https://aclanthology.org/2024.findings-emnlp.427/
- **Evidence:** CE.
- **Setup:** 6 agents on regular graphs. Edge density D = 1 is fully connected; D = 2/5 is a neighbor ring. An agent sees only its neighbors' previous-round answers.
- **Results (GPT-3.5, checked against the raw tables):**

  | Task | Fully connected (D = 1) | D = 4/5 | D = 3/5 | D = 2/5 |
  |---|---|---|---|---|
  | MATH | 64.0 ± 1.4 | 67.5 ± 2.0 (−14.6 % cost) | 63.0 ± 1.8 (−29.2 %) | 66.0 ± 2.3 (−41.5 %) |
  | GSM8K | 84.5 ± 1.5 | 83.5 (−12.7 %) | 86.5 (−29.1 %) | 84.5 ± 0.8 (−43.6 %) |

- **Other tasks:** On alignment labeling, cost fell by about 50–53 % at similar accuracy. On MathVista, tokens fell by up to 33.1 % (summarizer).
- **Conclusion (verbatim):** "sparse communication topologies can improve the multi-agent debate framework significantly."
- **Caveat:** the effect is not monotonic. D = 3/5 on MATH scored below the fully connected setup.

## 5. Park et al. 2023, "Generative Agents: Interactive Simulacra of Human Behavior"

- **Citation:** Joon Sung Park, Joseph C. O'Brien, Carrie J. Cai, Meredith Ringel Morris, Percy Liang, Michael S. Bernstein. UIST '23 (Oct 29–Nov 1 2023, San Francisco). The venue is confirmed by the PDF running header. arXiv:2304.03442.
- **Opened:** https://arxiv.org/pdf/2304.03442v2 (text passages read through an extractor)
- **Evidence:** OBS (end-to-end simulation, 25 agents, 2 game days).
- **Channel (verbatim):** "They are aware of other agents in their local area, and the generative agent architecture determines whether they walk by or engage in conversation." "As agents notice each other, they may engage in dialogue—as they do so, information can spread from agent to agent."
  - All the examples are two-party dialogues.
  - I found no broadcast or group channel.
  - I also found no explicit sentence saying conversations are limited to two agents. "Pairwise" is supported by the examples, not by a stated rule.
- **Diffusion (verbatim):** "During the two-day simulation, the number of agents who knew about Sam's mayoral candidacy increased from one (4%) to eight (32%), and the number of agents who knew about Isabella's party increased from one (4%) to thirteen (52%)." "network density increasing from 0.167 to 0.74." Of 453 awareness responses, 1.3 % (n = 6) were hallucinated.
- **Party:** "On Valentine's Day, five out of the twelve invited agents showed up at Hobbs cafe."

## 6. Chen et al. 2024, "S-Agents: Self-organizing Agents in Open-ended Environment"

- **Citation:** Jiaqi Chen, Yuxian Jiang, Jiachen Lu, Li Zhang (Fudan University). arXiv:2402.04578v1, Feb 2024. Venue not stated.
- **Opened:** https://arxiv.org/html/2402.04578v1
- **Evidence:** SYS with small experiments in Minecraft.
- **Tree of agents (verbatim):** "To avoid the command cycles in GoA [graph of agents] … we propose a directed tree of agents (ToA), which introduces a leadership agent as the root node of the agent tree, with other agents serving as leaf nodes."
  - In GoA, agents can delegate to each other in cycles, which can stall production. A chain cannot adapt its workflow.
  - Each agent's in-degree is capped at one, so no agent receives conflicting directives (summarizer).
- **Hourglass architecture:** perception from the environment and the group is filtered to a single objective (the "bottleneck"), then decomposed by a task planner and an action planner. A progress monitor judges success.
- **Non-obstructive collaboration (verbatim):** "breaks away from the constraint of multiple intelligent agents sharing a fixed convergence beat, allowing agents to asynchronously execute collaborative tasks. This method is designed to alleviate delays induced by the slowest agent in each round." Also: "each agent operates independently. Once they complete their tasks, they directly report to the root agent … we model each agent as an independent asynchronous process that shares a message pool for communication."
- **Contrasted with:**
  - relay or chain execution, which is sequential;
  - round-based parallelism, where results are aggregated after each round by an outer loop.
- **Numbers (verbatim):** "the tree of agents (ToA) outperforms the chain of agents (CoA) and graph of agents (GoA), requiring only 7.5 minutes and 3.8 mPT [mean prompt times]" on "mine 50 logs". The CoA and GoA values appear only in Fig. 7(a).
- **Other numbers (summarizer):** multi-agent teams cut time by about 5.1 and 7.2 minutes against a solo agent on the 50-log and 100-log tasks. One leaf agent gave no significant gain; three leaves sometimes helped.

## 7. Altera.AL 2024, "Project Sid: Many-agent simulations toward AI civilization"

- **Citation:** Altera.AL (A. Ahn, N. Becker, M. Cortes, A. Demirci, M. Du, P. Y. Wang, G. R. Yang, S. Luo, F. Yang, F. Li, M. Willows, S. Carroll, N. Christie, among others). arXiv:2411.00114v1, Oct 2024.
- **Opened:** https://arxiv.org/html/2411.00114v1 (both halves)
- **Evidence:** SYS + OBS (simulations of 10 to 1000+ agents).
- **Channel:** **I could not confirm proximity chat or broadcast.**
  - The paper says only that agents are "free to interact, talk to one another, and perform any action or skill in Minecraft." It gives no radius, broadcast, or addressing rules.
  - Religion spread "as priests and converts traveled to other towns". Influence is measured as "the total non-overlapping area bounded by Pastafarian converts". Both suggest spatially local talk, but the mechanism is never stated.
  - A Fig. 12 phrase about "hearable areas" came only through the summarizer and is unverified.
- **PIANO concurrency (verbatim):** "Agents should be able to think and act concurrently. For instance, slow mental processes, such as self-reflection or planning, should not block agents from responding to immediate threats." "The vast majority of LLM-based agents today primarily use single-threaded, sequential functions." "Each module can be seen as a stateless function that reads and writes to a shared Agent State." "our system consists of 10 distinct modules running concurrently."
- **Coherence (verbatim):** "concurrent modules … can produce independent outputs, making the agent incoherent. For instance, agents say one thing but actually do something else." The fix: a bottlenecked Cognitive Controller whose "decision is broadcast to many other modules. In particular, the decision is used to strongly condition the talk-related modules, which leads to higher coherence between verbal communication and other actions."
- **Note:** "broadcast" here is **intra-agent**, from the controller to the agent's own modules. It is not a channel between agents.

## 8. Blackboard architectures

### 8a. Han & Zhang 2025, "Exploring Advanced LLM Multi-Agent Systems Based on Blackboard Architecture"

- **Citation:** Bochen Han, Songmao Zhang (AMSS, CAS). arXiv:2507.01701v1, Jul 2025. Venue not stated.
- **Opened:** https://arxiv.org/html/2507.01701v1
- **Evidence:** SYS + BM.
- **Design (verbatim):** "The blackboard public space serves as a shared memory in which each LLM agent can read and write … in LbMAS agents communicate solely through the blackboard without any direct contact." The board has a public space and private spaces, the latter for debate or verification. A control unit "selects suitable agents to act in the next round."
- **Results (verbatim):** "outperforming CoT methods by an average of 4.33% and static methods by 5.02%."
  - Table 1 averages: LbMAS 81.68, Chateval 80.56, CoT (Qwen) 80.09, MultiPersona 76.98, Exchange-of-Thought 72.42 (summarizer).
- **Token cost on MATH (Table 3):** LbMAS "managed to cost the second lowest number of tokens."
  - Totals checked against the raw table: MultiPersona 2,171,890 (65.80); Chateval 5,451,820 (70.20); GPTSwarm 5,449,425 (67.25); EoT 8,328,772 (60.40); MaAS 13,012,658 (70.77); AFlow 16,697,032 (69.25).
  - LbMAS row: 4,721,489 tokens at 72.60 (summarizer only).
  - Consensus was reached by all agents in 89.8 % of cases on MMLU, 52.5 % on GPQA and 29.4 % on MATH.
- **Correction:** there is **no master-slave baseline** in this paper. The baselines are CoT, majority vote, static MAS (Chateval, EoT, MultiPersona) and autonomous MAS (GPTSwarm, AFlow, MaAS).

### 8b. Salemi et al. 2025, "LLM-based Multi-Agent Blackboard System for Information Discovery in Data Science"

- **Citation:** Alireza Salemi, Mihir Parmar, Palash Goyal, Yiwen Song, Jinsung Yoon, Hamed Zamani, Hamid Palangi, Tomas Pfister (UMass Amherst, Google Cloud AI Research). arXiv:2510.01285v1, 30 Sep 2025.
- **Opened:** https://arxiv.org/html/2510.01285v1
- **Evidence:** CE / BM (KramaBench and modified DS-Bench and DA-Code).
- **Design (verbatim):** "rather than directly assigning tasks to sub-agents, the main agent posts its requests … on a shared blackboard, which functions as a broadcast channel accessible to all other agents. Each helper agent independently evaluates whether it can respond." Master-slave, by contrast, needs the controller to "maintain an accurate model of each agents capabilities to assign tasks."
- **Results (abstract, verbatim):** "13% to 57% relative improvement in end-to-end task success and up to a 9% relative gain in F1" over the best baseline, which is RAG or master-slave.
  - Data-discovery F1 (Gemini 2.5 Pro, checked against raw): blackboard 0.561, master-slave 0.513, RAG 0.247.
  - End-to-end macro success (summarizer): Gemini 2.5 Pro 28.53 vs 24.01 (master-slave) vs 18.51 (RAG); Claude 4 Opus 31.43 vs 27.63 vs 23.00.
- **Token cost:** none reported.

## 9. Microsoft AutoGen documentation

- **Evidence:** SPEC / docs (stable docs, read 2026-12-15).
- **(a) AgentChat.**
  - Opened: https://microsoft.github.io/autogen/stable/user-guide/agentchat-user-guide/tutorial/teams.html ; https://microsoft.github.io/autogen/stable/user-guide/agentchat-user-guide/selector-group-chat.html
  - RoundRobinGroupChat (verbatim): "all agents share the same context and take turns responding in a round-robin fashion. Each agent, during its turn, broadcasts its response to all other agents, ensuring that the entire team maintains a consistent context."
  - SelectorGroupChat (verbatim): "implements a team where participants take turns broadcasting messages to all other members. A generative model (e.g., an LLM) selects the next speaker based on the shared context." Steps: "The team prompts the selected speaker agent to provide a response, which is then broadcasted to all other participants." "By default, the team will not select the same speak[er] consecutively."
  - Other presets: MagenticOneGroupChat; Swarm ("uses HandoffMessage to signal transitions between agents").
- **(b) Core.**
  - Opened: .../core-user-guide/index.html ; .../core-concepts/topic-and-subscription.html ; .../framework/message-and-communication.html ; .../core-concepts/architecture.html ; .../framework/agent-and-agent-runtime.html
  - Actor model and async messaging (verbatim): "Agents are developed by using the Actor model." "Agents communicate through asynchronous messages, enabling event-driven and request/response communication models."
  - Direct vs broadcast (verbatim): "There are two ways for runtime to deliver messages, direct messaging or broadcast. Direct messaging is one to one: the sender must provide the recipient's agent ID. On the other hand, broadcast is one to many and the sender does not provide recipients' agent IDs."
  - Topics (verbatim): "agent runtime implements a publish-subscribe model through its broadcast API." "A subscription maps topic to agent IDs." "If a topic has no subscription, messages published to this topic will not be delivered to any agent."
  - Request/response (verbatim): "broadcast cannot be used for request/response scenarios. When an agent publishes a message it is one way only." "Awaiting calls to [send_message] will return the return value of the receiving agent's message handler."
  - Runtime (verbatim): the runtime "facilitates communication between agents, manages their identities and lifecycles." SingleThreadedAgentRuntime uses `start()` "to start a background task to process and deliver messages to recepients' message handlers."

## 10. Anthropic Engineering 2025, "How we built our multi-agent research system"

- **Citation:** Jeremy Hadfield, Barry Zhang, Kenneth Lien, Florian Scholz, Jeremy Fox, Daniel Ford. Anthropic Engineering blog, Jun 13, 2025.
- **Opened:** https://www.anthropic.com/engineering/multi-agent-research-system
- **Evidence:** SYS (internal evals; not peer reviewed).
- **Pattern (verbatim):** "Our Research system uses a multi-agent architecture with an orchestrator-worker pattern, where a lead agent coordinates the process while delegating to specialized subagents that operate in parallel."
- **Synchronous execution (verbatim):** "Synchronous execution creates bottlenecks. Currently, our lead agents execute subagents synchronously, waiting for each set of subagents to complete before proceeding. This simplifies coordination, but creates bottlenecks in the information flow between agents. For instance, the lead agent can't steer subagents, subagents can't coordinate, and the entire system can be blocked while waiting for a single subagent to finish searching. Asynchronous execution would enable additional parallelism: agents working concurrently and creating new subagents when needed. But this asynchronicity adds challenges in result coordination, state consistency, and error propagation across the subagents."
- **Numbers (verbatim):**
  - The multi-agent system (Opus 4 lead with Sonnet 4 subagents) "outperformed single-agent Claude Opus 4 by 90.2% on our internal research eval."
  - "multi-agent systems use about 15× more tokens than chats."
  - "token usage by itself explains 80% of the variance" on BrowseComp.
  - Parallel subagents (3–5) and parallel tools (3+) "cut research time by up to 90%."
- **Fit (verbatim):** "some domains that require all agents to share the same context or involve many dependencies between agents are not a good fit for multi-agent systems today … LLM agents are not yet great at coordinating and delegating to other agents in real time."

## 11. FIPA ACL and JADE: several concurrent conversations per agent

### 11a. FIPA ACL Message Structure Specification

- **Citation:** FIPA ACL Message Structure Specification, document SC00061G, FIPA TC Communication, status Standard, 2002/12/03.
- **Opened:** Internet Archive copy `https://web.archive.org/web/2023id_/http://www.fipa.org/specs/fipa00061/SC00061G.html`. I downloaded it and read the full text.
- **Evidence:** SPEC.
- **conversation-id (verbatim):** "Typically this will allow an agent to identify individual conversations with multiple agents … It is required the usage of globally unique values for the conversation-id parameter in order to allow the participants to distinguish between several concurrent conversations."
- **reply-with (verbatim):** "designed to be used to follow a conversation thread in a situation where multiple dialogues occur simultaneously. For example, if agent i sends to agent j a message which contains: reply-with <expr> Agent j will respond with a message containing: in-reply-to <expr>."
- **protocol (verbatim):** any message with a protocol "is considered to belong to a conversation". The initiator must set a conversation-id, and replies must carry the same value.
- **receiver (verbatim):** "may be a single agent name or a non-empty set of agent names. The latter corresponds to the situation where the message is multicast."

### 11b. JADE Programmer's Guide

- **Citation:** F. Bellifemine, G. Caire, T. Trucco (TILAB), G. Rimassa (Univ. Parma). JADE Programmer's Guide, JADE 3.5, last update 18 June 2007.
- **Opened:** mirror at https://www.mit.bme.hu/system/files/oktatas/targyak/8668/06_programmersguide.pdf. jade.tilab.com timed out, and the Internet Archive rate-limited my request. I extracted the text locally.
- **Evidence:** SPEC / docs.
- **Queue (verbatim):** "The platform puts all the messages received by an agent into the agent's private queue. By default (since JADE 2.5) the size of this queue is unlimited." The queue can be read blocking, non-blocking, with a timeout, or by pattern match.
- **MessageTemplate, 3.3.4 (verbatim):** "The JADE behaviour model allows an agent to execute several parallel tasks. However any agent should be provided with the capability of carrying on also many simultaneous conversations. Because the queue of incoming messages is shared by all the agent behaviours, an access mode to that queue based on pattern matching has been implemented … the queue of incoming ACL messages can be accessed via pattern-matching rather than FIFO."
- **Behaviours, 3.4 (verbatim):** "every JADE agent is composed of a single execution thread and all its tasks are modelled and can be implemented as Behaviour objects." The scheduler "carries out a round-robin non-preemptive scheduling policy among all behaviours." "A behaviour can also block, waiting for a message to arrive."
- **Replies, 3.3.1 (verbatim):** "a reply message must be formed … setting the appropriate value for the attribute in-reply-to, using the same conversation-id, etc. JADE helps the programmer in this task via the method createReply()."
- **Topics, 3.3.5 (verbatim):** since 3.5 JADE "also supports topic-based communication … Such messages will be delivered to all agents that registered their interest in that topic."
- **`MatchConversationId`:** confirmed from JADE source (third-party GitHub mirror, 2008 revision; https://raw.githubusercontent.com/mru00/jade_agents/master/src/jade/lang/acl/MessageTemplate.java): "This Factory Method returns a message template that matches any message with a given :conversation-id slot." The method is named in a search snippet of the official javadoc, which I could not open. The guide text does not name it.

## 12. Classic human communication-network experiments

### Originals (not opened; paywalled)

- Leavitt, H. J. (1951). "Some effects of certain communication patterns on group performance." *Journal of Abnormal and Social Psychology*, 46(1), 38–50. doi:10.1037/h0057189. Metadata confirmed via the Crossref API.
- Shaw, M. E. (1964). "Communication Networks." *Advances in Experimental Social Psychology*, 1, 111–147. doi:10.1016/S0065-2601(08)60050-7. Metadata confirmed via Crossref. ScienceDirect returned 403.
- I saw the Shaw 1964 publisher summary only as a search snippet, so it is unverified: "The major network difference is between centralized and decentralized networks … The variable having the most pronounced effect is the kind of task the group must perform."

### Secondary sources opened

1. **Borgatti, S. P. (1997).** "Communication Structure and its Effects on Task Performance." Lecture notes. http://www.analytictech.com/networks/commstruc.htm. Evidence: secondary summary of CE.
   - Setup: 5 people; star (wheel), Y, chain and circle; notes passed through slots; common-symbol task; 15 trials.
   - Results: wheel and Y were "considerably faster"; they used the fewest messages, and the circle used "quite a bit more". The circle made the most errors but also the most corrections.
   - Satisfaction ran circle > chain > Y > wheel. Agreement on who the leader was reached 100 % in the wheel.
   - Theoretical minimum time units: circle 3, Y 4, wheel 5, chain 5. The observed results were the reverse.
   - Simple vs complex table: fewest messages, centralized for both. Least time and least errors, centralized on simple tasks and decentralized on complex ones. Most satisfaction, decentralized for both.
   - Verbatim: "with large systems (many nodes) central nodes can be overwhelmed with communications. In addition, in such systems, most of the network remains idle while waiting for information to filter back from the center."
2. **Reagans, R. E., Volvovsky, H. C., & Burt, R. S. (Jan 2021).** "Centralization, language similarity, and performance: Renovating a classic experiment to identify network effects on team problem solving." Working paper. https://sites.insead.edu/facultyresearch/research/file.cfm?fid=67623. Verbatim: "Shaw (1964) provides an extensive review of the findings from 36 of the initial MIT experiments … When teams are solving a basic problem, team performance is higher in a centralized network, but when the teams are solving more complex problems, the pattern is reversed (Shaw 1964:122-124)."
3. **Harshbarger, D. D. (1969).** *An Investigation of a Structural Model of Small Group Problem Solving.* PhD dissertation, University of North Dakota. https://scispace.com/pdf/an-investigation-of-a-structural-model-of-a-small-group-khx2s97p00.pdf
   - Saturation, attributed to Gilchrist et al. 1954 (verbatim): "A position is said to be saturated when its efficiency of operation is impeded by an overload of incoming messages, or a necessity to communicate too rapidly … if a complex problem were to be introduced, the hub position might become saturated with input and output demands, only some of which could be met."
   - Reviews "(Shaw, 1964; Jones and Gerard, 1967)" generally held that centralized nets suit simple problems and decentralized nets suit complex ones.
   - Its Table 1 synopsis lists Leavitt 1951 as group size 5, wheel fastest, simple task.
4. **University of Oregon PSY 457 lecture notes (Mauro).** https://pages.uoregon.edu/mauro/psy457/comnets.htm. Read through the summarizer only. It covers independence and saturation (citing Shaw 1978): saturation is higher in centralized nets on complex tasks, because messages funnel through the center.

### Discrepancy

- The INSEAD paper says Shaw reviewed 36 experiments. An MDPI peer-review report seen only as a search snippet says 18 studies. Neither was checked against Shaw's chapter.

## 13. Optional: broadcast vs 1:1 in embodied or cooperative games

**No paper found that directly compares a shared broadcast channel with 1:1 private messaging in an embodied game and reports numbers.** I ran two searches only, so this is not exhaustive. The closest sources I opened:

- **Guo, X., Huang, K., Liu, J., Fan, W., Vélez, N., Wu, Q., Wang, H., Griffiths, T. L., Wang, M. (2024).** "Embodied LLM Agents Learn to Cooperate in Organized Teams." arXiv:2403.12482v2. Opened https://arxiv.org/abs/2403.12482 and https://arxiv.org/html/2403.12482v2. Evidence: CE (VirtualHome-Social).
  - Channel (verbatim): "An agent can choose to broadcast a message, select one recipient for a message, choose multiple recipients and send them distinct messages, or remain silent."
  - Disorganized teams send "redundant, repetitive messages and interfere with one another."
  - Designated leader: "improves efficiency by up to 30% with almost no extra communication cost (up to 3%)." For 3×GPT-3.5 over 20 seeds, the improvement was a significant 9.76 %.
  - This compares organizational structure, not broadcast vs 1:1.
- **Jian, H., Li, C., Wang, H., Shuai, J., Guo, J., Yang, Y., Zhang, C. (Apr 2026).** "Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft Game." arXiv:2604.18975v1 (preprint). Opened https://arxiv.org/abs/2604.18975 and https://arxiv.org/html/2604.18975v1. Evidence: CE on construction tasks, **using MindCraft as the free-form communication baseline.**
  - Design: private execution state is kept separate from a gated public coordination channel.
  - MindCraft vs MindCraft + gating:

    | Metric | Standard tasks | Custom tasks |
    |---|---|---|
    | TSR (block-level blueprint accuracy) | 31.1 → 35.7 | 21.5 → 32.8 |
    | CS (environment actions) | 396 → 294 | 184 → 134 |
    | Unnecessary Escalation Rate | 67.8 → 11.3 | 61.3 → 16.0 |
    | Effective Communication Rate | 38.9 → 83.9 | 46.2 → 81.3 |

  - Verbatim: "Baseline models typically default to global communication when encountering errors."
- **White, I., Nottingham, K., Maniar, A., Robinson, M., Lillemark, H., Maheshwari, M., Qin, L., Ammanabrolu, P. (Apr 2025).** "Collaborating Action by Action: A Multi-agent LLM Framework for Embodied Reasoning." arXiv:2504.17950. This is the Mindcraft / MineCollab paper. Opened https://arxiv.org/abs/2504.17950. Evidence: BM.
  - Abstract: communication is "the primary bottleneck in collaborating effectively for current state-of-the-art agents."
  - Performance drops "as much as 15% when they are required to communicate detailed task completion plans."

---

## Could not confirm or corrected

1. **MultiAgentBench:** the topology comparison is not in the Minecraft scenario; it was run only in Research. No numeric per-topology values exist in the text, only Fig. 5. The text does not rank chain.
2. **MacNet:** small-world was not a tested topology; it is used as the explanation for random graphs. No venue confirmed.
3. **Generative Agents:** no explicit rule that conversations are pairwise. All examples are pairwise, and no broadcast exists.
4. **Project Sid:** the inter-agent channel (proximity chat or broadcast) is not described in the paper. "Broadcast" in PIANO is intra-agent, from the Cognitive Controller to the agent's own modules.
5. **Han & Zhang:** no master-slave baseline in the paper.
6. **Salemi et al.:** no token or cost numbers.
7. **Leavitt 1951 and Shaw 1964:** originals not opened; secondary sources used. The number of studies in Shaw's review (36 vs 18) is unresolved.
8. **JADE:** official site unreachable; I used a university mirror of the guide and a GitHub mirror of the source.
9. **Target 13:** no direct broadcast-vs-1:1 comparison found.
10. **Summarizer-only details:**
    - S-Agents multi-vs-solo minute savings
    - Han & Zhang LbMAS token row
    - Salemi end-to-end macro numbers
    - Li et al. MathVista and alignment-labeling cost numbers
    - Project Sid "hearable areas" phrase
