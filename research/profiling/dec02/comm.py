"""Communication analysis of the Dec 2 runs (hard3-20261202, hard3x6-20261202), all four models.
Writes a summary table to stdout and cited examples per category to examples.jsonl."""
import json, re, glob, collections, sys, random
from datetime import datetime

ROOT = '/Users/user/IdeaProjects/mindcraft/'
ALIAS = {'claude-haiku-5-5': 'haiku', 'gpt-luna': 'gpt-luna', 'deepseek-flash': 'deepseek', 'grok-fast': 'grok'}
BATCHES = sys.argv[1:] or ['hard3-20261202', 'hard3x6-20261202']
LINE = re.compile(r'^\[([^\]]+)\] \[(\w+)\] (.*)$')
AUTO = re.compile(r'^\[automatic\]|^You are self-prompting|delivery notice', re.I)

def ts(s): return datetime.fromisoformat(s.replace('Z', '+00:00')).timestamp()
def words(t): return len(re.findall(r'\w+', t))

Q_INV = re.compile(r"\b(do you have|you got|got any|have any|anyone (have|got)|who (has|have|got)|what do you have|what('s| is) in your inv|how many|you still have|do you still)\b", re.I)
Q_REQ = re.compile(r"\b(give me|send me|pass me|toss me|hand me|can you (give|send|pass|toss|spare|hand|drop)|could you (give|send|pass|spare)|please (give|send|pass)|spare (me|some|any)|i need (your|you to give)|need .{0,30} from you)\b", re.I)
PROMISE = re.compile(r"\b(here you go|here('s| is| are)|sending (you|it|them|now)|giving (you|it|them)|i'?ll (give|send|pass|toss|hand)|passing (you|it|them)|tossing|on (its|it's) way|coming (your way|now|right up)|handing)\b", re.I)
CONFUSE = re.compile(r"\b(what do you mean|which one|not sure what you|i'?m confused|confused|i thought you (said|had|were)|didn'?t you (say|have)|you said you|wait,? (you|i thought)|that'?s not what|i already (told|said|gave|sent)|as i (said|mentioned)|like i said)\b", re.I)
ACK = re.compile(r"^\W*(ok(ay)?|got it|sure|will do|on it|copy|roger|sounds good|perfect|great|thanks|thank you|understood|yep|yes)\b", re.I)
HAVE = re.compile(r"\bi(?:'ve| have)(?: got)?(?: only)? (\d+|no|zero|a|an|one|two|three|four|five|six|seven|eight|nine|ten) ([a-z_ ]{3,40}?)(?=[\s.,!?;:)]|$)", re.I)
DONT = re.compile(r"\bi (?:don'?t|do not) have (?:any )?([a-z_ ]{3,40}?)(?=[\s.,!?;:)]|$)", re.I)
NUM = {'no': 0, 'zero': 0, 'a': 1, 'an': 1, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10}

def runs():
    for b in BATCHES:
        for d in sorted(glob.glob(f'{ROOT}research/results/batches/{b}/*/')):
            m = re.search(r'_(claude-haiku-5-5|gpt-luna|deepseek-flash|grok-fast)\+', d)
            if not m: continue
            cfg = json.load(open(d + 'run_config.json'))
            task = 'cooking' if 'cooking' in cfg['task'] else cfg['task'].split('_')[0]
            yield ALIAS[m.group(1)], task, cfg['agent_count'], d, cfg

S = collections.defaultdict(collections.Counter)    # per model counters
SZ = collections.defaultdict(collections.Counter)   # per (model, size)
EX = collections.defaultdict(list)                  # examples per category
items_known = set()

