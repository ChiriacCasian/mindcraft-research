#!/usr/bin/env python3
"""Figures for the failure mode "Disobeying tool instructions" (research/project/analysis/failure_modes.md, section 4).

  python3 tool_instructions_figures.py research/profiling/tool_instructions_out.json research/project/analysis/figures

Writes tool_instr_choice.svg, tool_instr_outcomes.svg, tool_instr_accuracy.svg and tool_instr_runs.svg (same hand-drawn SVG style as the other
figures in that folder). PNGs: rendered at 2x with headless Chrome, see render() at the bottom.
"""
import json, os, subprocess, sys

FONT = "-apple-system, 'Helvetica Neue', Helvetica, Arial, sans-serif"
TP, TS, GRID, SURF = '#191919', '#666666', '#e7e7e7', '#ffffff'
BLUE, ORANGE, AQUA, YELLOW, GRAY = '#257de0', '#f47230', '#00b894', '#f2a600', '#b4b9c1'
INK = {BLUE: '#ffffff', ORANGE: '#ffffff', AQUA: '#ffffff', YELLOW: '#0b0b0b', GRAY: '#0b0b0b'}   # label inside a fill


def head(W, H, title, sub):
    return [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="{FONT}">',
            f'<rect width="{W}" height="{H}" fill="{SURF}"/>',
            f'<text x="24" y="30" font-size="17" font-weight="600" fill="{TP}">{title}</text>',
            f'<text x="24" y="52" font-size="12.5" fill="{TS}">{sub}</text>']


def legend(o, items, x, y):
    for lab, col in items:
        o.append(f'<rect x="{x}" y="{y}" width="12" height="12" rx="3" fill="{col}"/><text x="{x + 18}" y="{y + 10.5}" font-size="12.5" fill="{TP}">{lab}</text>')
        x += 18 + len(lab) * 6.6 + 22
    return x


def hbar_segments(o, x0, y, h, width, segs):
    """100% stacked horizontal bar. segs: [(fraction, colour)]. 2 px surface gaps; 4 px rounded outer end."""
    x = x0
    live = [(f, c) for f, c in segs if f > 0]
    for i, (f, c) in enumerate(live):
        w = width * f
        draw = max(0.0, w - (2 if i < len(live) - 1 else 0))
        if i == len(live) - 1 and draw > 4:   # rounded data end
            r = 4
            o.append(f'<path d="M{x:.1f},{y} h{draw - r:.1f} a{r},{r} 0 0 1 {r},{r} v{h - 2 * r} a{r},{r} 0 0 1 -{r},{r} h-{draw - r:.1f} z" fill="{c}"/>')
        else:
            o.append(f'<rect x="{x:.1f}" y="{y}" width="{draw:.1f}" height="{h}" fill="{c}"/>')
        lab = f'{f * 100:.0f}%'
        if draw > len(lab) * 7 + 8:
            o.append(f'<text x="{x + draw / 2:.1f}" y="{y + h / 2 + 4.5}" font-size="12" font-weight="600" fill="{INK[c]}" text-anchor="middle">{lab}</text>')
        x += w


