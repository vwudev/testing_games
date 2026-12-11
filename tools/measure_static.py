#!/usr/bin/env python3
"""Measure the 24 files not referenced by atlas.js.
 (a) 11 packed *_atlas_01.webp: verify every region pixel-matches its source sheet.
 (b) 13 static sheets: segment sprites (alpha components), compute 2.5D ground anchors.
 2.5D rules (heuristic, flagged): anchor_y = bbox bottom (ground contact); anchor_x = centre of the opaque
 extent of the bottom 8% band (footprint); footprint_w = that band width; ysort_key = anchor_y;
 ground-layer if flat (h/w<0.55) -> anchor = bbox centre, drawn below y-sorted objects."""
import json, os, glob
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); AS = os.path.join(ROOT, 'assets')
def rgba(p): return np.asarray(Image.open(p).convert('RGBA'))
out = dict(composites=[], sheets=[])
# (a) composites
for jp in sorted(glob.glob(AS + '/*/*_atlas_01.json')):
    j = json.load(open(jp)); cat = j['category']; at = rgba(os.path.join(os.path.dirname(jp), j['atlas_file']))
    rec = dict(file=f"{cat}/{j['atlas_file']}", size=[at.shape[1], at.shape[0]], atlas_json_size=[j['atlas_width'], j['atlas_height']], regions=[])
    for r in j['regions']:
        src = rgba(os.path.join(AS, r['asset'])); x, y, w, h = r['x'], r['y'], r['width'], r['height']
        crop = at[y:y+h, x:x+w]; ok_dim = crop.shape[:2] == src.shape[:2]
        # compare where source alpha > 0 (RGB under alpha 0 is not meaningful)
        if ok_dim:
            alpha_exact = bool((crop[:, :, 3] == src[:, :, 3]).all()); vis = src[:, :, 3] > 8
            d = np.abs(crop.astype(int) - src.astype(int))[:, :, :3][vis]
            rgb_mean = round(float(d.mean()), 2); rgb_max = int(d.max())
        else: alpha_exact = False; rgb_mean = rgb_max = None
        exact = bool(ok_dim and alpha_exact and rgb_mean < 8)  # geometry+alpha exact, colour within lossy-WebP tolerance
        diff = rgb_mean
        ax = r.get('anchor') or {}
        rec['regions'].append(dict(asset=r['asset'], xywh=[x, y, w, h], exact_match=exact, alpha_exact=alpha_exact, rgb_mean_diff=rgb_mean, rgb_max_diff=rgb_max,
                                   anchor=[ax.get('x'), ax.get('y')], frame_layout=r.get('frame_layout')))
    rec['dims_match_json'] = rec['size'] == rec['atlas_json_size']
    # regions inside atlas bounds & no overlap
    rs = [tuple(g['xywh']) for g in rec['regions']]
    rec['out_of_bounds'] = [i for i, (x, y, w, h) in enumerate(rs) if x < 0 or y < 0 or x+w > rec['size'][0] or y+h > rec['size'][1]]
    ov = []
    for i in range(len(rs)):
        for k in range(i+1, len(rs)):
            a, b = rs[i], rs[k]
            if a[0] < b[0]+b[2] and b[0] < a[0]+a[2] and a[1] < b[1]+b[3] and b[1] < a[1]+a[3]: ov.append((i, k))
    rec['overlaps'] = ov; out['composites'].append(rec)
# (b) sheets
import re
atlas = json.load(open('/tmp/atlas.json')); used = set(e['src'] for e in atlas['anims'].values()) | set(e['src'] for e in atlas['stills'].values())
sheets = []
for p in sorted(glob.glob(AS + '/*/*.webp')):
    rel = os.path.relpath(p, AS)
    if rel.endswith('_atlas_01.webp') or rel in used: continue
    sheets.append(rel)
for rel in sheets:
    a = rgba(os.path.join(AS, rel))[:, :, 3]; H, W = a.shape; m = a > 8
    lab, n = ndimage.label(ndimage.binary_dilation(m, iterations=3))
    comps = []; objs = ndimage.find_objects(lab)
    for idx, sl in enumerate(objs, 1):
        sub = m[sl] & (lab[sl] == idx); area = int(sub.sum())
        if area < 64: continue
        ys, xs = np.where(sub); x0, y0 = sl[1].start + int(xs.min()), sl[0].start + int(ys.min())
        x1, y1 = sl[1].start + int(xs.max()) + 1, sl[0].start + int(ys.max()) + 1
        w, h = x1-x0, y1-y0
        band = sub[max(0, ys.max()-max(2, int(.08*h))):ys.max()+1]; bx = np.where(band.any(axis=0))[0]
        bxl, bxr = sl[1].start + int(bx.min()), sl[1].start + int(bx.max()) + 1
        flat = h / w < 0.55
        if flat: anchor = [round((x0+x1)/2, 1), round((y0+y1)/2, 1)]
        else: anchor = [round((bxl+bxr)/2, 1), y1]
        comps.append(dict(bbox=[x0, y0, w, h], area=area, anchor=anchor, footprint_w=bxr-bxl, layer='ground' if flat else 'y_sorted',
                          touches_sheet_edge=bool(x0 <= 0 or y0 <= 0 or x1 >= W or y1 >= H), opaque_ratio=round(area/(w*h), 3)))
    comps.sort(key=lambda c: (c['bbox'][1]//80, c['bbox'][0]))
    tiny = int(sum(1 for sl in objs if int(m[sl].sum()) < 64))
    out['sheets'].append(dict(file=rel, size=[W, H], sprites=len(comps), tiny_artifacts=tiny,
                              edge_touching=sum(c['touches_sheet_edge'] for c in comps),
                              ground=sum(c['layer'] == 'ground' for c in comps), components=comps))
json.dump(out, open(os.path.join(ROOT, 'reports', 'static_measurements.json'), 'w'), indent=1)
print('composites', len(out['composites']), 'sheets', len(out['sheets']))
for c in out['composites']:
    print(c['file'], 'dims_ok' if c['dims_match_json'] else 'DIMS_BAD', 'regions', len(c['regions']), 'exact', sum(r['exact_match'] for r in c['regions']), 'oob', c['out_of_bounds'], 'overlap', c['overlaps'])
for s in out['sheets']: print(s['file'], s['size'], 'sprites', s['sprites'], 'ground', s['ground'], 'tiny', s['tiny_artifacts'], 'edge', s['edge_touching'])
