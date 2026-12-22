/* ==========================================================================
   mediaDiscovery.js — automatic discovery of the drag-and-drop media folders (XPMedia)

     assets/media/photography/        photographs (sub-folders = albums)        jpg jpeg png webp
     assets/media/gallery/<category>/ workshops events projects certificates creative (any other folder works too)
     assets/media/music/              music for Windows Media Player            mp3 wav ogg

   Two discovery sources are merged, so no list ever has to be edited by hand:
     1. data/media-manifest.js   written by tools/build-media.py (or live by serve.py). Works on any host,
                                 including GitHub Pages, as long as the script ran before deploying.
     2. a live directory listing of the folders above, read straight from the web server. This is what makes
        `python -m http.server` work with zero extra steps. Servers that do not expose listings
        (GitHub Pages, Netlify ...) simply contribute nothing here and the manifest is used.
   ========================================================================== */
(function () {
    'use strict';
    const ROOT = './assets/media/';
    const THUMB_ROOT = './assets/thumbs/';
    const IMG = /\.(jpe?g|png|webp)$/i, AUD = /\.(mp3|wav|ogg)$/i;
    const SECTIONS = { photography: IMG, gallery: IMG, music: AUD };
    const GALLERY_LABELS = { workshops: 'Workshops', events: 'Events', projects: 'Projects', certificates: 'Certificates', creative: 'Creative Work' };
    const listeners = [];
    let data = { photography: [], gallery: [], music: [] };
    let info = { manifest: 0, listing: 0, generated: '' };

    const pretty = s => String(s || '').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/\b([a-z])/g, c => c.toUpperCase());
    const noExt = n => n.replace(/\.[^.]+$/, '');
    const nat = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
    const encPath = p => p.split('/').map(encodeURIComponent).join('/');

    /* ---------- source 1: manifest ---------- */
    function fromManifest() {
        const M = window.MEDIA_MANIFEST, out = { photography: new Map(), gallery: new Map(), music: new Map() };
        if (!M) return out;
        info.generated = M.generated || '';
        Object.keys(out).forEach(sec => (M[sec] || []).forEach(e => { if (e && e.p) out[sec].set(e.p.toLowerCase(), { p: e.p, t: e.t || '', size: e.s || 0 }); }));
        return out;
    }

    /* ---------- source 2: live directory listing ---------- */
    async function listDir(rel) {                      // rel like 'photography/' or 'gallery/events/'
        try {
            const r = await fetch(ROOT + encPath(rel).replace(/%2F/g, '/'), { cache: 'no-store' });
            if (!r.ok) return null;
            const type = (r.headers.get('content-type') || '').toLowerCase();
            if (type && !type.includes('html')) return null;
            const html = await r.text();
            if (!/(Directory listing|Index of|listing for)/i.test(html)) return null;       // a real listing, not an SPA fallback page
            const out = [], re = /<a\s+[^>]*href\s*=\s*["']([^"']+)["']/gi; let m;
            while ((m = re.exec(html))) {
                let h = m[1]; if (/^(\?|#|\/|[a-z]+:)/i.test(h) || h.startsWith('..')) continue;
                try { h = decodeURIComponent(h); } catch (e) { }
                if (h.startsWith('.') || h.startsWith('_')) continue;
                out.push(h);
            }
            return out;
        } catch (e) { return null; }
    }
    async function walkListing(sec, sub, depth, into) {
        const names = await listDir(sec + '/' + sub);
        if (!names) return false;
        for (const n of names) {
            if (n.endsWith('/')) { if (depth < 3) await walkListing(sec, sub + n, depth + 1, into); }
            else if (SECTIONS[sec].test(n)) { const p = sub + n; into.set(p.toLowerCase(), { p, t: '', size: 0 }); }
        }
        return true;
    }
    // Live folder listings are a development convenience (python -m http.server, serve.py, ...). Deployed sites rely on the
    // manifest, so they never probe for listings (which would only produce 404 noise in the console).
    const isDev = () => /^(localhost|127\.|\[::1\]|::1|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)|\.local$/i.test(location.hostname);
    async function fromListing() {
        const out = { photography: new Map(), gallery: new Map(), music: new Map() }, ok = {};
        if (!isDev()) return { maps: out, ok: { photography: false, gallery: false, music: false } };
        await Promise.all(Object.keys(out).map(async sec => { ok[sec] = await walkListing(sec, '', 0, out[sec]); }));
        return { maps: out, ok };
    }

    /* ---------- merge + shape ---------- */
    function shape(sec, e) {
        const parts = e.p.split('/'), file = parts.pop(), sub = parts[0] || '';
        const it = { section: sec, path: e.p, file, title: noExt(file), url: ROOT + sec + '/' + encPath(e.p), thumb: e.t ? THUMB_ROOT + encPath(e.t) : '', size: e.size || 0 };
        if (sec === 'gallery') { it.cat = sub.toLowerCase(); it.catLabel = GALLERY_LABELS[it.cat] || (sub ? pretty(sub) : 'Other'); }
        else if (sec === 'photography') { it.cat = sub.toLowerCase(); it.catLabel = sub ? pretty(sub) : 'General'; }
        else it.catLabel = sub ? pretty(sub) : '';
        return it;
    }
    async function discover() {
        const a = fromManifest(), L = await fromListing(), b = L.maps;
        info.manifest = a.photography.size + a.gallery.size + a.music.size; info.listing = b.photography.size + b.gallery.size + b.music.size; info.live = L.ok;
        const next = {};
        Object.keys(SECTIONS).forEach(sec => {
            const m = new Map();
            if (L.ok[sec]) b[sec].forEach((v, k) => m.set(k, Object.assign({}, v, a[sec].has(k) ? { t: a[sec].get(k).t, size: a[sec].get(k).size } : {})));   // live folder = the truth (removed files disappear)
            else a[sec].forEach((v, k) => m.set(k, v));                                                                                                  // host without listings -> manifest
            next[sec] = [...m.values()].sort((x, y) => nat(x.p, y.p)).map(e => shape(sec, e));
        });
        data = next;
        listeners.forEach(fn => { try { fn(data); } catch (e) { console.error(e); } });
        return data;
    }

    /* ---------- thumbnails: pre-made file if present, otherwise generated in the browser ---------- */
    const cache = new Map(), queue = []; let active = 0;
    function pump() {
        while (active < 3 && queue.length) {
            const job = queue.shift(); active++;
            const im = new Image(); im.decoding = 'async';
            im.onload = () => {
                try {
                    const s = Math.min(1, 360 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
                    c.width = Math.max(1, Math.round(im.naturalWidth * s)); c.height = Math.max(1, Math.round(im.naturalHeight * s));
                    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
                    job.done(c.toDataURL('image/jpeg', 0.75));
                } catch (e) { job.done(job.item.url); }
                active--; pump();
            };
            im.onerror = () => { job.done(''); active--; pump(); };
            im.src = job.item.url;
        }
    }
    function thumb(item) {
        if (cache.has(item.url)) return cache.get(item.url);
        const pr = new Promise(res => {
            const make = () => queue.push({ item, done: res }) && pump();
            if (!item.thumb) return make();
            const t = new Image(); t.onload = () => res(item.thumb); t.onerror = make; t.src = item.thumb;     // pre-made thumbnail missing -> fall back
        });
        cache.set(item.url, pr); return pr;
    }

    /* ---------- helpers for other modules ---------- */
    function forAchievement(id) {            // gallery files whose name starts with the achievement id
        const k = String(id).toLowerCase(), hit = data.gallery.filter(it => it.title.toLowerCase().startsWith(k) && (it.title.length === k.length || /[\s\-_.(]/.test(it.title[k.length])));
        return { certificates: hit.filter(i => i.cat === 'certificates'), photos: hit.filter(i => i.cat !== 'certificates') };
    }

    const ready = discover().catch(e => { console.warn('media discovery failed', e); return data; });
    window.XPMedia = {
        ready, get: () => data, info: () => info, pretty, noExt, thumb, forAchievement, GALLERY_LABELS,
        rescan() {                                                          // re-read the manifest (cache-busted) + folder listings
            return new Promise(res => {
                const s = document.createElement('script'); s.src = 'data/media-manifest.js?t=' + Date.now();
                s.onload = s.onerror = () => { s.remove(); discover().then(res, () => res(data)); };
                document.head.appendChild(s);
            });
        },
        onChange(fn) { listeners.push(fn); return () => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); }; }
    };
})();
