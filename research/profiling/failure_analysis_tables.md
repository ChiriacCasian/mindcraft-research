
### Loops: share of runs with at least one

| group | runs | items passed back | same ask 3+ times | turned away 3+ in a row | same failing command 3+ | chatter stretch |
|---|---|---|---|---|---|---|
| all | 272 | 33% | 82% | 83% | 58% | 68% |
| 3 agents | 136 | 26% | 68% | 67% | 45% | 54% |
| 6 agents | 136 | 40% | 96% | 99% | 71% | 81% |
| gpt-luna | 68 | 22% | 81% | 74% | 35% | 63% |
| haiku | 68 | 21% | 75% | 85% | 59% | 62% |
| grok | 68 | 56% | 82% | 85% | 71% | 66% |
| deepseek | 68 | 34% | 88% | 88% | 66% | 79% |
| succeeded | 166 | 27% | 73% | 73% | 34% | 47% |
| failed | 106 | 42% | 94% | 98% | 94% | 100% |

### Loops: volume

| group | runs | repeated asks / asks | near-duplicate msgs / msgs | turned away / msgs | retry-loop calls / cmds | chatter time / run time | msgs in chatter / msgs | items passed back / delivered gives |
|---|---|---|---|---|---|---|---|---|
| all | 272 | 28% | 5% | 32% | 6% | 50% | 49% | 9% |
| 3 agents | 136 | 31% | 3% | 20% | 8% | 50% | 49% | 11% |
| 6 agents | 136 | 27% | 5% | 36% | 5% | 50% | 49% | 8% |
| gpt-luna | 68 | 29% | 12% | 35% | 2% | 43% | 44% | 5% |
| haiku | 68 | 27% | 6% | 30% | 6% | 52% | 52% | 5% |
| grok | 68 | 25% | 1% | 33% | 6% | 39% | 39% | 15% |
| deepseek | 68 | 29% | 2% | 30% | 8% | 63% | 61% | 9% |
| succeeded | 166 | 25% | 5% | 32% | 2% | 28% | 28% | 7% |
| failed | 106 | 30% | 4% | 32% | 8% | 66% | 64% | 12% |

### Write after write (an agent undoes a teammate's progress-making action)

| group | runs | runs with WAW | events | regressive give | destructive craft/discard | bystander pickup | progress lost (sum dP) | self-regressions | drops made good in 60 s | harness craft losses |
|---|---|---|---|---|---|---|---|---|---|---|
| all | 272 | 16% | 55 | 47 | 6 | 2 | -7.8 | 82 | 125 | 16 |
| 3 agents | 136 | 12% | 24 | 21 | 2 | 1 | -3.8 | 30 | 33 | 10 |
| 6 agents | 136 | 20% | 31 | 26 | 4 | 1 | -4.1 | 52 | 92 | 6 |
| gpt-luna | 68 | 10% | 8 | 6 | 1 | 1 | -1.2 | 16 | 17 | 7 |
| haiku | 68 | 7% | 6 | 5 | 1 | 0 | -0.9 | 11 | 24 | 4 |
| grok | 68 | 28% | 27 | 23 | 3 | 1 | -4.1 | 41 | 69 | 3 |
| deepseek | 68 | 18% | 14 | 13 | 1 | 0 | -1.6 | 14 | 15 | 2 |
| succeeded | 166 | 7% | 11 | 9 | 1 | 1 | -1.6 | 13 | 56 | 2 |
| failed | 106 | 30% | 44 | 38 | 5 | 1 | -6.2 | 69 | 69 | 14 |

### Plan overrides and harness reply overwrites (related, not counted as WAW)

| group | runs | runs with crafter-claim conflict | conflicts (blind) | replies overwritten | commands lost for good | gives lost for good |
|---|---|---|---|---|---|---|
| all | 272 | 35% | 252 (158) | 7655 | 1088 | 108 |
| 3 agents | 136 | 18% | 37 (8) | 2018 | 354 | 35 |
| 6 agents | 136 | 52% | 215 (150) | 5637 | 734 | 73 |
| gpt-luna | 68 | 21% | 33 (16) | 2591 | 267 | 23 |
| haiku | 68 | 25% | 43 (29) | 1357 | 182 | 8 |
| grok | 68 | 60% | 128 (84) | 1765 | 273 | 52 |
| deepseek | 68 | 35% | 48 (29) | 1942 | 366 | 25 |
| succeeded | 166 | 36% | 168 (102) | 3296 | 475 | 54 |
| failed | 106 | 35% | 84 (56) | 4359 | 613 | 54 |

