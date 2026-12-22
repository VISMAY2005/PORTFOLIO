/* freecell.js — FreeCell with Microsoft-compatible game numbers (1 - 1,000,000), undo, multi-card moves */
(function () {
    'use strict';
    const { CW, CH, isRed } = XPCards, GX = 8, GY = 8, DX = CW + 10;
    function mount(root, ctx) {
        let S, hist = [], num = 0, tb, win = null, moves = 0;
        root.innerHTML = `<div class="cd-app"><div class="cd-menu"><span data-m="game">Game</span><span data-m="help">Help</span></div><div class="cd-host"></div><div class="cd-status"><span class="gn"></span><span class="mv"></span></div></div>`;
        const host = root.querySelector('.cd-host'), gn = root.querySelector('.gn'), mv = root.querySelector('.mv');
        function deal(n) {
            if (win) { win.remove(); win = null; }
            num = n || (1 + ((Math.random() * 32000) | 0)); const d = XPCards.msDeal(num).map(c => Object.assign(c, { up: true }));
            S = { c: [[], [], [], [], [], [], [], []], fc: [null, null, null, null], f: [[], [], [], []] };
            d.forEach((c, i) => S.c[i % 8].push(c)); hist = []; moves = 0; status(); tb.render();
        }
        const snap = () => { hist.push(JSON.stringify({ S, moves })); if (hist.length > 500) hist.shift(); };
        function undo() { if (!hist.length) return; const o = JSON.parse(hist.pop()); S = o.S; moves = o.moves; status(); tb.render(); }
        const status = () => { gn.textContent = 'Game #' + num; mv.textContent = 'Moves: ' + moves; };
        const all = () => [].concat(...S.c, S.fc.filter(Boolean), ...S.f);
        const locate = id => { for (let i = 0; i < 8; i++) { const k = S.c[i].findIndex(c => c.id === id); if (k >= 0) return { p: 'c' + i, arr: S.c[i], i: k }; } const k = S.fc.findIndex(c => c && c.id === id); if (k >= 0) return { p: 'fc' + k, k }; for (let i = 0; i < 4; i++) { const j = S.f[i].findIndex(c => c.id === id); if (j >= 0) return { p: 'f' + i, arr: S.f[i], i: j }; } return null; };
        const seq = (a, i) => { for (let k = i; k < a.length - 1; k++) if (!(a[k].r === a[k + 1].r + 1 && isRed(a[k].s) !== isRed(a[k + 1].s))) return false; return true; };
        const freeCells = () => S.fc.filter(c => !c).length, emptyCols = except => S.c.filter((a, i) => !a.length && ('c' + i) !== except).length;
        const maxMove = dest => (freeCells() + 1) * Math.pow(2, emptyCols(dest));
        const canFound = (c, f) => f.length ? f[f.length - 1].s === c.s && f[f.length - 1].r === c.r - 1 : c.r === 1;
        function layout() {
            const cards = [], piles = [];
            for (let i = 0; i < 4; i++) { piles.push({ id: 'fc' + i, x: GX + i * DX, y: GY, cls: 'cell' }); if (S.fc[i]) cards.push({ id: S.fc[i].id, s: S.fc[i].s, r: S.fc[i].r, up: true, x: GX + i * DX, y: GY, z: 1 }); }
            for (let i = 0; i < 4; i++) { const x = GX + (4 + i) * DX + 20; piles.push({ id: 'f' + i, x, y: GY, cls: 'ace', label: 'A' }); S.f[i].forEach((c, k) => cards.push({ id: c.id, s: c.s, r: c.r, up: true, x, y: GY, z: k + 1 })); }
            for (let i = 0; i < 8; i++) { const x = GX + i * DX + (i >= 4 ? 20 : 0); let y = GY + CH + 18; const y0 = y; S.c[i].forEach((c, k) => { cards.push({ id: c.id, s: c.s, r: c.r, up: true, x, y, z: k + 1 }); y += 24; }); piles.push({ id: 'c' + i, x, y: y0, w: CW, h: Math.max(CH, y - y0 + CH) }); }
            return { cards, piles, w: GX * 2 + 8 * DX + 20 };
        }
        function won() { if (S.f.every(f => f.length === 13) && !win) win = XPCards.winOverlay(host, 'Congratulations, you won!', () => deal()); }
        function autoPlay() { let moved = true; while (moved) { moved = false; for (const c of all()) { const f = locate(c.id); const top = f.arr ? f.i === f.arr.length - 1 : true; if (!top || f.p[0] === 'f' && f.p[1] !== undefined && !f.p.startsWith('fc')) continue; for (let k = 0; k < 4; k++) if (canFound(c, S.f[k]) && c.r <= 2 + Math.min(...S.f.map(x => x.length))) { remove(f); S.f[k].push(c); moved = true; break; } if (moved) break; } } }
        function remove(f) { if (f.p.startsWith('fc')) S.fc[f.k] = null; else f.arr.splice(f.i, f.arr.length - f.i); }
        const G = {
            layout,
            pick(id) { const f = locate(id); if (!f || f.p[0] === 'f' && !f.p.startsWith('fc')) return null; if (f.p.startsWith('fc')) return [id]; if (!seq(f.arr, f.i)) return null; return f.arr.slice(f.i).map(c => c.id); },
            drop(ids, pile) {
                const f = locate(ids[0]); if (!f || f.p === pile) return false; const c = f.p.startsWith('fc') ? S.fc[f.k] : f.arr[f.i], n = ids.length;
                if (pile.startsWith('fc')) { const k = +pile.slice(2); if (n !== 1 || S.fc[k]) return false; snap(); remove(f); S.fc[k] = c; }
                else if (pile[0] === 'f') { const k = +pile[1]; if (n !== 1 || !canFound(c, S.f[k])) return false; snap(); remove(f); S.f[k].push(c); }
                else { const d = S.c[+pile[1]], t = d[d.length - 1]; if (t ? !(t.r === c.r + 1 && isRed(t.s) !== isRed(c.s)) : false) return false; if (n > maxMove(pile)) { XPSound.play('warning'); return false; } snap(); const mv2 = f.p.startsWith('fc') ? [c] : f.arr.slice(f.i); remove(f); d.push(...mv2); }
                moves++; status(); autoPlay(); won(); return true;
            },
            dbl(id) { const f = locate(id); if (!f || f.p[0] === 'f' && !f.p.startsWith('fc')) return; const c = f.p.startsWith('fc') ? S.fc[f.k] : f.arr[f.i]; if (f.arr && f.i !== f.arr.length - 1) return; for (let k = 0; k < 4; k++) if (canFound(c, S.f[k])) { snap(); remove(f); S.f[k].push(c); moves++; status(); won(); return; } if (!f.p.startsWith('fc')) { const k = S.fc.findIndex(x => !x); if (k >= 0) { snap(); remove(f); S.fc[k] = c; moves++; status(); } } }
        };
        tb = XPCards.table(host, G);
        const menu = { game: () => [{ label: 'New Game    F2', action: () => deal() }, { label: 'Select Game...', action: async () => { const v = await XPDialog.prompt('Enter a game number (1 - 1000000):', String(num), 'Select Game'); const n = parseInt(v, 10); if (n >= 1 && n <= 1000000) deal(n); } }, { label: 'Restart Game', action: () => deal(num) }, '-', { label: 'Undo    Ctrl+Z', action: undo }, '-', { label: 'Exit', action: () => ctx.close() }], help: () => [{ label: 'How to play', action: () => XPDialog.alert('Move all cards to the four ace piles (Ace up to King, by suit). Build down in alternating colours on the eight columns. The four free cells each hold one card. You may move several cards at once if you have enough free cells and empty columns.', 'FreeCell') }] };
        root.querySelector('.cd-menu').addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (m) { const r = m.getBoundingClientRect(); XPMenu.show(r.left, r.bottom, menu[m.dataset.m]()); } });
        const key = e => { if (XPWM.focusedId() !== ctx.id) return; if (e.key === 'F2') deal(); if (e.ctrlKey && e.key.toLowerCase() === 'z') undo(); };
        document.addEventListener('keydown', key); ctx.onClose(() => document.removeEventListener('keydown', key));
        deal(ctx.opts && ctx.opts.game); root._g = { get S() { return S; }, G, deal, undo, tb, get num() { return num; } };
    }
    XPApps.register('freecell', { title: 'FreeCell', icon: 'game-freecell', width: 720, height: 580, menu: 'Games', mount });
})();
