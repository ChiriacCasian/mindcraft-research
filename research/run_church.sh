#!/usr/bin/env bash
# Runs church_one_agent then church_two_agents, each on a fresh Superflat world.
# Token usage per agent is copied to research/results/<task>/.
set -u
cd "$(dirname "$0")/.."
export PATH="$PWD/.node/bin:$PATH"
set -a; . /Users/user/IdeaProjects/TeamBench/.env; set +a
TASKS=${TASKS:-"church_one_agent church_two_agents"}
for T in $TASKS; do
  echo "=== $T $(date +%T)"
  out="research/results/$T"; rm -rf "$out"; mkdir -p "$out"
  rm -rf server/Superflat server/logs bots/andy bots/jill
  cp server/server.properties.template server/server.properties
  rm -f server/cmd; mkfifo server/cmd
  ( cd server && tail -f cmd | java -Xmx2G -jar server.jar nogui > ../$out/server.log 2>&1 ) &
  SRV=$!
  until grep -q "Done (" "$out/server.log" 2>/dev/null; do sleep 2; done
  echo "server up $(date +%T)"
  if [ "$T" = "church_one_agent" ]; then P='["./research/profiles/andy.json"]'; else P='["./research/profiles/andy.json","./research/profiles/jill.json"]'; fi
  start=$(date +%s)
  # Match the authors' pipeline: tasks/evaluation_script.py never sets BLOCKED_ACTIONS,
  # so their runs used settings.js defaults, which are empty in their fork (icwhite/mindcraft).
  # Upstream's settings.js blocks the blueprint commands, so override with an empty list.
  BA='[]'
  echo "watch: dashboard http://localhost:8080 | bot views http://localhost:3000 (andy), :3001 (jill)"
  PROFILES="$P" BLOCKED_ACTIONS="$BA" INSECURE_CODING=1 node main.js --task_path research/tasks/church_1v2.json --task_id "$T" > "$out/agents.log" 2>&1
  echo "agents exited code $? after $(( $(date +%s) - start ))s"
  for a in andy jill; do [ -d bots/$a ] && cp -R bots/$a "$out/bot_$a"; done
  echo stop > server/cmd; sleep 8; kill $SRV 2>/dev/null; pkill -f "tail -f cmd" 2>/dev/null; rm -f server/cmd
  grep -hE "Task score|Task successful|Task timeout|score" "$out/agents.log" | tail -3
done
echo "=== all done $(date +%T)"
