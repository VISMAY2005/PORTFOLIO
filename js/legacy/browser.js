/*
 * browser.js — a small but real browser engine for the XP desktop.
 *
 * One engine, two skins:
 *   skin 'ie'     -> Internet Explorer 6 on Windows XP: menu bar + Windows-flag throbber,
 *                    big green Back/Forward, Stop/Refresh/Home, Search/Favorites/History
 *                    explorer bar, address bar + Go, status bar with progress blocks.
 *   skin 'chrome' -> Chrome of the XP era: tab with spinner, omnibox, bookmarks bar,
 *                    status bubble in the corner.
 *
 * What makes it "real":
 *   - every window owns a HISTORY STACK (entries: url, title, scroll). Back / Forward /
 *     Refresh / Stop / Home all work, for every site and every skin.
 *   - navigation follows the real IE6 phases:
 *       "Connecting to site <host>"  ->  "Web site found. Waiting for reply..."  ->
 *       "Opening page <url>..." (progress blocks fill, text first, images last)  ->  "Done".
 *     The throbber spins while loading. Pages on the host you're already on skip the
 *     "connecting" phases (keep-alive), and pages you've seen before load from "cache" faster.
 *   - the address bar understands URLs and plain words (words = search).
 *   - unknown sites show a real-looking "The page cannot be displayed" page.
 *
 * Pages themselves (GitHub, LinkedIn, Instagram, Wikipedia, search, About, Projects) live
 * in sites.js. A page is { cls, title(), prepare(), render(), after() } — see XPSites.route().
 */

const XPB = {
    inst: {},                 // windowId -> XPBrowser
    cache: new Set(),         // urls loaded before (faster on revisit / Back)
    visited: [],              // global history for the History panel
    sleep: ms => new Promise(r => setTimeout(r, ms)),
    rand: (a, b) => a + Math.random() * (b - a),
    esc: s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    IMG: './assets/images/',
    dispose(id) { delete XPB.inst[id]; }
};

