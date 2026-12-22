/* ==========================================================================
   fileSystem.js — the ONE shared virtual filesystem (VISMAY XP 2.0)
   - tree of nodes kept in memory, persisted to IndexedDB (file contents + user changes)
   - lightweight settings stay in localStorage (see settings.js)
   - portfolio files (data/user-files.js) are mounted read-only-by-default "seed" files;
     the user may still copy/rename/delete them (changes persist as overrides)
   Node: { id, name, type:'dir'|'file', parent, created, modified, size, mime, content?, src?, meta? }
   Path style: C:\Documents and Settings\Vismay\My Documents\Resume.pdf
   ========================================================================== */
(function () {
    'use strict';
    const DB = 'vismay-xp-fs', STORE = 'nodes', META = 'meta';
    const ROOT = 'C:';
    let db = null, nodes = new Map(), children = new Map(), ready = null, seq = 1;
    const listeners = [];
    const U = 'C:\\Documents and Settings\\Vismay';
    const RESUME_PATH = U + '\\My Documents\\Resume.pdf';
    const RESUME_FILE = { src: './assets/resume/resume.pdf', mime: 'application/pdf', size: 0, description: 'Resume of Vismay Rao BN' };

    const SEED_DIRS = [
        'C:\\Documents and Settings', U, U + '\\My Documents', U + '\\My Documents\\Certifications', U + '\\My Documents\\Workshop Documents', U + '\\My Documents\\Academic Documents',
        U + '\\My Pictures', U + '\\My Pictures\\Achievements', U + '\\My Pictures\\Achievements\\Academic', U + '\\My Pictures\\Achievements\\Awards',
        U + '\\My Pictures\\Achievements\\Recognitions', U + '\\My Pictures\\Achievements\\Certificates',
        U + '\\My Pictures\\My Photography', U + '\\My Pictures\\My Photography\\Nature', U + '\\My Pictures\\My Photography\\Portraits',
        U + '\\My Pictures\\My Photography\\Architecture', U + '\\My Pictures\\My Photography\\Experimental', U + '\\My Pictures\\My Photography\\Other',
        U + '\\My Pictures\\Profile Photos', U + '\\My Pictures\\Workshops', U + '\\My Pictures\\Events', U + '\\My Pictures\\Projects', U + '\\My Pictures\\Creative Work', U + '\\My Pictures\\Memories', U + '\\My Music', U + '\\My Videos', U + '\\Desktop',
        'C:\\Program Files', 'C:\\Windows', 'C:\\Windows\\System32', 'C:\\Vismay', 'C:\\Vismay\\Projects', 'C:\\Vismay\\Portfolio Data', 'C:\\Vismay\\System',
        'C:\\RECYCLER'
    ];

    /* ---------- path helpers ---------- */
    function norm(p) {
        p = String(p || '').replace(/\//g, '\\').replace(/\\+/g, '\\');
        if (/^[a-z]:$/i.test(p)) return p.toUpperCase();
        p = p.replace(/\\$/, '');
        return /^[a-z]:/i.test(p) ? p[0].toUpperCase() + p.slice(1) : p;
    }
    function join(a, b) { return norm(a + '\\' + b); }
    function dirname(p) { p = norm(p); const i = p.lastIndexOf('\\'); return i < 0 ? '' : p.slice(0, i) || ROOT; }
    function basename(p) { p = norm(p); const i = p.lastIndexOf('\\'); return i < 0 ? p : p.slice(i + 1); }
    function ext(n) { const m = /\.([^.\\]+)$/.exec(n); return m ? m[1].toLowerCase() : ''; }
    function key(p) { return norm(p).toLowerCase(); }
    function resolve(cwd, p) {
        p = String(p || '').trim().replace(/^"|"$/g, '');
        if (/^[a-z]:/i.test(p)) { let parts = p.replace(/\//g, '\\').split('\\').filter(Boolean); return collapse(parts); }
        if (p[0] === '\\' || p[0] === '/') return collapse([ROOT].concat(p.replace(/\//g, '\\').split('\\').filter(Boolean)));
        return collapse(norm(cwd).split('\\').concat(p.replace(/\//g, '\\').split('\\').filter(Boolean)));
    }
    function collapse(parts) {
        const out = [];
        parts.forEach((s, i) => { if (s === '.' ) return; if (s === '..') { if (out.length > 1) out.pop(); return; } out.push(s); });
        return norm(out.join('\\') || ROOT);
    }

    /* ---------- IndexedDB ---------- */
    function openDB() {
        return new Promise((res, rej) => {
            if (!window.indexedDB) return res(null);
            const r = indexedDB.open(DB, 1);
            r.onupgradeneeded = () => { const d = r.result; d.createObjectStore(STORE, { keyPath: 'path' }); d.createObjectStore(META, { keyPath: 'k' }); };
            r.onsuccess = () => res(r.result);
            r.onerror = () => res(null);
        });
    }
    function idbAll() { return new Promise(res => { if (!db) return res([]); const q = db.transaction(STORE).objectStore(STORE).getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); }); }
    function idbPut(rec) { if (!db) return; try { db.transaction(STORE, 'readwrite').objectStore(STORE).put(rec); } catch (e) { console.warn('fs put', e); } }
    function idbDel(path) { if (!db) return; try { db.transaction(STORE, 'readwrite').objectStore(STORE).delete(path); } catch (e) { } }

    /* ---------- in-memory tree ---------- */
    function put(path, node) { nodes.set(key(path), node); const par = key(dirname(path)); if (!children.has(par)) children.set(par, new Set()); if (path !== ROOT) children.get(par).add(key(path)); node.path = norm(path); }
    function drop(path) { const k = key(path); nodes.delete(k); const par = children.get(key(dirname(path))); if (par) par.delete(k); children.delete(k); }
    function mkNode(path, type, extra) {
        const now = Date.now();
        return Object.assign({ id: 'n' + (seq++), name: basename(path), type, created: now, modified: now, size: 0, mime: '' }, extra || {});
    }
    function mkdirRaw(path, extra) { path = norm(path); if (nodes.has(key(path))) return nodes.get(key(path)); const n = mkNode(path, 'dir', extra); put(path, n); return n; }
    function ensureDirs(path) { const parts = norm(path).split('\\'); let cur = parts[0]; if (!nodes.has(key(cur))) put(cur, mkNode(cur, 'dir')); for (let i = 1; i < parts.length; i++) { cur += '\\' + parts[i]; mkdirRaw(cur); } }

    function notify(ev) { listeners.forEach(fn => { try { fn(ev); } catch (e) { console.error(e); } }); }
    function onChange(fn) { listeners.push(fn); return () => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); }; }

    /* ---------- init ---------- */
    function init() {
        if (ready) return ready;
        ready = (async () => {
            put(ROOT, mkNode(ROOT, 'dir', { name: 'Local Disk (C:)', drive: true }));
            SEED_DIRS.forEach(ensureDirs);
            if (window.XPMedia) { try { await XPMedia.ready; } catch (e) { } }
            mountSeed();
            db = await openDB();
            const saved = await idbAll();
            saved.sort((a, b) => a.path.length - b.path.length).forEach(rec => {
                if (rec.deleted) { drop(rec.path); return; }
                ensureDirs(dirname(rec.path));
                const k = key(rec.path); const n = nodes.get(k);
                if (rec.type === 'dir') { if (!n) put(rec.path, Object.assign(mkNode(rec.path, 'dir'), rec.node)); }
                else put(rec.path, Object.assign(mkNode(rec.path, 'file'), rec.node));
            });
            // Portfolio resume updates take precedence over older saved copies or deletions.
            ensureDirs(dirname(RESUME_PATH));
            put(RESUME_PATH, mkNode(RESUME_PATH, 'file', Object.assign({ seed: true }, RESUME_FILE)));
            if (window.XPMedia) XPMedia.onChange(syncMedia);       // 'Refresh' in the gallery / Media Player re-scans the folders
            notify({ type: 'ready' });
            return true;
        })();
        return ready;
    }

    // portfolio data mounted as files: resume, profile photo, user-files.js manifest, achievements
    function mountSeed() {
        
        const add = (path, o) => { ensureDirs(dirname(path)); put(path, mkNode(path, 'file', Object.assign({ seed: true }, o))); };
        if (window.USER_FILES) USER_FILES.forEach(f => {
            if (!f.vpath) return;
            add(f.vpath, { src: f.original, thumb: f.thumbnail || f.original, mime: f.mime || 'image/jpeg', description: f.description || '', display: f.displayName, category: f.category, date: f.date || '' });
        });
        syncMedia();
        const readme = 'Vismay Rao BN - portfolio data folder.\r\nProjects: see C:\\Vismay\\Projects\r\nOpen My Projects / My Achievements on the desktop.';
        add('C:\\Vismay\\Portfolio Data\\README.txt', { content: readme, mime: 'text/plain', size: readme.length });
        const pj = (typeof PROJECTS !== 'undefined' ? PROJECTS : []);
        pj.forEach(p => { const t = (p.title || 'project') + '\r\n\r\n' + (p.description || p.brief || '') + (p.url ? '\r\n\r\nGitHub: ' + p.url : '') + (p.demo ? '\r\nLive: ' + p.demo : ''); add('C:\\Vismay\\Projects\\' + (p.title || 'project').replace(/[\\/:*?"<>|]/g, '_') + '.txt', { content: t, mime: 'text/plain', size: t.length }); });
        add('C:\\Windows\\System32\\cmd.exe', { content: '', mime: 'application/x-msdownload', size: 389120, system: true });
        add('C:\\Windows\\explorer.exe', { content: '', mime: 'application/x-msdownload', size: 1033728, system: true });
        add('C:\\Vismay\\System\\boot.ini', { content: '[boot loader]\r\ntimeout=30\r\ndefault=multi(0)disk(0)rdisk(0)partition(1)\\WINDOWS\r\n[operating systems]\r\nmulti(0)disk(0)rdisk(0)partition(1)\\WINDOWS="Microsoft Windows XP Professional" /noexecute=optin /fastdetect', mime: 'text/plain', size: 190, system: true });
    }

    /* ---------- drag-and-drop media (assets/media/*) mounted into the virtual drive ---------- */
    const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg' };
    function mediaDir(sec, it) {
        const P = U + '\\My Pictures', pr = XPMedia.pretty, parts = it.path.split('/').slice(0, -1);
        if (sec === 'music') return U + '\\My Music' + parts.map(x => '\\' + pr(x)).join('');
        if (sec === 'photography') return P + '\\My Photography' + parts.map(x => '\\' + pr(x)).join('');
        const first = (parts[0] || '').toLowerCase(), rest = parts.slice(1).map(x => '\\' + pr(x)).join('');
        const base = { workshops: P + '\\Workshops', certificates: P + '\\Achievements\\Certificates', events: P + '\\Events', projects: P + '\\Projects', creative: P + '\\Creative Work' }[first]
            || (first ? P + '\\Gallery\\' + pr(parts[0]) : P + '\\Gallery');
        return base + rest;
    }
    function syncMedia() {
        if (!window.XPMedia) return;
        const D = XPMedia.get(), want = new Set();
        ['photography', 'gallery', 'music'].forEach(sec => (D[sec] || []).forEach(it => {
            const dir = mediaDir(sec, it), path = norm(dir + '\\' + it.file); want.add(key(path));
            if (nodes.has(key(path))) return;
            ensureDirs(dir);
            const e = (/\.([a-z0-9]+)$/i.exec(it.file) || [])[1] || '';
            put(path, mkNode(path, 'file', { seed: true, media: sec, src: it.url, thumb: it.thumb || it.url, mime: MIME[e.toLowerCase()] || '', size: it.size || 0, display: it.title, category: sec + (it.cat ? '/' + it.cat : ''), description: it.catLabel || '' }));
        }));
        [...nodes.values()].filter(n => n.media && n.seed && !want.has(key(n.path))).forEach(n => drop(n.path));    // removed from disk -> gone from the drive
        notify({ type: 'media' });
    }

    function persist(path) {
        const n = nodes.get(key(path)); if (!n) return;
        const node = {}; ['name', 'type', 'created', 'modified', 'size', 'mime', 'content', 'src', 'thumb', 'dataUrl', 'description', 'display', 'category', 'date', 'seed', 'system'].forEach(f => { if (n[f] !== undefined) node[f] = n[f]; });
        idbPut({ path: n.path, type: n.type, node });
    }

    /* ---------- queries ---------- */
    const get = p => nodes.get(key(p)) || null;
    const exists = p => nodes.has(key(p));
    const isDir = p => { const n = get(p); return !!n && n.type === 'dir'; };
    function list(p) {
        const set = children.get(key(p)); if (!set) return [];
        return [...set].map(k => nodes.get(k)).filter(Boolean).sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }) : (a.type === 'dir' ? -1 : 1)));
    }
    function walk(p, fn) { list(p).forEach(n => { fn(n); if (n.type === 'dir') walk(n.path, fn); }); }
    function search(root, pattern) {
        const q = String(pattern || '').toLowerCase().trim(); const out = []; if (!q) return out;
        const re = q.includes('*') || q.includes('?') ? new RegExp('^' + q.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$') : null;
        walk(root, n => { const nm = n.name.toLowerCase(); if (re ? re.test(nm) : nm.includes(q)) out.push(n); });
        return out;
    }
    function sizeOf(p) { const n = get(p); if (!n) return 0; if (n.type === 'file') return n.size || 0; let s = 0; walk(p, c => { if (c.type === 'file') s += c.size || 0; }); return s; }

    /* ---------- mutations (all persist) ---------- */
    function uniqueName(dir, name) {
        if (!exists(join(dir, name))) return name;
        const e = /\.[^.]+$/.exec(name), base = e ? name.slice(0, -e[0].length) : name, x = e ? e[0] : '';
        let i = 2, cand = base + ' (' + i + ')' + x; while (exists(join(dir, cand))) cand = base + ' (' + (++i) + ')' + x; return cand;
    }
    function mkdir(path) { path = norm(path); if (exists(path)) return get(path); if (!isDir(dirname(path))) throw new Error('The system cannot find the path specified.'); const n = mkdirRaw(path); persist(path); notify({ type: 'create', path }); return n; }
    function newFolder(dir) { const nm = uniqueName(dir, 'New Folder'); return mkdir(join(dir, nm)); }
    function writeFile(path, content, opts) {
        path = norm(path); if (!isDir(dirname(path))) throw new Error('The system cannot find the path specified.');
        let n = get(path); const now = Date.now();
        if (n && n.type === 'dir') throw new Error('Access is denied.');
        if (!n) { n = mkNode(path, 'file'); put(path, n); }
        n.modified = now; opts = opts || {};
        if (opts.dataUrl) { n.dataUrl = opts.dataUrl; delete n.content; delete n.src; n.size = Math.round(opts.dataUrl.length * 0.75); n.mime = opts.mime || n.mime; }
        else { n.content = String(content == null ? '' : content); n.size = n.content.length; n.mime = opts.mime || n.mime || 'text/plain'; delete n.src; delete n.dataUrl; }
        n.seed = false; persist(path); notify({ type: 'write', path }); return n;
    }
    function readText(path) { const n = get(path); if (!n || n.type !== 'file') throw new Error('The system cannot find the file specified.'); return n.content != null ? n.content : ''; }
    function urlOf(path) { const n = get(path); if (!n) return ''; return n.dataUrl || n.src || ''; }
    function thumbOf(path) { const n = get(path); return n ? (n.thumb || n.dataUrl || n.src || '') : ''; }

    function copyNode(src, destDir, deep) {
        const s = get(src); if (!s) throw new Error('The system cannot find the file specified.');
        const name = uniqueName(destDir, s.name), dp = join(destDir, name);
        if (key(destDir).startsWith(key(src) + '\\') || key(destDir) === key(src)) throw new Error('Cannot copy a folder into itself.');
        if (s.type === 'dir') { mkdir(dp); list(src).forEach(c => copyNode(c.path, dp)); }
        else { const n = mkNode(dp, 'file', Object.assign({}, s, { id: undefined, seed: false })); n.id = 'n' + (seq++); put(dp, n); n.name = name; persist(dp); }
        notify({ type: 'create', path: dp }); return dp;
    }
    function moveNode(src, destDir) {
        const s = get(src); if (!s) throw new Error('The system cannot find the file specified.');
        if (key(dirname(src)) === key(destDir)) return src;
        const copy = copyNode(src, destDir); removeNode(src, true); return copy;
    }
    function rename(path, newName) {
        const s = get(path); if (!s) throw new Error('The system cannot find the file specified.');
        newName = String(newName).trim(); if (!newName || /[\\/:*?"<>|]/.test(newName)) throw new Error('A file name cannot contain any of the following characters: \\ / : * ? " < > |');
        const np = join(dirname(path), newName); if (key(np) === key(path)) return path;
        if (exists(np)) throw new Error('Cannot rename ' + s.name + ': A file with the name you specified already exists.');
        const old = s.path; const kids = s.type === 'dir' ? flatten(old) : [];
        drop(old); idbDel(old); s.name = newName; put(np, s); persist(np); s.modified = Date.now();
        kids.forEach(k => { const rel = k.path.slice(old.length); drop(k.path); idbDel(k.path); put(np + rel, k); persist(np + rel); });
        notify({ type: 'rename', path: np, from: old }); return np;
    }
    function flatten(p) { const out = []; walk(p, n => out.push(n)); return out; }
    function removeNode(path, silent) {
        const s = get(path); if (!s) return;
        flatten(path).reverse().forEach(c => { drop(c.path); markDeleted(c.path); });
        drop(path); markDeleted(path); if (!silent) notify({ type: 'delete', path });
    }
    function markDeleted(p) { idbPut({ path: norm(p), deleted: true }); }

    /* ---------- Recycle Bin ---------- */
    const BIN = 'C:\\RECYCLER';
    let binIndex = [];
    function loadBin() { try { binIndex = JSON.parse(localStorage.getItem('vxp.bin') || '[]'); } catch (e) { binIndex = []; } binIndex = binIndex.filter(b => exists(b.binPath)); }
    function saveBin() { try { localStorage.setItem('vxp.bin', JSON.stringify(binIndex)); } catch (e) { } }
    function trash(path) {
        const s = get(path); if (!s) return; if (s.system) throw new Error('Access is denied.');
        const id = 'D' + Date.now().toString(36) + (seq++); const bp = join(BIN, id + '_' + s.name);
        mkdirRaw(BIN); const orig = s.path;
        copyTo(orig, bp); removeNode(orig, true);
        binIndex.push({ binPath: bp, orig, name: s.name, type: s.type, deleted: Date.now(), size: sizeOf(bp) }); saveBin(); notify({ type: 'delete', path: orig }); notify({ type: 'bin' });
        if (window.XPSound) XPSound.play('recycle');
    }
    function copyTo(src, dest) { const s = get(src); if (s.type === 'dir') { mkdirRaw(dest); persist(dest); list(src).forEach(c => copyTo(c.path, join(dest, c.name))); } else { const n = mkNode(dest, 'file', Object.assign({}, s, { seed: false })); n.id = 'n' + (seq++); put(dest, n); n.name = basename(dest); persist(dest); } }
    function binItems() { loadBin(); return binIndex.slice(); }
    function restore(binPath) {
        loadBin(); const i = binIndex.findIndex(b => key(b.binPath) === key(binPath)); if (i < 0) return;
        const b = binIndex[i]; let dir = dirname(b.orig); if (!isDir(dir)) ensureDirs(dir);
        const nm = uniqueName(dir, b.name); copyTo(b.binPath, join(dir, nm)); removeNode(b.binPath, true);
        binIndex.splice(i, 1); saveBin(); notify({ type: 'create', path: join(dir, nm) }); notify({ type: 'bin' });
    }
    function purge(binPath) { loadBin(); const i = binIndex.findIndex(b => key(b.binPath) === key(binPath)); if (i < 0) return; removeNode(binIndex[i].binPath, true); binIndex.splice(i, 1); saveBin(); notify({ type: 'bin' }); }
    function emptyBin() { loadBin(); binIndex.slice().forEach(b => removeNode(b.binPath, true)); binIndex = []; saveBin(); notify({ type: 'bin' }); }
    function binCount() { loadBin(); return binIndex.length; }
    function remove(path, permanent) { if (permanent) { const s = get(path); if (s && s.system) throw new Error('Access is denied.'); removeNode(path); } else trash(path); }

    /* ---------- clipboard (shared by Explorer + Desktop) ---------- */
    let clip = null;
    const clipboard = { set: (paths, cut) => { clip = { paths: paths.slice(), cut: !!cut }; notify({ type: 'clip' }); }, get: () => clip, clear: () => { clip = null; } };
    function paste(destDir) {
        if (!clip) return []; const out = [];
        clip.paths.forEach(p => { if (!exists(p)) return; out.push(clip.cut ? moveNode(p, destDir) : copyNode(p, destDir)); });
        if (clip.cut) clip = null; return out;
    }

    // Drive info for My Computer
    function drives() { return [{ letter: 'C:', label: 'Local Disk', type: 'hdd', total: 40 * 1024 * 1024 * 1024, used: Math.max(sizeOf('C:'), 18 * 1024 * 1024 * 1024) }]; }

    window.XPFS = { syncMedia, init, ready: () => ready, norm, join, dirname, basename, ext, key, resolve, get, exists, isDir, list, walk, search, sizeOf, mkdir, newFolder, writeFile, readText, urlOf, thumbOf, uniqueName, copy: copyNode, move: moveNode, rename, remove, trash, restore, purge, emptyBin, binItems, binCount, clipboard, paste, onChange, drives, USER_HOME: U, MY_DOCS: U + '\\My Documents', MY_PICS: U + '\\My Pictures', MY_MUSIC: U + '\\My Music', MY_VIDEOS: U + '\\My Videos', DESKTOP: U + '\\Desktop' };
})();