def fig_choice(D, out):
    per, other = D['per_model'], D['other_tasks']
    order = sorted(per, key=lambda m: per[m]['placeHere_share'])
    W, H = 720, 384
    o = head(W, H, 'Which command each model used to place blueprint blocks',
             'Build tasks (flower, church), 6 agents, 16 runs. !placeHere’s own description: “Do NOT use to build structures”.')
    legend(o, [('!newAction (writes code that places blocks)', BLUE), ('!placeHere (one block where the agent stands)', ORANGE)], 24, 68)
    X0, BW, top, row = 150, 340, 118, 52
    o.append(f'<text x="{X0}" y="{top - 12}" font-size="11.5" fill="{TS}">Share of block-placing commands in build tasks</text>')
    o.append(f'<text x="{X0 + BW + 24}" y="{top - 12}" font-size="11.5" fill="{TS}">!placeHere in cooking/crafting</text>')
    for i, m in enumerate(order):
        a = per[m]; y = top + i * row; n = a['placeHere'] + a['newAction']
        o.append(f'<text x="24" y="{y + 11}" font-size="13" font-weight="600" fill="{TP}">{m}</text>')
        o.append(f'<text x="24" y="{y + 27}" font-size="11.5" fill="{TS}">{n:,} commands</text>')
        hbar_segments(o, X0, y, 24, BW, [(a['newAction'] / n, BLUE), (a['placeHere'] / n, ORANGE)])
        ph = f"{a['placeHere']:,} × !placeHere"
        o.append(f'<text x="{X0}" y="{y + 40}" font-size="11" fill="{TS}">{a["newAction"]:,} × !newAction, {ph}</text>')
        ot = other.get(m, {})
        o.append(f'<text x="{X0 + BW + 24}" y="{y + 16}" font-size="12.5" fill="{TP}">{ot.get("placeHere", 0)} uses in {ot.get("runs", 0)} runs</text>')
    y = top + len(order) * row + 8
    o.append(f'<line x1="24" x2="{W - 24}" y1="{y}" y2="{y}" stroke="{GRID}"/>')
    o.append(f'<text x="24" y="{y + 20}" font-size="11.5" fill="{TS}">Right column: the 272 cooking/crafting runs, where one-block use (a crafting table, a furnace) is the intended use.</text>')
    o.append(f'<text x="24" y="{y + 38}" font-size="11.5" fill="{TS}">Build runs: hard3x6-20261216 and hard3x6-combined-20261216 (code 8e3a1cbc59dd), one run per task, model and condition.</text>')
    o.append('</svg>')
    open(out, 'w').write('\n'.join(o))


def fig_outcomes(D, out):
    per = D['per_model']
    rows = [m for m in ('Haiku', 'Grok', 'DeepSeek') if m in per]
    tot = {}
    for m in per:
        for k, v in per[m]['outcome'].items():
            tot[k] = tot.get(k, 0) + v
    data = [(m, per[m]['outcome'], per[m]['placeHere']) for m in rows] + [('All models', tot, sum(per[m]['placeHere'] for m in per))]
    W, H = 720, 372
    o = head(W, H, 'What a !placeHere call produced in build tasks',
             'Every executed !placeHere in the 16 build runs, by what ended up in the world. GPT-6-luna made only 4 (in “All models”).')
    keys = [('correct', 'Right block, right cell', BLUE), ('empty_cell', 'Block in a cell meant to stay empty', ORANGE),
            ('wrong_block', 'Wrong block for that cell', AQUA), ('outside_area', 'Outside the build', YELLOW), ('nothing', 'Nothing placed', GRAY)]
    legend(o, [(k[1], k[2]) for k in keys[:3]], 24, 68)
    legend(o, [(k[1], k[2]) for k in keys[3:]], 24, 88)
    X0, BW, top, row = 160, 520, 128, 50
    for i, (m, oc, n) in enumerate(data):
        y = top + i * row + (10 if m == 'All models' else 0)
        if m == 'All models':
            o.append(f'<line x1="24" x2="{W - 24}" y1="{y - 12}" y2="{y - 12}" stroke="{GRID}"/>')
        o.append(f'<text x="24" y="{y + 11}" font-size="13" font-weight="600" fill="{TP}">{m}</text>')
        o.append(f'<text x="24" y="{y + 27}" font-size="11.5" fill="{TS}">{n:,} calls</text>')
        hbar_segments(o, X0, y, 24, BW, [(oc.get(k, 0) / n, c) for k, _, c in keys])
    y = top + len(data) * row + 22
    removed, kept = tot.get('empty_cell_removed_later', 0), tot.get('empty_cell_never_removed', 0)
    o.append(f'<text x="24" y="{y}" font-size="11.5" fill="{TS}">Of the {removed + kept} blocks placed in cells meant to stay empty, {removed} were removed later (extra work) and {kept} were still there at the end.</text>')
    o.append(f'<text x="24" y="{y + 18}" font-size="11.5" fill="{TS}">“Nothing placed”: no material, placement failed or interrupted. “Outside the build”: placed, but not in the blueprint grid.</text>')
    o.append('</svg>')
    open(out, 'w').write('\n'.join(o))


