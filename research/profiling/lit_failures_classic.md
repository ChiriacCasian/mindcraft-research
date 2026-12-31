# Failure points and fixes in classic team and multi-agent coordination literature

Scope: entries 1.1-1.7, 2.1-2.12, 3.1-3.10, 5.5 and 5.6 of `comm_literature.md` (agent communication languages and protocols, human team communication, MARL communication, Suchman/Winograd). Each work was opened and read for every failure point it describes in team or multi-agent coordination and every remedy it proposes or tests. Machine-readable version: `lit_failures_classic.jsonl` (one object per failure point; same content as below).

## How to read this

- **Failure point**: a way team coordination breaks, merged across works when they describe the same thing. Each has an id (A01...), the closest code(s) from our catalogue (`dec02/failure_modes.md`), or `new`.
- **Evidence** labels: standard/specification, theory, design paper, observational study, intervention study (before/after), field experiment with control, controlled experiment, simulation.
- **Fix type**: **H** = harness, environment or protocol change that does not tell agents how to play; **P** = prompt or instruction that tells agents a strategy or role (not allowed in our baseline, so only as a separate experimental arm); **T** = training or model change.
- **Tested**: yes only if the work itself (or a study it reports) measured an effect. Specifications and theory papers are marked not tested.

## Works read, and gaps

Opened in full (or the relevant sections): KQML (abstract/contents plus sections 3.2.1, 3.2.2, 3.3, 3.5), FIPA SC00037J, SC00027H, SC00029H (Internet Archive copies, fetched directly), Smith 1980, Tambe 1997 (arXiv cs/9709101 copy, same pagination as JAIR; the JAIR PDF's text could not be extracted), Yolum & Singh, Clark & Brennan, Salas et al. 2005 (full text via a hospital-hosted copy), Härgestam 2013 (PMC3808778), Lee 2025, Prinzo et al. 2006 (FAA report), AIM 4-4-7, Pilot/Controller Glossary (10-12-17 edition; the 2026 edition's PDF text was incomplete), Heritage 2007, Entin & Entin 2001 (the anticipation-ratio source named in entry 2.12), all ten MARL papers (arXiv), Suchman 1994, Winograd 1994.

**Abstract only (full text paywalled or blocked):** El-Shafy 2018 (PubMed 28780315), Starmer 2014 I-PASS (PubMed 25372088; NEJM blocked, so the I-PASS mnemonic expansion is not verified here), Diaz & Dawson 2020 (PubMed 32204598; the AHRQ PSNet page returned 403), Entin & Serfaty 1999 (abstract via Crossref; no effect sizes available). Extraction from these four is limited to their abstracts.

**Not opened:** none of the in-scope works.

## Totals

- 37 failure points, 88 fixes (58 H, 17 P, 13 T); 36 fixes have a tested effect in the source.
- 10 failure points have no matching code in our catalogue: A11 Urgent request stuck behind routine work; B01 Misheard or misrelayed numbers and identifiers; B03 Message taken by the wrong agent; B05 A bare 'ok' conflates receipt, truth and commitment; B08 Question wording suppresses the answer; C06 Unresolved disagreement blocks joint commitment; D04 Channel too narrow for the message; E02 Private conventions that break with new partners; E03 Team reward hides who contributed; F01 Incomplete handoff.
- Most-hit existing codes: `stale_secondhand_info` (4), `ignored_input` (3), `chatter` (3), `turned_away_resend` (3), `no_verification` (3), `waiting` (3), `no_single_owner` (2), `partial_resolution` (2).

## Fixes with the strongest tested evidence

1. **Structured handoff bundle (I-PASS), F01.** Multi-site prospective intervention, 10,740 admissions: medical errors -23% (24.5 -> 18.8 per 100), preventable adverse events -30%, no workflow cost. Not randomised and bundled. The bundle as a whole is P/T for agents; its written-template component is the H part (not tested separately).
2. **Positively worded closed question, B08.** Physicians randomised to wording: 'something else' removed 78% of unmet concerns; 'anything else' did nothing. P-type for agents; H-type only where the harness writes the questions.
3. **Closed-loop requests, A01/A02/A06.** Observational: completed 3.6 times faster (El-Shafy, HR 3.6); 97% vs 80% completion (Lee), 100% vs 81% when also directed. Rarely used even by trained teams (14% of call-outs, Härgestam). As an instruction it is P; the H analogue is a typed reply with deadline plus a commitment ledger.
4. **STEAM joint-intention rules (C04/C05/C01/C03).** Implemented system: in benchmark runs almost all earlier teamwork failures disappeared; the selective-communication team succeeded in all six conditions with 10-20x fewer messages than the always-talk team, while the rarely-talk team failed. Qualitative failure counts only. H when the harness emits status from game state.
5. **Learned communication fixes (T): Other-Play** (Hanabi cross-play 2.52 -> 22.07; humans 9.15 -> 15.75 points), **IC3Net gating** (hard junction 50.2% -> 72.4% success; gap grows with team size), **NDQ** (80% of messages cut with no loss), **Kottur restrictions** (unseen accuracy 25.6% -> 74.4%). Controlled but training-time; for prompted LLMs only their harness analogues (gates, local delivery) are directly usable.
6. **Closed-loop training (A01)**: errors 19 -> 5 in 9 vs 9 patients (Diaz & Dawson), but Härgestam found simulator training alone did not raise closed-loop use. Weak.

## Summary table

| id | failure point | our code(s) | sources | fixes (H/P/T) |
|---|---|---|---|---|
| A01 | Open-loop request (no acknowledgement or check-back) | `ignored_input` | 5 | 1/2/1 |
| A02 | Accepted but not done | `reasoning_action_mismatch` | 7 | 4/0/0 |
| A03 | Talk instead of action | `chatter` | 2 | 1/0/0 |
| A04 | Repeated request | `turned_away_resend`, `step_repetition` | 2 | 2/1/0 |
| A05 | Silent or unexplained refusal | `turned_away_resend` | 4 | 2/0/0 |
| A06 | Request not addressed to anyone | `no_single_owner` | 4 | 1/1/0 |
| A07 | Message lost while the recipient is busy | `turned_away_resend`, `ignored_input` | 4 | 3/0/0 |
| A08 | Reply not linked to its question | `lost_history` | 4 | 1/0/0 |
| A09 | Withdrawn request still carried out | `stale_secondhand_info` | 4 | 1/0/0 |
| A10 | Over-commitment | `partial_resolution` | 1 | 3/0/0 |
| A11 | Urgent request stuck behind routine work | **new** | 2 | 2/0/0 |
| B01 | Misheard or misrelayed numbers and identifiers | **new** | 3 | 1/2/0 |
| B02 | Wrong readback not caught | `no_verification` | 1 | 1/1/0 |
| B03 | Message taken by the wrong agent | **new** | 2 | 1/0/0 |
| B04 | Overloaded multi-part message | `partial_resolution`, `multi_command` | 4 | 1/1/0 |
| B05 | A bare 'ok' conflates receipt, truth and commitment | **new** | 4 | 2/0/0 |
| B06 | Understanding assumed without positive evidence | `no_verification` | 2 | 1/1/0 |
| B07 | Teammate's claim accepted without checking | `false_claim`, `stale_secondhand_info` | 2 | 1/0/0 |
| B08 | Question wording suppresses the answer | **new** | 2 | 0/1/0 |
| C01 | Unassigned subtask | `no_single_owner`, `waiting` | 4 | 2/1/0 |
| C02 | Waiting forever | `waiting` | 3 | 3/0/0 |
| C03 | Teammate failure or impossible goal not noticed | `no_verification` | 3 | 1/1/0 |
| C04 | Starting alone before the team has agreed | `untested_belief` | 1 | 2/0/0 |
| C05 | Private knowledge not pushed to the team | `hoarding`, `stale_secondhand_info` | 3 | 3/1/0 |
| C06 | Unresolved disagreement blocks joint commitment | **new** | 1 | 0/1/0 |
| C07 | No backup for an overloaded teammate | `waiting`, `task_derailment` | 2 | 2/1/0 |
| C08 | Not knowing who can help | `ask_instead_of_track` | 2 | 2/0/0 |
| D01 | Pulling information instead of anticipating needs | `ask_instead_of_track` | 3 | 2/0/1 |
| D02 | Too many messages | `chatter` | 7 | 2/0/1 |
| D03 | All-to-all broadcast does not scale | `chatter` | 3 | 2/0/1 |
| D04 | Channel too narrow for the message | **new** | 4 | 0/0/3 |
| D05 | Unknown teammate state | `untested_belief`, `stale_secondhand_info` | 4 | 1/0/1 |
| E01 | Messages sent but not acted on (no listening) | `ignored_input` | 3 | 1/1/0 |
| E02 | Private conventions that break with new partners | **new** | 4 | 1/0/3 |
| E03 | Team reward hides who contributed | **new** | 2 | 0/0/2 |
| F01 | Incomplete handoff | **new** | 2 | 1/1/0 |
| F02 | Over-constrained protocol | `over_constraint` | 5 | 4/0/0 |

## A. Requests, replies and closure

How a single request travels: whether it is addressed, acknowledged, accepted, done, repeated, cancelled or lost.

### A01 Open-loop request (no acknowledgement or check-back)

A request or call-out is sent but the receiver never acknowledges it or reads it back, so the sender cannot tell whether it was heard, understood or taken on.  
Maps to: `ignored_input`

**Where it is described**

