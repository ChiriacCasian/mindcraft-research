"""Two candidate failure modes, measured on the Dec 2 runs (all four models):

1. stale_hearsay: agents act on what they believe a teammate holds, and the belief is out of date.
   a) claims about a teammate's items ("Alex has 5 gold", "Alex says you have gold"), checked against that teammate's
      logged inventory at the moment of the message: true / stale (the teammate held the item earlier in the run, not
      any more) / never (the teammate had not held it at any point so far);
   b) item requests ("can you give me X") sent to an agent that did not hold X at that moment: stale vs never.
2. partial_resolution: a request naming several items that the receiver holds is only partly fulfilled
   (gives within 3 min), compared with single-item requests.

Usage: python3 stale_partial.py [batch ...]   (default: hard3-20261202 hard3x6-20261202)
Writes cited examples to stale_partial_examples.jsonl next to this script."""
import json, re, glob, collections, sys, os
from datetime import datetime

ROOT = '/Users/user/IdeaProjects/mindcraft/'
HERE = os.path.dirname(os.path.abspath(__file__))
ALIAS = {'claude-haiku-5-5': 'haiku', 'gpt-luna': 'gpt-luna', 'deepseek-flash': 'deepseek', 'grok-fast': 'grok'}
BATCHES = sys.argv[1:] or ['hard3-20261202', 'hard3x6-20261202']
LINE = re.compile(r'^\[([^\]]+)\] \[(\w+)\] (.*)$')
Q_REQ = re.compile(r"\b(give me|send me|pass me|toss me|hand me|can you (give|send|pass|toss|spare|hand|drop)|could you (give|send|pass|spare)|please (give|send|pass)|spare (me|some|any)|need .{0,40} from you)\b", re.I)
HEARSAY = re.compile(r"\b(says?|said|told me|mentioned|according to|reported|heard)\b", re.I)
def ts(s): return datetime.fromisoformat(s.replace('Z', '+00:00')).timestamp()

C = collections.defaultdict(collections.Counter)
EX = collections.defaultdict(list)

