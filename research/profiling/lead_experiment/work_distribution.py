"""Figure: who does the work, per agent, baseline vs team lead (research/project/analysis/figures/lead_work_distribution.svg).
Mean per run of results (crafts/smelts + items handed over that arrived), commands (no conversation commands; !stay
apart) and messages sent (no automatic replies), per agent name. jill is the lead in every lead run.
    node runs_for.mjs exp_runs.json <baseline and lead batches...>
    python3 work_distribution.py exp_runs.json research/project/analysis/figures/lead_work_distribution.svg
Render a PNG with headless Chrome at --force-device-scale-factor=2 --window-size=1140,654."""
import json, re, sys, collections
sys.path.insert(0, '/Users/user/IdeaProjects/mindcraft/research/profiling')
import failure_analysis as fa

ALL_NAMES = ['andy', 'jill', 'bob', 'alex', 'kate', 'sam']
NAMES = ALL_NAMES

def aggregate(runs):
    A = collections.defaultdict(collections.Counter); N = collections.Counter()
    for r in runs:
        key = f"{r['model']}|{'lead' if 'lead' in r['batch'] else 'base'}"; N[key] += 1
        for raw in open(r['dir'] + '/agents.log', errors='replace'):
            m = fa.LINE.match(raw.rstrip('\n'))
            if not m: continue
            who, txt = m.group(2), m.group(3)
            if who == 'main':
                mm = re.match(r'(\w+) sending message to (\w+)( \(auto\))?: (.*)$', txt)
                if mm and not mm.group(3): A[key][(mm.group(1), 'msg')] += 1
                continue
            if txt.startswith(('Successfully crafted', 'Successfully smelted')): A[key][(who, 'craft')] += 1
            mm = re.match(r'(\w+) received (\w+)\.$', txt)
            if mm and mm.group(1) != who: A[key][(who, 'give')] += 1
            mm = re.search(r'^Agent executed: (!\w+)', txt)
            if mm and mm.group(1) not in ('!startConversation', '!endConversation'):
                A[key][(who, 'wait' if mm.group(1) == '!stay' else 'act')] += 1
    return {k: {a: {x: c[(a, x)] / N[k] for x in ('craft', 'give', 'act', 'wait', 'msg')} for a in NAMES} for k, c in A.items()}

def draw(D, out):
    FONT = "-apple-system, 'Helvetica Neue', Helvetica, Arial, sans-serif"
    TP, TS, GRID = '#191919', '#666666', '#e7e7e7'
    COL = {'craft': '#257de0', 'give': '#f47230', 'act': '#008a17', 'wait': '#b4b9c1', 'msg': '#ee7fac'}
    MODELS = [('haiku', 'Haiku'), ('gpt-luna', 'GPT-6-luna'), ('deepseek', 'DeepSeek')]
    COLS = [('Results', ['craft', 'give']), ('Commands', ['act', 'wait']), ('Messages sent', ['msg'])]
    mx = [max(sum(D[f'{m}|{c}'][a][k] for k in segs) for m, _ in MODELS for c in ('base', 'lead') for a in NAMES) for _, segs in COLS]
    W, LBL, BW, GAPC, ROW, TOPH = 1140, 74, 104, 46, 19, 128
    blockW = LBL + 3 * BW + 3 * GAPC; X0 = [24, W - 24 - blockW]; MH = ROW * len(NAMES) + 46; H = TOPH + MH * 3 + 46
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="{FONT}"><rect width="{W}" height="{H}" fill="#fff"/>',
         f'<text x="24" y="30" font-size="17" font-weight="600" fill="{TP}">Who does the work, per agent: baseline vs team lead</text>',
         f'<text x="24" y="51" font-size="12.5" fill="{TS}">{len(NAMES)}-agent crafting runs, mean per run per model and condition. In the lead runs jill is the lead.</text>']
    lx = 24
    for k, lab in [('craft', 'crafts and smelts'), ('give', 'items handed over'), ('act', 'commands'), ('wait', 'waiting (!stay)'), ('msg', 'messages sent')]:
        o.append(f'<rect x="{lx}" y="66" width="11" height="11" rx="2.5" fill="{COL[k]}"/><text x="{lx + 16}" y="76" font-size="12" fill="{TP}">{lab}</text>'); lx += 16 + len(lab) * 6.3 + 20
    for ci, cond in enumerate(('Baseline', 'Team lead (jill)')):
        o.append(f'<text x="{X0[ci]}" y="104" font-size="13.5" font-weight="600" fill="{TP}">{cond}</text>')
        for j, (title, _) in enumerate(COLS):
            o.append(f'<text x="{X0[ci] + LBL + j * (BW + GAPC)}" y="{TOPH - 6}" font-size="11.5" fill="{TS}">{title}</text>')
    o.append(f'<line x1="{X0[1] - 14}" x2="{X0[1] - 14}" y1="90" y2="{TOPH + MH * 3 - 4}" stroke="{GRID}"/>')
    y = TOPH + 4
    for m, name in MODELS:
        o.append(f'<line x1="24" x2="{W - 24}" y1="{y}" y2="{y}" stroke="{GRID}"/><text x="24" y="{y + 19}" font-size="13" font-weight="600" fill="{TP}">{name}</text>')
        for ci, cond in enumerate(('base', 'lead')):
            d = D[f'{m}|{cond}']
            for ri, a in enumerate(NAMES):
                ry = y + 30 + ri * ROW; lead = cond == 'lead' and a == 'jill'
                o.append(f'<text x="{X0[ci]}" y="{ry + 10.5}" font-size="12" font-weight="{600 if lead else 400}" fill="{TP}">{a}{" (lead)" if lead else ""}</text>')
                for j, ((_, segs), M) in enumerate(zip(COLS, mx)):
                    x = cx = X0[ci] + LBL + j * (BW + GAPC); parts = [(BW * d[a][k] / M, COL[k]) for k in segs if d[a][k] > 0]
                    for i, (w, c) in enumerate(parts):
                        r = min(4, w) if i == len(parts) - 1 else 0
                        o.append(f'<path d="M{cx:.1f},{ry} L{cx + w - r:.1f},{ry} Q{cx + w:.1f},{ry} {cx + w:.1f},{ry + r} L{cx + w:.1f},{ry + 12 - r} Q{cx + w:.1f},{ry + 12} {cx + w - r:.1f},{ry + 12} L{cx:.1f},{ry + 12} Z" fill="{c}"/>')
                        cx += w + (2 if i < len(parts) - 1 else 0)
                    o.append(f'<text x="{cx + 5:.1f}" y="{ry + 10}" font-size="11" fill="{TP}">{sum(d[a][k] for k in segs):.1f}</text>')
        y += MH
    o.append(f'<text x="24" y="{H - 16}" font-size="11.5" fill="{TS}">Results = crafts and smelts plus items handed over that arrived. Commands exclude conversation commands. One scale per column across all panels.</text></svg>')
    open(out, 'w').write('\n'.join(o))

if __name__ == '__main__':
    # optional third argument: team size (3 or 6, default 6); only runs of that size are used
    n = int(sys.argv[3]) if len(sys.argv) > 3 else 6
    NAMES = ALL_NAMES[:n]
    draw(aggregate([r for r in json.load(open(sys.argv[1])) if r['agents'] == n]), sys.argv[2])
