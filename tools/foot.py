import numpy as np
from PIL import Image
def foot(a, x0, y0, fw, fh, thr=24):
    m = a[y0:y0+fh, x0:x0+fw] > thr
    if not m.any(): return None
    ys, xs = np.where(m); bot = ys.max()
    band = m[max(0, bot-10):bot+1]
    bx = np.where(band.any(axis=0))[0]
    return round(float((bx.min()+bx.max()+1)/2), 1), int(bot+1)
