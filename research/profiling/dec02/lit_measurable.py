"""Literature failure points that can be counted directly in the Dec 2 logs (see research/profiling/lit_failures_llm.jsonl).
   request_beyond_capability: requests and 'do you have' questions naming an item that no agent on the team held at
       that moment (and, separately, that no agent had held at any point so far).
   llm_api_unreliability: failed model calls by cause (token_usage.jsonl).
   brittle_answer_parsing: harness parsing problems: text glued to '!' read as a command, commands dropped after the
       first, the same request delivered twice.
   high_cost_and_latency: cost, tokens and seconds per call at 3 vs 6 agents.
   uninformative_error_feedback: the most frequent failure results shown to agents, with whether they say why.
Usage: python3 lit_measurable.py   (prints tables; writes lit_measurable_examples.jsonl next to this file)"""
import json, re, glob, collections, os
from datetime import datetime
ROOT = '/Users/user/IdeaProjects/mindcraft/'
HERE = os.path.dirname(os.path.abspath(__file__))
ALIAS = {'claude-haiku-5-5': 'haiku', 'gpt-luna': 'gpt-luna', 'deepseek-flash': 'deepseek', 'grok-fast': 'grok'}
LINE = re.compile(r'^\[([^\]]+)\] \[(\w+)\] (.*)$')
ASK = re.compile(r"\b(give me|send me|pass me|toss me|hand me|can you (give|send|pass|toss|spare|hand)|could you (give|send|pass|spare)|spare (me|some|any)|do you have|you got|got any|have any|anyone (have|got)|who (has|have|got))\b", re.I)
def ts(s): return datetime.fromisoformat(s.replace('Z', '+00:00')).timestamp()
C = collections.defaultdict(collections.Counter); EX = collections.defaultdict(list)
FAILTXT = collections.defaultdict(collections.Counter)
COMMANDS = None
for d in sorted(glob.glob(ROOT + 'research/results/batches/hard3*-20261202/*/')):
    model = ALIAS[re.search(r'_(claude-haiku-5-5|gpt-luna|deepseek-flash|grok-fast)\+', d).group(1)]
    cfg = json.load(open(d + 'run_config.json')); n = cfg['agent_count']; key = (model, n)
    path = d.replace(ROOT, '') + 'agents.log'
    inv = collections.defaultdict(list); msgs = []; lines = open(d + 'agents.log', errors='replace').read().split('\n')
    last_exec = None
    for i, l in enumerate(lines, 1):
        m = LINE.match(l)
        if not m: continue
        t, who, msg = ts(m.group(1)), m.group(2), m.group(3)
        if msg.startswith('Inventory: '):
            try: inv[who].append((t, json.loads(msg[11:])['now']))
            except Exception: pass
        elif who == 'main' and (x := re.match(r'(\w+) sending message to (\w+)( \(auto\))?: (.*)$', msg)) and not x.group(3) \
                and not x.group(4).startswith('[automatic]') and '[delivery notice]' not in x.group(4):
            if re.search(r'!startConversation\(\s*"' + x.group(2) + '"', x.group(4)): C[key]['dup_outer'] += 1; continue
            msgs.append((t, x.group(1), x.group(2), x.group(4), i))
        elif (x := re.search(r'Agent hallucinated command: (!\w+)', msg)):
            C[key]['nonexistent_cmd'] += 1
            # glued text: an existing command name followed directly by letters (e.g. !statsAlright)
            if re.match(r'!(stats|inventory|stop|stay|goal|checkBlueprint|checkBlueprintLevel|givePlayer|craftRecipe|nearbyBlocks|entities|getBlueprint)[A-Z][a-z]', x.group(1)):
                C[key]['glued_cmd'] += 1
                if len(EX['glued_' + model]) < 5: EX['glued_' + model].append({'path': path, 'line': i, 'quote': msg[:160]})
            if x.group(1) == '!endConversation':
                C[key]['endconv_copied'] += 1
        elif msg.startswith('Agent executed: '):
            last_exec = i
        elif last_exec and i - last_exec <= 3 and re.match(r'(Failed|Could not|Cannot|Can\'t|Unable|Error|No |Not enough|You do not have|You don\'t have|Don\'t have)', msg):
            norm = re.sub(r'-?\d+(\.\d+)?', 'N', msg)[:90]
            FAILTXT[model][norm] += 1
        elif re.match(r'\w+ full response to \w+: ""', msg):
            body = msg.split(': ""', 1)[1]
            cmds = [c for c in re.findall(r'(?:^|[\s"\'(])!(\w+)', body)]
            if len(cmds) >= 2: C[key]['multi_cmd_replies'] += 1; C[key]['cmds_dropped'] += len(cmds) - 1
    items = set(k for v in inv.values() for _, now in v for k in now)
    item_res = [(it, re.compile(r'\b' + re.escape(it).replace('_', '[_ ]') + r's?\b', re.I)) for it in items]
    WORLD_ONLY = ['coal', 'oak_log', 'log', 'sand', 'glass', 'stone', 'cobblestone', 'coal_ore', 'iron_ore', 'wool', 'string', 'clay', 'lapis']
    for t, a, b, text, ln in msgs:
        if not ASK.search(text): continue
        named = [it for it, r in item_res if r.search(text)]
        for it in named:
            C[key]['asked_items'] += 1
            now_total = 0; ever = False
            for ag, v in inv.items():
                snap = None
                for tt, now in v:
                    if tt <= t: snap = now; ever = ever or now.get(it, 0) > 0
                    else: break
                now_total += (snap or {}).get(it, 0)
            if now_total == 0:
                C[key]['asked_nobody_has'] += 1
                if not ever:
                    C[key]['asked_nobody_ever'] += 1
                    if len(EX[f'nobody_{model}']) < 6: EX[f'nobody_{model}'].append({'path': path, 'line': ln, 'item': it, 'quote': text[:200]})
        # items named that never appear in any inventory of the run (e.g. coal in the rabbit-stew task, logs, sand)
        for w in WORLD_ONLY:
            if w not in items and re.search(r'\b' + w.replace('_', '[_ ]') + r's?\b(?![ _-]?(pane|brick|slab|stair))', text, re.I):
                C[key]['asked_absent_' + w] += 1
    for f in glob.glob(d + 'bot_*/token_usage.jsonl'):
        for l in open(f):
            try: u = json.loads(l)
            except Exception: continue
            C[key]['calls'] += 1
            e = str(u.get('error') or '')
            if e:
                cause = 'prefill_400' if 'prefill' in e else 'server_500' if e.startswith('500') or 'Internal server' in e else 'connection' if 'Connection' in e else 'rate_limit_429' if '429' in e else 'other'
                C[key]['err_' + cause] += 1
            if u.get('ratelimit_wait_ms'): C[key]['ratelimit_wait_s'] += u['ratelimit_wait_ms'] / 1000
