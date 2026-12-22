/* inputSettings.js — applies the Mouse, Keyboard, Network and Power Options settings to the whole desktop (XPInput).
   Everything here has a real effect:
     Mouse     double-click speed (stricter double-click window), pointer trails, "show pointer location with CTRL"
     Keyboard  character repeat delay + repeat rate for every key held down
     Network   live online/offline state from the browser (also shown on the tray icon)
     Power     turn-off-monitor and stand-by timers driven by real inactivity, battery level when the browser exposes it */
(function () {
    'use strict';
    const get = (k, d) => { const v = window.XPSettings ? XPSettings.get(k) : undefined; return v === undefined || v === null ? d : v; };
    const DEF = { dblClickMs: 500, trails: false, trailLen: 8, ctrlLoc: false, keyDelay: 500, keyRate: 30, monitorMin: 0, standbyMin: 0, powerScheme: 'home' };
    const cfg = k => get(k, DEF[k]);

    /* ---------- mouse: double-click speed ---------- */
    // The browser reports mousedown with detail 1 (first press) and detail 2 (second press of a double-click); the time between the two
    // presses is what Windows calls the double-click speed. Native double-clicks allow ~500 ms; a faster setting rejects slower ones.
    let t1 = 0, t2 = 0;
    document.addEventListener('mousedown', e => { if (e.button !== 0) return; if (e.detail === 1) { t1 = e.timeStamp; t2 = 0; } else if (e.detail === 2) t2 = e.timeStamp; }, true);
    document.addEventListener('dblclick', e => { const ms = cfg('dblClickMs'); if (ms < 500 && t2 && t2 - t1 > ms) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);

    /* ---------- mouse: trails + CTRL location ---------- */
    let cv = null, pts = [], mx = 0, my = 0, raf = 0;
    function trailLoop() {
        if (!cv) return; const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
        pts.forEach((p, i) => { const a = (i + 1) / pts.length; g.globalAlpha = a * .7; g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x, p.y + 15); g.lineTo(p.x + 4, p.y + 11); g.lineTo(p.x + 10, p.y + 11); g.closePath(); g.fill(); g.stroke(); });
        raf = requestAnimationFrame(trailLoop);
    }
    function trailsOn(on) {
        if (!on) { if (cv) { cv.remove(); cv = null; cancelAnimationFrame(raf); } pts = []; return; }
        if (cv) return; cv = document.createElement('canvas'); cv.id = 'xp-trails'; cv.width = innerWidth; cv.height = innerHeight; cv.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999980'; document.body.appendChild(cv); trailLoop();
    }
    addEventListener('resize', () => { if (cv) { cv.width = innerWidth; cv.height = innerHeight; } });
    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; if (cv) { pts.push({ x: mx, y: my }); while (pts.length > cfg('trailLen')) pts.shift(); } }, true);
    document.addEventListener('keydown', e => {
        if (e.key === 'Control' && !e.repeat && cfg('ctrlLoc')) { const r = document.createElement('div'); r.className = 'xp-ripple'; r.style.left = mx + 'px'; r.style.top = my + 'px'; document.body.appendChild(r); setTimeout(() => r.remove(), 900); }
    }, true);

    /* ---------- keyboard: repeat delay / rate ---------- */
    const down = {};
    document.addEventListener('keyup', e => { delete down[e.code]; }, true);
    document.addEventListener('keydown', e => {
        const d = cfg('keyDelay'), rate = cfg('keyRate'); if (d === 500 && rate >= 30) { if (!e.repeat) down[e.code] = { t: e.timeStamp, last: e.timeStamp }; return; }
        if (!e.repeat) { down[e.code] = { t: e.timeStamp, last: e.timeStamp }; return; }
        const st = down[e.code] || (down[e.code] = { t: e.timeStamp - d, last: 0 });
        if (e.timeStamp - st.t < d || e.timeStamp - st.last < 1000 / rate) { e.preventDefault(); e.stopImmediatePropagation(); } else st.last = e.timeStamp;
    }, true);

    /* ---------- network ---------- */
    function netInfo() { const c = navigator.connection || {}; return { online: navigator.onLine, type: c.effectiveType || '', downlink: c.downlink, rtt: c.rtt, saveData: !!c.saveData }; }
    function paintNet() { const i = document.querySelector('#tray .tray-icon img[alt=Net]'); if (!i) return; const n = netInfo(); i.parentNode.title = n.online ? 'Local Area Connection\nSpeed: ' + (n.downlink ? n.downlink + ' Mbps' : 'connected') + '\nStatus: Connected' : 'Local Area Connection\nStatus: Network cable unplugged'; i.style.opacity = n.online ? '' : '.45'; i.style.filter = n.online ? '' : 'grayscale(1)'; }
    addEventListener('online', () => { paintNet(); if (window.XPSound) XPSound.play('notify'); }); addEventListener('offline', () => { paintNet(); if (window.XPSound) XPSound.play('warning'); });
    async function repair() { const t0 = performance.now(); try { const r = await fetch('./index.html?ping=' + Date.now(), { method: 'HEAD', cache: 'no-store' }); return { ok: r.ok, ms: Math.round(performance.now() - t0) }; } catch (e) { return { ok: false, ms: Math.round(performance.now() - t0) }; } }

    /* ---------- power: monitor off + stand by ---------- */
    let mon = null, stb = null, overlay = null;
    function wake() { if (overlay) { overlay.remove(); overlay = null; } }
    function arm() {
        clearTimeout(mon); clearTimeout(stb); const desk = document.getElementById('desktop'); if (!desk || desk.classList.contains('hidden')) { mon = setTimeout(arm, 5000); return; }
        const m = +cfg('monitorMin'), s = +cfg('standbyMin');
        if (m > 0) mon = setTimeout(() => { if (overlay) return; overlay = document.createElement('div'); overlay.id = 'xp-monoff'; overlay.style.cssText = 'position:fixed;inset:0;background:#000;z-index:9999995;cursor:none'; document.body.appendChild(overlay); }, m * 60000);
        if (s > 0) stb = setTimeout(() => { wake(); if (window.XPPower) XPPower.standBy(); }, s * 60000);
    }
    ['mousemove', 'mousedown', 'keydown', 'wheel', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { wake(); arm(); }, true));
    const SCHEMES = { home: ['Home/Office Desk', 20, 0], portable: ['Portable/Laptop', 15, 30], presentation: ['Presentation', 0, 0], always: ['Always On', 0, 0], minimal: ['Minimal Power Management', 15, 0], battery: ['Max Battery', 5, 10] };
    function battery() { return navigator.getBattery ? navigator.getBattery().then(b => ({ level: Math.round(b.level * 100), charging: b.charging })).catch(() => null) : Promise.resolve(null); }

    function applyAll() { trailsOn(!!cfg('trails')); arm(); paintNet(); }
    if (window.XPSettings) XPSettings.onChange(k => { if (['trails', 'monitorMin', 'standbyMin'].includes(k)) applyAll(); });
    document.addEventListener('DOMContentLoaded', () => setTimeout(applyAll, 300));
    window.XPInput = { cfg, DEF, netInfo, repair, SCHEMES, battery, applyAll, paintNet };
})();
