# Constraining inter-agent replies to yes/no or a number: literature review

**Question.** In teams of 3 and 6 same-model LLM agents in Mindcraft (cooking, crafting and construction tasks), agents talk in free natural language. We see the same questions asked again and again, requests that are acknowledged but never carried out, false claims about inventories, and nobody taking ownership of subtasks. The proposal is that every message must get a reply that is either binary (yes/no) or a number. Has this, or something close to it, been studied, and what was found?

**Method.** I opened every reference below on arXiv, the ACL Anthology, a publisher page, an author or institutional copy, or an official site (FAA, A2A). The FIPA site blocks automated access, so those specifications were read from Internet Archive copies of the official pages; both URLs are given. Items I mention from memory without opening them are marked "unverified". Evidence labels: **controlled experiment**, **observational study**, **intervention study** (before/after, not randomized), **benchmark study**, **review/survey**, **theory/position**, **specification** (a standard or official procedure, not evidence of effect).

---

## 1. Classical agent communication languages and interaction protocols

**1.1 Finin, Fritzson, McKay & McEntire (1994). "KQML as an Agent Communication Language." Proc. CIKM '94, ACM, pp. 456-463.**
URL: https://research.cs.umbc.edu/kqml/papers/kqml-acl-html/root2.html
KQML is built on an extensible set of *performatives*: typed speech acts (ask, tell, reply and so on) that wrap an arbitrary content payload. It was designed as the substrate for higher-level protocols such as contract nets and negotiation. The relevant design idea is that the *type* of a message is constrained while its *content* is left open. That is the reverse of the proposal, which constrains the content of the reply.
Evidence: specification/position paper.

**1.2 FIPA (2002). "FIPA Communicative Act Library Specification," SC00037J, Standard.**
URL (official, blocks bots): http://www.fipa.org/specs/fipa00037/SC00037J.html. Read via archive copy: https://web.archive.org/web/20240225011518/http://www.fipa.org/specs/fipa00037/SC00037J.html
The library defines about 22 typed acts, including query-if, query-ref, inform, confirm/disconfirm, request, agree, refuse, failure and not-understood. Its formal annex separates the **closed question** ("Is p?", answered by inform p or inform not-p, or by confirm/disconfirm) from the **open question** (wh-questions answered by a referring expression). This is essentially the proposal's yes/no-versus-value split, standardized in 2002. Even the "binary" acts carry payloads. `refuse` must state the reason for refusing. `agree` carries the conditions under which the agent will act. `not-understood` exists as an escape hatch.
Evidence: specification.

**1.3 FIPA (2002). "FIPA Query Interaction Protocol Specification," SC00027H, Standard.**
URL (official): http://www.fipa.org/specs/fipa00027/SC00027H.html. Archive copy: https://web.archive.org/web/20240815160540/http://fipa.org/specs/fipa00027/SC00027H.html
A `query-if` must be answered with `inform-t/f` (true or false), and a `query-ref` with `inform-result` (the value or objects). Before answering, the participant may `refuse`, and it sends `failure` if it cannot answer. `not-understood` may be sent at any point, and every message carries a conversation-id. This is the closest classical precedent for "every question gets a typed reply". It allows refusal, failure and not-understood, which a pure yes/number rule lacks. The spec itself says real interactions will need elaboration beyond this pattern.
Evidence: specification.

**1.4 FIPA (2002). "FIPA Contract Net Interaction Protocol Specification," SC00029H, Standard.**
URL (official): http://www.fipa.org/specs/fipa00029/SC00029H.html. Archive copy: https://web.archive.org/web/20240730232128/http://www.fipa.org/specs/fipa00029/SC00029H.html
Participants answer a call for proposals (`cfp`) with either a `propose` (a bid, often a price or time, which is a number) or a `refuse`. Once a proposal is accepted it is *binding*: the participant takes on a commitment and must later send `inform-done`/`inform-result`, or `failure`. Because a participant might never reply, the cfp carries a `reply-by` deadline and late bids are rejected. This addresses "acknowledged but never acted on" and "no ownership" directly: acceptance creates an obligation that ends in a completion or failure message.
Evidence: specification.

