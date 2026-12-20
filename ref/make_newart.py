# Cuts the ChatGPT asset sheets (ref/sanctuary/sheetN_src.png) into game sprites and embeds them in src/03j_newart.js.
# Each sheet is a 3 x 2 grid of isolated pieces on a transparent background; PLAN lists them in reading order as
# (sprite key, height in world units, how far the art's base sits above its bottom edge).
import base64, io, json, os, sys
from PIL import Image
import numpy as np
from scipy import ndimage
PLAN = {
  1: [('hub.heart2', 330, 6), ('piece.treehouse', 212, 8), ('piece.cottage', 196, 8), ('piece.bower', 134, 8), ('piece.lantern', 122, 8), ('piece.oak', 168, 8)],
  2: [('hub.heart0', 236, 6), ('hub.heart1', 292, 6), ('piece.burrow', 104, 8), ('piece.ring', 96, 8), ('piece.stagstone', 136, 8), ('piece.pine', 172, 8)],
  3: [('piece.oasis', 152, 8), ('piece.hearth', 92, 8), ('piece.tidepool', 92, 8), ('piece.teacup', 150, 8), ('piece.pod', 164, 8), ('piece.geode', 146, 8)],
  4: [('hub.den', 96, 6), ('hub.well', 96, 6), ('hub.path', 128, 6), ('hub.board', 92, 6), ('hub.stone', 94, 6), ('hub.picnic', 100, 6)],
  5: [('hub.glowstump', 92, 6), ('hub.seedbox', 84, 6), ('hub.seedcart', 100, 6), ('hub.scarecrow', 100, 6), ('hub.barrel', 56, 6), ('hub.stump', 40, 6)],
}
RES = 2
out = {}
for n in sorted(PLAN):
    path = f'ref/sanctuary/sheet{n}_src.png'
    if not os.path.exists(path): continue
    im = Image.open(path).convert('RGBA'); A = np.array(im)
    mask = ndimage.binary_closing(A[:, :, 3] > 20, iterations=6)
    lab, cnt = ndimage.label(mask)
    sizes = ndimage.sum(mask, lab, range(1, cnt + 1))
    comps = []
    for i, s in enumerate(sizes):
        if s < 3000: continue
        ys, xs = np.where(lab == i + 1); comps.append([ys.min(), xs.min(), xs.max(), ys.max(), i + 1])
    if len(comps) != len(PLAN[n]): sys.exit(f'sheet {n}: found {len(comps)} pieces, expected {len(PLAN[n])}')
    comps.sort(key=lambda c: (c[0] + c[3]) / 2); rows = [sorted(comps[:3], key=lambda c: c[1]), sorted(comps[3:], key=lambda c: c[1])]
    for (y0, x0, x1, y1, li), (key, H, b) in zip(rows[0] + rows[1], PLAN[n]):
        keep = ndimage.binary_dilation(lab == li, iterations=4)
        P = A.copy(); P[:, :, 3] = np.where(keep, P[:, :, 3], 0); P[:, :, 3][P[:, :, 3] < 10] = 0
        pad = 6
        crop = Image.fromarray(P).crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad + 1), min(im.height, y1 + pad + 1)))
        W = H * crop.width / crop.height
        spr = crop.resize((round(W * RES), round(H * RES)), Image.LANCZOS)
        buf = io.BytesIO(); spr.save(buf, 'WEBP', quality=86, method=6)
        out[key] = {'src': 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode(), 'w': round(W, 1), 'h': H, 'b': b}
        spr.save(f'ref/sanctuary/{key}.png')
        print(n, key, spr.size, len(buf.getvalue()))
# forest sheets: 5 columns (bloom, glow, thorn, spore, root) by 3 rows (sprout, sapling, tree); prefix picks the flora set
FOREST = {'forest1': ''}
ESSK = ['bloom', 'glow', 'thorn', 'spore', 'root']; TIER_H = [32, 74, 126]
for name, prefix in FOREST.items():
    path = f'ref/sanctuary/{name}_src.png'
    if not os.path.exists(path): continue
    im = Image.open(path).convert('RGBA'); A = np.array(im)
    mask = ndimage.binary_closing(A[:, :, 3] > 110, iterations=4)   # solid paint only, so soft shadows that touch don't join two plants
    lab, cnt = ndimage.label(mask)
    sizes = ndimage.sum(mask, lab, range(1, cnt + 1))
    comps = []
    for i, sz in enumerate(sizes):
        if sz < 1500: continue
        ys, xs = np.where(lab == i + 1); comps.append([ys.min(), xs.min(), xs.max(), ys.max(), i + 1])
    if len(comps) != 15: sys.exit(f'{name}: found {len(comps)} plants, expected 15')
    comps.sort(key=lambda c: (c[0] + c[3]) / 2)
    for r in range(3):
        for (y0, x0, x1, y1, li), e in zip(sorted(comps[r * 5:(r + 1) * 5], key=lambda c: c[1]), ESSK):
            keep = ndimage.binary_dilation(lab == li, iterations=12) & ~ndimage.binary_dilation((lab > 0) & (lab != li), iterations=3)
            P = A.copy(); P[:, :, 3] = np.where(keep, P[:, :, 3], 0); P[:, :, 3][P[:, :, 3] < 10] = 0
            ys, xs = np.where(P[:, :, 3] > 24); crop = Image.fromarray(P).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
            H = TIER_H[r]; W = H * crop.width / crop.height
            if W > H * 1.25: W = H * 1.25; H = W * crop.height / crop.width
            R2 = 2.5 if r == 0 else RES
            spr = crop.resize((round(W * R2), round(H * R2)), Image.LANCZOS)
            buf = io.BytesIO(); spr.save(buf, 'WEBP', quality=84, method=6)
            key = f'plants.{prefix}{e}{r + 1}'
            out[key] = {'src': 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode(), 'w': round(W, 1), 'h': round(H, 1), 'b': 4}
            spr.save(f'ref/sanctuary/{key}.png'); print(name, key, spr.size, len(buf.getvalue()))
js = ("// ---------- painted Sanctuary art (Dec 2026): pieces cut from ChatGPT asset sheets by ref/sanctuary/make_newart.py ----------\n"
      "// Each replaces a drawn sprite once its image has decoded; w/h are world units, b how far the art's base sits above its bottom edge.\n"
      "const NEW_ART = " + json.dumps(out, separators=(',', ':')) + ";\n")
open('src/03j_newart.js', 'w').write(js)
print('pieces', len(out), 'js bytes', len(js))
