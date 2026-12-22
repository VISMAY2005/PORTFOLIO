/* power.js — Turn Off Computer / Stand By / Restart / Log Off / Switch User (VISMAY XP 2.0)
   Replaces the two duplicate triggerShutdown() functions in script.js. */
(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    let overlay = null;

    function closeOverlay() { if (overlay) { overlay.remove(); overlay = null; } }

    function pbtn(cls, key, label, fn) {
        const d = document.createElement('div'); d.className = 'pi'; d.tabIndex = 0;
        d.innerHTML = `<div class="pbtn ${cls}">${window.XPI ? XPI.img(key, 32) : ''}</div><span>${label}</span>`;
        d.onclick = fn; d.onkeydown = e => { if (e.key === 'Enter') fn(); };
        return d;
    }
    function panel(title, items) {
        closeOverlay();
        const b = document.createElement('div'); b.className = 'xp-power-back';
        b.innerHTML = `<div class="xp-power"><div class="ph"><b>${title}</b><span>Windows<b style="color:#ff9a00">xp</b></span></div><div class="pb"></div><div class="pf"></div></div>`;
        items.forEach(i => b.querySelector('.pb').appendChild(i));
        const c = document.createElement('button'); c.className = 'xp-btn'; c.textContent = 'Cancel'; c.onclick = closeOverlay;
        b.querySelector('.pf').appendChild(c);
        b.addEventListener('mousedown', e => { if (e.target === b) closeOverlay(); });
        document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { closeOverlay(); document.removeEventListener('keydown', esc); } });
        document.body.appendChild(b); overlay = b;
        // XP dims the desktop behind the dialog
        b.style.backdropFilter = 'grayscale(1)';
    }

    function hibernate() { runShutdown('Windows is saving your session...', 'shutdown', () => { const o = fullScreen('<div>Hibernating complete.</div><button class="pwr">Power on</button>', '', 'xp-poweroff'); o.querySelector('.pwr').onclick = () => { try { sessionStorage.setItem('vxp.poweron', '1'); } catch (e) { } location.reload(); }; }); }
    function turnOffDialog() {
        const sb = pbtn('p-standby', 'sys-standby', 'Stand By', standBy);
        // XP: holding Shift turns Stand By into Hibernate
        const swap = on => { sb.querySelector('span').textContent = on ? 'Hibernate' : 'Stand By'; sb.querySelector('.pbtn').innerHTML = XPI.img(on ? 'sys-hibernate' : 'sys-standby', 32); sb.onclick = on ? hibernate : standBy; };
        const kd = e => { if (e.key === 'Shift') swap(true); }, ku = e => { if (e.key === 'Shift') swap(false); };
        document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
        panel('Turn off computer', [
            sb,
            pbtn('p-off', 'sys-shutdown', 'Turn Off', turnOff),
            pbtn('p-restart', 'sys-restart', 'Restart', restart)
        ]);
    }
    function logOffDialog() {
        panel('Log Off Windows', [
            pbtn('p-switch', 'sys-switch-user', 'Switch User', switchUser),
            pbtn('p-logoff', 'sys-logoff', 'Log Off', logOff)
        ]);
    }

    function fullScreen(html, cls, id) {
        const d = document.createElement('div'); if (cls) d.className = cls; if (id) d.id = id; d.innerHTML = html;
        document.body.appendChild(d); return d;
    }

    function standBy() {
        closeOverlay();
        const s = fullScreen('<div>The computer is on Stand By.<br><small style="color:#888;font-size:12px">Click or press any key to resume.</small></div>', '', 'xp-poweroff');
        s.style.color = '#222';
        const wake = () => { s.remove(); document.removeEventListener('keydown', wake); XPSound.play('startup'); };
        setTimeout(() => { s.addEventListener('click', wake); document.addEventListener('keydown', wake); }, 400);
    }

    function runShutdown(label, sound, then) {
        closeOverlay();
        if (window.XPWM) XPWM.list().slice().forEach(r => XPWM.close(r.id));   // close apps (their cleanups run)
        XPSound.play(sound);
        const s = fullScreen(label, 'xp-shutting');
        setTimeout(() => { s.classList.add('fadeout'); setTimeout(() => { s.remove(); then(); }, 650); }, 2600);
    }

    function turnOff() {
        runShutdown('Windows is shutting down...', 'shutdown', () => {
            const o = fullScreen('<div>It is now safe to turn off<br>your computer.</div><button class="pwr">Power on</button>', '', 'xp-poweroff');
            o.querySelector('.pwr').onclick = () => { try { sessionStorage.setItem('vxp.poweron', '1'); } catch (e) { } location.reload(); };
        });
    }
    function restart() {
        runShutdown('Windows is restarting...', 'shutdown', () => { try { sessionStorage.setItem('vxp.restart', '1'); } catch (e) { } location.reload(); });
    }

    function toLogin() {
        const dsk = $('desktop'); if (dsk) dsk.classList.add('hidden');
        const bal = $('xp-balloon'); if (bal) bal.remove();
        const L = $('login-screen'); if (L) L.classList.remove('hidden');
        const st = $('start-menu'); if (st) st.classList.add('hidden');
    }
    function logOff() {
        closeOverlay();
        XPSound.play('logoff');
        if (window.XPWM) XPWM.list().slice().forEach(r => XPWM.close(r.id));
        const s = fullScreen('Logging off...', 'xp-shutting');
        setTimeout(() => { s.remove(); toLogin(); }, 1500);     // all data lives in IndexedDB/localStorage, so it persists
    }
    function switchUser() {
        closeOverlay();
        XPSound.play('logoff');
        toLogin();                                               // programs keep running, as in XP's Fast User Switching
    }

    // after a Restart / Power on the normal boot sequence in script.js runs again (boot -> login)
    try { sessionStorage.removeItem('vxp.restart'); sessionStorage.removeItem('vxp.poweron'); } catch (e) { }

    window.XPPower = { hibernate, turnOffDialog, logOffDialog, standBy, turnOff, restart, logOff, switchUser };
    window.triggerShutdown = turnOffDialog;      // overrides the old duplicates; login-screen button uses this too
})();
