/* mediaPlayer.js — Windows Media Player: audio + video from the virtual filesystem (My Music / My Videos), playlist, seek, volume */
(function () {
    'use strict';
    const MEDIA = /\.(mp3|wav|ogg|m4a|mp4|webm|avi|mov)$/i, fmt = s => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';
    function mount(root, ctx) {
        let list = [], idx = -1, shuffle = false;
        root.innerHTML = `<div class="wm"><div class="wm-menu"><span data-m="file">File</span><span data-m="play">Play</span><span data-m="help">Help</span></div><div class="wm-main"><div class="wm-stage"><video class="wm-v" playsinline></video><div class="wm-msg">Windows Media Player<br><small>Loading playlist...</small></div></div><div class="wm-list"><div class="wm-lh">Now Playing</div><div class="wm-items"></div></div></div><div class="wm-seek"><input type="range" class="sk" min="0" max="1000" value="0"><span class="tm">0:00 / 0:00</span></div><div class="wm-ctl"><button data-a="play">Play</button><button data-a="stop">Stop</button><button data-a="prev">Prev</button><button data-a="next">Next</button><button data-a="shuf">Shuffle: off</button><span class="sp"></span><label>Volume <input type="range" class="vl" min="0" max="100" value="${Math.round(XPSound.volume * 100)}"></label></div><div class="wm-st">Ready</div></div>`;
        const v = root.querySelector('.wm-v'), msg = root.querySelector('.wm-msg'), items = root.querySelector('.wm-items'), sk = root.querySelector('.sk'), tm = root.querySelector('.tm'), st = root.querySelector('.wm-st'), pb = root.querySelector('[data-a=play]');
        v.volume = XPSound.volume;
        const isVideo = p => /\.(mp4|webm|mov|avi)$/i.test(p);
        const title = p => XPFS.basename(p).replace(/\.[^.]+$/, '');                 // the file name is the track title
        const idleMsg = () => list.length ? 'Windows Media Player<br><small>' + list.length + (list.length === 1 ? ' track' : ' tracks') + ' in your playlist &mdash; press Play, or double-click a track.</small>' : 'Windows Media Player<br><small>No music found yet.<br>Drag MP3, WAV or OGG files into <b>assets/media/music/</b>, then choose File &gt; Refresh playlist.</small>';
        function renderList() {
            items.innerHTML = '';
            list.forEach((p, i) => {
                const row = document.createElement('div');
                row.className = 'wi' + (i === idx ? ' on' : '');
                row.textContent = (i + 1) + '. ' + title(p);
                row.title = XPFS.basename(p);
                if (XPFS.ext(p) === 'mp3') {
                    row.insertAdjacentHTML('afterbegin', XPI.img(XPI.forFile(p), 16, 'wm-track-icon'));
                }
                row.ondblclick = () => play(i);
                items.appendChild(row);
            });
            root.querySelector('.wm-lh').textContent = 'Playlist (' + list.length + ')';
            if (idx < 0 && !v.src) msg.innerHTML = idleMsg();
        }
        function play(i) { if (!list.length) return; idx = (i + list.length) % list.length; const p = list[idx]; v.src = XPFS.urlOf(p); msg.hidden = isVideo(p) || false; msg.innerHTML = isVideo(p) ? '' : '<b>' + title(p).replace(/</g, '&lt;') + '</b><br><small>Track ' + (idx + 1) + ' of ' + list.length + '</small>'; msg.hidden = isVideo(p); v.style.visibility = isVideo(p) ? '' : 'hidden'; v.play().catch(e => st.textContent = 'Cannot play this file here (unsupported format).'); ctx.setTitle(title(p) + ' - Windows Media Player'); renderList(); }
        v.onerror = () => { st.textContent = 'Error: the file could not be played.'; XPSound.play('error'); };
        v.onplay = () => { pb.textContent = 'Pause'; st.textContent = 'Playing: ' + (list[idx] ? title(list[idx]) : ''); }; v.onpause = () => { pb.textContent = 'Play'; if (!v.ended) st.textContent = 'Paused: ' + (list[idx] ? title(list[idx]) : ''); };
        v.onended = () => { st.textContent = 'Stopped'; if (list.length > 1 || shuffle) play(shuffle ? Math.floor(Math.random() * list.length) : idx + 1); };
        v.ontimeupdate = () => { if (v.duration) sk.value = Math.round(v.currentTime / v.duration * 1000); tm.textContent = fmt(v.currentTime) + ' / ' + fmt(v.duration); };
        sk.oninput = () => { if (v.duration) v.currentTime = sk.value / 1000 * v.duration; };
        root.querySelector('.vl').oninput = e => { v.volume = e.target.value / 100; };
        async function openFile() { const p = await XPExplorer.pick({ mode: 'open', filter: ['mp3', 'wav', 'ogg', 'm4a', 'mp4', 'webm', 'mov', 'avi'], start: XPFS.MY_MUSIC }); if (p) { list.push(p); renderList(); play(list.length - 1); } }
        function folder() { list = []; [XPFS.MY_MUSIC, XPFS.MY_VIDEOS].forEach(d => XPFS.walk(d, n => { if (n.type === 'file' && MEDIA.test(n.name)) list.push(n.path); })); renderList(); }
        root.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; if (a === 'play') { if (idx < 0) play(0); else v.paused ? v.play() : v.pause(); } else if (a === 'stop') { v.pause(); v.currentTime = 0; st.textContent = 'Stopped'; } else if (a === 'next') play(idx + 1); else if (a === 'prev') play(idx - 1); else if (a === 'shuf') { shuffle = !shuffle; b.textContent = 'Shuffle: ' + (shuffle ? 'on' : 'off'); } });
        const M = { file: [{ label: 'Open...', action: openFile }, { label: 'Load My Music and My Videos', action: () => { folder(); if (list.length) play(0); else st.textContent = 'No media files found.'; } }, { label: 'Refresh playlist (find new files)', action: async () => { const was = idx >= 0 && list[idx]; st.textContent = 'Looking for new music...'; await XPMedia.rescan(); folder(); idx = was ? list.indexOf(was) : -1; renderList(); st.textContent = list.length + ' track(s) in the playlist'; } }, '-', { label: 'Exit', action: () => ctx.close() }], play: [{ label: 'Play/Pause', action: () => root.querySelector('[data-a=play]').click() }, { label: 'Stop', action: () => root.querySelector('[data-a=stop]').click() }, { label: 'Next', action: () => play(idx + 1) }, { label: 'Previous', action: () => play(idx - 1) }], help: [{ label: 'About Windows Media Player', action: () => XPDialog.alert('Windows Media Player\nMicrosoft Windows XP (Vismay XP simulation)', 'About') }] };
        root.querySelector('.wm-menu').addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (m) { const r = m.getBoundingClientRect(); XPMenu.show(r.left, r.bottom, M[m.dataset.m]); } });
        ctx.onClose(() => { v.pause(); v.removeAttribute('src'); v.load(); });
        XPFS.init().then(() => { folder(); if (ctx.opts.path) { list = list.filter(x => x !== ctx.opts.path); list.unshift(ctx.opts.path); renderList(); play(0); } });
    }
    XPApps.register('media', { title: 'Windows Media Player', icon: 'media-player', width: 640, height: 460, menu: 'Accessories', mount });
})();
