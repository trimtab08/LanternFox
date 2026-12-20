LANTERNFOX - installable web app
================================

What this is
  The whole game as a small website that phones can install: it gets its own
  icon, opens full screen, and plays with no signal after the first visit.
  It works on iPhone, iPad and Android. No app store is involved.

The one thing it needs
  These files have to sit on a web address that starts with https://
  Phones will not install from a file sent in a message or opened from Files.
  Any plain web host works. Upload EVERYTHING in this folder, keeping the
  "icons" folder as it is. Free ways that need no setup beyond an account:
    - Netlify Drop (app.netlify.com/drop): drop this folder or the zip on
      the page. Sign up (free) to claim the site, or it expires.
    - GitHub Pages or Cloudflare Pages: a steadier home if you plan to keep
      updating the game.
  Then share the address it gives you.

How someone installs it
  Android (Chrome): open the address, tap "Install on this device" on the
    title screen (or the browser menu, then "Install app").
  iPhone / iPad: open the address in Safari, tap Share, then
    "Add to Home Screen". The title screen's button shows this hint.
  If the link opens inside another app (Discord, Instagram, Messenger), pick
  "Open in browser" first: those built-in browsers cannot install.

Good to know
  - On iPhone, install first, then play. What you play in a Safari tab does
    not carry over to the installed app, and Safari can clear a tab's saved
    progress after about a week without a visit. The installed app keeps its
    own progress.
  - Progress is saved on each phone, per web address. Moving the game to a
    different address starts everyone fresh.
  - To update the game, upload the new files over the old ones. Phones pick up
    the new version the next time they open it with signal.
  - The "For testing" buttons in Settings are hidden in this build. Add ?test
    to the end of the address to show them.
  - The font (Fredoka) is included under the SIL Open Font License; see
    FONT-LICENSE.txt.

Files
  index.html              the game
  manifest.webmanifest    name, icon and full-screen settings
  sw.js                   keeps the game on the phone for offline play
  fredoka.woff2           the font
  icons/                  app icons
