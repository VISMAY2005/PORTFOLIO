/* xpsound.js — one sound system with persistent volume/mute and per-event toggles.
   Drop authentic XP-era files into assets/sounds/xp/ using the names below (mp3 or wav).
   Missing files are skipped silently; the repo's existing startup/shutdown/click/restart still work. */
(function () {
    'use strict';
    const KEY = 'vxp.sound';
    const FILES = {
        startup: ['./assets/sounds/startup.mp3'], shutdown: ['./assets/sounds/shutdown.mp3'], restart: ['./assets/sounds/restart.mp3'],
        click: ['./assets/sounds/click.mp3'],
        logon: ['./assets/sounds/xp/logon.mp3', './assets/sounds/xp/logon.wav'], logoff: ['./assets/sounds/xp/logoff.mp3', './assets/sounds/xp/logoff.wav'],
        error: ['./assets/sounds/xp/error.mp3', './assets/sounds/xp/error.wav'], warning: ['./assets/sounds/xp/exclamation.mp3', './assets/sounds/xp/exclamation.wav'],
        info: ['./assets/sounds/xp/asterisk.mp3', './assets/sounds/xp/asterisk.wav'], notify: ['./assets/sounds/xp/notify.mp3', './assets/sounds/xp/notify.wav'],
        'device-connect': ['./assets/sounds/xp/device-connect.mp3'], 'device-disconnect': ['./assets/sounds/xp/device-disconnect.mp3'],
        menu: ['./assets/sounds/xp/menu-command.mp3', './assets/sounds/xp/menu-command.wav'], recycle: ['./assets/sounds/xp/recycle.mp3', './assets/sounds/xp/recycle.wav'],
        win: ['./assets/sounds/xp/tada.mp3', './assets/sounds/xp/tada.wav'], lose: ['./assets/sounds/xp/critical-stop.mp3', './assets/sounds/xp/critical-stop.wav'],
        card: ['./assets/sounds/xp/card.mp3'], minimize: ['./assets/sounds/xp/minimize.mp3', './assets/sounds/xp/minimize.wav'], maximize: ['./assets/sounds/xp/maximize.mp3', './assets/sounds/xp/maximize.wav'],
        restore: ['./assets/sounds/xp/restore-up.mp3', './assets/sounds/xp/restore-up.wav'], navstart: ['./assets/sounds/xp/start.mp3', './assets/sounds/xp/start.wav'], balloon: ['./assets/sounds/xp/balloon.mp3', './assets/sounds/xp/balloon.wav'],
        'msg-in': ['./assets/sounds/xp/type.mp3', './assets/sounds/xp/type.wav'], 'msg-new': ['./assets/sounds/xp/newalert.mp3', './assets/sounds/xp/newalert.wav'], print: ['./assets/sounds/xp/print-complete.mp3']
    };
    /* Sound files are only requested when they really exist (the media manifest lists assets/sounds/**), so a missing file never shows up
       as a 404 in the console. Events without a file use a small built-in synthesized tone instead. These tones are NOT the original
       Microsoft sounds: put authentic files into assets/sounds/xp/ under the names above and they are used automatically. */
    const have = () => { const M = window.MEDIA_MANIFEST; return M && Array.isArray(M.sounds) ? new Set(M.sounds.map(x => './assets/sounds/' + x)) : null; };
    const TONES = {
        error: [[220, .12, 'square'], [165, .22, 'square']], warning: [[392, .18, 'triangle']], info: [[880, .12, 'sine'], [1175, .22, 'sine']], notify: [[784, .1, 'sine'], [988, .18, 'sine']],
        win: [[523, .1, 'triangle'], [659, .1, 'triangle'], [784, .1, 'triangle'], [1047, .35, 'triangle']], lose: [[330, .18, 'sawtooth'], [262, .18, 'sawtooth'], [196, .4, 'sawtooth']],
        card: [[1200, .03, 'square']], menu: [[1500, .02, 'square']], recycle: [[300, .05, 'sawtooth'], [200, .08, 'sawtooth']], balloon: [[1046, .08, 'sine'], [1318, .16, 'sine']],
        minimize: [[600, .05, 'sine'], [420, .07, 'sine']], maximize: [[420, .05, 'sine'], [600, .07, 'sine']], restore: [[500, .06, 'sine']], 'msg-in': [[1000, .04, 'square']], 'msg-new': [[880, .08, 'sine'], [1100, .08, 'sine'], [1320, .18, 'sine']], print: [[700, .06, 'square'], [700, .06, 'square']], navstart: [[1100, .03, 'square']]
    };
    let ac = null;
    const FILE_ONLY = new Set(['minimize', 'maximize', 'restore', 'navstart', 'menu', 'card', 'msg-in']);       // frequent events: only played when a real sound file exists
    function tone(name) {
        const seq = TONES[name]; if (!seq || FILE_ONLY.has(name)) return; try {
            ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
            let t = ac.currentTime; seq.forEach(n => { const o = ac.createOscillator(), g = ac.createGain(); o.type = n[2]; o.frequency.value = n[0]; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, cfg.volume * .25), t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + n[1]); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + n[1] + .02); t += n[1] * .9; });
        } catch (e) { }
    }
    let cfg = { volume: 0.8, muted: false, events: {} };
    try { Object.assign(cfg, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
    const missing = {};
    function save() { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { } }
    function play(name) {
        if (cfg.muted || cfg.events[name] === false) return;
        let list = FILES[name]; const H = have(); if (list && H) list = list.filter(f => H.has(f));
        if (!list || !list.length) return tone(name);
        if (missing[name] === list.length) return tone(name);
        const tryAt = i => {
            if (i >= list.length) { missing[name] = list.length; return tone(name); }
            const a = new Audio(list[i]); a.volume = cfg.volume;
            a.addEventListener('error', () => tryAt(i + 1), { once: true });
            a.play().catch(() => { });
        };
        tryAt(0);
    }
    function apply() {   // keep the legacy <audio> elements in index.html in sync
        document.querySelectorAll('audio').forEach(a => { a.volume = cfg.volume; a.muted = cfg.muted; });
    }
    window.XPSound = {
        play, FILES,
        get volume() { return cfg.volume; }, set volume(v) { cfg.volume = Math.max(0, Math.min(1, +v)); save(); apply(); },
        get muted() { return cfg.muted; }, set muted(m) { cfg.muted = !!m; save(); apply(); },
        eventEnabled: n => cfg.events[n] !== false, setEvent: (n, on) => { cfg.events[n] = !!on; save(); }
    };
    document.addEventListener('DOMContentLoaded', apply);
    // route the legacy playSound() through the same volume/mute settings
    window.playSound = function (n) { if (cfg.muted) return; const a = document.getElementById('sound-' + n); if (a) { a.volume = cfg.volume; a.currentTime = 0; a.play().catch(() => { }); } else play(n); };
})();