def fig_accuracy(D, out):
    per = D['per_model']
    order = ['GPT-6-luna', 'Haiku', 'Grok', 'DeepSeek']
    W, H = 720, 400
    o = head(W, H, 'Share of placed blueprint blocks that were correct, by command',
             'Same models, same 16 build runs. Blocks placed inside the blueprint grid; a correct block matches the blueprint.')
    legend(o, [('!newAction (code)', BLUE), ('!placeHere', ORANGE)], 60, 68)
    PL, PR, PT, PB = 60, 696, 104, 312
    ph = PB - PT
    for v in (0, 25, 50, 75, 100):
        y = PB - ph * v / 100
        o.append(f'<line x1="{PL}" x2="{PR}" y1="{y:.1f}" y2="{y:.1f}" stroke="{GRID}" stroke-width="1"/><text x="{PL - 8}" y="{y + 4:.1f}" font-size="11.5" fill="{TS}" text-anchor="end">{v}%</text>')
    gw = (PR - PL) / len(order); bw = 24
    for i, m in enumerate(order):
        a = per[m]; cx = PL + gw * i + gw / 2
        for j, (k, col) in enumerate((('newAction', BLUE), ('placeHere', ORANGE))):
            x = cx - bw - 3 + j * (bw + 6)
            n = a['placed'].get(k, 0); c = a['correct'].get(k, 0)
            if n < 20:
                o.append(f'<text x="{x + bw / 2:.1f}" y="{PB - 8}" font-size="11" fill="{TS}" text-anchor="middle">{n}</text>')
                o.append(f'<text x="{x + bw / 2:.1f}" y="{PB - 22}" font-size="11" fill="{TS}" text-anchor="middle">only</text>')
                continue
            v = c / n; h = ph * v; y = PB - h; r = 4
            o.append(f'<path d="M{x:.1f},{PB} v-{h - r:.1f} a{r},{r} 0 0 1 {r},-{r} h{bw - 2 * r} a{r},{r} 0 0 1 {r},{r} v{h - r:.1f} z" fill="{col}"/>')
            o.append(f'<text x="{x + bw / 2:.1f}" y="{y - 6:.1f}" font-size="12" font-weight="600" fill="{TP}" text-anchor="middle">{v * 100:.0f}%</text>')
        o.append(f'<text x="{cx:.1f}" y="{PB + 20}" font-size="13" fill="{TP}" text-anchor="middle">{m}</text>')
        o.append(f'<text x="{cx:.1f}" y="{PB + 37}" font-size="11.5" fill="{TS}" text-anchor="middle">{a["placed"].get("newAction", 0):,} / {a["placed"].get("placeHere", 0):,} blocks</text>')
    o.append(f'<text x="24" y="{H - 30}" font-size="11.5" fill="{TS}">Under each model: blueprint blocks placed with !newAction / with !placeHere. GPT-6-luna’s 3 are too few for a share.</text>')
    o.append(f'<text x="24" y="{H - 13}" font-size="11.5" fill="{TS}">Runs: hard3x6-20261216 and hard3x6-combined-20261216 (code 8e3a1cbc59dd). Script: research/profiling/tool_instructions.py.</text>')
    o.append('</svg>')
    open(out, 'w').write('\n'.join(o))


