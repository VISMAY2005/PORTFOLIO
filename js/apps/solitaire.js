/* solitaire.js — Klondike Solitaire (draw one / draw three, undo, score) */
(function () {
    'use strict';
    const { CW, CH, isRed } = XPCards, GX = 10, GY = 10, DX = CW + 12;
    function mount(root, ctx) {
        let S, hist = [], draw3 = false, score = 0, moves = 0, tb, win = null;
        root.innerHTML = `<div class="cd-app"><div class="cd-menu"><span data-m="game">Game</span><span data-m="help">Help</span></div><div class="cd-host"></div><div class="cd-status"><span class="sc"></span><span class="mv"></span></div></div>`;
        const host = root.querySelector('.cd-host'), sc = root.querySelector('.sc'), mv = root.querySelector('.mv');
        const ids = a => a.map(c => c.id);
        function deal() {
            if (win) { win.remove(); win = null; }
            const d = []; for (let i = 0; i < 52; i++) d.push({ id: i, s: i % 4, r: ((i / 4) | 0) + 1, up: false });
            for (let i = 51; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0;[d[i], d[j]] = [d[j], d[i]]; }
            S = { stock: [], waste: [], f: [[], [], [], []], t: [[], [], [], [], [], [], []] };
            for (let c = 0; c < 7; c++) for (let k = 0; k <= c; k++) { const x = d.pop(); x.up = k === c; S.t[c].push(x); }
            S.stock = d; hist = []; score = 0; moves = 0; status(); tb.render();
        }
        const snap = () => { hist.push(JSON.stringify({ S, score, moves })); if (hist.length > 300) hist.shift(); };
        function undo() { if (!hist.length) return; const o = JSON.parse(hist.pop()); S = o.S; score = o.score; moves = o.moves; status(); tb.render(); }
        function status() { sc.textContent = 'Score: ' + score; mv.textContent = 'Moves: ' + moves; }
        const find = id => { for (const k of ['waste']) { const i = S[k].findIndex(c => c.id === id); if (i >= 0) return { pile: 'waste', arr: S.waste, i }; } for (let f = 0; f < 4; f++) { const i = S.f[f].findIndex(c => c.id === id); if (i >= 0) return { pile: 'f' + f, arr: S.f[f], i }; } for (let t = 0; t < 7; t++) { const i = S.t[t].findIndex(c => c.id === id); if (i >= 0) return { pile: 't' + t, arr: S.t[t], i }; } const i = S.stock.findIndex(c => c.id === id); return i >= 0 ? { pile: 'stock', arr: S.stock, i } : null; };
        const arrOf = p => p === 'waste' ? S.waste : p === 'stock' ? S.stock : p[0] === 'f' ? S.f[+p[1]] : S.t[+p[1]];
        function layout() {
            const cards = [], piles = [];
            piles.push({ id: 'stock', x: GX, y: GY }); piles.push({ id: 'waste', x: GX + DX, y: GY, w: CW + 40 });
            S.stock.forEach((c, i) => cards.push({ id: c.id, s: c.s, r: c.r, up: false, x: GX, y: GY, z: i + 1 }));
            const shown = draw3 ? 3 : 1;
            S.waste.forEach((c, i) => { const k = Math.max(0, i - (S.waste.length - shown)); cards.push({ id: c.id, s: c.s, r: c.r, up: true, x: GX + DX + (i >= S.waste.length - shown ? k * 16 : 0), y: GY, z: i + 1 }); });
            for (let f = 0; f < 4; f++) { piles.push({ id: 'f' + f, x: GX + (3 + f) * DX, y: GY, cls: 'ace', label: 'A' }); S.f[f].forEach((c, i) => cards.push({ id: c.id, s: c.s, r: c.r, up: true, x: GX + (3 + f) * DX, y: GY, z: i + 1 })); }
            let maxH = 0;
            for (let t = 0; t < 7; t++) {
                let y = GY + CH + 22; const x = GX + t * DX;
                S.t[t].forEach((c, i) => { cards.push({ id: c.id, s: c.s, r: c.r, up: c.up, x, y, z: i + 1 }); y += c.up ? 20 : 7; });
                piles.push({ id: 't' + t, x, y: GY + CH + 22, w: CW, h: Math.max(CH, y - (GY + CH + 22) + CH) }); maxH = Math.max(maxH, y + CH);
            }
            return { cards, piles, w: GX * 2 + 7 * DX };
        }
        const canTab = (c, dest) => dest.length ? (() => { const t = dest[dest.length - 1]; return t.up && t.r === c.r + 1 && isRed(t.s) !== isRed(c.s); })() : c.r === 13;
        const canFound = (c, f) => f.length ? (f[f.length - 1].s === c.s && f[f.length - 1].r === c.r - 1) : c.r === 1;
        function flipTop(arr) { const t = arr[arr.length - 1]; if (t && !t.up) { t.up = true; score += 5; } }
        function finish() { if (S.f.every(f => f.length === 13) && !win) { win = XPCards.winOverlay(host, 'You Win!', deal); } }
        const G = {
            layout,
            pick(id) { const f = find(id); if (!f || f.pile === 'stock') return null; const c = f.arr[f.i]; if (!c.up) return null; if (f.pile === 'waste') return f.i === f.arr.length - 1 ? [id] : null; if (f.pile[0] === 'f') return f.i === f.arr.length - 1 ? [id] : null; return ids(f.arr.slice(f.i)); },
            drop(idl, pile) {
                const f = find(idl[0]); if (!f || pile === 'stock' || pile === 'waste' || f.pile === pile) return false; const dest = arrOf(pile), moving = f.arr.slice(f.i), c = moving[0];
                if (pile[0] === 'f') { if (moving.length !== 1 || !canFound(c, dest)) return false; snap(); f.arr.splice(f.i, 1); dest.push(c); score += f.pile[0] === 'f' ? 0 : 10; }
                else { if (!canTab(c, dest)) return false; snap(); f.arr.splice(f.i, moving.length); dest.push(...moving); if (f.pile === 'waste') score += 5; if (f.pile[0] === 'f') score = Math.max(0, score - 15); }
                if (f.pile[0] === 't') flipTop(f.arr); moves++; status(); finish(); return true;
            },
            dbl(id) { const f = find(id); if (!f || f.pile === 'stock' || f.i !== f.arr.length - 1 || !f.arr[f.i].up) return; const c = f.arr[f.i]; for (let k = 0; k < 4; k++) if (canFound(c, S.f[k]) && f.pile !== 'f' + k) { snap(); f.arr.pop(); S.f[k].push(c); score += 10; if (f.pile[0] === 't') flipTop(f.arr); moves++; status(); finish(); return; } },
            click(x) {
                const stockClick = x === 'stock' || (typeof x === 'number' && S.stock.some(c => c.id === x));
                if (!stockClick) return; snap();
                if (S.stock.length) { for (let k = 0; k < (draw3 ? 3 : 1) && S.stock.length; k++) { const c = S.stock.pop(); c.up = true; S.waste.push(c); } moves++; }
                else if (S.waste.length) { S.waste.reverse().forEach(c => { c.up = false; S.stock.push(c); }); S.waste = []; score = Math.max(0, score - (draw3 ? 0 : 100)); }
                else hist.pop();
                status();
            }
        };
        // clicking the stock must work even though the stock card is not "pickable": route plain clicks
        host.addEventListener('click', e => { const n = e.target.closest('.cd'); if (n && S.stock.some(c => c.id === +n.dataset.id)) { G.click(+n.dataset.id); tb.render(); } });
        tb = XPCards.table(host, G);
        const menu = { game: () => [{ label: 'Deal    F2', action: deal }, { label: 'Undo    Ctrl+Z', action: undo }, '-', { label: (draw3 ? '    ' : '\u2713 ') + 'Draw One', action: () => { draw3 = false; deal(); } }, { label: (draw3 ? '\u2713 ' : '    ') + 'Draw Three', action: () => { draw3 = true; deal(); } }, '-', { label: 'Exit', action: () => ctx.close() }], help: () => [{ label: 'How to play', action: () => XPDialog.alert('Build the four ace piles up from Ace to King by suit. On the seven columns, build down in alternating colours. Click the stock to turn cards over; double-click a card to send it to its ace pile.', 'Solitaire') }] };
        root.querySelector('.cd-menu').addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (m) { const r = m.getBoundingClientRect(); XPMenu.show(r.left, r.bottom, menu[m.dataset.m]()); } });
        const key = e => { if (XPWM.focusedId() !== ctx.id) return; if (e.key === 'F2') deal(); if (e.ctrlKey && e.key.toLowerCase() === 'z') undo(); };
        document.addEventListener('keydown', key); ctx.onClose(() => document.removeEventListener('keydown', key));
        deal(); root._g = { get S() { return S; }, G, deal, undo, tb, get score() { return score; } };
    }
    XPApps.register('solitaire', { title: 'Solitaire', icon: 'game-solitaire', width: 690, height: 560, menu: 'Games', mount });
})();