- El-Shafy et al. 2018, Closed-Loop Communication Improves Task Completion in Pediatric Trauma Resuscitation (J Surg Educ 75(1); abstract only), Abstract, Results (observational study (video review, single pediatric trauma centre, 89 activations, 387 verbal orders)). Only 101/387 orders (26.1%) were closed-loop; 126 (32.6%) directed to a person; 372 (96.1%) audible. Mean 3.85 min per order to completion. [link](https://doi.org/10.1016/j.jsurg.2017.06.025)
- Härgestam et al. 2013, Communication in interdisciplinary teams: closed-loop communication during in situ trauma team training (BMJ Open 3:e003525), Results (first paragraph, Table 3) and Discussion (observational study (in situ simulated trauma training, 16 teams, 96 participants)). 319 call-outs but only 45 closed loops (14%): average 20 call-outs and 2.8 closed loops per team; about one in seven call-outs led to a completed loop. 74% of participants had prior team training and a pre-session video stressed closed-loop use, yet prior simulator training did not raise its use. [link](https://bmjopen.bmj.com/content/3/10/e003525)
- Lee, Merry, Woodward-Krohn & Weller 2025, Use and effectiveness of directed, closed-loop communication in the operating theatre (BJA 135(5)), Results (Table 2) and Discussion (observational, mixed-methods study (8 simulated operating-theatre emergencies, 150 requests with known outcome)). Closed-loop used in 29/150 requests (19%); directed and closed-loop together in 18/150 (12%). Of 158 requests, 125 were completed, 25 were not, 8 undetermined (the paper's summary rounds the non-completed share to 20%). [link](https://pmc.ncbi.nlm.nih.gov/articles/PMC12597367)
- Prinzo, Hendrix & Hendrix 2006, The Outcome of ATC Message Complexity on Pilot Readback Performance (DOT/FAA/AM-06/25), Results, 'Pilot Responses to ATC Messages', Table 6 (observational study (50 h of radio traffic, 5 busy TRACON facilities)). Of 12,148 ATC messages: 10,042 full readbacks, 967 partial readbacks, 489 acknowledgement-only replies, 457 with no acknowledgement. Unacknowledged messages rose 1.8% versus the 1996 study; over 75% of unacknowledged messages had a single instruction. [link](https://www.faa.gov/sites/faa.gov/files/data_research/research/med_humanfacs/oamtechreports/200625.pdf)
- Salas, Sims & Burke 2005, Is there a 'Big Five' in Teamwork? (Small Group Research 36(5):555-599), 'Closed-loop communication', pp. 567-568 (review/theory). Names reasons messages fail: noise, linguistic difficulty, misinterpretation, and members under stress focusing on their own tasks instead of on how their tasks affect others. [link](https://journals.sagepub.com/doi/10.1177/1046496405277134)

**Fixes**

- **[P] Closed-loop communication: receiver acknowledges or reads back, sender confirms the loop is closed** (El-Shafy 2018; Lee 2025; proposed by Salas 2005; El-Shafy Abstract; Lee Results; Salas pp. 567-568; tested). Effect: El-Shafy: closed-loop orders completed 3.6 times sooner than open-loop (HR 3.6, 95% CI 2.5-5.3, p<0.0001). Lee: completion 97% (28/29) with closed-loop vs 80% (97/121) without (p=0.023); directed and closed-loop together 100% (18/18) vs 81% (107/132) (p=0.030). Risks: Both studies observational (association, not cause). Lee: using it pedantically on every request could slow the team, raise noise and hide alarms; clinicians resist it because of the extra time. Salas cites Seigel & Federman 1973 (communication-trained teams performed better) without numbers. In Mindcraft: Separate experimental arm only: instruct agents to read back each request (item, count, recipient) before acting and to confirm when done. The H-type equivalent is A01 fix 2.
- **[H] Harness-enforced typed reply to every directed request (agree / refuse / not-understood) with a reply-by deadline** (FIPA Query and Contract Net protocols; Smith 1980 (high-level acknowledgement of directed awards); FIPA SC00027H Sec. 1.1-1.2; SC00029H Sec. 1.1; Smith Sec. IV-B.2; not tested). Effect: Specification/design only; no measured effect. Risks: Adds at least one message per transaction (Smith Sec. IV-A.6). FIPA makes 'agree' optional when the action is quick enough to finish before the deadline. In Mindcraft: The message tool requires the addressee to answer with a typed act. If no reply arrives by the deadline the harness tells the sender 'no reply' (instead of the sender waiting or re-sending). Does not tell agents what to do, only constrains reply form.
- **[T] Simulation-based closed-loop communication training** (Diaz & Dawson 2020; Abstract; tested). Effect: Before vs after (4 months each, highest-acuity patients): patients with errors 8/9 -> 5/9; total errors 19 -> 5 (rate ratio 3.8, 99% CI 1.4-10.2, P=.008); staff-rated closed-loop ability improved and held at one month. Risks: Only 9 patients per period; uncontrolled before/after. Härgestam found prior simulator training did not raise closed-loop use, while 2 or more structured trauma courses did (RR 3.17, CI 1.22-8.24). In Mindcraft: Fine-tuning on dialogues that show closed loops. A few-shot prompt version would be P-type.
- **[P] Egalitarian rather than authoritarian leadership style** (Härgestam 2013; Results (Poisson regression, Table 5); Discussion; tested). Effect: Egalitarian leader style associated with more closed loops (RR 1.14); authoritarian style with fewer (RR 0.85). Risks: Association in 16 teams; leadership measured by counting the leader's turn types. In Mindcraft: A leader-agent prompt that invites teammates to confirm and speak up; P-condition only.

### A02 Accepted but not done

The receiver agrees to a request or promises an action, then never performs it and never reports failure, so the commitment silently lapses.  
Maps to: `reasoning_action_mismatch`

**Where it is described**

- Lee, Merry, Woodward-Krohn & Weller 2025, Use and effectiveness of directed, closed-loop communication in the operating theatre (BJA 135(5)), Results (non-completed requests) (observational, mixed-methods study). Of the 25 requests never completed, 12 (48%) had been accepted by a receiver, after which nothing happened. [link](https://pmc.ncbi.nlm.nih.gov/articles/PMC12597367)
- FIPA SC00029H (2002), Contract Net Interaction Protocol Specification, Sec. 1.1 Explanation of the Protocol Flow (standard/specification). Accepted proposals are binding: the participant 'acquires a commitment to perform the task' and must end with inform-done/inform-result or failure. [link](https://web.archive.org/web/20240730232128/http://www.fipa.org/specs/fipa00029/SC00029H.html)
- FIPA SC00037J (2002), Communicative Act Library Specification, Sec. 3.2 Agree; Sec. 3.20 Request When; Sec. 3.21 Request Whenever (standard/specification). With agree the sender says it 'does intend to perform the action, but not until the given precondition is true'. A request-when commitment persists until discharged, cancelled, or the agent decides it can no longer honour it (then it should send refuse); the spec sets no commitment on how often the condition is re-checked or on the lag before acting. [link](https://web.archive.org/web/20240225011518/http://www.fipa.org/specs/fipa00037/SC00037J.html)
- Yolum & Singh 2004, Reasoning About Commitments in the Event Calculus (AMAI 42; author preprint), Sec. 4 (Definitions 2-3, Commitment Axioms) and Sec. 5 (theory (formal; event-calculus planner demonstration on NetBill)). Open base-level commitments at the end of a protocol run show that a participant has not fulfilled a commitment; violated commitments identify non-compliant agents. [link](https://www.csc2.ncsu.edu/faculty/mpsingh/papers/mas/amai-03-events.pdf)
- Smith 1980, The Contract Net Protocol (IEEE Trans. Computers C-29(12):1104-1113), Sec. IV-A.5 and Sec. VI (design paper with worked examples). Contractors send interim/final reports; 'the failure of any contractor ... can be detected by its manager', and its contract re-announced. [link](https://www.reidgsmith.com/The_Contract_Net_Protocol_Dec-1980.pdf)
- Tambe 1997, Towards Flexible Teamwork (JAIR 7:83-124; read via arXiv cs/9709101, same pagination), Sec. 3.1 (p. 92) and Sec. 4.1 (pp. 97-98) (implemented system; theory (joint intentions)). A member that has adopted a commitment (PWAG) must inform teammates if it comes to believe the task is achieved, unachievable or irrelevant, and must retry if its message did not get through. [link](https://www.jair.org/index.php/jair/article/view/10193)
- Suchman 1994, Do Categories Have Politics? The language/action perspective reconsidered (CSCW 2:177-190), Sec. 2 and 4 (THE COORDINATOR, conversation for action) (theory/critique). Describes the language/action model (request -> promise -> declare complete) and THE COORDINATOR, described as 'keeping track of temporal relations and warning of potential breakdowns' in commitments. [link](http://www.lancaster.ac.uk/fass/doc_library/sociology/Suchman_categories_1994.pdf)

**Fixes**

- **[H] Commitment ledger: every 'agree' opens a commitment that must be closed by done or failure; commitments still open at the end are violations** (FIPA Contract Net; Yolum & Singh (operations create, discharge, cancel, release, assign, delegate); SC00029H Sec. 1.1; Yolum Sec. 4-5; not tested). Effect: Specification/theory. Yolum & Singh show an event-calculus planner generating valid runs; no performance measure. Risks: Suchman: such 'technologies of accountability' impose discipline and users selectively ignore parts of them (Johnson et al. 1986; Bullen & Bennett 1990, cited). In Mindcraft: Harness logs every AGREE with item, count and recipient; closes it when the matching inventory change (e.g., the give) is observed or FAILED is sent; open entries are listed in the agent's own context and counted in run metrics.
- **[H] Joint-intention obligation (PWAG): after committing, a member must announce if the task becomes achieved, unachievable or irrelevant, and retransmit if not heard** (Tambe 1997 (STEAM, after Cohen & Levesque); Sec. 3.1, 4.1, 6.3; tested). Effect: In Attack-domain benchmark runs 'almost all of the teamwork failures from our earlier implementation are avoided'; all nine failures of Fig. 5 addressed (qualitative). Risks: Communication overhead: without selectivity the 'cautious' team sent 10-20 times more messages (Sec. 6.3-6.4). In Mindcraft: If implemented by the harness (it emits the status message from game state when a committed step completes or becomes impossible) it is H. Telling agents to announce it is P.
- **[H] Manager monitors contractors and re-announces a failed contract** (Smith 1980; Sec. VI; not tested). Effect: Design claim: no single node failure can block negotiation; no measurement. Risks: None reported. In Mindcraft: When an owner's commitment passes its deadline with no matching progress, the harness re-opens the subtask to other agents.
- **[H] Tool that keeps the structure of requests, promises and completion declarations (THE COORDINATOR)** (Winograd & Flores, as described by Suchman 1994 and Winograd 1994; Suchman Sec. 4-5; Winograd pp. 195-196; not tested). Effect: Anecdotal only: Winograd & Flores report users saying productivity was 'greatly improve[d]' (quoted by Suchman); Winograd reports more success with engineering change orders than with researchers in a lab. Risks: Suchman: forced categorisation of intent, users ignore parts. Winograd: 'a dangerous form of blindness' to think the representation handles all coordination problems. In Mindcraft: A typed request/promise/done channel alongside free text, with open commitments visible to both parties.

### A03 Talk instead of action

Team members discuss doing a requested action but in the end nobody does it.  
Maps to: `chatter`

**Where it is described**

- Lee, Merry, Woodward-Krohn & Weller 2025, Use and effectiveness of directed, closed-loop communication in the operating theatre (BJA 135(5)), Results (non-completed requests) (observational, mixed-methods study). In 6 of the 25 never-completed requests there was discussion about doing the action, but it was not done. [link](https://pmc.ncbi.nlm.nih.gov/articles/PMC12597367)
- Suchman 1994, Do Categories Have Politics? The language/action perspective reconsidered (CSCW 2:177-190), Epigraph p. 177 and Sec. 4 (quoting Flores et al. 1988, p. 158) (theory/critique (reporting a claim)). Flores et al. claim that teaching people request/promise distinctions lets them 'reduce time and effort spent in conversations that do not result in action'. [link](http://www.lancaster.ac.uk/fass/doc_library/sociology/Suchman_categories_1994.pdf)

**Fixes**

- **[H] Explicit request and promise categories for messages (language/action perspective)** (Flores et al. 1988, via Suchman 1994; Suchman pp. 177, 185; not tested). Effect: Claimed, not measured. Risks: Suchman: requires members to re-formulate actions in a fixed vocabulary; 'discipline and control'. In Mindcraft: Typed REQUEST/PROMISE messages; the harness counts turns spent on a request without a matching action and reports it (metric, not instruction).

### A04 Repeated request

The same request or question is sent again, sometimes after the action is already under way or finished, adding noise and delay.  
Maps to: `turned_away_resend`, `step_repetition`

**Where it is described**

- Lee, Merry, Woodward-Krohn & Weller 2025, Use and effectiveness of directed, closed-loop communication in the operating theatre (BJA 135(5)), Results (efficiency of completed requests) (observational, mixed-methods study). 11 of 125 completed requests (9%) were inefficient: repeated before any action, or repeated while the action was already in progress or done. 7 of 25 never-completed requests had no response or repeated requests (none of these used closed-loop or directed communication). [link](https://pmc.ncbi.nlm.nih.gov/articles/PMC12597367)
- Prinzo, Hendrix & Hendrix 2006, The Outcome of ATC Message Complexity on Pilot Readback Performance (DOT/FAA/AM-06/25), Results, 'Pilot Requests for Repeat of Part or all of the Transmission', Figs. 5-6 (observational study). 133 messages asked controllers to repeat: 60 requests (18.3% full repeat, 78.4% partial, 3.3% 'who was that for?') and 73 confirmations (4.1% full, 65.8% one topic, 30.1% recipient). Radio frequency (38%) and heading (17%) were the most repeated items. No change in repeat-request frequency since 1996. [link](https://www.faa.gov/sites/faa.gov/files/data_research/research/med_humanfacs/oamtechreports/200625.pdf)

**Fixes**

- **[P] Verbalise completion so the requester knows the action is done** (Lee 2025; Discussion; not tested). Effect: Recommendation drawn from 48/125 completed requests with no completion acknowledgement, which can cause loss of situational awareness and delays. Risks: Adds messages (see D02). In Mindcraft: P-condition: instruct agents to post DONE. H alternative: harness posts completion events itself (C05 fix 1).
- **[H] Retransmit only after a timed-out wait for a response** (Tambe 1997; Sec. 4.1 (step 1 of establish-commitments protocol); Sec. 6.3 (item 9); tested). Effect: Addresses Fig. 5 item 9 (lost initial message, company hung) in benchmark runs; qualitative. Risks: Tambe: mutual belief over unreliable channels remains 'notoriously difficult' (future work). In Mindcraft: Harness tells the sender whether its message was delivered, queued or answered; re-sending is only offered after the deadline.
- **[H] Targeted repeat phraseology (SAY AGAIN [part], VERIFY)** (FAA Pilot/Controller Glossary; Entries 'SAY AGAIN', 'VERIFY'; not tested). Effect: Specification. Risks: None stated. In Mindcraft: Typed SAY_AGAIN(field) / VERIFY(field) acts so only the missing piece is resent.

### A05 Silent or unexplained refusal

A request gets no answer, or a refusal without a reason, so the requester cannot tell whether to wait, send again, or ask someone else.  
Maps to: `turned_away_resend`

**Where it is described**

- Smith 1980, The Contract Net Protocol (IEEE Trans. Computers C-29(12):1104-1113), Sec. IV-B.1 Immediate Response Bids (design paper). No bids can mean (1) no idle node, (2) an idle node ranked the task too low, or (3) no node is capable. Re-issuing helps in (1)-(2) and 'would be pointless' in (3): 'a node requires a way of determining what caused the lack of response'. [link](https://www.reidgsmith.com/The_Contract_Net_Protocol_Dec-1980.pdf)
- FIPA SC00037J (2002), Communicative Act Library Specification, Sec. 3.17 Refuse; 3.7 Failure; 3.11 Not Understood (standard/specification). Refuse, failure and not-understood each carry a reason. 'There is no guarantee that the reason is represented in a way that the receiving agent will understand.' Not-understood tells the sender 'that nothing has been done as a result of the message'. [link](https://web.archive.org/web/20240225011518/http://www.fipa.org/specs/fipa00037/SC00037J.html)
- FIPA SC00027H (2002), Query Interaction Protocol Specification, Sec. 1.1-1.2 (standard/specification). The participant may refuse before answering, send failure if it cannot answer, and send not-understood at any point. [link](https://web.archive.org/web/20240815160540/http://fipa.org/specs/fipa00027/SC00027H.html)
- FAA Pilot/Controller Glossary (10-12-17 edition), Entry 'UNABLE' (standard/specification). UNABLE: 'Indicates inability to comply with a specific instruction, request, or clearance.' [link](https://www.faa.gov/air_traffic/publications/media/pcg_10-12-17.pdf)

**Fixes**

- **[H] Immediate-response bids BUSY / INELIGIBLE / LOW RANKING, with manager actions: wait and re-issue (busy, low ranking), loosen eligibility (ineligible), or do the task itself** (Smith 1980; Sec. IV-B.1; not tested). Effect: Design only. Risks: None reported. In Mindcraft: When the harness turns a message away because the recipient is busy, it returns BUSY plus the recipient's current task to the sender; a recipient lacking the item answers INELIGIBLE. The sender can then pick someone else instead of re-sending.
- **[H] Typed refuse / failure / not-understood acts that must carry a reason (incl. refusal-justification slot such as INELIGIBLE, NO TEMPLATE)** (FIPA SC00037J; Smith 1980 (directed contracts); FIPA Sec. 3.7, 3.11, 3.17; Smith Sec. IV-B.2; not tested). Effect: Specification. Risks: Reasons may not be understandable to the receiver (FIPA). In Mindcraft: Reply schema with REFUSE{reason: busy|lack_item|need_it_myself|other}; free-text detail allowed.

### A06 Request not addressed to anyone

A request is called out to the room or broadcast, so no one in particular takes it on.  
Maps to: `no_single_owner`

**Where it is described**

- El-Shafy et al. 2018, Closed-Loop Communication Improves Task Completion in Pediatric Trauma Resuscitation (J Surg Educ 75(1); abstract only), Abstract, Results (observational study). Only 126/387 orders (32.6%) were directed to a named person. [link](https://doi.org/10.1016/j.jsurg.2017.06.025)
- Lee, Merry, Woodward-Krohn & Weller 2025, Use and effectiveness of directed, closed-loop communication in the operating theatre (BJA 135(5)), Results (Table 2, sensitivity analysis) and Discussion (observational, mixed-methods study). Directed (with or without closed-loop) 72/150; completion 86% vs 81% when not directed (p=0.256); excluding implicitly directed surgeon-to-scrub-nurse requests, 86% vs 79% (p=0.215). Authors: direction matters most when it is unclear who is addressed. [link](https://pmc.ncbi.nlm.nih.gov/articles/PMC12597367)
- Härgestam et al. 2013, Communication in interdisciplinary teams: closed-loop communication during in situ trauma team training (BMJ Open 3:e003525), Discussion (observational study (discussion citing Siassakos et al.)). 'When there are too many COs being sent out to no one in particular, there is a risk that the commands given will not make themselves heard in the noise, and the task will not lead to action.' Directed commands were more likely executed; multiple orders 'in the air' caused task overload (cited). [link](https://bmjopen.bmj.com/content/3/10/e003525)
- Smith 1980, The Contract Net Protocol (IEEE Trans. Computers C-29(12):1104-1113), Sec. IV-A.1 Task Announcements (design paper). Announcements can go to all nodes, a subset, or one node; focused addressing lets non-addressed nodes ignore the message and cuts traffic. [link](https://www.reidgsmith.com/The_Contract_Net_Protocol_Dec-1980.pdf)

**Fixes**

- **[P] Address each request to one named teammate** (Lee 2025; Härgestam 2013 (citing Siassakos); El-Shafy 2018; Lee Results; Härgestam Discussion; tested). Effect: Lee: directing alone gave no significant gain (86% vs 81%, p=0.256); combined with closed-loop, 100% vs 81% (p=0.030). Risks: Lee: effect small or absent where the addressee is obvious from context. In Mindcraft: P-condition: instruct agents to name one recipient per request.
- **[H] Focused addressing plus eligibility specification in the message format** (Smith 1980; Sec. IV-A.1; not tested). Effect: Design only; claimed traffic saving 'small, but useful'. Risks: Focused addressing is heuristic when the manager does not know exactly which node fits. In Mindcraft: The request tool takes exactly one recipient; broadcasts are reserved for open task announcements (see C01).

### A07 Message lost while the recipient is busy

A message arrives while the recipient is busy or the channel is congested and is lost or never read, while the sender assumes it got through.  
Maps to: `turned_away_resend`, `ignored_input`

**Where it is described**

- Tambe 1997, Towards Flexible Teamwork (JAIR 7:83-124; read via arXiv cs/9709101, same pagination), Fig. 5 items 6 and 9 (p. 89) (failures observed in synthetic military exercises 1995-96 (implemented system)). Item 6: instructions from the commander 'were lost, because the commander unexpectedly sent them while the members were busy with other tasks'. Item 9: two companies on the same radio channel; interference lost a commander's first message and 'its company hung indefinitely'. [link](https://www.jair.org/index.php/jair/article/view/10193)
- Finin, Fritzson, McKay & McEntire 1994, KQML as an Agent Communication Language (CIKM '94), Sec. 3.2.1 Agent Communication Protocols (specification/position paper). 'The client does not know when each reply message will be arriving' and may be busy with other work when replies come. [link](https://research.cs.umbc.edu/kqml/papers/kqml-acl-html/root2.html)
- Clark & Brennan 1991, Grounding in Communication (Perspectives on Socially Shared Cognition, pp. 127-149), 'Costs of Grounding', start-up costs (p. 144) (theory/review). In e-mail the message may not reach the addressee, the sender may not be told of delivery, and 'there is no guarantee that the addressee will read it right away'. [link](https://web.stanford.edu/~clark/1990s/Clark,%20H.H.%20_%20Brennan,%20S.E.%20_Grounding%20in%20communication_%201991.pdf)
- Prinzo, Hendrix & Hendrix 2006, The Outcome of ATC Message Complexity on Pilot Readback Performance (DOT/FAA/AM-06/25), Results, 'Coincident Factors to Miscommunications' (observational study). Transmission overlap (stepped-on, blocked transmissions) listed among factors present in faulty readbacks. [link](https://www.faa.gov/sites/faa.gov/files/data_research/research/med_humanfacs/oamtechreports/200625.pdf)

**Fixes**

- **[H] Retransmit until confirmation arrives within a time limit** (Tambe 1997; Sec. 4.1; Sec. 6.3 (item 9); tested). Effect: Item 9 addressed in benchmark runs; qualitative. Risks: Mutual belief over uncertain channels is 'notoriously difficult' and left as future work. In Mindcraft: Harness queues messages for a busy agent and delivers them when it is free, reporting 'queued' to the sender rather than turning the message away.
- **[H] Two-level acknowledgement: low-level receipt plus high-level accept/refuse** (Smith 1980; Sec. IV-B.2 Directed Contracts; not tested). Effect: Design only. Risks: Extra message per transaction. In Mindcraft: Delivery receipt generated by the harness; acceptance generated by the agent.
- **[H] Handles and subscription so replies can be fetched or pushed later** (Finin et al. 1994 (KQML); Sec. 3.2.1; Sec. 3.3 (subscribe, monitor, standby); not tested). Effect: Specification. Risks: Server must keep state. In Mindcraft: Pending replies stored per agent and shown when it next reads messages.

### A08 Reply not linked to its question

Replies arrive late or out of order and neither side can tell which question or request they answer.  
Maps to: `lost_history`

**Where it is described**

- Finin, Fritzson, McKay & McEntire 1994, KQML as an Agent Communication Language (CIKM '94), Sec. 3.2.1 (specification/position paper). Asynchronous replies arrive 'at irregular intervals' and 'have to be collated'; they can be 'associated with the query that they are replying to'. [link](https://research.cs.umbc.edu/kqml/papers/kqml-acl-html/root2.html)
- FIPA SC00027H (2002), Query Interaction Protocol Specification, Sec. 1.1 (standard/specification). Every message carries a globally unique conversation-id set by the initiator; it lets agents identify conversations and 'reason across historical records of conversations'. [link](https://web.archive.org/web/20240815160540/http://fipa.org/specs/fipa00027/SC00027H.html)
- FIPA SC00029H (2002), Contract Net Interaction Protocol Specification, Sec. 1.1 (standard/specification). Same conversation-id rule; reply-by can give the latest time for the next message. [link](https://web.archive.org/web/20240730232128/http://www.fipa.org/specs/fipa00029/SC00029H.html)
- Clark & Brennan 1991, Grounding in Communication (Perspectives on Socially Shared Cognition, pp. 127-149), Media constraints 'Sequentiality' (p. 141); 'Understanding costs' (p. 143) (theory/review). In e-mail a message and its reply 'may be separated by any number of irrelevant messages'; the addressee has 'to remember what the message is in response to'. [link](https://web.stanford.edu/~clark/1990s/Clark,%20H.H.%20_%20Brennan,%20S.E.%20_Grounding%20in%20communication_%201991.pdf)

**Fixes**

- **[H] Conversation-id / in-reply-to on every message** (FIPA SC00027H, SC00029H; KQML; FIPA Sec. 1.1; KQML Sec. 3.2.1; not tested). Effect: Specification. Risks: None stated. In Mindcraft: Harness stamps each request with an id; replies must cite it; each agent sees its open threads.

### A09 Withdrawn request still carried out

The requester no longer wants an action but the other agent keeps doing it, because the cancellation was not sent, not received or not honoured.  
Maps to: `stale_secondhand_info`

**Where it is described**

- FIPA SC00037J (2002), Communicative Act Library Specification, Sec. 3.3 Cancel (standard/specification). Cancel only says the sender no longer intends the action; 'nothing in the ACL semantics guarantees that j will actually stop performing the action'. [link](https://web.archive.org/web/20240225011518/http://www.fipa.org/specs/fipa00037/SC00037J.html)
- FIPA SC00027H (2002), Query Interaction Protocol Specification, Sec. 1.2 (cancel meta-protocol, Fig. 2) (standard/specification). Participant must answer a cancel with inform-done or failure. [link](https://web.archive.org/web/20240815160540/http://fipa.org/specs/fipa00027/SC00027H.html)
- Smith 1980, The Contract Net Protocol (IEEE Trans. Computers C-29(12):1104-1113), Sec. IV-A.5 (design paper). A termination message makes the contractor stop the contract 'and all of its outstanding subcontracts'. [link](https://www.reidgsmith.com/The_Contract_Net_Protocol_Dec-1980.pdf)
- Yolum & Singh 2004, Reasoning About Commitments in the Event Calculus (AMAI 42; author preprint), Sec. 4, Commitment Axioms 3-4 (theory). Cancel (by debtor) is usually followed by a compensating commitment; Release (by creditor) frees the debtor. [link](https://www.csc2.ncsu.edu/faculty/mpsingh/papers/mas/amai-03-events.pdf)

**Fixes**

- **[H] Cancel meta-protocol that must be confirmed (inform-done or failure), propagating to sub-tasks** (FIPA; Smith 1980; FIPA SC00027H Sec. 1.2; Smith Sec. IV-A.5; not tested). Effect: Specification/design. Risks: None stated. In Mindcraft: Typed CANCEL(id) delivered by the harness and acknowledged; the ledger entry is closed.

### A10 Over-commitment

An agent takes on more tasks than it can do at once, so later tasks queue while others sit idle.  
Maps to: `partial_resolution`

**Where it is described**

- Smith 1980, The Contract Net Protocol (IEEE Trans. Computers C-29(12):1104-1113), Sec. IV-A.6 Negotiation Tradeoffs (design paper). Binding bids with several outstanding bids mean a node may receive multiple awards, queued in order of receipt: 'potentially slower overall system performance (the load may be less evenly balanced)'. [link](https://www.reidgsmith.com/The_Contract_Net_Protocol_Dec-1980.pdf)

**Fixes**

- **[H] Only idle nodes bid, at most one bid per opportunity** (Smith 1980; Sec. IV-A.6; not tested). Effect: Design choice; Smith reports bid timing 'has exhibited good performance in experience to date with CNET' (no numbers). Risks: None reported. In Mindcraft: Harness caps the number of open commitments per agent; extra requests are auto-answered BUSY.
- **[H] Let nodes refuse awards** (Smith 1980; Sec. IV-A.6; not tested). Effect: Not adopted. Risks: At least one extra acknowledgement per transaction, possibly many. In Mindcraft: Agent may answer REFUSE to an award; harness re-awards.
- **[H] Allow only one outstanding bid per node** (Smith 1980; Sec. IV-A.6; not tested). Effect: Not adopted. Risks: 'Significant delay': nodes idle until announcements expire. In Mindcraft: Not recommended for Mindcraft given the delay cost.

### A11 Urgent request stuck behind routine work

A time-critical request waits behind less important work, or gets no more care than a routine one. Closest existing code: waiting.  
Maps to: **new**

**Where it is described**

- Smith 1980, The Contract Net Protocol (IEEE Trans. Computers C-29(12):1104-1113), Sec. IV-A.6 (design paper). A non-preemptive scheduler lets 'time-critical tasks [go] not executed soon enough because less important tasks are queued ahead of them'; criteria for preemption left open. [link](https://www.reidgsmith.com/The_Contract_Net_Protocol_Dec-1980.pdf)
- Lee, Merry, Woodward-Krohn & Weller 2025, Use and effectiveness of directed, closed-loop communication in the operating theatre (BJA 135(5)), Results (time-critical drugs) and Discussion (observational, mixed-methods study). 11 requests for time-critical drugs: 9 completed; the 2 not completed used neither closed-loop nor directed communication. Authors suggest such requests 'should require a more formal process of ensuring they are acted on'. [link](https://pmc.ncbi.nlm.nih.gov/articles/PMC12597367)

**Fixes**

- **[H] Preemptive scheduling with priority expressed in the common language** (Smith 1980; Sec. IV-A.6; not tested). Effect: Proposed, under exploration. Risks: Defining preemption criteria is 'the difficult question'. In Mindcraft: Priority field on requests; the harness interrupts the recipient's current action for blocking requests (e.g., the last missing ingredient).
- **[H] Formal closed-loop process reserved for critical requests** (Lee 2025; Discussion; not tested). Effect: Recommendation. Risks: Deciding when it is warranted is open. In Mindcraft: Harness enforces typed reply and tracking only for requests marked critical, keeping ordinary chat free.

## B. Grounding content: values, recipients, acknowledgements

Whether the content of a message (numbers, names, who it is for, what 'ok' means) arrives intact and is checked.

### B01 Misheard or misrelayed numbers and identifiers

A number or name changes when it is passed on: digits dropped, swapped, substituted or rounded. Closest existing code: stale_secondhand_info.  
Maps to: **new**

**Where it is described**

- Prinzo, Hendrix & Hendrix 2006, The Outcome of ATC Message Complexity on Pilot Readback Performance (DOT/FAA/AM-06/25), Results 'Readback Errors', Tables 8, 10, 11; Executive Summary (observational study (11,159 ATC transmissions)). 723 readback errors in 688 transmissions (about 6%). Omission 63.76%, substitution 33.61%, transposition 2.63%. 33% of errors involved speed instructions. Pilots rounded call-sign digits (67H -> 60H, 528 -> 520) and truncated values; non-standard phrasing ('three point five' for 3,500 ft) was linked to errors. [link](https://www.faa.gov/sites/faa.gov/files/data_research/research/med_humanfacs/oamtechreports/200625.pdf)
- FAA Aeronautical Information Manual, Ch. 4 Sec. 4, para. 4-4-7 Pilot Responsibility upon Clearance Issuance, Para. 4-4-7 b (standard/specification (official procedure)). Read back altitudes, vectors and runway assignments: 'The read back of the numbers serves as a double check ... and reduces the kinds of communications errors that occur when a number is either misheard or is incorrect.' [link](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_4.html)
- Clark & Brennan 1991, Grounding in Communication (Perspectives on Socially Shared Cognition, pp. 127-149), 'Grounding changes with purpose', verbatim displays and installments (pp. 138-139) (theory/review with corpus data (Clark & Schaefer 1987)). Callers repeated the number given by directory operators verbatim over 70% of the time; operators always split numbers of 7+ digits into chunks; names are spelled out. [link](https://web.stanford.edu/~clark/1990s/Clark,%20H.H.%20_%20Brennan,%20S.E.%20_Grounding%20in%20communication_%201991.pdf)

**Fixes**

- **[P] Read back numbers in the order given** (FAA AIM; Para. 4-4-7 b; not tested). Effect: Specification. Prinzo reports full readbacks rose from 60% (1996) to 82.7% (2004) but does not measure the effect of readback on errors. Risks: See B02: readback only helps if the sender checks it. In Mindcraft: P-condition: agents echo item names and counts before acting. H-variant (system read-back): the harness parses item/count/recipient from each request and shows the parsed values to both agents, or checks them against inventory.
- **[P] Verbatim display, installments and spelling for critical content** (Clark & Brennan 1991; pp. 138-139; not tested). Effect: Described practice; no intervention test. Risks: More turns. In Mindcraft: Agents restate counts one item at a time. P-type.
- **[H] Shorter, simpler messages (see B04)** (Prinzo et al. 2006; Abstract; Discussion; not tested). Effect: Correlational support only. Risks: More messages. In Mindcraft: See B04.

### B02 Wrong readback not caught

The receiver reads back a wrong value and the original sender does not notice or correct it.  
Maps to: `no_verification`

**Where it is described**

- Prinzo, Hendrix & Hendrix 2006, The Outcome of ATC Message Complexity on Pilot Readback Performance (DOT/FAA/AM-06/25), Results 'Hearback Errors', Tables 12-13; Discussion (observational study). Most faulty readbacks were not corrected by the controller: hearback errors 92% (vs 40% reported in 1996). Corrected: 1.74% of omission errors (8/61), 18.83% of substitutions (46/243), 21.05% of transpositions (4/19). [link](https://www.faa.gov/sites/faa.gov/files/data_research/research/med_humanfacs/oamtechreports/200625.pdf)

**Fixes**

- **[H] Check compliance against an independent state display rather than only the spoken readback** (Prinzo et al. 2006; Introduction (controller's situational display, data block); not tested). Effect: Not tested in the report; the authors note the display's 'rich (and often redundant)' data aids decoding and hearback. Risks: None stated. In Mindcraft: Harness verifies the effect (inventory or block change) instead of relying on the requester to proof-read a reply.
- **[P] Correct every readback error** (Prinzo et al. 2006; Discussion; not tested). Effect: Not tested. Risks: 'To correct all readback errors could put a strain on the communications system and increase the controllers' workload. However, disregarding them all could result in unsafe acts.' In Mindcraft: P-condition: instruct requesters to check and correct readbacks.

### B03 Message taken by the wrong agent

A message meant for one agent is answered or acted on by another, often when names are similar. Closest existing code: interference.  
Maps to: **new**

**Where it is described**

- Prinzo, Hendrix & Hendrix 2006, The Outcome of ATC Message Complexity on Pilot Readback Performance (DOT/FAA/AM-06/25), Results 'Wrong Aircraft Accepting a Clearance', 'Call Sign Discrepancies', Tables 14-15 (observational study). 4 wrong-aircraft events in 50+ h (Cardosi 1996: 7). 173 misspoken call signs; about 88% (air carrier) and 94% (general aviation) uncorrected. Call sign omitted in 7.6% of readbacks. 30.1% of pilots' confirmation requests asked whether the message was for them. [link](https://www.faa.gov/sites/faa.gov/files/data_research/research/med_humanfacs/oamtechreports/200625.pdf)
- FAA Aeronautical Information Manual, Ch. 4 Sec. 4, para. 4-4-7 Pilot Responsibility upon Clearance Issuance, Para. 4-4-7 b (standard/specification). Include aircraft identification in all readbacks and acknowledgements, 'more important as frequency congestion increases and when aircraft with similar call signs are on the same frequency'. [link](https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_4.html)

**Fixes**

- **[H] Include sender/recipient identity in every readback and acknowledgement** (FAA AIM; Para. 4-4-7 b; not tested). Effect: Specification. Risks: None stated. In Mindcraft: Harness stamps sender and recipient on every message and shows 'to: you / to: other' explicitly.

### B04 Overloaded multi-part message

A message carries several instructions or topics at once and the receiver drops or garbles some of them.  
Maps to: `partial_resolution`, `multi_command`

**Where it is described**

- Prinzo, Hendrix & Hendrix 2006, The Outcome of ATC Message Complexity on Pilot Readback Performance (DOT/FAA/AM-06/25), Results (Table 8, correlations); Discussion (observational study). Readback errors rose with message complexity (r=.196) and number of topics (r=.180); repeat requests also rose (r=.020, r=.054). Error rate 2.28-6.14% below complexity 10, 10.84-19.16% at 11-13, about 38% above 16. [link](https://www.faa.gov/sites/faa.gov/files/data_research/research/med_humanfacs/oamtechreports/200625.pdf)
- Clark & Brennan 1991, Grounding in Communication (Perspectives on Socially Shared Cognition, pp. 127-149), 'Speaker change costs' (p. 145); installments (p. 139) (theory/review). Where changing speakers is costly (keyboard media), 'people try to do more within a turn'; people split long information into installments. [link](https://web.stanford.edu/~clark/1990s/Clark,%20H.H.%20_%20Brennan,%20S.E.%20_Grounding%20in%20communication_%201991.pdf)
- Salas, Sims & Burke 2005, Is there a 'Big Five' in Teamwork? (Small Group Research 36(5):555-599), p. 567 (review/theory). Too much information (information overload) can degrade team performance under stress (Johnston & Briggs 1968, cited). [link](https://journals.sagepub.com/doi/10.1177/1046496405277134)
- Härgestam et al. 2013, Communication in interdisciplinary teams: closed-loop communication during in situ trauma team training (BMJ Open 3:e003525), Discussion (observational study (citing other work)). Multiple orders called out 'in the air' led to task overload in resuscitation teams. [link](https://bmjopen.bmj.com/content/3/10/e003525)

**Fixes**

- **[H] Shorter, less complex messages, one topic at a time** (Prinzo et al. 2006 (and the field/lab studies it cites); Abstract; Discussion; not tested). Effect: Recommendation; correlational evidence in this report and cited field and lab studies (fewer readback errors with short messages). Risks: More messages and channel time; controllers send long messages to save frequency time. In Mindcraft: Harness splits a multi-item request into one tracked request per item, or flags messages with more than one ask. Instructing agents to do this would be P.
- **[P] Present long information in installments and confirm each** (Clark & Brennan 1991; p. 139; not tested). Effect: Described practice. Risks: More turns. In Mindcraft: Agents send recipe steps one at a time with confirmation. P-type.

### B05 A bare 'ok' conflates receipt, truth and commitment

A one-word acknowledgement is read as 'yes, it is true' or 'I will do it' when it only meant 'I heard you'. Closest existing code: reasoning_action_mismatch.  
Maps to: **new**

**Where it is described**

- FAA Pilot/Controller Glossary (10-12-17 edition), Entries ROGER, WILCO, AFFIRMATIVE, NEGATIVE, ACKNOWLEDGE, UNABLE, VERIFY (standard/specification). ROGER = 'I have received all of your last transmission. It should not be used to answer a question requiring a yes or a no answer.' WILCO = 'I have received your message, understand it, and will comply with it.' AFFIRMATIVE = yes; NEGATIVE = no / not granted / not correct; UNABLE = cannot comply. [link](https://www.faa.gov/air_traffic/publications/media/pcg_10-12-17.pdf)
- Prinzo, Hendrix & Hendrix 2006, The Outcome of ATC Message Complexity on Pilot Readback Performance (DOT/FAA/AM-06/25), Table 6 (observational study). 489 of 12,148 pilot responses were acknowledgement-only ('Roger', 'Wilco'). [link](https://www.faa.gov/sites/faa.gov/files/data_research/research/med_humanfacs/oamtechreports/200625.pdf)
- Clark & Brennan 1991, Grounding in Communication (Perspectives on Socially Shared Cognition, pp. 127-149), 'Evidence in Grounding' (pp. 131-133) (theory/review). Acknowledgements are one form of positive evidence; a relevant next turn displays understanding and is 'ordinarily an excellent piece of positive evidence', but only if it shows the understanding is correct. [link](https://web.stanford.edu/~clark/1990s/Clark,%20H.H.%20_%20Brennan,%20S.E.%20_Grounding%20in%20communication_%201991.pdf)
- FIPA SC00037J (2002), Communicative Act Library Specification, Sec. 3.2 Agree; 3.5 Confirm; 3.8 Inform (standard/specification). Separate acts for agreeing to act, confirming, and asserting. [link](https://web.archive.org/web/20240225011518/http://www.fipa.org/specs/fipa00037/SC00037J.html)

**Fixes**

- **[H] Separate reply words for receipt, truth value and commitment** (FAA Pilot/Controller Glossary; FIPA act library; PCG entries; FIPA Sec. 3; not tested). Effect: Specification. Risks: None stated. In Mindcraft: Typed reply acts RECEIVED / YES / NO / WILL_DO / UNABLE in the message tool; free text allowed after the act.
- **[H] Count a relevant next action, not a word, as evidence of uptake** (Clark & Brennan 1991; pp. 131-133; not tested). Effect: Theory. Risks: None stated. In Mindcraft: Harness marks a request 'taken up' only when a matching command follows (e.g., !givePlayer to the requester).

### B06 Understanding assumed without positive evidence

The speaker assumes it was understood because nobody objected, and learns later that the other side understood something else.  
Maps to: `no_verification`

**Where it is described**

- Clark & Brennan 1991, Grounding in Communication (Perspectives on Socially Shared Cognition, pp. 127-149), 'Evidence in Grounding' (p. 131); 'Repair costs' (p. 145) (theory/review). 'If negative evidence is all we looked for, we would often accept information we had little justification for accepting.' In media that are not cotemporal, repairs by others 'become very costly', so speakers avoid relying on others to repair. [link](https://web.stanford.edu/~clark/1990s/Clark,%20H.H.%20_%20Brennan,%20S.E.%20_Grounding%20in%20communication_%201991.pdf)
- FIPA SC00037J (2002), Communicative Act Library Specification, Sec. 3.11 Not Understood (standard/specification). An explicit act lets a receiver say it did not understand, so the sender knows nothing was done. [link](https://web.archive.org/web/20240225011518/http://www.fipa.org/specs/fipa00037/SC00037J.html)

**Fixes**

- **[P] Seek positive evidence of understanding (acknowledgement, relevant next turn, demonstration, verbatim display)** (Clark & Brennan 1991; pp. 131-139; not tested). Effect: Theory. Risks: Infinite regress if every reply needs its own confirmation (p. 133). In Mindcraft: P-condition: agents restate the plan step they understood before acting.
- **[H] Always-available not-understood act** (FIPA SC00037J; Sec. 3.11; not tested). Effect: Specification. Risks: Reason may not be interpretable. In Mindcraft: NOT_UNDERSTOOD act in the reply schema.

### B07 Teammate's claim accepted without checking

An agent believes a teammate's statement about state or progress and acts on it without checking.  
Maps to: `false_claim`, `stale_secondhand_info`

**Where it is described**

- FIPA SC00037J (2002), Communicative Act Library Specification, Sec. 3.8 Inform; 3.5 Confirm; Annex 5.4.3 (standard/specification). Inform assumes a sincere sender (it believes p); 'Whether or not the receiver does, indeed, adopt belief ... will be a function of the receiver's trust in the sincerity and reliability of the sender.' [link](https://web.archive.org/web/20240225011518/http://www.fipa.org/specs/fipa00037/SC00037J.html)
- Salas, Sims & Burke 2005, Is there a 'Big Five' in Teamwork? (Small Group Research 36(5):555-599), pp. 567-569 (review/theory). Teams struggle to build communication that anticipates who needs what (Lanzetta & Roby 1956); without trust members spend effort 'protecting, checking, and inspecting each other'. [link](https://journals.sagepub.com/doi/10.1177/1046496405277134)

**Fixes**

- **[H] Give members direct access to needed information (or redundant copies) instead of relying on teammates' reports** (Lanzetta & Roby; Morrissette, Hornseth & Shellar 1975 (cited by Salas 2005); Salas p. 568; tested). Effect: Morrissette et al.: providing information to multiple members 'improved team performance' (no numbers given in Salas). Risks: Salas: does not improve communication itself and is not always feasible given the volume of information. In Mindcraft: Harness exposes teammates' inventories (or a shared ownership board) and checks numeric claims against game state.

### B08 Question wording suppresses the answer

A closed question worded to expect 'no' ('anything else?') hides information the other side holds. Closest existing code: hoarding.  
Maps to: **new**

**Where it is described**

- Heritage, Robinson, Elliott, Beckett & Wilkes 2007, Reducing Patients' Unmet Concerns in Primary Care: the Difference One Word Can Make (JGIM 22(10)), Results; Discussion (field experiment with control (20 physicians randomised to wording after 4 control visits; 224 patients)). In controls, 37% of patients with more than one concern left with one unmet; fewer than 5% were asked about other concerns, and only late. 'Some' wording: 90.3% affirmative vs 53.1% for 'any' (p=.003); eliminated 78% of unmet concerns (OR .154, p=.001; adjusted 9% vs 37%). 'Any' wording not distinguishable from control (p=.122). No change in visit length. Patients with 3-4 concerns had over 7 times the odds of an unmet concern. [link](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2305862)
- FIPA SC00037J (2002), Communicative Act Library Specification, Annex Sec. 5.5.1 Closed Question; 5.5.4 Open Question (standard/specification). A yes/no question asks for inform p or inform not-p; an open (wh-) question is a closed question whose choice set is too wide to list. [link](https://web.archive.org/web/20240225011518/http://www.fipa.org/specs/fipa00037/SC00037J.html)

**Fixes**

- **[P] Ask early, with positively polarised wording ('Is there something else...?')** (Heritage et al. 2007; Results; Discussion; tested). Effect: 78% fewer unmet concerns than control; estimated 37% -> 16% given 75% correct implementation; no added visit time. Risks: Implemented correctly in only 75% of visits; small study; patients with 3+ concerns still often left with one unmet. In Mindcraft: If the harness itself generates check-in questions (e.g., 'what do you still need?'), using open or positive wording is H. Telling agents how to phrase questions is P.

## C. Commitment, ownership and monitoring

Who owns each subtask, whether the team has really agreed, and whether failures and completions are noticed.

### C01 Unassigned subtask

A needed role or subtask is given to nobody, so the team stalls or several agents each half-do it.  
Maps to: `no_single_owner`, `waiting`

**Where it is described**

- Tambe 1997, Towards Flexible Teamwork (JAIR 7:83-124; read via arXiv cs/9709101, same pagination), Fig. 5 item 5 (p. 89); Sec. 3.3 (p. 94) (failures observed in synthetic exercises (implemented system)). When orders 'failed to allocate the scouting role', company members 'waited indefinitely' at the holding point. Unachievability can stem from 'the absence of assignment of a subtask'. [link](https://www.jair.org/index.php/jair/article/view/10193)
- Smith 1980, The Contract Net Protocol (IEEE Trans. Computers C-29(12):1104-1113), Sec. III-IV (design paper with worked examples). Contract net: a manager announces a task, eligible nodes bid, the manager awards, creating an explicit manager-contractor link. [link](https://www.reidgsmith.com/The_Contract_Net_Protocol_Dec-1980.pdf)
- FIPA SC00029H (2002), Contract Net Interaction Protocol Specification, Sec. 1.1 (standard/specification). cfp -> propose or refuse -> accept/reject -> binding commitment -> inform-done or failure. [link](https://web.archive.org/web/20240730232128/http://www.fipa.org/specs/fipa00029/SC00029H.html)
- Salas, Sims & Burke 2005, Is there a 'Big Five' in Teamwork? (Small Group Research 36(5):555-599), Team leadership, pp. 572-575 (Proposition 1) (review/theory). In ordered (coordination) tasks the leader assigns roles, manages workflow and plans contingencies when a step is delayed; a leader's 'failure to guide and structure team experiences' can make a team ineffective. [link](https://journals.sagepub.com/doi/10.1177/1046496405277134)

**Fixes**

- **[H] Role-monitoring constraints detect an unassigned or failed critical role; repair by role substitution: find capable candidates, rule out those with critical conflicting commitments, announce the substitution, drop old commitments** (Tambe 1997 (STEAM); Sec. 4.2 (pp. 99-101); Sec. 6.3; tested). Effect: Item 5 repaired in Attack runs (a subteam took over scouting); qualitative. Risks: Capability matching is domain-specific. In Mindcraft: Harness tracks which recipe or blueprint step has an owner; an unowned step is posted as an open call (or assigned by rule) and the new owner announced to all.
- **[H] Contract net: announce, bid (numeric), award** (Smith 1980; FIPA SC00029H; Smith Sec. III-IV; FIPA Sec. 1.1; not tested). Effect: Design/specification. Risks: Message traffic; multiple awards (A10); late bids give suboptimal choices. In Mindcraft: For each intermediate item, an announce/bid/award exchange with bids such as count held or steps needed; the winner owns it until DONE or FAILED.
- **[P] Designated leader who assigns roles and sets expectations** (Salas et al. 2005; Proposition 1; not tested). Effect: Theory (cites Marks et al. 2000: leader-provided information gave more similar, accurate mental models). Risks: None stated. In Mindcraft: Leader role in the system prompt; P-condition only.

### C02 Waiting forever

An agent waits for a reply, signal or teammate that will never come, because there is no deadline or failure signal.  
Maps to: `waiting`

**Where it is described**

- Tambe 1997, Towards Flexible Teamwork (JAIR 7:83-124; read via arXiv cs/9709101, same pagination), Fig. 5 items 2, 4, 9 (p. 89) (failures observed in synthetic exercises). Scout crashed; 'the rest of the company just waited indefinitely for the scout's scouting message'. Lone surviving scout 'waited indefinitely for its non-existent company'. Lost message: 'its company hung indefinitely'. [link](https://www.jair.org/index.php/jair/article/view/10193)
- FIPA SC00029H (2002), Contract Net Interaction Protocol Specification, Sec. 1.1 (standard/specification). 'In the case that a Participant fails to reply with either a propose or a refuse act, the Initiator may potentially be left waiting indefinitely.' [link](https://web.archive.org/web/20240730232128/http://www.fipa.org/specs/fipa00029/SC00029H.html)
- Smith 1980, The Contract Net Protocol (IEEE Trans. Computers C-29(12):1104-1113), Sec. IV-A.1, IV-A.4 (design paper). Each announcement has an expiration time; at expiry the manager awards, re-announces, or waits and re-announces. [link](https://www.reidgsmith.com/The_Contract_Net_Protocol_Dec-1980.pdf)

**Fixes**

- **[H] Reply-by deadline; late replies rejected with reason 'late'** (FIPA SC00029H; Sec. 1.1; not tested). Effect: Specification. Risks: Late but good replies are lost. In Mindcraft: Every request carries a deadline in game ticks; on expiry the harness tells the requester 'no answer' so it can act.
- **[H] Expiration time with fallback actions (award best, re-announce, wait and re-announce)** (Smith 1980; Sec. IV-A.4; not tested). Effect: Design only; Smith notes late bids 'are not catastrophic: at worst ... a suboptimum selection'. Risks: None. In Mindcraft: Same as above, with automatic re-announcement.
- **[H] Infer 'complete failure' from role constraints and switch plan instead of waiting** (Tambe 1997; Sec. 4.2; Sec. 6.3; tested). Effect: Items 2 and 4: 'at the least the company infers a complete-failure and returns to home base, instead of waiting indefinitely' (qualitative). Risks: Drastic actions; STEAM makes complete-failure a team operator so members consult first. In Mindcraft: Harness detects that a teammate a step depends on has gone idle, left or lacks the items, and tells the waiting agent.

### C03 Teammate failure or impossible goal not noticed

The team keeps going, or keeps waiting, after a teammate has failed in its role or the joint goal has become impossible.  
Maps to: `no_verification`

**Where it is described**

- Tambe 1997, Towards Flexible Teamwork (JAIR 7:83-124; read via arXiv cs/9709101, same pagination), Fig. 5 item 8 (p. 89); Sec. 4.2 (p. 99) (implemented system; observed failures). When all members ran out of ammunition 'the company failed to infer that their mission could not continue'. 'One major source of teamwork failures ... is agents' inability to monitor team performance.' [link](https://www.jair.org/index.php/jair/article/view/10193)
- Salas, Sims & Burke 2005, Is there a 'Big Five' in Teamwork? (Small Group Research 36(5):555-599), Mutual performance monitoring, pp. 575-578 (Propositions 2-3); Adaptability, pp. 581-584 (review/theory). Individuals may not see their own deficiencies; overloaded members make more errors (Roby & Lanzetta 1957); an early error in a sequence spoils the end product unless someone checks; teams must notice cues that conditions changed, and if any step is skipped success drops. [link](https://journals.sagepub.com/doi/10.1177/1046496405277134)
- Smith 1980, The Contract Net Protocol (IEEE Trans. Computers C-29(12):1104-1113), Sec. VI (design paper). Explicit manager-contractor links let the manager detect a contractor's failure and re-announce. [link](https://www.reidgsmith.com/The_Contract_Net_Protocol_Dec-1980.pdf)

**Fixes**

- **[H] Explicit achieved/unachievable/irrelevant conditions per team task plus AND/OR/role-dependency constraints, triggering team repair** (Tambe 1997 (STEAM); Sec. 4.2; Sec. 6.3; tested). Effect: Items 2, 4, 5 and 8 of Fig. 5 addressed in benchmark runs (qualitative). Risks: Requires specifying conditions per task. In Mindcraft: Harness encodes recipe dependencies (who must supply what) and flags when a supplier role cannot be fulfilled (agent left, items consumed).
- **[P] Mutual performance monitoring, which needs a shared mental model and a climate of trust** (Salas et al. 2005; Propositions 2-3; not tested). Effect: Theory. Risks: Monitoring can be read as 'keeping tabs' without trust. In Mindcraft: Instructing agents to check teammates' progress is P-type; the harness can instead show progress (H, see D01).

### C04 Starting alone before the team has agreed

One agent starts a joint plan on its own, assuming the others are on board, and leaves them behind or out of step.  
Maps to: `untested_belief`

**Where it is described**

- Tambe 1997, Towards Flexible Teamwork (JAIR 7:83-124; read via arXiv cs/9709101, same pagination), Fig. 5 item 3 (p. 89); Sec. 7 (p. 112) (observed failures; comparison with the earlier implementation). A pilot 'processed its initial orders before others' and flew to the battle position alone. In the earlier system, agents 'would implicitly, and hence sometimes incorrectly, assume the existence of joint commitments'. [link](https://www.jair.org/index.php/jair/article/view/10193)

**Fixes**

- **[H] Establish-commitments protocol: leader broadcasts the joint step; each member confirms; the joint intention exists only when all have confirmed; leader repeats if not established within a time limit** (Tambe 1997 (after Smith & Cohen 1996); Sec. 3.1 (pp. 91-93); Sec. 4.1 (p. 97); tested). Effect: Item 3 avoided in benchmark runs (qualitative). Risks: Message cost; Tambe estimates 51 special-case operators (17 x 3) would otherwise be needed. Disagreement resolved only by the leader (C06). In Mindcraft: For joint steps (e.g., starting a build layer), the harness marks the step active only after each assigned agent has sent AGREE.
- **[H] Decision-theoretic selectivity for commitment messages (communicate only if expected miscoordination penalty exceeds message cost)** (Tambe 1997; Sec. 5; tested). Effect: Part of the 'balanced' team (see D02). Risks: Parameters must be estimated (Sec. 5.2). In Mindcraft: Harness requires the AGREE round only for steps where out-of-step starts are costly.

### C05 Private knowledge not pushed to the team

An agent learns that a step is done, impossible or no longer needed, or holds information the next step needs, and does not tell the teammates who depend on it.  
Maps to: `hoarding`, `stale_secondhand_info`

**Where it is described**

- Tambe 1997, Towards Flexible Teamwork (JAIR 7:83-124; read via arXiv cs/9709101, same pagination), Fig. 5 items 1 and 7 (p. 89); Sec. 6.3 (pp. 107-108) (observed failures; simulation experiments with team variants). Item 1: the commander 'returned to home base alone, abandoning members'. Item 7: a pilot destroyed an enemy vehicle but 'did not inform others; and thus an unnecessary, circuitous bypass route was planned'. The 'reckless' team (communicates only if penalty high) failed its mission even in the normal condition because a key message was not sent; later it left members 'stranded'. [link](https://www.jair.org/index.php/jair/article/view/10193)
- Lee, Merry, Woodward-Krohn & Weller 2025, Use and effectiveness of directed, closed-loop communication in the operating theatre (BJA 135(5)), Results; Discussion (observational, mixed-methods study). 48 of 125 completed requests had no verbal or non-verbal signal that the action was done, which 'could lead to loss of situational awareness and unnecessary delays'. [link](https://pmc.ncbi.nlm.nih.gov/articles/PMC12597367)
- Salas, Sims & Burke 2005, Is there a 'Big Five' in Teamwork? (Small Group Research 36(5):555-599), Mutual trust, pp. 568-570 (review/theory). Members share less if they think their input is not valued or fear looking incompetent (Bandow 2001, cited). [link](https://journals.sagepub.com/doi/10.1177/1046496405277134)

**Fixes**

- **[H] Joint-intention rule: a team task can only end by updating the team state; a member that privately learns it is achieved, unachievable or irrelevant must make that mutually known** (Tambe 1997 (after Cohen & Levesque); Sec. 3.1; Sec. 4.1 (p. 98); Sec. 6.3; tested). Effect: Items 1 and 7 addressed; in Attack benchmark runs 'almost all of the teamwork failures from our earlier implementation are avoided' (qualitative). Risks: Overhead if every change is broadcast (see D02). In Mindcraft: Harness emits state-derived events to dependent teammates: step completed, item crafted or given, chest emptied, recipe impossible.
- **[H] Information-dependency: when announcing that a step ended, attach the data the next step needs** (Tambe 1997; Sec. 3.3 (p. 95); Sec. 4.1; tested). Effect: Demonstrated (scouts send enemy coordinates with 'scouting done'). Risks: Dependencies must be declared. In Mindcraft: Completion events carry the payload the next owner needs (e.g., location of the crafted item or which chest it is in).
- **[H] Decision-theoretic selectivity: communicate a fact iff (probability teammates don't know it) x (miscoordination penalty) > message cost** (Tambe 1997; Sec. 5, Fig. 7; Sec. 6.3-6.4; tested). Effect: The 'balanced' team completed the mission under all six conditions while raising or lowering message counts as conditions changed; the 'reckless' team failed; the 'cautious' team succeeded with 10-20 times more messages. Risks: Needs estimates of the probabilities and costs (Sec. 5.2). In Mindcraft: A harness gate that forwards only events some teammate depends on. If agents are told this rule, it is P.
- **[P] Verbalise completion** (Lee 2025; Discussion; not tested). Effect: Recommendation. Risks: Adds messages. In Mindcraft: P-condition only.

### C06 Unresolved disagreement blocks joint commitment

If any member refuses or prefers another plan, no joint commitment forms and nothing settles the dispute. Closest existing code: chatter.  
Maps to: **new**

**Where it is described**

- Tambe 1997, Towards Flexible Teamwork (JAIR 7:83-124; read via arXiv cs/9709101, same pagination), Sec. 3.1 (p. 93); Sec. 4.1 (p. 98) (theory and implemented system). 'A JPG is not established if any one agent refuses. Negotiations among team members may ensue in such a case; however, that remains an open issue.' STEAM 'relies on a team leader ... to resolve disagreements'; subordinates conform to the leader's choice. [link](https://www.jair.org/index.php/jair/article/view/10193)

**Fixes**

- **[P] Leader's broadcast choice is binding** (Tambe 1997; Sec. 4.1; not tested). Effect: Part of STEAM; not evaluated separately. Risks: Negotiation not handled. In Mindcraft: Designating a leader whose plan stands is a role instruction (P). The harness could record the leader's plan as the active plan (H part).

### C07 No backup for an overloaded teammate

One member is overloaded while others are idle and work is not moved; or help is given when not needed, at the cost of the helper's own work.  
Maps to: `waiting`, `task_derailment`

**Where it is described**

- Salas, Sims & Burke 2005, Is there a 'Big Five' in Teamwork? (Small Group Research 36(5):555-599), Backup behavior, pp. 579-581 (Propositions 4-6) (review/theory). If an overloaded member's tasks are not taken over, 'team performance will drastically degrade'. Teams that compensated under stress made fewer errors (Johnston & Briggs 1968). Help requested without a legitimate need 'may lead to poorer team outcomes if assistance occurs at the cost of other tasks' (Porter et al. 2003). [link](https://journals.sagepub.com/doi/10.1177/1046496405277134)
- Smith 1980, The Contract Net Protocol (IEEE Trans. Computers C-29(12):1104-1113), Sec. IV-B.4 Node Available Messages (design paper). Under heavy load most announcements get no bids because all nodes are busy; unlimited announcements 'saturate the available communication channels'. [link](https://www.reidgsmith.com/The_Contract_Net_Protocol_Dec-1980.pdf)

**Fixes**

- **[P] Backup behaviour based on mutual monitoring and a shared mental model** (Salas et al. 2005; Propositions 4-6; not tested). Effect: Theory with cited studies (no numbers). Risks: Unneeded help costs the helper's own tasks. In Mindcraft: Instructing agents to help is P.
- **[H] Node-available messages: an idle node advertises itself and receives a directed award** (Smith 1980; Sec. IV-B.4; not tested). Effect: Design; Smith calls the mode-selection scheme 'rudimentary'. Risks: None reported. In Mindcraft: Harness shows each agent's idle/busy status and routes open subtasks to idle agents.
- **[H] Role substitution (see C01)** (Tambe 1997; Sec. 4.2; tested). Effect: See C01. Risks: See C01. In Mindcraft: See C01.

### C08 Not knowing who can help

An agent does not know which teammate has an item or capability, so it asks around one by one.  
Maps to: `ask_instead_of_track`

**Where it is described**

- Finin, Fritzson, McKay & McEntire 1994, KQML as an Agent Communication Language (CIKM '94), Sec. 3.2.2 Facilitators and Mediators (specification/position paper). Agent A may not know 'what agents are available', which ones have X, or 'how to contact those of whom it is aware'; point-to-point only works if A already knows to ask B. [link](https://research.cs.umbc.edu/kqml/papers/kqml-acl-html/root2.html)
- Smith 1980, The Contract Net Protocol (IEEE Trans. Computers C-29(12):1104-1113), Sec. IV-A.1 (design paper). Focused addressing is possible only when the manager knows the names of suitable nodes; otherwise it writes an eligibility specification. [link](https://www.reidgsmith.com/The_Contract_Net_Protocol_Dec-1980.pdf)

**Fixes**

- **[H] Facilitator services: registry of who offers what, brokering, recruiting, recommending, subscription** (Finin et al. 1994 (KQML); Sec. 3.2.2; not tested). Effect: Used in prototype testbeds; no evaluation reported (Sec. 3.5). Risks: Facilitator discovery left open; central facilitator a single dependency. In Mindcraft: Harness keeps a who-has-what registry from game state; agents query it with a tool instead of asking each teammate.
- **[H] Task announcement with eligibility specification** (Smith 1980; Sec. IV-A.1; not tested). Effect: Design. Risks: Traffic. In Mindcraft: Announce 'need 3 planks' to all; only agents holding planks answer.

## D. Information flow, volume and channel

How much is said, to whom, pushed or pulled, and whether the channel can carry it; includes scaling from 3 to 6 agents.

### D01 Pulling information instead of anticipating needs

Members ask for information that teammates could have pushed in advance, adding request traffic and delay.  
Maps to: `ask_instead_of_track`

**Where it is described**

- Entin & Serfaty 1999, Adaptive Team Coordination (Human Factors 41(2):312-325; abstract only), Abstract (controlled training experiment (abstract only read)). Effective teams under stress use shared mental models 'to shift to modes of implicit coordination, and thereby reduce coordination overhead'. [link](https://journals.sagepub.com/doi/abs/10.1518/001872099779591196)
- Entin & Entin 2001, Measures for Evaluation of Team Processes and Performance in Experiments and Exercises (6th ICCRTS; the anticipation-ratio source named in review entry 2.12), Table 2 and text (p. 8) (measurement method used in simulation exercises). Information anticipation ratio = information transfers / information requests; above 1 means members push information before it is requested, below 1 means members 'must request (pull) the information they require'. [link](http://www.dodccrp.org/events/6th_ICCRTS/Tracks/Papers/Track6/090_tr6.pdf)
- Salas, Sims & Burke 2005, Is there a 'Big Five' in Teamwork? (Small Group Research 36(5):555-599), Shared mental models, p. 567 (review/theory). Under stress the amount of communication often drops, forcing teams to rely on implicit coordination. [link](https://journals.sagepub.com/doi/10.1177/1046496405277134)

**Fixes**

- **[T] Adaptive team coordination training (shift from explicit to implicit coordination under high workload)** (Entin & Serfaty 1999; Abstract; tested). Effect: 'Significantly improved performance from pre- to posttraining and when compared with a control group' (abstract; numbers not available to me). Risks: Not reported in abstract. In Mindcraft: Fine-tuning on push-style coordination. Instructing agents to push is P.
- **[H] Measure the information anticipation ratio** (Entin & Entin 2001; Table 2, p. 8; tested). Effect: Used throughout the A2C2 program to compare team architectures (no numbers in the part read). Risks: None. In Mindcraft: Metric only: classify messages as requests vs transfers and report the ratio per run.
- **[H] Subscribe/monitor: receiver gets updates whenever the answer changes** (Finin et al. 1994; FIPA SC00037J; KQML Sec. 3.3; FIPA Sec. 3.22 Subscribe; not tested). Effect: Specification. Risks: Subscription persists until cancelled. In Mindcraft: Agents subscribe to a teammate's inventory or step status and the harness pushes changes.

### D02 Too many messages

Agents send more messages than the task needs; the overhead slows the team and buries the useful messages.  
Maps to: `chatter`

**Where it is described**

- Tambe 1997, Towards Flexible Teamwork (JAIR 7:83-124; read via arXiv cs/9709101, same pagination), Sec. 6.3-6.4, Figs. 9-12 (simulation experiments with team variants of increasing size). The 'cautious' team (always communicates) sent 10-20 times more messages than the 'balanced' team for the same task, and could not run in real time beyond 6 agents (Attack) or 7 (Transport). Its message volume tracked the degree of collaboration (r=0.80) where the balanced team's did not (r=-0.34). [link](https://www.jair.org/index.php/jair/article/view/10193)
- Wang, Wang, Zheng & Zhang 2020, Learning Nearly Decomposable Value Functions via Communication Minimization (NDQ, ICLR 2020), Sec. 5.1, Figs. 2-4 (controlled experiments (StarCraft II micromanagement, toy tasks)). More than 80% of messages could be cut without losing performance; with a weak compression term both agents sent the same information ('a redundant communication strategy'). [link](https://arxiv.org/abs/1910.05366)
- Sukhbaatar, Szlam & Fergus 2016, Learning Multiagent Communication with Backpropagation (CommNet), Sec. 4.3.2 (controlled experiments). Learned communication vectors were mostly near zero: 'if everyone talks at the same time, no-one can understand'. [link](https://arxiv.org/abs/1605.07736)
- Smith 1980, The Contract Net Protocol (IEEE Trans. Computers C-29(12):1104-1113), Sec. IV-B.4; Sec. VI (design paper). Unlimited task announcements under heavy load 'saturate the available communication channels'. [link](https://www.reidgsmith.com/The_Contract_Net_Protocol_Dec-1980.pdf)
- Clark & Brennan 1991, Grounding in Communication (Perspectives on Socially Shared Cognition, pp. 127-149), 'Evidence in Grounding' (p. 133) (theory). Requiring worded positive evidence for every utterance leads to an infinite regress of acknowledgements. [link](https://web.stanford.edu/~clark/1990s/Clark,%20H.H.%20_%20Brennan,%20S.E.%20_Grounding%20in%20communication_%201991.pdf)
- Prinzo, Hendrix & Hendrix 2006, The Outcome of ATC Message Complexity on Pilot Readback Performance (DOT/FAA/AM-06/25), Discussion (observational study). Correcting every readback error 'could put a strain on the communications system'. [link](https://www.faa.gov/sites/faa.gov/files/data_research/research/med_humanfacs/oamtechreports/200625.pdf)
- Lee, Merry, Woodward-Krohn & Weller 2025, Use and effectiveness of directed, closed-loop communication in the operating theatre (BJA 135(5)), Discussion (observational study). Pedantic closed-loop use on every request could slow the team and raise noise. [link](https://pmc.ncbi.nlm.nih.gov/articles/PMC12597367)

**Fixes**

- **[H] Decision-theoretic communication selectivity** (Tambe 1997; Sec. 5; Sec. 6.3-6.4; tested). Effect: Balanced team performed in all six conditions with far fewer messages than the cautious team (10-20x fewer); the reckless team failed. Risks: Probability and cost parameters must be estimated; too little communication fails (C05). In Mindcraft: Harness gate on broadcasts: forward only to agents whose next step depends on the content.
- **[T] Message-entropy minimisation (learned)** (Wang et al. 2020 (NDQ); Sec. 3; Sec. 5.1-5.2; tested). Effect: Cut over 80% of messages with no loss; hallway task still won 100% of episodes with 80% of bits dropped. Risks: Too strong a penalty pushes all messages below the threshold; too weak leaves redundant messages. In Mindcraft: Training-time only; for LLM agents the analogue is a learned or rule-based gate.
- **[H] Bid and eligibility specifications keep messages short; directed contracts and plain requests skip negotiation when not needed** (Smith 1980; Sec. VI; not tested). Effect: Design. Risks: None reported. In Mindcraft: Typed request/offer messages for routine exchanges; negotiation only for unowned subtasks.

### D03 All-to-all broadcast does not scale

When every agent hears every message, adding agents adds noise faster than useful information, and larger teams coordinate worse.  
Maps to: `chatter`

**Where it is described**

- Sukhbaatar, Szlam & Fergus 2016, Learning Multiagent Communication with Backpropagation (CommNet), Table 2 (right), Sec. 4.3.1 (controlled experiments (traffic junction)). Hard junction, failure rate: broadcast CommNet 22.5±6.1%, local-connectivity CommNet 21.1±3.4%, discrete communication 28.2±5.7%, no communication 26.9±6.0%. [link](https://arxiv.org/abs/1605.07736)
- Singh, Jain & Sukhbaatar 2019, Learning when to Communicate at Scale (IC3Net, ICLR 2019), Table 1, Sec. 4.3 (controlled experiments (predator-prey, traffic junction, StarCraft)). Predator-prey 20x20 with 10 agents: 52.4 steps (IC3Net, gated) vs 76.5 (CommNet, always broadcast). Traffic junction success, medium: 89.3% vs 54.3%; hard: 72.4% vs 50.2%. 'Performance gaps ... increase with scale.' [link](https://arxiv.org/abs/1812.09755)
- Tambe 1997, Towards Flexible Teamwork (JAIR 7:83-124; read via arXiv cs/9709101, same pagination), Sec. 6.4 (simulation experiments). Always-communicating team could not run in real time beyond 6-7 agents. [link](https://www.jair.org/index.php/jair/article/view/10193)

**Fixes**

- **[T] Learned gate deciding when to communicate, with individual rewards** (Singh et al. 2019 (IC3Net); Sec. 3; Table 1; tested). Effect: See numbers above; agents learned to stop communicating once at the prey. Risks: Learned policy; not directly portable. In Mindcraft: For LLM agents a harness gate (H) is the portable analogue; the paper's gate is trained (T).
- **[H] Local connectivity: agents talk only to nearby agents** (Sukhbaatar et al. 2016 (CommNet); Sec. 2.2; Table 2; tested). Effect: Hard junction 21.1% vs 22.5% failure (small difference). Risks: None reported. In Mindcraft: Deliver messages to agents within range or working on dependent steps, not to all 6.
- **[H] Focused addressing (see A06)** (Smith 1980; Sec. IV-A.1; not tested). Effect: Design. Risks: Heuristic. In Mindcraft: See A06.

### D04 Channel too narrow for the message

A restricted channel (discrete symbols, yes/no answers, scarce tokens) cannot carry what partners need, so results drop to the no-communication level or need many rounds.  
Maps to: **new**

**Where it is described**

- Sukhbaatar, Szlam & Fergus 2016, Learning Multiagent Communication with Backpropagation (CommNet), Table 2 (controlled experiments). Discrete communication on the hard junction did no better than none (28.2±5.7% vs 26.9±6.0% failure); on the easy version it helped (1.1±2.4% vs 15.8±12.5%). [link](https://arxiv.org/abs/1605.07736)
- Jorge, Kågebäck, Johansson & Gustavsson 2016, Learning to Play Guess Who? and Inventing a Grounded Language, Sec. 3; Sec. 7.1-7.2, Table 3, Fig. 6 (controlled experiments (toy task)). With yes/no answers and a 2-word vocabulary, some images get identical answers and cannot be told apart; maximum average reward is 0.89 for 2 images from 24; the model reached about that bound; larger vocabularies scored higher. [link](https://arxiv.org/abs/1611.03218)
- Bard, Foerster et al. 2020, The Hanabi Challenge (Artificial Intelligence 280), Sec. 2.2 (benchmark/position paper). Hints cost scarce information tokens and reveal only all cards of one colour or rank, so play relies on implicit communication and conventions. [link](https://arxiv.org/abs/1902.00506)
- Patel, Wani, Jain, Schwing, Lazebnik, Savva & Chang 2021, Interpretation of Emergent Communication in Heterogeneous Collaborative Embodied Agents (ICCV 2021), Table 1 (controlled experiments (3D navigation; counter-evidence)). A learned 2-word structured channel matched the oracle-map upper bound on 3-goal progress (70 vs 70) and beat unstructured messages (63) and no communication (26). [link](https://arxiv.org/abs/2110.05769)

**Fixes**

- **[T] Larger vocabulary or continuous messages** (Sukhbaatar et al. 2016; Jorge et al. 2016; CommNet Table 2; Guess Who Sec. 7.1; tested). Effect: Continuous CommNet beat discrete in all settings; Guess Who scores rose with vocabulary size. Risks: Less interpretable (see E01, E02). In Mindcraft: Do not restrict LLM replies to yes/no only: keep a free-text channel for plans and recipes.
- **[T] Multi-round dialogue with memory so later questions depend on earlier answers** (Jorge et al. 2016; Sec. 7.3, Fig. 8; tested). Effect: The second question differed in 93% of cases depending on the first answer; models with answerer memory did better. Risks: More turns. In Mindcraft: If closed questions are used, allow follow-ups; LLMs already do this without training.
- **[T] Jointly learned structured (symbolic) channel** (Patel et al. 2021; Table 1; tested). Effect: See numbers above. Risks: Learned jointly; not available to prompted LLMs. In Mindcraft: Training-time only.

### D05 Unknown teammate state

Agents act without knowing where teammates are or what they have done; the uncertainty grows and their actions fall out of step.  
Maps to: `untested_belief`, `stale_secondhand_info`

**Where it is described**

- Wang, Wang, Zheng & Zhang 2020, Learning Nearly Decomposable Value Functions via Communication Minimization (NDQ, ICLR 2020), Sec. 1; Sec. 5.1 (controlled experiments). Without communication 'uncertainty will increase as time goes by and can result in severe miscoordination'. Hallway task (both must reach the goal together): QMIX lost about half the games. Sensor task: QMIX stuck at 12.5 reward/step (suboptimal). [link](https://arxiv.org/abs/1910.05366)
- Patel, Wani, Jain, Schwing, Lazebnik, Savva & Chang 2021, Interpretation of Emergent Communication in Heterogeneous Collaborative Embodied Agents (ICCV 2021), Sec. 3 (task design) (controlled experiments (preliminary runs reported)). When the oracle was not told the navigator's position, 'agents fail[ed] to acquire meaningful task performance or communication strategies'; the authors gave the position to the oracle. [link](https://arxiv.org/abs/2110.05769)
- Tambe 1997, Towards Flexible Teamwork (JAIR 7:83-124; read via arXiv cs/9709101, same pagination), Sec. 3.3 (p. 94) (theory/implemented system). Members must track teammates' intentions at a coarse level, otherwise 'team members may be unable to monitor ... that their team activity has fallen apart'. [link](https://www.jair.org/index.php/jair/article/view/10193)
- Salas, Sims & Burke 2005, Is there a 'Big Five' in Teamwork? (Small Group Research 36(5):555-599), Shared mental models, pp. 566-567 (review/theory). Members need sufficiently similar, compatible mental models to anticipate teammates' needs. [link](https://journals.sagepub.com/doi/10.1177/1046496405277134)

**Fixes**

- **[T] Occasional minimal messages carrying the decisive state (learned)** (Wang et al. 2020 (NDQ); Sec. 5.1, Fig. 5; tested). Effect: Hallway: the agent that arrives first sends one bit and waits; 100% wins even with 80% of bits dropped. Risks: Training-time. In Mindcraft: Analogue for LLM teams: harness posts compact 'arrived / have items' state lines.
- **[H] Give agents the partner's position/state directly** (Patel et al. 2021; Lanzetta & Roby via Salas 2005; Patel Sec. 3; Salas p. 568; not tested). Effect: Design choice (Patel); cited effect (Salas). Risks: Volume of information. In Mindcraft: Harness shows teammates' positions, inventories and current command each turn.

## E. Listening and conventions (learned communication)

Whether messages change the listener at all, and whether conventions survive a change of partner.

### E01 Messages sent but not acted on (no listening)

Messages look meaningful but do not change what the receiver does; the receiver ignores or discounts teammates' input.  
Maps to: `ignored_input`

**Where it is described**

- Lowe, Foerster, Boureau, Pineau & Dauphin 2019, On the Pitfalls of Measuring Emergent Communication (AAMAS 2019), Sec. 5.1-5.2, Tables 1-2 (controlled experiments plus methodological analysis). 'For the vast majority of games, the message sent by an agent has no effect on the action of the opponent' (causal influence near its minimum). Speaker consistency stayed positive even when received messages were scrambled, and appeared with untrained message parameters; it vanished with separate networks. [link](https://arxiv.org/abs/1903.05168)
- Kottur, Moura, Lee & Batra 2017, Natural Language Does Not Emerge 'Naturally' in Multi-Agent Dialog (EMNLP 2017), Sec. 4.1, Table 2 (controlled experiments). With a large vocabulary the answerer bot ignored the questioner's utterances ('Q-BOT insignificant') and encoded each object with its own symbol pair. [link](https://arxiv.org/abs/1706.08502)
- Salas, Sims & Burke 2005, Is there a 'Big Five' in Teamwork? (Small Group Research 36(5):555-599), Team orientation, pp. 584-586 (Propositions 9-10) (review/theory). Team-oriented individuals 'more frequently considered teammate input'; error detection improved (Driskell & Salas 1992, cited). [link](https://journals.sagepub.com/doi/10.1177/1046496405277134)

**Fixes**

- **[H] Measure listening causally (causal influence of communication, interventions on messages) instead of speaker consistency or reward gain alone** (Lowe et al. 2019; Sec. 3.3; Sec. 6.2, Table 4; tested). Effect: Method demonstrated; showed signalling without listening. Risks: Expensive in rich settings; one-step approximation. In Mindcraft: Metric: did the recipient's next commands change after the message (e.g., it gave the item, changed target)? Log per message.
- **[P] Team orientation (attitude), which can be shaped by experience** (Salas et al. 2005; Propositions 9-10; not tested). Effect: Theory. Risks: None. In Mindcraft: Prompting agents to weigh teammates' input is P.

### E02 Private conventions that break with new partners

Agents trained or tuned together develop shorthand that works among themselves but is misread by any other partner.  
Maps to: **new**

**Where it is described**

- Hu, Lerer, Peysakhovich & Foerster 2020, 'Other-Play' for Zero-Shot Coordination (ICML 2020), Sec. 6.1; Table 1; Sec. 6.4-6.5 (controlled experiments (lever game, Hanabi, human play)). Lever game: self-play agents 'entirely fail to coordinate' with independently trained self-play agents. Hanabi: SAD self-play 23.97 vs cross-play 2.52. One agent hints colour 5 to mean 'discard card 1' while its partner reads it as 'play card 2'. Humans with the self-play bot: 9.15 points, 85% bomb-outs. [link](https://arxiv.org/abs/2003.02979)
- Bard, Foerster et al. 2020, The Hanabi Challenge (Artificial Intelligence 280), Sec. 3.3; Sec. 4.3-4.4, Figs. 3, 5 (benchmark study). Ad-hoc pairings: 'performance drops off sharply, with some agents scoring essentially zero'. Runs with similar scores learned different conventions. SmartBot assumes all players use its convention and 'can fall into false or impossible beliefs'; games with a learned agent crashed SmartBot. [link](https://arxiv.org/abs/1902.00506)
- Kottur, Moura, Lee & Batra 2017, Natural Language Does Not Emerge 'Naturally' in Multi-Agent Dialog (EMNLP 2017), Sec. 4.1-4.3, Table 2 (controlled experiments). Codebook languages generalised poorly to unseen instances: 25.6% (large vocabulary) and 38.5% (attribute-value vocabulary) both attributes correct. [link](https://arxiv.org/abs/1706.08502)
- Foerster, Assael, de Freitas & Whiteson 2016, Learning to Communicate with Deep Multi-Agent RL (RIAL/DIAL, NIPS 2016), Sec. 6.2 (controlled experiments). With 4 agents, RIAL without parameter sharing could not beat the no-communication baseline: 'how difficult it is for agents to learn the same protocol independently'. [link](https://arxiv.org/abs/1605.06676)

**Fixes**

- **[T] Other-play: train over the problem's symmetries so arbitrary conventions are not learned** (Hu et al. 2020; Sec. 4; Table 1; Sec. 6.5; tested). Effect: Hanabi cross-play 2.52 -> 15.32 (OP) and 22.07 (OP plus auxiliary task); with humans 15.75 vs 9.15 points and 45% vs 85% bomb-outs. Risks: Needs known symmetries; preliminary human study. In Mindcraft: Training-time. Evaluation analogue: test mixed-model or mixed-prompt teams.
- **[T] Restrict vocabulary and remove the answerer's memory to force compositional language** (Kottur et al. 2017; Sec. 4.3; Table 2; tested). Effect: Unseen instances: 74.4% vs 25.6% (both attributes). Risks: Answer errors remain on novel combinations. In Mindcraft: Training-time only.
- **[T] Parameter sharing and differentiable communication (DIAL)** (Foerster et al. 2016; Sec. 4-6; tested). Effect: DIAL with sharing best in switch (n=4) and MNIST games; RIAL failed in multi-step MNIST. Risks: Needs centralised training. In Mindcraft: Training-time only.
- **[H] Evaluate against a held-out pool of partners, with a few sample games of the partner first** (Bard et al. 2020; Sec. 3.3; not tested). Effect: Evaluation protocol. Risks: Teams with several pool players confound results; limit to two unique players. In Mindcraft: Run some Mindcraft teams with mixed models to expose same-model shorthand.

### E03 Team reward hides who contributed

With one shared team reward an agent cannot tell whether its own actions or messages helped, which makes coordination harder to learn as teams grow.  
Maps to: **new**

**Where it is described**

- Singh, Jain & Sukhbaatar 2019, Learning when to Communicate at Scale (IC3Net, ICLR 2019), Sec. 1-2; Sec. 4.3, Table 1 (controlled experiments). A global average reward 'makes the credit assignment problem even harder and difficult to scale'. With communication, individual rewards (IC3Net) beat CommNet's global reward: traffic junction hard 72.4% vs 50.2%. [link](https://arxiv.org/abs/1812.09755)
- Foerster, Assael, de Freitas & Whiteson 2016, Learning to Communicate with Deep Multi-Agent RL (RIAL/DIAL, NIPS 2016), Sec. 3 (controlled experiments/analysis). A sender is rewarded only if the receiver interprets and acts on its message correctly, so positive rewards are sparse and hard to find by random exploration. [link](https://arxiv.org/abs/1605.06676)

**Fixes**

- **[T] Individualised rewards** (Singh et al. 2019 (IC3Net); Sec. 3; Table 1; tested). Effect: See numbers above. Risks: Training-time. In Mindcraft: Training-time only; for evaluation, attribute contributions per agent in logs.
- **[T] Differentiable inter-agent learning (gradients through the channel)** (Foerster et al. 2016 (DIAL); Sec. 4.2; Sec. 6; tested). Effect: DIAL beat RIAL and no-communication baselines; RIAL failed to learn multi-step MNIST. Risks: Needs centralised training. In Mindcraft: Training-time only.

## F. Handoffs and protocol rigidity

Passing work between members, and the cost of imposing too much structure.

### F01 Incomplete handoff

When work passes from one person to another, key items (status, to-dos, contingencies) are left out.  
Maps to: **new**

**Where it is described**

- Starmer et al. 2014, Changes in Medical Errors after Implementation of a Handoff Program (NEJM 371:1803-1812; abstract only), Abstract (Background, Methods, Results) (prospective multi-site intervention study, before/after (9 hospitals, 10,740 admissions)). 'Miscommunications are a leading cause of serious medical errors.' Inclusion of 14 prespecified key handoff elements (9 written, 5 oral) was measured from printed handoff documents and audio recordings. [link](https://www.nejm.org/doi/full/10.1056/NEJMsa1405556)
- Härgestam et al. 2013, Communication in interdisciplinary teams: closed-loop communication during in situ trauma team training (BMJ Open 3:e003525), Introduction (observational study (background, cited)). Handover between and within departments is a key point where verbal communication fails. [link](https://bmjopen.bmj.com/content/3/10/e003525)

**Fixes**

- **[P] Handoff bundle (I-PASS): mnemonic standardising oral and written handoffs, handoff and communication training, faculty observation, sustainability campaign** (Starmer et al. 2014; Abstract (Methods, Results); tested). Effect: Medical errors 24.5 -> 18.8 per 100 admissions (-23%, P<0.001); preventable adverse events 4.7 -> 3.3 (-30%, P<0.001); non-preventable events unchanged (3.0 vs 2.8, P=0.79); significant at 6 of 9 sites; all 14 key elements included more often (P<0.001); oral handoff 2.4 vs 2.5 min per patient (P=0.55); workflow unchanged. Risks: Not randomised; bundled components cannot be separated; mnemonic expansion not verified by me (full text paywalled). In Mindcraft: As a whole the bundle tells people how to hand off (P) and trains them (T). P-condition: agents instructed to hand off with fixed headings.
- **[H] Standardised written handoff document with prespecified key elements (the written component of the I-PASS bundle)** (Starmer et al. 2014; Abstract (Methods, Results); not tested). Effect: Not tested separately; inclusion of the 9 written key elements rose significantly (P<0.001) as part of the bundle. Risks: Effect cannot be separated from training and observation components. In Mindcraft: When one agent passes a subtask, items or a build to another, the harness requires a handoff record with fixed fields (goal, items held and needed, steps done, next step, known problems) and shows it to the receiver.

### F02 Over-constrained protocol

A protocol fixed as legal message sequences, or precomputed coordination plans, cannot handle exceptions or shortcuts, so agents fail or users work around it.  
Maps to: `over_constraint`

**Where it is described**

- Yolum & Singh 2004, Reasoning About Commitments in the Event Calculus (AMAI 42; author preprint), Sec. 1; Sec. 2, Example 2 (theory (formal) with NetBill scenarios). Finite-state machines and Petri nets fix legal sequences, which 'leads to protocols that are over-constrained'; they cannot handle skipped steps (accept without a quote), unsolicited goods, delegated payment, or renegotiated deadlines. [link](https://www.csc2.ncsu.edu/faculty/mpsingh/papers/mas/amai-03-events.pdf)
- Tambe 1997, Towards Flexible Teamwork (JAIR 7:83-124; read via arXiv cs/9709101, same pagination), Abstract; Sec. 2 (pp. 88-89); Sec. 6.5 (implemented system; experience report). Precomputed coordination plans' 'inflexibility can cause severe failures in teamwork'; failures 'appear to arise unexpectedly' and need case-by-case plans; reproducing STEAM with special cases would need at least 51 operators (17 x 3), over 100 with selectivity. [link](https://www.jair.org/index.php/jair/article/view/10193)
- FIPA SC00027H (2002), Query Interaction Protocol Specification, Sec. 1.2 (final paragraph) (standard/specification). 'Elaboration on this pattern will almost certainly be necessary ... Real world issues such as the effects of cancelling actions, asynchrony, abnormal or unexpected IP termination, nested IPs, and the like, are explicitly not addressed here.' (Same text in SC00029H Sec. 1.2.) [link](https://web.archive.org/web/20240815160540/http://fipa.org/specs/fipa00027/SC00027H.html)
- Suchman 1994, Do Categories Have Politics? The language/action perspective reconsidered (CSCW 2:177-190), Sec. 2-5 (theory/critique). THE COORDINATOR made users tag each message with a fixed speech-act category, an 'agenda of discipline and control'; field reports show users 'selectively appropriate and ignore aspects of the system in an ad hoc fashion'. [link](http://www.lancaster.ac.uk/fass/doc_library/sociology/Suchman_categories_1994.pdf)
- Winograd 1994, Categories, Disciplines, and Social Coordination (CSCW 2:191-197), pp. 194-196 (theory/position with experience reports). Explicit structure is felt as an imposition where work was unstructured (research lab) and helps where it was already structured (engineering change orders); 'a dangerous form of blindness to believe that any representation captures what is meaningful'. [link](https://www.lri.fr/~mbl/ENS/CSCW/2015/papers/Winograd-JCSCW94.pdf)

**Fixes**

- **[H] Specify protocols by the commitments messages create, and let agents plan, skip or reorder steps that respect them** (Yolum & Singh 2004; Sec. 4-6; not tested). Effect: Event-calculus planner generates flexible runs for NetBill; no performance comparison. Risks: Agents must reason about commitments at run time. In Mindcraft: Track commitments (A02) rather than enforcing message order; agents may skip steps if commitments are met.
- **[H] General teamwork model (joint intentions, team operators) instead of hand-coded coordination plans** (Tambe 1997 (STEAM); Sec. 4-6; tested). Effect: Reused across 3 domains; benchmark failures avoided; an expert-requested behaviour change needed only one new unachievability condition (Sec. 6.5). Risks: Requires explicit team plans and conditions. In Mindcraft: Generic harness mechanisms (commitments, ownership, completion events) instead of task-specific scripts.
- **[H] Apply explicit structure only where work is already structured, and build the representation with the people who do the work** (Winograd 1994; pp. 195-196; not tested). Effect: Experience reports. Risks: Structure can create new breakdowns. In Mindcraft: Type only the routine exchanges (counts, gives, agree/refuse); keep plans free text.
- **[H] Systems open to ad hoc customisation in use** (Suchman 1994 (citing Robinson & Bannon 1991); Sec. 4; not tested). Effect: Argument. Risks: None stated. In Mindcraft: Typed acts plus a free-text fallback that agents can always use.
