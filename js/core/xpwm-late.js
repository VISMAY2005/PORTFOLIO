/* xpwm-late.js — runs AFTER script.js. script.js declares its own minimize/maximize/close/drag/
   addToTaskbar/playSound as global functions, which would overwrite the shared ones, so the shared
   implementations are re-applied here. Remove the old copies from script.js once everything is migrated. */
(function () {
    'use strict';
    window.minimizeWindow = XPWM.minimize;
    window.maximizeWindow = XPWM.maximize;
    window.closeWindow = XPWM.close;
    window.dragWindow = XPWM.drag;
    window.addToTaskbar = function (id, title, app) { XPWM_addTaskbar(id, title, app); };
    try { WINDOW_CONTROL_ICONS.minimize = XPWM.icons.minimize; WINDOW_CONTROL_ICONS.maximize = XPWM.icons.maximize; WINDOW_CONTROL_ICONS.close = XPWM.icons.close; } catch (e) { }
    window.updateClock = function () { const c = document.getElementById('clock'); if (c) c.textContent = XPSettings.fmtClock(); };
    try { BALLOON_CONFIG.icon = XPI.get('dialog-info'); } catch (e) { }
    // volume / mute settings apply to the legacy playSound() callers too
    window.playSound = function (n) {
        if (XPSound.muted) return;
        const a = document.getElementById('sound-' + n);
        if (a) { a.volume = XPSound.volume; a.currentTime = 0; a.play().catch(() => { }); } else XPSound.play(n);
    };
})();