**1.5 Smith, R. G. (1980). "The Contract Net Protocol: High-Level Communication and Control in a Distributed Problem Solver." IEEE Transactions on Computers C-29(12):1104-1113.**
URL (author's copy): https://www.reidgsmith.com/The_Contract_Net_Protocol_Dec-1980.pdf (DOI 10.1109/TC.1980.1675516)
Tasks are allocated through announcement, bid and award. Announcements carry an *eligibility specification* and a *bid specification* so that bids stay "short and to the point" and irrelevant message traffic is cut. Bids also have an expiration deadline. For transactions that do not need negotiation, Smith adds simpler *directed contracts*. The original source for typed, short replies combined with an explicit owner per task.
Evidence: design paper with worked examples (not a controlled evaluation).

**1.6 Tambe, M. (1997). "Towards Flexible Teamwork." Journal of Artificial Intelligence Research 7.**
URL: https://www.jair.org/index.php/jair/article/view/10193
STEAM bases teamwork on a hierarchy of joint intentions. Team members monitor team performance and reorganize when needed, and a *decision-theoretic communication selectivity* mechanism cuts communication overhead. Tambe argues that "simply fitting individual agents with precomputed coordination plans will not do" because rigid plans cause severe teamwork failures. In short: mandate the obligation to report, but do not hard-code the message script. STEAM builds on Cohen & Levesque (1991), "Teamwork", Noûs (unverified), whose joint-intention theory obliges members to tell teammates when a joint goal is achieved or has become unachievable.
Evidence: implemented system with empirical results in three domains.

**1.7 Yolum, P. & Singh, M. P. (2004). "Reasoning About Commitments in the Event Calculus: An Approach for Specifying and Executing Protocols." Annals of Mathematics and Artificial Intelligence 42(1-3):227-253.**
URL (author's copy): https://www.csc2.ncsu.edu/faculty/mpsingh/papers/mas/amai-03-events.pdf
The authors argue that protocols specified as legal message sequences (finite-state machines, Petri nets) leave multiagent protocols "over-constrained" and limit agents' flexibility. They propose specifying protocols as *commitments* between agents, so that agents can skip, reorder or handle exceptions at run time. This is the standard argument in this literature that the thing to track is the *commitment* created by a reply, not the reply's form. A conference version appeared at AAMAS 2002.
Evidence: formal/theory paper.

---

## 2. Human team communication: closed-loop communication, read-back, grounding

**2.1 Clark, H. H. & Brennan, S. E. (1991). "Grounding in Communication." In Resnick, Levine & Teasley (eds.), *Perspectives on Socially Shared Cognition*, APA.**
URL (author's copy): https://web.stanford.edu/~clark/1990s/Clark,%20H.H.%20_%20Brennan,%20S.E.%20_Grounding%20in%20communication_%201991.pdf
Communication succeeds only when both parties reach the *grounding criterion*: they mutually believe the message was understood well enough for current purposes. People use whichever grounding techniques cost the least collaborative effort in a given medium. In typed media, acknowledgments are costlier, and people try to avoid repairs initiated by others. A bare "yes" is cheap but is weak evidence of understanding. A read-back or a relevant next action is stronger evidence.
Evidence: theory/review chapter.

**2.2 Salas, E., Sims, D. E. & Burke, C. S. (2005). "Is there a 'Big Five' in Teamwork?" Small Group Research 36(5):555-599.**
URL: https://journals.sagepub.com/doi/10.1177/1046496405277134
The review names five core teamwork components: leadership, mutual performance monitoring, backup behavior, adaptability and team orientation. It treats *closed-loop communication*, shared mental models and mutual trust as the coordinating mechanisms that support them. This is the reference usually cited for closed-loop communication as a teamwork primitive.
Evidence: review/theory.

**2.3 El-Shafy, I. A., Delgado, J., Akerman, M., Bullaro, F., Christopherson, N. A. M. & Prince, J. M. (2018). "Closed-Loop Communication Improves Task Completion in Pediatric Trauma Resuscitation." Journal of Surgical Education.**
URL: https://doi.org/10.1016/j.jsurg.2017.06.025 (Europe PMC record: https://europepmc.org/article/MED/28780315)
The authors reviewed 89 video-recorded trauma activations containing 387 verbal orders. Only 32.6% of orders were directed to a named person and 26.1% were closed-loop. Closed-loop orders were completed 3.6 times sooner (HR 3.6): a mean of 1.53 minutes against 4.68. This is the clearest human evidence that a mandatory check-back speeds up execution of requests.
Evidence: observational study (video review, single center).

**2.4 Härgestam, M., Lindkvist, M., Brulin, C., Jacobsson, M. & Hultin, M. (2013). "Communication in interdisciplinary teams: exploring closed-loop communication during in situ trauma team training." BMJ Open 3:e003525.**
URL: https://bmjopen.bmj.com/content/3/10/e003525
Even in trained trauma teams, closed-loop communication was rare: on average 20 call-outs and only 2.8 closed loops per team. Prior trauma team training did not increase its use. An egalitarian leadership style was associated with more closed loops (RR 1.14). The lesson for agents is that closed-loop behavior does not appear unprompted, even when people are trained to use it. It has to be enforced.
Evidence: observational study (simulation).

**2.5 Lee, H., Merry, A. F., Woodward-Krohn, R. & Weller, J. M. (2025). "Use and effectiveness of directed, closed-loop communication in the operating theatre: mixed methods analysis of simulated clinical emergencies." British Journal of Anaesthesia 135(5):1279-1285.**
URL: https://pmc.ncbi.nlm.nih.gov/articles/PMC12597367
The study coded 150 requests for action across 8 simulated emergencies. Requests that were both directed and closed-loop were always completed (100% vs 81%), and closed-loop requests were completed 97% of the time vs 80% without. Directing a request to a named person helped little on its own. The authors catalogued "no verbal response, repetition of request, or an initial response but no action", which are the same three failures we see in Mindcraft.
Evidence: observational/mixed-methods study (small sample).

**2.6 Starmer, A. J., et al. (2014). "Changes in Medical Errors after Implementation of a Handoff Program." New England Journal of Medicine 371:1803-1812.**
URL: https://www.nejm.org/doi/full/10.1056/NEJMsa1405556
I-PASS stands for Illness severity, Patient summary, Action list, Situation awareness/contingencies, and *Synthesis by receiver* (a read-back). Across nine hospitals it was associated with a 23% relative reduction in medical errors and a 30% relative reduction in preventable adverse events, with no negative effect on workflow. Note that I-PASS mixes typed fields (severity category, a to-do list or an explicit "nothing to do") with a free-text summary. It is structure plus free text, not yes/no only.
Evidence: multi-site prospective intervention study (strongest error-reduction evidence in this list).

**2.7 Diaz, M. C. G. & Dawson, K. (2020). "Impact of Simulation-Based Closed-Loop Communication Training on Medical Errors in a Pediatric Emergency Department." American Journal of Medical Quality 35(6):474-478.**
URL (AHRQ PSNet summary): https://psnet.ahrq.gov/issue/impact-simulation-based-closed-loop-communication-training-medical-errors-pediatric-emergency
After closed-loop training, the rate of medical errors in highest-acuity patients fell from 89% to 56% before vs after. The sample was only 9 patients, so this is suggestive only.
Evidence: small before/after intervention study (weak).

**2.8 Prinzo, O. V., Hendrix, A. M. & Hendrix, R. (2006). "The Outcome of ATC Message Complexity on Pilot Readback Performance." FAA Office of Aerospace Medicine, DOT/FAA/AM-06/25.**
URL: https://www.faa.gov/sites/faa.gov/files/data_research/research/med_humanfacs/oamtechreports/200625.pdf
Across 11,159 controller transmissions, about 6% of pilot readbacks contained errors. Readback errors rose significantly with message complexity (r = .196) and with the number of topics per message (r = .180), and requests to repeat rose too. The report also notes that correcting every readback error "could put a strain on the communications system". Short, single-topic messages reduce errors, but verification has a bandwidth cost.
Evidence: observational study (large operational corpus).

**2.9 FAA. Aeronautical Information Manual, Chapter 4, Section 4, para. 4-4-7 "Pilot Responsibility upon Clearance Issuance."**
URL: https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_4.html
Pilots should read back the parts of clearances that contain altitudes, vectors or runway assignments. "The read back of the 'numbers' serves as a double check... and reduces the kinds of communications errors that occur when a number is... misheard or is incorrect." It is the pilot's responsibility to accept or refuse a clearance. This is the closest operational precedent for "numbers must be echoed and acceptance must be explicit".
Evidence: specification (official procedure).

**2.10 FAA. Pilot/Controller Glossary.**
URL: https://www.faa.gov/air_traffic/publications/media/pcg_10-12-17.pdf (current edition: https://www.faa.gov/air_traffic/publications/media/PCG_Chg_2_dtd_1-22-26.pdf)
ROGER means "I have received all of your last transmission. It should not be used to answer a question requiring a yes or a no answer (see AFFIRMATIVE, NEGATIVE)". WILCO means "I have received your message, understand it, and will comply with it". Aviation's restricted vocabulary therefore separates *receipt* (roger), *truth value* (affirmative/negative) and *commitment to act* (wilco). A single "yes" reply merges all three.
Evidence: specification.

**2.11 Heritage, J., Robinson, J. D., Elliott, M. N., Beckett, M. & Wilkes, M. (2007). "Reducing Patients' Unmet Concerns in Primary Care: the Difference One Word Can Make." Journal of General Internal Medicine 22(10):1429-1433.**
URL: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2305862
Physicians asked a closed question in one of two forms. "Is there *something* else...?" eliminated 78% of patients' unmet concerns. "Is there *anything* else...?" was indistinguishable from the control condition, and neither form changed visit length. With closed questions, the *wording of the question* largely decides what information comes back. A yes/no rule moves the burden onto whoever asks the question.
Evidence: field intervention study with a control condition (primary care visits).

**2.12 Entin, E. E. & Serfaty, D. (1999). "Adaptive Team Coordination." Human Factors 41(2):312-325.**
URL: https://journals.sagepub.com/doi/abs/10.1518/001872099779591196
High-performing teams under stress shift from *explicit* coordination (asking) to *implicit* coordination (anticipating needs and pushing information before it is requested). Training teams to make this shift improved performance relative to controls. A related measure is the "information anticipation ratio" (information transfers divided by requests; values above 1 indicate anticipation), described for example in http://www.dodccrp.org/events/6th_ICCRTS/Tracks/Papers/Track6/090_tr6.pdf. This bears on "questions asked over and over": pushing state proactively can replace questions altogether.
Evidence: controlled training experiment.

---

## 3. Multi-agent RL with discrete, binary or low-bandwidth channels

**3.1 Foerster, J. N., Assael, Y. M., de Freitas, N. & Whiteson, S. (2016). "Learning to Communicate with Deep Multi-Agent Reinforcement Learning." NIPS 2016.**
URL: https://arxiv.org/abs/1605.06676 (proceedings: https://papers.nips.cc/paper/6042-learning-to-communicate-with-deep-multi-agent-reinforcement-learning)
The paper introduces RIAL and DIAL. In DIAL, a message passes through a discretise/regularise unit and is reduced to **one bit** at execution time. Agents learned working 1-bit protocols, for example in the switch riddle, and adding channel noise pushed the learned messages into two discrete modes. A binary channel can carry a coordination protocol when the protocol is *learned jointly*. LLM agents do not learn a protocol jointly; they have to infer one from prompts.
Evidence: controlled experiments (simulated tasks).

**3.2 Sukhbaatar, S., Szlam, A. & Fergus, R. (2016). "Learning Multiagent Communication with Backpropagation" (CommNet). arXiv:1605.07736 (published at NIPS 2016; venue not re-checked).**
URL: https://arxiv.org/abs/1605.07736
Across four tasks, continuous communication (CommNet) outperformed models with *discrete* communication. In the hard traffic-junction variant, discrete communication was no better than having none. Restricting the channel's alphabet has a real cost in capacity.
Evidence: controlled experiments.

**3.3 Jorge, E., Kågebäck, M., Johansson, F. D. & Gustavsson, E. (2016). "Learning to Play Guess Who? and Inventing a Grounded Language as a Consequence." NIPS 2016 Deep RL Workshop.**
URL: https://arxiv.org/abs/1611.03218
In this game the asking agent's questions came from a small discrete vocabulary and the answering agent could reply **only "yes" or "no"**. Agents learned grounded questions and a multi-step dialogue. The design needs one question per bit of information: games with four candidate images were given two question-answer rounds. This is the cleanest example of the proposed channel. It works for *identification* tasks whose answer space halves with each question.
Evidence: controlled experiment (toy task).

**3.4 Kottur, S., Moura, J. M. F., Lee, S. & Batra, D. (2017). "Natural Language Does Not Emerge 'Naturally' in Multi-Agent Dialog." EMNLP 2017.**
URL: https://arxiv.org/abs/1706.08502
Most invented languages solved the task but were not interpretable or compositional. Placing *more restrictions on how agents may communicate* pushed them toward human-like, compositional language. Constraints can improve interpretability and consistency, not just efficiency.
Evidence: controlled experiments.

**3.5 Lowe, R., Foerster, J., Boureau, Y-L., Pineau, J. & Dauphin, Y. (2019). "On the Pitfalls of Measuring Emergent Communication." AAMAS 2019.**
URL: https://arxiv.org/abs/1903.05168
Agents' messages can predict their own actions (they appear to communicate) and still have no effect on the listener. Our harness should measure whether a reply *changes the receiver's behavior*, not just whether a reply exists. A yes/no rule can produce many replies with no effect.
Evidence: controlled experiments plus methodological analysis.

**3.6 Singh, A., Jain, T. & Sukhbaatar, S. (2019). "Learning when to Communicate at Scale in Multiagent Cooperative and Competitive Tasks" (IC3Net). ICLR 2019.**
URL: https://arxiv.org/abs/1812.09755
A learned *gate* that decides when to communicate improved performance and convergence as the number of agents grew. *Whether* to talk matters as much as *what format* to use, which is relevant when going from 3 to 6 agents.
Evidence: controlled experiments.

**3.7 Wang, T., Wang, J., Zheng, C. & Zhang, C. (2020). "Learning Nearly Decomposable Value Functions via Communication Minimization." ICLR 2020.**
URL: https://arxiv.org/abs/1910.05366
On StarCraft micromanagement, agents mostly acted independently and messaged only occasionally. More than 80% of communication could be cut without losing performance. Most messages in cooperative tasks are redundant, so pruning is low-risk.
Evidence: controlled experiments.

**3.8 Bard, N., Foerster, J. N., et al. (2020). "The Hanabi Challenge: A New Frontier for AI Research." Artificial Intelligence 280.**
URL: https://arxiv.org/abs/1902.00506
In Hanabi, players can communicate *only* through grounded hint actions (all cards of one color or rank) that cost scarce information tokens. There are too few tokens to resolve every card, so success depends on implicit conventions and reasoning about intent. This is the best-studied cooperative benchmark with a deliberately restricted channel. It shows that restricted channels shift the work to theory-of-mind inference.
Evidence: benchmark/position paper with baselines.

**3.9 Hu, H., Lerer, A., Peysakhovich, A. & Foerster, J. (2020). "'Other-Play' for Zero-Shot Coordination." arXiv:2003.02979.**
URL: https://arxiv.org/abs/2003.02979
Self-play under restricted channels produces "highly specialized conventions that do not carry over to novel partners". This is a risk if a terse protocol lets same-model agents develop private shorthand that a different model or a human cannot read.
Evidence: controlled experiments (Hanabi, including human play).

**3.10 Patel, S., Wani, S., Jain, U., Schwing, A., Lazebnik, S., Savva, M. & Chang, A. X. (2021). "Interpretation of Emergent Communication in Heterogeneous Collaborative Embodied Agents." ICCV 2021.**
URL: https://arxiv.org/abs/2110.05769 (PDF: https://openaccess.thecvf.com/content/ICCV2021/papers/Patel_Interpretation_of_Emergent_Communication_in_Heterogeneous_Collaborative_Embodied_Agents_ICCV_2021_paper.pdf)
In a 3D collaborative navigation task, a symbolic channel with a **vocabulary of two** approached the oracle-map upper bound and was mostly better than unstructured continuous messages. Probabilities collapsed toward 0 and 1, so the messages were effectively binary, and they were grounded in spatial structure. Evidence that binary channels can suffice in *embodied* coordination when the protocol is learned.
Evidence: controlled experiments.

---

## 4. LLM multi-agent systems that structure or restrict communication

### 4a. Mindcraft and embodied LLM teams

**4.1 White, I., Nottingham, K., Maniar, A., Robinson, M., Lillemark, H., Maheshwari, M., Qin, L. & Ammanabrolu, P. (2025). "Collaborating Action by Action: A Multi-agent LLM Framework for Embodied Reasoning" (Mindcraft / MineCollab). arXiv:2504.17950.**
URL: https://arxiv.org/abs/2504.17950
The paper identifies "efficient natural language communication" as the primary bottleneck. Performance dropped by more than 15% when agents had to communicate detailed plans, for example when crafting plans were hidden from some agents or in the Hell's Kitchen cooking variant. All LLMs struggled with 4-5 collaborating agents. The appendix gives examples of agents failing to ask for a plan or failing to execute a plan they had been given. The failures that hurt most in this benchmark are *plan transfer*, which is the information that yes/no or number replies cannot carry.
Evidence: benchmark study with controlled ablations.

**4.2 Zhang, H., Du, W., Shan, J., Zhou, Q., Du, Y., Tenenbaum, J. B., Shu, T. & Gan, C. (2024). "Building Cooperative Embodied Agents Modularly with Large Language Models" (CoELA). ICLR 2024.**
URL: https://arxiv.org/abs/2307.02485
CoELA treats communication as costly: sending a message takes a timestep and messages have a length cap. Its prompts are designed to avoid "inefficient casual chatting". Disabling communication between the AI agents caused *no significant performance drop*, which the authors attribute to how hard efficient communication is. Natural-language messages did raise human trust and cooperation in the user study. The free-form messages were not adding much task value between AI agents.
Evidence: controlled experiments plus user study.

**4.3 Guo, X., Huang, K., Liu, J., Fan, W., Vélez, N., Wu, Q., Wang, H., Griffiths, T. L. & Wang, M. (2024). "Embodied LLM Agents Learn to Cooperate in Organized Teams." arXiv:2403.12482.**
URL: https://arxiv.org/abs/2403.12482
LLM agents "tend to over-report and comply with any instruction", which creates redundancy and confusion. A designated leader improved efficiency, and a human leader did better still. Letting members correct the leader helped GPT-4 teams but hurt GPT-3.5 teams, and raised communication cost in both. Organization prompts refined by a Criticize-Reflect loop reduced communication cost and improved efficiency. Over-compliance means a forced "yes" will be cheap and often meaningless.
Evidence: controlled experiments.

**4.4 Gong, R., Huang, Q., Ma, X., et al. (2023). "MindAgent: Emergent Gaming Interaction." arXiv:2309.09971.**
URL: https://arxiv.org/abs/2309.09971
The paper introduces CuisineWorld and a collaboration-efficiency metric (CoS). It coordinates agents through a *central LLM dispatcher* rather than peer chat, and also demonstrates the approach in Minecraft. Centralized scheduling avoids the peer-to-peer ownership problem by assigning tasks directly.
Evidence: benchmark study.

**4.5 Li, H., Chong, Y. Q., Stepputtis, S., Campbell, J., Hughes, D., Lewis, M. & Sycara, K. (2023). "Theory of Mind for Multi-Agent Collaboration via Large Language Models." EMNLP 2023.**
URL: https://arxiv.org/abs/2310.10701 (ACL Anthology: https://aclanthology.org/2023.emnlp-main.13/)
In a 3-agent cooperative text game, GPT-4 agents suffered "systematic failures in managing long-horizon contexts" and hallucinated the task state. Adding an *explicit belief state* cut rounds to completion from 28.3 to 12.3 and raised valid actions from 71.8% to 86.1%. False state claims are better fixed by giving agents explicit state than by constraining their messages.
Evidence: controlled experiments.

**4.6 Sun, H., Zhang, S., Niu, L., et al. (2025). "Collab-Overcooked: Benchmarking and Evaluating Large Language Models as Collaborative Agents." EMNLP 2025.**
URL: https://arxiv.org/abs/2502.20073
Across 13 LLMs, goal interpretation was strong, but *active collaboration* and *continuous adaptation* were weak. Collaboration *initiation*, meaning issuing a correct and complete request, is "the primary bottleneck", and inaccurate initiation leads to failed responses. Fixing the reply format does not fix a badly formed request.
Evidence: benchmark study.

**4.7 Dong, Y., Zhu, X., Pan, Z., Zhu, L. & Yang, Y. (2024). "VillagerAgent: A Graph-Based Multi-Agent Framework for Coordinating Complex Task Dependencies in Minecraft." Findings of ACL 2024, pp. 16290-16314.**
URL: https://aclanthology.org/2024.findings-acl.964/
VillagerAgent replaces chat with a DAG task decomposer, an agent controller that assigns subtasks, and a *state manager*. It outperformed AgentVerse on VillagerBench and reduced hallucinations. Ownership and state come from structure, not from conversation.
Evidence: benchmark study.

**4.8 Jian, H., Li, C., Wang, H., Shuai, J., Guo, J., Yang, Y. & Zhang, C. (2026). "Gated Coordination for Efficient Multi-Agent Collaboration in Minecraft Game." arXiv:2604.18975.**
URL: https://arxiv.org/abs/2604.18975
The paper separates private execution state from public coordination state and uses a cost-sensitive gate to decide whether an anomaly is worth communicating. On a **MindCraft free-form-communication baseline**, task success rose from 31.1% to 35.7% (standard setting) and from 21.5% to 32.8% (custom setting), with fewer completion steps. Similar gains appeared on VillagerAgent. This is the closest published intervention on the Mindcraft stack itself: it *gates* messages rather than restricting reply types.
Evidence: controlled experiments (preprint).

### 4b. Failure taxonomies and conversational pathologies

**4.9 Cemri, M., Pan, M. Z., Yang, S., et al. (2025). "Why Do Multi-Agent LLM Systems Fail?" (MAST). arXiv:2503.13657.**
URL: https://arxiv.org/abs/2503.13657
The authors annotated more than 1,600 traces from 7 frameworks (kappa 0.88). The inter-agent misalignment category includes conversation reset (2.2%), failure to ask for clarification (6.8%), task derailment (7.4%), information withholding (0.85%), ignoring other agents' input (1.9%) and reasoning-action mismatch (13.2%), each as a share of observed failures. "Reasoning-action mismatch" is the formal name for "said yes, did not do it". Reply format does not address it; tracking execution does.
Evidence: large annotated observational study.

**4.10 Li, G., Hammoud, H. A. A. K., Itani, H., Khizbullin, D. & Ghanem, B. (2023). "CAMEL: Communicative Agents for 'Mind' Exploration of Large Language Model Society." NeurIPS 2023.**
URL: https://arxiv.org/abs/2303.17760
The paper names role flipping, the assistant repeating instructions, **flake replies** ("I will...", promising action "but ultimately fail[ing] to follow through") and **infinite loops of messages** (agents repeatedly thanking each other, sometimes aware they are stuck but unable to stop). The first published description of our "acknowledged but not acted on" pathology. It also warns that mandatory replies can feed politeness loops.
Evidence: qualitative analysis of generated dialogues.

**4.11 Tang, J., Shen, B., Wei, L., et al. (2026). "Empty Commitments: When Agents Promise What They Cannot Deliver." arXiv:2610.01045.**
URL: https://arxiv.org/abs/2610.01045
Open-weight 8-14B models made promises their runtime could not fulfil in 45.9% of responses when no tool existed and nothing was stated; a frontier model did so in 4.4%. A directive capability card removed most failures but caused the most over-refusal. Checking replies in the loop and rewriting flagged ones did better. If a "yes" is enforced, it should be checked against what the agent can actually do.
Evidence: controlled benchmark (single-turn, mocked tools; preprint).

### 4c. Structured, typed or pruned communication in LLM multi-agent systems

**4.12 Hong, S., Zhuge, M., Chen, J., et al. (2024). "MetaGPT: Meta Programming for a Multi-Agent Collaborative Framework." ICLR 2024.**
URL: https://arxiv.org/abs/2308.00352 (proceedings: https://proceedings.iclr.cc/paper_files/paper/2024/hash/6507b115562bb0a305f1958ccc87355a-Abstract-Conference.html)
MetaGPT encodes standard operating procedures (SOPs) as role workflows. Agents "communicate through documents and diagrams (structured outputs) rather than dialogue", and a publish-subscribe message pool lets each role read only what it needs. It is the standard example of replacing chat with typed artifacts plus subscription. The type is attached to a whole *document*, not a one-bit reply.
Evidence: benchmark study (software engineering).

**4.13 Wang, Z., Moriyama, S., Wang, W-Y., Gangopadhyay, B. & Takamatsu, S. (2025). "Talk Structurally, Act Hierarchically: A Collaborative Framework for LLM Multi-Agent Systems" (TalkHier). arXiv:2502.11098.**
URL: https://arxiv.org/abs/2502.11098
Each message is factored into structured fields: message, background and intermediate output. Combined with hierarchical refinement, this outperformed AgentVerse, majority voting, ReAct, GPT-4o and o1 baselines on QA and generation tasks. Structure *adds context fields* rather than removing expressivity.
Evidence: benchmark study (preprint).

**4.14 Marro, S., La Malfa, E., Wright, J., Li, G., Shadbolt, N., Wooldridge, M. & Torr, P. (2024). "A Scalable Communication Protocol for Networks of Large Language Models" (Agora). arXiv:2410.11905.**
URL: https://arxiv.org/abs/2410.11905
Agora is a hybrid meta-protocol: standardized routines for *frequent* exchanges, natural language for *rare* ones, and LLM-written routines in between, framed as resolving an "agent communication trilemma". The direct template for "typed replies for common queries, free text for everything else".
Evidence: system/position paper with demonstrations.

**4.15 Chen, W., Yuan, C., Yuan, J., Su, Y., Qian, C., Yang, C., Xie, R., Liu, Z. & Sun, M. (2024). "Beyond Natural Language: LLMs Leveraging Alternative Formats for Enhanced Reasoning and Communication" (AutoForm). Findings of EMNLP 2024, pp. 10626-10641.**
URL: https://aclanthology.org/2024.findings-emnlp.623/
Letting agents choose a non-natural-language format cut multi-agent token use by up to 72.7% with no loss in effectiveness. The paper also tested **KQML** and **JSON** directly as LLM message formats. On HotpotQA, KQML matched AutoForm's F1 (0.74) but used about 2.7 times the tokens. On NarrativeQA, KQML (0.27) and JSON (0.21) were well below AutoForm (0.43). This is the only paper found that runs a classical agent communication language on LLMs. Rigid ACL formats were not better than flexible structure.
Evidence: controlled experiments (QA tasks).

**4.16 Chen, W., Yuan, J., Qian, C., Yang, C., Liu, Z. & Sun, M. (2024). "Optima: Optimizing Effectiveness and Efficiency for LLM-Based Multi-Agent System." arXiv:2410.08115.**
URL: https://arxiv.org/abs/2410.08115
*Training* agents for communication efficiency gave up to 2.8 times better performance with less than 10% of the tokens on information-exchange tasks (Llama 3 8B). Shorter messages can help rather than hurt, but here they were learned, not imposed.
Evidence: controlled experiments (preprint).

**4.17 Zhang, G., Yue, Y., Li, Z., et al. (2024). "Cut the Crap: An Economical Communication Pipeline for LLM-based Multi-Agent Systems" (AgentPrune). arXiv:2410.02506.**
URL: https://arxiv.org/abs/2410.02506
Pruning redundant messages and communication edges matched state-of-the-art results at $5.6 instead of $43.7, cut tokens by 28-73% when added to existing frameworks, and improved robustness to adversarial agents. Much inter-agent chatter is removable.
Evidence: controlled experiments (preprint).

**4.18 Huang, C., Wu, Y. & Zhang, W. (2026). "What Should Agents Say? Action-state Communication for Efficient Multi-Agent Systems" (PACT). arXiv:2606.05304.**
URL: https://arxiv.org/abs/2606.05304
The authors compared five inter-agent message strategies and found "no fixed strategy is universally optimal". Effective messages keep *action-centered* information. Converting each output into a compact action-state record kept or improved performance with far fewer tokens: a higher resolve rate on OpenHands, and half the input tokens with a flat resolve rate on SWE-agent. The best recent evidence that schema-typed *state* messages beat free-form chat.
Evidence: controlled experiments (preprint).

**4.19 Fourney, A., Bansal, G., Mozannar, H., et al. (2024). "Magentic-One: A Generalist Multi-Agent System for Solving Complex Tasks." arXiv:2411.04468. Implementation: AutoGen source, `_magentic_one/_prompts.py`.**
URLs: https://arxiv.org/abs/2411.04468 ; https://github.com/microsoft/autogen/blob/main/python/packages/autogen-agentchat/src/autogen_agentchat/teams/_group_chat/_magentic_one/_prompts.py
On every turn the Orchestrator fills a "progress ledger" in strict JSON: `is_request_satisfied`, `is_in_loop` and `is_progress_being_made`, each as `{reason: string, answer: boolean}`, plus `next_speaker` and `instruction_or_question` as strings. A stall counter triggers replanning. **This is the closest LLM-system precedent for forced binary answers.** The booleans are self-assessments by a coordinator, not peer replies, and each comes with a mandatory free-text reason.
Evidence: system paper with benchmark results; the boolean ledger was not ablated separately.

**4.20 Wu, Y., Yue, T., Zhang, S., Wang, C. & Wu, Q. (2024). "StateFlow: Enhancing LLM Task-Solving through State-Driven Workflows." arXiv:2403.11322.**
URL: https://arxiv.org/abs/2403.11322
Modeling the interaction as an explicit finite-state machine raised success over ReAct by 13% on InterCode SQL at about 5 times lower cost, and by 28% on ALFWorld at about 3 times lower cost. When the state space is known, explicit state transitions help LLM agents.
Evidence: controlled experiments (preprint).

**4.21 Wei, X., Yuan, J., Chung, H-M. & Yuan, T. (2026). "Communication Alignment in Multi-Agent Systems: From MARL to LLM Agent Communication." Findings of EMNLP 2026, pp. 7005-7024.**
URL: https://aclanthology.org/2026.findings-emnlp.332/
The survey runs a matched-setting comparison on Collab-Overcooked and the Minecraft tasks of MultiAgentBench, across two backbones. The structured-message method (AutoForm) was cheapest (1× tokens) but scored lowest: 48.7-55.9 on Collab-Overcooked and 29.6-32.4 on Minecraft. Thought-exchange and consensus methods scored 72.9-86.2 and 43.2-46.9, at about 11-91 times the tokens. The survey lists "improper schema/primitive design, coverage gaps" as the failure modes of structured message design. In embodied cooking and Minecraft tasks, constraining messages cut cost but also cut success.
Evidence: survey with a small controlled comparison.

### 4d. Protocol standards

**4.22 A2A Project. "Agent2Agent (A2A) Protocol Specification," v1.0.0.**
URL: https://a2a-protocol.org/latest/specification/
A2A messages consist of Parts, which can hold text, file references or structured data. Its defined data model is a typed *task lifecycle*: SUBMITTED, WORKING, INPUT_REQUIRED, AUTH_REQUIRED, COMPLETED, FAILED, CANCELED, REJECTED. Modern standards type the *state of a delegated task*, which corresponds to the commitment we want to track, while message bodies stay free-form.
Evidence: specification.

**4.23 Ehtesham, A., Singh, A., Gupta, G. K. & Kumar, S. (2025). "A survey of agent interoperability protocols: MCP, ACP, A2A, and ANP." arXiv:2505.02279.**
URL: https://arxiv.org/abs/2505.02279
The survey compares MCP (JSON-RPC typed tool calls), ACP (structured multimodal messaging), A2A (task delegation through Agent Cards) and ANP (decentralized discovery). None of these standards restricts *replies* to yes/no or numbers. Typing applies to envelopes, tool schemas and task states.
Evidence: survey.

---

## 5. Costs and risks of over-constraining communication

**5.1 Tam, Z. R., Wu, C-K., Tsai, Y-L., Lin, C-Y., Lee, H-y. & Chen, Y-N. (2024). "Let Me Speak Freely? A Study on the Impact of Format Restrictions on Large Language Model Performance." EMNLP 2024 Industry Track, pp. 1218-1236.**
URL: https://aclanthology.org/2024.emnlp-industry.91/
Strict format constraints, especially JSON-mode constrained decoding, *degrade reasoning* but *improve* classification-style accuracy. Looser restrictions perform better. Answering in natural language and then converting to the format scored nearly the same as unrestricted answers. The practical implication is to let the agent reason freely and only constrain the emitted reply.
Evidence: controlled experiments.

**5.2 Braun, D. (2025). "Acquiescence Bias in Large Language Models." Findings of EMNLP 2025, pp. 11341-11355.**
URL: https://aclanthology.org/2025.findings-emnlp.607/
Recasting a question as yes/no changed LLM answers substantially across models, tasks and three languages. In English, LLMs showed a bias toward **"no"**, unlike humans' yes-bias, regardless of whether "no" meant agreement. The yes/no format itself injects a response bias that depends on how the question is framed.
Evidence: controlled experiments.

**5.3 Zhang, Y., Lu, J. & Jaitly, N. (2024). "Probing the Multi-turn Planning Capabilities of LLMs via 20 Question Games." ACL 2024 (Long), pp. 1495-1516.**
URL: https://aclanthology.org/2024.acl-long.82/
The answering judge may say only "Yes", "No" or "Maybe", and games are capped at 20 turns. Strong models such as GPT-4 beat humans, but weaker fine-tuned models needed about 17-19 turns and won only about 15-27% of games. A binary channel turns one open question into many turns, and success depends on the *asker's* planning ability.
Evidence: benchmark study.

**5.4 Laban, P., Hayashi, H., Zhou, Y. & Neville, J. (2025). "LLMs Get Lost In Multi-Turn Conversation." arXiv:2505.06120.**
URL: https://arxiv.org/abs/2505.06120
In more than 200,000 simulated conversations, spreading information across turns cut LLM performance by 39% on average. Most of the drop came from unreliability, because models make early assumptions and commit prematurely. If yes/no replies force agents to gather information over many turns, this cost applies.
Evidence: large controlled simulation study.

**5.5 Suchman, L. (1994). "Do Categories Have Politics? The language/action perspective reconsidered." Computer Supported Cooperative Work 2:177-190.**
URL (institutional copy): http://www.lancaster.ac.uk/fass/doc_library/sociology/Suchman_categories_1994.pdf
The paper critiques THE COORDINATOR, a 1980s system that made users label each message with a speech-act category (request, promise and so on). Suchman argues that forcing users to restate their intentions as categorical acts imposes "discipline and control" and closes off what people can express. The system rests on Winograd & Flores (1986), *Understanding Computers and Cognition* (unverified). This is the main historical case of mandated typed messages among humans, and it was widely resisted.
Evidence: theory/critique.

**5.6 Winograd, T. (1994). "Categories, Disciplines, and Social Coordination." Computer Supported Cooperative Work 2:191-197.**
URL: https://www.lri.fr/~mbl/ENS/CSCW/2015/papers/Winograd-JCSCW94.pdf
Winograd's reply argues that where ambiguity "cannot be routinely resolved through direct personal contact", which is the situation of our agents, shared structuring is "a precondition for effective cooperation". Together, 5.5 and 5.6 frame the trade-off: structure helps where there is no other way to repair misunderstanding, at the price of expressiveness.
Evidence: theory/position.

Related risk evidence already listed: 1.6 (rigid precomputed coordination fails), 1.7 (sequence-based protocols are over-constrained), 2.8 (verification costs bandwidth), 3.2 (discrete channels underperform continuous ones), 3.9 (terse conventions do not transfer to new partners), 4.1 (plan transfer is the Mindcraft bottleneck), 4.21 (structured messages were cheapest but scored lowest on cooking and Minecraft tasks).

**Unverified (mentioned only, not opened):** FIPA Request Interaction Protocol SC00026H (the official page and its archive copy could not be fetched); Cohen & Levesque (1991) "Teamwork"; Winograd & Flores (1986).

---

## Closing assessment

### How novel is "every message gets a yes/no or numeric reply"?

As a stated, evaluated intervention for LLM agent teams, I found **no prior study**. No paper restricts peer agents' replies to yes/no or numbers in an embodied LLM team and measures success, tokens or misunderstanding. As a *design idea*, it is old and well covered from several sides:

- Agent communication languages formalized closed questions (`query-if` answered by `inform-t/f`, or confirm/disconfirm) and open ones (`query-ref` answered by `inform-result`) in 2002. They always kept `refuse` with a reason, `failure` and `not-understood` (1.2, 1.3).
- Aviation phraseology has a restricted affirmative/negative vocabulary, read-back of numbers, and the roger/wilco distinction (2.9, 2.10). Medicine has closed-loop communication and the I-PASS read-back (2.3-2.6).
- Emergent-communication research has used a literal yes/no answer channel (3.3) and 1-bit or two-symbol channels (3.1, 3.10).
- In LLM systems, Magentic-One's boolean-plus-reason progress ledger (4.19), structured and typed messages (4.12-4.18) and a direct test of KQML/JSON as LLM message formats (4.15) are the nearest relatives.

### Closest prior work, in order of closeness

1. **FIPA Query and Contract Net interaction protocols (1.3, 1.4).** Every query gets a typed truth-value or value reply, and every request gets agree or refuse followed by done or failure. This is the proposal plus the escape hatches the proposal lacks.
2. **Aviation readback and phraseology (2.9, 2.10, 2.8).** Binary truth values and echoed numbers, but receipt, truth and commitment to act are kept as three separate words, and plain language remains allowed.
3. **Magentic-One progress ledger (4.19).** Forced booleans in a deployed LLM multi-agent system, always paired with a reason string. They are used by the coordinator to detect loops and stalls, not as peer-to-peer replies.
4. **Guess Who? (3.3) and 20 Questions (5.3).** Pure yes/no channels. They work for identification and cost many turns.
5. **AutoForm's KQML/JSON comparison (4.15) and the 2026 matched comparison (4.21).** The only LLM evidence on rigid formats. Typed formats saved tokens but did not improve accuracy, and in cooking and Minecraft tasks the most structured method scored lowest.

### Likely benefits in a Minecraft-style task

- **Closure of requests.** Closed-loop communication is consistently associated with faster and more reliable task completion in humans: 3.6 times faster (2.3), and 97-100% vs about 80% completion (2.5). Forcing an explicit accept or refuse should reduce silently dropped requests. People rarely close loops unprompted (2.4), and LLM agents produce "flake replies" (4.10), so enforcement belongs in the harness.
- **Verifiable inventory claims.** A number can be checked against game state automatically and a paragraph cannot. Aviation reads back numbers for exactly this reason (2.9).
- **Fewer tokens and less chatter.** Structured or pruned messages cut tokens by roughly 30-90% with equal or better results in several studies (4.15-4.18), and most messages in cooperative tasks are redundant (3.7).
- **Easier measurement.** Typed replies make it possible to count open commitments, repeated questions and false claims.

### Likely risks

- **Plans and recipes cannot be expressed.** The documented Mindcraft bottleneck is plan transfer, a drop of more than 15% (4.1). A yes/no or number channel cannot carry "make sticks from 2 planks, then craft the pickaxe at the table". Getting that information through binary questions costs many turns (5.3), and LLMs degrade over multi-turn information gathering (5.4). In the only matched embodied comparison, the most structured method had the lowest task score (4.21).
- **"Yes" is cheap.** LLM agents over-comply (4.3), make promises they cannot keep (4.11) and show reasoning-action mismatch (4.9). A forced "yes" is grounding evidence no stronger than "roger" (2.1, 2.10), so it is unlikely to fix "acknowledged but never acted on" without commitment tracking.
- **Format-induced bias.** Yes/no framing shifts LLM answers (5.2), and strict output formats can hurt reasoning (5.1). Without an "unknown" option, agents will guess.
- **Burden moves to the asker.** Answers are only as good as the closed question (2.11). Initiation, meaning forming a correct and complete request, is already the bottleneck (4.6).
- **Message volume in 6-agent teams.** If every broadcast must be answered, 6 agents produce 5 replies per message, and mandatory replies can feed politeness loops (4.10). Directing a request to one named agent is what made closed-loop communication effective (2.5).
- **Rigidity and coverage gaps.** Fixed sequence-based protocols are over-constrained (1.6, 1.7, 5.5). A schema that cannot express a needed situation ("I have 2 but I need them for my own recipe", "partially done") forces wrong answers (4.21).

### Design options grounded in the literature

1. **Typed performatives with a free-text fallback, instead of a blanket yes/number rule.**
   - Closed queries are answered YES, NO or UNKNOWN.
   - Count queries are answered with an integer or UNKNOWN.
   - Requests are answered AGREE or REFUSE, and REFUSE requires a short reason.
   - PLAN and INFORM stay free text.
   - NOT_UNDERSTOOD is always allowed.

   Let the agent reason in free text and emit only the typed reply (5.1). Basis: 1.2, 1.3, 4.14, 4.19, 2.6.
2. **Closed-loop request handling with a harness-tracked commitment ledger.**
   - Every request is addressed to one named agent, never to "anyone".
   - The reply must be AGREE with a read-back of item and count (for example "AGREE give 3 oak_planks to B"), or REFUSE with a reason.
   - An AGREE creates a ledger entry that must be closed by DONE or FAILED before a deadline. The harness reminds the agent or releases the task when the deadline passes.
   - Where possible, DONE is checked against the inventory change.

   Basis: 1.4, 1.5, 2.3, 2.5, 2.10, 4.10, 4.11.
3. **Numeric inventory queries answered or checked by the harness, not the LLM.** Route "how many X do you have" to game state, or reject a reply whose number does not match the inventory. Push a compact inventory and ownership board to all agents every few steps so that the question never needs asking (push instead of pull). Basis: 2.9, 2.12, 4.5, 4.7, 4.12.
4. **Contract-net ownership with numeric bids.**
   - For each needed intermediate item, one agent (a designated leader, or whoever needs the item) issues a call for proposals with a reply-by deadline.
   - Agents bid a number, such as the count they already hold or their estimated steps, or they refuse.
   - The initiator awards the subtask, and the winner owns it until it reports DONE or FAILED.

   This is where numeric replies fit naturally, and it addresses "nobody takes ownership". Basis: 1.4, 1.5, 4.3, 4.4.
5. **Gating and loop control instead of mandatory replies to everything.**
   - Suppress or auto-answer a question that was already answered within the last N steps by returning the cached answer with its age.
   - Run a lightweight boolean progress/loop check every K steps, in the style of Magentic-One's ledger.
   - Let only plan-bearing messages, ideally from one designated planner, stay long-form.

   Basis: 3.6, 3.7, 4.8, 4.19, 4.1.

**Suggested evaluation.** Compare three conditions at 3 and 6 agents: (a) the current free-form baseline, (b) a strict yes/no-or-number-only channel, and (c) options 1-4 combined. Report task success, tokens, repeated questions, open commitments at episode end, false inventory claims checked against logs, and an information-anticipation ratio (2.12). Use plan-heavy tasks (hidden crafting plans, Hell's Kitchen) to expose condition (b)'s expected weakness (4.1).