def fig_runs(D, out):
    """Final score vs share of block-placing commands that were !placeHere, one point per run, flower and church panels."""
    runs, sp = D['per_run'], D['spearman_placeHere_share_vs_score']
    W, H = 720, 420
    o = head(W, H, 'Final score vs how often a run used !placeHere',
             'One point per build run (16); a line joins each model\u2019s two runs. Filled: baseline; open: combined condition.')
    short = {'GPT-6-luna': 'GPT', 'Haiku': 'Haiku', 'Grok': 'Grok', 'DeepSeek': 'DeepSeek'}
    panels = [('flower', 'Flower (551 blocks)', 60), ('church', 'Church (337 blocks)', 395)]
    PW, PT, PB, Y0, Y1 = 290, 104, 330, 30, 100
    for task, title, PL in panels:
        o.append(f'<text x="{PL}" y="{PT - 14}" font-size="13.5" font-weight="600" fill="{TP}">{title}</text>')
        for v in range(30, 101, 10):
            y = PB - (PB - PT) * (v - Y0) / (Y1 - Y0)
            o.append(f'<line x1="{PL}" x2="{PL + PW}" y1="{y:.1f}" y2="{y:.1f}" stroke="{GRID}"/><text x="{PL - 6}" y="{y + 4:.1f}" font-size="11" fill="{TS}" text-anchor="end">{v}</text>')
        for v in (0, 25, 50, 75, 100):
            x = PL + PW * v / 100
            o.append(f'<text x="{x:.1f}" y="{PB + 16}" font-size="11" fill="{TS}" text-anchor="middle">{v}%</text>')
        boxes = []
        pts = []
        for r in runs:
            if r['task'] != task:
                continue
            n = r['placeHere'] + r['newAction']
            pts.append((PL + PW * r['placeHere'] / max(1, n), PB - (PB - PT) * (r['score'] - Y0) / (Y1 - Y0), r))
        # each model's two runs (baseline, combined) joined by a thin line and named once
        pboxes = [(x - 9, y - 9, x + 9, y + 9) for x, y, _ in pts]
        models = sorted({r['model'] for _, _, r in pts}, key=lambda m: min(x for x, _, r in pts if r['model'] == m))
        for m in models:
            pair = [(x, y, r) for x, y, r in pts if r['model'] == m]
            if len(pair) == 2:
                o.append(f'<line x1="{pair[0][0]:.1f}" y1="{pair[0][1]:.1f}" x2="{pair[1][0]:.1f}" y2="{pair[1][1]:.1f}" stroke="{GRAY}" stroke-width="1.5"/>')
        for x, y, r in pts:
            fill = BLUE if r['condition'] == 'baseline' else SURF
            o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5" fill="{fill}" stroke="{BLUE}" stroke-width="2"/>')
        for m in models:
            lab = short[m]; lw = len(lab) * 6.4
            def overlap(bx):
                return sum(max(0, min(bx[2], q[2]) - max(bx[0], q[0])) * max(0, min(bx[3], q[3]) - max(bx[1], q[1])) for q in boxes + pboxes)
            best = None
            for x, y, r in sorted([q for q in pts if q[2]['model'] == m], key=lambda q: q[2]['condition'] != 'baseline'):
                for dx, dy, anchor in ((10, 4, 'start'), (-10, 4, 'end'), (0, -11, 'middle'), (0, 20, 'middle')):
                    bx0 = x + dx - (lw if anchor == 'end' else lw / 2 if anchor == 'middle' else 0)
                    bx = (bx0, y + dy - 10, bx0 + lw, y + dy + 2)
                    if bx[0] < PL + 2 or bx[2] > PL + PW + 45:
                        continue
                    cost = overlap(bx)
                    if best is None or cost < best[0]:
                        best = (cost, x + dx, y + dy, anchor, bx)
            _, lx, ly, anchor, bx = best
            boxes.append(bx)
            o.append(f'<text x="{lx:.1f}" y="{ly:.1f}" font-size="11.5" font-weight="600" fill="{TP}" text-anchor="{anchor}">{lab}</text>')
        s_ = sp[task]
        o.append(f'<text x="{PL}" y="{PB + 38}" font-size="12" fill="{TP}">Spearman ρ = {s_["rho"]:.2f}, exact p = {s_["p"]:.4f}'.rstrip('0') + '</text>')
    o.append(f'<text x="{W / 2}" y="{PB + 58}" font-size="11.5" fill="{TS}" text-anchor="middle">x: share of block-placing commands that were !placeHere (the rest are !newAction). y: final score (% of blueprint correct).</text>')
    o.append(f'<text x="24" y="{H - 14}" font-size="11.5" fill="{TS}">Each model’s two runs sit together, so this does not separate tool choice from model ability; see the same-model comparison.</text>')
    o.append('</svg>')
    open(out, 'w').write('\n'.join(o))


CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'


def render(svg):
    """PNG at 2x next to the SVG, with headless Chrome."""
    import re
    s = open(svg).read()
    m = re.search(r'width="(\d+)" height="(\d+)"', s)
    assert m
    w, h = m.groups()
    png = svg[:-4] + '.png'
    subprocess.run([CHROME, '--headless', '--disable-gpu', '--hide-scrollbars', f'--window-size={w},{h}',
                    '--force-device-scale-factor=2', f'--screenshot={os.path.abspath(png)}', 'file://' + os.path.abspath(svg)],
                   check=True, capture_output=True)


if __name__ == '__main__':
    D = json.load(open(sys.argv[1])); outdir = sys.argv[2]
    for name, fn in (('tool_instr_choice', fig_choice), ('tool_instr_outcomes', fig_outcomes), ('tool_instr_accuracy', fig_accuracy), ('tool_instr_runs', fig_runs)):
        p = os.path.join(outdir, name + '.svg'); fn(D, p); render(p); print('wrote', p, 'and .png')
