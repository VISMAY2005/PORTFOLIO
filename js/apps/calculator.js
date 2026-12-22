/* calculator.js — Standard + Scientific calculator (state machine, no eval) */
(function () {
    'use strict';
    function mount(root, ctx) {
        let mode = 'standard', cur = '0', acc = null, op = null, fresh = true, mem = 0, expr = '', deg = true;
        root.innerHTML = `<div class="calc"><div class="cm"><span data-m="view">View</span><span data-m="help">Help</span></div><div class="cd"><div class="ce"></div><div class="cr">0</div><div class="cmem" hidden>M</div></div><div class="ck"></div></div>`;
        const disp = root.querySelector('.cr'), ex = root.querySelector('.ce'), keys = root.querySelector('.ck'), mi = root.querySelector('.cmem');
        const OPS = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b, 'pow': (a, b) => Math.pow(a, b), 'mod': (a, b) => a % b };
        const SYM = { '+': '+', '-': '-', '*': '\u00D7', '/': '\u00F7', pow: '^', mod: ' Mod ' };
        const fmt = n => { if (!isFinite(n)) return n !== n ? 'Invalid input' : 'Cannot divide by zero'; let s = String(+parseFloat(n.toPrecision(15))); if (s.length > 16 && !s.includes('e')) s = n.toExponential(8); return s; };
        const val = () => parseFloat(cur);
        const show = () => { disp.textContent = cur.length > 18 && !isNaN(Number(cur)) ? Number(cur).toExponential(8) : cur; ex.textContent = expr; mi.hidden = mem === 0; };
        function digit(d) { if (fresh) { cur = d === '.' ? '0.' : d; fresh = false; } else { if (d === '.' && cur.includes('.')) return; if (cur === '0' && d !== '.') cur = d; else if (cur.replace(/[-.]/g, '').length < 16) cur += d; } show(); }
        function setNum(n) { cur = fmt(n); fresh = true; show(); }
        function binary(o) {
            if (op !== null && !fresh) { acc = OPS[op](acc, val()); cur = fmt(acc); } else if (op === null) acc = val();
            op = o; expr = fmt(acc) + SYM[o]; fresh = true; show();
        }
        function equals() { if (op === null) { expr = ''; return show(); } const r = OPS[op](acc, val()); op = null; acc = null; expr = ''; setNum(r); }
        function unary(f) {
            const x = val(), r = { sqrt: Math.sqrt(x), sq: x * x, cube: x * x * x, inv: 1 / x, neg: -x, pct: acc !== null ? acc * x / 100 : x / 100, ln: Math.log(x), log: Math.log10(x), exp: Math.exp(x), tenx: Math.pow(10, x), fact: (() => { if (x < 0 || x !== Math.floor(x) || x > 170) return NaN; let f2 = 1; for (let i = 2; i <= x; i++) f2 *= i; return f2; })(), sin: Math.sin(deg ? x * Math.PI / 180 : x), cos: Math.cos(deg ? x * Math.PI / 180 : x), tan: Math.tan(deg ? x * Math.PI / 180 : x), pi: Math.PI, abs: Math.abs(x) }[f];
            if (f === 'sin' || f === 'cos' || f === 'tan') { const rr = Math.abs(r) < 1e-15 ? 0 : r; return setNum(rr); }
            setNum(r);
        }
        function press(k) {
            if (/^[0-9.]$/.test(k)) return digit(k);
            if (OPS[k]) return binary(k);
            if (k === '=') return equals();
            if (k === 'C') { cur = '0'; acc = null; op = null; expr = ''; fresh = true; return show(); }
            if (k === 'CE') { cur = '0'; fresh = true; return show(); }
            if (k === 'back') { if (!fresh) { cur = cur.length > 1 ? cur.slice(0, -1) : '0'; if (cur === '-') cur = '0'; } return show(); }
            if (k === 'MC') mem = 0; else if (k === 'MR') { cur = fmt(mem); fresh = true; } else if (k === 'MS') mem = val(); else if (k === 'M+') mem += val();
            else if (k === 'deg') { deg = !deg; return; } else unary(k);
            show();
        }
        function build() {
            const sci = mode === 'scientific';
            const std = [['MC', 'MR', 'MS', 'M+'], ['back', 'CE', 'C', 'sqrt'], ['7', '8', '9', '/', 'pct'], ['4', '5', '6', '*', 'inv'], ['1', '2', '3', '-', ''], ['0', 'neg', '.', '+', '=']];
            const sc = [['sin', 'cos', 'tan', 'ln'], ['log', 'exp', 'tenx', 'pow'], ['sq', 'cube', 'fact', 'mod'], ['pi', 'abs', 'deg', '']];
            const L = { back: 'Backspace', sqrt: '\u221A', pct: '%', inv: '1/x', neg: '\u00B1', '*': '\u00D7', '/': '\u00F7', tenx: '10^x', exp: 'e^x', sq: 'x\u00B2', cube: 'x\u00B3', fact: 'n!', pow: 'x^y', pi: '\u03C0', abs: '|x|', deg: 'Deg/Rad' };
            let h = ''; if (sci) h += '<div class="sc">' + sc.flat().filter(Boolean).map(k => `<button data-k="${k}">${L[k] || k}</button>`).join('') + '</div>';
            h += '<div class="st">' + std.flat().map(k => k ? `<button data-k="${k}" class="${/^[0-9.]$/.test(k) ? 'n' : ''}${['MC', 'MR', 'MS', 'M+'].includes(k) ? ' m' : ''}${k === '=' ? ' eq' : ''}">${L[k] || k}</button>` : '<button disabled></button>').join('') + '</div>';
            keys.innerHTML = h; ctx.setTitle('Calculator'); ctx.win.style.width = (sci ? 470 : 260) + 'px'; ctx.win.style.height = (sci ? 330 : 330) + 'px';
        }
        keys.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) press(b.dataset.k); });
        root.querySelector('.cm').addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (!m) return; const r = m.getBoundingClientRect(); XPMenu.show(r.left, r.bottom, m.dataset.m === 'view' ? [{ label: 'Standard', checked: mode === 'standard', action: () => { mode = 'standard'; build(); } }, { label: 'Scientific', checked: mode === 'scientific', action: () => { mode = 'scientific'; build(); } }] : [{ label: 'About Calculator', action: () => XPDialog.alert('Calculator\nMicrosoft Windows XP (Vismay XP simulation)', 'About Calculator') }]); });
        const onKey = e => { if (!root.isConnected || XPWM.focusedId() !== ctx.id || e.target.closest('.xp-dlg')) return; const k = e.key; if (/^[0-9.]$/.test(k)) press(k); else if (k === '+' || k === '-' || k === '*' || k === '/') press(k); else if (k === 'Enter' || k === '=') { e.preventDefault(); press('='); } else if (k === 'Backspace') press('back'); else if (k === 'Escape') press('C'); else if (k === '%') press('pct'); };
        document.addEventListener('keydown', onKey); ctx.onClose(() => document.removeEventListener('keydown', onKey));
        build(); show();
    }
    XPApps.register('calc', { title: 'Calculator', icon: 'calculator', width: 260, height: 330, menu: 'Accessories', mount });
})();
