"""Direction ownership: how (and whether) a team forms, spreads and keeps a shared plan.
Reads agents.log only. Usage: python3 direction.py runs.json fa_out.json out.json"""
import json, re, sys, collections, bisect, statistics as st
sys.path.insert(0, '/Users/user/IdeaProjects/mindcraft/research/profiling')
import failure_analysis as fa

LINE = fa.LINE
CMD = re.compile(r'![a-zA-Z]+\((?:[^()"]|"[^"]*")*\)')
WORD = re.compile(r"[a-z']+")

def strip(t):
    return CMD.sub(' ', t).replace('(FROM OTHER BOT)', ' ')

def tgt_words(targets):
    w = set()
    for t in targets:
        w.add(t.replace('_', ' '))
        w.add(t.split('_')[-1])
        w.add(t.split('_')[-1] + 's')
    return '|'.join(sorted(map(re.escape, w), key=len, reverse=True))

def nom_regexes(names, targets):
    NM = '|'.join(names)
    TG = tgt_words(targets)
    ROLE = r"(?:crafter|collector|hub|assembler|pool point|final crafter)"
    strong = [
        ('self', re.compile(r"\b(?:i'll|i will|let me|i'm going to|i am going to|i can|i'm gonna|i'd|i should)\s+(?:now\s+|then\s+|just\s+|go ahead and\s+|be able to\s+)?(?:craft|make|assemble|cook|bake)\s+(?:the\s+|a\s+|an\s+|our\s+)?(?:final\s+)?(?:" + TG + r")\b")),
        ('self', re.compile(r"\bi(?:'m| am| can be| will be|'ll be)\s+(?:the\s+|your\s+)?" + ROLE)),
        ('self', re.compile(r"\bi(?:'m| am)\s+(?:now\s+|still\s+)?(?:crafting|making|assembling)\s+(?:the\s+|a\s+|an\s+)?(?:" + TG + r")\b")),
        ('self', re.compile(r"\b(?:pool|collect|gather|bring|send|give)\s+(?:it all|everything|all (?:the )?(?:items|materials|stuff|ingredients)|all of it|the rest)\b[^.!?\n]{0,15}?\b(?:to|with|at)\s+me\b")),
        ('name', re.compile(r"\b(" + NM + r")\s+(?:will|can|should|is going to|'ll|could|is gonna|is|as|=|would)\s+(?:be\s+)?(?:the\s+)?(?:" + ROLE + r"|craft(?:ing)?\s+(?:the\s+|a\s+|an\s+)?(?:" + TG + r")|mak(?:e|ing)\s+(?:the\s+|a\s+|an\s+)?(?:" + TG + r")|assembl)")),
        ('name', re.compile(r"\b(" + NM + r")\s+needs?\b[^.!?\n]{0,40}?\bto\s+(?:finish|craft|make|complete|assemble)\b")),
        ('name', re.compile(r"\b(?:let|have)\s+(" + NM + r")\s+(?:craft|make|assemble|be the|collect everything)")),
        ('name', re.compile(r"\bpool(?:ing)?\b[^.!?\n]{0,25}?\b(?:at|with|to)\s+(" + NM + r")\b")),
        ('name', re.compile(r"\b(?:send|give|pass|bring|route|funnel)\s+(?:it all|everything|all (?:the )?(?:items|materials|stuff|ingredients)|all of it|the rest|all)\s+to\s+(" + NM + r")\b")),
        ('name', re.compile(r"\b(" + NM + r")\s*\((?:the\s+)?" + ROLE + r"\)")),
        ('name', re.compile(r"\b" + ROLE + r"\s*(?:is|=|:)\s*(" + NM + r")\b")),
    ]
    route = [
        ('self', re.compile(r"\b(?:send|give|pass|bring|hand|toss|drop)\b[^.!?\n]{0,50}?\bto me\b")),
        ('name', re.compile(r"\b(?:send|give|pass|bring|hand|toss)\s+(?:it|them|that|those|yours|your [a-z_ ]{1,25}?|the [a-z_ ]{1,25}?|\d+ [a-z_ ]{1,25}?|any [a-z_ ]{1,25}?)\s+to\s+(" + NM + r")\b")),
    ]
    coord = re.compile(r"\b(?:i'm|i am|i'll|i will)\s+(?:be\s+)?(?:the\s+)?coordinat")
    return strong, route, coord

