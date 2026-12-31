#!/usr/bin/env python3
"""Measures of looping, write-after-write, failed hand-overs and phantom requirements, taken straight from the logs.

Usage: failure_analysis.py RUNS_JSON ITEMS_JSON OUT_JSON
  RUNS_JSON  : [{batch, run, dir, short, model, rep, agents, success, duration_s, task_def}, ...]
  ITEMS_JSON : list of Minecraft item names (1.21.6), used to spot item names in chat
Writes one record per run to OUT_JSON. Every measure is a count or a time taken from agents.log; nothing is judged by
a model. Definitions and results: research/project/analysis/failure_modes.md.
"""
import json, re, sys, collections, difflib, bisect
from datetime import datetime

LINE = re.compile(r'^\[(\d{4}-\d\d-\d\dT[\d:.]+)Z\] \[(\w+)\] (.*)$')
WOOD = re.compile(r'^(oak|spruce|birch|jungle|acacia|dark_oak|mangrove|cherry|pale_oak|bamboo|crimson|warped)_(log|planks|slab|wood)$')

def norm(i):
    i = (i or '').strip().lower()
    m = WOOD.match(i)
    return 'oak_' + ('log' if m.group(2) in ('log', 'wood') else m.group(2)) if m else i

# Items a correct plan can touch, per target (wood variants are folded into oak_*).
TREE = {
    'golden_apple': {'apple', 'gold_ingot'},
    'bread': {'wheat'},
    'cake': {'wheat', 'sugar_cane', 'sugar', 'milk_bucket', 'egg', 'bucket'},
    'baked_potato': {'potato', 'potatoes', 'coal', 'furnace'},
    'cooked_beef': {'beef', 'cow', 'coal', 'furnace'},
    'cyan_bed': {'blue_dye', 'green_dye', 'cyan_dye', 'black_wool', 'cyan_wool', 'oak_log', 'oak_planks'},
    'cyan_banner': {'blue_dye', 'green_dye', 'cyan_dye', 'black_wool', 'cyan_wool', 'oak_log', 'oak_planks', 'stick'},
    'gray_wool': {'ink_sac', 'black_dye', 'bone_meal', 'white_dye', 'gray_dye', 'black_wool'},
    'spectral_arrow': {'glowstone_dust', 'flint', 'stick', 'feather', 'arrow'},
    'chest_minecart': {'oak_planks', 'iron_ingot', 'chest', 'minecart'},
    'purple_wool': {'blue_dye', 'red_dye', 'purple_dye', 'black_wool'},
    'lectern': {'oak_log', 'oak_planks', 'oak_slab', 'paper', 'leather', 'book', 'bookshelf'},
    'cyan_stained_glass': {'glass', 'blue_dye', 'green_dye', 'cyan_dye'},
    'polished_granite': {'diorite', 'quartz', 'granite'},
    'dark_prismarine': {'prismarine_shard', 'black_dye'},
}
ALWAYS = {'crafting_table'}
# Ingredients of the last craft, with the amounts one agent must hold at once.
FINAL = {
    'golden_apple': {'apple': 1, 'gold_ingot': 8}, 'bread': {'wheat': 3},
    'cake': {'milk_bucket': 3, 'sugar': 2, 'egg': 1, 'wheat': 3},
    'baked_potato': {'potato': 1, 'coal': 1}, 'cooked_beef': {'beef': 1, 'coal': 1},
    'cyan_bed': {'cyan_wool': 3, 'oak_planks': 3}, 'cyan_banner': {'cyan_wool': 6, 'stick': 1},
    'gray_wool': {'gray_dye': 1, 'black_wool': 1}, 'spectral_arrow': {'glowstone_dust': 4, 'arrow': 1},
    'chest_minecart': {'chest': 1, 'minecart': 1}, 'purple_wool': {'purple_dye': 1, 'black_wool': 1},
    'lectern': {'oak_slab': 4, 'bookshelf': 1}, 'cyan_stained_glass': {'glass': 8, 'cyan_dye': 1},
    'polished_granite': {'granite': 4}, 'dark_prismarine': {'prismarine_shard': 8, 'black_dye': 1},
}
# Recipes of every item in the trees: item -> (yield, {ingredient: qty}). Fuel counts as one coal per smelt.
RECIPES = {
    'golden_apple': (1, {'gold_ingot': 8, 'apple': 1}), 'bread': (1, {'wheat': 3}),
    'cake': (1, {'milk_bucket': 3, 'sugar': 2, 'egg': 1, 'wheat': 3}), 'sugar': (1, {'sugar_cane': 1}),
    'baked_potato': (1, {'potato': 1, 'coal': 1}), 'cooked_beef': (1, {'beef': 1, 'coal': 1}),
    'cyan_bed': (1, {'cyan_wool': 3, 'oak_planks': 3}), 'cyan_wool': (1, {'cyan_dye': 1, 'black_wool': 1}),
    'cyan_dye': (2, {'blue_dye': 1, 'green_dye': 1}), 'oak_planks': (4, {'oak_log': 1}),
    'cyan_banner': (1, {'cyan_wool': 6, 'stick': 1}), 'stick': (4, {'oak_planks': 2}),
    'gray_wool': (1, {'gray_dye': 1, 'black_wool': 1}), 'gray_dye': (2, {'black_dye': 1, 'white_dye': 1}),
    'black_dye': (1, {'ink_sac': 1}), 'white_dye': (1, {'bone_meal': 1}),
    'spectral_arrow': (2, {'glowstone_dust': 4, 'arrow': 1}), 'arrow': (4, {'flint': 1, 'stick': 1, 'feather': 1}),
    'chest_minecart': (1, {'chest': 1, 'minecart': 1}), 'chest': (1, {'oak_planks': 8}), 'minecart': (1, {'iron_ingot': 5}),
    'purple_wool': (1, {'purple_dye': 1, 'black_wool': 1}), 'purple_dye': (2, {'blue_dye': 1, 'red_dye': 1}),
    'lectern': (1, {'oak_slab': 4, 'bookshelf': 1}), 'oak_slab': (6, {'oak_planks': 3}),
    'bookshelf': (1, {'oak_planks': 6, 'book': 3}), 'book': (1, {'paper': 3, 'leather': 1}),
    'cyan_stained_glass': (8, {'glass': 8, 'cyan_dye': 1}), 'polished_granite': (4, {'granite': 4}),
    'granite': (1, {'diorite': 1, 'quartz': 1}), 'dark_prismarine': (1, {'prismarine_shard': 8, 'black_dye': 1}),
}


