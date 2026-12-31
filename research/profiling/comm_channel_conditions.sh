#!/bin/bash
# Rebuild the run indexes and channel measures for every condition of the channel experiment (Dec 15-16).
# Run from the repo root: bash research/profiling/comm_channel_conditions.sh; outputs go to $OUT (default /tmp/comm_channel_conditions).
# Then e.g.: python3 research/profiling/compare_channel.py lock=$OUT/base21x2.runs.json:$OUT/base21x2.comm.json inbox=$OUT/inbox21x2.runs.json:$OUT/inbox21x2.comm.json
export PATH="$PWD/.node/bin:$PATH"
S=${OUT:-/tmp/comm_channel_conditions}; mkdir -p $S
while read k b; do
  node research/profiling/failure_analysis_runs.mjs $S/$k.runs.json $b >/dev/null || { echo "index failed $k"; continue; }
  python3 research/profiling/comm_channel_analysis.py $S/$k.comm.json $S/$k.runs.json >/dev/null || { echo "comm failed $k"; continue; }
  echo "$k $(python3 -c "import json; r=json.load(open('$S/$k.runs.json')); print(len(r), sum(x['success'] for x in r))")"
done <<LIST
base21x2 hard2.1x2-20261208
base21 hard2.1-20261208
base20x2c hard2.0x2-crafting-20261207
base3x6 hard3x6-20261216
lead21x2 hard2.1x2-lead-20261215
lead21 hard2.1-lead-20261215
lead20x2c hard2.0x2-crafting-lead-20261215
verify20x2c hard2.0x2-crafting-verify-20261215
inbox21x2 hard2.1x2-inbox-20261215
inbox20x2c hard2.0x2-crafting-inbox-20261215
comb21x2 hard2.1x2-combined-20261216
comb21 hard2.1-combined-20261216
queue21x2 hard2.1x2-queue-20261216
comb3x6 hard3x6-combined-20261216
LIST
