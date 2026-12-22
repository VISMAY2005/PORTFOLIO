/* taskManager.js — Windows Task Manager: Applications / Processes / Performance, driven by the real window registry */
(function () {
    'use strict';
    const SYS = [['System Idle Process', 'SYSTEM', 0, 28], ['System', 'SYSTEM', 1, 236], ['smss.exe', 'SYSTEM', 0, 388], ['csrss.exe', 'SYSTEM', 1, 4112], ['winlogon.exe', 'SYSTEM', 0, 4964], ['services.exe', 'SYSTEM', 0, 3452], ['lsass.exe', 'SYSTEM', 0, 1704], ['svchost.exe', 'SYSTEM', 1, 4296], ['explorer.exe', 'Vismay', 2, 14796]];
    function mount(root, ctx) {
        let tab = 'apps', hist = Array(60).fill(0), mhist = Array(60).fill(0), seed = 3, sel = null;
        const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
        root.innerHTML = `<div class="tm"><div class="tm-menu"><span data-m="file">File</span><span data-m="opt">Options</span><span data-m="view">View</span><span data-m="help">Help</span></div><div class="tm-tabs"><b data-t="apps" class="on">Applications</b><b data-t="procs">Processes</b><b data-t="perf">Performance</b></div><div class="tm-body"></div><div class="tm-st"><span class="a"></span><span class="b"></span><span class="c"></span></div></div>`;
        const body = root.querySelector('.tm-body'), st = root.querySelector('.tm-st');
        let cpu = 2, mem = 180000;
        function sample() { const n = XPWM.list().length; cpu = Math.max(0, Math.min(100, Math.round(cpu * .6 + (2 + n * 3 + rnd() * 10) * .4))); mem = 160000 + n * 18000 + Math.round(rnd() * 3000); hist.push(cpu); hist.shift(); mhist.push(Math.min(100, mem / 10240)); mhist.shift(); }
        function render() {
            root.querySelectorAll('.tm-tabs b').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
            const wins = XPWM.list();
            if (tab === 'apps') {
                body.innerHTML = `<div class="tm-list"><table><thead><tr><th>Task</th><th>Status</th></tr></thead><tbody>${wins.map(w => `<tr data-id="${w.id}" class="${sel === w.id ? 'sel' : ''}"><td><img src="${w.icon}" onerror="this.style.visibility='hidden'" width="16" height="16"> <span class="n"></span></td><td>Running</td></tr>`).join('')}</tbody></table></div><div class="tm-btns"><button class="xp-btn" data-a="end">End Task</button><button class="xp-btn" data-a="sw">Switch To</button><button class="xp-btn" data-a="new">New Task...</button></div>`;
                body.querySelectorAll('tbody tr').forEach((tr, i) => tr.querySelector('.n').textContent = wins[i].title);
            } else if (tab === 'procs') {
                const procs = SYS.map(p => ({ name: p[0], user: p[1], cpu: p[0] === 'System Idle Process' ? 100 - cpu : p[2], mem: p[3] })).concat(wins.map(w => ({ name: w.app + '.exe', user: 'Vismay', cpu: Math.round(rnd() * 3), mem: 8000 + Math.round(rnd() * 20000), id: w.id })));
                body.innerHTML = `<div class="tm-list"><table><thead><tr><th>Image Name</th><th>User Name</th><th>CPU</th><th>Mem Usage</th></tr></thead><tbody>${procs.map(p => `<tr data-id="${p.id || ''}" class="${p.id && sel === p.id ? 'sel' : ''}"><td>${p.name}</td><td>${p.user}</td><td>${String(p.cpu).padStart(2, '0')}</td><td>${p.mem.toLocaleString()} K</td></tr>`).join('')}</tbody></table></div><div class="tm-btns"><button class="xp-btn" data-a="end">End Process</button></div>`;
            } else {
                body.innerHTML = `<div class="tm-perf"><div class="g"><div class="gl">CPU Usage</div><div class="gv">${cpu} %</div><canvas class="c1" width="220" height="90"></canvas></div><div class="g"><div class="gl">PF Usage</div><div class="gv">${Math.round(mem / 1024)} MB</div><canvas class="c2" width="220" height="90"></canvas></div><div class="g wide"><div class="gl">CPU Usage History</div><canvas class="c3" width="440" height="100"></canvas></div><div class="g wide"><div class="gl">Page File Usage History</div><canvas class="c4" width="440" height="100"></canvas></div><div class="tm-tot"><b>Totals</b><br>Handles: ${(5200 + XPWM.list().length * 40)}<br>Threads: ${(240 + XPWM.list().length * 6)}<br>Processes: ${SYS.length + wins.length}<br><b>Physical Memory (K)</b><br>Total: 1,048,576<br>Available: ${(1048576 - mem).toLocaleString()}</div></div>`;
                graph(body.querySelector('.c3'), hist); graph(body.querySelector('.c4'), mhist); bar(body.querySelector('.c1'), cpu); bar(body.querySelector('.c2'), mem / 10485.76);
            }
            st.querySelector('.a').textContent = 'Processes: ' + (SYS.length + wins.length); st.querySelector('.b').textContent = 'CPU Usage: ' + cpu + '%'; st.querySelector('.c').textContent = 'Mem Usage: ' + Math.round(mem / 1024) + 'K / 1,024K';
        }
        function graph(c, data) { const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = '#006400'; g.lineWidth = 1; for (let x = 0; x < c.width; x += 12) { g.beginPath(); g.moveTo(x + .5, 0); g.lineTo(x + .5, c.height); g.stroke(); } for (let y = 0; y < c.height; y += 12) { g.beginPath(); g.moveTo(0, y + .5); g.lineTo(c.width, y + .5); g.stroke(); } g.strokeStyle = '#00ff00'; g.beginPath(); data.forEach((v, i) => { const x = i / (data.length - 1) * c.width, y = c.height - v / 100 * c.height; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
        function bar(c, v) { const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); const n = Math.round(v / 100 * 12); for (let i = 0; i < 12; i++) { g.fillStyle = i < n ? '#00ff00' : '#003300'; g.fillRect(90, c.height - (i + 1) * 7 - 2, 40, 5); } }
        root.addEventListener('click', e => {
            const t = e.target.closest('[data-t]'); if (t) { tab = t.dataset.t; return render(); }
            const tr = e.target.closest('tbody tr'); if (tr) { sel = tr.dataset.id || null; return render(); }
            const a = e.target.closest('[data-a]'); if (!a) return;
            if (a.dataset.a === 'end' && sel && XPWM.get(sel)) { XPWM.close(sel); sel = null; render(); }
            else if (a.dataset.a === 'sw' && sel && XPWM.get(sel)) XPWM.focus(sel);
            else if (a.dataset.a === 'new') XPDialog.prompt('Type the name of a program, folder, document, or Internet resource, and Windows will open it for you.', '', 'Create New Task').then(v => { if (v) XPApps.runCommand ? XPApps.runCommand(v) : null; });
        });
        root.addEventListener('dblclick', e => { const tr = e.target.closest('tbody tr'); if (tr && tab === 'apps' && tr.dataset.id) XPWM.focus(tr.dataset.id); });
        root.querySelector('.tm-menu').addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (!m) return; const r = m.getBoundingClientRect(); XPMenu.show(r.left, r.bottom, m.dataset.m === 'file' ? [{ label: 'New Task (Run...)', action: () => XPApps.open('run') }, '-', { label: 'Exit Task Manager', action: () => ctx.close() }] : m.dataset.m === 'view' ? [{ label: 'Refresh Now', action: render }] : [{ label: 'Always On Top', action: () => { } }]); });
        const timer = setInterval(() => { if (!root.isConnected) return clearInterval(timer); sample(); if (!XPMenu || !document.querySelector('.xp-menu')) render(); }, 1000);
        ctx.onClose(() => clearInterval(timer));
        sample(); render();
    }
    XPApps.register('taskmgr', { title: 'Windows Task Manager', icon: 'task-manager', width: 470, height: 480, singleton: true, mount });
})();