### Phantom requirements

| group | runs | runs with phantom pursuit cmd | phantom items / requested items | of which planner listed first | phantom pursuit cmds | of which planner listed first | time in phantom cmds / run time |
|---|---|---|---|---|---|---|---|
| all | 272 | 79% | 21% | 49% | 4030 | 26% | 8% |
| 3 agents | 136 | 70% | 19% | 41% | 1228 | 24% | 7% |
| 6 agents | 136 | 88% | 22% | 51% | 2802 | 26% | 8% |
| gpt-luna | 68 | 68% | 14% | 48% | 371 | 20% | 3% |
| haiku | 68 | 82% | 25% | 57% | 1068 | 29% | 10% |
| grok | 68 | 74% | 21% | 43% | 859 | 32% | 8% |
| deepseek | 68 | 93% | 25% | 49% | 1732 | 22% | 9% |
| succeeded | 166 | 67% | 15% | 40% | 921 | 6% | 4% |
| failed | 106 | 98% | 26% | 53% | 3109 | 31% | 10% |

### Hand-overs: outcome of every give attempt

| group | runs | attempts | failed (excl. to self) | bystander_pickup | item_not_held | no_result | to_self | picked_back_up | too_close | never_received | recipient_not_found | partial | other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| all | 272 | 3504 | 40% | 679 | 235 | 181 | 157 | 150 | 84 | 38 | 28 | 7 | 3 |
| 3 agents | 136 | 1069 | 29% | 86 | 85 | 59 | 58 | 33 | 19 | 13 | 8 | 2 | 2 |
| 6 agents | 136 | 2435 | 45% | 593 | 150 | 122 | 99 | 117 | 65 | 25 | 20 | 5 | 1 |
| gpt-luna | 68 | 593 | 31% | 103 | 14 | 29 | 3 | 17 | 14 | 2 | 0 | 4 | 1 |
| haiku | 68 | 834 | 38% | 160 | 36 | 56 | 22 | 23 | 19 | 10 | 15 | 0 | 0 |
| grok | 68 | 1365 | 47% | 315 | 124 | 72 | 60 | 78 | 37 | 10 | 0 | 2 | 1 |
| deepseek | 68 | 712 | 37% | 101 | 61 | 24 | 72 | 32 | 14 | 16 | 13 | 1 | 1 |
| succeeded | 166 | 1786 | 34% | 291 | 98 | 96 | 75 | 77 | 28 | 16 | 0 | 6 | 2 |
| failed | 106 | 1718 | 46% | 388 | 137 | 85 | 82 | 73 | 56 | 22 | 28 | 1 | 1 |

### Hand-overs: what the giver did after a failure (item-not-held excluded)

| group | runs | failures | claimed delivery | retried within 90 s | neither |
|---|---|---|---|---|---|
| all | 272 | 1170 | 57 | 333 | 780 |
| 3 agents | 136 | 222 | 16 | 89 | 117 |
| 6 agents | 136 | 948 | 41 | 244 | 663 |
| gpt-luna | 68 | 170 | 6 | 46 | 118 |
| haiku | 68 | 283 | 23 | 105 | 155 |
| grok | 68 | 515 | 17 | 115 | 383 |
| deepseek | 68 | 202 | 11 | 67 | 124 |
| succeeded | 166 | 516 | 33 | 152 | 331 |
| failed | 106 | 654 | 24 | 181 | 449 |

### False information relayed and assumed true (hand-over claims checked against the logs)

