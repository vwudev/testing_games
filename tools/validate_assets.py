#!/usr/bin/env python3
import json
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
INDEX=ROOT/'assets/metadata/index.json'
index=json.loads(INDEX.read_text(encoding='utf-8'))
errors=[]; count=0
for atlas_id,rel in index['atlases'].items():
    path=(INDEX.parent/rel).resolve()
    if not path.exists(): errors.append(f'Missing atlas manifest: {path}'); continue
    meta=json.loads(path.read_text(encoding='utf-8'))
    if atlas_id=='static':
        for cat,entry in meta.items():
            image=(path.parent/entry['image']).resolve()
            if not image.exists(): errors.append(f'Missing static atlas image: {image}')
        continue
    for name,clip in meta['animations'].items():
        image=(path.parent/clip['src']).resolve()
        if not image.exists(): errors.append(f'Missing sheet {atlas_id}/{name}: {image}'); continue
        with Image.open(image) as im:
            if clip['frameCount'] > clip['columns']*clip['rows']:
                errors.append(f'Frame count exceeds grid: {atlas_id}/{name}')
        count+=1
if errors:
    print('\\n'.join(errors)); raise SystemExit(1)
print(f'OK: {count} animation clips and all atlas image paths validated.')
