/* xpmenu.js — one reusable XP context-menu / dropdown (XPMenu.show) and XP dialog boxes (XPDialog) */
(function () {
    'use strict';
    let cur = null;
    function hide() { if (cur) { cur.remove(); cur = null; } }
    function show(x, y, items) {
        hide();
        const m = document.createElement('div');
        m.className = 'xp-menu';
        items.forEach(it => {
            if (it === '-') { const s = document.createElement('div'); s.className = 'sep'; m.appendChild(s); return; }
            const d = document.createElement('div');
            d.className = 'mi' + (it.bold ? ' bold' : '') + (it.disabled ? ' dis' : '') + (it.checked ? ' chk' : '') + (it.submenu ? ' sub' : '');
            d.textContent = it.label;
            if (it.submenu) {
                d.addEventListener('mouseenter', () => {
                    const r = d.getBoundingClientRect();
                    const old = m.querySelector('.xp-menu'); if (old) old.remove();
                    const sub = buildSub(it.submenu); m.appendChild(sub);
                    sub.style.left = (r.right - 2) + 'px'; sub.style.top = (r.top - 2) + 'px';
                });
            } else {
                d.addEventListener('mouseenter', () => { const old = m.querySelector('.xp-menu'); if (old) old.remove(); });
                d.addEventListener('click', e => { e.stopPropagation(); if (it.disabled) return; hide(); try { it.action && it.action(); } catch (er) { console.error(er); } });
            }
            m.appendChild(d);
        });
        document.body.appendChild(m);
        const r = m.getBoundingClientRect();
        m.style.left = Math.max(0, Math.min(x, window.innerWidth - r.width - 2)) + 'px';
        m.style.top = Math.max(0, Math.min(y, window.innerHeight - r.height - 2)) + 'px';
        cur = m;
    }
    function buildSub(items) {
        const m = document.createElement('div'); m.className = 'xp-menu';
        items.forEach(it => {
            if (it === '-') { const s = document.createElement('div'); s.className = 'sep'; m.appendChild(s); return; }
            const d = document.createElement('div'); d.className = 'mi' + (it.checked ? ' chk' : ''); d.textContent = it.label;
            d.addEventListener('click', e => { e.stopPropagation(); hide(); it.action && it.action(); });
            m.appendChild(d);
        });
        return m;
    }
    document.addEventListener('mousedown', e => { if (cur && !cur.contains(e.target)) hide(); }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
    window.addEventListener('blur', hide);

    /* ---- dialogs ---- */
    // XPDialog.alert / confirm / prompt — icon = key from XPICONS.dialogs (info | warning | error | question)
    function dialog(o) {
        return new Promise(res => {
            const back = document.createElement('div'); back.className = 'xp-dlg-back';
            const icon = window.XPI ? XPI.get('dialog-' + (o.icon || 'info'), 32) : '';
            back.innerHTML = `<div class="xp-dlg" role="dialog"><div class="dh"></div><div class="db"><img alt="" onerror="this.style.visibility='hidden'"><div class="dm"></div></div><div class="df"></div></div>`;
            back.querySelector('.dh').textContent = o.title || 'Windows';
            back.querySelector('img').src = icon;
            const dm = back.querySelector('.dm');
            if (o.input !== undefined) {
                const p = document.createElement('div'); p.textContent = o.message || ''; dm.appendChild(p);
                const inp = document.createElement('input'); inp.type = 'text'; inp.value = o.input; inp.style.cssText = 'width:240px;margin-top:8px;font:11px Tahoma,Verdana,sans-serif'; dm.appendChild(inp);
                setTimeout(() => { inp.focus(); inp.select(); }, 0);
                inp.addEventListener('keydown', e => { if (e.key === 'Enter') done(inp.value); if (e.key === 'Escape') done(null); });
                back._inp = inp;
            } else dm.textContent = o.message || '';
            const f = back.querySelector('.df');
            const done = v => { back.remove(); res(v); };
            (o.buttons || ['OK']).forEach((b, i) => {
                const bt = document.createElement('button'); bt.className = 'xp-btn' + (i === 0 ? ' def' : ''); bt.textContent = b;
                bt.onclick = () => done(back._inp ? (i === 0 ? back._inp.value : null) : i);
                f.appendChild(bt);
            });
            document.body.appendChild(back);
            if (window.XPSound) XPSound.play(o.icon === 'error' ? 'error' : o.icon === 'warning' ? 'warning' : 'info');
        });
    }
    window.XPMenu = { show, hide };
    window.XPDialog = {
        alert: (message, title, icon) => dialog({ message, title, icon: icon || 'info' }),
        confirm: (message, title) => dialog({ message, title: title || 'Confirm', icon: 'question', buttons: ['Yes', 'No'] }).then(i => i === 0),
        prompt: (message, def, title) => dialog({ message, title: title || 'Windows', input: def || '', buttons: ['OK', 'Cancel'], icon: 'question' }),
        custom: dialog
    };
})();
