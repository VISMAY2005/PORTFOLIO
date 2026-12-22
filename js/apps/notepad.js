/* notepad.js — Notepad connected to the virtual filesystem */
(function () {
    'use strict';
    function mount(root, ctx) {
        let path = ctx.opts.path || null, dirty = false, allow = false, wrap = true, find = { q: '', cs: false };
        root.innerHTML = `<div class="np"><div class="np-menu"><span data-m="file">File</span><span data-m="edit">Edit</span><span data-m="format">Format</span><span data-m="view">View</span><span data-m="help">Help</span></div><textarea class="np-t" spellcheck="false"></textarea><div class="np-st" hidden></div></div>`;
        const t = root.querySelector('.np-t'), st = root.querySelector('.np-st');
        const name = () => path ? XPFS.basename(path) : 'Untitled';
        const title = () => ctx.setTitle((dirty ? '*' : '') + name() + ' - Notepad');
        function load(p) { try { t.value = XPFS.readText(p); path = p; dirty = false; title(); } catch (e) { XPDialog.alert(e.message, 'Notepad', 'error'); } }
        async function save(as) {
            let p = path;
            if (!p || as) { p = await XPExplorer.pick({ mode: 'save', name: path ? XPFS.basename(path) : 'Untitled.txt', start: XPFS.MY_DOCS }); if (!p) return false; if (!/\.[a-z0-9]+$/i.test(p)) p += '.txt'; }
            try { XPFS.writeFile(p, t.value); path = p; dirty = false; title(); return true; } catch (e) { XPDialog.alert(e.message, 'Notepad', 'error'); return false; }
        }
        async function confirmDiscard() { if (!dirty) return true; const r = await XPDialog.custom({ title: 'Notepad', icon: 'warning', message: 'The text in the ' + name() + ' file has changed.\n\nDo you want to save the changes?', buttons: ['Yes', 'No', 'Cancel'] }); if (r === 0) return await save(false); return r === 1; }
        async function newDoc() { if (!(await confirmDiscard())) return; t.value = ''; path = null; dirty = false; title(); }
        async function open() { if (!(await confirmDiscard())) return; const p = await XPExplorer.pick({ mode: 'open', filter: ['txt', 'md', 'js', 'css', 'html', 'json', 'bat', 'ini', 'log'], start: XPFS.MY_DOCS }); if (p) load(p); }
        function findDlg() {
            const back = document.createElement('div'); back.className = 'xp-dlg-back';
            back.innerHTML = `<div class="xp-dlg"><div class="dh">Find</div><div class="db" style="flex-direction:column;gap:8px"><label>Find what: <input class="fq" style="width:200px;font:11px Tahoma"></label><label><input type="checkbox" class="fc"> Match case</label></div><div class="df"><button class="xp-btn def fn">Find Next</button><button class="xp-btn cl">Cancel</button></div></div>`;
            const q = back.querySelector('.fq'); q.value = find.q; document.body.appendChild(back); q.focus();
            const next = () => { find.q = q.value; find.cs = back.querySelector('.fc').checked; if (!find.q) return; const hay = find.cs ? t.value : t.value.toLowerCase(), nd = find.cs ? find.q : find.q.toLowerCase(); let i = hay.indexOf(nd, t.selectionEnd); if (i < 0) i = hay.indexOf(nd); if (i < 0) { XPDialog.alert('Cannot find "' + find.q + '"', 'Notepad', 'info'); return; } t.focus(); t.setSelectionRange(i, i + nd.length); };
            back.querySelector('.fn').onclick = next; back.querySelector('.cl').onclick = () => back.remove(); q.onkeydown = e => { if (e.key === 'Enter') next(); if (e.key === 'Escape') back.remove(); };
        }
        function fontDlg() {
            const back = document.createElement('div'); back.className = 'xp-dlg-back';
            const fams = ['Lucida Console', 'Courier New', 'Tahoma', 'Verdana', 'Times New Roman', 'Arial'];
            back.innerHTML = `<div class="xp-dlg"><div class="dh">Font</div><div class="db" style="flex-direction:column;gap:8px"><label>Font: <select class="ff" style="font:11px Tahoma">${fams.map(f => `<option>${f}</option>`).join('')}</select></label><label>Size: <input class="fs" type="number" min="6" max="72" value="${parseInt(getComputedStyle(t).fontSize)}" style="width:60px"></label><label><input type="checkbox" class="fb"> Bold</label></div><div class="df"><button class="xp-btn def ok">OK</button><button class="xp-btn cl">Cancel</button></div></div>`;
            document.body.appendChild(back); back.querySelector('.ff').value = (t.style.fontFamily || 'Lucida Console').replace(/["']/g, '');
            back.querySelector('.ok').onclick = () => { t.style.fontFamily = back.querySelector('.ff').value; t.style.fontSize = back.querySelector('.fs').value + 'px'; t.style.fontWeight = back.querySelector('.fb').checked ? 'bold' : 'normal'; try { localStorage.setItem('vxp.notepad.font', JSON.stringify([t.style.fontFamily, t.style.fontSize, t.style.fontWeight])); } catch (e) { } back.remove(); };
            back.querySelector('.cl').onclick = () => back.remove();
        }
        function status() { const l = t.value.slice(0, t.selectionStart).split('\n'); st.textContent = 'Ln ' + l.length + ', Col ' + (l[l.length - 1].length + 1); }
        const menus = {
            file: [{ label: 'New', action: newDoc }, { label: 'Open...', action: open }, { label: 'Save', action: () => save(false) }, { label: 'Save As...', action: () => save(true) }, '-', { label: 'Exit', action: () => ctx.close() }],
            edit: [{ label: 'Undo', action: () => { t.focus(); document.execCommand('undo'); } }, '-', { label: 'Cut', action: () => { t.focus(); document.execCommand('cut'); } }, { label: 'Copy', action: () => { t.focus(); document.execCommand('copy'); } }, { label: 'Paste', action: () => navigator.clipboard && navigator.clipboard.readText().then(x => { t.setRangeText(x, t.selectionStart, t.selectionEnd, 'end'); dirty = true; title(); }).catch(() => { }) }, { label: 'Delete', action: () => { t.setRangeText('', t.selectionStart, t.selectionEnd, 'end'); dirty = true; title(); } }, '-', { label: 'Find...', action: findDlg }, { label: 'Select All', action: () => { t.focus(); t.select(); } }, { label: 'Time/Date', action: () => { t.setRangeText(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString(), t.selectionStart, t.selectionEnd, 'end'); dirty = true; title(); } }],
            format: () => [{ label: 'Word Wrap', checked: wrap, action: () => { wrap = !wrap; t.style.whiteSpace = wrap ? 'pre-wrap' : 'pre'; t.wrap = wrap ? 'soft' : 'off'; } }, { label: 'Font...', action: fontDlg }],
            view: () => [{ label: 'Status Bar', checked: !st.hidden, action: () => { st.hidden = !st.hidden; status(); } }],
            help: [{ label: 'About Notepad', action: () => XPDialog.alert('Notepad\nMicrosoft Windows XP (Vismay XP simulation)', 'About Notepad') }]
        };
        root.querySelector('.np-menu').addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (!m) return; const r = m.getBoundingClientRect(); const it = menus[m.dataset.m]; XPMenu.show(r.left, r.bottom, typeof it === 'function' ? it() : it); });
        t.addEventListener('input', () => { if (!dirty) { dirty = true; title(); } });
        t.addEventListener('keyup', status); t.addEventListener('click', status);
        t.addEventListener('keydown', e => { if (e.ctrlKey && e.key.toLowerCase() === 's') { e.preventDefault(); save(false); } if (e.ctrlKey && e.key.toLowerCase() === 'o') { e.preventDefault(); open(); } if (e.ctrlKey && e.key.toLowerCase() === 'f') { e.preventDefault(); findDlg(); } if (e.key === 'F3') { e.preventDefault(); findDlg(); } if (e.key === 'Tab') { e.preventDefault(); t.setRangeText('\t', t.selectionStart, t.selectionEnd, 'end'); } });
        try { const f = JSON.parse(localStorage.getItem('vxp.notepad.font') || 'null'); if (f) { t.style.fontFamily = f[0]; t.style.fontSize = f[1]; t.style.fontWeight = f[2]; } } catch (e) { }
        ctx.onClose(() => { if (!dirty || allow) return true; confirmDiscard().then(ok => { if (ok) { allow = true; dirty = false; ctx.close(); } }); return false; });
        XPFS.init().then(() => { if (path) load(path); else title(); t.focus(); });
    }
    XPApps.register('notepad', { title: 'Untitled - Notepad', icon: 'notepad', width: 560, height: 400, menu: 'Accessories', mount });
})();
