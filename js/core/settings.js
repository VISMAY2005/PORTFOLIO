/* settings.js — one persistent settings store + live application to the desktop (VISMAY XP 2.0)
   Persisted in localStorage: theme, wallpaper, screensaver, clock format, display name, desktop icon order. */
(function () {
    'use strict';
    const KEY = 'vxp.settings';
    const DEF = { theme: 'blue', wallpaper: 'default', wallpaperStyle: 'stretch', screensaver: 'none', ssMinutes: 5, clock24: false, showSeconds: false, userName: 'Vismay Rao BN', iconOrder: [], taskbarLock: true };
    let S = Object.assign({}, DEF);
    try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
    const subs = [];
    function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
    function get(k) { return S[k]; }
    function set(k, v) { S[k] = v; save(); apply(k); subs.forEach(f => f(k, v)); }
    function onChange(f) { subs.push(f); }

    const WALLS = { default: './assets/images/wallpaper.jpg', blue: '#3a6ea5', black: '#000000', teal: '#008080', none: '' };
    function applyWallpaper() {
        const d = document.getElementById('desktop'); if (!d) return;
        const w = S.wallpaper; let src = '', color = '#3a6ea5';
        if (w === 'default') src = WALLS.default; else if (WALLS[w] !== undefined && w !== 'none') { color = WALLS[w]; } else if (w === 'none') { color = '#3a6ea5'; } else if (w && w[0] === '@') { src = (window.XPFS && XPFS.urlOf(w.slice(1))) || ''; }   // '@C:\\path' = picture from the virtual drive
        d.style.backgroundColor = color;
        d.style.backgroundImage = src ? `url("${src}")` : 'none';
        const st = S.wallpaperStyle; d.style.backgroundSize = st === 'stretch' ? '100% 100%' : st === 'fill' ? 'cover' : 'auto';
        d.style.backgroundRepeat = st === 'tile' ? 'repeat' : 'no-repeat'; d.style.backgroundPosition = 'center center';
    }
    function fmtClock() { const o = S.clock24 ? { hour: '2-digit', minute: '2-digit', hour12: false } : { hour: 'numeric', minute: '2-digit', hour12: true }; if (S.showSeconds) o.second = '2-digit'; return new Date().toLocaleTimeString([], o); }
    function tickClock() { const c = document.getElementById('clock'); if (c) { c.textContent = fmtClock(); c.title = new Date().toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }); } }
    function applyTheme() { document.documentElement.setAttribute('data-theme', S.theme); }
    function applyUser() { document.querySelectorAll('.user-name-menu').forEach(e => e.textContent = S.userName); }

    /* ---- screensaver (idle timer) ---- */
    let idle = null, ssEl = null, raf = null;
    function stopSS() { if (ssEl) { ssEl.remove(); ssEl = null; cancelAnimationFrame(raf); } }
    function startSS(kind) {
        if (ssEl || document.getElementById('desktop').classList.contains('hidden')) return;
        ssEl = document.createElement('div'); ssEl.id = 'xp-ss'; ssEl.style.cssText = 'position:fixed;inset:0;background:#000;z-index:9999990;cursor:none;overflow:hidden';
        const lab = document.createElement('div'); lab.style.cssText = 'position:absolute;color:#fff;font:bold 28px "Trebuchet MS",Tahoma;white-space:nowrap'; lab.textContent = kind === 'text' ? S.userName : 'Windows XP'; ssEl.appendChild(lab);
        document.body.appendChild(ssEl); let x = 40, y = 40, dx = 2, dy = 1.5;
        const step = () => { x += dx; y += dy; const w = ssEl.clientWidth - lab.offsetWidth, h = ssEl.clientHeight - lab.offsetHeight; if (x < 0 || x > w) dx = -dx; if (y < 0 || y > h) dy = -dy; lab.style.left = x + 'px'; lab.style.top = y + 'px'; lab.style.color = `hsl(${(x + y) % 360},80%,60%)`; raf = requestAnimationFrame(step); }; step();
    }
    function arm() { clearTimeout(idle); if (S.screensaver === 'none') return; idle = setTimeout(() => startSS(S.screensaver), S.ssMinutes * 60000); }
    ['mousemove', 'keydown', 'mousedown', 'wheel'].forEach(ev => document.addEventListener(ev, () => { if (ssEl) stopSS(); arm(); }, true));

    function apply(k) {
        if (!k || k === 'theme') applyTheme();
        if (!k || k === 'wallpaper' || k === 'wallpaperStyle') applyWallpaper();
        if (!k || k === 'clock24' || k === 'showSeconds') tickClock();
        if (!k || k === 'userName') applyUser();
        if (!k || k === 'screensaver' || k === 'ssMinutes') arm();
    }
    document.addEventListener('DOMContentLoaded', () => { apply(); setInterval(tickClock, 1000); if (window.XPFS) XPFS.init().then(applyWallpaper); });
    window.XPSettings = { get, set, onChange, apply, WALLS, previewSS: startSS, fmtClock };
})();
