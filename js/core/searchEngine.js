/* ==========================================================================
   searchEngine.js — Vismay Search ranking (VISMAY XP 2.0)
   Pipeline:  normalize -> identity resolution (exact alias, then fuzzy) -> intent/facet classification
              -> scoring -> dedupe -> category filter.
   Identity searches (the user's name / aliases) rank the user's own content first and never show
   other people. Topic searches ("python", "windows xp") are NOT forced toward the profile.
   ========================================================================== */
(function () {
    'use strict';
    const ID = () => window.SEARCH_IDENTITY, IDX = () => window.SEARCH_INDEX || [];
    const STOP = new Set(['who', 'is', 'the', 'a', 'an', 'of', 'about', 'tell', 'me', 'show', 'what', 'whats', 'does', 'do', 'info', 'information', 'on', 'for', 'and', 'by', 'from', 's']);

    // 1. normalization: case, whitespace, punctuation ("B. N." -> "b n")
    function normalize(q) { return String(q || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/['\u2019]s\b/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim(); }
    const toks = q => q ? q.split(' ') : [];

    function dl(a, b, max) {            // Damerau-Levenshtein with early exit
        if (Math.abs(a.length - b.length) > max) return max + 1;
        const d = []; for (let i = 0; i <= a.length; i++) { d[i] = [i]; } for (let j = 0; j <= b.length; j++) d[0][j] = j;
        for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
            const c = a[i - 1] === b[j - 1] ? 0 : 1; d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
        return d[a.length][b.length];
    }

    // 2. identity resolution — exact alias phrases first, fuzzy only if nothing matched exactly
    function resolveIdentity(nq) {
        const t = toks(nq), aliases = ID().aliases.map(a => toks(normalize(a))).sort((x, y) => y.length - x.length);
        // "b n" and "bn" are the same token sequence for matching
        const flat = nq.replace(/\bb n\b/g, 'bn').replace(/\bvismay rao b n\b/g, 'vismay rao bn'); const ft = toks(flat);
        for (const al of aliases.map(a => toks(normalize(a.join(' ').replace(/\bb n\b/g, 'bn'))))) {
            for (let i = 0; i + al.length <= ft.length; i++) if (al.every((w, k) => ft[i + k] === w)) { return { matched: true, exact: true, rest: ft.slice(0, i).concat(ft.slice(i + al.length)) }; }
        }
        // exact alias not found: allow a single misspelled name token (e.g. "vismai", "visamy", "vismay2o05")
        for (let i = 0; i < ft.length; i++) {
            const w = ft[i]; if (w.length < 5) continue;
            if (['vismay', 'vismay2005'].some(n => dl(w, n, w.length >= 8 ? 2 : 1) <= (w.length >= 8 ? 2 : 1))) return { matched: true, exact: false, rest: ft.slice(0, i).concat(ft.slice(i + 1)) };
        }
        return { matched: false, rest: ft };
    }

    // 3. facet classification of what the person wants about the identity
    const FACETS = [
        ['achievements', /^(achievement|achievements|award|awards|certificate|certificates|recognition|recognitions|paper|conference|research|college)$/],
        ['photography', /^(photography|photo|photos|photographer|pictures|picture|gallery|camera)$/],
        ['projects', /^(project|projects|work|portfolio|apps|app|code|repo|repos|repository|repositories)$/],
        ['workshops', /^(workshop|workshops|instructor|trainer|teaching|teach|session|sessions|training|lead)$/],
        ['about', /^(about|profile|bio|biography|introduction|intro|who|resume|cv|education|skills|experience)$/],
        ['media', /^(media|video|videos|reels|post|posts|press|coverage)$/],
        ['profiles', /^(linkedin|github|instagram|insta|social|professional)$/],
        ['ai', /^(ai|ml|llm|rag|learning|machine|artificial|intelligence)$/]
    ];
    function facets(rawTokens) { const out = new Set(); rawTokens.forEach(w => FACETS.forEach(f => { if (f[1].test(w)) out.add(f[0]); })); return out; }

    function classify(q) {
        const nq = normalize(q), idr = resolveIdentity(nq);
        if (idr.matched) { const f = facets(toks(normalize(q))); return { type: 'identity', query: q, normalized: nq, exact: idr.exact, rest: idr.rest.filter(w => !STOP.has(w)), facets: f, facetList: [...f] }; }
        return { type: 'topic', query: q, normalized: nq, rest: toks(nq).filter(w => !STOP.has(w)), facets: new Set(), facetList: [] };
    }

    // 4. scoring
    const TAB_OF = e => [e.category].concat(e.tabs || []);
    function textScore(e, words) {
        let s = 0; const title = e.title.toLowerCase(), kw = (e.keywords || []).join(' ').toLowerCase(), body = ((e.description || '') + ' ' + (e.text || '')).toLowerCase();
        words.forEach(w => { if (title.includes(w)) s += 6; if ((e.keywords || []).includes(w)) s += 5; else if (kw.includes(w)) s += 2; if (body.includes(w)) s += 1; });
        return s;
    }
    function scoreIdentity(e, c) {
        if (!e.identity) return -1;
        let s = e.priority || 0;
        if (c.facets.size) {
            const cat = new Set(TAB_OF(e)); let hit = false;
            c.facets.forEach(f => { if (cat.has(f)) { s += 1200; hit = true; } });
            if (c.facets.has('profiles')) c.rest.concat(c.normalized.split(' ')).forEach(w => { if (['linkedin', 'github', 'instagram'].includes(w) && (e.keywords || []).includes(w) && e.category === 'profiles') s += 300; });
            if (c.facets.has('ai')) s += textScore(e, ['ai', 'machine', 'learning', 'ml', 'rag']) * 8;
            if (!hit && !c.facets.has('ai') && c.facets.size) s -= 150;
        }
        if (!c.exact) s -= 25;     // fuzzy identity ranks just under exact (never above it)
        return s;
    }
    function scoreTopic(e, c) {
        if (e.identity && e.id === 'about') return -1;          // never force the profile into unrelated searches
        const words = c.rest.filter(w => w.length > 1); if (!words.length) return -1;
        const s = textScore(e, words); const need = words.length >= 2 ? words.length * 4 : 6;
        return s >= need ? s : -1;
    }

    function query(q, opts) {
        opts = opts || {}; const c = classify(q), tab = opts.category || 'all';
        let res = IDX().map(e => ({ e, s: c.type === 'identity' ? scoreIdentity(e, c) : scoreTopic(e, c) })).filter(x => x.s >= 0);
        if (tab !== 'all') res = res.filter(x => TAB_OF(x.e).includes(tab));
        const seen = new Set(); res = res.sort((a, b) => b.s - a.s || (b.e.priority || 0) - (a.e.priority || 0)).filter(x => { const k = x.e.actualUrl.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
        return { intent: c, results: res.map(x => Object.assign({ score: x.s }, x.e)), panel: c.type === 'identity' && (tab === 'all' || tab === 'about') };
    }

    // 5. suggestions (prefix first, then contains; identity phrases always available)
    function suggest(q, limit) {
        const nq = normalize(q); if (!nq) return []; const out = [];
        const phrases = ['vismay', 'vismay rao', 'vismay rao bn', 'about vismay', 'who is vismay', 'vismay profile', 'vismay achievements', 'vismay photography', 'vismay projects', 'vismay workshops', 'vismay ai', 'vismay linkedin', 'vismay github', 'vismay instagram']
            .concat(IDX().filter(e => e.category === 'projects').map(e => e.title.replace(/ - Project by.*$/, '').toLowerCase()));
        phrases.filter(p => p.startsWith(nq) && p !== nq).forEach(p => out.push(p));
        phrases.filter(p => !p.startsWith(nq) && p.includes(nq)).forEach(p => out.push(p));
        if (nq.length >= 4 && !out.length) { const fz = resolveIdentity(nq); if (fz.matched && !fz.exact) out.push('vismay rao bn'); }
        return [...new Set(out)].slice(0, limit || 4);
    }

    // 6. knowledge panel data — every fact comes from the user's own existing data files
    function panel() {
        const P = (typeof XP_PROFILES !== 'undefined') ? XP_PROFILES : null, li = P && P.linkedin;
        return {
            image: window.PROFILE_PHOTO, name: ID().canonicalName, subtitle: li ? li.headline : 'Software developer and instructor',
            intro: li ? li.about[0] : '',
            facts: [
                ['Education', li && li.education[0] ? li.education[0].title : ''],
                ['Experience', 'Lead Instructor' + (li ? ' - ' + li.headline : '')],
                ['Interests', 'AI and machine learning, computer vision, LLMs with RAG, IoT and embedded systems, photography'],
                ['Projects', (typeof PROJECTS !== 'undefined' ? PROJECTS.length : 0) + ' projects in My Projects'],
                ['Achievements', (window.ACHIEVEMENTS || []).length + ' listed in My Achievements'],
                ['Location', li ? li.location : '']
            ].filter(f => f[1]),
            links: [['LinkedIn', 'https://www.linkedin.com/in/vismay-rao-bn-22ba78376/'], ['GitHub', 'https://github.com/VISMAY2005'], ['Instagram', 'https://www.instagram.com/vismay._.1431/'], ['About page', 'http://vismay.xp/about']]
        };
    }

    window.XPSearch = { normalize, classify, resolveIdentity, query, suggest, panel, dl };
})();
