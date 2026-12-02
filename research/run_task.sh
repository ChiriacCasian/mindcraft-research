#!/usr/bin/env bash
# Run one task once.
#   TASK_PATH=... TASK_ID=... [MODELS=a,b,c] [SLOT=n] [BATCH=label] [BLOCKED_ACTIONS='[]'] research/run_task.sh
#
# MODELS  one model per agent (agent 0, 1, ...) from research/models.json; one name = all agents;
#         unset -> the task's "models" field, else the base profiles' model.
# SLOT    0 (default) runs in the repo with the usual ports (MC 55916, dashboard 8080, viewers 3000+).
#         n>=1 runs in research/slots/slot<n> with its own bots/ dir, its own Minecraft server and
#         ports (MC 55916+n, dashboard 8080+n, viewers 3000+10n+), so several runs can go in parallel.
# Each run writes a new folder research/results/runs/<time>_<task>_<models>/ (never overwritten).
# MODEL_SPECS  optional JSON array, one full model spec per agent (overrides MODELS lookup; MODELS still names the run).
# EXTRA_SETTINGS optional JSON object merged into mindcraft settings (max_messages, num_examples, ...).
# INSECURE_CODING 1 (default) lets agents write/run code (!newAction); 0 disables it.
# TASK_SOURCE  original task file when TASK_PATH is a generated override (recorded in run_config.json).
# DRY_RUN=1 only writes the profiles/config to a temp dir. NO_JUDGES=1 skips the AI judges after the run.
set -u
# The whole body is one { ... } block, so bash parses the entire script before running any of it.
# Without this, editing this file while a run is in progress makes that run resume at a shifted byte offset.
{
REPO="$(cd "$(dirname "$0")/.." && pwd)"
cd "$REPO"
export PATH="$REPO/.node/bin:$PATH"
set -a; . /Users/user/IdeaProjects/TeamBench/.env; set +a
TASK_PATH=${TASK_PATH:-tasks/multiagent_crafting_tasks.json}
T=${TASK_ID:-multiagent_techtree_1_shears}
SLOT=${SLOT:-0}
AGENT_NAMES=(${AGENT_NAMES:-andy jill bob alex kate sam})

N=$(jq -r --arg t "$T" '.[$t].agent_count // 1' "$TASK_PATH")
TASK_TYPE=$(jq -r --arg t "$T" '.[$t].type // ""' "$TASK_PATH")
# Unset used to mean settings.js's default list, which blocks the blueprint commands even in construction tasks
# (the launcher's default did this: a pyramid run whose agents could not read the blueprint). An empty list goes
# through the rules below instead: blueprint commands blocked only outside construction, !stfu always.
BLOCKED_ACTIONS=${BLOCKED_ACTIONS-[]}
# The blueprint commands only exist for construction tasks; un-blocking them elsewhere crashes agents
# (checkBlueprint on a task without a blueprint), so outside construction they always stay blocked.
if [ -n "${BLOCKED_ACTIONS+x}" ] && [ "$TASK_TYPE" != "construction" ]; then
  BLOCKED_ACTIONS=$(jq -c '. + ["!checkBlueprint","!checkBlueprintLevel","!getBlueprint","!getBlueprintLevel"] | unique' <<< "$BLOCKED_ACTIONS")
fi
# Never available in research runs, whatever list was passed: !stfu turns off the agent's chat and self-prompting
# for the rest of the run (all three Haiku church agents went silent for 47 min). Unset BLOCKED_ACTIONS uses the
# settings.js default, which also contains it.
ALWAYS_BLOCKED='["!stfu"]'
[ -n "${BLOCKED_ACTIONS+x}" ] && BLOCKED_ACTIONS=$(jq -c --argjson a "$ALWAYS_BLOCKED" '. + $a | unique' <<< "$BLOCKED_ACTIONS")
INSECURE_CODING=${INSECURE_CODING:-1}
EXTRA_SETTINGS=${EXTRA_SETTINGS:-{\}}
jq -e 'type=="object"' <<< "$EXTRA_SETTINGS" >/dev/null || { echo "EXTRA_SETTINGS must be a JSON object"; exit 1; }
[ "$N" -le "${#AGENT_NAMES[@]}" ] || { echo "task needs $N agents, only ${#AGENT_NAMES[@]} names"; exit 1; }
MODELS=${MODELS:-$(jq -r --arg t "$T" '.[$t].models // [] | if type=="object" then [to_entries|sort_by(.key)[]|.value] else . end | join(",")' "$TASK_PATH")}
IFS=',' read -ra M <<< "$MODELS"

RUN_ID="$(date +%Y%m%d-%H%M%S)_${T}_$(echo "${MODELS:-default}" | tr ',/' '+-')"
if [ -n "${DRY_RUN:-}" ]; then root=$(mktemp -d); else root="$REPO/research/results/runs"; mkdir -p "$root"; fi
# mkdir is atomic: runs started in the same second with the same task/models get -2, -3, ... instead of sharing a folder.
base_id=$RUN_ID; k=1
until mkdir "$root/$RUN_ID" 2>/dev/null; do k=$((k+1)); RUN_ID="${base_id}-$k"; done
out="$root/$RUN_ID"
mkdir -p "$out/profiles"

# ---- per-agent profiles -------------------------------------------------------
P="["
for ((i=0; i<N; i++)); do
  name=${AGENT_NAMES[$i]}; base="research/profiles/$name.json"; dst="$out/profiles/$name.json"
  [ -f "$base" ] || { echo "missing base profile $base"; exit 1; }
  alias=${M[$i]:-}; [ ${#M[@]} -eq 1 ] && alias=${M[0]}   # one name = all agents
  spec_i=$(jq -c --argjson i $i '.[$i] // empty' <<< "${MODEL_SPECS:-[]}")
  if [ -n "$spec_i" ]; then jq --argjson m "$spec_i" '.model = $m' "$base" > "$dst" || exit 1
  elif [ -z "$alias" ]; then cp "$base" "$dst"
  else
    spec=$(jq -c --arg a "$alias" '.[$a] // $a' research/models.json)
    jq --argjson m "$spec" '.model = $m' "$base" > "$dst" || exit 1
  fi
  P+="\"$dst\""; [ $i -lt $((N-1)) ] && P+=","
done
P+="]"

# ---- slot: working dir, server dir, ports -------------------------------------
MC_PORT=$((55916 + SLOT)); MS_PORT=$((8080 + SLOT)); VIEW_BASE=$((3000 + 10 * SLOT))
if [ "$SLOT" -eq 0 ]; then WD="$REPO"; SRV_DIR="$REPO/server"
else
  WD="$REPO/research/slots/slot$SLOT"; SRV_DIR="$WD/server"
  mkdir -p "$WD" "$SRV_DIR"
  # Symlink the repo into the slot, except bots/ and server/ which must be per-slot.
  for f in "$REPO"/*; do b=$(basename "$f"); case "$b" in bots|server|research) ;; *) ln -sfn "$f" "$WD/$b";; esac; done
  ln -sfn "$REPO/research" "$WD/research"
  for f in server.jar libraries versions eula.txt server.properties.template ops.json; do ln -sfn "$REPO/server/$f" "$SRV_DIR/$f"; done
fi

jq -n --arg run_id "$RUN_ID" --arg task "$T" --arg path "$TASK_PATH" --arg models "$MODELS" \
  --arg batch "${BATCH:-}" --arg start "$(date -u +%FT%TZ)" --argjson slot "$SLOT" --argjson n "$N" \
  --arg commit "$(git rev-parse --short HEAD)$(git diff --quiet || echo -dirty)" \
  --arg code_hash "$(cd "$REPO" && find src main.js settings.js patches research/run_task.sh -type f | LC_ALL=C sort | xargs cat | shasum | cut -c1-12)" \
  --arg blocked "${BLOCKED_ACTIONS-default}" --arg insecure "$INSECURE_CODING" --argjson extra "$EXTRA_SETTINGS" \
  --arg source "${TASK_SOURCE:-}" --argjson task_def "$(jq -c --arg t "$T" '.[$t] | del(.blueprint)' "$TASK_PATH")" \
  '{run_id:$run_id, task:$task, task_path:$path, models_arg:$models, batch:$batch, slot:$slot,
    agent_count:$n, blocked_actions_env:$blocked, insecure_coding:($insecure!="0"), extra_settings:$extra,
    task_source:(if $source=="" then null else $source end), git:$commit, code_hash:$code_hash, started:$start, task_def:$task_def}' > "$out/run_config.json"
agents_json=$(for ((i=0; i<N; i++)); do jq -c '{name, model}' "$out/profiles/${AGENT_NAMES[$i]}.json"; done | jq -s .)
jq --argjson a "$agents_json" '.agents = $a' "$out/run_config.json" > "$out/rc.tmp" && mv "$out/rc.tmp" "$out/run_config.json"

echo "=== [slot $SLOT] $RUN_ID $(date +%T)"
jq -c '.agents[] | {name, model: (.model.model? // .model)}' "$out/run_config.json"
[ -n "${DRY_RUN:-}" ] && { echo "DRY_RUN: $out"; exit 0; }
# Fail fast if any agent's model can't answer (e.g. auth/endpoint problems) instead of burning a run.
if ! (cd "$WD" && node "$REPO/research/preflight.mjs" "$out"/profiles/*.json 2>&1 | grep "^preflight" | tee "$out/preflight.log"); then :; fi
if grep -q FAILED "$out/preflight.log"; then
  jq '. + {outcome:"preflight failed", ended:(now|todate)}' "$out/run_config.json" > "$out/rc.tmp" && mv "$out/rc.tmp" "$out/run_config.json"
  echo "[slot $SLOT] preflight failed, run aborted: $RUN_ID"; exit 2
fi

# ---- Minecraft server -------------------------------------------------------------
rm -rf "$SRV_DIR/Superflat" "$SRV_DIR/logs"; for a in "${AGENT_NAMES[@]}"; do rm -rf "$WD/bots/$a"; done
sed "s/^server-port=.*/server-port=$MC_PORT/" "$REPO/server/server.properties.template" > "$SRV_DIR/server.properties"
rm -f "$SRV_DIR/cmd"; mkfifo "$SRV_DIR/cmd"
# Keep the console pipe open read-write on fd 3 for the whole run: writes never block and the
# server never sees EOF (tail -f on a fifo exits after the first writer closes on macOS).
exec 3<>"$SRV_DIR/cmd"
( cd "$SRV_DIR" && exec java -Xmx2G -jar server.jar nogui < cmd > "$out/server.log" 2>&1 ) &
SRV=$!
until grep -q "Done (" "$out/server.log" 2>/dev/null; do sleep 2; done
for ((i=0; i<N; i++)); do echo "op ${AGENT_NAMES[$i]}" >&3; done   # setup uses /give, /tp, /clear
echo "[slot $SLOT] server up $(date +%T) | dashboard http://localhost:$MS_PORT | viewers :$VIEW_BASE.."

# ---- agents ----------------------------------------------------------------------
start=$(date +%s)
# init_message "": no "Respond with hello world and your name" prompt at spawn (a wasted model turn answered before the
# task inventory arrives); the task goal starts each agent instead. EXTRA_SETTINGS can still set one.
SETTINGS=$(jq -c --argjson v $VIEW_BASE --argjson ins "$([ "$INSECURE_CODING" != 0 ] && echo true || echo false)" \
  '{viewer_port_base:$v, auto_open_ui:false, allow_insecure_coding:$ins, init_message:""} + .' <<< "$EXTRA_SETTINGS")
# main.js turns any non-empty INSECURE_CODING on, so it is passed through SETTINGS_JSON instead.
( cd "$WD" && unset INSECURE_CODING && MINECRAFT_PORT=$MC_PORT MINDSERVER_PORT=$MS_PORT PROFILES="$P" \
  SETTINGS_JSON="$SETTINGS" \
  node main.js --task_path "$REPO/$TASK_PATH" --task_id "$T" > "$out/agents.log" 2>&1 )
code=$?
dur=$(( $(date +%s) - start ))
echo "[slot $SLOT] agents exited code $code after ${dur}s"
for ((i=0; i<N; i++)); do a=${AGENT_NAMES[$i]}; [ -d "$WD/bots/$a" ] && cp -R "$WD/bots/$a" "$out/bot_$a"; done
# last_profile.json repeats the profile already saved in profiles/ (research log cleanup)
[ -d "$out/profiles" ] && rm -f "$out"/bot_*/last_profile.json
echo stop >&3; for _ in $(seq 30); do kill -0 $SRV 2>/dev/null || break; sleep 1; done
kill $SRV 2>/dev/null; exec 3>&-; rm -f "$SRV_DIR/cmd"
# Research log cleanup: server.log was mostly the in-game echo of agent-to-agent messages ("<a> (To b) ...", already in
# agents.log as "a sending message to b") and the task's world-building commands (the same in every run). Kept: public
# chat (mode chat like "I'm stuck!", replies that went to public chat), /give lines (parse.mjs), joins, disconnects,
# kicks, warnings and errors.
if [ -f "$out/server.log" ]; then
  grep -vE '\]: (\[Not Secure\] )?<[A-Za-z0-9_]+> \(To [A-Za-z0-9_]+\)|\]: \[[A-Za-z0-9_]+: (Changed the block|Successfully filled|Summoned new|Set the block|Teleported|Cleared the inventory|Removed [0-9]+ item|Killed)|\]: [A-Za-z0-9_]+ (whispers|whispered) |\]: \(To [A-Za-z0-9_]+\)|\]: You whisper to ' \
    "$out/server.log" > "$out/server.log.tmp" && mv "$out/server.log.tmp" "$out/server.log"
fi

# ---- result summary -----------------------------------------------------------------
final=$(grep -oE "Task finished: .*" "$out/agents.log" | tail -1 | sed 's/Task finished: //')
[ -z "$final" ] && grep -qE "^Node\.js v|Uncaught|TypeError" "$out/agents.log" && final="crashed"
# Final score: every agent logs "Task ended with score" at the end; the best one that saw the whole build (an agent with
# unloaded chunks reads them as air, marked "partial view") is the run's score. The line used to be looked for only in
# histories/*.json, where it never is (it is in memory.json), so the last "Task score" line was always used.
# If every agent that logged one had a partial view, the last full-view "Task score" line is used instead.
score=$(grep -E "\] Task ended with score : [0-9.]+" "$out/agents.log" | grep -v "partial view" | grep -oE "score : [0-9.]+" | grep -oE "[0-9.]+$" | sort -g | tail -1)
[ -z "$score" ] && score=$(grep -oE "Task score: [0-9.]+" "$out/agents.log" | tail -1 | grep -oE "[0-9.]+$")
[ -z "$score" ] && score=$(grep -ohE "Task ended with score : [0-9.]+" "$out"/bot_*/memory.json "$out"/bot_*/histories/*.json 2>/dev/null | grep -oE "[0-9.]+$" | sort -g | tail -1)
jq --arg end "$(date -u +%FT%TZ)" --argjson dur "$dur" --argjson code "$code" --arg outcome "${final:-unknown}" --arg score "${score:-}" \
  '. + {ended:$end, duration_s:$dur, exit_code:$code, outcome:$outcome, score:(if $score=="" then null else ($score|tonumber) end)}' \
  "$out/run_config.json" > "$out/rc.tmp" && mv "$out/rc.tmp" "$out/run_config.json"
echo "[slot $SLOT] === done $RUN_ID: ${final:-unknown} score=${score:-?} $(date +%T)"
# AI judges (research/dashboard/judges.json): detached, so the slot is free right away. NO_JUDGES=1 skips them.
if [ "${NO_JUDGES:-}" != 1 ]; then
  mkdir -p "$out/judges"
  ( cd "$REPO" && nohup node research/dashboard/judges.mjs run "$out" --auto >> "$out/judges/judge.log" 2>&1 & )
  echo "[slot $SLOT] judges started in the background (log: $out/judges/judge.log)"
fi
exit
}
