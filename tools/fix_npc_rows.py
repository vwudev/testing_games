#!/usr/bin/env python3
"""Repair npc_sheet_NN_row_RR entries in assets/atlas.js from measured pixel data.
 - sheet 01: true pitch 189px x 8 cols (was declared 9 x 168); pivots recomputed.
 - all sheets: idle rows hold 4 real frames (was 8/9); fax/fay truncated to match."""
import re, numpy as np
from PIL import Image
P = 'assets/atlas.js'
src = open(P).read()
IDLE = {1: range(8, 15), 2: range(8, 15), 3: range(8, 15), 4: range(6, 11), 5: range(8, 15), 6: range(8, 15), 7: range(6, 11)}
def fmt(v): return ('%g' % v)
def runs_in_row(a, y0, fh, W):
    cols = (a[y0:y0+fh] > 8).any(axis=0); runs = []; s = None; gap = 0
    for x, v in enumerate(cols):
        if v:
            if s is None: s = x
            last = x; gap = 0
        elif s is not None:
            gap += 1
            if gap >= 3: runs.append((s, last+1)); s = None
    if s is not None: runs.append((s, last+1))
    return runs
def pivot(a, x0, y0, fw, fh):
    m = a[y0:y0+fh, x0:x0+fw] > 24
    if not m.any(): return None
    ys, xs = np.where(m); top, bot = ys.min(), ys.max(); sel = ys >= bot - 0.1*(bot-top)
    return round(float(xs[sel].mean()), 1), int(bot)
changed = []
def sub_row(n, r):
    global src
    pat = re.compile(r"(  npc_sheet_%02d_row_%02d:\{)([^\n]*?)(\}),?\n" % (n, r))
    m = pat.search(src); assert m, (n, r)
    body = m.group(2)
    fw = int(re.search(r'fw:(\d+)', body).group(1)); fh = int(re.search(r'fh:(\d+)', body).group(1))
    fax = [float(x) for x in re.search(r'fax:\[([^\]]*)\]', body).group(1).split(',')]
    fay = [float(x) for x in re.search(r'fay:\[([^\]]*)\]', body).group(1).split(',')]
    cols = int(re.search(r'cols:(\d+)', body).group(1)); nn = int(re.search(r'\bn:(\d+)', body).group(1))
    ax = float(re.search(r'\bax:([\d.]+)', body).group(1))
    if n == 1:
        a = np.asarray(Image.open('assets/npc/npc_character_sheet_01.webp').convert('RGBA'))[:, :, 3]
        fw, cols, ax = 189, 8, 94.5
        nn = 4 if r in IDLE[1] else 8
        fax = []; fay = []
        for i in range(nn):
            p = pivot(a, i*fw, r*fh, fw, fh); fax.append(p[0]); fay.append(p[1])
    elif r in IDLE[n]:
        nn = 4; fax = fax[:4]; fay = fay[:4]
    else:
        return
    body = re.sub(r'fw:\d+', 'fw:%d' % fw, body, 1); body = re.sub(r'cols:\d+', 'cols:%d' % cols, body, 1)
    body = re.sub(r'\bn:\d+', 'n:%d' % nn, body, 1); body = re.sub(r'\bax:[\d.]+', 'ax:%s' % fmt(ax), body, 1)
    body = re.sub(r'fax:\[[^\]]*\]', 'fax:[%s]' % ','.join(fmt(v) for v in fax), body, 1)
    body = re.sub(r'fay:\[[^\]]*\]', 'fay:[%s]' % ','.join(fmt(v) for v in fay), body, 1)
    src = src[:m.start()] + m.group(1) + body + '},\n' + src[m.end():]
    changed.append((n, r, nn))
rows = {1: 16, 2: 16, 3: 16, 4: 12, 5: 16, 6: 16, 7: 12}
for n, R in rows.items():
    for r in range(R): sub_row(n, r)
open(P, 'w').write(src)
print(len(changed), 'rows rewritten')
