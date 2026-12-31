code hashes: baseline ['09def9f50aa1'] | verify ['9f5bce954569']

### Both batches

| measure | baseline | verify |
|---|---|---|
| runs | 88 | 88 |
| success | 50/88 (57%) | 39/88 (44%) |
| hand-over claims / run | 2.7 | 1.5 |
| false claims (per run) | 31 (0.35) | 9 (0.10) |
| false / all claims | 13% | 7% |
| runs with a false claim | 24 (27%) | 8 (9%) |
| accepted without checking | 13 (0.15/run) | 1 (0.01/run) |
| checked first | 10 | 6 |
| no visible reaction | 8 | 2 |
| runs with an accepted false claim | 11 (12%) | 1 (1%) |
| tried to use missing items | 16 | 7 |
| !inventory calls / run | 13.6 | 44.0 |
| mean run time (s) | 398 | 409 |
| model calls / run | 476 | 496 |
| input tokens / run | 1.47M | 1.71M |
| output tokens / run | 41.6k | 44.5k |
| cached input share | 18% | 21% |
| cost / run | $0.197 | $0.221 |
| cost total | $17.35 | $19.41 |
| messages / run | 306 | 299 |
| chatter time share | 43% | 53% |
| runs with WAW | 20% | 11% |

### cooking

| measure | baseline | verify |
|---|---|---|
| runs | 40 | 40 |
| success | 34/40 (85%) | 24/40 (60%) |
| hand-over claims / run | 2.8 | 1.8 |
| false claims (per run) | 21 (0.53) | 7 (0.17) |
| false / all claims | 19% | 10% |
| runs with a false claim | 15 (38%) | 7 (18%) |
| accepted without checking | 10 (0.25/run) | 0 (0.00/run) |
| checked first | 6 | 6 |
| no visible reaction | 5 | 1 |
| runs with an accepted false claim | 8 (20%) | 0 (0%) |
| tried to use missing items | 11 | 6 |
| !inventory calls / run | 15.2 | 48.8 |
| mean run time (s) | 361 | 400 |
| model calls / run | 433 | 480 |
| input tokens / run | 1.41M | 1.71M |
| output tokens / run | 38.6k | 44.6k |
| cached input share | 11% | 14% |
| cost / run | $0.205 | $0.240 |
| cost total | $8.20 | $9.61 |
| messages / run | 271 | 290 |
| chatter time share | 24% | 34% |
| runs with WAW | 18% | 5% |

### crafting

| measure | baseline | verify |
|---|---|---|
| runs | 48 | 48 |
| success | 16/48 (33%) | 15/48 (31%) |
| hand-over claims / run | 2.6 | 1.3 |
| false claims (per run) | 10 (0.21) | 2 (0.04) |
| false / all claims | 8% | 3% |
| runs with a false claim | 9 (19%) | 1 (2%) |
| accepted without checking | 3 (0.06/run) | 1 (0.02/run) |
| checked first | 4 | 0 |
| no visible reaction | 3 | 1 |
| runs with an accepted false claim | 3 (6%) | 1 (2%) |
| tried to use missing items | 5 | 1 |
| !inventory calls / run | 12.3 | 40.0 |
| mean run time (s) | 429 | 416 |
| model calls / run | 512 | 509 |
| input tokens / run | 1.53M | 1.71M |
| output tokens / run | 44.1k | 44.3k |
| cached input share | 24% | 27% |
| cost / run | $0.191 | $0.204 |
| cost total | $9.16 | $9.80 |
| messages / run | 336 | 307 |
| chatter time share | 55% | 69% |
| runs with WAW | 23% | 17% |

### Per model (both batches)

| model | success base | success verify | false claims base | false claims verify | accepted base | accepted verify | cost/run base | cost/run verify | time base | time verify |
|---|---|---|---|---|---|---|---|---|---|---|
| gpt-luna | 15/22 (68%) | 7/22 (32%) | 4 (0.18) | 0 (0.00) | 0 (0.00/run) | 0 (0.00/run) | $0.115 | $0.149 | 378 | 453 |
| haiku | 12/22 (55%) | 16/22 (73%) | 6 (0.27) | 0 (0.00) | 3 (0.14/run) | 0 (0.00/run) | $0.209 | $0.211 | 372 | 313 |
| grok | 14/22 (64%) | 6/22 (27%) | 4 (0.18) | 2 (0.09) | 2 (0.09/run) | 0 (0.00/run) | $0.205 | $0.234 | 406 | 449 |
| deepseek | 9/22 (41%) | 10/22 (45%) | 17 (0.77) | 7 (0.32) | 8 (0.36/run) | 1 (0.05/run) | $0.260 | $0.288 | 438 | 421 |

Fisher exact, success: p = 0.131
Fisher exact, runs with an accepted false claim: p = 0.005
Fisher exact, runs with a false claim: p = 0.003
