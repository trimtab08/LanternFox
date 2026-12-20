# Cuts the scenery sheets (ref/sanctuary/decorN_src.png) into the small props scattered over the lands and embeds them in
# src/03l_newdecor.js (NEW_DECOR). Each prop is fitted into the game's 80 x 80 scenery box with its base at 62% of the height.
import base64, io, json, os, sys
from PIL import Image
import numpy as np
from scipy import ndimage
PLAN = {   # sheet: (rows, [keys in reading order])
  1: (3, ['deadbush', 'cactus', 'bones', 'sandrock', 'charstump', 'emberrock', 'ashpile', 'frozentree', 'icerock', 'snowdrift', 'crystal', 'saltrock']),
  2: (3, ['bloombush', 'bloomcactus', 'flowerpatch', 'mossrock', 'sproutstump', 'thawtree', 'vinecrystal', 'deadcap', 'livecap', 'greybloom', 'candybloom', 'deadcoil', 'livecoil', 'deadspire', 'livespire']),
}
TALL = {'cactus', 'bloomcactus', 'frozentree', 'thawtree', 'deadspire', 'livespire', 'deadcoil', 'livecoil', 'crystal', 'vinecrystal'}
S, RES = 80, 2
out = {}
for n, (nrows, keys) in PLAN.items():
    path = f'ref/sanctuary/decor{n}_src.png'
    if not os.path.exists(path): continue
    im = Image.open(path).convert('RGBA'); A = np.array(im)
    mask = ndimage.binary_closing(A[:, :, 3] > 110, iterations=4)   # solid paint only, so soft shadows that touch don't join two props
    lab, cnt = ndimage.label(mask)
    sizes = ndimage.sum(mask, lab, range(1, cnt + 1))
    comps = []
    for i, s in enumerate(sizes):
        if s < 2500: continue
        ys, xs = np.where(lab == i + 1); comps.append([ys.min(), xs.min(), xs.max(), ys.max(), i + 1])
    if len(comps) != len(keys): sys.exit(f'decor sheet {n}: found {len(comps)} props, expected {len(keys)}: ' + str([(c[1], c[0]) for c in comps]))
    comps.sort(key=lambda c: (c[0] + c[3]) / 2); per = len(keys) // nrows; ordered = []
    for r in range(nrows): ordered += sorted(comps[r * per:(r + 1) * per], key=lambda c: c[1])
    for (y0, x0, x1, y1, li), key in zip(ordered, keys):
        keep = ndimage.binary_dilation(lab == li, iterations=12) & ~ndimage.binary_dilation((lab > 0) & (lab != li), iterations=3)   # its own soft edge and shadow, not a neighbour's
        P = A.copy(); P[:, :, 3] = np.where(keep, P[:, :, 3], 0); P[:, :, 3][P[:, :, 3] < 10] = 0
        ys, xs = np.where(P[:, :, 3] > 24); crop = Image.fromarray(P).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
        maxw, maxh = 72, (58 if key in TALL else 46)
        k = min(maxw / crop.width, maxh / crop.height); w, h = crop.width * k, crop.height * k
        cv = Image.new('RGBA', (S * RES, S * RES), (0, 0, 0, 0))
        spr = crop.resize((max(1, round(w * RES)), max(1, round(h * RES))), Image.LANCZOS)
        base = S * 0.62 + 5   # the prop's foot sits a little below the anchor, like the drawn ones
        cv.alpha_composite(spr, (round((S - w) / 2 * RES), round((base - h) * RES)))
        buf = io.BytesIO(); cv.save(buf, 'WEBP', quality=86, method=6)
        out[key] = 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode(); cv.save(f'ref/sanctuary/decor_{key}.png')
        print(n, key, spr.size, len(buf.getvalue()))
open('src/03l_newdecor.js', 'w').write("// painted scenery props for the lands, by ref/sanctuary/make_decor.py; each is the game's 80 x 80 scenery box at 2x\nconst NEW_DECOR = " + json.dumps(out, separators=(',', ':')) + ";\n")
print('props', len(out))
