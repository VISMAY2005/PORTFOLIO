/* portfolioApps.js — My Achievements and My Workshops (data from data/achievements-data.js) */
(function () {
    'use strict';
    const H = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const openExt = u => window.open(u, '_blank', 'noopener');
    // How an entry is presented. Research presentations and innovation projects are collaborative work and are
    // labelled as such; only `type: 'award'` entries are shown as individual awards.
    const TYPES = {
        research: { badge: 'Collaborative research presentation', cls: 'research', icon: '\uD83D\uDCC4' },
        innovation: { badge: 'Collaborative innovation project', cls: 'innovation', icon: '\uD83D\uDCA1' },
        award: { badge: 'Individual award', cls: 'award', icon: '\uD83C\uDFC6' }
    };
    function achievements(root, ctx) {
        const list = window.ACHIEVEMENTS || [];
        const typeOf = a => TYPES[a.type] || (a.collaborators && a.collaborators.length ? TYPES.innovation : TYPES.award);
        function card(a) {
            const T = typeOf(a), collab = a.collaborators || [], extra = (window.XPMedia && XPMedia.forAchievement) ? XPMedia.forAchievement(a.id) : { certificates: [], photos: [] };
            const photos = [].concat(a.image ? [{ url: a.image, title: a.title }] : [], extra.photos.map(i => ({ url: i.url, title: i.title })));
            const certs = [].concat(a.certificate ? [{ url: a.certificate, title: a.title + ' - certificate' }] : [], extra.certificates.map(i => ({ url: i.url, title: i.title })));
            const rows = [
                a.achievement ? ['Achievement', '<b>' + H(a.achievement) + '</b>'] : null,
                a.institution ? ['Institution', H(a.institution)] : null,
                collab.length ? [collab.length > 1 ? 'Collaborators' : 'Collaborator', H(collab.join(', ')) + ' <span class="pf-w">(with Vismay)</span>'] : null,
                a.dateLabel ? ['Date', H(a.dateLabel)] : null,
                a.source && a.source.url ? ['Source', '<a data-u="' + H(a.source.url) + '">' + H(a.source.name || a.source.url) + '</a>'] : null
            ].filter(Boolean);
            return `<div class="pf-card pf-${T.cls}" data-id="${H(a.id)}"><div class="pf-top"><span class="pf-badge ${T.cls}">${T.icon} ${H(T.badge)}</span></div>
                <div class="pf-t">${H(a.title)}</div><div class="pf-k">${H(a.kind || '')}${a.dateLabel ? ' &middot; ' + H(a.dateLabel) : ''}</div>
                <p>${H(a.description)}</p>
                ${rows.length ? '<table>' + rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('') + '</table>' : ''}
                ${photos.length ? `<div class="pf-pics" data-set="photos">${photos.map((p, i) => `<img class="pf-thumb" loading="lazy" src="${H(p.url)}" alt="${H(p.title)}" data-lb="photos" data-i="${i}">`).join('')}</div>` : ''}
                ${certs.length ? `<div class="pf-certs"><span>Certificate${certs.length > 1 ? 's' : ''}:</span> ${certs.map((c, i) => `<a data-lb="certs" data-i="${i}">View certificate${certs.length > 1 ? ' ' + (i + 1) : ''}</a>`).join(' &middot; ')}</div>` : ''}</div>`;
        }
        const groups = [['research', 'Research presentations'], ['innovation', 'Innovation projects'], ['award', 'Individual awards']];
        const sets = {};                       // card id -> { photos: [...], certs: [...] } for the lightbox
        list.forEach(a => { const ex = (window.XPMedia && XPMedia.forAchievement) ? XPMedia.forAchievement(a.id) : { certificates: [], photos: [] }; sets[a.id] = { photos: [].concat(a.image ? [{ url: a.image, title: a.title }] : [], ex.photos.map(i => ({ url: i.url, title: i.title }))), certs: [].concat(a.certificate ? [{ url: a.certificate, title: a.title + ' - certificate' }] : [], ex.certificates.map(i => ({ url: i.url, title: i.title }))) }; });
        root.innerHTML = `<div class="pf"><div class="pf-h">My Achievements</div><div class="pf-b">${list.length ? groups.map(g => { const items = list.filter(a => (typeOf(a) === TYPES[g[0]])); return items.length ? `<div class="pf-grp">${g[1]}</div>` + items.map(card).join('') : ''; }).join('') : '<p>No achievements listed yet.</p>'}</div></div>`;
        root.addEventListener('click', e => {
            const u = e.target.closest('[data-u]'); if (u) { openExt(u.dataset.u); return; }
            const lb = e.target.closest('[data-lb]'); if (lb) { const id = lb.closest('.pf-card').dataset.id, set = sets[id][lb.dataset.lb === 'certs' ? 'certs' : 'photos']; if (window.XPLightbox) XPLightbox.open(set.map(x => ({ url: x.url, title: x.title, sub: 'My Achievements' })), +lb.dataset.i, root); else openExt(set[+lb.dataset.i].url); }
        });
    }
    function workshops(root, ctx) {
        const W = window.WORKSHOPS || [], M = window.MEDIA_SOURCES || [], P = (typeof XP_PROFILES !== 'undefined' && XP_PROFILES.linkedin) || null;
        const exp = P && P.experience ? P.experience.slice(0, 3) : [];
        root.innerHTML = `<div class="pf"><div class="pf-h">My Workshops</div><div class="pf-b">
            <div class="pf-card"><div class="pf-t">Instructor experience</div>${P ? `<p>${H(P.headline)}</p>` : ''}${exp.map(x => `<p><b>${H(x.company || '')}</b>${x.type ? ' &middot; ' + H(x.type) : ''}${x.location ? ' &middot; ' + H(x.location) : ''}</p>` + (x.roles || []).map(r => `<p><b>${H(r.title)}</b>${r.duration ? ' &middot; ' + H(r.duration) : ''}${r.description ? '<br>' + H(r.description) : ''}</p>`).join('')).join('')}</div>
            ${W.map(w => `<div class="pf-card"><div class="pf-t">${H(w.title)}</div><div class="pf-k">${H(w.institution)}</div><p>${H(w.description)}</p><p class="pf-s">Source: ${H(w.source)}</p><button class="xp-btn" data-u="${H(w.url)}">Open original video</button>${w.embed ? `<div class="pf-n">Embedded preview (if allowed by Facebook):</div><iframe class="pf-fr" loading="lazy" src="${H(w.embed)}" allowfullscreen></iframe>` : ''}</div>`).join('')}
            ${M.map(m => `<div class="pf-card"><div class="pf-t">${H(m.title)}</div><p>${H(m.description)}</p><p class="pf-s">Source: ${H(m.source)}</p><button class="xp-btn" data-u="${H(m.url)}">Open original post</button>${m.embed ? `<iframe class="pf-fr" loading="lazy" src="${H(m.embed)}"></iframe>` : ''}</div>`).join('')}
            <div class="pf-card"><div class="pf-t">Workshop photographs</div><p>Photographs are in <b>My Pictures\\Workshops</b>.</p><button class="xp-btn" data-folder="1">Open folder</button></div></div></div>`;
        root.addEventListener('click', e => { const u = e.target.closest('[data-u]'); if (u) openExt(u.dataset.u); if (e.target.closest('[data-folder]')) XPApps.open('explorer', { path: XPFS.MY_PICS + '\\Workshops', view: 'thumbs' }); });
    }
    XPApps.register('achievements', { title: 'My Achievements', icon: 'app-achievements', width: 640, height: 520, singleton: true, mount: achievements });
    XPApps.register('workshops', { title: 'My Workshops', icon: 'app-workshops', width: 680, height: 560, singleton: true, mount: workshops });
})();
