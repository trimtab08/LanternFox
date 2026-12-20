# Builds the installable web app into dist/pwa from the game already built in dist/index.html (run build.py first).
# Icons come from test/pwa_icons.js (the game's own fox), kept in src/pwa/icons.
import pathlib, hashlib, shutil, zipfile
root = pathlib.Path(__file__).parent
P = root / 'src' / 'pwa'
html = (root / 'dist' / 'index.html').read_text()
def swap(a, b):
    global html
    assert html.count(a) == 1, (a[:60], html.count(a))
    html = html.replace(a, b)
# no Google Fonts: the font travels with the game
swap('<link rel="preconnect" href="https://fonts.googleapis.com">\n', '')
swap('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n', '')
swap('<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap" rel="stylesheet">\n',
     '<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icons/icon-192.png">\n<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n'
     '<meta name="apple-mobile-web-app-title" content="Lanternfox">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
     '<meta name="description" content="Loop your light. Grow the wildwood.">\n<style>\n' + (P / 'pwa.css').read_text() + '</style>\n')
# the Install button joins the title's row of buttons; its hint is a card over the empty side of the title screen
swap('<button class="btn" data-act="arena"><img class="ico sm" alt="" data-icon="bolt">Spell Arena</button>\n',
     '<button class="btn" data-act="arena"><img class="ico sm" alt="" data-icon="bolt">Spell Arena</button>\n'
     '        <button class="btn" id="pwaInstall" hidden><img class="ico sm" alt="" data-icon="home">Install</button>\n')
swap('      <p class="meta" id="tMeta"></p>\n    </div>\n  </div>\n</section>\n',
     '      <p class="meta" id="tMeta"></p>\n    </div>\n  </div>\n'
     '  <button id="pwaTip" hidden><b>Install on iPhone or iPad</b><span>1. Open this page in Safari.</span><span>2. Tap <b>Share</b>, then <b>Add to Home Screen</b>.</span><span>3. Open Lanternfox from its new icon.</span><em>Tap to close</em></button>\n</section>\n')
swap('</script>\n</body>', '</script>\n<script>\n' + (P / 'pwa.js').read_text() + '</script>\n</body>')
assert 'fonts.googleapis' not in html and 'gstatic' not in html
out = root / 'dist' / 'pwa'
if out.exists(): shutil.rmtree(out)
(out / 'icons').mkdir(parents=True)
(out / 'index.html').write_text(html)
for f in ['manifest.webmanifest', 'fredoka.woff2', 'FONT-LICENSE.txt', 'README.txt']: shutil.copy(P / f, out / f)
for f in sorted((P / 'icons').glob('*.png')): shutil.copy(f, out / 'icons' / f.name)
h = hashlib.sha256()
for f in sorted(out.rglob('*')):
    if f.is_file(): h.update(f.read_bytes())
ver = h.hexdigest()[:12]
(out / 'sw.js').write_text((P / 'sw.js').read_text().replace('__VER__', ver))
(out / '.nojekyll').write_text('')
z = root / 'dist' / 'Lanternfox-web-app.zip'
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
    for f in sorted(out.rglob('*')):
        if f.is_file(): zf.write(f, f.relative_to(out).as_posix())
print('pwa', ver, sum(f.stat().st_size for f in out.rglob('*') if f.is_file()), 'bytes;', z.name, z.stat().st_size, 'bytes')