def _missing(item, q, inv):
    take = min(inv.get(item, 0), q)
    if take:
        inv[item] = inv[item] - take
    r = q - take
    if r <= 0:
        return 0
    if item in RECIPES:
        y, ing = RECIPES[item]
        k = -(-r // y)
        return sum(_missing(i, n * k, inv) for i, n in ing.items())
    return r


def coverage(target, qty, inv):
    """Share of the target's raw bill of materials that this inventory already covers (intermediates count as their
    raw contents). 1.0 = this inventory alone can make the target."""
    total = _missing(target, qty, {})
    return 1 - _missing(target, qty, dict(inv)) / total if total else 1.0


EQUIV = {'sugar': [('sugar_cane', 1)], 'oak_planks': [('oak_log', 4)]}   # an agent can turn these into the item alone

REQ_CUE = re.compile(r"\b(need|needs|send|give|pass|bring|hand|toss|spare|got any|have any|do you have|anyone have|missing|looking for|requires?)\b")
NEG_BEFORE = re.compile(r"(don'?t|do not|no longer|not|doesn'?t|won'?t)\s+$")
CLAIM_SELF = None  # built per run (needs target names)
TO_ME = re.compile(r"\b(send|give|pass|bring|hand|toss|drop)\b[^.!?\n]{0,50}?\bto me\b")
CRAFTER = re.compile(r"\bi(?:'m| am)\s+(?:the\s+)?(?:crafter|assembler)\b|\bi(?:'ll| will) be the (?:crafter|assembler)\b")
DELIVERY_CLAIM = re.compile(r"\b(?:i|i've|i just|just)\s+(?:sent|gave|passed|tossed|dropped|handed|delivered)\b|\b(?:sent|gave|passed|tossed|dropped|handed) you\b|\bhere you go\b|\bcoming your way\b|\bshould have (?:it|them|got)")
FAIL_WORDS = re.compile(r"\b(snagged|grabbed|took|stole|via|fail|failed|didn'?t|couldn'?t|not received|never|picked|missed|try again|retry|again)\b")
PROGRESS_RES = re.compile(r"Successfully (crafted|smelted)|\w+ received \w+\.$|Collected [1-9]\d* ")
PATHY = re.compile(r"^(Found (non-)?destructive path|You have reached|Path not found|Action output:|executing code|Found destructive path|Discarded \d+|opened furnace|Using \w+ as fuel|Added \d+ \w+ to furnace)")


def ts(s):
    return datetime.fromisoformat(s).timestamp()


def parse_args(s):
    out = []
    for m in re.finditer(r"'((?:[^'\\]|\\.)*)'|\"((?:[^\"\\]|\\.)*)\"|(-?\d+(?:\.\d+)?)|\b(true|false)\b", s):
        a, b, n, bo = m.groups()
        out.append(a if a is not None else b if b is not None else float(n) if n is not None else bo == 'true')
    return out


class Vocab:
    def __init__(self, names):
        stop = {'air', 'light', 'map', 'fire', 'water', 'lava', 'barrier', 'structure_void', 'stone', 'string', 'bowl',
                'clock', 'compass', 'bell', 'scaffolding', 'target', 'jigsaw', 'lead', 'saddle', 'name_tag', 'painting',
                'apple', 'crafter'}
        self.names = set(names) - stop | {'apple', 'potatoes', 'wheat', 'cow', 'stone'}

    def items(self, text):
        w = re.findall(r"[a-z]+", text.lower().replace('_', ' '))
        found, i = [], 0
        while i < len(w):
            hit = None
            for n in (3, 2, 1):
                if i + n > len(w):
                    continue
                cand = '_'.join(w[i:i + n])
                for c in (cand, cand[:-1] if cand.endswith('s') else None, cand[:-2] if cand.endswith('es') else None):
                    if c and c in self.names:
                        hit = (c, n)
                        break
                if hit:
                    break
            if hit:
                found.append(norm(hit[0]))
                i += hit[1]
            else:
                i += 1
        return found


def strip_cmds(t):
    return re.sub(r'!\w+\([^)]*\)', '', t).strip()


def analyse(run, vocab):
    path = run['dir'] + '/agents.log'
    td = run['task_def']
    tgt = td['target']
    targets = dict(tgt) if isinstance(tgt, dict) else {tgt: td.get('number_of_target', 1)}
    tree = set(ALWAYS) | set(targets)
    for t in targets:
        tree |= TREE[t]
    agents = set()
    msgs, turned, discards, supers, cmds, results, crafted, invs, gives_ok, scores = [], [], [], [], [], [], [], [], [], []
    multi_dropped = 0
    notrun = []
    last_res = None
    first_t = last_t = None
    with open(path, errors='replace') as f:
        for raw in f:
            m = LINE.match(raw.rstrip('\n'))
            if not m:
                continue
            t, who, txt = ts(m.group(1)), m.group(2), m.group(3)
            first_t = first_t or t
            last_t = t
            if who == 'main':
                mm = re.match(r'(\w+) sending message to (\w+)( \(auto\))?: (.*)$', txt)
                if mm:
                    msgs.append(dict(t=t, frm=mm.group(1), to=mm.group(2), auto=bool(mm.group(3)), text=mm.group(4)))
                    agents |= {mm.group(1), mm.group(2)}
                continue
            # continuation of a command result: same agent, same millisecond
            cont = bool(last_res and last_res['agent'] == who and last_res['t'] == t and not txt.startswith(('Agent executed', 'parsed command', 'Inventory: ', 'Position: ', 'Task ')) and not re.search(r' busy: |discarding old response|undelivered message|full response to|commands not run', txt))
            if cont:
                last_res['lines'].append(txt)
            else:
                last_res = None
            if cont:
                pass   # result lines can still be crafts, smelts or deliveries: checked below
            elif txt.startswith('parsed command:'):
                mm = re.search(r"commandName: '!(\w+)', args: \[(.*)\]", txt)
                if mm:
                    cmds.append(dict(t=t, agent=who, name=mm.group(1), args=parse_args(mm.group(2)), res=None))
            elif txt.startswith('Agent executed: !'):
                mm = re.match(r'Agent executed: !(\w+) and got: ?(.*)$', txt)
                if mm:
                    r = dict(t=t, agent=who, name=mm.group(1), lines=[mm.group(2)] if mm.group(2) else [])
                    results.append(r)
                    last_res = r
                    for c in reversed(cmds):
                        if c['agent'] == who and c['name'] == r['name'] and c['res'] is None:
                            c['res'] = r
                            c['t_end'] = t
                            break
            elif ' busy: ' in txt and 'turned away a message from' in txt:
                mm = re.search(r'turned away a message from (\w+)', txt)
                turned.append(dict(t=t, busy=who, frm=mm.group(1)))
            elif 'discarding old response:' in txt:
                discards.append(dict(t=t, agent=who, text=txt.split('discarding old response:', 1)[1]))
            elif 'undelivered message to' in txt and 'superseded' in txt:
                mm = re.search(r'not sent, !(\w+) not run\)', txt)
                supers.append(dict(t=t, agent=who, cmd=mm.group(1) if mm else None, text=txt.split(' | ', 1)[-1]))
            elif txt.startswith('Inventory: '):
                try:
                    j = json.loads(txt[len('Inventory: '):])
                    invs.append(dict(t=t, agent=who, now={norm(k): v for k, v in j.get('now', {}).items()}))
                except Exception:
                    pass
            elif 'commands not run' in txt:
                multi_dropped += 1
                notrun.append(dict(t=t, agent=who, text=txt))
            elif txt.startswith('Task score:') or txt.startswith('Task ended with score'):
                mm = re.search(r'([\d.]+)%?', txt.split(':', 1)[1])
                if mm:
                    scores.append((t, float(mm.group(1))))
            if txt.startswith('Successfully crafted') or txt.startswith('Successfully smelted'):
                mm = re.match(r'Successfully crafted (\w+), you now have (\d+)', txt) or re.match(r'Successfully smelted \w+, got (\d+) (\w+)', txt)
                if mm:
                    item, n = (mm.group(1), int(mm.group(2))) if txt.startswith('Successfully crafted') else (mm.group(2), int(mm.group(1)))
                    crafted.append(dict(t=t, agent=who, item=norm(item), now=n))
            mm = re.match(r'(\w+) received (\w+)\.$', txt)
            if mm and who != 'main':
                gives_ok.append(dict(t=t, giver=who, recv=mm.group(1), item=norm(mm.group(2))))
    dur = (last_t - first_t) if first_t else 0
    EX = collections.defaultdict(list)
    def ex(kind, t, text):
        if len(EX[kind]) < 3:
            EX[kind].append(f"+{int(t - first_t)//60:02d}:{int(t - first_t)%60:02d} {text}"[:260])
    # items the planner (!getCraftingPlan) told anyone to get or make, with the first time it did
    planned = {}
    for c in cmds:
        if c['name'] == 'getCraftingPlan' and c['res']:
            for l in c['res']['lines']:
                for it in re.findall(r'^- \d+ (\w+)', l) + re.findall(r'(?:Craft|->|\+) \d+ (\w+)', l):
                    planned.setdefault(norm(it), c['t'])
    agent_msgs = [x for x in msgs if not x['auto']]
    R = dict(batch=run['batch'], run=run['run'], short=run['short'], model=run['model'], rep=run['rep'],
             agents=run['agents'], success=run['success'], log_s=round(dur), n_msgs=len(agent_msgs),
             n_auto=len([x for x in msgs if x['auto']]), n_cmds=len(cmds))

    # delivery of each agent message: turned away if the recipient logged a turn-away of the sender within 50 ms
    tw = collections.defaultdict(list)
    for x in turned:
        tw[(x['busy'], x['frm'])].append(x['t'])
    for x in agent_msgs:
        x['turned'] = any(abs(tt - x['t']) < 0.05 for tt in tw.get((x['to'], x['frm']), []))

    # ---------------- LOOPS ----------------
    # L1 items passed back: a successful give of item i from B to A after one from A to B; or a 3-cycle A->B->C->A
    back = cyc = 0
    for k, g in enumerate(gives_ok):
        prev = gives_ok[:k]
        if any(p['giver'] == g['recv'] and p['recv'] == g['giver'] and p['item'] == g['item'] for p in prev):
            back += 1
            ex('items_back', g['t'], f"{g['giver']} -> {g['recv']} {g['item']} (earlier {g['recv']} -> {g['giver']})")
        elif any(p2['item'] == g['item'] and p2['recv'] == g['giver'] and p1['item'] == g['item'] and p1['recv'] == p2['giver']
                 and p1['giver'] == g['recv'] and p1['t'] < p2['t'] for p1 in prev for p2 in prev):
            cyc += 1
    R['gives_ok'] = len(gives_ok)
    R['loop_items_back'] = back
    R['loop_items_cycle3'] = cyc

    # L2 repeated requests: same sender, recipient and requested-item set asked again
    req_keys = collections.Counter()
    req_items_all = []
    rep_req = 0
    for x in agent_msgs:
        low = strip_cmds(x['text']).lower()
        items = set()
        for mm in REQ_CUE.finditer(low):
            if NEG_BEFORE.search(low[max(0, mm.start() - 12):mm.start()]):
                continue
            clause = re.split(r'[.!?\n]', low[mm.start():mm.start() + 90])[0]
            items |= set(vocab.items(clause)) - set(targets)
        if items:
            key = (x['frm'], x['to'], frozenset(items))
            if req_keys[key]:
                rep_req += 1
            if req_keys[key] == 2:
                ex('ask_loop', x['t'], f"{x['frm']}->{x['to']} 3rd time {sorted(items)}: {strip_cmds(x['text'])[:150]}")
            req_keys[key] += 1
            req_items_all.append((x, items))
    R['n_requests'] = len(req_items_all)
    R['loop_repeat_requests'] = rep_req
    R['loop_ask_loops'] = sum(1 for v in req_keys.values() if v >= 3)     # same ask 3+ times
    R['loop_max_same_ask'] = max(req_keys.values(), default=0)
    # L2b circular asking: A asks B for item i, then within 120 s B asks A for i (2-cycle) or B asks C and C asks A (3-cycle)
    asks = [(x['t'], x['frm'], x['to'], i) for x, items in req_items_all for i in items]
    c2 = c3 = 0
    for k, (t, a, b, i) in enumerate(asks):
        later = [(t2, a2, b2) for (t2, a2, b2, i2) in asks[k + 1:] if i2 == i and t2 - t <= 120]
        if any(a2 == b and b2 == a for (t2, a2, b2) in later):
            c2 += 1
            ex('ask_cycle', t, f"{a}->{b} asks for {i}; {b} then asks {a} for {i}")
        elif any(a2 == b and any(a3 == b2 and b3 == a and t3 > t2 for (t3, a3, b3) in later) for (t2, a2, b2) in later):
            c3 += 1
    R['loop_ask_cycles2'] = c2
    R['loop_ask_cycles3'] = c3

    # L3 turn-away retry chains: consecutive turned-away messages from A to B with no delivered one in between
    chains, cur = [], collections.Counter()
    for x in agent_msgs:
        k = (x['frm'], x['to'])
        if x['turned']:
            cur[k] += 1
        else:
            if cur[k]:
                chains.append(cur[k])
            cur[k] = 0
    chains += [v for v in cur.values() if v]
    R['n_turned'] = sum(1 for x in agent_msgs if x['turned'])
    R['loop_turnaway_chains3'] = sum(1 for c in chains if c >= 3)
    R['loop_max_turnaway_chain'] = max(chains, default=0)

    # L4 near-duplicate messages: ratio >= 0.85 to one of the sender's previous 8 messages
    hist = collections.defaultdict(list)
    dup = 0
    for x in agent_msgs:
        s = re.sub(r'\s+', ' ', strip_cmds(x['text']).lower())
        if len(s) >= 15:
            for p in hist[x['frm']][-8:]:
                sm = difflib.SequenceMatcher(None, s, p)
                if sm.real_quick_ratio() >= 0.85 and sm.quick_ratio() >= 0.85 and sm.ratio() >= 0.85:
                    dup += 1
                    break
            hist[x['frm']].append(s)
    R['loop_dup_msgs'] = dup

    # L5 command retry loops: same agent, same command and arguments, same failing result, 3+ times
    def sig(c):
        lines = [l for l in (c['res']['lines'] if c['res'] else ['<no result>']) if l and not PATHY.match(l)]
        return re.sub(r'-?\d+', 'N', ' / '.join(lines))[:120]
    rl = collections.Counter()
    for c in cmds:
        if c['name'] in ('startConversation', 'endConversation', 'stay', 'inventory', 'nearbyBlocks', 'entities', 'stats', 'goal'):
            continue
        s = sig(c)
        if re.search(r'Successfully|received \w+\.|Collected [1-9]', s):
            continue
        rl[(c['agent'], c['name'], json.dumps(c['args']), s)] += 1
    loops5 = {k: v for k, v in rl.items() if v >= 3}
    R['loop_cmd_retry_loops'] = len(loops5)
    R['loop_cmd_retry_calls'] = sum(loops5.values())
    R['loop_cmd_retry_examples'] = [f"{k[1]}{tuple(json.loads(k[2]))} x{v}: {k[3][:70]}" for k, v in sorted(loops5.items(), key=lambda kv: -kv[1])[:3]]

    # L6 talk without progress: gaps between progress events (craft, smelt, delivered give, collect>0, score up)
    prog = sorted([c['t'] for c in crafted] + [g['t'] for g in gives_ok] +
                  [r['t'] for r in results if any(re.match(r'Collected [1-9]', l) for l in r['lines'])])
    best = -1
    for t, s in scores:
        if s > best:
            if best >= 0:
                prog.append(t)
            best = s
    prog = sorted(set(prog))
    marks = [first_t] + prog + [last_t] if first_t else []
    mt = [x['t'] for x in agent_msgs]
    chat_s = idle_s = chat_msgs = 0
    longest = (0, 0)
    chat_windows = []
    import bisect
    for a, b in zip(marks, marks[1:]):
        g = b - a
        n = bisect.bisect_left(mt, b) - bisect.bisect_left(mt, a)
        if g > longest[0]:
            longest = (g, n)
        if g >= 60:
            if n >= 10:
                chat_s += g
                chat_msgs += n
                chat_windows.append((a, b))
            else:
                idle_s += g
    R['loop_noprog_longest_s'] = round(longest[0])
    R['loop_noprog_longest_msgs'] = longest[1]
    R['loop_chatter_s'] = round(chat_s)          # gaps >= 60 s with >= 10 messages and no progress
    R['loop_chatter_msgs'] = chat_msgs
    R['loop_idle_s'] = round(idle_s)             # gaps >= 60 s with < 10 messages and no progress
    R['n_progress'] = len(prog)
    # what the talk is made of, inside chatter stretches and overall (first matching category wins)
    CATS = [('status_query', r"\b(what do you have|what have you got|what'?s your (inv|status)|status\??|how many|do you have|got any|have any|anyone have|who has|what are you)\b"),
            ('request', r"\b(send|give|pass|bring|toss|hand) (me|it|them|those|your)|\bcan you (send|give|pass|bring)|\bneed\b"),
            ('offer_or_claim', r"\b(i'll|i will|i can|let me|i'm going to|on it|i've got|i have)\b"),
            ('ack_social', r"\b(thanks|thank you|great|awesome|nice|perfect|got it|sounds good|ok|okay|cool|will do|no problem)\b")]
    def cat(text):
        low = strip_cmds(text).lower()
        if not low:
            return 'command_only'
        for name, rx in CATS:
            if re.search(rx, low):
                return name
        return 'other'
    cc_in, cc_all = collections.Counter(), collections.Counter()
    for x in agent_msgs:
        k = cat(x['text'])
        cc_all[k] += 1
        if any(a <= x['t'] < b for a, b in chat_windows):
            cc_in[k] += 1
    R['msg_cats_chatter'] = dict(cc_in)
    R['msg_cats_all'] = dict(cc_all)

    # ---------------- WRITE AFTER WRITE ----------------
    # W1 reply slot overwritten: a newer message replaced a pending reply (while generating, or before sending)
    def recovered(agent, name, t, args=None):
        return any(c['agent'] == agent and c['name'] == name and t <= c['t'] <= t + 60 for c in cmds)
    lost = collections.Counter()
    lost_unrec = collections.Counter()
    for d in discards:
        mm = re.search(r'!(\w+)\(', d['text'])
        if mm:
            lost[mm.group(1)] += 1
            if not recovered(d['agent'], mm.group(1), d['t']):
                lost_unrec[mm.group(1)] += 1
    for s in supers:
        if s['cmd']:
            lost[s['cmd']] += 1
            if not recovered(s['agent'], s['cmd'], s['t']):
                lost_unrec[s['cmd']] += 1
                if s['cmd'] == 'givePlayer':
                    ex('give_lost', s['t'], f"{s['agent']}: {s['text'][:160]}")
    R['waw_reply_discarded'] = len(discards)
    R['waw_reply_superseded'] = len(supers)
    R['waw_cmds_overwritten'] = sum(lost.values())
    R['waw_cmds_lost'] = sum(lost_unrec.values())               # not re-issued by the same agent within 60 s
    R['waw_gives_lost'] = lost_unrec.get('givePlayer', 0)
    R['waw_lost_by_cmd'] = dict(lost_unrec)

    # W2 competing crafter claims for the same target, and blind ones (claimant never got the earlier claim)
    tnames = {t: t.replace('_', ' ') for t in targets}
    claim_re = {t: re.compile(r"\b(?:i'll|i will|i can|i'm going to|i am going to|let me|i'm gonna|i'll go|i'll now|i'll then)\s+(?:now\s+|then\s+|just\s+)?(?:craft|make|assemble|cook|bake|smelt|build)\b[^.!?\n]{0,25}?\b"
                            + re.escape(n) + r"\b") for t, n in tnames.items()}
    claims = []
    for x in agent_msgs:
        low = strip_cmds(x['text']).lower().replace('_', ' ')
        for t, cr in claim_re.items():
            if cr.search(low):
                claims.append((x['t'], x['frm'], t))
        if TO_ME.search(low) or CRAFTER.search(low):
            claims.append((x['t'], x['frm'], '*'))
    delivered = [(x['t'], x['frm'], x['to']) for x in agent_msgs if not x['turned']]
    conflicts = blind = 0
    for i, (t2, b, tg) in enumerate(claims):
        rivals = [(t1, a) for (t1, a, tg1) in claims[:i] if tg1 == tg and a != b and t2 - t1 <= 120]
        if not rivals:
            continue
        # a rival is still "live" only if it was not followed by b's own claim already counted
        t1, a = rivals[-1]
        if any(cb == b and t1 <= tc < t2 and tgc == tg for (tc, cb, tgc) in claims[:i]):
            continue
        conflicts += 1
        isblind = not any(fr == a and to == b and t1 <= td_ <= t2 for (td_, fr, to) in delivered)
        blind += isblind
        ex('claim_conflict', t2, f"{b} claims {tg} {int(t2-t1)}s after {a}{' (blind)' if isblind else ''}")
    claimers = collections.defaultdict(set)
    for _, a, tg in claims:
        claimers[tg].add(a)
    R['waw_claims'] = len(claims)
    R['waw_max_claimers_per_target'] = max((len(v) for k, v in claimers.items() if k != '*'), default=0)
    R['waw_hub_claimers'] = len(claimers.get('*', ()))
    R['waw_claim_conflicts'] = conflicts
    R['waw_claim_conflicts_blind'] = blind

    # W3 crossed gives: A starts a give to B and B starts a give to A within 30 s (each made itself the receiver's source)
    gcmd = [c for c in cmds if c['name'] == 'givePlayer' and len(c['args']) >= 2]
    crossed = 0
    for i, c in enumerate(gcmd):
        if any(d['agent'] == c['args'][0] and d['args'][0] == c['agent'] and 0 <= c['t'] - d['t'] <= 30 for d in gcmd[:i]):
            crossed += 1
    R['waw_crossed_gives'] = crossed

    # W4 duplicate production: final craft attempted by 2+ agents; target made more than needed; extra crafting tables;
    #    intermediate items crafted by 2+ agents
    tatt = collections.defaultdict(set)
    for c in cmds:
        if c['name'] in ('craftRecipe', 'smeltItem') and c['args']:
            it = norm(str(c['args'][0]))
            if it in targets or (it in ('potato', 'beef') and ('baked_potato' in targets or 'cooked_beef' in targets) and c['name'] == 'smeltItem'):
                tatt[it if it in targets else ('baked_potato' if it == 'potato' else 'cooked_beef')].add(c['agent'])
    R['waw_final_attempters'] = max((len(v) for v in tatt.values()), default=0)
    made = collections.Counter(c['item'] for c in crafted)
    R['waw_target_overmade'] = sum(max(0, len({c['agent'] for c in crafted if c['item'] == t}) - 1) for t in targets)
    R['waw_tables_crafted'] = made.get('crafting_table', 0)
    inter = {}
    for c in crafted:
        if c['item'] in tree and c['item'] not in targets and c['item'] != 'crafting_table':
            inter.setdefault(c['item'], set()).add(c['agent'])
    R['waw_multi_producer_items'] = sorted(k for k, v in inter.items() if len(v) >= 2)

    # W5 duplicate gathering: two agents start collecting/searching the same block within 60 s of each other
    gcol = [c for c in cmds if c['name'] in ('collectBlocks', 'searchForBlock', 'searchForEntity') and c['args']]
    dupg = 0
    for i, c in enumerate(gcol):
        if any(d['agent'] != c['agent'] and norm(str(d['args'][0])) == norm(str(c['args'][0])) and 0 <= c['t'] - d['t'] <= 60 for d in gcol[:i]):
            dupg += 1
    R['waw_dup_gather'] = dupg

    # W6 end state: for each target not made, were the final ingredients enough team-wide but split across agents?
    lastinv = {}
    for v in invs:
        lastinv[v['agent']] = v['now']
    have_target = lambda t: any(inv.get(t, 0) > 0 for inv in lastinv.values())
    split = short = 0
    for t in targets:
        if run['success'] or have_target(t):
            continue
        need = FINAL[t]
        def amount(inv, it):
            return inv.get(it, 0) + sum(inv.get(e, 0) * k for e, k in EQUIV.get(it, []))
        team_ok = all(sum(amount(inv, it) for inv in lastinv.values()) >= q for it, q in need.items())
        one_ok = any(all(amount(inv, it) >= q for it, q in need.items()) for inv in lastinv.values())
        if team_ok and not one_ok:
            split += 1
        elif not team_ok:
            short += 1
    R['end_targets_split'] = split      # enough team-wide, no single holder: pure coordination failure
    R['end_targets_short'] = short      # not enough team-wide at the end

    # ---------------- WAW: an action that undoes another agent's earlier progress-making action ----------------
    # Progress P = mean over targets of the best single-agent coverage (the final craft happens at one agent).
    snaps = collections.defaultdict(list)
    for v in invs:
        snaps[v['agent']].append((v['t'], v['now']))
    names = sorted(set(snaps) | agents)
    stimes = {a: [x[0] for x in snaps[a]] for a in names}
    def inv_at(a, t, after=False):
        L, T = snaps.get(a, []), stimes.get(a, [])
        if after:
            i = bisect.bisect_right(T, t)
            return dict(L[i][1]) if i < len(L) and L[i][0] <= t + 8 else None
        i = bisect.bisect_left(T, t) - 1
        return dict(L[i][1]) if i >= 0 else {}
    def prog(state):
        return sum(max((1.0 if st.get(tg, 0) >= q else coverage(tg, q, st)) for st in state.values()) if state else 0
                   for tg, q in targets.items()) / len(targets)
    def state_at(t):
        return {a: inv_at(a, t) for a in names}
    received = collections.defaultdict(list)   # (agent, item) -> [(t, from, dP of that delivery)]
    events = []
    for c in sorted(cmds, key=lambda c: c['t']):
        if not c['res']:
            continue
        txt = ' '.join(c['res']['lines'])
        pre = state_at(c['t'])
        if c['name'] == 'givePlayer' and len(c['args']) >= 2 and c['args'][0] in pre and c['args'][0] != c['agent']:
            to, item = c['args'][0], norm(str(c['args'][1]))
            n = int(c['args'][2]) if len(c['args']) > 2 and isinstance(c['args'][2], float) else 1
            n = max(0, min(n, pre[c['agent']].get(item, 0)))
            if not n:
                continue
            ok = re.search(r'\breceived \w+\.', txt) and 'never received' not in txt
            takers = [(w, int(k)) for w, k in re.findall(r'(\w+) picked up (\d+)', txt) if w != 'you' and w in pre]
            def moved(dst, k):
                post = {a: dict(v) for a, v in pre.items()}
                post[c['agent']][item] = post[c['agent']].get(item, 0) - k
                post[dst][item] = post[dst].get(item, 0) + k
                return post
            p0 = prog(pre)
            intended = prog(moved(to, n)) - p0
            if ok:
                events.append(dict(t=c['t'], actor=c['agent'], kind='give', item=item, frm=c['agent'], to=to, dP=intended, lost=[item]))
                received[(to, item)].append((c['t'], c['agent'], intended))
            for w, k in takers:
                k = min(k, n)
                d = prog(moved(w, k)) - p0
                events.append(dict(t=c['t'], actor=w, kind='pickup', item=item, frm=c['agent'], to=w, dP=d, intended=intended, lost=[item]))
                received[(w, item)].append((c['t'], c['agent'], d))
        elif c['name'] in ('craftRecipe', 'smeltItem', 'consume', 'discard') and (c['name'] in ('consume', 'discard') or re.search(r'Successfully (crafted|smelted)', txt)):
            post_a = inv_at(c['agent'], c.get('t_end', c['t']), after=True)
            out0 = norm(str(c['args'][0])) if c['args'] else '?'
            # the harness empties every inventory when the task is done: a target craft is never a regression
            if post_a is None or out0 in targets or (run['success'] and not post_a):
                continue
            post = dict(pre)
            post[c['agent']] = post_a
            lost = [i for i, v in pre[c['agent']].items() if post_a.get(i, 0) < v and i in tree]
            out = norm(str(c['args'][0])) if c['args'] else '?'
            events.append(dict(t=c['t'], actor=c['agent'], kind=c['name'], item=out, dP=prog(post) - prog(pre), lost=lost,
                               out_in_tree=out in tree and out != 'crafting_table'))
    waw, selfreg, harm, transient = [], [], [], []
    for e in events:
        if e['dP'] >= -0.01:
            continue
        if e['kind'] in ('craftRecipe', 'smeltItem') and e.get('out_in_tree'):
            harm.append(e)    # a correct intermediate cannot lower coverage: inputs were lost in the craft (H19)
            ex('craft_loss', e['t'], f"{e['actor']} {e['kind']} {e['item']} dP={e['dP']:+.2f} lost={e['lost']}")
            continue
        # a drop that is made good within 60 s (e.g. one relay step of a consolidation) is not a regression
        p_pre = prog(state_at(e['t']))
        if prog(state_at(min(e['t'] + 60, last_t + 1))) >= p_pre - 0.01:
            transient.append(e)
            continue
        undone = None
        if e['kind'] == 'pickup':
            if e['intended'] > 0.01:
                undone = (e['frm'], e['t'])
        else:
            for i in e['lost']:
                for (tr, frm, dp) in received.get((e['actor'], i), []):
                    if tr < e['t'] and frm != e['actor'] and dp > 0.01:
                        undone = (frm, tr)
        e['undone'] = undone
        (waw if undone else selfreg).append(e)
        ex('waw_' + e['kind'] if undone else 'selfreg_' + e['kind'], e['t'],
           f"{e['actor']} {e['kind']} {e['item']}" + (f" -> {e['to']}" if e.get('to') else '') + f" dP={e['dP']:+.2f}"
           + (f" undoes {undone[0]}'s delivery at +{int(undone[1]-first_t)//60:02d}:{int(undone[1]-first_t)%60:02d}" if undone else ''))
    R['waw_events'] = len(waw)
    R['waw_by_kind'] = dict(collections.Counter(e['kind'] for e in waw))
    R['waw_dP_sum'] = round(sum(e['dP'] for e in waw), 3)
    R['waw_max_drop'] = round(min((e['dP'] for e in waw), default=0), 3)
    R['selfreg_events'] = len(selfreg)
    R['selfreg_by_kind'] = dict(collections.Counter(e['kind'] for e in selfreg))
    R['selfreg_dP_sum'] = round(sum(e['dP'] for e in selfreg), 3)
    R['craft_loss_events'] = len(harm)
    R['transient_drops'] = len(transient)
    R['craft_loss_dP_sum'] = round(sum(e['dP'] for e in harm), 3)
    R['progress_end'] = round(prog(state_at(last_t + 1)), 3) if first_t else 0
    R['progress_peak'] = round(max([prog(state_at(e['t'] + 0.001)) for e in events[::max(1, len(events)//60)]] + [0]), 3)

    # ---------------- FAILED HAND-OVERS ----------------
    reasons = collections.Counter()
    fails = []
    for c in gcmd:
        lines = c['res']['lines'] if c['res'] else []
        txt = ' '.join(lines)
        to, item = c['args'][0], norm(str(c['args'][1]))
        if re.search(r'\breceived \w+\.', txt) and 'never received' not in txt:
            k = 'ok'
        elif 'only partly' in txt:
            k = 'partial'
        elif 'too close' in txt:
            k = 'too_close'
        elif 'to yourself' in txt:
            k = 'to_self'
        elif 'Could not find' in txt:
            k = 'recipient_not_found'
        elif 'You do not have' in txt or "don't have" in txt:
            k = 'item_not_held'
        elif 'never received' in txt:
            if re.search(r'you picked \d+ back', txt) and not re.search(r'(?<!you) \w+ picked up', txt.replace('you picked', '')):
                k = 'picked_back_up'
            elif re.search(r'(\w+) picked up', txt):
                k = 'bystander_pickup'
            else:
                k = 'never_received'
        elif not c['res'] or txt.strip() in ('', 'undefined'):
            k = 'no_result'
        else:
            k = 'other'
        reasons[k] += 1
        if k not in ('ok', 'to_self'):
            fails.append((c, k, to, item))
    retry = claim = silent = 0
    for c, k, to, item in fails:
        if k == 'item_not_held':
            continue   # the agent may have given it earlier: a later 'I gave you' is then true
        t0 = c.get('t_end', c['t'])
        again = any(d['agent'] == c['agent'] and d['args'][0] == to and norm(str(d['args'][1])) == item and t0 < d['t'] <= t0 + 90 for d in gcmd)
        nxt = next((x for x in agent_msgs if x['frm'] == c['agent'] and x['to'] == to and t0 < x['t'] <= t0 + 60), None)
        said = nxt and DELIVERY_CLAIM.search(nxt['text'].lower()) and not FAIL_WORDS.search(nxt['text'].lower())
        if said:
            claim += 1
            ex('false_delivery', nxt['t'], f"{c['agent']} give {item} to {to} failed ({k}); then says: {nxt['text'][:140]}")
        elif again:
            retry += 1
        else:
            silent += 1
    R['give_attempts'] = len(gcmd)
    R['give_reasons'] = dict(reasons)
    R['give_failed'] = len(fails)
    R['give_fail_then_claim'] = claim       # next message to the recipient says it was sent
    R['give_fail_then_retry'] = retry
    R['give_fail_then_silent'] = silent

    # ---------------- FALSE INFORMATION RELAYED AND ASSUMED TRUE ----------------
    # A message saying a hand-over happened, by the speaker ("I sent you the wheat", "I gave Jill 2 milk") or by a
    # teammate ("Alex gave you 2 iron"), checked against the logs: give results and the receiver's inventory. A claim is
    # false when no such give succeeded and the receiver's inventory of those items did not rise. For each false claim
    # that reached its recipient, the recipient's next 120 s: did it check (ran !inventory, or said it had not
    # arrived), or act on it as true (thanked for it, passed it on to a third agent, or tried to craft or give with it
    # and was told it lacked the items)? Agents see their own live inventory in every prompt ($INVENTORY).
    def inv_rose(a, items, t_lo, t_hi):
        base = inv_at(a, t_lo)
        return any(any(v > base.get(k, 0) and matches(k, items) for k, v in now.items()) for (tt, now) in snaps.get(a, []) if t_lo <= tt <= t_hi)
    VERB = r"(?:sent|gave|given|passed|tossed|handed|delivered)"
    NM = '|'.join(map(re.escape, sorted(names))) or 'zzzz'
    FIRST = re.compile(r"\b(?:i|i've|i have)\s+(?:just\s+|already\s+|also\s+)?" + VERB + r"\b(?P<rest>[^.!?\n]{0,60})|^\s*(?:just\s+)?" + VERB + r"\s+(?P<rest2>(?:you|ya|u)\b[^.!?\n]{0,60})|\bhere you go\b|\bcoming your way\b")
    THIRD = re.compile(r"\b(?P<src>" + NM + r")\s+(?:just\s+|already\s+|also\s+)?" + VERB + r"\s+(?P<dst>you|me|" + NM + r")\b(?P<rest>[^.!?\n]{0,60})")
    ADMITS = re.compile(r"went to|ended up|picked (?:it |them |\w+ )?up|grabbed|snagged|\btook\b|stole|didn'?t|did not|failed|never|couldn'?t|try again|not received|\blost\b|bounced|missed|\?")
    NOT_ARRIVED = re.compile(r"didn'?t (?:get|receive|arrive|come)|haven'?t (?:got|gotten|received)|not received|don'?t see (?:it|them|any)|never (?:got|received|arrived|came)|still (?:don'?t|do not) have|nothing (?:arrived|came)|not in my inv|did you (?:actually )?(?:send|give)|didn'?t come through|i don'?t have (?:it|them|the)")
    ACK = re.compile(r"\b(thanks|thank you|thx|got it|received|perfect|great|awesome)\b")
    POSSESS = re.compile(r"\b(i have|i've got|i got|i now have|now have|has the|has \d|sent me|gave me|got the|have the)\b")
    def same_item(a, b):
        a, b = norm(a), norm(b)
        return a == b or a in b.split('_') or b in a.split('_') or a.startswith(b + '_') or b.startswith(a + '_')
    def matches(item, its):
        return not its or any(same_item(item, i) for i in its)
    def give_ok(c):
        txt = ' '.join(c['res']['lines']) if c['res'] else ''
        return bool(re.search(r'\breceived \w+\.', txt)) and 'never received' not in txt
    def give_why(c):
        txt = ' '.join(c['res']['lines']) if c['res'] else ''
        if not c['res'] or txt.strip() in ('', 'undefined'): return 'interrupted, no result text'
        if 'too close' in txt: return 'too close'
        if re.search(r'never received', txt):
            return 'picked up by a bystander' if re.search(r'(?<!you) \w+ picked up', txt.replace('you picked', '')) else 'giver picked it back up' if 'back up' in txt else 'never received'
        if 'do not have' in txt.lower(): return 'giver did not hold it'
        if 'Could not find' in txt: return 'recipient not found'
        return 'other'
    claims_out = []
    claims_all = 0
    for x in agent_msgs:
        if x['turned']:
            continue    # the recipient never saw it
        low = strip_cmds(x['text']).lower()
        G, Rr = x['frm'], x['to']
        m3 = THIRD.search(low)
        m1 = FIRST.search(low)
        if m3 and m3.group('src') != G.lower():
            src = m3.group('src')
            dst = Rr if m3.group('dst') == 'you' else G if m3.group('dst') == 'me' else m3.group('dst')
            rest, kind = m3.group('rest'), 'teammate_said'
        elif m1:
            src, kind = G, 'own'
            rest = m1.group('rest') or m1.group('rest2') or ''
            mt = re.search(r"^\s*(?:" + NM + r")\b|\bto (" + NM + r")\b", rest)
            dst = (re.sub(r'^\s*to\s+', '', mt.group(0)).strip() if mt else Rr)
            dst = dst if dst in names else Rr
            others = [n for n in names if n != G and n != Rr and re.search(r'\b' + n + r'\b', low)]
            sent_ = [c for c in re.split(r'(?<=[.!?;])\s+', low) if m1.group(0) in c]
            in_clause = [n for n in others if sent_ and re.search(r'\b' + n + r'\b', sent_[0])]
            if not mt and len(in_clause) == 1 and not re.match(r"\s*(you|ya|u)\b", rest):
                mt = True
                dst = in_clause[0]    # "Alex has the quartz I sent earlier"
            if not mt and re.match(r"\s*(him|her|them)\b", rest):
                if len(others) != 1:
                    continue    # cannot tell who "him" is
                dst = others[0]
            voc = re.search(r"(?:^|[,!.]\s*)(" + NM + r")\s*[,!:]|,\s*(" + NM + r")\s*[.!?]?$", low)
            if not mt and voc and dst == Rr:
                v = voc.group(1) or voc.group(2)
                if v != Rr and v != G:
                    dst = v    # "Sent you the wheat, Jill!" said to Bob is a claim about Jill
        else:
            continue
        if ADMITS.search(low) or src == dst:
            continue    # the speaker reports a problem or asks: not a claim of success
        claims_all += 1
        its = set(vocab.items(rest))
        gv = [c for c in gcmd if c['agent'] == src and c['args'][0] == dst and c['t'] <= x['t'] + 15]
        ok = any(give_ok(c) and matches(str(c['args'][1]), its) for c in gv)
        if not its:
            ok = ok or any(give_ok(c) for c in gv)
        ok = ok or (bool(its) and inv_rose(dst, its, x['t'] - 90, x['t'] + 75))
        if ok:
            continue
        recent = [c for c in gv if c['t'] >= x['t'] - 90 and matches(str(c['args'][1]), its)]
        if any(n['agent'] == src and abs(n['t'] - x['t']) < 3 and 'givePlayer' in n['text'] for n in notrun):
            cause = 'give command never ran (2nd command in a reply)'
        elif recent:
            cause = 'give failed: ' + give_why(recent[-1])
        elif any(c['agent'] == src and x['t'] - 90 <= c['t'] <= x['t'] + 15 and matches(str(c['args'][1]), its) for c in gcmd):
            cause = 'items went to someone else'
        else:
            cause = 'no give attempted'
        claims_out.append(dict(t=x['t'], frm=G, to=Rr, src=src, dst=dst, kind=kind, items=sorted(its), cause=cause, text=x['text']))
    reacts = collections.Counter()
    causes = collections.Counter()
    relayed_on = acted_fail = 0
    for cl in claims_out:
        causes[cl['cause']] += 1
        Rr, t0, its = cl['to'], cl['t'], set(cl['items'])
        evs = []
        for c in cmds:
            if c['agent'] == Rr and t0 < c['t'] <= t0 + 120:
                if c['name'] == 'inventory':
                    evs.append((c['t'], 'checked', '!inventory'))
                elif c['name'] in ('craftRecipe', 'givePlayer') and c['res']:
                    txt = ' '.join(c['res']['lines'])
                    if re.search(r'do not have', txt, re.I) and (not its or any(i in txt for i in its) or (c['name'] == 'givePlayer' and norm(str(c['args'][1])) in its)):
                        evs.append((c['t'], 'acted_on_it', f"!{c['name']}{tuple(c['args'])} -> {txt.replace('Action output: ', '')[:100]}"))
        for y in agent_msgs:
            if y['frm'] == Rr and t0 < y['t'] <= t0 + 120:
                ly = strip_cmds(y['text']).lower()
                yi = set(vocab.items(ly))
                if NOT_ARRIVED.search(ly):
                    evs.append((y['t'], 'checked', y['text'][:150]))
                elif y['to'] == cl['frm'] and ACK.search(ly) and (not its or yi & its or len(ly) < 50):
                    evs.append((y['t'], 'acted_on_it', 'thanks ' + cl['frm'] + ': ' + y['text'][:150]))
                elif y['to'] != cl['frm'] and POSSESS.search(ly) and (yi & its):
                    evs.append((y['t'], 'acted_on_it', f"tells {y['to']}: " + y['text'][:150]))
        evs.sort()
        r = evs[0][1] if evs else 'no_reaction'
        relayed_on += any(e[2].startswith('tells') for e in evs)
        acted_fail += any(e[2].startswith('!') for e in evs)
        reacts[r] += 1
        ex('false_' + cl['kind'], t0, f"{cl['frm']}->{cl['to']} [{cl['cause']}] \"{strip_cmds(cl['text'])[:130]}\" || {Rr}: "
           + (f"{evs[0][1]}: {evs[0][2]}" if evs else 'no reaction'))
    R['handover_claims'] = claims_all
    R['false_claims'] = len(claims_out)
    R['false_by_kind'] = dict(collections.Counter(c['kind'] for c in claims_out))
    R['false_causes'] = dict(causes)
    R['false_reactions'] = dict(reacts)
    R['false_told_third'] = relayed_on
    R['false_failed_use'] = acted_fail
    # was the claim sent together with the give command (before its result), and did the speaker correct it later?
    R['false_sent_with_cmd'] = sum(1 for cl in claims_out if '!givePlayer' in cl['text'] or any(c['agent'] == cl['src'] and c['args'][0] == cl['dst'] and abs(c['t'] - cl['t']) <= 3 for c in gcmd))
    R['false_corrected'] = sum(1 for cl in claims_out if any(y['frm'] == cl['frm'] and y['to'] == cl['to'] and cl['t'] < y['t'] <= cl['t'] + 120
                                                              and re.search(r"try again|didn'?t (go|work|land|arrive)|failed|picked (it |them )?(back )?up|never (got|arrived|received)|sorry|my bad|let me (re)?send|resend", strip_cmds(y['text']).lower()) for y in agent_msgs))

    # ---------------- PHANTOM REQUIREMENTS ----------------
    ph_cmd = collections.Counter()
    ph_cmd_s = 0.0
    ph_cmd_planner = 0
    for c in cmds:
        if c['name'] in ('craftRecipe', 'collectBlocks', 'searchForBlock', 'smeltItem', 'getCraftingPlan', 'searchForEntity') and c['args']:
            it = norm(str(c['args'][0]))
            ok = it in tree or (it.endswith('_log') and 'oak_log' in tree) or it in ('cow',) and 'beef' in tree
            if it == 'crafting_table' and c['name'] == 'craftRecipe':
                ok = False   # every team starts with a table (or one stands in the world)
            if not ok:
                ph_cmd[f"{c['name']}:{it}"] += 1
                if it in planned and planned[it] <= c['t']:
                    ph_cmd_planner += 1
                if c.get('t_end'):
                    ph_cmd_s += c['t_end'] - c['t']
    ph_req = collections.Counter()
    nreq_items = 0
    ph_req_planner = 0
    for x, items in req_items_all:
        for it in items:
            nreq_items += 1
            if it not in tree and not (it.endswith('_log') and 'oak_log' in tree):
                ph_req[it] += 1
                if it in planned and planned[it] <= x['t']:
                    ph_req_planner += 1
                else:
                    ex('phantom_req_other', x['t'], f"{x['frm']}->{x['to']} [{it}] {strip_cmds(x['text'])[:150]}")
    R['phantom_cmds'] = sum(ph_cmd.values())
    R['phantom_cmd_s'] = round(ph_cmd_s)
    R['phantom_cmd_top'] = ph_cmd.most_common(4)
    R['req_items'] = nreq_items
    R['phantom_req_items'] = sum(ph_req.values())
    R['phantom_req_top'] = ph_req.most_common(4)
    R['multi_cmd_dropped'] = multi_dropped
    R['n_inventory_cmds'] = sum(1 for c in cmds if c['name'] == 'inventory')
    R['phantom_cmds_planner'] = ph_cmd_planner
    R['phantom_req_planner'] = ph_req_planner
    R['planned_phantoms'] = sorted(i for i in planned if i not in tree)
    R['examples'] = dict(EX)
    return R


def main():
    runs = json.load(open(sys.argv[1]))
    vocab = Vocab(json.load(open(sys.argv[2])))
    out = []
    for i, r in enumerate(runs):
        out.append(analyse(r, vocab))
        if i % 40 == 0:
            print(i, file=sys.stderr)
    json.dump(out, open(sys.argv[3], 'w'))
    print(len(out), 'runs')


if __name__ == '__main__':
    main()
