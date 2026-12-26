/* gallery.js — My Photography and My Gallery (thumbnail grid + lightbox), fed automatically by XPMedia.
     My Photography  <- assets/media/photography/   (sub-folders = albums)
     My Gallery      <- My Photography + assets/media/gallery/<workshops|events|projects|certificates|creative|...>/
   All Photos includes every section, including certificates.
   XPLightbox is shared (the Achievements window uses it for certificate / award pictures). */
(function () {
    'use strict';
    const H = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    /* ---------- lightbox ---------- */
    // items: [{ url, title, sub }]   host: element the overlay lives in (a window's content area)
    function lightbox(items, start, host) {
        if (!items.length) return;
        host = host || document.querySelector('.window:not(.inactive) .native-root') || document.body;
        const old = host.querySelector(':scope > .gl-lb'); if (old) old.remove();
        let i = Math.max(0, Math.min(items.length - 1, start || 0)), zoom = false, timer = null;
        const el = document.createElement('div'); el.className = 'gl-lb'; el.tabIndex = -1;
        el.innerHTML = `<div class="gl-lb-top"><span class="gl-lb-title"></span><span class="gl-lb-cnt"></span><button data-a="slide" title="Slide show">Slide show</button><button data-a="zoom" title="Actual size / fit">Zoom</button><a data-a="dl" title="Save a copy" download>Save</a><button data-a="x" title="Close (Esc)">&times;</button></div>
            <div class="gl-lb-stage"><button class="gl-lb-nav prev" data-a="prev" title="Previous (Left arrow)">&#10094;</button><div class="gl-lb-view"><img alt="" draggable="false"><div class="gl-lb-load">Loading...</div></div><button class="gl-lb-nav next" data-a="next" title="Next (Right arrow)">&#10095;</button></div>
            <div class="gl-lb-cap"></div>`;
        if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
        host.appendChild(el);
        const img = el.querySelector('img'), load = el.querySelector('.gl-lb-load'), view = el.querySelector('.gl-lb-view');
        function show(n) {
            i = (n + items.length) % items.length; const it = items[i];
            load.hidden = false; load.textContent = 'Loading...'; img.style.visibility = 'hidden'; zoom = false; view.classList.remove('zoom');
            img.onload = () => { load.hidden = true; img.style.visibility = ''; el.querySelector('.gl-lb-cap').textContent = [it.sub, img.naturalWidth + ' x ' + img.naturalHeight + ' px'].filter(Boolean).join('  \u00b7  '); };
            img.onerror = () => { load.textContent = 'This picture could not be loaded.'; };
            img.src = it.url;
            el.querySelector('.gl-lb-title').textContent = it.title || ''; el.querySelector('.gl-lb-cnt').textContent = (i + 1) + ' / ' + items.length;
            el.querySelector('[data-a=dl]').href = it.url; el.querySelector('[data-a=dl]').setAttribute('download', (it.title || 'picture'));
            el.querySelector('.prev').hidden = el.querySelector('.next').hidden = items.length < 2;
        }
        function close() { clearInterval(timer); document.removeEventListener('keydown', key, true); el.remove(); }
        function act(a) {
            if (a === 'x') close(); else if (a === 'prev') show(i - 1); else if (a === 'next') show(i + 1);
            else if (a === 'zoom') { zoom = !zoom; view.classList.toggle('zoom', zoom); }
            else if (a === 'slide') { if (timer) { clearInterval(timer); timer = null; } else timer = setInterval(() => { if (!el.isConnected) return clearInterval(timer); show(i + 1); }, 3000); el.querySelector('[data-a=slide]').textContent = timer ? 'Stop show' : 'Slide show'; }
        }
        function key(e) { if (!el.isConnected) return document.removeEventListener('keydown', key, true); if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'ArrowLeft') act('prev'); else if (e.key === 'ArrowRight') act('next'); }
        document.addEventListener('keydown', key, true);
        el.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && b.dataset.a !== 'dl') { e.preventDefault(); act(b.dataset.a); } else if (e.target === el.querySelector('.gl-lb-stage') || e.target === view) { if (e.target === view) act('zoom'); else act('x'); } });
        show(i); el.focus();
        return { close, show };
    }
    window.XPLightbox = { open: lightbox };

    /* ---------- the gallery application ---------- */
    function mount(root, ctx, mode) {
        const isPhoto = mode === 'photography';
        const folder = isPhoto ? 'assets/media/photography/' : 'assets/media/gallery/<category>/';
        let cur = 'all', items = [], unsub = null, io = null;
        root.innerHTML = `<div class="gl"><div class="gl-side"></div><div class="gl-main"><div class="gl-bar"><b class="gl-h"></b><span class="gl-n"></span><span class="gl-sp"></span><button class="xp-btn gl-show">Slide show</button><button class="xp-btn gl-ref" title="Look for new files">Refresh</button><button class="xp-btn gl-exp">Open in Explorer</button></div><div class="gl-grid"></div></div></div>`;
        const side = root.querySelector('.gl-side'), grid = root.querySelector('.gl-grid'), h = root.querySelector('.gl-h'), n = root.querySelector('.gl-n');

        function cats() {
            const D = XPMedia.get(), list = isPhoto ? D.photography : D.photography.map(it => ({ ...it, cat: 'photography' })).concat(D.gallery), map = new Map();
            if (isPhoto) { map.set('all', { label: 'All Photographs', n: list.length }); list.forEach(it => { const k = it.cat || ''; if (!map.has('c:' + k)) map.set('c:' + k, { label: it.catLabel, n: 0 }); map.get('c:' + k).n++; }); }
            else {
                map.set('all', { label: 'All Photos', n: list.length });
                map.set('c:photography', { label: 'My Photography', n: 0 });
                ['workshops', 'events', 'projects', 'creative'].forEach(k => map.set('c:' + k, { label: XPMedia.GALLERY_LABELS[k], n: 0 }));
                list.forEach(it => { if (it.cat === 'certificates') return; const k = 'c:' + it.cat; if (!map.has(k)) map.set(k, { label: it.catLabel, n: 0 }); map.get(k).n++; });
                map.set('sep', { sep: true }); map.set('c:certificates', { label: 'Certificates', n: 0 }); list.forEach(it => { if (it.cat === 'certificates') map.get('c:certificates').n++; });
            }
            return { map, list };
        }
        function visible(list) {
            if (cur === 'all') return list;
            const k = cur.slice(2); return list.filter(it => it.cat === k);
        }
        function render() {
            const C = cats(); if (!C.map.has(cur)) cur = 'all';
            side.innerHTML = `<div class="gl-sh">${isPhoto ? 'Photo Albums' : 'Gallery Sections'}</div>` + [...C.map.entries()].map(([k, v]) => v.sep ? '<div class="gl-sep">Documents</div>' : `<div class="gl-cat${k === cur ? ' on' : ''}" data-k="${H(k)}"><span>${H(v.label)}</span><i>${v.n}</i></div>`).join('') + `<div class="gl-tip"><b>Add pictures</b><br>Drag files into<br><code>${H(folder)}</code><br>then press <b>Refresh</b>.</div>`;
            items = visible(C.list);
            const lab = C.map.get(cur).label; h.textContent = lab; n.textContent = items.length + (items.length === 1 ? ' picture' : ' pictures');
            ctx.setTitle(lab + ' - ' + (isPhoto ? 'My Photography' : 'My Gallery'));
            if (!items.length) { grid.innerHTML = `<div class="gl-empty"><b>No pictures here yet.</b><br>Drag JPG, PNG or WEBP files into <code>${H(isPhoto ? 'assets/media/photography/' : 'assets/media/gallery/' + (cur.startsWith('c:') ? cur.slice(2) : 'workshops') + '/')}</code> and press Refresh (or reload the page).</div>`; return; }
            grid.innerHTML = items.map((it, k) => `<div class="gl-t" data-i="${k}" title="${H(it.title)}"><div class="gl-ph"><img alt="" draggable="false"></div><span>${H(it.title)}</span></div>`).join('');
            if (io) io.disconnect();
            io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const idx = +e.target.closest('.gl-t').dataset.i; XPMedia.thumb(items[idx]).then(src => { if (src) e.target.src = src; else e.target.closest('.gl-ph').classList.add('bad'); }); }), { root: grid, rootMargin: '200px' });
            grid.querySelectorAll('img').forEach(im => io.observe(im));
        }
        const lbItems = () => items.map(it => ({ url: it.url, title: it.title, sub: it.catLabel }));
        root.addEventListener('click', e => {
            const c = e.target.closest('.gl-cat'); if (c) { cur = c.dataset.k; render(); return; }
            const t = e.target.closest('.gl-t'); if (t) { lightbox(lbItems(), +t.dataset.i, root); return; }
            if (e.target.closest('.gl-show')) { if (items.length) { const lb = lightbox(lbItems(), 0, root); const b = root.querySelector('[data-a=slide]'); if (b) b.click(); } else XPDialog.alert('There are no pictures to show in this section yet.', 'Slide show'); }
            if (e.target.closest('.gl-ref')) { const b = e.target.closest('.gl-ref'); b.disabled = true; XPMedia.rescan().then(() => { b.disabled = false; }); }
            if (e.target.closest('.gl-exp')) { const P = XPFS.MY_PICS; const map = { all: isPhoto ? '\\My Photography' : '', 'c:photography': '\\My Photography', 'c:workshops': '\\Workshops', 'c:events': '\\Events', 'c:projects': '\\Projects', 'c:creative': '\\Creative Work', 'c:certificates': '\\Achievements\\Certificates' }; XPApps.open('explorer', { path: P + (isPhoto ? '\\My Photography' + (cur.startsWith('c:') && cur !== 'c:' ? '\\' + XPMedia.pretty(cur.slice(2)) : '') : (map[cur] || '')), view: 'thumbs' }); }
        });
        unsub = XPMedia.onChange(() => { if (root.isConnected) render(); });
        ctx.onClose(() => { if (unsub) unsub(); if (io) io.disconnect(); });
        XPMedia.ready.then(render);
    }
    XPApps.register('photography', { title: 'My Photography', icon: 'app-photography', width: 880, height: 580, singleton: true, mount: (r, c) => mount(r, c, 'photography') });
    XPApps.register('gallery', { title: 'My Gallery', icon: 'folder-pictures', width: 880, height: 580, singleton: true, mount: (r, c) => mount(r, c, 'gallery') });
})();
