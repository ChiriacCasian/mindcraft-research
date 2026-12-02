#!/usr/bin/env bash
# Runs the 3 focus tasks in parallel (one slot each), once per model, models in sequence.
#   [SLOT_BASE=1] research/run_batch.sh [model ...]     default: claude-haiku-5-5 gpt-luna deepseek-flash
# SLOT_BASE picks the first of 3 consecutive slots, so several batches can run side by side (e.g. SLOT_BASE=4).
cd "$(dirname "$0")/.."
MODELS_LIST=("${@:-claude-haiku-5-5 gpt-luna deepseek-flash}"); [ $# -eq 0 ] && MODELS_LIST=(claude-haiku-5-5 gpt-luna deepseek-flash)
# research/tasks/focus.json = the upstream tasks with longer timeouts (crafting 600s, church 3000s) and the
# cake inventory fixed (upstream hands out 2 of 3 milk buckets and 1 of 2 sugar, unobtainable in the flat world).
TASKS=(
  "research/tasks/focus.json|multiagent_crafting_cake_fixed_inventory__depth_0"
  "research/tasks/focus.json|multiagent_crafting_compass_partial_plan_requires_ctable__depth_0"
  "research/tasks/focus.json|church_three_agents"
)
BATCH_ID=$(date +%Y%m%d-%H%M%S)
mkdir -p research/results/batches
log=research/results/batches/$BATCH_ID.log
echo "batch $BATCH_ID models: ${MODELS_LIST[*]}" | tee -a "$log"
for model in "${MODELS_LIST[@]}"; do
  echo "##### model $model $(date +%T)" | tee -a "$log"
  slot=${SLOT_BASE:-1}; pids=()
  for t in "${TASKS[@]}"; do
    TASK_PATH=${t%%|*} TASK_ID=${t##*|} MODELS=$model SLOT=$slot BATCH="$BATCH_ID/$model" BLOCKED_ACTIONS='[]' \
      research/run_task.sh >> "$log" 2>&1 &
    pids+=($!); slot=$((slot+1)); sleep 5
  done
  wait "${pids[@]}"
  echo "##### model $model finished $(date +%T)" | tee -a "$log"
done
echo "batch $BATCH_ID all done $(date +%T)" | tee -a "$log"
