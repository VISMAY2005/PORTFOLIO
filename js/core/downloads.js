/* downloads.js — one download manager shared by the Chrome and Internet Explorer skins (XPDownloads).
   XPDownloads.start({ url, name }) really fetches the file (streaming, with progress), then hands it to the browser's own "save" so
   it lands in the visitor's real Downloads folder. XPDownloads.saveText(name, text, mime) saves generated content (Save page as...).
   History is kept in localStorage (names, sizes, times - not file contents). */
(function () {
    'use strict';
    const KEY = 'vxp.downloads', subs = [];
    let items = []; try { items = (JSON.parse(localStorage.getItem(KEY)) || []).map(i => i.state === 'progress' ? Object.assign(i, { state: 'canceled' }) : i); } catch (e) { }
    let seq = Date.now();
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(items.slice(0, 50))); } catch (e) { } };
    const emit = () => subs.forEach(f => { try { f(items); } catch (e) { } });
    const ctl = {};
    function fileSave(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
    async function start(o) {
        const it = { id: ++seq, name: o.name || decodeURIComponent(String(o.url).split('/').pop().split('?')[0]) || 'download', url: o.url, size: 0, got: 0, state: 'progress', time: Date.now() };
        items.unshift(it); emit(); const ac = new AbortController(); ctl[it.id] = ac;
        try {
            const r = await fetch(o.url, { signal: ac.signal }); if (!r.ok) throw new Error('HTTP ' + r.status);
            it.size = +r.headers.get('content-length') || 0; const chunks = []; const rd = r.body && r.body.getReader ? r.body.getReader() : null;
            if (rd) { for (;;) { const { done, value } = await rd.read(); if (done) break; chunks.push(value); it.got += value.length; emit(); await new Promise(res => setTimeout(res, 30)); } } else { const b = await r.blob(); chunks.push(b); it.got = b.size; }
            it.size = it.size || it.got; const blob = new Blob(chunks, { type: r.headers.get('content-type') || '' }); it.state = 'complete'; save(); emit(); fileSave(blob, it.name); if (window.XPSound) XPSound.play('notify');
        } catch (e) { it.state = e.name === 'AbortError' ? 'canceled' : 'failed'; it.error = e.message; save(); emit(); }
        delete ctl[it.id]; return it;
    }
    function saveText(name, text, mime) { const b = new Blob([text], { type: mime || 'text/html' }); const it = { id: ++seq, name, url: 'local', size: b.size, got: b.size, state: 'complete', time: Date.now() }; items.unshift(it); save(); emit(); fileSave(b, name); return it; }
    function cancel(id) { if (ctl[id]) ctl[id].abort(); }
    function remove(id) { items = items.filter(i => i.id !== id); save(); emit(); }
    function clear() { items = items.filter(i => i.state === 'progress'); save(); emit(); }
    const fmt = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : n > 1024 ? Math.round(n / 1024) + ' KB' : n + ' B';
    window.XPDownloads = { start, saveText, cancel, remove, clear, list: () => items, onChange: f => { subs.push(f); return () => { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }; }, fmt };
})();