for b in BATCHES:
    for d in sorted(glob.glob(f'{ROOT}research/results/batches/{b}/*/')):
        m = re.search(r'_(claude-haiku-5-5|gpt-luna|deepseek-flash|grok-fast)\+', d)
        if not m: continue
        model = ALIAS[m.group(1)]
        cfg = json.load(open(d + 'run_config.json'))
        n = cfg['agent_count']; key = (model, n)
        names = [a['name'] for a in cfg.get('agents', [])] or ['andy', 'jill', 'bob', 'alex', 'kate', 'sam'][:n]
        path = d.replace(ROOT, '') + 'agents.log'
        inv = collections.defaultdict(list)   # agent -> [(t, now)]
        msgs, gives = [], []
        for i, l in enumerate(open(d + 'agents.log', errors='replace'), 1):
            mm = LINE.match(l.rstrip('\n'))
            if not mm: continue
            t, who, msg = ts(mm.group(1)), mm.group(2), mm.group(3)
            if msg.startswith('Inventory: '):
                try: inv[who].append((t, json.loads(msg[11:])['now']))
                except Exception: pass
            elif (x := re.match(r"parsed command: \{ commandName: '!givePlayer', args: \[ '(\w+)', '(\w+)'", msg)):
                gives.append((t, who, x.group(1), x.group(2)))
            elif who == 'main' and (x := re.match(r'(\w+) sending message to (\w+)( \(auto\))?: (.*)$', msg)) and not x.group(3) \
                    and not x.group(4).startswith('[automatic]') and '[delivery notice]' not in x.group(4) \
                    and not re.search(r'!startConversation\(\s*"' + x.group(2) + '"', x.group(4)):  # outer copy of a startConversation
                msgs.append((t, x.group(1), x.group(2), x.group(4), i))
        items = set(k for v in inv.values() for _, now in v for k in now)
        item_res = [(it, re.compile(r'\b' + re.escape(it).replace('_', '[_ ]') + r's?\b', re.I)) for it in items]
        def items_in(text):
            found = [it for it, r in item_res if r.search(text)]
            # "baked potato" also matches "potato", "golden apple" also "apple": keep the longer name only
            return [it for it in found if not any(o != it and re.search(r'(^|_)' + re.escape(it) + r'$', o) for o in found)]
        def held(agent, t):
            v = None
            for tt, now in inv.get(agent, []):
                if tt <= t: v = now
                else: break
            return v or {}
        def ever_before(agent, item, t): return any(now.get(item, 0) > 0 for tt, now in inv.get(agent, []) if tt <= t)
        name_re = '|'.join(names)
        for k0, (t, a, rcv, text, ln) in enumerate(msgs):
            # ---- 1a: statements about a teammate's items (questions skipped) ----
            for sent in re.split(r'(?<=[.!?])\s+|!\w+\(', text):
                if '?' in sent or re.search(r'\b(if|whether|in case)\b', sent, re.I): continue
                claims = []
                for x in re.finditer(r"\b(" + name_re + r")\b(?: (?:still |already )?(?:has|had|have|got|holds|is holding|'s got)| should have)\b([^.;!?]{0,60})", sent, re.I):
                    holder = x.group(1).lower()
                    if holder != a: claims.append((holder, x.group(2), 'third_party'))
                for x in re.finditer(r"\byou (?:still |already )?(?:have|got|'ve got|hold|are holding|should have)\b([^.;!?]{0,60})", sent, re.I):
                    claims.append((rcv, x.group(1), 'receiver'))
                for holder, rest, kind in claims:
                    if re.match(r'\s*(no|none|nothing|zero|not)\b', rest, re.I): continue   # negative claims skipped
                    # possession only: the item must follow within two quantity/determiner words ("has 5 gold", "has the
                    # bowl", "got some extra planks"); "has placed", "have to place", "has been" are not claims.
                    QW = r'(?:\d+|a|an|some|all|the|his|her|their|those|that|any|enough|extra|spare|more|several|plenty of|lots of|a few|few|two|three|four|five|six|seven|eight|nine|ten|my|your)'
                    lead = re.match(r'\s*(?:' + QW + r'\s+){0,2}([a-z_ ]+)', rest, re.I)
                    if not lead: continue
                    its = [it for it in items_in(lead.group(1)[:40]) if re.match(r'\s*' + it.replace('_', '[_ ]'), lead.group(1), re.I)]
                    if not its or holder not in names: continue
                    it = its[0]
                    hs = 'hearsay' if HEARSAY.search(sent) else 'belief'
                    now = held(holder, t).get(it, 0)
                    st = 'true' if now > 0 else ('stale' if ever_before(holder, it, t) else 'never')
                    C[key]['claim'] += 1; C[key]['claim_' + st] += 1; C[key][f'claim_{hs}'] += 1; C[key][f'claim_{hs}_{st}'] += 1
                    if st != 'true' and len(EX[f'claim_{st}_{model}']) < 300:
                        EX[f'claim_{st}_{model}'].append({'path': path, 'line': ln, 'kind': kind, 'source': hs, 'holder': holder, 'item': it, 'quote': text[:240]})
            # ---- 1b and 2: item requests ----
            rq = Q_REQ.search(text)
            if not rq: continue
            clause = re.split(r'[.!?;]|\b(?:and )?(?:then )?i\'?ll\b|\bso (?:i|we)\b|!\w+\(', text[rq.start():], flags=re.I)[0]
            its = list(dict.fromkeys(items_in(clause)))
            if not its: continue
            alternatives = len(its) >= 2 and re.search(r'\bor\b', clause, re.I) and not re.search(r'\band\b', clause, re.I)
            h = held(rcv, t)
            for it in its:
                C[key]['req_item'] += 1
                if h.get(it, 0) > 0: C[key]['req_item_held'] += 1
                elif ever_before(rcv, it, t):
                    C[key]['req_item_stale'] += 1
                    # where could the asker's belief come from? an earlier message to the asker naming the item, from the
                    # receiver itself (first-hand) or from a third agent that also names the receiver (second-hand)
                    r_it = next(r for i2, r in item_res if i2 == it)
                    HAS = re.compile(r"\bi(?:'ve| have| still have| got|'ve got)\b[^.!?]{0,40}", re.I)
                    own = any(m2[0] < t and m2[1] == rcv and m2[2] == a and any(r_it.search(h0.group(0)) for h0 in HAS.finditer(m2[3])) for m2 in msgs)
                    third = any(m2[0] < t and m2[1] not in (rcv, a) and m2[2] == a and re.search(r'\b' + rcv + r"\b (?:still |already )?(?:has|had|have|got|holds)\b[^.!?]{0,40}", m2[3], re.I) and r_it.search(re.search(r'\b' + rcv + r"\b (?:still |already )?(?:has|had|have|got|holds)\b[^.!?]{0,40}", m2[3], re.I).group(0)) for m2 in msgs)
                    C[key]['stale_basis_own'] += own; C[key]['stale_basis_third'] += (third and not own); C[key]['stale_basis_none'] += (not own and not third)
                    if len(EX[f'req_stale_{model}']) < 300:
                        EX[f'req_stale_{model}'].append({'path': path, 'line': ln, 'receiver': rcv, 'item': it, 'quote': text[:240]})
                else: C[key]['req_item_never'] += 1
            held_its = [it for it in its if h.get(it, 0) > 0]
            given = {g[3] for g in gives if g[1] == rcv and g[2] == a and 0 <= g[0] - t <= 180}
            if len(held_its) == 1:
                C[key]['single'] += 1; C[key]['single_ok'] += held_its[0] in given
            elif len(held_its) >= 2 and alternatives:
                C[key]['multi_alt'] += 1
            elif len(held_its) >= 2:
                k = sum(1 for it in held_its if it in given)
                cls = 'all' if k == len(held_its) else ('some' if k else 'none')
                C[key]['multi'] += 1; C[key]['multi_' + cls] += 1
                C[key]['multi_items'] += len(held_its); C[key]['multi_items_ok'] += k
                if cls == 'some':
                    # the receiver's replies to the requester in the next 3 min: several !givePlayer in one reply (only the first runs)?
                    multi_give = any(m2[1] == rcv and m2[2] == a and 0 <= m2[0] - t <= 180 and len(re.findall(r'!givePlayer\(', m2[3])) >= 2 for m2 in msgs)
                    C[key]['multi_some_multigive'] += multi_give
                if cls == 'some' and len(EX[f'partial_{model}']) < 300:
                    EX[f'partial_{model}'].append({'path': path, 'line': ln, 'receiver': rcv, 'asked_held': held_its, 'given': sorted(given & set(held_its)), 'quote': text[:240]})

