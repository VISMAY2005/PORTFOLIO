/* cards.js — shared card-table engine for Solitaire, FreeCell and Spider Solitaire (XPCards).
   A game supplies:  layout() -> { cards:[{id,s,r,up,x,y,z}], piles:[{id,x,y,w,h}] }
                     pick(id) -> [ids] that may be dragged (or null)      drop(ids, pileId) -> true if the move was made
                     dbl(id) (optional)   click(id|pileId) (optional)
   The engine draws the cards (pure CSS, no pictures), handles drag & drop with the mouse/touch, double-click and snap-back. */
(function () {
    'use strict';
    const SUITS = ['\u2663', '\u2666', '\u2665', '\u2660'], RANKS = [null, 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const CW = 71, CH = 96;
    const isRed = s => s === 1 || s === 2;
    // Microsoft-compatible shuffle (so FreeCell game numbers match the original). Cards ordered A..K of clubs, diamonds, hearts, spades.
    function msDeal(seed) {
        const deck = []; for (let i = 0; i < 52; i++) deck.push(i); const out = []; seed = seed >>> 0;
        for (let i = 0; i < 52; i++) { seed = (Math.imul(seed, 214013) + 2531011) >>> 0; const j = ((seed >>> 16) & 0x7fff) % (52 - i); out.push(deck[j]); deck[j] = deck[51 - i]; }
        return out.map(n => ({ id: n, s: n % 4, r: ((n / 4) | 0) + 1 }));
    }
    function table(root, G) {
        const el = document.createElement('div'); el.className = 'cd-table'; root.appendChild(el);
        const nodes = new Map(); let slots = []; let drag = null;
        function cardHTML(c) { const r = RANKS[c.r], s = SUITS[c.s]; return `<b>${r}</b><i>${s}</i><u>${s}</u><b class="br">${r}</b>`; }
        function render() {
            const L = G.layout(); slots = L.piles; const seen = new Set();
            el.querySelectorAll('.cd-slot').forEach(n => n.remove());
            L.piles.forEach(p => { if (p.hide) return; const d = document.createElement('div'); d.className = 'cd-slot ' + (p.cls || ''); d.style.cssText = `left:${p.x}px;top:${p.y}px;width:${CW}px;height:${CH}px`; if (p.label) d.textContent = p.label; el.prepend(d); });
            L.cards.forEach(c => {
                seen.add(c.id); let n = nodes.get(c.id);
                if (!n) { n = document.createElement('div'); n.dataset.id = c.id; nodes.set(c.id, n); el.appendChild(n); }
                const red = isRed(c.s) ? ' red' : '', cls = 'cd' + (c.up ? ' up' + red : ' back');
                if (n.className.replace(' drag', '') !== cls) { n.className = cls; n.innerHTML = c.up ? cardHTML(c) : ''; }
                n.style.left = c.x + 'px'; n.style.top = c.y + 'px'; n.style.zIndex = c.z;
            });
            nodes.forEach((n, id) => { if (!seen.has(id)) { n.remove(); nodes.delete(id); } });
            el.style.minWidth = (L.w || 0) + 'px';
        }
        function hit(r) {
            let best = null, area = 0;
            slots.forEach(p => { const w = Math.min(r.x + CW, p.x + (p.w || CW)) - Math.max(r.x, p.x), h = Math.min(r.y + CH, p.y + (p.h || CH)) - Math.max(r.y, p.y); if (w > 0 && h > 0 && w * h > area) { area = w * h; best = p; } });
            return area > 600 ? best : null;
        }
        el.addEventListener('pointerdown', e => {
            if (e.button !== 0) return; const n = e.target.closest('.cd'); if (!n) { const s = e.target.closest('.cd-slot'); return; }
            const id = +n.dataset.id, ids = G.pick(id); if (!ids || !ids.length) return;
            e.preventDefault();
            const els = ids.map(i => nodes.get(i)), base = els.map(x => ({ l: parseFloat(x.style.left), t: parseFloat(x.style.top) }));
            drag = { id, ids, els, base, sx: e.clientX, sy: e.clientY, moved: false };
            document.addEventListener('pointermove', move); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
        });
        function move(e) {
            if (!drag) return; const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
            if (!drag.moved && Math.hypot(dx, dy) < 4) return; drag.moved = true;
            drag.els.forEach((x, i) => { x.classList.add('drag'); x.style.left = (drag.base[i].l + dx) + 'px'; x.style.top = (drag.base[i].t + dy) + 'px'; x.style.zIndex = 9000 + i; });
        }
        function end(e) {
            document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', end); document.removeEventListener('pointercancel', end);
            if (!drag) return; const d = drag; drag = null; d.els.forEach(x => x.classList.remove('drag'));
            if (!d.moved) { if (G.click) G.click(d.id); render(); return; }
            const first = { x: parseFloat(d.els[0].style.left), y: parseFloat(d.els[0].style.top) }, p = hit(first);
            if (p) { try { G.drop(d.ids, p.id); } catch (er) { console.error(er); } }
            render();
        }
        el.addEventListener('dblclick', e => { const n = e.target.closest('.cd'); if (n && G.dbl) { G.dbl(+n.dataset.id); render(); } });
        el.addEventListener('click', e => { const s = e.target.closest('.cd-slot'); if (s && !e.target.closest('.cd') && G.click) { const p = slots.find(q => !q.hide && s.style.left === q.x + 'px' && s.style.top === q.y + 'px'); if (p) { G.click(p.id); render(); } } });
        return { el, render, nodes, hit, slots: () => slots };
    }
    // small helpers shared by the three games
    function winOverlay(root, text, again) {
        const o = document.createElement('div'); o.className = 'cd-win'; o.innerHTML = `<div><b>${text}</b><br><button class="xp-btn">Play again</button></div>`; root.appendChild(o);
        o.querySelector('button').onclick = () => { o.remove(); again(); }; if (window.XPSound) XPSound.play('win'); return o;
    }
    window.XPCards = { table, msDeal, SUITS, RANKS, CW, CH, isRed, winOverlay };
})();