for model, task, n, d, cfg in runs():
    path = d.replace(ROOT, '') + 'agents.log'
    lines = open(d + 'agents.log', errors='replace').read().split('\n')
    inv = {}            # agent -> latest inventory dict
    msgs = []           # (t, sender, receiver, text, lineno)
    gives = []          # (t, giver, receiver, item, lineno)
    inv_at = collections.defaultdict(list)  # agent -> [(t, inv)]
    for i, l in enumerate(lines, 1):
        m = LINE.match(l)
        if not m: continue
        t, who, msg = ts(m.group(1)), m.group(2), m.group(3)
        if msg.startswith('Inventory: '):
            try: v = json.loads(msg[11:])['now']
            except Exception: continue
            inv_at[who].append((t, v)); items_known.update(v)
            continue
        mm = re.match(r"parsed command: \{ commandName: '!givePlayer', args: \[ '(\w+)', '(\w+)'", msg)
        if mm: gives.append((t, who, mm.group(1), mm.group(2), i)); continue
        mm = re.match(r'(\w+) sending message to (\w+)( \(auto\))?: (.*)$', msg)
        if who == 'main' and mm and not mm.group(3) and not AUTO.search(mm.group(4)) \
                and not re.search(r'!startConversation\(\s*"' + mm.group(2) + '"', mm.group(4)):  # outer copy; the inner message is counted
            msgs.append((t, mm.group(1), mm.group(2), mm.group(4), i))
        elif re.match(r'\w+ undelivered message to ', msg): S[model]['undelivered'] += 1; SZ[(model, n)]['undelivered'] += 1
        elif re.search(r' busy: .* turned away a message', msg): S[model]['turned_away'] += 1; SZ[(model, n)]['turned_away'] += 1
    agent_h = n * (lines and 1) * 0
    agent_h = n * (ts(LINE.match([l for l in lines if LINE.match(l)][-1]).group(1)) - ts(LINE.match([l for l in lines if LINE.match(l)][0]).group(1))) / 3600
    S[model]['agent_h'] += agent_h; SZ[(model, n)]['agent_h'] += agent_h

    def inv_before(agent, t):
        best = None
        for tt, v in inv_at.get(agent, []):
            if tt <= t: best = v
            else: break
        return best

    name_variants = {}
    for it in items_known:
        name_variants[it] = it
        name_variants[it.replace('_', ' ')] = it
        if not it.endswith('s'): name_variants[it.replace('_', ' ') + 's'] = it; name_variants[it + 's'] = it
    def item_in(text):
        tl = text.lower()
        found = [v for k, v in name_variants.items() if re.search(r'\b' + re.escape(k) + r'\b', tl)]
        return set(found)

    for k, (t, a, b, text, ln) in enumerate(msgs):
        c = S[model]; z = SZ[(model, n)]
        c['msgs'] += 1; z['msgs'] += 1
        c['words'] += words(text); z['words'] += words(text)
        has_cmd = bool(re.search(r'!\w+', text)); c['with_cmd'] += has_cmd
        isq = '?' in text; c['questions'] += isq; z['questions'] += isq
        if Q_INV.search(text): c['inv_query'] += 1; z['inv_query'] += 1
        if ACK.search(text) and words(text) <= 8: c['pure_ack'] += 1; z['pure_ack'] += 1
        # reply within 60 s?
        replied = any(b2 == b and a2 == a for (t2, b2, a2, _, _) in [(m2[0], m2[1], m2[2], 0, 0) for m2 in msgs[k+1:k+60]] if False)
        rep = next((m2 for m2 in msgs[k+1:] if m2[1] == b and m2[2] == a and m2[0] - t <= 60), None)
        if rep: c['replied60'] += 1; z['replied60'] += 1; c['reply_lat'] += rep[0] - t
        # confusion markers
        if CONFUSE.search(text):
            c['confusion'] += 1; z['confusion'] += 1
            EX['confusion_' + model].append({'path': path, 'line': ln, 'quote': text[:220]})
        # item requests -> fulfilled by a give from b to a of that item within 180 s
        if Q_REQ.search(text):
            its = item_in(text)
            if its:
                c['requests'] += 1; z['requests'] += 1
                ok = any(g[1] == b and g[2] == a and g[3] in its and 0 <= g[0] - t <= 180 for g in gives)
                held = inv_before(b, t) or {}
                could = any(held.get(it, 0) > 0 for it in its)
                if could: c['requests_holder'] += 1; z['requests_holder'] += 1
                if ok: c['requests_fulfilled'] += 1; z['requests_fulfilled'] += 1
                if could and ok: c['requests_holder_fulfilled'] += 1; z['requests_holder_fulfilled'] += 1
                if could and not ok and len(EX['unfulfilled_' + model]) < 400:
                    EX['unfulfilled_' + model].append({'path': path, 'line': ln, 'quote': text[:220], 'receiver_held': {it: held.get(it) for it in its}})
        # promises -> a give from a to b within 60 s (or the message itself carries !givePlayer)
        if PROMISE.search(text) and not text.strip().endswith('?'):
            its = item_in(text)
            if its:
                c['promises'] += 1; z['promises'] += 1
                ok = any(g[1] == a and g[2] == b and abs(g[0] - t) <= 60 for g in gives)
                if ok: c['promises_kept'] += 1; z['promises_kept'] += 1
                elif len(EX['broken_promise_' + model]) < 400:
                    EX['broken_promise_' + model].append({'path': path, 'line': ln, 'quote': text[:220]})
        # inventory claims about oneself vs the logged inventory just before the message
        held = inv_before(a, t)
        if held is not None:
            for mm in HAVE.finditer(text):
                q, nm = mm.group(1).lower(), mm.group(2).strip().lower()
                its = item_in(nm)
                if len(its) != 1: continue
                it = next(iter(its)); claimed = int(q) if q.isdigit() else NUM.get(q)
                if claimed is None: continue
                actual = held.get(it, 0)
                c['claims'] += 1; z['claims'] += 1
                good = (claimed == 0 and actual == 0) or (claimed > 0 and actual >= 1 and (q in ('a', 'an') or abs(actual - claimed) <= max(1, 0.1 * claimed)))
                if good: c['claims_true'] += 1; z['claims_true'] += 1
                elif len(EX['false_claim_' + model]) < 400:
                    EX['false_claim_' + model].append({'path': path, 'line': ln, 'quote': text[:220], 'claimed': f'{claimed} {it}', 'logged': actual})
            for mm in DONT.finditer(text):
                its = item_in(mm.group(1))
                if len(its) != 1: continue
                it = next(iter(its)); actual = held.get(it, 0)
                c['claims'] += 1; z['claims'] += 1
                if actual == 0: c['claims_true'] += 1; z['claims_true'] += 1
                elif len(EX['false_claim_' + model]) < 400:
                    EX['false_claim_' + model].append({'path': path, 'line': ln, 'quote': text[:220], 'claimed': f'none of {it}', 'logged': actual})
    # re-asks: same sender asks same receiver an inventory question about the same item within 300 s,
    # after the receiver had replied in between
    for k, (t, a, b, text, ln) in enumerate(msgs):
        if not Q_INV.search(text): continue
        its = item_in(text)
        if not its: continue
        S[model]['inv_q_item'] += 1; SZ[(model, n)]['inv_q_item'] += 1
        for t2, a2, b2, text2, ln2 in msgs[k+1:]:
            if t2 - t > 300: break
            if a2 == a and b2 == b and Q_INV.search(text2) and (item_in(text2) & its):
                between = any(m3[1] == b and m3[2] == a and t < m3[0] < t2 for m3 in msgs)
                if between:
                    S[model]['re_ask'] += 1; SZ[(model, n)]['re_ask'] += 1
                    if len(EX['re_ask_' + model]) < 400:
                        EX['re_ask_' + model].append({'path': d.replace(ROOT, '') + 'agents.log', 'line': ln2, 'quote': text2[:200], 'first_ask_line': ln})
                break

