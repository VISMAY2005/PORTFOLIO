/* imageViewer.js — Windows Picture and Fax Viewer: prev/next, zoom, fit, full screen, slideshow, details, thumbnail strip */
(function () {
    'use strict';
    const IMG = /\.(jpg|jpeg|png|gif|bmp|webp|ico)$/i;
    function mount(root, ctx) {
        const o = ctx.opts; let files = [], idx = 0, zoom = 1, fit = true, timer = null, drag = null, pos = { x: 0, y: 0 };
        root.innerHTML = `<div class="iv"><div class="iv-stage"><div class="iv-msg">Loading...</div><img class="iv-img" draggable="false" alt=""></div><div class="iv-strip"></div><div class="iv-bar"><button data-a="prev" title="Previous Image (Left Arrow)">Previous</button><button data-a="next" title="Next Image (Right Arrow)">Next</button><i></i><button data-a="fit" title="Best Fit">Best Fit</button><button data-a="actual" title="Actual Size">Actual Size</button><button data-a="slide" title="Start Slide Show (F11)">Slide Show</button><i></i><button data-a="zin" title="Zoom In">Zoom In</button><button data-a="zout" title="Zoom Out">Zoom Out</button><i></i><button data-a="full" title="Full Screen">Full Screen</button><button data-a="info" title="Properties">Details</button><span class="iv-pos"></span></div></div>`;
        const stage = root.querySelector('.iv-stage'), img = root.querySelector('.iv-img'), strip = root.querySelector('.iv-strip'), msg = root.querySelector('.iv-msg'), posEl = root.querySelector('.iv-pos');
        function collect() {
            if (o.files) return o.files.map(f => (typeof f === 'string' ? f : f.path));
            const dir = o.folder || (o.path ? XPFS.dirname(o.path) : XPFS.MY_PICS);
            const out = []; if (o.recursive || !o.path) XPFS.walk(dir, n => { if (n.type === 'file' && IMG.test(n.name)) out.push(n.path); }); else XPFS.list(dir).forEach(n => { if (n.type === 'file' && IMG.test(n.name)) out.push(n.path); });
            return out;
        }
        function apply() { img.style.transform = fit ? '' : `translate(${pos.x}px,${pos.y}px) scale(${zoom})`; img.classList.toggle('fit', fit); }
        function show(i) {
            if (!files.length) { msg.textContent = 'No pictures to show. Add photographs to My Pictures.'; msg.hidden = false; img.style.display = 'none'; posEl.textContent = ''; return; }
            idx = (i + files.length) % files.length; const p = files[idx], url = XPFS.urlOf(p);
            msg.hidden = false; msg.textContent = 'Loading...'; img.style.display = 'none'; fit = true; zoom = 1; pos = { x: 0, y: 0 };
            img.onload = () => { msg.hidden = true; img.style.display = ''; apply(); };       // original is loaded lazily, only for the selected image
            img.onerror = () => { msg.textContent = 'The image could not be loaded: ' + XPFS.basename(p); };
            img.src = url;
            const n = XPFS.get(p); ctx.setTitle((n && n.display || XPFS.basename(p)) + ' - Windows Picture and Fax Viewer'); posEl.textContent = (idx + 1) + ' / ' + files.length;
            strip.querySelectorAll('.t').forEach((t, k) => { t.classList.toggle('on', k === idx); if (k === idx) t.scrollIntoView({ inline: 'center', block: 'nearest' }); });
        }
        function buildStrip() {
            strip.innerHTML = ''; strip.style.display = files.length > 1 ? '' : 'none';
            files.forEach((p, i) => { const t = document.createElement('div'); t.className = 't'; const im = document.createElement('img'); im.loading = 'lazy'; im.alt = ''; im.dataset.src = XPFS.thumbOf(p); const cached = XPExplorer.thumbs.get(im.dataset.src); im.src = cached || im.dataset.src; t.onclick = () => show(i); t.appendChild(im); strip.appendChild(t); });
        }
        function slide(on) { clearInterval(timer); timer = null; root.querySelector('[data-a=slide]').textContent = on ? 'Stop Show' : 'Slide Show'; if (on) { timer = setInterval(() => { if (!root.isConnected) return clearInterval(timer); show(idx + 1); }, 3000); } }
        function act(a) {
            if (a === 'prev') show(idx - 1); else if (a === 'next') show(idx + 1);
            else if (a === 'fit') { fit = true; pos = { x: 0, y: 0 }; apply(); } else if (a === 'actual') { fit = false; zoom = 1; pos = { x: 0, y: 0 }; img.style.maxWidth = 'none'; apply(); }
            else if (a === 'zin' || a === 'zout') { if (fit) { fit = false; zoom = img.clientWidth / (img.naturalWidth || 1); } zoom = Math.max(.05, Math.min(16, zoom * (a === 'zin' ? 1.25 : .8))); apply(); }
            else if (a === 'slide') slide(!timer);
            else if (a === 'full') { const el = root.querySelector('.iv'); if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => { }); }
            else if (a === 'info') { const p = files[idx], n = XPFS.get(p); if (!n) return; XPDialog.custom({ title: 'Image Details', icon: 'info', message: [n.display || n.name, '', 'File: ' + n.name, 'Location: ' + XPFS.dirname(p), 'Dimensions: ' + img.naturalWidth + ' x ' + img.naturalHeight + ' pixels', 'Size: ' + (n.size ? Math.round(n.size / 1024) + ' KB' : 'unknown'), n.category ? 'Category: ' + n.category : '', n.date ? 'Date: ' + n.date : '', n.description ? '\n' + n.description : ''].filter(x => x !== '').join('\n') }); }
        }
        root.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (b) act(b.dataset.a); });
        stage.addEventListener('wheel', e => { e.preventDefault(); act(e.deltaY < 0 ? 'zin' : 'zout'); }, { passive: false });
        stage.addEventListener('dblclick', () => act(fit ? 'actual' : 'fit'));
        stage.addEventListener('mousedown', e => { if (fit) return; drag = { x: e.clientX - pos.x, y: e.clientY - pos.y }; const mv = ev => { pos = { x: ev.clientX - drag.x, y: ev.clientY - drag.y }; apply(); }; const up = () => { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); }; document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up); });
        const onKey = e => { if (!root.isConnected || XPWM.focusedId() !== ctx.id) return; if (e.key === 'ArrowLeft') act('prev'); else if (e.key === 'ArrowRight') act('next'); else if (e.key === '+' || e.key === '=') act('zin'); else if (e.key === '-') act('zout'); else if (e.key === 'F11') { e.preventDefault(); act('full'); } else if (e.key === 'Escape' && timer) slide(false); };
        document.addEventListener('keydown', onKey); ctx.onClose(() => { document.removeEventListener('keydown', onKey); clearInterval(timer); img.removeAttribute('src'); });
        XPFS.init().then(() => { files = collect(); if (o.path) { const k = files.findIndex(f => XPFS.key(f) === XPFS.key(o.path)); if (k >= 0) idx = k; else { files.unshift(o.path); idx = 0; } } buildStrip(); show(idx); });
    }
    XPApps.register('pictures', { title: 'Windows Picture and Fax Viewer', icon: 'picture-viewer', width: 760, height: 560, mount });
})();
