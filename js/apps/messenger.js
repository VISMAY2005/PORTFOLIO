/* messenger.js — Windows Messenger with an AI contact ("Vismay Assistant").
   AI modes (Tools > Options):
     • Built-in assistant  - works offline, answers ONLY from the portfolio data on this site (about, skills, software, technologies,
                             experience, achievements, projects, links). No account, no key, nothing is sent anywhere.
     • Online AI           - any OpenAI-compatible chat endpoint (Groq, OpenRouter, a local Ollama ...). You type your own endpoint/model/key in
                             Options; they are stored in this browser's localStorage only and are NEVER part of the site's files.
   For a public site do not hard-code a key: put a small proxy of your own in front of the model and paste its URL as the endpoint. */
(function () {
    'use strict';
    const H = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const KEY = 'vxp.messenger';
    const PRESETS = { groq: ['Groq', 'https://api.groq.com/openai/v1/chat/completions', 'llama-3.1-8b-instant'], openrouter: ['OpenRouter', 'https://openrouter.ai/api/v1/chat/completions', 'meta-llama/llama-3.1-8b-instruct:free'], ollama: ['Ollama (this computer)', 'http://localhost:11434/v1/chat/completions', 'llama3.2'], custom: ['Custom endpoint', '', ''] };
    const load = () => { try { return Object.assign({ mode: 'builtin', preset: 'groq', endpoint: '', model: '', key: '', name: '' }, JSON.parse(localStorage.getItem(KEY))); } catch (e) { return { mode: 'builtin', preset: 'groq', endpoint: '', model: '', key: '', name: '' }; } };
    const save = c => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { } };

    /* ---------- facts the assistant may use (all from the site's own data) ---------- */
    function facts() {
        const P = (typeof XP_PROFILES !== 'undefined' ? XP_PROFILES : {}), A = P.about || {}, L = P.linkedin || {}, ach = window.ACHIEVEMENTS || [], pr = (typeof PROJECTS !== 'undefined' ? PROJECTS : []);
        return {
            name: 'Vismay Rao', headline: L.headline || '', about: (A.paragraphs || []).map(p => p.text),
            skills: (A.skills || []).map(s => s[1]), software: (A.software || []).map(s => s[1]), technologies: (A.technologies || []).map(t => t[0] + ' (' + t[1] + ')'),
            experience: ((L.experience || [])[0] ? (L.experience[0].roles || []).map(r => r.title + ', ' + (r.duration || '') + ' at ' + L.experience[0].company + ' - ' + (r.description || '')) : []),
            achievements: ach.map(a => ({ title: a.title, type: a.type, kind: a.kind, description: a.description, date: a.dateLabel, collaborators: a.collaborators || [], institution: a.institution, result: a.achievement })),
            projects: pr.map(p => ({ title: p.title, description: (p.description || p.brief || '').slice(0, 220), github: p.url, demo: p.demo })),
            links: { linkedin: 'https://www.linkedin.com/in/vismay-rao-bn-22ba78376/', github: 'https://github.com/VISMAY2005', instagram: 'https://www.instagram.com/vismay._.1431/', email: L.contactEmail || '' }
        };
    }
    function localAnswer(q) {
        const F = facts(), t = q.toLowerCase(), has = (...w) => w.some(x => t.includes(x)), list = a => a.join(', ');
        if (/^(hi|hello|hey|hola|yo)\b/.test(t)) return 'Hello! I\'m the portfolio assistant. Ask me about Vismay\'s skills, projects, achievements, experience or how to get in touch.';
        if (has('achiev', 'award', 'prize', 'won', 'paper', 'conference', 'certificate', 'competition')) return 'Here is what is listed:\n' + F.achievements.map(a => '• ' + a.title + (a.type === 'award' ? ' (individual award' + (a.result ? ': ' + a.result : '') + ')' : ' (collaborative' + (a.collaborators.length ? ' with ' + list(a.collaborators) : '') + ')') + (a.date ? ', ' + a.date : '')).join('\n');
        if (has('photograph', 'photo', 'camera')) return 'Photography is one of Vismay\'s creative interests: he secured second prize in a photography competition at his college, and the My Photography app on this desktop shows his photographs.';
        if (has('project', 'built', 'build', 'made', 'github repo')) return F.projects.length ? 'Projects include:\n' + F.projects.slice(0, 8).map(p => '• ' + p.title).join('\n') + '\nOpen "My Projects" on the desktop for details and links.' : 'Open "My Projects" on the desktop to see the projects.';
        if (has('technolog', 'framework', 'librar', 'tensorflow', 'react', 'opencv')) return 'Technologies: ' + list(F.technologies) + '.';
        if (has('software', 'tool', 'ide', 'editor')) return 'Software he uses: ' + list(F.software) + '.';
        if (has('skill', 'good at', 'know', 'expert', 'language', 'python', 'java')) return 'Skills: ' + list(F.skills) + '.';
        if (has('experience', 'job', 'work', 'instructor', 'teach', 'workshop', 'trainer', 'career')) return F.experience.length ? 'Experience:\n• ' + F.experience.join('\n• ') : 'He works as a Lead Instructor, teaching technology workshops.';
        if (has('contact', 'email', 'reach', 'hire', 'linkedin', 'github', 'instagram', 'link', 'social')) return 'You can reach him here:\n• LinkedIn: ' + F.links.linkedin + '\n• GitHub: ' + F.links.github + '\n• Instagram: ' + F.links.instagram + (F.links.email ? '\n• Email: ' + F.links.email : '');
        if (has('resume', 'cv')) return 'Double-click Resume.pdf on the desktop (or My Resume in About Me) to open the resume.';
        if (has('who', 'about', 'tell me', 'introduce', 'yourself', 'vismay')) return F.about.slice(0, 2).join('\n\n');
        if (has('thank')) return 'You\'re welcome!';
        return 'I can only answer from what is on this portfolio. Try asking about: skills, software, technologies, experience, achievements, projects, photography, or contact details.';
    }
    async function onlineAnswer(cfg, history) {
        const url = cfg.endpoint || PRESETS[cfg.preset][1], model = cfg.model || PRESETS[cfg.preset][2];
        if (!url) throw new Error('No endpoint is set. Choose Tools > Options.');
        const sys = 'You are the assistant inside Vismay Rao\'s Windows XP style portfolio website. Answer visitors\' questions about Vismay using ONLY the JSON facts below. If something is not in the facts, say you do not know. Never invent achievements, awards, jobs or dates. Collaborative items must be described as collaborative. Keep answers short.\nFACTS: ' + JSON.stringify(facts());
        const headers = { 'Content-Type': 'application/json' }; if (cfg.key) headers.Authorization = 'Bearer ' + cfg.key;
        const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify({ model, max_tokens: 450, temperature: 0.3, messages: [{ role: 'system', content: sys }].concat(history.slice(-10)) }) });
        if (!r.ok) throw new Error('The AI service answered ' + r.status + (r.status === 401 ? ' (check the API key)' : '') + '.');
        const j = await r.json(); const m = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
        if (!m) throw new Error('The AI service returned no answer.'); return m.trim();
    }
    window.XPAI = { localAnswer, onlineAnswer, facts };

    function mount(root, ctx) {
        let cfg = load(), view = 'list', log = [], history = [], busy = false;
        const me = () => cfg.name || XPSettings.get('userName') || 'Vismay Rao BN';
        const modeText = () => cfg.mode === 'online' ? 'Online AI: ' + (PRESETS[cfg.preset][0]) : 'Built-in assistant (offline)';
        function list() {
            view = 'list'; ctx.setTitle('Windows Messenger');
            root.innerHTML = `<div class="mg"><div class="mg-menu"><span data-m="file">File</span><span data-m="tools">Tools</span><span data-m="help">Help</span></div><div class="mg-me">${XPI.img('messenger', 32)}<div><b>${H(me())}</b><br><small>(Online)</small></div></div><div class="mg-lst"><div class="mg-grp">&#9660; Online (1)</div><div class="mg-ct" data-c="bot"><span class="mg-dot"></span>Vismay Assistant (AI)</div><div class="mg-grp">&#9658; Offline (0)</div></div><div class="mg-st">${H(modeText())}<br><small>Double-click a contact to chat</small></div></div>`;
            wire();
        }
        function chat() {
            view = 'chat'; ctx.setTitle('Vismay Assistant (AI) - Conversation');
            root.innerHTML = `<div class="mg"><div class="mg-menu"><span data-m="file">File</span><span data-m="tools">Tools</span><span data-m="help">Help</span></div><div class="mg-to">To: <b>Vismay Assistant (AI)</b> <small>&lt;${H(modeText())}&gt;</small></div><div class="mg-log"></div><div class="mg-typing">&nbsp;</div><div class="mg-in"><textarea rows="3" placeholder="Type your message here..." maxlength="600"></textarea><div class="mg-bt"><button class="xp-btn def send">Send</button><button class="xp-btn back">Contacts</button></div></div></div>`;
            wire(); redraw();
            const ta = root.querySelector('textarea'); ta.focus();
            ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
            root.querySelector('.send').onclick = send; root.querySelector('.back').onclick = list;
            if (!log.length) { add('bot', 'Hi! I\'m Vismay\'s portfolio assistant. Ask me about his skills, projects, achievements, experience or contact details.'); }
        }
        function redraw() { const l = root.querySelector('.mg-log'); if (!l) return; l.innerHTML = log.map(m => m.sys ? `<div class="mg-sys">${H(m.t)}</div>` : `<div class="mg-m"><span class="mg-w ${m.who}">${m.who === 'me' ? H(me()) : 'Vismay Assistant (AI)'} says:</span><div>${H(m.t).replace(/\n/g, '<br>')}</div></div>`).join(''); l.scrollTop = l.scrollHeight; }
        function add(who, t, sys) { log.push({ who, t, sys }); redraw(); if (!sys) XPSound.play(who === 'me' ? 'msg-in' : 'msg-new'); }
        async function send() {
            const ta = root.querySelector('textarea'), q = ta.value.trim(); if (!q || busy) return; ta.value = ''; add('me', q); history.push({ role: 'user', content: q });
            busy = true; const ty = root.querySelector('.mg-typing'); ty.textContent = 'Vismay Assistant (AI) is typing a message...';
            let a;
            try { a = cfg.mode === 'online' ? await onlineAnswer(cfg, history) : (await new Promise(r => setTimeout(r, 450 + Math.random() * 500)), localAnswer(q)); }
            catch (e) { add('bot', 'I could not reach the AI service (' + (e.message || e) + ') so I will answer from the built-in knowledge:', true); a = localAnswer(q); }
            history.push({ role: 'assistant', content: a }); busy = false; if (root.isConnected) { const t2 = root.querySelector('.mg-typing'); if (t2) t2.innerHTML = '&nbsp;'; add('bot', a); }
        }
        function options() {
            const d = document.createElement('div'); d.className = 'mg-opt';
            d.innerHTML = `<div class="mg-ob"><b>Options &mdash; AI</b><label><input type="radio" name="m" value="builtin" ${cfg.mode === 'builtin' ? 'checked' : ''}> Built-in assistant (offline, answers from this portfolio only)</label><label><input type="radio" name="m" value="online" ${cfg.mode === 'online' ? 'checked' : ''}> Online AI (OpenAI-compatible endpoint)</label>
              <div class="mg-of"><label>Service <select class="pr">${Object.keys(PRESETS).map(k => `<option value="${k}" ${cfg.preset === k ? 'selected' : ''}>${PRESETS[k][0]}</option>`).join('')}</select></label><label>Endpoint <input class="ep" value="${H(cfg.endpoint)}" placeholder="${H(PRESETS[cfg.preset][1])}"></label><label>Model <input class="md" value="${H(cfg.model)}" placeholder="${H(PRESETS[cfg.preset][2])}"></label><label>API key <input class="ky" type="password" value="${H(cfg.key)}" placeholder="stored only in this browser"></label></div>
              <small>Your key is saved in this browser's localStorage and never leaves it except in requests to the endpoint you chose. Do not publish a site with a key inside it.</small><div class="mg-ob-b"><button class="xp-btn def ok">OK</button><button class="xp-btn cn">Cancel</button></div></div>`;
            root.appendChild(d);
            d.querySelector('.pr').onchange = e => { d.querySelector('.ep').placeholder = PRESETS[e.target.value][1]; d.querySelector('.md').placeholder = PRESETS[e.target.value][2]; };
            d.querySelector('.cn').onclick = () => d.remove();
            d.querySelector('.ok').onclick = () => { cfg.mode = d.querySelector('input[name=m]:checked').value; cfg.preset = d.querySelector('.pr').value; cfg.endpoint = d.querySelector('.ep').value.trim(); cfg.model = d.querySelector('.md').value.trim(); cfg.key = d.querySelector('.ky').value.trim(); save(cfg); d.remove(); if (view === 'chat') { log.push({ sys: true, t: 'AI mode changed to: ' + modeText() }); chat(); } else list(); };
        }
        function wire() {
            const M = { file: [{ label: 'Sign Out', action: () => ctx.close() }, { label: 'Close', action: () => ctx.close() }], tools: [{ label: 'Options...', action: options }, { label: 'Clear conversation', action: () => { log = []; history = []; if (view === 'chat') chat(); } }], help: [{ label: 'About Windows Messenger', action: () => XPDialog.alert('Windows Messenger (Vismay XP simulation).\nThe contact is an AI assistant that answers about this portfolio.', 'About') }] };
            root.querySelector('.mg-menu').addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (m) { const r = m.getBoundingClientRect(); XPMenu.show(r.left, r.bottom, M[m.dataset.m]); } });
            const c = root.querySelector('.mg-ct'); if (c) c.ondblclick = chat;
        }
        list(); if (ctx.opts && ctx.opts.chat) chat();
        root._mg = { send: q => { if (view !== 'chat') chat(); root.querySelector('textarea').value = q; return send(); }, get log() { return log; } };
    }
    XPApps.register('messenger', { title: 'Windows Messenger', icon: 'messenger', width: 340, height: 520, singleton: true, mount });
})();
