/* ==========================================================================
   xpwm.js — the ONE shared window manager (VISMAY XP 2.0)
   Loaded AFTER script.js. It replaces the old per-function window logic
   (minimize / maximize / close / drag / taskbar) so every application,
   built-in or new, behaves identically.

   Window-control artwork comes from the user's own PNGs:
     assets/ui/minimize.png  assets/ui/maximize.png  assets/ui/restore.png  assets/ui/close.png
   (maximize / restore may be added later; the buttons still work without them.)
   ========================================================================== */
(function () {
    'use strict';

    const ICONS = {
        minimize: './assets/ui/minimize.png',
        maximize: './assets/ui/maximize.png',
        restore:  './assets/ui/restore.png',
        close:    './assets/ui/close.png'
    };
    // keep the legacy constant in script.js pointing at the real files
    try { WINDOW_CONTROL_ICONS.minimize = ICONS.minimize; WINDOW_CONTROL_ICONS.maximize = ICONS.maximize; WINDOW_CONTROL_ICONS.close = ICONS.close; } catch (e) { }

    // there is no dedicated 'restore' picture yet: until assets/ui/restore.png exists the maximize picture is reused
    const uiFiles = (window.XP_ICON_INDEX && window.XP_ICON_INDEX.ui) || [];
    let restoreSrc = uiFiles.some(f => /^restore\./i.test(f)) ? ICONS.restore : ICONS.maximize;
    const TASKBAR_H = 30;
    const registry = new Map();          // id -> { id, app, title, icon, cleanup: [] }
    let focusedId = null;
    let zTop = 100;
    const listeners = {};                // simple event bus: open / close / focus / change

    function emit(ev, data) { (listeners[ev] || []).forEach(fn => { try { fn(data); } catch (e) { console.error(e); } }); }
    function on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); }

    function areaEl() { return document.getElementById('window-area'); }
    function workArea() {
        const d = document.getElementById('desktop');
        const h = (d ? d.clientHeight : window.innerHeight) - TASKBAR_H;
        return { w: (d ? d.clientWidth : window.innerWidth), h: h };
    }

    /* ---- shared control buttons (HTML used by script.js's title bar) ---- */
    function controlsHTML(id, opts) {
        opts = opts || {};
        const btn = (cls, act, label, src) =>
            `<button type="button" class="xpwc xpwc-${cls}" data-act="${act}" title="${label}" aria-label="${label}" onmousedown="event.stopPropagation()" onclick="XPWM.control('${id}','${act}')"><img src="${src}" alt="" draggable="false" onerror="this.parentNode.classList.add('noimg');this.remove()"></button>`;
        return `<div class="controls xpwc-group">` +
            (opts.noMin ? '' : btn('min', 'min', 'Minimize', ICONS.minimize)) +
            (opts.noMax ? '' : btn('max', 'max', 'Maximize', ICONS.maximize)) +
            btn('close', 'close', 'Close', ICONS.close) + `</div>`;
    }

    function control(id, act) {
        if (act === 'min') minimize(id);
        else if (act === 'max') toggleMaximize(id);
        else if (act === 'close') close(id);
    }

    /* ---- registration: called automatically by the patched addToTaskbar ---- */
    function register(id, app, title, icon) {
        const win = document.getElementById(id);
        if (!win || registry.has(id)) return;
        registry.set(id, { id, app, title, icon, cleanup: [], opened: Date.now() });
        win.setAttribute('tabindex', '-1');
        win.addEventListener('mousedown', () => focus(id), true);
        // title-bar double click toggles maximize (XP behaviour)
        const tb = win.querySelector('.title-bar');
        if (tb) tb.addEventListener('dblclick', e => { if (!e.target.closest('.controls')) toggleMaximize(id); });
        addResizer(win, id);
        win.classList.add('xp-opening');
        setTimeout(() => win.classList.remove('xp-opening'), 160);
        // cascade position so windows do not stack exactly
        const n = registry.size - 1;
        if (!win.dataset.placed) {
            win.style.left = (40 + (n % 8) * 26) + 'px';
            win.style.top = (24 + (n % 8) * 26) + 'px';
            win.dataset.placed = '1';
        }
        focus(id);
        emit('open', registry.get(id));
        emit('change');
    }

    /* ---- focus / z-order ---- */
    function focus(id) {
        const win = document.getElementById(id);
        if (!win) return;
        if (win.dataset.minimized === 'true') restoreFromMin(id);
        zTop++; win.style.zIndex = zTop;
        try { zIndex = Math.max(zIndex, zTop); } catch (e) { }
        focusedId = id;
        document.querySelectorAll('.window').forEach(w => w.classList.toggle('inactive', w.id !== id));
        document.querySelectorAll('.taskbar-tab').forEach(t => t.classList.toggle('active', t.id === 'task-' + id));
        emit('focus', id);
    }

    function topVisible(except) {
        let best = null, bz = -1;
        registry.forEach((_, id) => {
            if (id === except) return;
            const w = document.getElementById(id);
            if (w && w.dataset.minimized !== 'true' && (+w.style.zIndex || 0) > bz) { best = id; bz = +w.style.zIndex || 0; }
        });
        return best;
    }

    /* ---- minimize / restore ---- */
    function minimize(id) {
        if (window.XPSound) XPSound.play('minimize');
        const win = document.getElementById(id);
        if (!win) return;
        win.style.display = 'none';
        win.dataset.minimized = 'true';
        const t = document.getElementById('task-' + id); if (t) t.classList.remove('active');
        if (focusedId === id) { focusedId = null; const nxt = topVisible(id); if (nxt) focus(nxt); }
        emit('change');
    }
    function restoreFromMin(id) {
        const win = document.getElementById(id);
        if (!win) return;
        win.style.display = 'flex';
        win.dataset.minimized = 'false';
    }

    /* ---- maximize / restore ---- */
    function toggleMaximize(id) {
        if (window.XPSound) XPSound.play(document.getElementById(id) && document.getElementById(id).classList.contains('maximized') ? 'restore' : 'maximize');
        const win = document.getElementById(id);
        if (!win) return;
        const btn = win.querySelector('.xpwc-max img');
        if (win.dataset.maximized === 'true') {
            win.style.left = win.dataset.rl; win.style.top = win.dataset.rt;
            win.style.width = win.dataset.rw; win.style.height = win.dataset.rh;
            win.dataset.maximized = 'false';
            win.classList.remove('maximized');
            if (btn) btn.src = ICONS.maximize;
        } else {
            win.dataset.rl = win.style.left; win.dataset.rt = win.style.top;
            win.dataset.rw = win.style.width; win.dataset.rh = win.style.height;
            const wa = workArea();
            win.style.left = '0px'; win.style.top = '0px';
            win.style.width = wa.w + 'px'; win.style.height = wa.h + 'px';
            win.dataset.maximized = 'true';
            win.classList.add('maximized');
            if (btn) btn.src = restoreSrc;
        }
        const b = win.querySelector('.xpwc-max');
        if (b) { const m = win.dataset.maximized === 'true'; b.title = m ? 'Restore Down' : 'Maximize'; b.setAttribute('aria-label', b.title); }
        focus(id);
        emit('change');
    }

    /* ---- close: dispose app resources, remove taskbar entry ---- */
    function onClose(id, fn) { const r = registry.get(id); if (r) r.cleanup.push(fn); }
    function close(id) {
        const win = document.getElementById(id);
        const rec = registry.get(id);
        if (rec) {
            // an app may veto by returning false from a cleanup (e.g. unsaved Notepad)
            for (const fn of rec.cleanup.slice()) { try { if (fn() === false) return false; } catch (e) { console.error(e); } }
        }
        try { if (window.XPB) XPB.dispose(id); } catch (e) { }
        if (win) win.remove();
        const t = document.getElementById('task-' + id); if (t) t.remove();
        registry.delete(id);
        if (focusedId === id) { focusedId = null; const nxt = topVisible(id); if (nxt) focus(nxt); }
        emit('close', id);
        emit('change');
        return true;
    }

    /* ---- dragging with desktop bounds; listeners are always removed ---- */
    function drag(e, id) {
        if (e.button !== undefined && e.button !== 0) return;
        if (e.target.closest && e.target.closest('.controls')) return;
        const win = document.getElementById(id);
        if (!win) return;
        focus(id);
        if (win.dataset.maximized === 'true') return;
        const sx = e.clientX, sy = e.clientY, ox = win.offsetLeft, oy = win.offsetTop;
        const shield = document.createElement('div');       // keeps iframes from swallowing mouse events
        shield.style.cssText = 'position:fixed;inset:0;z-index:99999;cursor:default';
        document.body.appendChild(shield);
        const wa = workArea();
        function move(ev) {
            let nx = ox + ev.clientX - sx, ny = oy + ev.clientY - sy;
            nx = Math.max(-win.offsetWidth + 80, Math.min(wa.w - 60, nx));
            ny = Math.max(0, Math.min(wa.h - 24, ny));
            win.style.left = nx + 'px'; win.style.top = ny + 'px';
        }
        function up() {
            document.removeEventListener('mousemove', move);
            document.removeEventListener('mouseup', up);
            shield.remove();
        }
        document.addEventListener('mousemove', move);
        document.addEventListener('mouseup', up);
        e.preventDefault();
    }

    /* ---- bottom-right resize grip ---- */
    function addResizer(win, id) {
        if (win.querySelector('.xp-grip')) return;
        const g = document.createElement('div');
        g.className = 'xp-grip';
        g.addEventListener('mousedown', e => {
            if (win.dataset.maximized === 'true') return;
            e.preventDefault(); e.stopPropagation(); focus(id);
            const sx = e.clientX, sy = e.clientY, sw = win.offsetWidth, sh = win.offsetHeight;
            const shield = document.createElement('div');
            shield.style.cssText = 'position:fixed;inset:0;z-index:99999;cursor:nwse-resize';
            document.body.appendChild(shield);
            const move = ev => {
                win.style.width = Math.max(260, sw + ev.clientX - sx) + 'px';
                win.style.height = Math.max(160, sh + ev.clientY - sy) + 'px';
            };
            const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); shield.remove(); };
            document.addEventListener('mousemove', move);
            document.addEventListener('mouseup', up);
        });
        win.appendChild(g);
    }

    /* ---- taskbar buttons (replaces script.js addToTaskbar) ---- */
    function addTaskbarButton(winId, title, app) {
        const bar = document.getElementById('taskbar-apps');
        if (!bar) return;
        const rec = (window.APP_ICON && APP_ICON(app)) || ((typeof APPS !== 'undefined' && APPS[app] && APPS[app].icon) || '');
        const tab = document.createElement('div');
        tab.className = 'taskbar-tab active';
        tab.id = 'task-' + winId;
        tab.title = title;
        tab.innerHTML = `<img src="${rec}" alt="" onerror="this.style.visibility='hidden'"><span class="tt"></span>`;
        tab.querySelector('.tt').textContent = title;
        tab.addEventListener('click', () => {
            const w = document.getElementById(winId); if (!w) return;
            if (w.dataset.minimized === 'true') focus(winId);
            else if (focusedId === winId) minimize(winId);   // XP: clicking the active button minimizes it
            else focus(winId);
        });
        tab.addEventListener('contextmenu', e => {
            e.preventDefault();
            if (window.XPMenu) XPMenu.show(e.clientX, e.clientY, [
                { label: 'Restore', action: () => { const w = document.getElementById(winId); if (w.dataset.maximized === 'true') toggleMaximize(winId); focus(winId); } },
                { label: 'Minimize', action: () => minimize(winId) },
                { label: 'Maximize', action: () => { const w = document.getElementById(winId); if (w.dataset.maximized !== 'true') toggleMaximize(winId); } },
                '-', { label: 'Close', bold: true, action: () => close(winId) }]);
        });
        bar.appendChild(tab);
        register(winId, app, title, rec);
    }

    /* ---- Alt+Tab ---- */
    let altIdx = -1, altBox = null;
    function altList() { return [...registry.keys()].filter(id => document.getElementById(id)); }
    document.addEventListener('keydown', e => {
        if (e.altKey && e.key === 'Tab') {
            const list = altList(); if (list.length < 2) return;
            e.preventDefault();
            const cur = list.indexOf(focusedId);
            altIdx = ((altIdx < 0 ? cur : altIdx) + (e.shiftKey ? -1 : 1) + list.length) % list.length;
            if (!altBox) { altBox = document.createElement('div'); altBox.id = 'xp-alttab'; document.body.appendChild(altBox); }
            altBox.innerHTML = list.map((id, i) => { const r = registry.get(id); return `<div class="at-item${i === altIdx ? ' sel' : ''}"><img src="${r.icon}" onerror="this.style.visibility='hidden'"><span></span></div>`; }).join('') + '<div class="at-title"></div>';
            altBox.querySelectorAll('.at-item span').forEach(s => s.textContent = '');
            altBox.querySelector('.at-title').textContent = registry.get(list[altIdx]).title;
        }
    });
    document.addEventListener('keyup', e => {
        if (e.key === 'Alt' && altBox) {
            const list = altList(); const id = list[altIdx];
            altBox.remove(); altBox = null; altIdx = -1;
            if (id) focus(id);
        }
    });

    /* ---- Show Desktop ---- */
    let hiddenByShowDesktop = [];
    function showDesktop() {
        if (hiddenByShowDesktop.length) {
            hiddenByShowDesktop.forEach(id => { if (document.getElementById(id)) restoreFromMin(id); });
            const last = hiddenByShowDesktop[hiddenByShowDesktop.length - 1];
            hiddenByShowDesktop = []; if (last) focus(last); return;
        }
        registry.forEach((_, id) => { const w = document.getElementById(id); if (w && w.dataset.minimized !== 'true') { hiddenByShowDesktop.push(id); w.style.display = 'none'; } });
    }

    /* ---- override the legacy globals so inline handlers + openWindow use this manager ---- */
    window.minimizeWindow = minimize;
    window.maximizeWindow = toggleMaximize;
    window.closeWindow = close;
    window.dragWindow = drag;
    window.XPWM_addTaskbar = addTaskbarButton;

    window.XPWM = {
        icons: ICONS, controlsHTML, control, register, focus, minimize, maximize: toggleMaximize,
        close, drag, onClose, on, showDesktop,
        list: () => [...registry.values()],
        get: id => registry.get(id),
        focusedId: () => focusedId,
        workArea
    };
})();
