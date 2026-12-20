# Turns the ChatGPT Hoshiko render into a game sprite embedded in src/03i_kitimg.js
import base64, io, sys
from PIL import Image
import numpy as np
src = Image.open(sys.argv[1] if len(sys.argv) > 1 else 'hoshiko_src.png').convert('RGBA')
A = np.array(src)
A[:, :, 3][A[:, :, 3] < 8] = 0                      # clear the faint haze in the transparent background
im = Image.fromarray(A).resize((600, 800), Image.LANCZOS)
buf = io.BytesIO(); im.save(buf, 'WEBP', quality=88, method=6)
b = buf.getvalue()
js = ("// ---------- Hoshiko's portrait art: a full-body render made with ChatGPT (Dec 2026), 600 x 800 WebP with transparency ----------\n"
      "// Source 1086 x 1448: her feet are at row 1431 and she is centred on column 543. See KIT_IMG in 04o_spirit.js for how it is placed.\n"
      "const KIT_IMG_SRC = 'data:image/webp;base64," + base64.b64encode(b).decode() + "';\n")
open('../src/03i_kitimg.js', 'w').write(js)
print('webp bytes', len(b), 'js bytes', len(js))
