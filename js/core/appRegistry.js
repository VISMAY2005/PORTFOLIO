/* appRegistry.js — the ONE application registry (VISMAY XP 2.0)
   Native apps register here; they are also added to script.js's APPS table so openWindow(),
   the taskbar, desktop icons and the Start Menu all treat every app the same way.

   XPApps.register('notepad', {
       title: 'Untitled - Notepad', icon: 'notepad' (key in windows-xp-icons.js), width, height,
       menu: 'Accessories' (Start > All Programs folder), singleton: false,
       mount(root, ctx) {...}   // ctx: { id, win, opts, setTitle(t), onClose(fn), close() }
   });                                                                                          */
(function () {
    'use strict';
    const defs = {};
    function register(id, def) {
        def.id = id; defs[id] = def;
        APPS[id] = Object.assign(APPS[id] || {}, { title: def.title, icon: XPI.get(def.icon, 16), iconKey: def.icon, type: 'native', width: def.width, height: def.height, mount: def.mount, menu: def.menu, singleton: !!def.singleton });
    }
    function mount(def, id, root, opts) {
        const win = document.getElementById(id);
        const ctx = {
            id, win, opts, root,
            setTitle(t) { const el = win.querySelector('.tb-title'); if (el) el.textContent = t; const tt = document.querySelector('#task-' + id + ' .tt'); if (tt) tt.textContent = t; const r = XPWM.get(id); if (r) r.title = t; },
            onClose(fn) { XPWM.onClose(id, fn); },
            close() { XPWM.close(id); }
        };
        try { def.mount(root, ctx); } catch (e) { console.error('App failed to start:', def.id, e); root.innerHTML = '<div style="padding:12px;font:11px Tahoma">This program could not be started.<br><small>' + String(e.message).replace(/</g, '&lt;') + '</small></div>'; }
    }
    // open (singleton apps focus the existing window instead of duplicating)
    function open(id, opts) {
        const def = defs[id];
        if (def && def.singleton) { const ex = XPWM.list().find(r => r.app === id); if (ex) { XPWM.focus(ex.id); return ex.id; } }
        openWindow(id, opts || {});
        return XPWM.focusedId();
    }
    window.XPApps = { register, mount, open, defs, list: () => Object.values(defs) };
})();
