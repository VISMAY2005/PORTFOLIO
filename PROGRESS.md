# VISMAY XP 2.0 - progress report (updated after the content / media / apps pass)

Everything listed under "Done" was exercised in headless Chromium with Playwright (real mouse drags, clicks, key events, file drops); zero project console errors.

## Done and tested
**Portfolio content** - About text (4 paragraphs, no degree/status), 17 skills, 15 software, 14 technologies (new box), Lead Instructor "1 Year 3 Months" (fixed text, no invented dates) in LinkedIn page, Workshops app, search card and Messenger.
**Achievements** - 4 cards: conference paper (collaborative research), Smart Bandage + Accident Prevention Glasses (collaborative innovation, collaborators listed), Photography second prize (individual award, no invented competition/date/source). Typed badges, grouped sections, optional source links, images + certificates through a lightbox.
**Drag-and-drop media** - `assets/media/photography|gallery/<category>|music`, live folder discovery on localhost + generated manifest/thumbnails (`tools/build-media.py`, `serve.py`, `start.bat`), My Photography + My Gallery apps with lightbox/slide show, certificates separate, files mounted in the virtual drive, Media Player playlist (title = file name, play/pause/next/previous/volume, "Refresh playlist").
**XP fixes** - Log Off removed from the Start Menu footer; Control Panel > System uses the exact My Computer icon (alias in `windows-xp-icons.js`); `assets/ui/restore.png` created from the existing maximize artwork and registered.
**New apps** - Minesweeper, Solitaire (draw 1/3, undo, score), FreeCell (Microsoft-compatible game numbers; deal #1 verified, undo, multi-card moves), Spider Solitaire (1/2/4 suits, undo, run removal), Windows Messenger (offline assistant + optional online AI).
**Browsers** - shared download manager: Chrome (Ctrl+J / wrench menu) and IE (View > Explorer Bar > Downloads / Tools > View Downloads) panels with real streamed downloads (Download Resume, Save Page As).
**Control Panel** - Mouse (double-click speed, pointer trails, CTRL location), Keyboard (repeat delay/rate), Network (live status, repair), Internet Options (home page used by IE/Chrome, delete history/cache, restore favorites), Printers (real browser print for test page + queue), Power Options (schemes, monitor-off and stand-by timers, battery when the browser reports it).
**Sounds** - extra events wired (win/lose/minimize/maximize/restore/notify/print/messenger...). Missing sound files are never requested (no 404s); a few built-in synthesized tones are used instead.

## Not done / limitations (honest list)
- **3D Pinball: not implemented.**
- **Authentic Windows XP sound files are not included** (copyright). Put them in `assets/sounds/xp/` (names in `js/core/xpsound.js`) and run `python tools/build-media.py`.
- Mouse "swap buttons" and pointer-speed settings are not implemented (browsers cannot change them). Keyboard cursor-blink rate not implemented.
- Solitaire "Vegas" scoring, FreeCell/Spider hint, and the animated win cascade are not implemented (a "You Win" overlay is shown).
- Messenger online AI was tested against a mocked endpoint only, not against live Groq/OpenRouter/Ollama.
- `.github/workflows/media-manifest.yml` has never run on GitHub.
- LinkedIn "About" mirror text still describes the LinkedIn profile as written there (it mentions a degree); only the portfolio About window was changed as asked.
