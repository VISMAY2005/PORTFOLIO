/* desktop.js — desktop icons (selection, rubber band, drag reorder, persisted order), desktop context menus,
   Run dialog, and the two-column Start Menu with nested All Programs (VISMAY XP 2.0). */
(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const H = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const box = () => $('desktop-icons');

    /* ---------- Run / command launcher (shared with cmd 'start' and Task Manager 'New Task') ---------- */
    const ALIAS = { notepad: 'notepad', calc: 'calc', calculator: 'calc', cmd: 'cmd', explorer: 'explorer', taskmgr: 'taskmgr', control: 'control', chrome: 'chrome', iexplore: 'ie', mycomputer: 'mycomputer', 'my computer': 'mycomputer', about: 'about', projects: 'projects', resume: 'resume', snake: 'snake', achievements: 'achievements', workshops: 'workshops', photography: 'photography', gallery: 'gallery', paint: 'paint', mspaint: 'paint', wordpad: 'wordpad', wmplayer: 'media', msn: 'messenger', msnmsgr: 'messenger', messenger: 'messenger', winmine: 'minesweeper', minesweeper: 'minesweeper', sol: 'solitaire', solitaire: 'solitaire', freecell: 'freecell', spider: 'spider', spiderSolitaire: 'spider', spider_solitaire: 'spider', 'spider solitaire': 'spider', pinball: 'pinball', gallery: 'gallery', recycle: 'recycle' };
    function runCommand(t) {
        t = String(t || '').trim().replace(/^"|"$/g, ''); if (!t) return false;
        if (/^https?:\/\//i.test(t) || /^www\./i.test(t)) { XPApps.open('chrome', { url: /^www\./i.test(t) ? 'http://' + t : t }); return true; }
        const k = t.toLowerCase().replace(/\.exe$/, '');
        if (ALIAS[k] && XPApps.defs[ALIAS[k]] || (ALIAS[k] && APPS[ALIAS[k]])) { ALIAS[k] && (XPApps.defs[ALIAS[k]] ? XPApps.open(ALIAS[k]) : openWindow(ALIAS[k])); return true; }
        const p = XPFS.resolve(XPFS.USER_HOME, t); if (XPFS.exists(p)) { XPOpen.open(p); return true; }
        XPDialog.alert('Windows cannot find \'' + t + '\'. Make sure you typed the name correctly, and then try again.', t, 'error'); return false;
    }
    XPApps.runCommand = runCommand;
    XPApps.register('run', { title: 'Run', icon: 'run', width: 380, height: 170, singleton: true, mount(root, ctx) {
        root.innerHTML = `<div class="run"><div class="rt">${XPI.img('run', 32)}<span>Type the name of a program, folder, document, or Internet resource, and Windows will open it for you.</span></div><div class="rr"><label>Open:</label><input class="ri" spellcheck="false" autocomplete="off"></div><div class="rb"><button class="xp-btn def ok">OK</button><button class="xp-btn cn">Cancel</button><button class="xp-btn bw">Browse...</button></div></div>`;
        const i = root.querySelector('.ri'); i.focus();
        const go = () => { if (runCommand(i.value)) ctx.close(); };
        root.querySelector('.ok').onclick = go; root.querySelector('.cn').onclick = () => ctx.close();
        root.querySelector('.bw').onclick = async () => { const f = await XPExplorer.pick({ mode: 'open', start: XPFS.MY_DOCS }); if (f) i.value = f; };
        i.onkeydown = e => { if (e.key === 'Enter') go(); if (e.key === 'Escape') ctx.close(); };
    } });

    /* ---------- desktop icons ---------- */
    const SYSTEM_ICONS = [
        ['my-computer', 'My Computer', () => XPApps.open('mycomputer')],
        ['folder-documents', 'My Documents', () => XPApps.open('explorer', { path: XPFS.MY_DOCS })],
        ['app-achievements', 'My Achievements', () => XPApps.open('achievements')],
        ['app-workshops', 'My Workshops', () => XPApps.open('workshops')],
        ['app-photography', 'My Photography', () => XPApps.open('photography')],
        ['folder-pictures', 'My Gallery', () => XPApps.open('gallery')],
        ['recycle-empty', 'Recycle Bin', () => XPApps.open('recycle')]
    ];
    let sel = new Set();
    const labelOf = el => el.querySelector('span').textContent.trim();
    function makeSystemIcon(key, label, fn) {
        const d = document.createElement('div'); d.className = 'icon sys'; d.dataset.k = 'sys:' + label;
        d.innerHTML = XPI.img(key, 32) + '<span></span>'; d.querySelector('span').textContent = label; d.addEventListener('dblclick', fn); d._open = fn; return d;
    }
    function fsIcons() {
        box().querySelectorAll('.icon.fs').forEach(e => e.remove());
        XPFS.list(XPFS.DESKTOP).forEach(n => {
            const d = document.createElement('div'); d.className = 'icon fs'; d.dataset.k = 'fs:' + n.path; d.dataset.path = n.path;
            d.innerHTML = (n.type === 'dir' ? XPI.img('folder', 32) : XPI.img(XPI.forFile(n.name), 32)) + '<span></span>'; d.querySelector('span').textContent = n.name;
            d._open = () => XPOpen.open(n.path); d.addEventListener('dblclick', d._open); box().appendChild(d);
        });
        applyOrder();
    }
    function keyOf(el) { if (!el.dataset.k) el.dataset.k = 'app:' + labelOf(el); return el.dataset.k; }
    function applyOrder() {
        const order = XPSettings.get('iconOrder') || [], els = [...box().querySelectorAll('.icon')];
        if (!order.length) return;
        els.sort((a, b) => { const ia = order.indexOf(keyOf(a)), ib = order.indexOf(keyOf(b)); return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib); }).forEach(e => box().appendChild(e));
    }
    function saveOrder() { XPSettings.set('iconOrder', [...box().querySelectorAll('.icon')].map(keyOf)); }
    function arrange(by) {
        const els = [...box().querySelectorAll('.icon')];
        els.sort((a, b) => by === 'type' ? ((a.classList.contains('fs') ? 1 : 0) - (b.classList.contains('fs') ? 1 : 0) || labelOf(a).localeCompare(labelOf(b))) : labelOf(a).localeCompare(labelOf(b), undefined, { sensitivity: 'base' })).forEach(e => box().appendChild(e)); saveOrder();
    }
    function paintSel() { box().querySelectorAll('.icon').forEach(e => e.classList.toggle('sel', sel.has(e))); }
    function bindDesktop() {
        const b = box(); if (!b || b._bound) return; b._bound = true;
        // recycle bin icon reflects full/empty
        const syncBin = () => { const r = [...b.querySelectorAll('.icon.sys')].find(e => e.dataset.k === 'sys:Recycle Bin'); if (r) { r.querySelector('img').outerHTML = XPI.img(XPFS.binCount() ? 'recycle-full' : 'recycle-empty', 32); } };
        b.addEventListener('mousedown', e => {
            const ic = e.target.closest('.icon'); if (e.button !== 0) return;
            if (ic) { if (e.ctrlKey) { sel.has(ic) ? sel.delete(ic) : sel.add(ic); } else if (!sel.has(ic)) sel = new Set([ic]); paintSel(); startDrag(e, ic); }
        });
        b.addEventListener('contextmenu', e => { const ic = e.target.closest('.icon'); if (!ic) return; e.preventDefault(); e.stopPropagation(); if (!sel.has(ic)) { sel = new Set([ic]); paintSel(); } iconMenu(e.clientX, e.clientY, ic); });
        // desktop surface: rubber band + context menu
        const dsk = $('desktop');
        dsk.addEventListener('mousedown', e => {
            if (e.button !== 0 || e.target.closest('.icon') || e.target.closest('.window') || e.target.closest('#taskbar') || e.target.closest('#start-menu')) return;
            if (!e.ctrlKey) { sel.clear(); paintSel(); }
            const base = new Set(sel), band = document.createElement('div'); band.className = 'dk-band'; dsk.appendChild(band); const sx = e.clientX, sy = e.clientY;
            const mv = ev => { const l = Math.min(sx, ev.clientX), t = Math.min(sy, ev.clientY), w = Math.abs(ev.clientX - sx), h = Math.abs(ev.clientY - sy); Object.assign(band.style, { left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px' }); sel = new Set(base); b.querySelectorAll('.icon').forEach(i => { const r = i.getBoundingClientRect(); if (r.left < l + w && r.right > l && r.top < t + h && r.bottom > t) sel.add(i); }); paintSel(); };
            const up = () => { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); band.remove(); };
            document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
        });
        dsk.addEventListener('contextmenu', e => { if (e.target.closest('.icon') || e.target.closest('.window') || e.target.closest('#taskbar') || e.target.closest('#start-menu')) return; e.preventDefault(); desktopMenu(e.clientX, e.clientY); });
        document.addEventListener('keydown', e => { if ($('desktop').classList.contains('hidden') || e.target.closest('input,textarea') || XPWM.focusedId()) return; if (e.key === 'Delete') delSel(); if (e.key === 'F2') renameSel(); if (e.key === 'F5') { e.preventDefault(); refresh(); } if (e.key === 'Enter') sel.forEach(i => i._open ? i._open() : i.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))); });
        XPFS.onChange(ev => { if (ev.type === 'bin') syncBin(); if (['create', 'delete', 'rename', 'write'].includes(ev.type)) fsIcons(); });
        syncBin();
    }
    // drag to reorder (the icon is dropped before the icon under the pointer) or into an Explorer/Recycle Bin
    function startDrag(e, ic) {
        const sx = e.clientX, sy = e.clientY; let ghost = null, moved = false;
        const mv = ev => { if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return; moved = true; if (!ghost) { ghost = ic.cloneNode(true); ghost.style.cssText = 'position:fixed;opacity:.6;pointer-events:none;z-index:99999'; document.body.appendChild(ghost); } ghost.style.left = (ev.clientX - 30) + 'px'; ghost.style.top = (ev.clientY - 20) + 'px'; };
        const up = ev => {
            document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); if (ghost) ghost.remove(); if (!moved) return;
            const t = document.elementFromPoint(ev.clientX, ev.clientY), over = t && t.closest('.icon');
            if (over && !sel.has(over)) { if (over.dataset.k === 'sys:Recycle Bin') { [...sel].filter(i => i.classList.contains('fs')).forEach(i => XPFS.trash(i.dataset.path)); return; } if (over.classList.contains('fs') && XPFS.isDir(over.dataset.path)) { [...sel].filter(i => i.classList.contains('fs')).forEach(i => { try { XPFS.move(i.dataset.path, over.dataset.path); } catch (er) { } }); return; } [...sel].forEach(i => box().insertBefore(i, over)); saveOrder(); }
            else if (!over && t && t.closest('#desktop-icons, #desktop') && !t.closest('.window')) { const last = box().lastElementChild; [...sel].forEach(i => box().appendChild(i)); saveOrder(); }
        };
        document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
    }
    function delSel() { [...sel].filter(i => i.classList.contains('fs')).forEach(i => { try { XPFS.trash(i.dataset.path); } catch (e) { XPDialog.alert(e.message, 'Delete', 'error'); } }); sel.clear(); }
    async function renameSel() { const i = [...sel].find(x => x.classList.contains('fs')); if (!i) return; const nv = await XPDialog.prompt('Type a new name:', XPFS.basename(i.dataset.path), 'Rename'); if (nv) try { XPFS.rename(i.dataset.path, nv); } catch (e) { XPDialog.alert(e.message, 'Rename', 'error'); } }
    function refresh() { fsIcons(); const d = $('desktop-icons'); d.style.opacity = .4; setTimeout(() => d.style.opacity = '', 120); }
    function iconMenu(x, y, ic) {
        const fs = ic.classList.contains('fs');
        XPMenu.show(x, y, [{ label: 'Open', bold: true, action: () => ic._open ? ic._open() : ic.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })) }].concat(fs ? ['-', { label: 'Cut', action: () => XPFS.clipboard.set([ic.dataset.path], true) }, { label: 'Copy', action: () => XPFS.clipboard.set([ic.dataset.path], false) }, '-', { label: 'Delete', action: delSel }, { label: 'Rename', action: renameSel }] : (ic.dataset.k === 'sys:Recycle Bin' ? ['-', { label: 'Empty Recycle Bin', action: async () => { if (XPFS.binCount() && await XPDialog.confirm('Are you sure you want to delete all the items in the Recycle Bin?', 'Confirm Multiple File Delete')) XPFS.emptyBin(); } }] : [])));
    }
    function desktopMenu(x, y) {
        XPMenu.show(x, y, [
            { label: 'Arrange Icons By', submenu: [{ label: 'Name', action: () => arrange('name') }, { label: 'Type', action: () => arrange('type') }] },
            { label: 'Refresh', action: refresh }, '-',
            { label: 'Paste', disabled: !XPFS.clipboard.get(), action: () => { try { XPFS.paste(XPFS.DESKTOP); } catch (e) { XPDialog.alert(e.message, 'Paste', 'error'); } } }, '-',
            { label: 'New', submenu: [{ label: 'Folder', action: () => { XPFS.newFolder(XPFS.DESKTOP); } }, { label: 'Text Document', action: () => { const n = XPFS.uniqueName(XPFS.DESKTOP, 'New Text Document.txt'); XPFS.writeFile(XPFS.join(XPFS.DESKTOP, n), ''); } }] }, '-',
            { label: 'Properties', action: () => XPApps.open('control', { page: 'display' }) }]);
    }

    /* ---------- Start Menu (rebuilt from the app registry) ---------- */
    const ico = (key, s) => XPI.img(key, s || 32);
    function buildStart() {
        const body = document.querySelector('#start-menu .start-body'); if (!body) return;
        const item = (key, strong, sub, fn, cls) => { const d = document.createElement('div'); d.className = 'start-item' + (cls ? ' ' + cls : ''); d.innerHTML = ico(key) + `<div class="text"><strong>${H(strong)}</strong>${sub ? '<br><span>' + H(sub) + '</span>' : ''}</div>`; d.addEventListener('click', () => { closeStart(); fn(); }); return d; };
        const line = () => { const l = document.createElement('div'); l.className = 'line'; return l; };
        const left = document.createElement('div'); left.className = 'col-left';
        left.append(item('internet-explorer', 'Internet', 'Internet Explorer', () => openWindow('ie')), item('chrome', 'Internet', 'Google Chrome', () => openWindow('chrome')), item('app-contact', 'E-mail', 'Contact Me', () => openWindow('contact')), line());
        [['notepad', 'Notepad', 'notepad'], ['calculator', 'Calculator', 'calc'], ['command-prompt', 'Command Prompt', 'cmd'], ['explorer', 'Windows Explorer', 'explorer'], ['task-manager', 'Task Manager', 'taskmgr']].forEach(a => left.append(item(a[0], a[1], '', () => XPApps.open(a[2]), 'sm')));
        const all = document.createElement('div'); all.className = 'start-item allp'; all.innerHTML = '<div class="text"><strong>All Programs</strong></div><span class="arr">&#9654;</span>'; left.append(line(), all);
        all.addEventListener('mouseenter', () => showPrograms(all)); all.addEventListener('click', e => { e.stopPropagation(); showPrograms(all); });
        const right = document.createElement('div'); right.className = 'col-right';
        const r = (key, label, fn, bold) => { const d = document.createElement('div'); d.className = 'start-item sm' + (bold ? ' bold' : ''); d.innerHTML = ico(key) + '<span>' + H(label) + '</span>'; d.addEventListener('click', () => { closeStart(); fn(); }); return d; };
        right.append(r('folder-documents', 'My Documents', () => XPApps.open('explorer', { path: XPFS.MY_DOCS }), 1), r('folder-pictures', 'My Pictures', () => XPApps.open('explorer', { path: XPFS.MY_PICS }), 1), r('folder-music', 'My Music', () => XPApps.open('explorer', { path: XPFS.MY_MUSIC }), 1), r('my-computer', 'My Computer', () => XPApps.open('mycomputer'), 1), line(),
            r('app-projects', 'My Projects', () => openWindow('projects')), r('app-about', 'About Me', () => openWindow('about')), r('app-achievements', 'My Achievements', () => XPApps.open('achievements')), r('app-workshops', 'My Workshops', () => XPApps.open('workshops')), r('app-photography', 'My Photography', () => XPApps.open('photography')), r('folder-pictures', 'My Gallery', () => XPApps.open('gallery')), line(),
            r('control-panel', 'Control Panel', () => XPApps.open('control')), r('search', 'Search', () => openWindow('chrome', { url: 'http://search.xp/' })), r('run', 'Run...', () => XPApps.open('run')));
        body.innerHTML = ''; body.append(left, right);
        document.querySelectorAll('#start-menu .user-avatar-sm').forEach(i => i.src = window.PROFILE_PHOTO);
        XPSettings.apply('userName');
    }
    function closeStart() { const m = $('start-menu'); if (m) m.classList.add('hidden'); const p = $('xp-programs'); if (p) p.remove(); }
    function showPrograms(anchor) {
        let p = $('xp-programs'); if (p) p.remove(); p = document.createElement('div'); p.id = 'xp-programs'; p.className = 'xp-menu prog';
        const G = [
            ['Accessories', [['notepad', 'Notepad', 'notepad'], ['calculator', 'Calculator', 'calc'], ['command-prompt', 'Command Prompt', 'cmd'], ['explorer', 'Windows Explorer', 'explorer'], ['run', 'Run...', 'run']]],
            ['System Tools', [['task-manager', 'Task Manager', 'taskmgr'], ['control-panel', 'Control Panel', 'control']]],
            ['Portfolio', [['app-about', 'About Me', () => openWindow('about')], ['app-projects', 'My Projects', () => openWindow('projects')], ['app-achievements', 'My Achievements', 'achievements'], ['app-workshops', 'My Workshops', 'workshops'], ['app-photography', 'My Photography', 'photography'], ['folder-pictures', 'My Gallery', 'gallery'], ['app-resume', 'My Resume', 'resume']]],
            ['Games', [['game-minesweeper', 'Minesweeper', 'minesweeper'], ['game-solitaire', 'Solitaire', 'solitaire'], ['game-freecell', 'FreeCell', 'freecell'], ['game-spider', 'Spider Solitaire', 'spider'], ['game-snake', 'Snake', () => openWindow('snake')], ['game-wolf', 'Wolfenstein', () => openWindow('wolfenstein')]]],
            ['Internet', [['internet-explorer', 'Internet Explorer', () => openWindow('ie')], ['chrome', 'Google Chrome', () => openWindow('chrome')], ['messenger', 'Windows Messenger', 'messenger']]]
        ];
        const r = anchor.getBoundingClientRect(); document.body.appendChild(p);
        G.forEach(g => { const d = document.createElement('div'); d.className = 'mi sub'; d.innerHTML = ico(g[1][0][0], 16) + ' ' + H(g[0]); p.appendChild(d); d.addEventListener('mouseenter', () => { p.querySelectorAll('.xp-menu').forEach(x => x.remove()); const s = document.createElement('div'); s.className = 'xp-menu'; g[1].forEach(it => { const e = document.createElement('div'); e.className = 'mi'; e.innerHTML = ico(it[0], 16) + ' ' + H(it[1]); e.addEventListener('click', ev => { ev.stopPropagation(); closeStart(); typeof it[2] === 'function' ? it[2]() : XPApps.open(it[2]); }); s.appendChild(e); }); p.appendChild(s); const pr = d.getBoundingClientRect(); s.style.left = (pr.right - 2) + 'px'; s.style.top = (pr.top - 2) + 'px'; }); });
        p.style.left = (r.right) + 'px'; p.style.top = Math.max(0, r.top - 120) + 'px';
    }
    document.addEventListener('mousedown', e => { const p = $('xp-programs'); if (p && !p.contains(e.target) && !e.target.closest('.allp')) p.remove(); }, true);

    function init() {
        SYSTEM_ICONS.slice().reverse().forEach(s => box().insertBefore(makeSystemIcon(s[0], s[1], s[2]), box().firstChild));
        document.querySelectorAll('#desktop-icons .icon:not(.sys)').forEach(keyOf);
        XPFS.init().then(() => { fsIcons(); bindDesktop(); buildStart(); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
    window.XPDesktop = { refresh, arrange, buildStart, runCommand };
})();
