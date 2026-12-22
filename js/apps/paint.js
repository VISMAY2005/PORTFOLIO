/* paint.js — Microsoft Paint: pencil, brush, eraser, fill, line, rectangle, ellipse, rounded rectangle, text, color picker,
   palette, undo, open/save through the virtual filesystem, PNG export */
(function () {
    'use strict';
    const PAL = ['#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080', '#808040', '#004040', '#0080ff', '#004080', '#4000ff', '#804000', '#ffffff', '#c0c0c0', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ffff80', '#00ff80', '#80ffff', '#8080ff', '#ff0080', '#ff8040'];
    const TOOLS = [['pencil', 'Pencil'], ['brush', 'Brush'], ['eraser', 'Eraser'], ['fill', 'Fill With Color'], ['picker', 'Pick Color'], ['line', 'Line'], ['rect', 'Rectangle'], ['round', 'Rounded Rectangle'], ['ellipse', 'Ellipse'], ['text', 'Text']];
    function mount(root, ctx) {
        let tool = 'pencil', fg = '#000000', bg = '#ffffff', size = 2, fillMode = 'outline', path = ctx.opts.path || null, dirty = false, undo = [], drawing = false, sx = 0, sy = 0, snap = null;
        root.innerHTML = `<div class="pt"><div class="pt-menu"><span data-m="file">File</span><span data-m="edit">Edit</span><span data-m="image">Image</span><span data-m="help">Help</span></div><div class="pt-main"><div class="pt-tools">${TOOLS.map(t => `<button data-t="${t[0]}" title="${t[1]}" class="${t[0] === 'pencil' ? 'on' : ''}">${t[1].split(' ')[0]}</button>`).join('')}<div class="pt-opts"><label>Size <select class="sz">${[1, 2, 4, 6, 10, 16].map(n => `<option ${n === 2 ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label>Shape <select class="fm"><option value="outline">Outline</option><option value="fill">Filled</option><option value="both">Both</option></select></label></div></div><div class="pt-scroll"><canvas class="pt-c" width="640" height="420"></canvas></div></div><div class="pt-pal"><div class="cur"><i class="bgc"></i><i class="fgc"></i></div>${PAL.map(c => `<b style="background:${c}" data-c="${c}"></b>`).join('')}</div><div class="pt-st">For Help, click Help Topics on the Help Menu.<span class="xy"></span></div></div>`;
        const cv = root.querySelector('.pt-c'), g = cv.getContext('2d', { willReadFrequently: true }), st = root.querySelector('.xy'), fgc = root.querySelector('.fgc'), bgc = root.querySelector('.bgc');
        const title = () => ctx.setTitle((path ? XPFS.basename(path) : 'untitled') + ' - Paint');
        const white = () => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, cv.width, cv.height); };
        const pushUndo = () => { undo.push(g.getImageData(0, 0, cv.width, cv.height)); if (undo.length > 30) undo.shift(); };
        const colors = () => { fgc.style.background = fg; bgc.style.background = bg; };
        const pos = e => { const r = cv.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) * cv.width / r.width), Math.floor((e.clientY - r.top) * cv.height / r.height)]; };
        function line(x0, y0, x1, y1, col, w) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x0 + .5, y0 + .5); g.lineTo(x1 + .5, y1 + .5); g.stroke(); }
        function flood(x, y, hex) {
            const img = g.getImageData(0, 0, cv.width, cv.height), d = img.data, W = cv.width, H = cv.height, i0 = (y * W + x) * 4;
            const tr = [d[i0], d[i0 + 1], d[i0 + 2], d[i0 + 3]], n = parseInt(hex.slice(1), 16), nr = [n >> 16 & 255, n >> 8 & 255, n & 255, 255];
            if (tr.every((v, k) => v === nr[k])) return; const same = i => d[i] === tr[0] && d[i + 1] === tr[1] && d[i + 2] === tr[2] && d[i + 3] === tr[3]; const stack = [[x, y]];
            while (stack.length) { let [cx, cy] = stack.pop(); let i = (cy * W + cx) * 4; while (cx >= 0 && same((cy * W + cx) * 4)) cx--; cx++; let up = false, dn = false; while (cx < W && same((cy * W + cx) * 4)) { i = (cy * W + cx) * 4; d[i] = nr[0]; d[i + 1] = nr[1]; d[i + 2] = nr[2]; d[i + 3] = 255; if (cy > 0) { const u = same(((cy - 1) * W + cx) * 4); if (u && !up) { stack.push([cx, cy - 1]); up = true; } else if (!u) up = false; } if (cy < H - 1) { const dd = same(((cy + 1) * W + cx) * 4); if (dd && !dn) { stack.push([cx, cy + 1]); dn = true; } else if (!dd) dn = false; } cx++; } }
            g.putImageData(img, 0, 0);
        }
        function shape(kind, x0, y0, x1, y1, col, bgcol) {
            const x = Math.min(x0, x1), y = Math.min(y0, y1), w = Math.abs(x1 - x0), h = Math.abs(y1 - y0); g.lineWidth = size; g.strokeStyle = col; g.fillStyle = bgcol; g.beginPath();
            if (kind === 'rect') g.rect(x + .5, y + .5, w, h); else if (kind === 'round') { const r = Math.min(12, w / 2, h / 2); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); } else g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
            if (fillMode !== 'outline') g.fill(); if (fillMode !== 'fill') g.stroke(); else { g.fillStyle = col; g.fill(); }
        }
        cv.addEventListener('mousedown', e => {
            if (e.button > 2) return; e.preventDefault(); const [x, y] = pos(e), right = e.button === 2, col = right ? bg : fg, other = right ? fg : bg; sx = x; sy = y;
            if (tool === 'fill') { pushUndo(); flood(x, y, col); dirty = true; return; }
            if (tool === 'picker') { const p = g.getImageData(x, y, 1, 1).data, h = '#' + [p[0], p[1], p[2]].map(v => v.toString(16).padStart(2, '0')).join(''); right ? bg = h : fg = h; colors(); return; }
            if (tool === 'text') { XPDialog.prompt('Text to place at this position:', '', 'Paint').then(t => { if (!t) return; pushUndo(); g.fillStyle = col; g.font = (10 + size * 2) + 'px Tahoma, Arial'; g.textBaseline = 'top'; g.fillText(t, x, y); dirty = true; }); return; }
            pushUndo(); drawing = true; dirty = true; snap = (['line', 'rect', 'round', 'ellipse'].includes(tool)) ? g.getImageData(0, 0, cv.width, cv.height) : null;
            const stroke = ev => { const [nx, ny] = pos(ev); if (tool === 'pencil') { line(sx, sy, nx, ny, col, 1); sx = nx; sy = ny; } else if (tool === 'brush') { line(sx, sy, nx, ny, col, size * 2); sx = nx; sy = ny; } else if (tool === 'eraser') { line(sx, sy, nx, ny, bg, size * 4 + 4); sx = nx; sy = ny; } else { g.putImageData(snap, 0, 0); if (tool === 'line') line(x, y, nx, ny, col, size); else shape(tool, x, y, nx, ny, col, other); } };
            const mv = ev => { if (drawing) stroke(ev); }; const up = () => { drawing = false; document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); };
            document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up); if (tool === 'pencil' || tool === 'brush' || tool === 'eraser') stroke(e);
        });
        cv.addEventListener('mousemove', e => { const [x, y] = pos(e); st.textContent = x + ', ' + y; }); cv.addEventListener('contextmenu', e => e.preventDefault());
        root.querySelector('.pt-tools').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { tool = b.dataset.t; root.querySelectorAll('.pt-tools [data-t]').forEach(x => x.classList.toggle('on', x === b)); } });
        root.querySelector('.sz').onchange = e => size = +e.target.value; root.querySelector('.fm').onchange = e => fillMode = e.target.value;
        root.querySelector('.pt-pal').addEventListener('mousedown', e => { const c = e.target.closest('[data-c]'); if (!c) return; e.button === 2 ? bg = c.dataset.c : fg = c.dataset.c; colors(); }); root.querySelector('.pt-pal').addEventListener('contextmenu', e => e.preventDefault());
        function doUndo() { const u = undo.pop(); if (u) g.putImageData(u, 0, 0); }
        async function confirmDiscard() { if (!dirty) return true; const r = await XPDialog.custom({ title: 'Paint', icon: 'warning', message: 'Save changes to ' + (path ? XPFS.basename(path) : 'untitled') + '?', buttons: ['Yes', 'No', 'Cancel'] }); if (r === 0) return await save(false); return r === 1; }
        async function save(as) { let p = path; if (!p || as) { p = await XPExplorer.pick({ mode: 'save', name: path ? XPFS.basename(path) : 'untitled.png', filter: ['png', 'jpg', 'jpeg'], start: XPFS.MY_PICS }); if (!p) return false; if (!/\.(png|jpe?g)$/i.test(p)) p += '.png'; } const jpg = /\.jpe?g$/i.test(p); XPFS.writeFile(p, '', { dataUrl: cv.toDataURL(jpg ? 'image/jpeg' : 'image/png'), mime: jpg ? 'image/jpeg' : 'image/png' }); path = p; dirty = false; title(); return true; }
        async function open() { if (!(await confirmDiscard())) return; const p = await XPExplorer.pick({ mode: 'open', filter: ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp'], start: XPFS.MY_PICS }); if (p) load(p); }
        function load(p) { const im = new Image(); im.onload = () => { cv.width = im.naturalWidth; cv.height = im.naturalHeight; white(); g.drawImage(im, 0, 0); path = p; dirty = false; undo = []; title(); }; im.onerror = () => XPDialog.alert('Paint cannot read this file.', 'Paint', 'error'); im.src = XPFS.urlOf(p); }
        function exportPng() { const a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = (path ? XPFS.basename(path).replace(/\.\w+$/, '') : 'untitled') + '.png'; document.body.appendChild(a); a.click(); a.remove(); }
        const M = {
            file: [{ label: 'New', action: async () => { if (await confirmDiscard()) { pushUndo(); white(); path = null; dirty = false; title(); } } }, { label: 'Open...', action: open }, { label: 'Save', action: () => save(false) }, { label: 'Save As...', action: () => save(true) }, { label: 'Export as PNG (download)', action: exportPng }, '-', { label: 'Exit', action: () => ctx.close() }],
            edit: [{ label: 'Undo', action: doUndo }, { label: 'Select All / Clear Image', action: () => { pushUndo(); white(); } }],
            image: [{ label: 'Flip Horizontal', action: () => { pushUndo(); const t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height; t.getContext('2d').drawImage(cv, 0, 0); g.save(); g.translate(cv.width, 0); g.scale(-1, 1); g.drawImage(t, 0, 0); g.restore(); } }, { label: 'Flip Vertical', action: () => { pushUndo(); const t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height; t.getContext('2d').drawImage(cv, 0, 0); g.save(); g.translate(0, cv.height); g.scale(1, -1); g.drawImage(t, 0, 0); g.restore(); } }, { label: 'Invert Colors', action: () => { pushUndo(); const i = g.getImageData(0, 0, cv.width, cv.height), d = i.data; for (let k = 0; k < d.length; k += 4) { d[k] = 255 - d[k]; d[k + 1] = 255 - d[k + 1]; d[k + 2] = 255 - d[k + 2]; } g.putImageData(i, 0, 0); } }, { label: 'Attributes...', action: () => XPDialog.prompt('Canvas size (width x height):', cv.width + 'x' + cv.height, 'Attributes').then(v => { const m = v && /^(\d{2,4})\s*[x,]\s*(\d{2,4})$/i.exec(v.trim()); if (m) { pushUndo(); const keep = g.getImageData(0, 0, cv.width, cv.height); cv.width = +m[1]; cv.height = +m[2]; white(); g.putImageData(keep, 0, 0); } }) }],
            help: [{ label: 'About Paint', action: () => XPDialog.alert('Paint\nMicrosoft Windows XP (Vismay XP simulation)', 'About Paint') }]
        };
        root.querySelector('.pt-menu').addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (m) { const r = m.getBoundingClientRect(); XPMenu.show(r.left, r.bottom, M[m.dataset.m]); } });
        const onKey = e => { if (!root.isConnected || XPWM.focusedId() !== ctx.id || e.target.closest('input,select,.xp-dlg')) return; if (e.ctrlKey && e.key.toLowerCase() === 'z') { e.preventDefault(); doUndo(); } if (e.ctrlKey && e.key.toLowerCase() === 's') { e.preventDefault(); save(false); } };
        document.addEventListener('keydown', onKey);
        ctx.onClose(() => { document.removeEventListener('keydown', onKey); if (!dirty || ctx._ok) return true; confirmDiscard().then(ok => { if (ok) { ctx._ok = true; dirty = false; ctx.close(); } }); return false; });
        white(); colors(); title(); XPFS.init().then(() => { if (path) load(path); });
    }
    XPApps.register('paint', { title: 'untitled - Paint', icon: 'paint', width: 720, height: 540, menu: 'Accessories', mount });
})();
