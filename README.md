# Vismay XP 2.0 — Windows XP desktop portfolio

A Windows XP–style desktop that is also the portfolio of **Vismay Rao BN**. Plain HTML, CSS and JavaScript — no framework, no build step.
Run it with any static server (VS Code *Live Server*, `python -m http.server`, GitHub Pages…). Opening `index.html` by double-click will not work (IndexedDB / file access need a server).

## Project layout
```
index.html               page shell; the <script> order is documented inside it
css/                     style.css (original) · browser.css · sites.css · shell.css (window chrome, menus, apps)
js/
  legacy/                the original engine, kept as it was: script.js (boot/login/desktop) · browser.js · sites.js
  core/                  shared services — ONE of each:
                           xpwm.js + xpwm-late.js   window manager (min / max / close / focus / taskbar / Alt+Tab)
                           appRegistry.js           application registry (XPApps.register / open)
                           fileSystem.js            virtual C: drive (IndexedDB) + Recycle Bin
                           settings.js              themes, wallpaper, screensaver, clock (localStorage)
                           xpsound.js  xpmenu.js    sounds · context menus + dialogs
                           desktop.js  power.js     desktop icons, Start Menu, Run · shutdown / restart / log off
                           searchEngine.js          Vismay Search ranking
  apps/                  explorer · notepad · wordpad · paint · calculator · commandPrompt · taskManager
                         imageViewer · pdfViewer · mediaPlayer · controlPanel · portfolioApps (achievements, workshops)
data/                    files YOU edit:  projects-data.js · achievements-data.js · user-files.js · search-index.js
                         icon-overrides.js · windows-xp-icons.js (icon manifest) · icon-index.js (generated)
assets/
  ui/                    window controls: minimize.png maximize.png close.png (+ restore.png when you have it)
  icons/windows-xp/      hand-placed XP icons, one sub-folder per group (desktop, folders, drives, applications, …)
  icons-all/             ← DROP ZONE: put your whole icon pack here (psd/png/ico/…), then run tools/build-icons.py
  user/                  your own pictures: profile, achievements, photography, workshops, memories
  images/ projects/ resume/ sounds/ media/   original assets
tools/                   build-icons.py · slice-sprites.py · icon-report.html
docs/                    original guide
_legacy-unused/          old scaffold files that were never loaded (kept, not deleted)
```

## Adding icons (the short version)
1. Copy your icon pack (any sub-folders; `.psd`, `.png`, `.ico`…) into `assets/icons-all/`.
2. Run `python tools/build-icons.py` (needs `pip install pillow`; PSD conversion uses psd-tools, ImageMagick or Pillow — in that order).
3. Open `tools/icon-report.html` through your server: it lists each icon slot as *curated*, *icons-all*, *legacy* or *missing*.
4. Wrong match? Put the file you want in `data/icon-overrides.js` (`'sys-lock': 'Padlock'`), or save it by hand as
   `assets/icons/windows-xp/<folder>/<name>.ico` — hand-placed files always win.

Priority per icon: override → hand-placed file → best name match in `icons-all` → old built-in image → empty (never an emoji or modern icon).

## Window-control buttons
`assets/ui/minimize.png`, `maximize.png`, `close.png` are used by every window (one implementation in `js/core/xpwm.js`).
If you have a separate `restore.png`, add it and run `tools/build-icons.py`; until then the maximize picture is reused.
Sprite sheets are kept in `assets/ui/_source/`; `python tools/slice-sprites.py` re-cuts them. The previous minimize/close are in `assets/ui/_previous/`.

## Your content
- Projects → `data/projects-data.js` · Achievements, workshops, media → `data/achievements-data.js`
- Photos / certificates → copy into `assets/user/<folder>/` and list in `data/user-files.js` (mark the second profile image `primaryProfile: true`)
- Search results → `data/search-index.js` (projects are added automatically)
- Before publishing: replace `REPLACE-WITH-YOUR-DOMAIN` in `index.html`, `robots.txt`, `sitemap.xml`.

## Adding a new application
Create `js/apps/myapp.js`, call `XPApps.register('myapp', { title, icon: '<icon key>', width, height, mount(root, ctx) {…} })`, add one `<script>` line in `index.html`. Window controls, taskbar, focus and cleanup (`ctx.onClose`) come for free.

See `PROGRESS.md` for what is finished and what is still to do.

## Adding photographs, gallery pictures and music (no code editing)

| Put files here | They appear in |
|---|---|
| `assets/media/photography/` (sub-folders = albums) | **My Photography** (thumbnails + lightbox), Explorer > My Pictures > My Photography |
| `assets/media/gallery/workshops/`, `events/`, `projects/`, `creative/` | **My Gallery** sections, Explorer > My Pictures |
| `assets/media/gallery/certificates/` | **My Gallery > Certificates** (kept separate from photographs) |
| `assets/media/music/` | **Windows Media Player** playlist (file name = track title), Explorer > My Music |

Supported: JPG, JPEG, PNG, WEBP (pictures) and MP3, WAV, OGG (music). Any other sub-folder name inside `gallery/` becomes its own section.
The project is plain HTML/JS (no Vite), so the folders are `assets/media/...`, not `src/assets/media/...`.

**Workflow:** 1) drag files into the folder, 2) start the site with `python serve.py` (or double-click `start.bat`), 3) refresh the page. Done.

* `python serve.py` regenerates `data/media-manifest.js` on every refresh. `python -m http.server` also works (the desktop reads the folder listing live while you are on localhost).
* **Deploying (GitHub Pages etc.):** run `python tools/build-media.py` once before you commit (`pip install pillow` first if you want pre-made thumbnails). The file `.github/workflows/media-manifest.yml` does this automatically on push (written but never run - check its first run on GitHub).
* **Certificates / photos on an achievement card:** name the file after the achievement id, e.g. `photography-second-prize-certificate.png` or `smart-bandage-2.jpg`, and put it in `assets/media/gallery/certificates/` (or any gallery folder). The ids are in `data/achievements-data.js`.
* Edit text content (About, skills, software, technologies) in `js/legacy/sites.js` (`XP_PROFILES.about` and `.linkedin.experience`); achievements in `data/achievements-data.js`.

## Messenger AI

Windows Messenger has a built-in offline assistant that answers only from the data on this site. For a real model open Messenger > Tools > Options > Online AI
(Groq, OpenRouter, Ollama or any OpenAI-compatible endpoint). Your key is kept in this browser's localStorage only - never put a key in the site's files.