/* ---------- favorites (saved in localStorage, shared by every browser window) ---------- */
XPB.defaultFavorites = () => [
    { title: 'Vismay Search', url: 'http://search.xp/' },
    { title: 'LinkedIn', url: 'https://www.linkedin.com/in/vismay-rao-bn-22ba78376/' },
    { title: 'Instagram', url: 'https://www.instagram.com/vismay._.1431/' },
    { title: 'GitHub', url: 'https://github.com/VISMAY2005' },
    { title: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Main_Page' },
    { title: 'About Me', url: 'http://vismay.xp/about' },
    { title: 'My Projects', url: 'http://vismay.xp/projects' }
];
XPB.favorites = (() => { try { const v = JSON.parse(localStorage.getItem('xpb-fav')); if (Array.isArray(v) && v.length) return v; } catch (e) { } return XPB.defaultFavorites(); })();
XPB.saveFav = () => { try { localStorage.setItem('xpb-fav', JSON.stringify(XPB.favorites)); } catch (e) { } };

/* ---------- address bar input -> full URL ---------- */
XPB.KNOWN_HTTPS = /(^|\.)(github\.com|linkedin\.com|instagram\.com|wikipedia\.org)$/i;
XPB.normalize = function (text, base) {
    text = (text || '').trim();
    if (!text || /^about:(home|blank)$/i.test(text)) return 'http://search.xp/';
    if (/^mailto:/i.test(text)) return text;
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) return text;
    if (text[0] === '/' && base) { try { return new URL(text, base).href; } catch (e) { } }
    if (!/\s/.test(text) && /^[^\s/]+\.[a-z]{2,}([/:?#].*)?$/i.test(text)) {
        const host = text.split(/[/:?#]/)[0];
        return (XPB.KNOWN_HTTPS.test(host) ? 'https://' : 'http://') + text;
    }
    return 'http://search.xp/?q=' + encodeURIComponent(text);   // plain words = search
};

XPB.favicon = function (url) {
    let h = ''; try { h = new URL(url).hostname.replace(/^www\./, ''); } catch (e) { }
    if (h.endsWith('linkedin.com')) return XPB.IMG + 'linkedin.png';
    if (h.endsWith('instagram.com')) return XPB.IMG + 'insta.png';
    if (h.endsWith('github.com')) return XPB.IMG + 'github.png';
    if (h.endsWith('search.xp')) return 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="#4285f4"/><text x="8" y="12.5" font-family="Arial" font-size="11" font-weight="bold" text-anchor="middle" fill="#fff">V</text></svg>');
    if (h.endsWith('vismay.xp')) return XPB.IMG + 'about.png';
    if (h.endsWith('wikipedia.org')) return 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7.5" fill="#fff" stroke="#555"/><text x="8" y="12" font-family="serif" font-size="11" font-weight="bold" text-anchor="middle" fill="#222">W</text></svg>');
    return XPB.IMG + 'Internet%20Explorer.png';
};

/* ---------- inline icons used by the toolbars ---------- */
XPB.svg = {
    stop: '<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="10" fill="#d83a1a" stroke="#8d1a05"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M19 8a8 8 0 1 0 1.6 6" fill="none" stroke="#2c9a1f" stroke-width="3.2" stroke-linecap="round"/><path d="M21 2v8h-8z" fill="#2c9a1f"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="10" cy="10" r="6.5" fill="#cfe6ff" stroke="#3b6db5" stroke-width="2"/><path d="M15 15l6 6" stroke="#6b4a1e" stroke-width="3.5" stroke-linecap="round"/></svg>',
    history: '<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="9" fill="#fff" stroke="#3b6db5" stroke-width="2"/><path d="M12 6v6l4 3" fill="none" stroke="#2a4f94" stroke-width="2" stroke-linecap="round"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="24" height="24"><rect x="2.5" y="5.5" width="19" height="13" rx="1.5" fill="#fff" stroke="#3b6db5" stroke-width="1.6"/><path d="M3 7l9 7 9-7" fill="none" stroke="#3b6db5" stroke-width="1.6"/></svg>',
    print: '<svg viewBox="0 0 24 24" width="24" height="24"><rect x="6" y="3" width="12" height="6" fill="#fff" stroke="#555"/><rect x="3" y="9" width="18" height="8" rx="1.5" fill="#c9c9c9" stroke="#555"/><rect x="6" y="14" width="12" height="7" fill="#fff" stroke="#555"/></svg>',
    flag: '<svg viewBox="0 0 32 32" class="ie-flag"><path class="q1" d="M3 6Q8 3 15 6V15Q8 12 3 15Z" fill="#f25022"/><path class="q2" d="M17 6Q24 9 29 6V15Q24 18 17 15Z" fill="#7fba00"/><path class="q3" d="M3 17Q8 14 15 17V26Q8 23 3 26Z" fill="#00a4ef"/><path class="q4" d="M17 17Q24 20 29 17V26Q24 29 17 26Z" fill="#ffb900"/></svg>'
};

class XPBrowser {
    constructor(id, skin, home, appKey) {
        this.id = id; this.skin = skin || 'ie'; this.home = (window.XPSettings && XPSettings.get('homePage')) || home || 'http://search.xp/'; this.appKey = appKey || 'ie';
        this.start = null; this.hist = []; this.idx = -1; this.token = 0; this.loading = false; this.ticker = null; this.panel = null;
        this.progress = 0; this.statusBarOn = true;
        XPB.inst[id] = this;
    }

    get cur() { return this.hist[this.idx] || null; }
    $(s) { return this.root.querySelector(s); }
    suffix() { return this.skin === 'ie' ? ' - Microsoft Internet Explorer' : ' - Google Chrome'; }

    /* ------------------------------ markup ------------------------------ */
    html() {
        const id = this.id, I = XPB.IMG;
        if (this.skin === 'chrome') return `
        <div class="xb xb-ch" id="xb-${id}">
            <div class="ch-tabs">
                <div class="ch-tab"><img class="ch-fav" src="${I}chrome.png"><span class="ch-spin"></span><span class="ch-title">New Tab</span><b class="ch-x" data-b="close">&times;</b></div>
                <div class="ch-newtab" data-b="newwin" title="New window">+</div>
            </div>
            <div class="ch-bar">
                <button class="ch-btn" data-b="back" title="Back">&#10094;</button>
                <button class="ch-btn" data-b="forward" title="Forward">&#10095;</button>
                <button class="ch-btn" data-b="refresh" title="Reload this page">&#8635;</button>
                <button class="ch-btn" data-b="home" title="Home">&#8962;</button>
                <div class="ch-omni"><img class="ch-ofav" src="${I}chrome.png"><input type="text" spellcheck="false" data-addr></div>
                <button class="ch-btn ch-star" data-b="star" title="Bookmark this page">&#9734;</button>
                <button class="ch-btn" data-b="wrench" title="Customize and control">&#9776;</button>
            </div>
            <div class="ch-books"></div>
            <div class="xb-main"><div class="xb-view"><div class="xb-content"></div></div></div>
            <div class="ch-bubble"></div>
        </div>`;
        return `
        <div class="xb xb-ie" id="xb-${id}">
            <div class="ie-menubar">
                <span data-menu="file">File</span><span data-menu="edit">Edit</span><span data-menu="view">View</span><span data-menu="fav">Favorites</span><span data-menu="tools">Tools</span><span data-menu="help">Help</span>
                <div class="ie-throbber" title="Windows XP">${XPB.svg.flag}</div>
            </div>
            <div class="ie-toolbar">
                <button class="ie-tb big" data-b="back"><img src="${I}nav-back.png"><span>Back</span></button>
                <button class="ie-tb big" data-b="forward"><img src="${I}nav-forward.png"></button>
                <button class="ie-tb" data-b="stop" title="Stop">${XPB.svg.stop}</button>
                <button class="ie-tb" data-b="refresh" title="Refresh">${XPB.svg.refresh}</button>
                <button class="ie-tb" data-b="home" title="Home"><img class="home" src="${I}nav-home.png"></button>
                <i class="ie-sep"></i>
                <button class="ie-tb" data-b="p-search" title="Search">${XPB.svg.search}<span>Search</span></button>
                <button class="ie-tb" data-b="p-fav" title="Favorites"><img src="${I}nav-favorites.png"><span>Favorites</span></button>
                <button class="ie-tb" data-b="p-hist" title="History">${XPB.svg.history}</button>
                <i class="ie-sep"></i>
                <button class="ie-tb" data-b="mail" title="Mail">${XPB.svg.mail}</button>
                <button class="ie-tb" data-b="print" title="Print">${XPB.svg.print}</button>
            </div>
            <div class="ie-addr">
                <span>Address</span>
                <div class="ie-addrbox"><img class="ie-afav" src="${I}Internet%20Explorer.png"><input type="text" spellcheck="false" data-addr></div>
                <button class="ie-go" data-b="go"><i>&#10140;</i> Go</button>
            </div>
            <div class="xb-main"><aside class="xb-panel" hidden></aside><div class="xb-view"><div class="xb-content"></div></div></div>
            <div class="ie-status">
                <img class="ie-sicon" src="${I}Internet%20Explorer.png"><span class="ie-stext">Done</span>
                <div class="ie-prog" hidden><i></i></div>
                <div class="ie-zone"><img src="${I}tray-network.png"> Internet</div>
            </div>
        </div>`;
    }

    /* ------------------------------ wiring ------------------------------ */
    mount() {
        this.root = document.getElementById('xb-' + this.id);
        this.view = this.$('.xb-view'); this.content = this.$('.xb-content');
        this.addr = this.$('[data-addr]');
        this.root.addEventListener('click', e => this.onClick(e));
        this.root.addEventListener('mouseover', e => this.onHover(e, true));
        this.root.addEventListener('mouseout', e => this.onHover(e, false));
        this.addr.addEventListener('keydown', e => { if (e.key === 'Enter') { this.navigate(this.addr.value); this.addr.blur(); } });
        this.addr.addEventListener('focus', () => setTimeout(() => this.addr.select(), 0));
        this.root.addEventListener('keydown', e => { if (e.ctrlKey && e.key.toLowerCase() === 'j') { e.preventDefault(); this.showDownloads(); } });
        this.syncNav();
        this.navigate(this.start || this.home);
    }

    onClick(e) {
        const t = e.target;
        const b = t.closest('[data-b]');
        if (b && this.root.contains(b)) { if (!b.disabled) this.action(b.dataset.b, b); return; }
        const m = t.closest('[data-menu]');
        if (m) { this.openMenu(m.dataset.menu, m); return; }
        if (!t.closest('.xb-menu')) this.closeMenu();
        if (!t.closest('.xb-content, .xb-panel, .ch-books')) return;
        const real = t.closest('[data-real]');
        if (real) { e.preventDefault(); this.realTab({ url: real.dataset.real, site: real.dataset.site, text: real.dataset.text, open: real.dataset.open }); return; }
        const nav = t.closest('[data-nav]');
        if (nav) { e.preventDefault(); this.navigate(nav.dataset.nav); return; }
        const a = t.closest('a[href]');
        if (a && !a.hasAttribute('data-keep')) {
            e.preventDefault();
            const href = a.getAttribute('href');
            if (href.startsWith('#')) { const el = this.content.querySelector('[id="' + CSS.escape(href.slice(1)) + '"]'); if (el) el.scrollIntoView(); return; }
            let abs; try { abs = new URL(href, this.cur ? this.cur.url : this.home).href; } catch (er) { return; }
            if (/^mailto:/i.test(abs)) { window.location.href = abs; return; }
            if (XPSites.route(new URL(abs))) this.navigate(abs);
            else window.open(abs, '_blank', 'noopener');   // sites we can't show are opened for real in a new tab
        }
    }
    onHover(e, over) {
        if (this.loading) return;
        const el = e.target.closest && e.target.closest('[data-nav],a[href]');
        if (!el || !this.content.contains(el)) { if (!over) return; return; }
        if (over) this.setStatus(el.dataset.nav || el.getAttribute('href'), true); else this.setStatus('Done', true);
    }

    action(a) {
        switch (a) {
            case 'back': this.back(); break;
            case 'forward': this.forward(); break;
            case 'stop': this.stop(); break;
            case 'refresh': this.refresh(); break;
            case 'home': this.navigate(this.home); break;
            case 'go': this.navigate(this.addr.value); break;
            case 'p-search': this.togglePanel('search'); break;
            case 'p-fav': this.togglePanel('fav'); break;
            case 'p-hist': this.togglePanel('hist'); break;
            case 'mail': openWindow('contact'); break;
            case 'print': this.print(); break;
            case 'close': closeWindow(this.id); break;
            case 'newwin': openWindow(this.appKey === 'chrome' ? 'chrome' : this.appKey); break;
            case 'star': this.toggleBookmark(); break;
            case 'wrench': this.openMenu('wrench', this.$('[data-b="wrench"]')); break;
        }
    }

    /* ------------------------------ navigation ------------------------------ */
    navigate(input, o) {
        const url = XPB.normalize(input, this.cur && this.cur.url);
        if (!url) return;
        if (/^mailto:/i.test(url)) { window.location.href = url; return; }
        this.load(url, o || {});
    }
    back() { if (this.idx > 0) this.load(this.hist[this.idx - 1].url, { hist: true, target: this.idx - 1 }); }
    forward() { if (this.idx < this.hist.length - 1) this.load(this.hist[this.idx + 1].url, { hist: true, target: this.idx + 1 }); }
    refresh() { if (this.cur) this.load(this.cur.url, { reload: true, replace: true }); else this.navigate(this.home); }
    stop() {
        if (!this.loading) return;
        this.token++; clearInterval(this.ticker);
        this.hideConnecting(); this.setLoading(false); this.setProgress(null); this.setStatus('Done');
        if (this.cur) this.setAddress(this.cur.url);
    }

    async load(url, o) {
        const token = ++this.token; clearInterval(this.ticker);
        const alive = () => token === this.token && this.root.isConnected;
        let u; try { u = new URL(url); } catch (e) { u = new URL('http://search.xp/'); }
        const cur = this.cur;
        const sameHost = !!cur && !o.reload && new URL(cur.url).host === u.host;
        const cached = !o.reload && XPB.cache.has(u.href);
        const desc = XPSites.route(u);
        if (cur) cur.scroll = this.view.scrollTop;

        this.setLoading(true); this.setAddress(u.href); this.setProgress(2);
        const ie = this.skin === 'ie';

        // ---- phase 1+2: connect (skipped when we're already talking to that host, or it's cached) ----
        if (!sameHost && !cached) {
            this.showConnecting(u.hostname);
            this.setStatus(ie ? 'Connecting to site ' + u.hostname : 'Connecting to ' + u.hostname + '…');
            this.setProgress(5);
            await XPB.sleep(XPB.rand(550, 900)); if (!alive()) return;
            this.setStatus(ie ? 'Web site found. Waiting for reply...' : 'Waiting for ' + u.hostname + '…');
            this.setProgress(14);
            await XPB.sleep(XPB.rand(500, 900)); if (!alive()) return;
        } else {
            await XPB.sleep(XPB.rand(120, 260)); if (!alive()) return;
        }

        // ---- phase 3: opening page — progress creeps up while the page's data really loads ----
        this.setStatus(ie ? 'Opening page ' + u.href + '...' : 'Read ' + u.hostname + '…');
        let pct = Math.max(this.progress, 20);
        this.ticker = setInterval(() => { pct += (86 - pct) * 0.07; this.setProgress(pct); }, 90);
        const minMs = cached ? 300 : 900, t0 = Date.now();
        let data = null, err = null;
        try {
            if (!desc) { await XPB.sleep(700); throw Object.assign(new Error('dns'), { dns: true }); }
            data = desc.prepare ? await desc.prepare(u, this) : null;
        } catch (e) { err = e; }
        const wait = minMs - (Date.now() - t0); if (wait > 0) await XPB.sleep(wait);
        clearInterval(this.ticker); if (!alive()) return;

        // ---- render: text first (images hidden), then images appear ----
        let html, cls, title, notFound = false;
        if (err || !desc) {
            const ep = XPSites.errorPage(u, err, this.skin); html = ep.html; cls = 'site-err'; title = ep.title;
        } else {
            if (data && data.__notfound) notFound = true;
            html = desc.render(data, u, this); cls = desc.cls; title = desc.title(data, u);
        }
        this.hideConnecting();
        this.content.innerHTML = `<div class="site ${cls} xb-pending">${html}</div>`;
        this.site = this.content.firstElementChild;
        this.commit(u.href, title, o);
        this.view.scrollTop = (o.hist && this.cur && this.cur.scroll) || 0;
        this.setProgress(92); this.setStatus(ie ? 'Opening page ' + u.href + '...' : 'Read ' + u.hostname + '…');
        if (!err && desc && desc.after) { try { desc.after(this.site, this, data, u); } catch (e) { console.error(e); } }
        await XPB.sleep(XPB.rand(250, 450)); if (!alive()) return;
        this.site.classList.remove('xb-pending');
        XPB.cache.add(u.href);
        this.setProgress(100); this.setStatus('Done'); this.setLoading(false);
        setTimeout(() => { if (token === this.token) this.setProgress(null); }, 450);
    }

    commit(url, title, o) {
        const entry = { url, title, scroll: 0 };
        if (o.hist) { this.idx = o.target; this.hist[this.idx].title = title; }
        else if (o.replace || (this.cur && this.cur.url === url)) { if (this.idx < 0) { this.hist.push(entry); this.idx = 0; } else this.hist[this.idx] = entry; }
        else { this.hist.splice(this.idx + 1); this.hist.push(entry); this.idx = this.hist.length - 1; }
        if (!o.hist && !o.reload) XPB.visited.unshift({ title, url, t: new Date() });
        this.setTitle(title); this.setAddress(url); this.syncNav();
        if (this.panel === 'hist') this.renderPanel();
    }

    /* ------------------------------ chrome-state helpers ------------------------------ */
    setTitle(t) {
        const full = (t || 'Untitled') + this.suffix();
        const win = document.getElementById(this.id);
        if (win) { const s = win.querySelector('.title-bar > span'); if (s) s.textContent = full; }
        const tab = document.getElementById('task-' + this.id);
        if (tab) tab.title = full;                       // taskbar keeps just the app name; hover shows the page title
        if (this.skin === 'chrome') this.$('.ch-title').textContent = t || 'New Tab';
        const fav = XPB.favicon(this.cur ? this.cur.url : this.home);
        const f = this.$('.ch-fav, .ie-sicon'); if (f && this.skin === 'chrome') f.src = fav;
        const af = this.$('.ie-afav, .ch-ofav'); if (af) af.src = fav;
    }
    setAddress(url) { if (this.addr && document.activeElement !== this.addr) this.addr.value = url; else if (this.addr) this.addr.value = url; const af = this.$('.ie-afav, .ch-ofav'); if (af) af.src = XPB.favicon(url); this.updateStar(); }
    setStatus(t, hover) {
        if (this.skin === 'ie') { this.$('.ie-stext').textContent = t; return; }
        const b = this.$('.ch-bubble');
        if (hover) { b.textContent = t === 'Done' ? '' : t; b.classList.toggle('on', t !== 'Done'); return; }
        b.textContent = t; b.classList.toggle('on', t !== 'Done');
    }
    setProgress(p) {
        this.progress = p == null ? 0 : p;
        if (this.skin !== 'ie') return;
        const bar = this.$('.ie-prog'); if (!bar) return;
        if (p == null) { bar.hidden = true; return; }
        bar.hidden = false; bar.firstElementChild.style.width = Math.min(100, p) + '%';
    }
    setLoading(on) {
        this.loading = on; this.root.classList.toggle('loading', on);
        this.syncNav();
        if (!on && this.skin === 'chrome') this.$('.ch-bubble').classList.remove('on');
    }
    syncNav() {
        const back = this.root.querySelector('[data-b="back"]'), fwd = this.root.querySelector('[data-b="forward"]'), stop = this.root.querySelector('[data-b="stop"]');
        if (back) { back.disabled = this.idx <= 0; back.title = this.idx > 0 ? 'Back to ' + this.hist[this.idx - 1].title : 'Back'; }
        if (fwd) { fwd.disabled = this.idx >= this.hist.length - 1; fwd.title = this.idx < this.hist.length - 1 ? 'Forward to ' + this.hist[this.idx + 1].title : 'Forward'; }
        if (stop) stop.disabled = !this.loading;
    }
    showConnecting(host) {
        this.hideConnecting();
        const d = document.createElement('div'); d.className = 'xb-connecting';
        d.innerHTML = `<div class="cn-box">${XPB.svg.flag}<div class="cn-t">Connecting to <b>${XPB.esc(host)}</b></div>
            <div class="cn-bar"><i></i><i></i><i></i></div><div class="cn-s">Contacting the server — please wait…</div></div>`;
        this.view.appendChild(d);
    }
    hideConnecting() { const c = this.view.querySelector('.xb-connecting'); if (c) c.remove(); }

    /* ------------------------------ helpers for pages ------------------------------ */
    toast(msg) {
        const t = document.createElement('div'); t.className = 'xb-toast'; t.textContent = msg;
        this.view.appendChild(t); setTimeout(() => t.classList.add('on'), 10);
        setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 300); }, 2400);
    }
    overlay(html, cls) {
        this.closeOverlay();
        const o = document.createElement('div'); o.className = 'xb-overlay ' + (cls || '');
        o.innerHTML = html; this.view.appendChild(o);
        o.addEventListener('mousedown', e => { if (e.target === o) this.closeOverlay(); });
        return o;
    }
    closeOverlay() { this.view.querySelectorAll('.xb-overlay').forEach(o => { if (o._stop) o._stop(); o.remove(); }); }

    /* ------------------------------ favorites / bookmark ------------------------------ */
    isFav(url) { return XPB.favorites.some(f => f.url === url); }
    addFavorite() { if (!this.cur) return; if (!this.isFav(this.cur.url)) { XPB.favorites.push({ title: this.cur.title, url: this.cur.url }); XPB.saveFav(); } this.afterFavChange(); }
    toggleBookmark() {
        if (!this.cur) return;
        if (this.isFav(this.cur.url)) XPB.favorites = XPB.favorites.filter(f => f.url !== this.cur.url); else XPB.favorites.push({ title: this.cur.title, url: this.cur.url });
        XPB.saveFav(); this.afterFavChange();
    }
    afterFavChange() { this.updateStar(); if (this.panel === 'fav') this.renderPanel(); }
    updateStar() {
        if (this.skin !== 'chrome' || !this.root) return;
        const on = this.cur && this.isFav(this.cur.url), s = this.$('.ch-star');
        if (s) { s.innerHTML = on ? '&#9733;' : '&#9734;'; s.classList.toggle('on', !!on); }
        const bar = this.$('.ch-books');
        if (bar) bar.innerHTML = XPB.favorites.map(f => `<span class="ch-bm" data-nav="${XPB.esc(f.url)}"><img src="${XPB.favicon(f.url)}">${XPB.esc(f.title)}</span>`).join('');
    }

    /* ------------------------------ IE explorer bar (Search / Favorites / History) ------------------------------ */
    togglePanel(kind) {
        if (this.panel === kind) { this.panel = null; this.$('.xb-panel').hidden = true; this.root.querySelectorAll('.ie-tb.on').forEach(b => b.classList.remove('on')); return; }
        this.panel = kind; this.renderPanel();
    }
    renderPanel() {
        const p = this.$('.xb-panel'); if (!p) return; p.hidden = false;
        this.root.querySelectorAll('.ie-tb.on').forEach(b => b.classList.remove('on'));
        const btn = this.root.querySelector('[data-b="p-' + this.panel + '"]'); if (btn) btn.classList.add('on');
        const title = { search: 'Search', fav: 'Favorites', hist: 'History', dl: 'Downloads' }[this.panel];
        let body = '';
        if (this.panel === 'search') {
            body = `<div class="pn-search"><b>What do you want to search for?</b>
                <input type="text" class="pn-q" placeholder="Search…"><button class="pn-go">Search</button>
                <p>Searches Vismay Search: LinkedIn, Instagram, GitHub and Wikipedia.</p></div>`;
        } else if (this.panel === 'fav') {
            body = `<button class="pn-add" data-b="addfav">Add…</button>` + XPB.favorites.map(f => `<div class="pn-item" data-nav="${XPB.esc(f.url)}"><img src="${XPB.favicon(f.url)}">${XPB.esc(f.title)}</div>`).join('');
        } else if (this.panel === 'dl') {
            body = this.dlHTML();
        } else {
            const seen = new Set(), items = XPB.visited.filter(v => !seen.has(v.url) && seen.add(v.url)).slice(0, 40);
            body = `<div class="pn-grp">Today</div>` + (items.length ? items.map(v => `<div class="pn-item" data-nav="${XPB.esc(v.url)}"><img src="${XPB.favicon(v.url)}">${XPB.esc(v.title)}</div>`).join('') : '<div class="pn-empty">(No pages visited yet)</div>');
        }
        p.innerHTML = `<div class="pn-head"><span>${title}</span><b data-b="p-${this.panel}" title="Close">&times;</b></div><div class="pn-body">${body}</div>`;
        const q = p.querySelector('.pn-q');
        if (q) { const go = () => { if (q.value.trim()) this.navigate(q.value); }; q.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); p.querySelector('.pn-go').onclick = go; q.focus(); }
        if (this.panel === 'dl') this.dlWire(p);
        const add = p.querySelector('[data-b="addfav"]'); if (add) add.onclick = (e) => { e.stopPropagation(); this.addFavorite(); };
    }

    /* ------------------------------ downloads (shared XPDownloads service) ------------------------------ */
    dlHTML() {
        const L = XPDownloads.list(), st = i => i.state === 'progress' ? `<div class="dl-bar"><i style="width:${i.size ? Math.round(i.got / i.size * 100) : 40}%"></i></div><span>${XPDownloads.fmt(i.got)}${i.size ? ' of ' + XPDownloads.fmt(i.size) : ''}</span> <a data-dl-cancel="${i.id}">Cancel</a>` : i.state === 'complete' ? `<span>${XPDownloads.fmt(i.size)} &middot; ${new Date(i.time).toLocaleTimeString()}</span> <a data-dl-rm="${i.id}">Remove</a>` : `<span class="dl-bad">${i.state === 'canceled' ? 'Canceled' : 'Failed' + (i.error ? ' (' + XPB.esc(i.error) + ')' : '')}</span> <a data-dl-rm="${i.id}">Remove</a>`;
        return (L.length ? L.map(i => `<div class="dl-item"><b>${XPB.esc(i.name)}</b><div>${st(i)}</div></div>`).join('') + '<div class="dl-foot"><a data-dl-clear>Clear all</a></div>' : '<div class="pn-empty">(No downloads yet)</div>');
    }
    dlWire(host) {
        const h = host || this.$('.xb-panel'); if (!h) return;
        h.onclick = e => { const c = e.target.closest('[data-dl-cancel]'), r = e.target.closest('[data-dl-rm]'), a = e.target.closest('[data-dl-clear]'); if (c) XPDownloads.cancel(+c.dataset.dlCancel); if (r) XPDownloads.remove(+r.dataset.dlRm); if (a) XPDownloads.clear(); };
        if (this._dlUnsub) this._dlUnsub();
        this._dlUnsub = XPDownloads.onChange(() => { if (!this.root.isConnected) return; const body = (this.skin === 'ie' ? this.$('.xb-panel .pn-body') : this.$('.ch-dl .pn-body')); if (body && this.panel === 'dl' || (this.skin === 'chrome' && body)) body.innerHTML = this.dlHTML(); });
    }
    showDownloads() {
        if (this.skin === 'ie') { this.panel = null; this.togglePanel('dl'); return; }
        // Chrome: a downloads page inside the window (like chrome://downloads)
        let d = this.$('.ch-dl'); if (d) { d.remove(); return; }
        d = document.createElement('div'); d.className = 'ch-dl'; d.innerHTML = `<div class="pn-head"><span>Downloads</span><b data-dl-x title="Close">&times;</b></div><div class="pn-body">${this.dlHTML()}</div>`;
        this.$('.xb-main').appendChild(d); d.querySelector('[data-dl-x]').onclick = () => d.remove(); this.panel = 'dl'; this.dlWire(d);
    }
    savePage() {
        if (!this.cur) return; const name = (this.cur.title || 'page').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 60) + '.html';
        const css = [...document.querySelectorAll('link[rel="stylesheet"]')].map(l => `<link rel="stylesheet" href="${l.href}">`).join('');
        XPDownloads.saveText(name, `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${XPB.esc(this.cur.title)}</title>${css}</head><body style="margin:0">${this.content.innerHTML}</body></html>`);
        this.toast('Saved ' + name); if (this.skin === 'ie') this.setStatus('Download complete: ' + name, true);
    }

    /* ------------------------------ menus ------------------------------ */
    menuItems(name) {
        const has = this.cur;
        const M = {
            file: [
                ['New Window', () => openWindow(this.appKey)],
                ['Open…  (Ctrl+L)', () => { this.addr.focus(); }],
                ['Save As…', () => this.savePage()], ['Download Resume (PDF)', () => XPDownloads.start({ url: './assets/resume/resume.pdf', name: 'Vismay-Rao-Resume.pdf' })], '-', ['Print…', () => this.print()], '-', ['Close', () => closeWindow(this.id)]],
            edit: [
                ['Copy', () => document.execCommand('copy')],
                ['Select All', () => { const r = document.createRange(); r.selectNodeContents(this.content); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }]],
            view: [
                ['Stop', () => this.stop(), !this.loading], ['Refresh', () => this.refresh()], '-',
                ['Explorer Bar ▸ Search', () => { this.panel = null; this.togglePanel('search'); }],
                ['Explorer Bar ▸ Favorites', () => { this.panel = null; this.togglePanel('fav'); }],
                ['Explorer Bar ▸ History', () => { this.panel = null; this.togglePanel('hist'); }],
                ['Explorer Bar ▸ Downloads', () => this.showDownloads()], '-',
                ['Go To ▸ Back', () => this.back(), this.idx <= 0], ['Go To ▸ Forward', () => this.forward(), this.idx >= this.hist.length - 1], ['Go To ▸ Home Page', () => this.navigate(this.home)], '-',
                [(this.statusBarOn ? '✓ ' : '    ') + 'Status Bar', () => { this.statusBarOn = !this.statusBarOn; this.$('.ie-status').style.display = this.statusBarOn ? '' : 'none'; }]],
            fav: [['Add to Favorites…', () => this.addFavorite()], ['Organize Favorites…', null, true], '-']
                .concat(XPB.favorites.map(f => [f.title, () => this.navigate(f.url)])),
            tools: [['Mail and News ▸ Read Mail', () => openWindow('contact')], '-', ['View Downloads', () => this.showDownloads()], '-', ['Windows Update', null, true], ['Internet Options…', () => XPApps.open('control', { page: 'internet' })]],
            help: [['Contents and Index', null, true], '-', ['About Internet Explorer', () => this.aboutDialog()]],
            wrench: [['New window', () => openWindow('chrome')], ['Bookmark this page', () => this.toggleBookmark()], '-',
                ['Downloads  (Ctrl+J)', () => this.showDownloads()], ['Save page as…', () => this.savePage()], ['Download resume (PDF)', () => XPDownloads.start({ url: './assets/resume/resume.pdf', name: 'Vismay-Rao-Resume.pdf' })], ['Options…', () => XPApps.open('control', { page: 'internet' })], '-',
                ['Print…', () => this.print()], ['Stop', () => this.stop(), !this.loading], '-', ['About Google Chrome', () => this.aboutDialog()]]
        };
        return M[name] || [];
    }
    openMenu(name, anchor) {
        const was = this.root.querySelector('.xb-menu'); this.closeMenu();
        if (was && was.dataset.name === name) return;
        const m = document.createElement('div'); m.className = 'xb-menu'; m.dataset.name = name;
        m.innerHTML = this.menuItems(name).map((it, i) => it === '-' ? '<hr>' : `<div class="mi${it[2] ? ' dis' : ''}" data-i="${i}">${XPB.esc(it[0])}</div>`).join('');
        const rb = this.root.getBoundingClientRect(), ab = anchor.getBoundingClientRect();
        m.style.left = Math.max(0, ab.left - rb.left - (name === 'wrench' ? 150 : 0)) + 'px'; m.style.top = (ab.bottom - rb.top) + 'px';
        const items = this.menuItems(name);
        m.addEventListener('click', e => { const mi = e.target.closest('.mi'); if (!mi || mi.classList.contains('dis')) return; const it = items[+mi.dataset.i]; this.closeMenu(); if (it && it[1]) it[1](); });
        this.root.appendChild(m);
        this.root.querySelectorAll('[data-menu]').forEach(s => s.classList.toggle('on', s === anchor));
    }
    closeMenu() { const m = this.root.querySelector('.xb-menu'); if (m) m.remove(); this.root.querySelectorAll('[data-menu].on').forEach(s => s.classList.remove('on')); }

    /* Actions that need the REAL website (follow, connect, message, star, login …):
       ask first, then open the real page in a new browser tab. Nothing is faked. */
    realTab(o) {
        const host = (() => { try { return new URL(o.url).hostname.replace(/^www\./, ''); } catch (e) { return o.url; } })();
        const site = o.site || host;
        const d = this.overlay(`<div class="xb-dialog"><div class="dg-title">Open ${XPB.esc(site)} in your browser?</div>
            <div class="dg-body"><img class="dg-ico" src="${XPB.favicon(o.url)}"><div>${XPB.esc(o.text || 'This needs the real ' + site + ' website (you may need to sign in there).')}
            <br><br><span class="dg-url">${XPB.esc(o.url)}</span></div></div>
            <div class="dg-foot"><button class="dg-ok" data-yes>Open ${XPB.esc(host)}</button> <button class="dg-ok" data-no>Cancel</button></div></div>`);
        d.querySelector('[data-no]').onclick = () => this.closeOverlay();
        d.querySelector('[data-yes]').onclick = () => { this.closeOverlay(); window.open(o.url, '_blank', 'noopener'); this.toast('Opened ' + host + ' in a new browser tab'); };
    }
    aboutDialog() {
        const ie = this.skin === 'ie';
        this.overlay(`<div class="xb-dialog"><div class="dg-title">About ${ie ? 'Internet Explorer' : 'Google Chrome'}</div>
            <div class="dg-body">${XPB.svg.flag}<div><b>${ie ? 'Internet Explorer 6 (recreation)' : 'Chrome (recreation)'}</b><br>
            A browser built for this Windows XP portfolio. It opens LinkedIn, Instagram, GitHub, Wikipedia and Vismay Search — other websites aren't available here.<br><br>
            Not affiliated with Microsoft or Google.</div></div><div class="dg-foot"><button class="dg-ok">OK</button></div></div>`);
        this.view.querySelector('.dg-ok').onclick = () => this.closeOverlay();
    }
    print() {
        if (window.XPPrint) XPPrint.log(this.cur ? this.cur.title : 'Web page');
        const w = window.open('', '_blank'); if (!w) return;
        const css = [...document.querySelectorAll('link[rel="stylesheet"]')].map(l => `<link rel="stylesheet" href="${l.href}">`).join('');
        w.document.write(`<html><head><title>${XPB.esc(this.cur ? this.cur.title : '')}</title>${css}</head><body style="margin:0">${this.content.innerHTML}</body></html>`);
        w.document.close(); setTimeout(() => w.print(), 600);
    }
}

// Close menus when clicking anywhere outside a browser menu
document.addEventListener('mousedown', e => {
    if (e.target.closest('.xb-menu') || e.target.closest('[data-menu]') || e.target.closest('[data-b="wrench"]')) return;
    Object.values(XPB.inst).forEach(b => { if (b.root && b.root.isConnected) b.closeMenu(); });
});
