# Makes the painted ground textures seamless and embeds them in src/03k_newground.js (NEW_GROUND, keyed by land).
# 'vale' is the Sanctuary's ground and 'grass' the same painting, brighter, laid over healed grove ground.
# ground_quads_N.png are 2 x 2 sheets of four land textures each.
import base64, io, os
from PIL import Image, ImageEnhance
import numpy as np
def seamless(im, n):
    A = np.asarray(im.convert('RGB').resize((n, n), Image.LANCZOS)).astype(np.float32)
    # blend with a copy rolled by half: the copy is continuous across the tile's edges, the original hides the copy's seams in the middle
    t = np.abs(np.linspace(-1, 1, n)); w = np.clip((1 - t) / 0.3, 0, 1); w = w * w * (3 - 2 * w)
    m = np.minimum.outer(w, w)[:, :, None]
    B = np.roll(A, (n // 2, n // 2), axis=(0, 1))
    return Image.fromarray(np.clip(A * m + B * (1 - m), 0, 255).astype(np.uint8))
out = {}
def add(key, im, q=82):
    buf = io.BytesIO(); im.save(buf, 'WEBP', quality=q, method=6)
    out[key] = 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode(); im.save(f'ref/sanctuary/ground_{key}.png'); print(key, im.size, len(buf.getvalue()))
g = seamless(Image.open('ref/sanctuary/ground_src.png'), 1024)
add('vale', ImageEnhance.Brightness(g).enhance(0.8)); add('grass', g.resize((512, 512), Image.LANCZOS), 78)
# each land's drawn base colour: the painting is brought to about the same brightness so the night's mood and contrast stay as tuned
BASE = {'desert': '#8f6d4c', 'ash': '#3d3836', 'frost': '#a9bccf', 'salt': '#b09ea6', 'hollow': '#3b3344', 'fae': '#463e4e', 'xeno': '#2c3240', 'stone': '#2c2624'}
def tone(im, key):
    lum = lambda c: 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
    b = tuple(int(BASE[key][i:i + 2], 16) for i in (1, 3, 5)); m = np.asarray(im).reshape(-1, 3).mean(0)
    return ImageEnhance.Brightness(im).enhance(min(1.08, max(0.6, (lum(b) * 1.08) / lum(m))))
QUADS = {1: ['desert', 'ash', 'frost', 'salt'], 2: ['hollow', 'fae', 'xeno', 'stone']}
for n, keys in QUADS.items():
    p = f'ref/sanctuary/ground_quads_{n}.png'
    if not os.path.exists(p): continue
    im = Image.open(p).convert('RGB'); W, H = im.size; hw, hh = W // 2, H // 2; inset = round(W * 0.012)   # stay clear of the quadrant borders
    for i, key in enumerate(keys):
        x0, y0 = (i % 2) * hw, (i // 2) * hh
        add(key, tone(seamless(im.crop((x0 + inset, y0 + inset, x0 + hw - inset, y0 + hh - inset)), 768), key))
open('src/03k_newground.js', 'w').write("// painted ground textures (seamless tiles), by ref/sanctuary/make_ground.py; keyed by land ('vale' is the Sanctuary, 'grass' healed ground)\nconst NEW_GROUND = {" + ','.join(f"{k}:'{v}'" for k, v in out.items()) + "};\n")
