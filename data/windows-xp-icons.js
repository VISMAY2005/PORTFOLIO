/* ==========================================================================
   windows-xp-icons.js — THE central icon manifest + resolver (VISMAY XP 2.0)
   Every application, menu, dialog and file view gets its icons from here (XPI.get / XPI.img).

   HOW AN ICON IS CHOSEN (first hit wins)
     1. data/icon-overrides.js           you forced a specific file for this key
     2. assets/icons/windows-xp/<folder>/<file>.(ico|png|jpg|gif)   a file you placed by hand ("already present — leave it")
     3. assets/icons-all/**              best NAME match among the icons you dropped in (needs: python tools/build-icons.py)
     4. the old built-in image (legacy)  5. nothing (empty slot, never a modern icon pack or emoji)

   Each row below:  [key, folder, file-stem, [names to look for in icons-all], legacy-image]
   To teach the matcher another name, just add it to that row's list (or use data/icon-overrides.js).
   Report of what is matched / missing:  tools/icon-report.html
   ========================================================================== */
(function () {
    'use strict';
    const BASE = './assets/icons/windows-xp/';
    const EXTS = ['ico', 'png', 'jpg', 'gif'];
    const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

    const T = [
        ['my-computer', 'desktop', 'my-computer', ["my computer", "computer", "mycomputer"], ''],
        ['my-documents', 'desktop', 'my-documents', ["my documents", "documents"], ''],
        ['my-network-places', 'desktop', 'my-network-places', ["my network places", "network places", "network neighborhood"], ''],
        ['my-pictures', 'desktop', 'my-pictures', ["my pictures", "pictures"], ''],
        ['my-music', 'desktop', 'my-music', ["my music", "music"], ''],
        ['my-videos', 'desktop', 'my-videos', ["my videos", "videos"], ''],
        ['recycle-empty', 'desktop', 'recycle-bin-empty', ["recycle bin empty", "empty recycle bin", "recycle bin"], ''],
        ['recycle-full', 'desktop', 'recycle-bin-full', ["recycle bin full", "full recycle bin"], ''],
        ['internet-explorer', 'desktop', 'internet-explorer', ["internet explorer", "ie", "explorer ie"], 'Internet Explorer.png'],
        ['media-player', 'desktop', 'windows-media-player', ["windows media player", "media player"], ''],
        ['control-panel', 'desktop', 'control-panel', ["control panel"], ''],
        ['network-connections', 'desktop', 'network-connections', ["network connections", "network connection", "network"], ''],
        ['command-prompt', 'desktop', 'command-prompt', ["command prompt", "ms dos prompt", "cmd", "ms-dos"], ''],
        ['folder', 'folders', 'folder-closed', ["folder", "folder closed", "closed folder"], ''],
        ['folder-open', 'folders', 'folder-open', ["folder open", "open folder"], ''],
        ['folder-documents', 'folders', 'my-documents', ["my documents", "documents"], ''],
        ['folder-pictures', 'folders', 'my-pictures', ["my pictures", "pictures folder", "pictures"], ''],
        ['folder-music', 'folders', 'my-music', ["my music", "music folder"], ''],
        ['folder-videos', 'folders', 'my-videos', ["my videos", "videos folder"], ''],
        ['folder-shared', 'folders', 'shared-folder', ["shared folder", "folder shared", "sharing"], ''],
        ['folder-desktop', 'folders', 'desktop-folder', ["desktop folder", "desktop"], ''],
        ['folder-windows', 'folders', 'windows-folder', ["windows folder", "windows"], ''],
        ['folder-programs', 'folders', 'program-files', ["program files", "programs folder", "programs"], ''],
        ['folder-personal', 'folders', 'personal-folder', ["personal folder", "user folder", "user"], ''],
        ['drive-hdd', 'drives', 'local-disk', ["local disk", "hard drive", "hard disk", "drive"], ''],
        ['drive-cd', 'drives', 'cd-rom', ["cd drive", "cd rom", "cd", "compact disc"], ''],
        ['drive-dvd', 'drives', 'dvd-drive', ["dvd drive", "dvd"], ''],
        ['drive-removable', 'drives', 'removable', ["removable disk", "removable drive", "floppy", "removable"], ''],
        ['drive-usb', 'drives', 'usb', ["usb drive", "usb"], ''],
        ['drive-network', 'drives', 'network-drive', ["network drive", "mapped drive"], ''],
        ['drive-disconnected', 'drives', 'network-drive-disconnected', ["network drive disconnected", "disconnected network drive"], ''],
        ['explorer', 'applications', 'windows-explorer', ["windows explorer", "explorer", "folder"], ''],
        ['chrome', 'applications', 'google-chrome', ["google chrome", "chrome"], 'chrome.png'],
        ['notepad', 'applications', 'notepad', ["notepad"], ''],
        ['wordpad', 'applications', 'wordpad', ["wordpad"], ''],
        ['paint', 'applications', 'paint', ["paint", "ms paint"], ''],
        ['calculator', 'applications', 'calculator', ["calculator"], ''],
        ['task-manager', 'applications', 'task-manager', ["task manager", "performance"], ''],
        ['messenger', 'applications', 'windows-messenger', ["windows messenger", "messenger", "msn messenger"], ''],
        ['outlook-express', 'applications', 'outlook-express', ["outlook express", "email", "mail"], 'email.png'],
        ['search', 'applications', 'search-companion', ["search companion", "search", "find"], ''],
        ['system-restore', 'applications', 'system-restore', ["system restore", "restore"], ''],
        ['windows-update', 'applications', 'windows-update', ["windows update", "update"], ''],
        ['picture-viewer', 'applications', 'picture-viewer', ["picture and fax viewer", "picture viewer", "image viewer", "photo viewer"], ''],
        ['pdf-viewer', 'applications', 'pdf-viewer', ["pdf", "pdf viewer", "adobe reader"], 'resume.png'],
        ['run', 'applications', 'run', ["run"], ''],
        ['system-properties', 'applications', 'system-properties', ["system properties", "system"], ''],
        ['cp-display', 'control-panel', 'display', ["display", "display properties", "monitor"], ''],
        ['cp-appearance', 'control-panel', 'appearance-themes', ["appearance and themes", "appearance", "themes", "appearance themes"], ''],
        ['cp-add-remove', 'control-panel', 'add-remove-programs', ["add or remove programs", "add remove programs", "add new programs", "add programs"], ''],
        ['cp-sounds', 'control-panel', 'sounds-audio', ["sounds and audio devices", "sounds and audio", "audio devices", "sound", "sounds audio"], ''],
        ['cp-mouse', 'control-panel', 'mouse', ["mouse"], ''],
        ['cp-keyboard', 'control-panel', 'keyboard', ["keyboard"], ''],
        ['cp-datetime', 'control-panel', 'date-time', ["date and time", "date time", "clock"], ''],
        ['cp-users', 'control-panel', 'user-accounts', ["user accounts", "users", "user account"], ''],
        ['cp-network', 'control-panel', 'network-connections', ["network connections", "network"], ''],
        ['cp-internet', 'control-panel', 'internet-options', ["internet options", "internet"], ''],
        ['cp-printers', 'control-panel', 'printers-faxes', ["printers and faxes", "printers", "printer", "printers faxes"], ''],
        ['cp-system', 'control-panel', 'system', ["system"], ''],
        ['cp-regional', 'control-panel', 'regional-language', ["regional and language options", "regional options", "language", "regional language"], ''],
        ['cp-accessibility', 'control-panel', 'accessibility', ["accessibility options", "accessibility"], ''],
        ['cp-security', 'control-panel', 'security-center', ["security center", "security"], ''],
        ['cp-updates', 'control-panel', 'automatic-updates', ["automatic updates"], ''],
        ['cp-power', 'control-panel', 'power-options', ["power options", "power"], ''],
        ['cp-tasks', 'control-panel', 'scheduled-tasks', ["scheduled tasks", "tasks"], ''],
        ['ft-txt', 'file-types', 'txt', ["text document", "txt", "text file", "notepad document"], ''],
        ['ft-pdf', 'file-types', 'pdf', ["pdf", "adobe pdf"], 'resume.png'],
        ['ft-doc', 'file-types', 'doc', ["doc", "word document", "document"], ''],
        ['ft-docx', 'file-types', 'docx', ["docx", "word document"], ''],
        ['ft-jpg', 'file-types', 'jpg', ["jpg", "jpeg", "image", "picture"], ''],
        ['ft-jpeg', 'file-types', 'jpeg', ["jpeg", "jpg", "image"], ''],
        ['ft-png', 'file-types', 'png', ["png", "image", "picture"], ''],
        ['ft-gif', 'file-types', 'gif', ["gif", "image"], ''],
        ['ft-mp3', 'file-types', 'mp3', ["mp3", "audio file", "music file", "audio"], ''],
        ['ft-wav', 'file-types', 'wav', ["wav", "sound", "audio file"], ''],
        ['ft-mp4', 'file-types', 'mp4', ["mp4", "video file", "video"], ''],
        ['ft-avi', 'file-types', 'avi', ["avi", "video file", "video"], ''],
        ['ft-zip', 'file-types', 'zip', ["zip", "compressed folder", "zip folder", "archive"], ''],
        ['ft-exe', 'file-types', 'exe', ["exe", "application", "program"], ''],
        ['ft-html', 'file-types', 'html', ["html", "web page", "html document", "htm"], ''],
        ['ft-js', 'file-types', 'js', ["js", "script", "javascript"], ''],
        ['ft-css', 'file-types', 'css', ["css", "stylesheet"], ''],
        ['ft-ico', 'file-types', 'ico', ["ico", "icon"], ''],
        ['ft-generic', 'file-types', 'generic-file', ["file", "blank", "default file", "document blank", "unknown", "generic file"], ''],
        ['ft-lnk', 'file-types', 'shortcut', ["shortcut", "link"], ''],
        ['game-minesweeper', 'games', 'minesweeper', ["minesweeper"], ''],
        ['game-solitaire', 'games', 'solitaire', ["solitaire"], ''],
        ['game-freecell', 'games', 'freecell', ["freecell"], ''],
        ['game-spider', 'games', 'spider-solitaire', ["spider solitaire", "spider"], ''],
        ['game-hearts', 'games', 'hearts', ["hearts"], ''],
        ['game-pinball', 'games', '3d-pinball', ["3d pinball", "pinball", "space cadet pinball"], ''],
        ['game-snake', 'games', 'snake', ["snake"], 'snake-icon.png'],
        ['game-wolf', 'games', 'wolfenstein', ["wolfenstein"], 'wolfenstein-icon.png'],
        ['nav-back', 'system', 'back', ["back"], 'nav-back.png'],
        ['nav-forward', 'system', 'forward', ["forward"], 'nav-forward.png'],
        ['nav-up', 'system', 'up', ["up", "up one level", "folder up"], ''],
        ['nav-search', 'system', 'search', ["search", "ie search"], ''],
        ['nav-folders', 'system', 'folders', ["folders", "folder view"], ''],
        ['nav-views', 'system', 'views', ["views", "view"], ''],
        ['nav-home', 'system', 'home', ["ie home", "home"], 'nav-home.png'],
        ['nav-favorites', 'system', 'favorites', ["favorites", "ie favorites"], 'nav-favorites.png'],
        ['nav-go', 'system', 'go', ["go"], ''],
        ['nav-delete', 'system', 'delete', ["delete", "remove"], ''],
        ['nav-properties', 'system', 'properties', ["properties"], ''],
        ['nav-copy', 'system', 'copy', ["copy"], ''],
        ['nav-move', 'system', 'move', ["move"], ''],
        ['sys-start', 'system', 'start-button', ["start", "start button", "orb", "orb drive"], ''],
        ['sys-show-desktop', 'system', 'show-desktop', ["show desktop", "desktop"], ''],
        ['sys-help', 'system', 'help', ["help and support", "help", "help support"], ''],
        ['sys-info', 'system', 'information', ["information", "info"], ''],
        ['sys-warning', 'system', 'warning', ["warning", "exclamation", "alert"], ''],
        ['sys-error', 'system', 'error', ["error", "critical stop", "stop"], ''],
        ['sys-question', 'system', 'question', ["question", "help symbol", "question mark"], ''],
        ['sys-shortcut-arrow', 'system', 'shortcut-arrow', ["shortcut arrow", "shortcut overlay", "arrow"], ''],
        ['sys-lock', 'system', 'lock', ["lock", "padlock", "locked"], ''],
        ['sys-shutdown', 'system', 'shutdown', ["turn off", "turn off computer", "shutdown", "shut down", "power off"], ''],
        ['sys-restart', 'system', 'restart', ["restart", "reboot"], ''],
        ['sys-standby', 'system', 'standby', ["stand by", "standby", "sleep"], ''],
        ['sys-logoff', 'system', 'logoff', ["log off", "logoff", "log off windows"], ''],
        ['sys-switch-user', 'system', 'switch-user', ["switch user", "switch users", "users"], ''],
        ['tray-volume', 'taskbar', 'volume', ["volume", "speaker", "audio volume"], 'tray-volume.png'],
        ['tray-network', 'taskbar', 'network', ["network", "local area connection", "network connection"], 'tray-network.png'],
        ['tray-safely-remove', 'taskbar', 'safely-remove', ["safely remove hardware", "safely remove", "eject", "hardware"], ''],
        ['tray-printer', 'taskbar', 'printer', ["printer"], ''],
        ['tray-battery', 'taskbar', 'battery', ["battery"], ''],
        ['dialog-info', 'dialogs', 'information', ["information", "info"], ''],
        ['dialog-warning', 'dialogs', 'warning', ["warning", "exclamation"], ''],
        ['dialog-error', 'dialogs', 'error', ["error", "critical stop"], ''],
        ['dialog-question', 'dialogs', 'question', ["question", "question mark"], ''],
        ['app-about', 'applications', 'about-me', ["about", "about me", "user"], 'about.png'],
        ['app-projects', 'applications', 'my-projects', ["projects", "my projects", "folder"], 'projects.png'],
        ['app-contact', 'applications', 'contact', ["contact", "email", "mail", "address book"], 'email.png'],
        ['app-github', 'applications', 'github', ["github"], 'github.png'],
        ['app-linkedin', 'applications', 'linkedin', ["linkedin"], 'linkedin.png'],
        ['app-instagram', 'applications', 'instagram', ["instagram"], 'insta.png'],
        ['app-resume', 'applications', 'resume', ["resume"], 'resume.png'],
        ['app-achievements', 'applications', 'achievements', ["achievements", "award", "trophy", "certificate"], ''],
        ['app-photography', 'applications', 'photography', ["photography", "camera", "film camera", "photo"], ''],
        ['app-workshops', 'applications', 'workshops', ["workshops", "chalkboard", "classroom", "presentation"], ''],
        ['app-search', 'applications', 'vismay-search', ["vismay search", "search"], ''],
        ['sys-hibernate', 'system', 'hibernate', ["hibernate"], '']
    ];

    const entries = {};
    T.forEach(r => { entries[r[0]] = { key: r[0], dir: r[1], stem: r[2], names: r[3], legacy: r[4] ? './assets/images/' + r[4] : '' }; });

    /* ---- file index (written by tools/build-icons.py). null = tool not run yet -> fall back to probing ---- */
    const IDX = window.XP_ICON_INDEX && window.XP_ICON_INDEX.files ? window.XP_ICON_INDEX.files : null;
    const direct = new Set(), pool = [];
    if (IDX) IDX.forEach(f => { if (f.startsWith('assets/icons/windows-xp/')) direct.add(f.toLowerCase()); else pool.push({ path: f, tok: tokens(fileName(f)) }); });

    function fileName(p) { return p.split('/').pop(); }
    function tokens(s) { return s.toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/whistler/g, ' ').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean); }
    const STOP = new Set(['and', 'the', 'of', 'or']);
    const strip = t => t.filter(w => !STOP.has(w));
    const BAD = ['alt', 'alternate', 'old', 'small', 'mask', 'overlay'];

    function score(file, cand) {
        const f = strip(file), c = strip(cand); if (!f.length || !c.length) return 0;
        let s = 0;
        if (f.join(' ') === c.join(' ')) s = 100;
        else if (c.length >= 2) {                                                 // multi-word candidate appears as a run of words inside the file name (single words must match exactly)
            for (let i = 0; i + c.length <= f.length; i++) if (c.every((w, k) => f[i + k] === w)) { const extra = f.length - c.length; if (extra <= 2) s = Math.max(s, 70 - 8 * extra); }
        }
        if (s && file.some(w => BAD.includes(w)) && !cand.some(w => BAD.includes(w))) s -= 15;
        return s;
    }
    function fromPool(e) {
        let best = null, bs = 49;
        const cands = e.names.map(n => tokens(n));
        pool.forEach(p => { cands.forEach((c, i) => { const s = score(p.tok, c) - i * 2; if (s > bs || (s === bs && best && p.path.length < best.path.length)) { bs = s; best = p; } }); });
        return best ? best.path : '';
    }

    // An alias key IS another key (same file, same fallbacks): Control Panel > System must show exactly the My Computer icon.
    const ALIAS = { 'cp-system': 'my-computer' };
    const cache = {};          // key -> { src, from }
    function resolve(key) {
        key = ALIAS[key] || key;
        if (cache[key]) return cache[key];
        const e = entries[key]; if (!e) return (cache[key] = { src: '', from: 'unknown' });
        let r = null;
        const ov = window.XP_ICON_OVERRIDES && window.XP_ICON_OVERRIDES[key];
        if (ov) { const t = tokens(ov); const hit = (IDX || []).find(f => tokens(fileName(f)).join(' ') === t.join(' ') || fileName(f).toLowerCase() === String(ov).toLowerCase()); if (hit) r = { src: hit, from: 'override' }; }
        if (!r && IDX) { for (const x of EXTS) { const p = ('assets/icons/windows-xp/' + e.dir + '/' + e.stem + '.' + x); if (direct.has(p.toLowerCase())) { r = { src: p, from: 'curated' }; break; } } }
        if (!r && IDX) { const p = fromPool(e); if (p) r = { src: p, from: 'icons-all' }; }
        if (!r && !IDX) r = { src: BASE + e.dir + '/' + e.stem + '.ico', from: 'probe' };      // no index yet: try the curated path, onerror walks the extensions
        if (!r && e.legacy) r = { src: e.legacy, from: 'legacy' };
        return (cache[key] = r || { src: '', from: 'missing' });
    }
    const enc = p => p ? encodeURI(p.startsWith('./') || p.startsWith('data:') ? p : './' + p) : '';
    function get(key) { const r = resolve(key); return r.src ? enc(r.src) : ''; }

    // <img> markup; if a file is missing on disk the fallback chain (other extensions -> legacy) runs, then the slot stays empty
    function img(key, size, cls) {
        key = ALIAS[key] || key;
        const s = size || 16, r = resolve(key);
        return `<img class="xpi ${cls || ''}${r.src ? '' : ' xpi-missing'}" data-xpi="${key}" data-i="0" width="${s}" height="${s}" src="${r.src ? enc(r.src) : BLANK}" alt="" draggable="false">`;
    }
    function advance(el) {
        const key = el.dataset.xpi, e = entries[key]; if (!e) return;
        const cur = el.dataset.i;
        if (cur === 'L') { el.src = BLANK; el.classList.add('xpi-missing'); return; }
        const i = +cur + 1;
        if (!IDX && i < EXTS.length) { el.dataset.i = i; el.src = BASE + e.dir + '/' + e.stem + '.' + EXTS[i]; }
        else if (e.legacy && el.getAttribute('src') !== e.legacy) { el.dataset.i = 'L'; el.src = e.legacy; cache[key] = { src: e.legacy, from: 'legacy' }; }
        else { el.dataset.i = 'L'; el.src = BLANK; el.classList.add('xpi-missing'); }
    }
    document.addEventListener('error', ev => { const t = ev.target; if (t && t.tagName === 'IMG' && t.dataset && t.dataset.xpi && t.src !== BLANK) advance(t); }, true);

    const FT = { txt: 'ft-txt', pdf: 'ft-pdf', doc: 'ft-doc', docx: 'ft-docx', rtf: 'ft-doc', jpg: 'ft-jpg', jpeg: 'ft-jpeg', png: 'ft-png', gif: 'ft-gif', mp3: 'ft-mp3', wav: 'ft-wav', mp4: 'ft-mp4', avi: 'ft-avi', zip: 'ft-zip', exe: 'ft-exe', html: 'ft-html', htm: 'ft-html', js: 'ft-js', css: 'ft-css', ico: 'ft-ico', lnk: 'ft-lnk', md: 'ft-txt', json: 'ft-txt', bat: 'ft-exe' };
    function forFile(name) { const m = /\.([a-z0-9]+)$/i.exec(name || ''); return (m && FT[m[1].toLowerCase()]) || 'ft-generic'; }

    // what the report page shows
    function report() { return Object.keys(entries).map(k => { const r = resolve(k); return { key: k, folder: entries[k].dir, file: entries[k].stem, names: entries[k].names, from: r.from, src: r.src }; }); }
    function suggest(key, n) { const e = entries[key]; if (!e) return []; const c = tokens(e.stem.replace(/-/g, ' ')).concat(e.names.flatMap(x => tokens(x))); return pool.map(p => ({ path: p.path, s: p.tok.filter(w => c.includes(w)).length / Math.max(1, p.tok.length) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, n || 3).map(x => x.path); }

    window.XPI = { BASE, entries, get, img, forFile, resolve, report, suggest, keys: () => Object.keys(entries), hasIndex: !!IDX, poolSize: pool.length };

    // icon src for an app id (taskbar + title bars)
    window.APP_ICON = function (app) {
        const map = { about: 'app-about', projects: 'app-projects', contact: 'app-contact', resume: 'app-resume', wolfenstein: 'game-wolf', snake: 'game-snake', chrome: 'chrome', ie: 'internet-explorer', linkedin: 'app-linkedin', instagram: 'app-instagram', github: 'app-github', explorer: 'explorer', notepad: 'notepad', calc: 'calculator', cmd: 'command-prompt', taskmgr: 'task-manager', pictures: 'picture-viewer', mycomputer: 'my-computer', recycle: 'recycle-empty', paint: 'paint', wordpad: 'wordpad', media: 'media-player', control: 'control-panel', run: 'run', pdf: 'pdf-viewer', achievements: 'app-achievements', workshops: 'app-workshops', photography: 'app-photography', messenger: 'messenger' };
        const k = map[app]; return k ? get(k) : '';
    };
})();
