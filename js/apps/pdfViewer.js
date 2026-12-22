/* pdfViewer.js — PDF viewer (uses the browser's built-in PDF engine). Registered as 'pdf' and as the 'resume' app. */
(function () {
    'use strict';
    function mount(root, ctx) {
        const o = ctx.opts; let zoom = 100;
        const path = o.path || XPFS.MY_DOCS + '\\Resume.pdf';
        root.innerHTML = `<div class="pdf"><div class="pdf-tb"><span class="mn">File&nbsp;&nbsp;View&nbsp;&nbsp;Help</span><i></i><button data-a="zout">Zoom -</button><span class="zl">100%</span><button data-a="zin">Zoom +</button><i></i><button data-a="save">Save</button><button data-a="print">Print</button><i></i><button data-a="contact">Contact Me</button></div><div class="pdf-body"><div class="pdf-msg">Loading document...</div><iframe class="pdf-fr" title="PDF"></iframe></div></div>`;
        const fr = root.querySelector('.pdf-fr'), msg = root.querySelector('.pdf-msg'), zl = root.querySelector('.zl');
        let src = '';
        function setZoom(z) { zoom = Math.max(50, Math.min(400, z)); zl.textContent = zoom + '%'; fr.src = src + '#zoom=' + zoom + '&toolbar=0'; }
        root.addEventListener('click', e => {
            const b = e.target.closest('button[data-a]'); if (!b) return; const a = b.dataset.a;
            if (a === 'zin') setZoom(zoom + 25); else if (a === 'zout') setZoom(zoom - 25);
            else if (a === 'save') { const l = document.createElement('a'); l.href = src; l.download = XPFS.basename(path); document.body.appendChild(l); l.click(); l.remove(); }
            else if (a === 'print') { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (er) { window.open(src, '_blank'); } }
            else if (a === 'contact') XPApps.open('contact');
        });
        fr.addEventListener('load', () => { msg.hidden = true; });
        ctx.onClose(() => { fr.removeAttribute('src'); });
        XPFS.init().then(() => { const n = XPFS.get(path); if (!n) { msg.textContent = 'The file could not be found: ' + path; return; } src = XPFS.urlOf(path); ctx.setTitle(n.name + ' - Adobe Reader'); setZoom(100); });
    }
    XPApps.register('pdf', { title: 'Adobe Reader', icon: 'pdf-viewer', width: 820, height: 600, mount });
    XPApps.register('resume', { title: 'My Resume', icon: 'app-resume', width: 820, height: 600, mount });
})();
