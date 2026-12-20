import pathlib, sys
root = pathlib.Path(__file__).parent
src = root / 'src'
js = '\n'.join((src / f).read_text() for f in ['00_util.js','01_audio.js','02_data.js','02b_more.js','02c_home.js','02d_realms.js','02e_gloom.js','02f_over.js','02g_bosses.js','03_art.js','03b_art2.js','03c_art3.js','03d_realmart.js','03e_gloomart.js','03f_homeart.js','03g_bossart.js','03h_kitsune.js','03i_kitimg.js','03m_drawn2.js','03n_foxrig.js','03o_heartart.js','03p_forestart.js','03q_critrigs.js', '03r_inkfox.js', '03r2_kitbeast.js', '03s_inkhub.js', '03t_inkhollow.js', '03u_inkfae.js', '03v_inkprism.js', '03w_inkstone.js', '03x_inknight.js', '03y_inkgloom.js', '03y2_inkboss.js', '03y3_inkfolk.js', '03y4_inkcrit.js', '03y5_inkforest.js', '03y6_kyu.js','03z_fitpad.js','04_game.js','04b_wild.js','04c_sanct.js','04d_forest.js','04e_cards.js','04f_home.js','04g_paths.js','04h_realms.js','04i_gloom.js','04j_home2.js','04k_totems.js','04l_grow.js','04m_bosses.js','04n_gloomhaze.js','04o_spirit.js','04p_beacons.js', '04q_familiars.js', '04r_moongrove.js', '04s_arena.js', '04t_swap.js', '04u_pace.js', '04v_tasks.js', '04w_loop.js', '04x_tutor.js', '04y_practice.js', '04z_ritual.js','05_render.js','05b_homedraw.js', '05c_scenes.js', '05d_inkhome.js', '05e_inkareas.js', '05f_inkfx.js', '05g_inkfx2.js', '05h_inkspirit.js', '05i_inkpick.js', '05j_hud.js', '05k_loopui.js', '05l_tutui.js', '05m_ritui.js', '05n_evoshow.js', '05o_moonwell.js','06_ui.js'])
js = '(() => {\n' + js + '\n})();'
assert '</script' not in js.lower()
css = (src / 'style.css').read_text()
html = (src / 'index.html').read_text().replace('/*__CSS__*/', css).replace('/*__JS__*/', js)
out = root / 'dist'
out.mkdir(exist_ok=True)
(out / 'index.html').write_text(html)
(out / 'game.js').write_text(js)
print('built', len(html), 'bytes')