def pct(a, b): return f'{100*a/b:.0f}%' if b else '-'
models = ['gpt-luna', 'haiku', 'grok', 'deepseek']
rows = [
    ('messages', lambda c: c['msgs']),
    ('messages per agent-hour', lambda c: f"{c['msgs']/c['agent_h']:.0f}"),
    ('words per message', lambda c: f"{c['words']/c['msgs']:.1f}"),
    ('questions (contain ?)', lambda c: pct(c['questions'], c['msgs'])),
    ('inventory questions', lambda c: pct(c['inv_query'], c['msgs'])),
    ('short acknowledgements', lambda c: pct(c['pure_ack'], c['msgs'])),
    ('answered by the receiver within 60 s', lambda c: pct(c['replied60'], c['msgs'])),
    ('turned away (receiver busy)', lambda c: c['turned_away']),
    ('undelivered', lambda c: c['undelivered']),
    ('item requests', lambda c: c['requests']),
    ('  fulfilled within 3 min', lambda c: pct(c['requests_fulfilled'], c['requests'])),
    ('  to an agent holding the item', lambda c: pct(c['requests_holder'], c['requests'])),
    ('  fulfilled when the receiver held it', lambda c: pct(c['requests_holder_fulfilled'], c['requests_holder'])),
    ('promises to give ("here you go", "I\'ll send")', lambda c: c['promises']),
    ('  followed by a give within 60 s', lambda c: pct(c['promises_kept'], c['promises'])),
    ('own-inventory claims checked', lambda c: c['claims']),
    ('  true at the time', lambda c: pct(c['claims_true'], c['claims'])),
    ('item questions re-asked within 5 min after a reply', lambda c: pct(c['re_ask'], c['inv_q_item'])),
    ('confusion / correction markers', lambda c: pct(c['confusion'], c['msgs'])),
]
print('%-52s' % '' + ''.join('%11s' % m for m in models))
for name, f in rows:
    print('%-52s' % name + ''.join('%11s' % f(S[m]) for m in models))
print()
print('by team size (3 / 6 agents)')
for name, f in rows[:2] + rows[3:7] + rows[10:11] + rows[12:13] + rows[14:15] + rows[16:]:
    print('%-52s' % name + ''.join('%11s' % (f"{f(SZ[(m,3)])}/{f(SZ[(m,6)])}") for m in models))
with open('/private/tmp/claude-501/-Users-user-IdeaProjects-mindcraft/8348d8b7-c691-409c-93b7-dac14b8f567b/scratchpad/comm/examples.jsonl', 'w') as f:
    for k, v in EX.items():
        for e in v: f.write(json.dumps({'cat': k, **e}) + '\n')
