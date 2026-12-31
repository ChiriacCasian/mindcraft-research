# Collaboration failure modes per batch (index)

One report per batch, written by one analyst each (2026-12-10). Each report covers:
- the top 2 collaboration failure modes across all models;
- the top 2 model-specific collaboration failure modes, with rates for all four models;
- harness-caused issues, counted separately and not blamed on the agents.

Every quote in the reports was checked by script against the batch logs and found word for word. Teams use one model each. Runs per model and task: 1 (hard3), 2 (hard2.0), 3 (hard2.1). Rates describe these runs, not proven traits.

| Batch | Agents | Top collaboration failure modes | Model-specific modes | Report |
|---|---|---|---|---|
| hard3-20261130 | 3 | 1. Shortage spiral: re-asking and re-searching for what nobody has<br>2. Hand-over breakdown | DeepSeek asks absent teammates inside another conversation<br>Haiku hold-and-wait (`!stay`) | [report](hard3-20261130.md) |
| hard3x6-20261201 | 6 | 1. Harvesting teammates' placed blocks<br>2. No single owner | DeepSeek "anyone got X?" inside one-to-one chats<br>GPT-6-luna strips the build for material | [report](hard3x6-20261201.md) |
| hard3-20261202 | 3 | 1. Harvesting teammates' placed blocks<br>2. Polling loops: asking again and again | Haiku hold-and-wait<br>Grok talks in commands, not information | [report](hard3-20261202.md) |
| hard3x6-20261202 | 6 | 1. No single owner<br>2. Requests routed by guesswork, not to the holder | Haiku hold-and-wait<br>DeepSeek misaddressed requests | [report](hard3x6-20261202.md) |
| hard2.0-cooking-20261207 | 3 | 1. No single owner<br>2. Untracked team state, leading to rework | DeepSeek final hand-over stalls<br>GPT-6-luna spreads "needs a brown egg"* | [report](hard2.0-cooking-20261207.md) |
| hard2.0x2-cooking-20261207 | 6 | 1. Split pool: several gold collectors<br>2. Requests based on stale holdings | DeepSeek false-scarcity tallies<br>Haiku hold-and-wait | [report](hard2.0x2-cooking-20261207.md) |
| hard2.0-crafting-20261207 | 3 | 1. Table bypass: a second crafting table burns planks<br>2. Herding on a phantom requirement | Grok ping-pong hand-overs<br>GPT-6-luna spreads "black wool can't be dyed" | [report](hard2.0-crafting-20261207.md) |
| hard2.0x2-crafting-20261207 | 6 | 1. Pool never converges on one holder<br>2. A false ingredient requirement spreads | Haiku crafter and table never meet<br>DeepSeek holders walk off to search | [report](hard2.0x2-crafting-20261207.md) |
| hard2.1-20261208 | 3 | 1. Phantom-need chase (items nobody holds)<br>2. Scarce inputs carried off before pooling | Grok keeps multi-command replies after the notice<br>Grok passes items along instead of converging | [report](hard2.1-20261208.md) |
| hard2.1x2-20261208 | 6 | 1. Pool never converges on one crafter<br>2. One agent's planner shortfall relayed as the team's need | DeepSeek counts the pool before handing over<br>Haiku hold-and-wait | [report](hard2.1x2-20261208.md) |

\* The brown-egg claim starts in a harness message ("cake ... requires: ... brown_egg: 1", 35 times). GPT-6-luna's part is spreading it without testing it.

## Recurring across batches

**Collaboration modes**
- **No single owner, or a pool that never converges:** 6 of 10 batches. Every cooking and every 6-agent batch, as a top-2 mode.
- **A false or phantom requirement spreads through the team:** 4 batches, all crafting.
- **Asking instead of tracking:** polling, stale holdings, or requests sent to the wrong agent. 5 batches.
- **Harvesting teammates' placed blocks:** both building rounds in which it was a top-2 mode.

**Model-specific modes**
- **Haiku hold-and-wait (`!stay`):** top 2 in 5 batches and runner-up in a 6th.
- **DeepSeek:**
  - misaddressed or broadcast requests: 3 building batches;
  - counting or tallying instead of handing over: 3 batches;
  - walking off with ingredients: 1 batch, and runner-up in another.
- **Grok:**
  - items passed back and forth: 2 batches, and runner-up in a 3rd;
  - commands as messages or several commands in one reply: 2 batches, and runner-up in a 3rd.
- **GPT-6-luna:**
  - spreading a false rule: 2 batches, one of them seeded by the harness;
  - stripping the build: 1 batch.

## Harness findings from this pass (verified by script, not yet fixed)

1. **Multi-count crafts destroy materials.** `!craftRecipe(item, N≥2)`:
   - 20 of 84 such crafts consumed more ingredients than they produced items; 0 of 312 single crafts did.
   - Books are the worst at 11 of 16. Example: 9 paper and 3 leather turned into 1 book.
   - Runs affected: hard2.0-crafting 4, hard2.1 11, hard2.1x2 5. With exactly-sized materials, one such craft makes the task impossible.
2. **The failed-craft message names the first recipe variant** (`skills.js:85`): "cake requires brown_egg" 35 times, "lectern requires cherry_slab" 3 times.
3. **Agent loop stalls.** An agent stops calling the model while messages keep arriving:
   - hard3x6-20261201: 7 cases, up to 38 min with 24 messages unanswered;
   - hard3x6-20261202: 1 case, 25 min with 14 messages.
4. **Suspected: diorite disappears while agents path.** It goes at the same instant as a dirt block, during pathing upward. 9 diorite were lost in 5 hard2.1 granite runs. The pathfinder may only place dirt and cobblestone, so this needs a reproduction before it counts.
