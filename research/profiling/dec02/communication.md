# How the agents communicate: Dec 2 batches (24 runs)

Method: one script over every delivered agent-to-agent chat message (`[main] A sending message to B`), automatic
harness messages excluded, plus `givePlayer` commands and the inventory log. Script: [comm.py](comm.py) (`python3 research/profiling/dec02/comm.py`). Regex classification, so the categories are approximate; every
pattern quoted below was read in context.

Run folders, abbreviated: `X3` = `research/results/_archive/hard3-20261202/<run>`, `X6` = `.../hard3x6-20261202/<run>`,
with C = cooking, CH = church, F = flower.

## 1. Volume and style

| | GPT-6-luna | Haiku | Grok | DeepSeek |
|---|---|---|---|---|
| messages | 2,392 | 5,611 | 5,211 | 4,423 |
| messages per agent-hour | 204 | 341 | 317 | 270 |
| words per message | 21.6 | 16.5 | 12.4 | 20.0 |
| questions (contain "?") | 46% | 33% | 37% | 38% |
| "do you have / how many" questions | 16% | 18% | 11% | 23% |
| short acknowledgements ("ok", "got it") | 0% | 6% | 1% | 1% |
| replies answering a teammate (vs self-prompt turns) | 50% | 53% | 60% | 58% |

An agent sends a message every 11-18 s on average. (Counts exclude the outer copy of a reply that opens a conversation with the same agent, which delivered the same request twice: 4.5% of raw message lines.) Answering teammates is about half of all conversation replies.
Conversation replies are 66-68% of all model calls and 82-87% of input tokens, so talking is the largest single use
of tokens for every model.

## 2. Do they understand each other?

Literal understanding is good:
- Messages are answered by the receiver within 60 s 74-87% of the time.
- Statements about one's own inventory are true at the time in 91-100% of the claims the script could check
  (GPT-6-luna 11/11, Haiku 96%, Grok 96%, DeepSeek 91%; small samples).
- Promises to give ("here you go", "I'll send") are followed by a give within 60 s in 85-100% of cases.
- Explicit confusion ("what do you mean", "I thought you said") is under 1% of messages. Agents almost never ask
  for clarification: when they are unsure, they act or ask someone else rather than question the sender.

So the failures are not mainly misreadings of a message. They are failures of delivery, memory and shared state:

| | GPT-6-luna | Haiku | Grok | DeepSeek |
|---|---|---|---|---|
| item requests fulfilled within 3 min | 27% | 30% | 42% | 49% |
| ... when the receiver actually held the item | 39% | 44% | 58% | 66% |
| questions and requests turned away (receiver in another conversation), 3 / 6 agents | 36% / 43% | 45% / 52% | 26% / 28% | 28% / 27% |
| ... re-sent to the same agent within 2 min | 82% / 50% | 87% / 68% | 80% / 62% | 73% / 57% |
| item questions asked again within 5 min after a reply | 37% | 33% | 37% | 43% |

## 3. The patterns behind the numbers

1. **Requests bounce off busy agents and get re-sent.** Mindcraft lets an agent hold one conversation at a time;
   others are turned away with "I'm talking to someone else, try again later." Questions and requests are the
   messages that open conversations, so they bounce far more than other messages (26-52% vs 10-23% of all
   messages), and the sender usually just sends them again. Haiku F3: Bob asked Andy for purple wool five times in
   55 s, all turned away (`F3/agents.log:21822`, `:21899`, `:22127`, `:22228`, `:22323`).
2. **Stale and second-hand information** (measured in [stale_and_partial.md](stale_and_partial.md)). Agents ask on the strength of what someone else said earlier. Haiku C6:
   Jill asks Kate for 8 gold because "Alex says you have gold ingots" (`C6/agents.log:3862`); Kate had already given
   it to Andy (`:3881`).
3. **Compound messages get partial answers** (measured in [stale_and_partial.md](stale_and_partial.md)). A message with several requests gets one of them handled. DeepSeek
   F3: Bob asks Jill for yellow terracotta and brown wool (`F3/agents.log:3042`); Jill answers with her own request
   for orange wool and an offer of brown wool (`:3057`); Bob gives orange wool (`:3071`) and has to ask again for
   brown wool and terracotta (`:3129`). The brown wool never arrives in that exchange.
4. **Answers are not retained.** Grok CH6: Kate asks Andy for oak stairs or quartz (`CH6/agents.log:11653`); Andy
   answers "No, that's what I'm asking you" (`:11660`); 30 s later Kate asks Andy the same question (`:11964`).
5. **Circular asking for a scarce item.** With exactly-sized inventories, two agents who both lack an item ask each
   other for it. DeepSeek CH6: Andy and Bob trade "got any planks?" for four minutes, contradict their own counts
   ("I've only got 1 extra plank" then "I don't have any planks"), and send each other to a third agent on stale
   information (`CH6/agents.log:23050` to `:26701`).
6. **"Can't spare it" is a real answer, not a misunderstanding.** Many unfulfilled requests went to agents that
   needed the item themselves (GPT-6-luna CH6 `:2054` "I only have 57 oak planks and the floor needs 77, so I can't
   spare any yet").
7. **Nobody keeps a picture of who holds what.** 11-23% of all messages are "do you have X" questions, rising with
   team size (GPT-6-luna 11% -> 19%, Haiku 11% -> 21%), because every agent rebuilds the team's inventories by
   polling.

## 4. Team size

From 3 to 6 agents: more of the messages are questions (GPT-6-luna 37% -> 49%, Haiku 25% -> 37%); more messages bounce
(GPT-6-luna 15% -> 23%, Haiku 14% -> 22%); fewer are answered within 60 s (GPT-6-luna 84% -> 69%, Haiku 90% -> 80%);
more item questions are asked again (Grok 26% -> 41%, DeepSeek 33% -> 47%).

## 5. What this means for a yes/no-or-number reply protocol

See [../comm_literature.md](../comm_literature.md) for prior work. From the data alone:
- It fits the most common message type ("do you have X" / "how many X", 12-23% of messages), and the answers to
  those are already mostly accurate. The gain would be fewer tokens and no compound messages, not fewer
  misreadings.
- It does not address the three biggest causes above: bounced messages, answers not retained, and no shared record
  of who holds what. A protocol that guarantees delivery (queue instead of turning away) and keeps answered
  requests visible would target them directly.
- It cannot express "I need it too", partial offers ("3 of the 5") or plans ("you do level 3"), which carry much of
  the coordination in the builds.
