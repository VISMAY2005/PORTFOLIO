/* minesweeper.js — Minesweeper (Beginner / Intermediate / Expert / Custom, flags, ? marks, chording, best times) */
(function () {
    'use strict';
    const LEVELS = { beginner: [9, 9, 10], intermediate: [16, 16, 40], expert: [30, 16, 99] };
    const KEY = 'vxp.mines';
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
    const save = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { } };
    function mount(root, ctx) {
        const st = Object.assign({ level: 'beginner', custom: [9, 9, 10], marks: true, best: {} }, load());
        let W, Hh, M, cells, started, over, won, flags, secs, timer, revealed, down = false;
        root.innerHTML = `<div class="ms"><div class="ms-menu"><span data-m="game">Game</span><span data-m="help">Help</span></div><div class="ms-box"><div class="ms-top"><div class="ms-led ms-mines">010</div><button class="ms-face" title="New game">:)</button><div class="ms-led ms-time">000</div></div><div class="ms-grid"></div></div></div>`;
        const grid = root.querySelector('.ms-grid'), face = root.querySelector('.ms-face'), lm = root.querySelector('.ms-mines'), lt = root.querySelector('.ms-time');
        const p3 = n => (n < 0 ? '-' + String(Math.min(99, -n)).padStart(2, '0') : String(Math.min(999, n)).padStart(3, '0'));
        const nb = (x, y) => { const o = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < W && b < Hh) o.push(cells[b * W + a]); } return o; };
        function size() { const c = 16; grid.style.gridTemplateColumns = `repeat(${W}, ${c}px)`; const w = W * c + 24, h = Hh * c + 100; const win = ctx.win; if (win && !win.classList.contains('maximized')) { win.style.width = (w + 6) + 'px'; win.style.height = (h + 52) + 'px'; } }
        function newGame() {
            clearInterval(timer); const L = st.level === 'custom' ? st.custom : LEVELS[st.level]; [W, Hh, M] = L; M = Math.min(M, W * Hh - 9);
            cells = []; for (let i = 0; i < W * Hh; i++) cells.push({ i, x: i % W, y: (i / W) | 0, mine: false, open: false, flag: 0, n: 0 });
            started = over = won = false; flags = 0; secs = 0; revealed = 0; face.textContent = ':)'; lt.textContent = '000'; lm.textContent = p3(M);
            grid.innerHTML = cells.map(c => `<div class="ms-c" data-i="${c.i}"></div>`).join(''); size();
            ctx.setTitle('Minesweeper');
        }
        function place(first) {
            const bad = new Set([first.i].concat(nb(first.x, first.y).map(c => c.i))); let left = M;
            while (left) { const c = cells[(Math.random() * cells.length) | 0]; if (!c.mine && !bad.has(c.i)) { c.mine = true; left--; } }
            cells.forEach(c => c.n = nb(c.x, c.y).filter(a => a.mine).length);
        }
        const el = c => grid.children[c.i];
        function paint(c) {
            const e = el(c); e.className = 'ms-c'; e.textContent = '';
            if (c.open) { e.classList.add('open'); if (c.mine) { e.classList.add('mine'); e.textContent = '\u2731'; if (c.boom) e.classList.add('boom'); } else if (c.n) { e.textContent = c.n; e.classList.add('n' + c.n); } }
            else if (c.flag === 1) { e.classList.add('flag'); e.textContent = '\u2691'; } else if (c.flag === 2) e.textContent = '?';
            if (over && !c.open && c.flag === 1 && !c.mine) { e.classList.add('open', 'wrong'); e.textContent = '\u2716'; }
        }
        function end(win, hit) {
            over = true; won = win; clearInterval(timer); face.textContent = win ? '8)' : 'X(';
            cells.forEach(c => { if (c.mine && !c.open && win) { c.flag = 1; } else if (c.mine && !win && c.flag !== 1) { c.open = true; } if (c === hit) c.boom = true; paint(c); });
            if (win) { flags = M; lm.textContent = p3(0); const k = st.level; if (k !== 'custom' && (!st.best[k] || secs < st.best[k].t)) { XPDialog.prompt('You have the fastest time for ' + k + ' level (' + secs + ' seconds).\nPlease enter your name:', 'Anonymous', 'Fastest Mine Sweeper Time').then(n => { st.best[k] = { t: secs, n: n || 'Anonymous' }; save(st); }); } XPSound.play('win'); } else XPSound.play('lose');
        }
        function reveal(c) {
            if (c.open || c.flag === 1 || over) return;
            if (!started) { started = true; place(c); timer = setInterval(() => { if (!root.isConnected) return clearInterval(timer); secs = Math.min(999, secs + 1); lt.textContent = p3(secs); }, 1000); }
            const stack = [c];
            while (stack.length) { const a = stack.pop(); if (a.open || a.flag === 1) continue; a.open = true; revealed++; if (a.mine) { end(false, a); paint(a); return; } paint(a); if (a.n === 0) nb(a.x, a.y).forEach(b => { if (!b.open) stack.push(b); }); }
            if (revealed === W * Hh - M) end(true);
        }
        function chord(c) { if (!c.open || !c.n) return; const ns = nb(c.x, c.y); if (ns.filter(a => a.flag === 1).length === c.n) ns.forEach(a => reveal(a)); }
        function flag(c) { if (c.open || over) return; const old = c.flag; c.flag = (c.flag + 1) % (st.marks ? 3 : 2); flags += (c.flag === 1) - (old === 1); lm.textContent = p3(M - flags); paint(c); }
        const cellOf = e => { const t = e.target.closest('.ms-c'); return t ? cells[+t.dataset.i] : null; };
        grid.addEventListener('mousedown', e => { if (over) return; down = true; if (e.button === 0 || e.button === 1) face.textContent = ':O'; });
        document.addEventListener('mouseup', () => { if (down && !over) face.textContent = ':)'; down = false; });
        grid.addEventListener('mouseup', e => { const c = cellOf(e); if (!c || over) return; if (e.button === 0 && !(e.buttons & 2)) c.open ? chord(c) : reveal(c); else if (e.button === 1) chord(c); });
        grid.addEventListener('contextmenu', e => { e.preventDefault(); const c = cellOf(e); if (c) flag(c); });
        face.onclick = newGame;
        const bestText = () => ['beginner', 'intermediate', 'expert'].map(k => k[0].toUpperCase() + k.slice(1) + ':  ' + (st.best[k] ? st.best[k].t + ' seconds  ' + st.best[k].n : '999 seconds  Anonymous')).join('\n');
        const lvl = k => ({ label: (st.level === k ? '\u2713 ' : '    ') + k[0].toUpperCase() + k.slice(1), action: () => { st.level = k; save(st); newGame(); } });
        const menus = { game: () => [{ label: 'New    F2', action: newGame }, '-', lvl('beginner'), lvl('intermediate'), lvl('expert'), { label: (st.level === 'custom' ? '\u2713 ' : '    ') + 'Custom...', action: async () => { const v = await XPDialog.prompt('Width, height, mines (e.g. 20,12,40):', st.custom.join(','), 'Custom Field'); if (!v) return; const a = v.split(/[ ,x]+/).map(Number); if (a.length === 3 && a.every(n => n > 0)) { st.custom = [Math.max(8, Math.min(40, a[0])), Math.max(8, Math.min(24, a[1])), Math.max(1, a[2])]; st.level = 'custom'; save(st); newGame(); } } }, '-', { label: (st.marks ? '\u2713 ' : '    ') + 'Marks (?)', action: () => { st.marks = !st.marks; save(st); } }, '-', { label: 'Best Times...', action: () => XPDialog.alert(bestText(), 'Fastest Mine Sweepers') }, '-', { label: 'Exit', action: () => ctx.close() }], help: () => [{ label: 'How to play', action: () => XPDialog.alert('Left-click opens a square. Right-click plants a flag (then ?). Click an opened number — or press both buttons — to open the squares around it when you have placed that many flags. Open every square without a mine to win.', 'Minesweeper') }] };
        root.querySelector('.ms-menu').addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (m) { const r = m.getBoundingClientRect(); XPMenu.show(r.left, r.bottom, menus[m.dataset.m]()); } });
        const key = e => { if (e.key === 'F2' && XPWM.focusedId() === ctx.id) newGame(); };
        document.addEventListener('keydown', key); ctx.onClose(() => { clearInterval(timer); document.removeEventListener('keydown', key); });
        newGame();
        root._ms = { get cells() { return cells; }, reveal, flag, get state() { return { over, won, started, flags, secs }; }, newGame };    // used by the automated tests
    }
    XPApps.register('minesweeper', { title: 'Minesweeper', icon: 'game-minesweeper', width: 200, height: 300, menu: 'Games', mount });
})();
