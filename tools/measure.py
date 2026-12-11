#!/usr/bin/env python3
"""Phase 1: measure every WebP and cross-check every atlas.js entry against pixel data."""
import json, os, sys
import numpy as np
from PIL import Image
try:
    from scipy import ndimage
except Exception:
    ndimage = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/atlas.json'))
cache = {}
def alpha(src):
    if src not in cache:
        im = Image.open(os.path.join(ROOT, 'assets', src)).convert('RGBA')
        cache[src] = np.asarray(im)[:, :, 3]
    return cache[src]
THR = 8
# ---- per-file
files = []
for d, _, fs in sorted(os.walk(os.path.join(ROOT, 'assets'))):
    for f in sorted(fs):
        if not f.endswith('.webp'): continue
        p = os.path.join(d, f); rel = os.path.relpath(p, os.path.join(ROOT, 'assets'))
        a = alpha(rel); m = a > THR
        ys, xs = np.where(m)
        rec = dict(file=rel, w=a.shape[1], h=a.shape[0], alpha_occupancy=round(float(m.mean()), 4),
                   has_transparency=bool((a < 255).any()),
                   bbox=[int(xs.min()), int(ys.min()), int(xs.max())+1, int(ys.max())+1] if len(xs) else None)
        if ndimage is not None and m.mean() < 0.95:
            lab, n = ndimage.label(ndimage.binary_dilation(m, iterations=2))
            sizes = ndimage.sum(m, lab, range(1, n+1))
            rec['components'] = int(n); rec['components_ge_64px'] = int((sizes >= 64).sum())
            rec['tiny_artifacts_lt_16px'] = int((sizes < 16).sum())
        files.append(rec)
# ---- per-entry
def frame_rects(e):
    if 'frames' in e:
        return [(int(f[0]), int(f[1]), int(f[2]), int(f[3]), f[4], f[5]) for f in e['frames']]
    cols = e['cols']; fw = e['fw']; fh = e['fh']; r0 = e.get('row0', 0)
    out = []
    for i in range(e['n']):
        x = (i % cols) * fw; y = (r0 + i // cols) * fh
        fax = e['fax'][i] if e.get('fax') else e.get('ax'); fay = e['fay'][i] if e.get('fay') else e.get('ay')
        out.append((x, y, fw, fh, fax, fay))
    return out
entries = []; issues = []
for id_, e in A['anims'].items():
    a = alpha(e['src']); H, W = a.shape; rects = frame_rects(e)
    valid = 0; per = []; 
    for i, (x, y, w, h, ax, ay) in enumerate(rects):
        if x < 0 or y < 0 or x+w > W or y+h > H:
            per.append(dict(i=i, oob=True)); issues.append(dict(id=id_, kind='OUT_OF_BOUNDS', frame=i)); continue
        m = a[y:y+h, x:x+w] > THR
        occ = float(m.mean())
        if m.any():
            ys, xs = np.where(m); bb = [int(xs.min()), int(ys.min()), int(xs.max())+1, int(ys.max())+1]
        else: bb = None
        empty = (bb is None) or occ < 0.002
        valid += 0 if empty else 1
        rec = dict(i=i, occ=round(occ, 4), bbox=bb, empty=empty, anchor=[ax, ay])
        if bb and ax is not None:
            rec['foot_dx'] = round(float(ax) - (bb[0]+bb[2])/2, 1); rec['foot_dy'] = round(float(ay) - bb[3], 1)
        if bb and ay is not None and (ay < bb[1] or ay > bb[3] + 0.25*h):
            issues.append(dict(id=id_, kind='ANCHOR_OUTSIDE_SPRITE', frame=i, anchor=[ax, ay], bbox=bb))
        if empty: issues.append(dict(id=id_, kind='EMPTY_FRAME', frame=i))
        per.append(rec)
    declared = e['n']
    if valid != declared: issues.append(dict(id=id_, kind='VALID_COUNT_MISMATCH', declared=declared, valid=valid))
    if e.get('fax') and len(e['fax']) != declared: issues.append(dict(id=id_, kind='FAX_LEN', declared=declared, got=len(e['fax'])))
    if e.get('fay') and len(e['fay']) != declared: issues.append(dict(id=id_, kind='FAY_LEN', declared=declared, got=len(e['fay'])))
    if 'frames' in e and len(e['frames']) != declared: issues.append(dict(id=id_, kind='FRAMES_LEN', declared=declared, got=len(e['frames'])))
    entries.append(dict(id=id_, src=e['src'], mode=e.get('mode'), row0=e.get('row0'), cols=e.get('cols'), declared_n=declared,
                        valid_n=valid, explicit_frames='frames' in e, frames=per))
for id_, e in A['stills'].items():
    a = alpha(e['src']); H, W = a.shape
    x, y, w, h = e['sx'], e['sy'], e['sw'], e['sh']
    if x < 0 or y < 0 or x+w > W or y+h > H: issues.append(dict(id=id_, kind='STILL_OOB')); continue
    if not (a[y:y+h, x:x+w] > THR).any(): issues.append(dict(id=id_, kind='STILL_EMPTY'))
json.dump(dict(files=files, entries=entries, issues=issues), open(os.path.join(ROOT, 'reports', 'measurement_raw.json'), 'w'))
import collections
print('files', len(files), 'anim entries', len(entries), 'stills', len(A['stills']))
c = collections.Counter(i['kind'] for i in issues); print(dict(c))