def pct(a, b): return f'{100*a/b:.0f}%' if b else '-'
models = ['gpt-luna', 'haiku', 'grok', 'deepseek']
def tot(m, k): return C[(m, 3)][k] + C[(m, 6)][k]
def row(label, f): print('%-62s' % label + ''.join('%11s' % f(m) for m in models) + '   |' + ''.join('%9s' % f(m, 3) + '/' + '%-4s' % f(m, 6).strip() for m in models))
def F(num, den):
    def f(m, n=None):
        if n is None: return pct(tot(m, num), tot(m, den))
        return pct(C[(m, n)][num], C[(m, n)][den])
    return f
def N(k):
    def f(m, n=None): return str(tot(m, k)) if n is None else str(C[(m, n)][k])
    return f
print('%-62s' % '' + ''.join('%11s' % m for m in models) + '   | by size 3/6 ' + ' '.join(models))
print('1a. Statements about a teammate\'s items')
row('  statements checked', N('claim'))
row('  true at the time', F('claim_true', 'claim'))
row('  stale (teammate held it earlier, not any more)', F('claim_stale', 'claim'))
row('  never (teammate had not held it so far)', F('claim_never', 'claim'))
row('  second-hand ("X says / told me") statements', N('claim_hearsay'))
row('    ... stale or never', lambda m, n=None: pct(*( (tot(m,'claim_hearsay_stale')+tot(m,'claim_hearsay_never'), tot(m,'claim_hearsay')) if n is None else (C[(m,n)]['claim_hearsay_stale']+C[(m,n)]['claim_hearsay_never'], C[(m,n)]['claim_hearsay']))))
row('    ... direct beliefs: stale or never', lambda m, n=None: pct(*( (tot(m,'claim_belief_stale')+tot(m,'claim_belief_never'), tot(m,'claim_belief')) if n is None else (C[(m,n)]['claim_belief_stale']+C[(m,n)]['claim_belief_never'], C[(m,n)]['claim_belief']))))
print('1b. Item requests (one count per item named)')
row('  items requested', N('req_item'))
row('  receiver held it at the time', F('req_item_held', 'req_item'))
row('  receiver had held it earlier (stale target)', F('req_item_stale', 'req_item'))
row('  receiver had never held it so far', F('req_item_never', 'req_item'))
row('  stale targets: receiver had told the asker "I have X" earlier', F('stale_basis_own', 'req_item_stale'))
row('  stale targets: a third agent had told the asker "<receiver> has X"', F('stale_basis_third', 'req_item_stale'))
row('  stale targets: no such statement found', F('stale_basis_none', 'req_item_stale'))
print('2. Requests for several items the receiver held, vs single-item requests')
row('  single-item requests (receiver held it)', N('single'))
row('    fulfilled within 3 min', F('single_ok', 'single'))
row('  multi-item requests (receiver held 2+ of them)', N('multi'))
row('    all held items given', F('multi_all', 'multi'))
row('    only some given (partial)', F('multi_some', 'multi'))
row('    none given', F('multi_none', 'multi'))
row('    share of requested items given', F('multi_items_ok', 'multi_items'))
row('    partial cases where the receiver put several gives in one reply', N('multi_some_multigive'))
with open(os.path.join(HERE, 'stale_partial_examples.jsonl'), 'w') as f:
    for k, v in EX.items():
        for e in v: f.write(json.dumps({'cat': k, **e}) + '\n')