models = ['gpt-luna', 'haiku', 'grok', 'deepseek']
def tot(m, k): return C[(m, 3)][k] + C[(m, 6)][k]
def show(label, k, pct_of=None):
    vals = []
    for m in models:
        v = tot(m, k)
        vals.append(f'{v}' + (f' ({100*v/max(tot(m, pct_of),1):.0f}%)' if pct_of else ''))
    print('%-58s' % label + ''.join('%18s' % v for v in vals))
print('%-58s' % '' + ''.join('%18s' % m for m in models))
print('request_beyond_capability')
show('  items named in requests / "do you have" questions', 'asked_items')
show('  ... no agent on the team held it at that moment', 'asked_nobody_has', 'asked_items')
show('  ... no agent had held it at any point so far', 'asked_nobody_ever', 'asked_items')
for w in ['coal', 'oak_log', 'log', 'sand', 'glass', 'stone', 'clay', 'lapis', 'string']:
    if any(tot(m, 'asked_absent_' + w) for m in models): show(f'  asks naming "{w}" when nobody started with it', 'asked_absent_' + w)
print('llm_api_unreliability (failed model calls)')
show('  model calls', 'calls')
for k in ['err_prefill_400', 'err_server_500', 'err_connection', 'err_rate_limit_429', 'err_other']:
    if any(tot(m, k) for m in models): show('  ' + k[4:], k, 'calls')
show('  seconds waited on rate limits', 'ratelimit_wait_s')
print('brittle_answer_parsing (harness)')
show('  replies with 2+ commands (only the first runs)', 'multi_cmd_replies')
show('  commands dropped', 'cmds_dropped')
show('  commands that do not exist', 'nonexistent_cmd')
show('  ... !endConversation (copied from the harness auto-reply)', 'endconv_copied')
show('  ... text glued to a real command ("!statsAlright")', 'glued_cmd')
show('  same request delivered twice (outer startConversation copy)', 'dup_outer')
print('uninformative_error_feedback: most frequent failure results shown to agents')
for m in models:
    print('  ' + m + ':', '; '.join(f'{n}x "{k}"' for k, n in FAILTXT[m].most_common(5)))
with open(os.path.join(HERE, 'lit_measurable_examples.jsonl'), 'w') as f:
    for k, v in EX.items():
        for e in v: f.write(json.dumps({'cat': k, **e}) + '\n')
