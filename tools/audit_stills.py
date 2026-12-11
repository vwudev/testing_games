#!/usr/bin/env python3
"""2.5D audit of atlas stills: compare declared anchor (ax,ay) with measured ground contact."""
import json, os, collections
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = json.load(open('/tmp/atlas.json'))['stills']; cache = {}
res = []; 
for id_, e in A.items():
    if e['src'] not in cache: cache[e['src']] = np.asarray(Image.open(os.path.join(ROOT, 'assets', e['src'])).convert('RGBA'))[:, :, 3]
    a = cache[e['src']]; sx, sy, sw, sh = e['sx'], e['sy'], e['sw'], e['sh']
    m = a[sy:sy+sh, sx:sx+sw] > 8
    if not m.any(): res.append(dict(id=id_, kind='EMPTY')); continue
    ys, xs = np.where(m); x0, x1, y0, y1 = xs.min(), xs.max()+1, ys.min(), ys.max()+1
    band = m[max(0, y1-max(2, int(.08*(y1-y0)))):y1]; bx = np.where(band.any(axis=0))[0]
    mx = (bx.min()+bx.max()+1)/2; my = y1
    flat = (y1-y0)/(x1-x0) < 0.55
    if flat: mx, my = (x0+x1)/2, (y0+y1)/2
    res.append(dict(id=id_, src=e['src'], crop=[sx, sy, sw, sh], tight=[int(x0), int(y0), int(x1-x0), int(y1-y0)],
                    pad=[int(x0), int(y0), int(sw-x1), int(sh-y1)], declared=[e['ax'], e['ay']], measured=[round(float(mx), 1), round(float(my), 1)],
                    dx=round(e['ax']-float(mx), 1), dy=round(e['ay']-float(my), 1), flat=bool(flat), scale=e.get('scale')))
json.dump(res, open(os.path.join(ROOT, 'reports', 'stills_audit.json'), 'w'), indent=1)
c = collections.Counter()
for r in res:
    if r.get('kind') == 'EMPTY': c['empty'] += 1; continue
    c['loose_crop(pad>6px any side)'] += int(max(r['pad']) > 6)
    c['anchor_dy>6px'] += int(abs(r['dy']) > 6); c['anchor_dx>6px'] += int(abs(r['dx']) > 6)
print(len(res), dict(c))
byp = collections.defaultdict(list)
for r in res:
    if r.get('kind') != 'EMPTY' and (abs(r['dy']) > 6 or abs(r['dx']) > 6): byp[r['id'].rsplit('_', 1)[0]].append((r['id'], r['dx'], r['dy']))
for k, v in list(byp.items())[:25]: print(k, len(v), v[:2])
