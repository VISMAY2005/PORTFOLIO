/* explorer.js — Windows Explorer / My Computer / Recycle Bin / File Open+Save dialog (VISMAY XP 2.0)
   One implementation, registered as 'explorer', 'mycomputer', 'recycle' and 'pictures'-style folder shortcuts. */
(function () {
    'use strict';
    const H = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const MYCOMP = 'special:mycomputer', BIN = 'special:recycle';
    const fmtSize = n => n < 1024 ? n + ' bytes' : n < 1048576 ? Math.round(n / 1024 * 10) / 10 + ' KB' : n < 1073741824 ? (n / 1048576).toFixed(1) + ' MB' : (n / 1073741824).toFixed(1) + ' GB';
    const fmtDate = t => { const d = new Date(t); return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
    const IMG = /^(jpg|jpeg|png|gif|bmp|webp|ico)$/;
    let dragPaths = null;

    /* ---- thumbnails: generated once with canvas, cached in memory, lazily when scrolled into view ---- */
    const thumbCache = new Map();
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); loadThumb(e.target); } }), { rootMargin: '120px' }) : null;
    function loadThumb(img) {
        const url = img.dataset.src; if (!url) return;
        if (thumbCache.has(url)) { img.src = thumbCache.get(url); return; }
        const big = new Image(); big.decoding = 'async';
        big.onload = () => { try { const r = Math.min(96 / big.naturalWidth, 96 / big.naturalHeight, 1), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(big.naturalWidth * r)); c.height = Math.max(1, Math.round(big.naturalHeight * r)); c.getContext('2d').drawImage(big, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', .8); thumbCache.set(url, d); img.src = d; } catch (e) { img.src = url; } };
        big.onerror = () => { img.style.visibility = 'hidden'; };
        big.src = url;
    }

    function folderIconKey(n) {
        if (n.drive || /^[a-z]:$/i.test(n.path)) return 'drive-hdd';
        const nm = n.name.toLowerCase();
        return { 'my documents': 'folder-documents', 'my pictures': 'folder-pictures', 'my music': 'folder-music', 'my videos': 'folder-videos', 'windows': 'folder-windows', 'program files': 'folder-programs', 'vismay': 'folder-personal', 'desktop': 'folder-desktop' }[nm] || 'folder';
    }
    function iconFor(n, size) { return n.type === 'dir' ? XPI.img(folderIconKey(n), size) : XPI.img(XPI.forFile(n.name), size); }
    function typeName(n) {
        if (n.type === 'dir') return n.drive ? 'Local Disk' : 'File Folder';
        const e = XPFS.ext(n.name).toUpperCase(); return e ? e + ' File' : 'File';
    }

    /* ---- opening files ---- */
    const XPOpen = {
        open(path, siblings) {
            const n = XPFS.get(path); if (!n) return;
            if (n.type === 'dir') return XPApps.open('explorer', { path });
            const e = XPFS.ext(n.name);
            if (['txt', 'md', 'js', 'css', 'html', 'htm', 'json', 'bat', 'ini', 'log', 'cmd'].includes(e)) return XPApps.defs.notepad ? XPApps.open('notepad', { path }) : this.fail(n);
            if (IMG.test(e) && e !== 'ico' && n.__paint) return XPApps.open('paint', { path });
            if (IMG.test(e)) return XPApps.defs.pictures ? XPApps.open('pictures', { path, folder: XPFS.dirname(path) }) : this.fail(n);
            if (['rtf', 'doc'].includes(e)) return XPApps.defs.wordpad ? XPApps.open('wordpad', { path }) : this.fail(n);
            if (e === 'pdf') return XPApps.defs.pdf ? XPApps.open('pdf', { path }) : window.open(XPFS.urlOf(path), '_blank');
            if (['mp3', 'wav', 'mp4', 'avi'].includes(e)) return XPApps.defs.media ? XPApps.open('media', { path }) : this.fail(n);
            if (e === 'exe') return n.name.toLowerCase() === 'cmd.exe' && XPApps.defs.cmd ? XPApps.open('cmd') : n.name.toLowerCase() === 'explorer.exe' ? XPApps.open('explorer') : this.fail(n);
            this.fail(n);
        },
        fail(n) { XPDialog.alert('Windows cannot open this file:\n\n' + n.name + '\n\nTo open this file, Windows needs to know what program created it.', 'Open With', 'warning'); }
    };
    window.XPOpen = XPOpen;

    /* ---- file open / save dialog helper ---- */
    window.XPExplorer = {
        pick(o) { return new Promise(res => { XPApps.open('explorer', { dialog: Object.assign({ mode: 'open', filter: null, name: '', start: XPFS.MY_DOCS }, o), done: res, path: (o && o.start) || XPFS.MY_DOCS, title: o && o.mode === 'save' ? 'Save As' : 'Open' }); }); },
        thumbs: thumbCache
    };

    function mount(root, ctx) {
        const o = ctx.opts || {}, dlg = o.dialog || null;
        let path = o.path || (ctx.id && XPApps.defs[ctx.win.dataset.app] && XPApps.defs[ctx.win.dataset.app].start) || XPFS.MY_DOCS;
        if (o.special) path = o.special;
        let hist = [], hi = -1, view = o.view || (dlg ? 'list' : 'icons'), sort = { k: 'name', asc: true }, sel = new Set(), anchor = null, showTree = false, query = '', items = [], renaming = null, finished = false;
        root.innerHTML = `
<div class="ex">
  ${dlg ? '' : '<div class="ex-menubar"><span data-m="file">File</span><span data-m="edit">Edit</span><span data-m="view">View</span><span data-m="fav">Favorites</span><span data-m="tools">Tools</span><span data-m="help">Help</span></div>'}
  <div class="ex-toolbar">
    <button class="tb" data-a="back" disabled>${XPI.img('nav-back', 24)}<span>Back</span></button>
    <button class="tb" data-a="fwd" disabled>${XPI.img('nav-forward', 24)}</button>
    <button class="tb" data-a="up">${XPI.img('nav-up', 24)}</button><i class="sep"></i>
    <button class="tb" data-a="search">${XPI.img('nav-search', 24)}<span>Search</span></button>
    <button class="tb" data-a="folders">${XPI.img('nav-folders', 24)}<span>Folders</span></button>
    <button class="tb" data-a="views">${XPI.img('nav-views', 24)}<span>Views</span></button>
  </div>
  <div class="ex-addr"><label>Address</label><div class="ex-addr-in"><span class="ex-addr-ic"></span><input type="text" spellcheck="false"></div><button class="xp-btn go">${XPI.img('nav-go', 16)} Go</button>
     <input class="ex-q" placeholder="Search this folder" title="Search"></div>
  <div class="ex-body">
    <div class="ex-left"></div>
    <div class="ex-main" tabindex="0"></div>
  </div>
  ${dlg ? `<div class="ex-dlgfoot"><div><label>File name:</label><input class="dn" type="text" value="${H(dlg.name || '')}"><button class="xp-btn def ok">${dlg.mode === 'save' ? 'Save' : 'Open'}</button></div><div><label>Files of type:</label><select class="dt"><option>${dlg.filter ? H(dlg.filter.join(', ')) : 'All Files (*.*)'}</option></select><button class="xp-btn cancel">Cancel</button></div></div>` : '<div class="ex-status"><span class="s1"></span><span class="s2"></span></div>'}
</div>`;
        const $ = s => root.querySelector(s);
        const main = $('.ex-main'), left = $('.ex-left'), addr = $('.ex-addr-in input'), s1 = $('.s1'), s2 = $('.s2');

        function setTitle() {
            const t = dlg ? ctx.opts.title : path === MYCOMP ? 'My Computer' : path === BIN ? 'Recycle Bin' : query ? 'Search Results' : (XPFS.basename(path) || path);
            ctx.setTitle(t);
            const ic = path === MYCOMP ? 'my-computer' : path === BIN ? (XPFS.binCount() ? 'recycle-full' : 'recycle-empty') : 'folder-open';
            $('.ex-addr-ic').innerHTML = XPI.img(ic, 16);
        }
        function go(p, push) {
            if (p !== MYCOMP && p !== BIN) { p = XPFS.norm(p); if (!XPFS.exists(p)) { XPDialog.alert(p + '\n\nWindows cannot find "' + p + '". Check the spelling and try again.', 'Explorer', 'error'); addr.value = path === MYCOMP ? 'My Computer' : path; return; } if (!XPFS.isDir(p)) { XPOpen.open(p); return; } }
            if (push !== false) { hist = hist.slice(0, hi + 1); hist.push(p); hi = hist.length - 1; }
            path = p; query = ''; $('.ex-q').value = ''; sel.clear(); render();
        }
        function listing() {
            if (query) return XPFS.search(path === MYCOMP || path === BIN ? 'C:' : path, query);
            if (path === MYCOMP) return XPFS.drives().map(d => ({ path: 'C:', name: d.label + ' (' + d.letter + ')', type: 'dir', drive: true, size: d.used, modified: 0, total: d.total, _free: d.total - d.used }));
            if (path === BIN) return XPFS.binItems().map(b => ({ path: b.binPath, name: b.name, type: b.type, size: b.size, modified: b.deleted, _bin: b }));
            return XPFS.list(path).filter(n => !(dlg && dlg.filter && n.type === 'file' && !dlg.filter.includes(XPFS.ext(n.name))));
        }
        function sorted(arr) {
            const k = sort.k, d = sort.asc ? 1 : -1;
            return arr.slice().sort((a, b) => { if (a.type !== b.type) return a.type === 'dir' ? -1 : 1; let x, y; if (k === 'size') { x = a.size || 0; y = b.size || 0; } else if (k === 'modified') { x = a.modified; y = b.modified; } else if (k === 'type') { x = typeName(a); y = typeName(b); } else { x = a.name.toLowerCase(); y = b.name.toLowerCase(); } return (x > y ? 1 : x < y ? -1 : 0) * d; });
        }
        function render() {
            items = sorted(listing());
            addr.value = path === MYCOMP ? 'My Computer' : path === BIN ? 'Recycle Bin' : query ? 'Search Results' : path;
            setTitle(); renderLeft();
            const back = $('[data-a=back]'), fwd = $('[data-a=fwd]'); back.disabled = hi <= 0; fwd.disabled = hi >= hist.length - 1;
            main.className = 'ex-main v-' + view;
            if (view === 'details') {
                const cols = path === BIN ? [['name', 'Name'], ['', 'Original Location'], ['modified', 'Date Deleted'], ['size', 'Size']] : [['name', 'Name'], ['size', 'Size'], ['type', 'Type'], ['modified', 'Date Modified']];
                main.innerHTML = `<table class="ex-tbl"><thead><tr>${cols.map(c => `<th data-k="${c[0]}">${c[1]}${sort.k === c[0] ? (sort.asc ? ' \u25B2' : ' \u25BC') : ''}</th>`).join('')}</tr></thead><tbody></tbody></table>`;
            } else main.innerHTML = '<div class="ex-grid"></div>';
            const host = view === 'details' ? main.querySelector('tbody') : main.querySelector('.ex-grid');
            const frag = document.createDocumentFragment();
            items.forEach(n => frag.appendChild(itemEl(n)));
            host.appendChild(frag);
            if (!items.length) { const em = document.createElement(view === 'details' ? 'tr' : 'div'); em.className = 'ex-empty'; em.innerHTML = view === 'details' ? '<td colspan="4">This folder is empty.</td>' : query ? 'No files found.' : 'This folder is empty.'; host.appendChild(em); }
            status(); markSel();
        }
        function itemEl(n) {
            const big = view === 'icons' || view === 'thumbs', sz = view === 'thumbs' ? 48 : big ? 32 : 16;
            const isImg = view === 'thumbs' && n.type === 'file' && IMG.test(XPFS.ext(n.name)) && (XPFS.urlOf(n.path));
            const ic = isImg ? `<img class="th" data-src="${H(XPFS.thumbOf(n.path))}" alt="" width="64" height="64">` : iconFor(n, big ? 32 : 16);
            const cut = XPFS.clipboard.get() && XPFS.clipboard.get().cut && XPFS.clipboard.get().paths.some(p => XPFS.key(p) === XPFS.key(n.path)) ? ' cut' : '';
            const name = n._bin ? n.name : (query ? n.name : n.name);
            let el;
            if (view === 'details') {
                el = document.createElement('tr'); el.className = 'it' + cut;
                const c3 = path === BIN ? H(n._bin.orig) : n.type === 'dir' ? '' : fmtSize(n.size || 0);
                el.innerHTML = path === BIN ? `<td>${ic}<span class="nm">${H(name)}</td><td>${H(XPFS.dirname(n._bin.orig))}</td><td>${fmtDate(n.modified)}</td><td>${fmtSize(n.size || 0)}</td>` : `<td>${ic}<span class="nm">${H(name)}</span></td><td>${n.type === 'dir' ? '' : fmtSize(n.size || 0)}</td><td>${typeName(n)}</td><td>${n.modified ? fmtDate(n.modified) : ''}</td>`;
            } else {
                el = document.createElement('div'); el.className = 'it' + cut;
                el.innerHTML = `${ic}<span class="nm">${H(name)}</span>`;
            }
            el.dataset.path = n.path; el.draggable = !n.drive && path !== BIN && path !== MYCOMP;
            const im = el.querySelector('img.th'); if (im) { if (io) io.observe(im); else loadThumb(im); }
            return el;
        }
        function status() {
            if (dlg) return;
            const n = sel.size;
            if (path === MYCOMP) { s1.textContent = items.length + ' object(s)'; s2.innerHTML = XPI.img('my-computer', 16) + ' My Computer'; return; }
            if (n === 0) s1.textContent = items.length + ' object(s)';
            else if (n === 1) { const it = items.find(i => XPFS.key(i.path) === XPFS.key([...sel][0])); s1.textContent = it ? (it.type === 'dir' ? 'File Folder' : typeName(it) + '  Size: ' + fmtSize(it.size || 0)) : ''; }
            else { let t = 0; items.forEach(i => { if (sel.has(i.path)) t += i.size || 0; }); s1.textContent = n + ' objects selected  ' + fmtSize(t); }
            s2.innerHTML = XPI.img('my-computer', 16) + ' My Computer';
            leftPane();
        }
        function markSel() { main.querySelectorAll('.it').forEach(e => e.classList.toggle('sel', sel.has(e.dataset.path))); }

        /* ---- left pane: XP tasks pane or folder tree ---- */
        function renderLeft() {
            if (dlg) { left.style.display = 'none'; return; }
            left.style.display = '';
            if (showTree) { left.className = 'ex-left tree'; left.innerHTML = '<div class="lh">Folders <b data-a="folders">x</b></div><div class="tr"></div>'; const tr = left.querySelector('.tr'); tr.appendChild(treeNode('C:', 'Local Disk (C:)', true)); return; }
            left.className = 'ex-left tasks'; leftPane();
        }
        function leftPane() {
            if (showTree || dlg) return;
            const one = sel.size === 1 ? XPFS.get([...sel][0]) : null;
            const canEdit = path !== MYCOMP && path !== BIN;
            let t = '';
            if (path === BIN) t += `<div class="pn"><div class="ph">Recycle Bin Tasks</div><a data-t="empty">Empty the Recycle Bin</a>${sel.size ? '<a data-t="restore">Restore the selected items</a>' : '<a data-t="restoreall">Restore all items</a>'}</div>`;
            else if (canEdit) {
                t += '<div class="pn"><div class="ph">File and Folder Tasks</div><a data-t="newfolder">Make a new folder</a>';
                if (sel.size) t += `${sel.size === 1 ? '<a data-t="rename">Rename this ' + (one && one.type === 'dir' ? 'folder' : 'file') + '</a>' : ''}<a data-t="move">Move ${sel.size === 1 ? 'this item' : 'the selected items'}</a><a data-t="copy">Copy ${sel.size === 1 ? 'this item' : 'the selected items'}</a><a data-t="delete">Delete ${sel.size === 1 ? 'this item' : 'the selected items'}</a>`;
                t += '</div>';
            }
            t += `<div class="pn"><div class="ph">Other Places</div><a data-g="${MYCOMP}">My Computer</a><a data-g="${XPFS.MY_DOCS}">My Documents</a><a data-g="${XPFS.MY_PICS}">My Pictures</a><a data-g="${XPFS.MY_MUSIC}">My Music</a><a data-g="${BIN}">Recycle Bin</a></div>`;
            const d = one || (path !== MYCOMP && path !== BIN ? XPFS.get(path) : null);
            if (d) t += `<div class="pn"><div class="ph">Details</div><div class="dt"><b>${H(d.name)}</b><br>${typeName(d)}${d.type === 'file' ? '<br>Size: ' + fmtSize(d.size || 0) : ''}${d.modified ? '<br>Date Modified: ' + fmtDate(d.modified) : ''}</div></div>`;
            left.innerHTML = t;
        }
        function treeNode(p, label, open) {
            const w = document.createElement('div'); w.className = 'tn';
            const kids = XPFS.list(p).filter(n => n.type === 'dir' && XPFS.key(n.path) !== XPFS.key('C:\\RECYCLER'));
            const row = document.createElement('div'); row.className = 'tr-row' + (XPFS.key(p) === XPFS.key(path) ? ' cur' : '');
            row.innerHTML = `<span class="tg">${kids.length ? (open ? '-' : '+') : ''}</span>${XPI.img(p === 'C:' ? 'drive-hdd' : folderIconKey(XPFS.get(p) || { name: label }), 16)}<span class="lb">${H(label)}</span>`;
            row.querySelector('.lb').onclick = () => go(p);
            row.dataset.drop = p;
            w.appendChild(row);
            const box = document.createElement('div'); box.className = 'tkids'; box.style.display = open ? '' : 'none'; w.appendChild(box);
            const fill = () => { if (!box.childElementCount) kids.forEach(k => box.appendChild(treeNode(k.path, k.name, XPFS.key(path).startsWith(XPFS.key(k.path)) ))); };
            if (open) fill();
            row.querySelector('.tg').onclick = e => { e.stopPropagation(); if (!kids.length) return; const o = box.style.display === 'none'; box.style.display = o ? '' : 'none'; e.target.textContent = o ? '-' : '+'; if (o) fill(); };
            return w;
        }

        /* ---- actions ---- */
        function selItems() { return [...sel].filter(p => XPFS.exists(p) || path === BIN); }
        function newFolder() { try { const n = XPFS.newFolder(path); render(); sel = new Set([n.path]); markSel(); startRename(n.path); } catch (e) { XPDialog.alert(e.message, 'New Folder', 'error'); } }
        function startRename(p) {
            const el = [...main.querySelectorAll('.it')].find(e => e.dataset.path === p); if (!el) return;
            const nm = el.querySelector('.nm'), old = XPFS.basename(p); const inp = document.createElement('input'); inp.className = 'rn'; inp.value = old; nm.replaceWith(inp); inp.focus();
            const dot = old.lastIndexOf('.'); inp.setSelectionRange(0, dot > 0 && XPFS.get(p).type === 'file' ? dot : old.length);
            let done = false; const fin = ok => { if (done) return; done = true; if (ok && inp.value !== old) { try { XPFS.rename(p, inp.value); } catch (e) { XPDialog.alert(e.message, 'Rename', 'error'); } } render(); };
            inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') fin(true); if (e.key === 'Escape') fin(false); }; inp.onblur = () => fin(true); inp.ondblclick = e => e.stopPropagation(); inp.onclick = e => e.stopPropagation();
        }
        async function del(permanent) {
            const ps = selItems(); if (!ps.length || path === MYCOMP) return;
            if (path === BIN) { if (!await XPDialog.confirm('Are you sure you want to permanently delete ' + (ps.length === 1 ? '\'' + XPFS.basename(ps[0]).replace(/^D\w+?_/, '') + '\'' : 'these ' + ps.length + ' items') + '?', 'Confirm File Delete')) return; ps.forEach(p => XPFS.purge(p)); sel.clear(); return render(); }
            const msg = permanent ? 'Are you sure you want to permanently delete ' : 'Are you sure you want to send ';
            if (!await XPDialog.confirm(msg + (ps.length === 1 ? '\'' + XPFS.basename(ps[0]) + '\'' : 'these ' + ps.length + ' items') + (permanent ? '?' : ' to the Recycle Bin?'), ps.length === 1 ? 'Confirm File Delete' : 'Confirm Multiple File Delete')) return;
            try { ps.forEach(p => XPFS.remove(p, permanent)); } catch (e) { XPDialog.alert(e.message, 'Error Deleting File or Folder', 'error'); }
            sel.clear(); render();
        }
        function copyCut(cut) { const ps = selItems(); if (!ps.length) return; XPFS.clipboard.set(ps, cut); render(); }
        function paste() { if (path === MYCOMP || path === BIN) return; try { const out = XPFS.paste(path); sel = new Set(out); } catch (e) { XPDialog.alert(e.message, 'Paste', 'error'); } render(); }
        function selectAll() { sel = new Set(items.map(i => i.path)); markSel(); status(); }
        function props(p) {
            const n = p ? XPFS.get(p) : XPFS.get(path); if (!n) return;
            const lines = [n.name, '', 'Type: ' + typeName(n), 'Location: ' + XPFS.dirname(n.path), 'Size: ' + fmtSize(XPFS.sizeOf(n.path)), n.type === 'dir' ? 'Contains: ' + (() => { let f = 0, d = 0; XPFS.walk(n.path, c => c.type === 'dir' ? d++ : f++); return f + ' Files, ' + d + ' Folders'; })() : '', 'Created: ' + fmtDate(n.created), 'Modified: ' + fmtDate(n.modified)];
            if (n.description) lines.push('', n.description);
            XPDialog.custom({ title: n.name + ' Properties', message: lines.filter((l, i) => l !== '' || i === 1 || i === 8).join('\n'), icon: 'info' });
        }
        function openSel() { const ps = selItems(); if (path === BIN && ps.length) return props(ps[0]); ps.forEach(p => { const n = XPFS.get(p); if (dlg && n.type === 'file') return finish(p); if (n.type === 'dir') go(p); else XPOpen.open(p); }); }
        function finish(p) {
            if (dlg.mode === 'save' && XPFS.exists(p)) { XPDialog.confirm(XPFS.basename(p) + ' already exists.\nDo you want to replace it?', 'Save As').then(y => { if (y) done(p); }); return; }
            done(p);
        }
        function done(p) { finished = true; if (o.done) o.done(p); ctx.close(); }
        const viewMenu = x => XPMenu.show(x.x, x.y, [['icons', 'Icons'], ['thumbs', 'Thumbnails'], ['list', 'List'], ['details', 'Details']].map(v => ({ label: v[1], checked: view === v[0], action: () => { view = v[0]; render(); } })).concat(['-', { label: 'Arrange Icons by Name', action: () => { sort = { k: 'name', asc: true }; render(); } }, { label: 'Arrange Icons by Size', action: () => { sort = { k: 'size', asc: true }; render(); } }, { label: 'Arrange Icons by Type', action: () => { sort = { k: 'type', asc: true }; render(); } }, { label: 'Arrange Icons by Modified', action: () => { sort = { k: 'modified', asc: false }; render(); } }, '-', { label: 'Refresh', action: render }]));
        function ctxMenu(x, y, target) {
            if (path === BIN) { return XPMenu.show(x, y, target ? [{ label: 'Restore', bold: true, action: () => { selItems().forEach(p => XPFS.restore(p)); sel.clear(); render(); } }, '-', { label: 'Delete', action: () => del(true) }, { label: 'Properties', action: () => props(sel.size ? [...sel][0] : null) }] : [{ label: 'Empty Recycle Bin', action: emptyBin }, '-', { label: 'Refresh', action: render }]); }
            if (!target) return XPMenu.show(x, y, [{ label: 'View', submenu: [['icons', 'Icons'], ['thumbs', 'Thumbnails'], ['list', 'List'], ['details', 'Details']].map(v => ({ label: v[1], checked: view === v[0], action: () => { view = v[0]; render(); } })) }, { label: 'Arrange Icons By', submenu: [{ label: 'Name', action: () => { sort = { k: 'name', asc: true }; render(); } }, { label: 'Size', action: () => { sort = { k: 'size', asc: true }; render(); } }, { label: 'Type', action: () => { sort = { k: 'type', asc: true }; render(); } }, { label: 'Modified', action: () => { sort = { k: 'modified', asc: false }; render(); } }] }, { label: 'Refresh', action: render }, '-', { label: 'Paste', disabled: !XPFS.clipboard.get() || path === MYCOMP, action: paste }, '-', { label: 'New', submenu: [{ label: 'Folder', action: newFolder }, { label: 'Text Document', action: () => { try { const nm = XPFS.uniqueName(path, 'New Text Document.txt'); XPFS.writeFile(XPFS.join(path, nm), ''); render(); sel = new Set([XPFS.join(path, nm)]); markSel(); startRename(XPFS.join(path, nm)); } catch (e) { } } }] }, '-', { label: 'Properties', action: () => props() }]);
            XPMenu.show(x, y, [{ label: 'Open', bold: true, action: openSel }, '-', { label: 'Cut', action: () => copyCut(true) }, { label: 'Copy', action: () => copyCut(false) }, '-', { label: 'Delete', action: () => del(false) }, { label: 'Rename', action: () => sel.size === 1 && startRename([...sel][0]) }, '-', { label: 'Properties', action: () => props([...sel][0]) }]);
        }
        async function emptyBin() { if (!XPFS.binCount()) return; if (await XPDialog.confirm('Are you sure you want to delete all the items in the Recycle Bin?', 'Confirm Multiple File Delete')) { XPFS.emptyBin(); render(); } }
        function menu(m, el) {
            const r = el.getBoundingClientRect(), x = r.left, y = r.bottom;
            const M = {
                file: [{ label: 'New Folder', action: newFolder }, '-', { label: 'Delete', action: () => del(false) }, { label: 'Rename', action: () => sel.size === 1 && startRename([...sel][0]) }, { label: 'Properties', action: () => props(sel.size ? [...sel][0] : null) }, '-', { label: 'Close', action: () => ctx.close() }],
                edit: [{ label: 'Cut', action: () => copyCut(true) }, { label: 'Copy', action: () => copyCut(false) }, { label: 'Paste', action: paste }, '-', { label: 'Select All', action: selectAll }],
                view: [{ label: 'Thumbnails', checked: view === 'thumbs', action: () => { view = 'thumbs'; render(); } }, { label: 'Icons', checked: view === 'icons', action: () => { view = 'icons'; render(); } }, { label: 'List', checked: view === 'list', action: () => { view = 'list'; render(); } }, { label: 'Details', checked: view === 'details', action: () => { view = 'details'; render(); } }, '-', { label: 'Refresh', action: render }],
                fav: [{ label: 'My Documents', action: () => go(XPFS.MY_DOCS) }, { label: 'My Pictures', action: () => go(XPFS.MY_PICS) }, { label: 'Vismay Projects', action: () => go('C:\\Vismay\\Projects') }],
                tools: [{ label: 'Folder Options...', action: () => XPDialog.alert('Folder options are set from Control Panel.', 'Folder Options') }],
                help: [{ label: 'About Windows', action: () => XPDialog.alert('Microsoft Windows XP Professional\nVersion 2002 Service Pack 3\n(Vismay XP simulation)', 'About Windows') }]
            };
            XPMenu.show(x, y, M[m] || []);
        }

        /* ---- events (all delegated on this window's root; removed with the window) ---- */
        root.addEventListener('click', e => {
            const t = e.target.closest('[data-a]'); if (t && root.contains(t)) {
                const a = t.dataset.a;
                if (a === 'back' && hi > 0) { hi--; go(hist[hi], false); } else if (a === 'fwd' && hi < hist.length - 1) { hi++; go(hist[hi], false); }
                else if (a === 'up') { if (path === MYCOMP) return; if (path === BIN || /^[a-z]:$/i.test(path)) go(MYCOMP); else go(XPFS.dirname(path)); }
                else if (a === 'folders') { showTree = !showTree; renderLeft(); }
                else if (a === 'search') { $('.ex-q').focus(); }
                else if (a === 'views') { const r = t.getBoundingClientRect(); viewMenu({ x: r.left, y: r.bottom }); }
                return;
            }
            const m = e.target.closest('[data-m]'); if (m) return menu(m.dataset.m, m);
            const g = e.target.closest('[data-g]'); if (g) return go(g.dataset.g);
            const tk = e.target.closest('[data-t]'); if (tk) { ({ newfolder: newFolder, rename: () => sel.size === 1 && startRename([...sel][0]), delete: () => del(false), copy: () => copyCut(false), move: () => copyCut(true), empty: emptyBin, restore: () => { selItems().forEach(p => XPFS.restore(p)); sel.clear(); render(); }, restoreall: () => { XPFS.binItems().forEach(b => XPFS.restore(b.binPath)); render(); } }[tk.dataset.t] || (() => { }))(); return; }
            if (e.target.closest('.go')) return go(addr.value === 'My Computer' ? MYCOMP : addr.value === 'Recycle Bin' ? BIN : addr.value);
            if (e.target.closest('.ok') && dlg) { const nm = $('.dn').value.trim(); if (nm) { const full = XPFS.join(path, nm); if (XPFS.isDir(full)) return go(full); return finish(full); } else if (sel.size === 1) return finish([...sel][0]); }
            if (e.target.closest('.cancel')) return ctx.close();
            const th = e.target.closest('th[data-k]'); if (th && th.dataset.k) { sort = { k: th.dataset.k, asc: sort.k === th.dataset.k ? !sort.asc : true }; return render(); }
            const it = e.target.closest('.it');
            if (it && main.contains(it)) {
                const p = it.dataset.path;
                if (e.ctrlKey) { sel.has(p) ? sel.delete(p) : sel.add(p); anchor = p; }
                else if (e.shiftKey && anchor) { const ps = items.map(i => i.path), a = ps.indexOf(anchor), b = ps.indexOf(p); sel = new Set(ps.slice(Math.min(a, b), Math.max(a, b) + 1)); }
                else { sel = new Set([p]); anchor = p; if (dlg && $('.dn') && XPFS.get(p) && XPFS.get(p).type === 'file') $('.dn').value = XPFS.basename(p); }
                markSel(); status();
            } else if (e.target === main || e.target.classList.contains('ex-grid')) { sel.clear(); markSel(); status(); }
        });
        root.addEventListener('dblclick', e => { const it = e.target.closest('.it'); if (it && main.contains(it) && !e.target.classList.contains('rn')) { sel = new Set([it.dataset.path]); if (path === MYCOMP) go('C:'); else openSel(); } });
        root.addEventListener('contextmenu', e => { if (!root.contains(e.target) || !e.target.closest('.ex-main')) return; e.preventDefault(); const it = e.target.closest('.it'); if (it) { if (!sel.has(it.dataset.path)) { sel = new Set([it.dataset.path]); markSel(); status(); } } ctxMenu(e.clientX, e.clientY, !!it); });
        addr.addEventListener('keydown', e => { if (e.key === 'Enter') go(addr.value.trim().toLowerCase() === 'my computer' ? MYCOMP : addr.value.trim()); });
        $('.ex-q').addEventListener('keydown', e => { if (e.key === 'Enter') { query = e.target.value.trim(); sel.clear(); render(); } if (e.key === 'Escape') { query = ''; e.target.value = ''; render(); } });
        main.addEventListener('keydown', e => {
            if (renaming || e.target.classList.contains('rn')) return;
            if (e.key === 'F2' && sel.size === 1) startRename([...sel][0]);
            else if (e.key === 'Delete') del(e.shiftKey);
            else if (e.key === 'Enter') openSel();
            else if (e.key === 'Backspace') { e.preventDefault(); root.querySelector('[data-a=up]').click(); }
            else if (e.ctrlKey && e.key.toLowerCase() === 'a') { e.preventDefault(); selectAll(); }
            else if (e.ctrlKey && e.key.toLowerCase() === 'c') copyCut(false);
            else if (e.ctrlKey && e.key.toLowerCase() === 'x') copyCut(true);
            else if (e.ctrlKey && e.key.toLowerCase() === 'v') paste();
            else if (e.key === 'F5') { e.preventDefault(); render(); }
            else if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); const ps = items.map(i => i.path); let i = ps.indexOf(anchor); i = Math.max(0, Math.min(ps.length - 1, i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1))); if (ps[i]) { sel = new Set([ps[i]]); anchor = ps[i]; markSel(); status(); const el = [...main.querySelectorAll('.it')][i]; if (el) el.scrollIntoView({ block: 'nearest' }); } }
        });
        // drag & drop (move; hold Ctrl to copy). Shared across Explorer windows via closure-level dragPaths.
        main.addEventListener('dragstart', e => { const it = e.target.closest('.it'); if (!it) return; if (!sel.has(it.dataset.path)) { sel = new Set([it.dataset.path]); markSel(); } dragPaths = [...sel]; e.dataTransfer.effectAllowed = 'copyMove'; e.dataTransfer.setData('text/plain', dragPaths.join('\n')); });
        main.addEventListener('dragend', () => { dragPaths = null; });
        function dropOn(target, e) { if (!dragPaths || !target) return; e.preventDefault(); try { dragPaths.forEach(p => { if (XPFS.key(XPFS.dirname(p)) === XPFS.key(target) && !e.ctrlKey) return; e.ctrlKey ? XPFS.copy(p, target) : XPFS.move(p, target); }); } catch (er) { XPDialog.alert(er.message, 'Move', 'error'); } dragPaths = null; render(); }
        const dropTarget = e => { const it = e.target.closest('.it'); if (it && main.contains(it) && XPFS.isDir(it.dataset.path)) return it.dataset.path; const r = e.target.closest('[data-drop]'); if (r) return r.dataset.drop; if (main.contains(e.target) && path !== MYCOMP && path !== BIN) return path; return null; };
        root.addEventListener('dragover', e => { if (dragPaths && dropTarget(e)) e.preventDefault(); });
        root.addEventListener('drop', e => dropOn(dropTarget(e), e));
        // rubber-band selection on empty space
        main.addEventListener('mousedown', e => {
            if (e.button !== 0 || e.target.closest('.it') || e.target.closest('th')) return; main.focus();
            const mr = main.getBoundingClientRect(), box = document.createElement('div'); box.className = 'ex-band'; main.appendChild(box);
            const sx = e.clientX - mr.left + main.scrollLeft, sy = e.clientY - mr.top + main.scrollTop; const base = e.ctrlKey ? new Set(sel) : new Set();
            const mv = ev => { const x = ev.clientX - mr.left + main.scrollLeft, y = ev.clientY - mr.top + main.scrollTop; const l = Math.min(sx, x), t = Math.min(sy, y), w = Math.abs(x - sx), h = Math.abs(y - sy); Object.assign(box.style, { left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px' }); sel = new Set(base); main.querySelectorAll('.it').forEach(it => { const r = it.getBoundingClientRect(); const il = r.left - mr.left + main.scrollLeft, it_ = r.top - mr.top + main.scrollTop; if (il < l + w && il + r.width > l && it_ < t + h && it_ + r.height > t) sel.add(it.dataset.path); }); markSel(); };
            const up = () => { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); box.remove(); status(); };
            document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
        });
        // keep every open Explorer in sync with filesystem changes; unsubscribe on close
        const off = XPFS.onChange(ev => { if (!root.isConnected) return off(); if (ev.type === 'bin' || ev.type === 'create' || ev.type === 'delete' || ev.type === 'write' || ev.type === 'rename') { if (path !== MYCOMP && path !== BIN && !XPFS.exists(path)) { go(XPFS.dirname(path) || MYCOMP); return; } if (!root.querySelector('.rn')) render(); } });
        ctx.onClose(() => { off(); if (dlg && !finished && o.done) o.done(null); });

        XPFS.init().then(() => { hist = [path]; hi = 0; render(); main.focus(); });
    }

    XPApps.register('explorer', { title: 'Windows Explorer', icon: 'explorer', width: 780, height: 520, mount });
    XPApps.register('mycomputer', { title: 'My Computer', icon: 'my-computer', width: 720, height: 480, mount: (r, c) => mount(r, Object.assign(c, { opts: Object.assign({}, c.opts, { special: MYCOMP }) })) });
    XPApps.register('recycle', { title: 'Recycle Bin', icon: 'recycle-empty', width: 640, height: 440, mount: (r, c) => mount(r, Object.assign(c, { opts: Object.assign({}, c.opts, { special: BIN }) })) });
})();

/* My Photography opens the Explorer on the photography folder in Thumbnails view */
XPApps.register('photography', { title: 'My Photography', icon: 'app-photography', width: 820, height: 560, mount: (r, c) => XPApps.defs.explorer.mount(r, Object.assign(c, { opts: Object.assign({ path: XPFS.MY_PICS + '\\My Photography', view: 'thumbs' }, c.opts) })) });
