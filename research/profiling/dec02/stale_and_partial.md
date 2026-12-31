# Two communication failure modes: stale second-hand information, and partly resolved multi-part requests

Dec 2 batches, all 24 runs. Script: [stale_partial.py](stale_partial.py) (`python3 research/profiling/dec02/stale_partial.py`);
cited cases in `stale_partial_examples.jsonl`. Messages are the delivered agent-to-agent chat; the outer copy of a
reply that starts a conversation with the same agent is not counted twice. Inventories come from the `Inventory:`
log lines, gives from `!givePlayer` commands.

Run folders used below:
- `HC6` = `research/results/_archive/hard3x6-20261202/20261202-125359_multiagent_cooking_6_agents_golden_apple_1_rabbit_stew_claude-haiku-5-5+…`
- `DCH6` = `research/results/_archive/hard3x6-20261202/20261202-130249_church_six_agents_deepseek-flash+…`
- `GF3` = `research/results/_archive/hard3-20261202/20261202-120327_flower_three_agents_grok-fast+…`
- `GF6` = `research/results/_archive/hard3x6-20261202/20261202-135313_flower_six_agents_grok-fast+…`
- `LC3` = `research/results/_archive/hard3-20261202/20261202-110424_multiagent_cooking_2_1_golden_apple_1_rabbit_stew_gpt-luna+…`
- `DF3` = `research/results/_archive/hard3-20261202/20261202-120318_flower_three_agents_deepseek-flash+…`

## 1. Stale, second-hand information (`stale_secondhand_info`)

**Definition.** An agent acts on, or passes on, a belief about what a teammate holds or has done that was true earlier
but is no longer true. The second-hand form relays someone else's statement ("Alex says you have gold"); the
first-hand form reuses what the teammate said earlier ("you told me you had planks").

**Examples.**
- `HC6/agents.log:3862` Jill to Kate: "Alex says you have gold ingots. Can you spare 8 for the golden apple?" Kate,
  `:3881`: "I already gave my 8 gold to Andy, he's got the golden apple done."
- `HC6/agents.log:3010` Bob to Alex: "Kate says you have coal and a bowl. Can you send me both?" (Alex had held them
  earlier in the run, not any more.)
- `HC6/agents.log:1436` Jill to Andy: "Sam says you have coal." (Andy never held coal.)
- `DCH6/agents.log:24786` Andy to Sam: "Bob said you had some oak planks."

**How common.**

| | GPT-6-luna | Haiku | Grok | DeepSeek |
|---|---|---|---|---|
| Statements about a teammate's items, checked against that teammate's inventory | 47 | 44 | 14 | 17 |
| ... true at the time | 77% | 61% | 64% | 88% |
| ... stale (the teammate had held it earlier) | 17% | 34% | 29% | 6% |
| ... never true so far | 6% | 5% | 7% | 6% |
| Second-hand statements ("X says / told me") | 12 | 17 | 1 | 3 |
| Item requests (one per item named) | 331 | 253 | 162 | 98 |
| ... receiver held the item at the time | 56% | 49% | 51% | 59% |
| ... receiver had held it earlier, not any more | 31% | 34% | 33% | 28% |
| ... receiver had never held it so far | 13% | 17% | 16% | 13% |

- **Second-hand statements are wrong twice as often:** 15 of 33 (45%) were stale or never true, against 20 of 89 (22%)
  for statements from the agent's own knowledge.
- **They come with team size:** 31 of the 33 second-hand statements are in 6-agent runs (GPT-6-luna 0 → 12, Haiku
  1 → 16). In 3-agent teams agents rarely relay others' claims.
- **The broad form is common in every model:** 28-34% of requested items go to an agent who used to hold the item
  but has passed it on or used it. In those cases the receiver had told the asker "I have X" earlier in 16-59% of
  them (DeepSeek 59%, Grok 30%, Haiku 28%, GPT-6-luna 16%), and a third agent had relayed it in 0-8%. The rest are
  requests to someone who once had it with no statement found in the chat, for example after an earlier give.
- **Verdict:** relayed hearsay is uncommon in 3-agent teams and appears in 6-agent teams, where it is wrong about half
  the time. Acting on an outdated picture of who holds what is common: about a third of all item requests. It looks
  structural rather than model-specific (28-34% in all four models): items change hands quickly and nothing keeps a
  shared record of holdings.

## 2. Multi-part requests resolved only partly (`partial_resolution`)

**Definition.** A message asks one agent for several things; the receiver handles some and the rest are dropped
without a refusal.

**Examples.**
- `GF3/agents.log:12148` "give me red_wool 10 and yellow_wool 5": only the red wool was given.
- `GF6/agents.log:10445` "give me brown_wool black_wool yellow_wool yellow_terracotta if you have": the receiver held
  all four and gave only the brown wool.
- `LC3/agents.log:514` "Could you spare two gold ingots and any coal, brown mushroom, or bowl you have?": gold only.
- `HC6/agents.log:2032` "please send the carrot, brown mushroom, and 8 gold ingots": carrot and mushroom, no gold.
- `DF3/agents.log:3042` Bob asks for yellow terracotta and brown wool; Jill answers with her own request for orange
  wool and an offer of brown wool (`:3057`); Bob gives orange wool (`:3071`) and has to ask again for both (`:3129`).

**How common.** Requests for items the receiver held, within 3 minutes:

| | GPT-6-luna | Haiku | Grok | DeepSeek |
|---|---|---|---|---|
| Single-item requests | 142 | 105 | 65 | 42 |
| ... fulfilled | 44% | 48% | 62% | 86% |
| Requests for 2+ items the receiver held | 16 | 8 | 6 | 6 |
| ... all given | 38% | 50% | 33% | 50% |
| ... only some given | 12% | 12% | 67% | 0% |
| ... none given | 50% | 38% | 0% | 50% |

- **Rare as a request type:** 36 multi-item requests against 354 single-item ones in 24 runs. "A or B" lists count as
  alternatives and are left out.
- **When it happens, a full answer is the exception:** 14 of 36 fully given (39%), 7 partly (19%), 15 not at all
  (42%). Grok accounts for 4 of the 7 partial cases; its requests are terse lists of items.
- **Not caused by the one-command-per-reply rule:** in none of the partial cases did the receiver write several gives
  in one reply. The receivers gave one item and moved on.
- **Not measurable from text:** partial answers to multi-part questions. A reply like "I've got 70 stone bricks" to
  "got stone bricks or glass panes?" names one item but is a complete answer, so text matching over-counts.

## Caveats

One run per model, task and size. Request and claim detection uses text patterns; samples of each category were read
in context, and the patterns were narrowed after finding false matches (questions inside commands, conditionals,
offers, items mentioned but not requested, "baked potato" also matching "potato"). Small samples for multi-item
requests (6-16 per model).
