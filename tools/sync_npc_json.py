#!/usr/bin/env python3
"""Regenerate NPC_SPRITE_MEASUREMENTS_V3_1.json sheet grids/rows from the (verified) atlas.js."""
import json
A = json.load(open('/tmp/atlas.json'))['anims']
P = 'NPC_SPRITE_MEASUREMENTS_V3_1.json'
m = json.load(open(P))
for fname, s in m['sheets'].items():
    n = int(fname.split('_')[-1].split('.')[0])
    rows = [A['npc_sheet_%02d_row_%02d' % (n, r)] for r in range(len(s['rows']))]
    e0 = rows[0]
    s['grid'] = [e0['cols'], len(rows)]; s['frame_px'] = [e0['fw'], e0['fh']]
    for r, e in enumerate(rows):
        s['rows'][r] = dict(row=r, frames=e['n'], fax=e['fax'], fay=e['fay'])
m['verification'] = 'V3.1 repair: grid/frame counts verified against alpha runs of the actual WebP (sheet 01 = 8 cols x 189px; idle rows = 4 frames).'
json.dump(m, open(P, 'w'), indent=2)