| group | runs | hand-over claims | false | runs with a false claim | recipient acted on it first | recipient checked first | no reaction | told a third agent | tried to use it, told it lacked it |
|---|---|---|---|---|---|---|---|---|---|
| all | 272 | 567 | 50 (9%) | 15% | 23 | 15 | 12 | 13 | 24 |
| 3 agents | 136 | 180 | 10 (6%) | 7% | 6 | 3 | 1 | 3 | 6 |
| 6 agents | 136 | 387 | 40 (10%) | 24% | 17 | 12 | 11 | 10 | 18 |
| gpt-luna | 68 | 227 | 13 (6%) | 18% | 3 | 4 | 6 | 4 | 5 |
| haiku | 68 | 159 | 9 (6%) | 10% | 6 | 2 | 1 | 1 | 4 |
| grok | 68 | 27 | 4 (15%) | 6% | 2 | 2 | 0 | 2 | 3 |
| deepseek | 68 | 154 | 24 (16%) | 28% | 12 | 7 | 5 | 6 | 12 |
| succeeded | 166 | 289 | 24 (8%) | 13% | 8 | 12 | 4 | 8 | 14 |
| failed | 106 | 278 | 26 (9%) | 20% | 15 | 3 | 8 | 5 | 10 |

False claims by cause: items went to someone else 17, give failed: picked up by a bystander 12, no give attempted 11, give failed: giver picked it back up 5, give failed: interrupted, no result text 2, give failed: giver did not hold it 2, give failed: recipient not found 1

### Outcome: success rate with and without

| measure | runs with | success with | success without |
|---|---|---|---|
| items passed back | 90 | 50% | 66% |
| same ask 3+ times | 222 | 55% | 88% |
| same failing command 3+ | 157 | 36% | 95% |
| chatter stretch >= 2 min total | 142 | 28% | 97% |
| any WAW event | 43 | 26% | 68% |
| WAW regressive give | 36 | 25% | 67% |
| crafter-claim conflict | 96 | 61% | 61% |
| phantom pursuit >= 5 cmds | 154 | 38% | 91% |
| 3+ failed gives | 146 | 51% | 73% |
| harness craft loss | 16 | 12% | 64% |
| false hand-over claim | 42 | 50% | 63% |
| false claim acted on | 21 | 33% | 63% |

### Per task

| task | runs | success | WAW runs | phantom items/asks | top phantom asks | failed gives |
|---|---|---|---|---|---|---|
| baked_potato_1_cake | 16 | 100% | 0% | 3% | brown_egg 30, cobblestone 10, honey_bottle 3 | 35% |
| baked_potato_1_golden_apple | 16 | 88% | 25% | 1% | charcoal 6, cobblestone 3, stick 1 | 47% |
| bread_1_cake | 16 | 94% | 19% | 3% | brown_egg 30, chicken 11, iron_ingot 7 | 36% |
| bread_1_golden_apple | 16 | 81% | 19% | 0% | wheat_seeds 5, oak_planks 1, chicken 1 | 50% |
| chest_minecart | 16 | 31% | 38% | 29% | oak_log 384, furnace 34, stick 12 | 39% |
| cooked_beef_1_golden_apple | 16 | 94% | 6% | 1% | cobblestone 5, stone 3 | 49% |
| cyan_banner | 16 | 19% | 25% | 32% | white_wool 600, lapis_lazuli 135, cactus 87 | 34% |
| cyan_bed | 16 | 19% | 38% | 28% | white_wool 453, lapis_lazuli 155, ink_sac 31 | 41% |
| cyan_stained_glass | 24 | 92% | 0% | 21% | sand 199, lapis_lazuli 188, cactus 177 | 25% |
| dark_prismarine | 24 | 83% | 4% | 41% | ink_sac 790, oak_planks 24, prismarine 9 | 30% |
| gray_wool | 16 | 94% | 6% | 31% | white_wool 397, shears 70, bone 13 | 18% |
| lectern | 24 | 4% | 42% | 23% | sugar_cane 617, rabbit_hide 493, cow 11 | 40% |
| polished_granite | 24 | 21% | 8% | 26% | cobblestone 568, stone 343, dirt 25 | 48% |
| purple_wool | 16 | 81% | 0% | 48% | white_wool 438, beetroot 148, lapis_lazuli 79 | 41% |
| spectral_arrow | 16 | 38% | 12% | 19% | oak_log 247, glowstone 146, blaze_powder 118 | 48% |
