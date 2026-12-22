/* spider.js — Spider Solitaire (1, 2 or 4 suits), stock deals, completed runs, undo */
(function () {
    'use strict';
    const { CW, CH } = XPCards, GX = 8, GY = 8, DX = CW + 8;
    function mount(root, ctx) {
        let S, hist = [], suits = 1, tb, win = null, moves = 0, score = 500;
        root.innerHTML = `<div class="cd-app"><div class="cd-menu"><span data-m="game">Game</span><span data-m="help">Help</span></div><div class="cd-host"></div><div class="cd-status"><span class="sc"></span><span class="dn"></span><span class="mv"></span></div></div>`;
        const host = root.querySelector('.cd-host'), sc = root.querySelector('.sc'), dn = root.querySelector('.dn'), mv = root.querySelector('.mv');
        function deal() {
            if (win) { win.remove(); win = null; }
            const set = suits === 1 ? [3] : suits === 2 ? [3, 2] : [0, 1, 2, 3], d = []; let id = 0;
            for (let k = 0; k < 8; k++) { const s = set[k % set.length]; for (let r = 1; r <= 13; r++) d.push({ id: id++, s, r, up: false }); }
            for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0;[d[i], d[j]] = [d[j], d[i]]; }
            S = { t: [[], [], [], [], [], [], [], [], [], []], stock: [], done: 0 };
            for (let c = 0; c < 10; c++) for (let k = 0; k < (c < 4 ? 6 : 5); k++) S.t[c].push(d.pop());
            S.t.forEach(a => a[a.length - 1].up = true); S.stock = d; hist = []; moves = 0; score = 500; status(); tb.render();
        }
        const snap = () => { hist.push(JSON.stringify({ S, moves, score })); if (hist.length > 500) hist.shift(); };
        function undo() { if (!hist.length) return; const o = JSON.parse(hist.pop()); S = o.S; moves = o.moves; score = Math.max(0, o.score - 1); status(); tb.render(); }
        const status = () => { sc.textContent = 'Score: ' + score; dn.textContent = 'Completed: ' + S.done + '/8'; mv.textContent = 'Deals left: ' + (S.stock.length / 10 | 0); };
        const locate = id => { for (let i = 0; i < 10; i++) { const k = S.t[i].findIndex(c => c.id === id); if (k >= 0) return { col: i, i: k }; } return S.stock.some(c => c.id === id) ? { stock: true } : null; };
        function layout() {
            const cards = [], piles = [];
            for (let i = 0; i < 10; i++) { const x = GX + i * DX; let y = GY; const a = S.t[i]; a.forEach((c, k) => { cards.push({ id: c.id, s: c.s, r: c.r, up: c.up, x, y, z: k + 1 }); y += c.up ? 22 : 8; }); piles.push({ id: 't' + i, x, y: GY, w: CW, h: Math.max(CH + 20, y - GY + CH) }); }
            const sy = 0; S.stock.forEach((c, k) => cards.push({ id: c.id, s: c.s, r: c.r, up: false, x: GX + 9 * DX - ((k / 10 | 0) * 14), y: 560, z: k + 1 }));
            return { cards, piles, w: GX * 2 + 10 * DX };
        }
        function runAt(i) { const a = S.t[i]; if (a.length < 13) return; const seg = a.slice(-13); if (seg.every((c, k) => c.up && c.r === 13 - k && c.s === seg[0].s)) { snap(); a.splice(a.length - 13, 13); S.done++; score += 100; if (a.length) a[a.length - 1].up = true; status(); if (S.done === 8 && !win) win = XPCards.winOverlay(host, 'You Win!', deal); } }
        const G = {
            layout,
            pick(id) { const f = locate(id); if (!f || f.stock) return null; const a = S.t[f.col], c = a[f.i]; if (!c.up) return null; for (let k = f.i; k < a.length - 1; k++) if (!(a[k].s === a[k + 1].s && a[k].r === a[k + 1].r + 1)) return null; return a.slice(f.i).map(x => x.id); },
            drop(ids, pile) {
                const f = locate(ids[0]); if (!f || f.stock) return false; const to = +pile.slice(1); if (to === f.col) return false; const d = S.t[to], t = d[d.length - 1], c = S.t[f.col][f.i];
                if (t && t.r !== c.r + 1) return false; snap(); const m = S.t[f.col].splice(f.i); d.push(...m); const src = S.t[f.col]; if (src.length) src[src.length - 1].up = true; moves++; score = Math.max(0, score - 1); status(); runAt(to); return true;
            },
            click(x) {
                const isStock = x === 'stock' || (typeof x === 'number' && S.stock.some(c => c.id === x)); if (!isStock || !S.stock.length) return;
                if (S.t.some(a => !a.length)) { XPDialog.alert('You cannot deal a new row while any column is empty. Fill every column first.', 'Spider Solitaire', 'warning'); return; }
                snap(); for (let i = 0; i < 10; i++) { const c = S.stock.pop(); c.up = true; S.t[i].push(c); } status(); for (let i = 0; i < 10; i++) runAt(i);
            }
        };
        host.addEventListener('click', e => { const n = e.target.closest('.cd'); if (n && S.stock.some(c => c.id === +n.dataset.id)) { G.click(+n.dataset.id); tb.render(); } });
        tb = XPCards.table(host, G);
        const lv = n => ({ label: (suits === n ? '\u2713 ' : '    ') + n + (n === 1 ? ' suit (easy)' : n === 2 ? ' suits (medium)' : ' suits (difficult)'), action: () => { suits = n; deal(); } });
        const menu = { game: () => [{ label: 'New Game    F2', action: deal }, { label: 'Undo    Ctrl+Z', action: undo }, '-', lv(1), lv(2), lv(4), '-', { label: 'Exit', action: () => ctx.close() }], help: () => [{ label: 'How to play', action: () => XPDialog.alert('Build runs of one suit from King down to Ace in the ten columns. You can place a card on any card one rank higher; only same-suit runs can be moved together. Click the stack in the corner to deal a new row (all columns must be filled). A complete King-to-Ace run is removed.', 'Spider Solitaire') }] };
        root.querySelector('.cd-menu').addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (m) { const r = m.getBoundingClientRect(); XPMenu.show(r.left, r.bottom, menu[m.dataset.m]()); } });
        const key = e => { if (XPWM.focusedId() !== ctx.id) return; if (e.key === 'F2') deal(); if (e.ctrlKey && e.key.toLowerCase() === 'z') undo(); };
        document.addEventListener('keydown', key); ctx.onClose(() => document.removeEventListener('keydown', key));
        deal(); root._g = { get S() { return S; }, G, deal, undo, tb, setSuits: n => { suits = n; deal(); } };
    }
    XPApps.register('spider', { title: 'Spider Solitaire', icon: 'game-spider', width: 860, height: 660, menu: 'Games', mount });
})();