def find_noms(text, speaker, regs):
    low = strip(text).lower().replace('_', ' ')
    out = []
    for kind, rx in regs:
        for m in rx.finditer(low):
            out.append(speaker if kind == 'self' else m.group(1))
    return out

def analyse(run, fa_row):
    td = run['task_def']
    tgt = td['target']
    targets = dict(tgt) if isinstance(tgt, dict) else {tgt: td.get('number_of_target', 1)}
    tree = set(fa.ALWAYS) | set(targets)
    for t in targets:
        tree |= fa.TREE.get(t, set())
    inv0 = td['initial_inventory']
    names = [a for a in ['andy', 'jill', 'bob', 'alex', 'kate', 'sam']][:run['agents']]
    strong, route, coord = nom_regexes(names, targets)
    sent, lost, resp, mems, plans, turns, invs, crafted_tgt, turned = [], [], [], [], [], collections.defaultdict(list), [], [], []
    first_msg = None
    last_t = None
    cur_plan = None
    with open(run['dir'] + '/agents.log', errors='replace') as f:
        for raw in f:
            m = LINE.match(raw.rstrip('\n'))
            if not m:
                if cur_plan is not None:
                    pass
                continue
            t, who, txt = fa.ts(m.group(1)), m.group(2), m.group(3)
            last_t = t
            if cur_plan is not None and who == cur_plan['agent'] and t == cur_plan['t']:
                cur_plan['lines'].append(txt)
                continue
            cur_plan = None
            if who == 'main':
                mm = re.match(r'(\w+) sending message to (\w+)( \(auto\))?: (.*)$', txt)
                if mm and not mm.group(3):
                    first_msg = first_msg or t
                    sent.append(dict(t=t, frm=mm.group(1), to=mm.group(2), text=mm.group(4)))
                continue
            if ' busy: ' in txt and 'turned away a message from' in txt:
                turned.append((t, who, re.search(r'from (\w+)', txt).group(1)))
            elif 'discarding old response:' in txt:
                lost.append(dict(t=t, agent=who, kind='discarded', text=txt.split('discarding old response:', 1)[1]))
            elif ' undelivered message to ' in txt:
                k = 'superseded' if 'superseded' in txt else 'public_chat'
                lost.append(dict(t=t, agent=who, kind=k, text=txt.split(' | ', 1)[-1]))
            elif txt.startswith('Memory updated to:'):
                mems.append(dict(t=t, agent=who, text=txt[len('Memory updated to:'):].strip()))
            elif txt.startswith('Agent executed: !getCraftingPlan'):
                cur_plan = dict(t=t, agent=who, lines=[])
                plans.append(cur_plan)
            elif txt.startswith('Inventory: '):
                try:
                    j = json.loads(txt[len('Inventory: '):])
                    invs.append((t, who, {fa.norm(k): v for k, v in j.get('now', {}).items()}))
                except Exception:
                    pass
            mm = re.match(r'(\w+) full response to (\w+): (.*)$', txt)
            if mm:
                resp.append(dict(t=t, agent=who, to=mm.group(2), text=mm.group(3)))
            if txt.startswith('received message from') or ' full response to ' in txt or txt.startswith('Agent executed: !'):
                turns[who].append(t)
            mm = re.match(r'Successfully crafted (\w+)', txt)
            if mm and fa.norm(mm.group(1)) in targets:
                crafted_tgt.append((t, who))
    t0 = first_msg or 0
    tw = collections.defaultdict(list)
    for (t, busy, frm) in turned:
        tw[(busy, frm)].append(t)
    for x in sent:
        x['turned'] = any(abs(tt - x['t']) < 0.05 for tt in tw.get((x['to'], x['frm']), []))
    rel = lambda t: round(t - t0, 1)
    R = dict(batch=run['batch'], short=run['short'], model=run['model'], rep=run['rep'], agents=run['agents'],
             success=run['success'], task=('cooking' if 'cooking' in run['batch'] else 'crafting'))
    # ---- static knowledge ----
    blocked = [names[int(k)] for k, v in (td.get('blocked_actions') or {}).items() if '!getCraftingPlan' in v and int(k) < len(names)]
    R['plan_blocked'] = len(blocked)
    R['empty_agents'] = sum(1 for k, v in inv0.items() if int(k) < len(names) and not v)
    R['holders'] = sum(1 for k, v in inv0.items() if int(k) < len(names) and any(fa.norm(i) in tree for i in v))
    # ---- eventual crafter E ----
    snaps = collections.defaultdict(list)
    for (t, a, now) in invs:
        snaps[a].append((t, now))
    if crafted_tgt:
        E = crafted_tgt[0][1]
    else:
        best, E = -1, None
        for a in names:
            now = snaps[a][-1][1] if snaps[a] else {}
            c = sum(1.0 if now.get(tg, 0) >= q else fa.coverage(tg, q, now) for tg, q in targets.items()) / len(targets)
            if c > best:
                best, E = c, a
    if R['task'] == 'cooking' and run['agents'] > 2:
        E = 'andy'    # designated receiver in the goal text
    R['E'] = E
    # ---- nominations in messages ----
    noms = []   # (t, speaker, nominee, strength, delivered, to)
    for x in sent:
        for n in find_noms(x['text'], x['frm'], strong):
            noms.append(dict(t=x['t'], spk=x['frm'], nom=n, s='strong', ok=not x['turned'], to=x['to']))
        for n in find_noms(x['text'], x['frm'], route):
            noms.append(dict(t=x['t'], spk=x['frm'], nom=n, s='route', ok=not x['turned'], to=x['to']))
    lost_noms = sum(1 for x in lost if find_noms(x['text'], x['agent'], strong))
    sN = [n for n in noms if n['s'] == 'strong']
    R['n_msgs'] = len(sent)
    R['nom_msgs'] = len({(n['t'], n['spk']) for n in sN})
    R['nom_share'] = R['nom_msgs'] / max(1, len(sent))
    R['nominators'] = len({n['spk'] for n in sN})
    R['nominees'] = len({n['nom'] for n in sN})
    R['self_nominators'] = len({n['spk'] for n in sN if n['nom'] == n['spk']})
    R['coordinators'] = len({x['frm'] for x in sent if coord.search(strip(x['text']).lower())})
    R['t_first_nom'] = rel(sN[0]['t']) if sN else None
    R['t_first_nom_E'] = next((rel(n['t']) for n in sN if n['nom'] == E), None)
    R['nom_turned_share'] = sum(1 for n in sN if not n['ok']) / max(1, len(sN))
    R['nom_lost_replies'] = lost_noms
    # stated belief per agent over time (strong nominations the agent itself sent)
    stated = collections.defaultdict(list)
    for n in sN:
        stated[n['spk']].append((n['t'], n['nom']))
    flips = 0
    for a, L in stated.items():
        flips += sum(1 for i in range(1, len(L)) if L[i][1] != L[i - 1][1])
    R['nom_flips'] = flips
    R['nom_flips_per_nominator'] = flips / max(1, len(stated))
    final = {a: L[-1][1] for a, L in stated.items()}
    cnt = collections.Counter(final.values())
    R['final_agree_max'] = (cnt.most_common(1)[0][1] if cnt else 0) / len(names)
    R['final_agree_E'] = cnt.get(E, 0) / len(names)
    R['never_stated'] = sum(1 for a in names if a not in stated)
    # time to convergence: first time >= 2/3 of agents' latest stated nominee is the same
    need = -(-2 * len(names) // 3)
    latest, conv_t = {}, None
    for n in sorted(sN, key=lambda n: n['t']):
        latest[n['spk']] = n['nom']
        c = collections.Counter(latest.values()).most_common(1)[0]
        if c[1] >= need:
            conv_t = rel(n['t']); break
    R['t_converge'] = conv_t
    # reach of E as the crafter: agents that stated or received (delivered) a strong nomination of E
    reach = {n['spk'] for n in sN if n['nom'] == E} | {n['to'] for n in sN if n['nom'] == E and n['ok']}
    reach.add(E) if any(n['nom'] == E for n in sN) else None
    R['reach_E'] = len(reach & set(names)) / len(names)
    # ---- memory ----
    MEMROLE = re.compile(r"\b(" + '|'.join(names) + r"|i|me|my)\b[^.;\n]{0,30}?\b(crafter|collector|hub|pool|assembl|crafting the|craft the|final craft|is crafting|will craft|to craft)|\b(crafter|collector|hub|pool(?:ing)?(?: at| with| to)?|send (?:all|everything) to|give (?:all|everything) to)\W{0,3}(?:is |at |with |to |= |: )?(" + '|'.join(names) + r"|me)\b")
    ITEM_NAMES = sorted({i.replace('_', ' ') for i in tree} | {i for i in tree}, key=len, reverse=True)
    ITEMRX = re.compile(r"\b(" + '|'.join(map(re.escape, ITEM_NAMES)) + r")s?\b") if ITEM_NAMES else None
    mrole = mtable = 0
    holders_known = []
    mem_by_agent = collections.defaultdict(list)
    for x in mems:
        low = x['text'].lower()
        has_role = bool(MEMROLE.search(low))
        mrole += has_role
        mtable += 'table' in low
        # teammates whose holdings are mentioned: name within the same clause as an item
        known = set()
        for cl in re.split(r'[.;\n]|, (?=[a-z]+ (?:has|have|holds|gave|sent|got))', low):
            if ITEMRX and ITEMRX.search(cl.replace('_', ' ')):
                for a in names:
                    if a != x['agent'] and re.search(r'\b' + a + r'\b', cl):
                        known.add(a)
        holders_known.append(len(known))
        mem_by_agent[x['agent']].append((x['t'], has_role, low))
    R['mem_n'] = len(mems)
    R['mem_role_share'] = mrole / max(1, len(mems))
    R['mem_table_share'] = mtable / max(1, len(mems))
    R['mem_holders_known_mean'] = st.mean(holders_known) if holders_known else 0
    R['mem_len_mean'] = st.mean(len(x['text']) for x in mems) if mems else 0
    R['mem_gt_400'] = sum(1 for x in mems if len(x['text']) >= 400) / max(1, len(mems))
    # E's own memory: does it know it is the crafter?
    eself = [h for (t, h, low) in mem_by_agent.get(E, [])]
    R['E_mem_role_share'] = sum(eself) / max(1, len(eself)) if eself else None
    # ---- crafting plan in context ----
    lifetimes, plan_items_in_mem = [], []
    for p in plans:
        a, t = p['agent'], p['t']
        T = turns[a]
        i = bisect.bisect_right(T, t)
        ev = T[i + 11] if i + 11 < len(T) else None   # ~12 later turns push it out of a 15-turn window
        lifetimes.append((ev - t) if ev else (last_t - t))
        craft_items = set()
        for l in p['lines']:
            mm = re.match(r'Craft (.*) -> (.*)$', l)
            if mm:
                for it in re.findall(r'\d+ (\w+)', mm.group(1) + ' ' + mm.group(2)):
                    craft_items.add(it)
        after = [low for (tm, h, low) in mem_by_agent.get(a, []) if ev and tm > ev]
        if after and craft_items:
            hit = sum(1 for low in after if sum(1 for it in craft_items if it.replace('_', ' ') in low.replace('_', ' ')) >= 2)
            plan_items_in_mem.append(hit / len(after))
    R['plans'] = len(plans)
    R['plan_agents'] = len({p['agent'] for p in plans})
    R['plan_ctx_s_median'] = st.median(lifetimes) if lifetimes else None
    R['plan_recall_after_evict'] = st.mean(plan_items_in_mem) if plan_items_in_mem else None
    R['plan_mentions_table'] = sum(1 for p in plans if any('crafting_table' in l for l in p['lines'])) / max(1, len(plans))
    # ---- message style ----
    words = [len(WORD.findall(strip(x['text']).lower())) for x in sent]
    R['msg_words_median'] = st.median(words) if words else 0
    R['q_share'] = sum(1 for x in sent if '?' in strip(x['text'])) / max(1, len(sent))
    WE = re.compile(r"\b(?:we|we're|we've|we'll|let's|team|everyone)\b")
    R['we_share'] = sum(1 for x in sent if WE.search(strip(x['text']).lower())) / max(1, len(sent))
    R['instr_share'] = sum(1 for x in sent if find_noms(x['text'], x['frm'], route) or find_noms(x['text'], x['frm'], strong)) / max(1, len(sent))
    # ---- WAW context ----
    wl = []
    for k in ('waw_give', 'waw_pickup', 'waw_craftRecipe'):
        for e in fa_row['examples'].get(k, []):
            mm = re.match(r'\+(\d\d):(\d\d) (\w+) (\w+) (\w+)(?: -> (\w+))? dP=([-+\d.]+) undoes (\w+)\'s delivery at \+(\d\d):(\d\d)', e)
            if not mm:
                continue
            # example times are relative to the log's first line, not first message: recover the absolute time
            wl.append(dict(rel=int(mm.group(1)) * 60 + int(mm.group(2)), actor=mm.group(3), kind=mm.group(4), item=mm.group(5),
                           to=mm.group(6), dP=float(mm.group(7)), giver=mm.group(8), raw=e))
    log_t0 = None
    with open(run['dir'] + '/agents.log', errors='replace') as f:
        for raw in f:
            m = LINE.match(raw.rstrip('\n'))
            if m:
                log_t0 = fa.ts(m.group(1)); break
    waw = []
    for w in wl:
        ta = log_t0 + w['rel']
        a = w['actor']
        my = [n for n in sN if n['spk'] == a and n['t'] <= ta + 1]
        heard = [n for n in sN if n['to'] == a and n['ok'] and n['t'] <= ta + 1]
        giver_nom = [n for n in sN if n['spk'] == w['giver'] and n['t'] <= ta + 1]
        memr = [(tm, low) for (tm, h, low) in mem_by_agent.get(a, []) if tm <= ta]
        why = [r for r in resp if r['agent'] == a and ta - 6 <= r['t'] <= ta + 3]
        asked = [x for x in sent if x['frm'] == w['to'] and x['to'] == a and ta - 90 <= x['t'] <= ta and not x['turned']]
        waw.append(dict(run=run['short'], model=run['model'], agents=run['agents'], batch=run['batch'], succ=run['success'], E=E, **{k: w[k] for k in ('actor', 'kind', 'item', 'to', 'dP', 'giver', 'raw')},
                        actor_last_nom=(my[-1]['nom'] if my else None), actor_heard_nom=(heard[-1]['nom'] if heard else None),
                        giver_last_nom=(giver_nom[-1]['nom'] if giver_nom else None),
                        actor_mem=(memr[-1][1][:300] if memr else None),
                        why=[r['text'][:300] for r in why][-2:], asked_by_recipient=[x['text'][:200] for x in asked][-2:]))
    R['waw'] = waw
    return R

def main():
    runs = json.load(open(sys.argv[1]))
    fo = {(r['batch'], r['run']): r for r in json.load(open(sys.argv[2]))}
    out = []
    for run in runs:
        out.append(analyse(run, fo[(run['batch'], run['run'])]))
    json.dump(out, open(sys.argv[3], 'w'), indent=0)
    print(len(out))

if __name__ == '__main__':
    main()
