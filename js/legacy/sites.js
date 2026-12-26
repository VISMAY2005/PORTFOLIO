/*
 * sites.js — the "websites" that the XP browser (browser.js) can open.
 *
 * Why they're rebuilt instead of iframed: github.com, linkedin.com, instagram.com send headers
 * (X-Frame-Options / CSP frame-ancestors) that forbid being shown inside another page, and no
 * front-end code can override that. So each site is drawn natively, and every link/button on
 * it is wired to the browser (history, Back/Forward, loading phases).
 *
 * A page descriptor looks like:
 *   { cls, title(data,url), prepare(url,ctx) -> data (async, optional), render(data,url,ctx) -> html,
 *     after(root,ctx,data,url) -> wires buttons }
 *   - links use  data-nav="<full url>"  to navigate inside the same window
 *   - ctx is the XPBrowser: ctx.navigate(), ctx.toast(), ctx.overlay(), ...
 *
 * Edit your profile text/numbers in XP_PROFILES just below. Images are in assets/images/profiles/.
 */

const XP_IMG = './assets/images/profiles/';
const H = XPB.esc;

/* ====================== EDIT YOUR PROFILE CONTENT HERE ====================== */
const XP_PROFILES = {
    github: {
        username: 'VISMAY2005', name: 'Vismay Rao BN', pronouns: 'he/him', bio: 'Hey there imma newbie here',
        avatar: XP_IMG + 'gh-avatar.png',
        links: [
            { icon: 'mail', text: 'vismayraobn3114@gmail.com', href: 'mailto:vismayraobn3114@gmail.com' },
            { icon: 'in', text: 'in/vismay-rao-bn-22ba78376', href: 'https://www.linkedin.com/in/vismay-rao-bn-22ba78376/' },
            { icon: 'ig', text: 'vismay._.1431', href: 'https://www.instagram.com/vismay._.1431/' },
            { icon: 'link', text: 'https://steamcommunity.com/profiles/76561199387662406/', href: 'https://steamcommunity.com/profiles/76561199387662406/' }
        ],
        fallbackRepoCount: 23, starsCount: 3,
        // GitHub pins can't be read from the public API, so the six "Popular repositories" are listed here.
        // desc/lang/stars/forks are fallbacks; live API values replace them when available.
        pinned: [
            { name: 'Windows-Xp', lang: 'JavaScript', stars: 1, desc: '' },
            { name: 'Terminal-Coder-Map', stars: 1, forks: 1, desc: 'A practical learning roadmap for building LLM chatbots and terminal coding agents, covering LLM fundamentals, RAG, embeddings, tool calling, MCP, agent architectures, memory, code indexing, Git int…' },
            { name: 'FlyBrain-Dino1.1-Dino-Game--RL-NN-', lang: 'HTML', stars: 1, desc: 'Fly Brain Dino 1.1: A hybrid AI experiment combining real fly-brain connectome data, neural networks, and PPO reinforcement learning in a custom Dino environment.' },
            { name: 'Apex---RL', stars: 1, desc: 'ApexRL is a JavaScript-based reinforcement learning project that trains an AI to race on the Nürburgring Nordschleife using PPO, vehicle physics, and sensor-based perception.' },
            { name: 'Netflix-Clone', lang: 'HTML', desc: 'This is a Multipage Netflix Clone (Only UI)' },
            { name: 'Meesho-Clone', lang: 'HTML', desc: 'Meesho UI clone built with HTML and CSS, featuring category pages and structured assets for frontend practice.' }
        ],
        graphSnapshot: XP_IMG + 'gh-graph.png'
    },
    linkedin: {
        id: 'vismay-rao-bn-22ba78376', name: 'VISMAY RAO BN', pronouns: 'He/Him',
        headline: 'Lead Technical Trainer and AI/ML Intern', location: 'Greater Bengaluru Area', connections: 206,
        banner: XP_IMG + 'li-banner.png', avatar: XP_IMG + 'li-avatar.png',
        orgs: [{ name: 'Getskilled™ + 1 more', logo: XP_IMG + 'li-getskilled.png' }, { name: 'Ramaiah College Of Arts Science and Commerce', logo: XP_IMG + 'li-ramaiah.png' }],
        about: [
            'I am a Computer Science and Electronics graduate focused on AI, machine learning, reinforcement learning, and embedded systems. I build practical projects that connect software, hardware, and creative problem-solving.',
            'As a lead technical trainer, I have taught more than 500 students through workshops and hands-on sessions. My work includes AI/ML internship experience, a Smart Bandage System for wound monitoring, and reinforcement learning projects such as ApexRL and FlyBrain Dino.'
        ],
        // Roles may carry either a start date ('YYYY-MM', duration is then calculated from today) or a fixed
        // `duration` text. Lead Instructor uses the fixed text so no start date has to be invented.
        experience: [{ company: 'Getskilled™', logo: XP_IMG + 'li-getskilled.png', type: 'Part-time', location: 'Bengaluru, Karnataka, India · On-site',
            duration: '1 Year 3 Months',
            roles: [
                { title: 'Lead Technical Trainer', duration: '1 Year 3 Months', present: true,
                  description: 'Led technical workshops and hands-on sessions covering programming, AI, and emerging technologies for more than 500 students.',
                  skills: 'Artificial Intelligence (AI), Retrieval-Augmented Generation (RAG) and +2 skills', media: [XP_IMG + 'li-exp-1.png', XP_IMG + 'li-exp-2.png', XP_IMG + 'li-exp-3.png', XP_IMG + 'li-exp-4.png'] }
            ] }],
        education: [{ title: 'Ramaiah College Of Arts Science and Commerce', org: '', logo: XP_IMG + 'li-ramaiah.png' }],
        skills: ['Python', 'TensorFlow', 'OpenCV', 'NumPy', 'Git & GitHub', 'AI & Machine Learning', 'Computer Vision', 'Image Processing', 'Software Development', 'Data Structures', 'Electronics & IoT', 'Canva', 'VS Code'],
        contactEmail: 'darkcelerium@gmail.com'
    },
    about: {
        skills: [
            ['🎨', 'Graphic & Digital Design'],
            ['🧠', 'AI, ML & Deep Learning'],
            ['👁️', 'Computer Vision'],
            ['🤖', 'LLMs & Generative AI'],
            ['🔗', 'RAG & AI Integration'],
            ['⚡', 'Agentic AI & AI Workflows'],
            ['🔌', 'IoT & Embedded Systems'],
            ['🔧', 'Arduino & ESP32 Development'],
            ['🐍', 'Python Programming'],
            ['☕', 'Java Programming'],
            ['🌐', 'Web Development'],
            ['🧩', 'UI/UX Design'],
            ['📊', 'Data Analysis & Visualization'],
            ['📸', 'Photography & Photo Editing'],
            ['📊', 'Presentation Design'],
            ['🎤', 'Technical Training & Instruction']
        ],
        software: [
            ['🎨', 'Canva'],
            ['💻', 'Visual Studio Code'],
            ['📓', 'Google Colab'],
            ['🐍', 'Anaconda'],
            ['🔌', 'Arduino IDE'],
            ['🐙', 'Git & GitHub'],
            ['🌐', 'Streamlit'],
            ['🖼️', 'Adobe Lightroom'],
            ['🧱', 'Base44'],
            ['🦙', 'Ollama'],
            ['✨', 'Google AI Studio'],
            ['🤖', 'OpenRouter'],
            ['⚡', 'Groq'],
            ['🧠', 'Claude Code']
        ],
        // [technology, area]
        technologies: [
            ['TensorFlow', 'AI / ML'],
            ['Keras', 'Deep Learning'],
            ['Scikit-learn', 'Machine Learning'],
            ['XGBoost', 'Machine Learning'],
            ['OpenCV', 'Computer Vision'],
            ['MediaPipe', 'Computer Vision'],
            ['Hugging Face Transformers', 'LLM Development'],
            ['React', 'Frontend'],
            ['Next.js', 'Frontend'],
            ['Three.js', '3D Development'],
            ['Tailwind CSS', 'Frontend'],
            ['JavaScript', 'Programming'],
            ['ESP32', 'Embedded Systems'],
            ['Arduino', 'Embedded Systems']
        ],
        // one photo + one paragraph per row — change the text, or swap the image files in assets/images/profiles/
        paragraphs: [
            { img: XP_IMG + 'li-avatar.png', text: 'I’m Vismay Rao BN, a Computer Science and Electronics graduate interested in AI, machine learning, reinforcement learning, and embedded systems. I enjoy turning ideas into working projects.' },
            { img: XP_IMG + 'gh-avatar.png', text: 'As a lead technical trainer, I’ve taught more than 500 students through practical workshops covering programming, AI, and emerging technologies. I also have AI/ML internship experience.' },
            { img: XP_IMG + 'Cartoon Avatar Under Blue Skies.png', text: 'My projects include the Smart Bandage System for wound monitoring, an ESP32 light gun, ApexRL, FlyBrain Dino, and MazeRL. They bring together intelligent software, hardware, and experimentation.' },
            { img: XP_IMG + 'ig-avatar.png', text: 'Outside technology, I enjoy macro photography and digital design. I won second prize in a college photography competition, and I like sharing what I learn through teaching and collaboration.' }
        ]
    },
    instagram: {
        username: 'vismay._.1431', fullName: 'VISMAY', avatar: XP_IMG + 'ig-avatar.png',
        posts: 2, followers: 445, following: 819,           // snapshot — update when they change
        bio: ['Graphic Designer 💥', 'Clear & present', 'Happy Idiot', 'Bot photographer'], threads: 'vismay._.1431',
        highlights: [
            { img: XP_IMG + 'ig-hl-1.png', label: '🎮' }, { img: XP_IMG + 'ig-hl-2.png', label: '🎬🍿' }, { img: XP_IMG + 'ig-hl-3.png', label: '👑' },
            { img: XP_IMG + 'ig-hl-4.png', label: '💚' }, { img: XP_IMG + 'ig-hl-5.png', label: '🤍' }, { img: XP_IMG + 'ig-hl-6.png', label: '📸' },
            { img: XP_IMG + 'ig-hl-7.png', label: 'Gk-Udupi Trip' }
        ],
        grid: [{ img: XP_IMG + 'ig-post-1.png', reel: true }]
    }
};
const XP_LANG = { JavaScript: '#f1e05a', HTML: '#e34c26', CSS: '#663399', Python: '#3572A5', TypeScript: '#3178c6', Java: '#b07219', 'C++': '#f34b7d', C: '#555555', Shell: '#89e051', 'Jupyter Notebook': '#DA5B0B' };
/* =========================================================================== */

const URLS = {
    li: 'https://www.linkedin.com/in/' + XP_PROFILES.linkedin.id + '/',
    ig: 'https://www.instagram.com/' + XP_PROFILES.instagram.username + '/',
    gh: 'https://github.com/' + XP_PROFILES.github.username,
    search: 'http://search.xp/',
    wiki: 'https://en.wikipedia.org/wiki/Main_Page'
};
const ST = { dark: true };   // little bits of state that survive Back/Forward (projects gallery: dark by default)

/* ---------- fetch helpers (GitHub API is anonymous: ~60 requests/hour per network, so cache for 1h) ---------- */
async function xpJson(url, accept, ttlMin, signal) {
    const key = 'xp-cache:' + url + '|' + (accept || ''), ttl = (ttlMin || 60) * 60000;
    try { const hit = JSON.parse(localStorage.getItem(key) || 'null'); if (hit && Date.now() - hit.t < ttl) return hit.d; } catch (e) { }
    const res = await fetch(url, { signal, headers: accept ? { Accept: accept } : {} });
    if (!res.ok) { const er = new Error('HTTP ' + res.status); er.status = res.status; throw er; }
    const raw = (accept && /html|text|raw/.test(accept)) ? await res.text() : await res.json();
    try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), d: raw })); } catch (e) { }
    return raw;
}
const sleepy = p => p.then(v => ({ ok: true, v }), e => ({ ok: false, e }));
const ghApi = (path, accept) => xpJson('https://api.github.com' + path, accept);
const when = d => new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

/* ---------- small icon set (GitHub octicons) ---------- */
const IC = {
    mail: '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M1.75 2h12.5c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 14H1.75A1.75 1.75 0 0 1 0 12.25v-8.5C0 2.784.784 2 1.75 2ZM1.5 12.251c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25V5.809L8.38 9.397a.75.75 0 0 1-.76 0L1.5 5.809v6.442Zm13-8.181v-.32a.25.25 0 0 0-.25-.25H1.75a.25.25 0 0 0-.25.25v.32L8 7.88Z"/></svg>',
    in: '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M1.5 0h13A1.5 1.5 0 0 1 16 1.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 0 14.5v-13A1.5 1.5 0 0 1 1.5 0ZM5 6H3v7h2V6ZM4 2.9a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM13 9.2C13 7.2 12 6 10.4 6c-.8 0-1.4.4-1.7.9V6H6.8v7h1.9V9.4c0-.9.4-1.5 1.1-1.5.8 0 1.2.6 1.2 1.5V13H13V9.2Z"/></svg>',
    ig: '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M4.5 0h7A4.5 4.5 0 0 1 16 4.5v7a4.5 4.5 0 0 1-4.5 4.5h-7A4.5 4.5 0 0 1 0 11.5v-7A4.5 4.5 0 0 1 4.5 0Zm0 1.6A2.9 2.9 0 0 0 1.6 4.5v7a2.9 2.9 0 0 0 2.9 2.9h7a2.9 2.9 0 0 0 2.9-2.9v-7a2.9 2.9 0 0 0-2.9-2.9h-7ZM8 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm0 1.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Zm4.1-2.3a.95.95 0 1 1 0 1.9.95.95 0 0 1 0-1.9Z"/></svg>',
    link: '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="m7.775 3.275 1.25-1.25a3.5 3.5 0 1 1 4.95 4.95l-2.5 2.5a3.5 3.5 0 0 1-4.95 0 .751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018 1.998 1.998 0 0 0 2.83 0l2.5-2.5a2.002 2.002 0 0 0-2.83-2.83l-1.25 1.25a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042Zm-4.69 9.64a1.998 1.998 0 0 0 2.83 0l1.25-1.25a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042l-1.25 1.25a3.5 3.5 0 1 1-4.95-4.95l2.5-2.5a3.5 3.5 0 0 1 4.95 0 .751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018 1.998 1.998 0 0 0-2.83 0l-2.5 2.5a1.998 1.998 0 0 0 0 2.83Z"/></svg>',
    star: '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Zm0 2.445L6.615 5.5a.75.75 0 0 1-.564.41l-3.097.45 2.24 2.184a.75.75 0 0 1 .216.664l-.528 3.084 2.769-1.456a.75.75 0 0 1 .698 0l2.77 1.456-.53-3.084a.75.75 0 0 1 .216-.664l2.24-2.183-3.096-.45a.75.75 0 0 1-.564-.41L8 2.694Z"/></svg>',
    fork: '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-3 8.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z"/></svg>',
    mark: '<svg viewBox="0 0 16 16" width="32" height="32" fill="currentColor"><path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/></svg>',
    repo: '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z"/></svg>',
    book: '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M0 1.75A.75.75 0 0 1 .75 1h4.253c1.227 0 2.317.59 3 1.501A3.743 3.743 0 0 1 11.006 1h4.245a.75.75 0 0 1 .75.75v10.5a.75.75 0 0 1-.75.75h-4.507a2.25 2.25 0 0 0-1.591.659l-.622.621a.75.75 0 0 1-1.06 0l-.622-.621A2.25 2.25 0 0 0 5.258 13H.75a.75.75 0 0 1-.75-.75Zm7.251 10.324.004-5.073-.002-2.253A2.25 2.25 0 0 0 5.003 2.5H1.5v9h3.757a3.75 3.75 0 0 1 1.994.574ZM8.755 4.75l-.004 7.322a3.752 3.752 0 0 1 1.992-.572H14.5v-9h-3.495a2.25 2.25 0 0 0-2.25 2.25Z"/></svg>',
    box: '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="m8.878.392 5.25 3.045c.54.314.872.89.872 1.514v6.098a1.75 1.75 0 0 1-.872 1.514l-5.25 3.045a1.75 1.75 0 0 1-1.756 0l-5.25-3.045A1.75 1.75 0 0 1 1 11.049V4.951c0-.624.332-1.201.872-1.514L7.122.392a1.75 1.75 0 0 1 1.756 0ZM7.875 1.69l-4.63 2.685L8 7.133l4.755-2.758-4.63-2.685a.248.248 0 0 0-.25 0ZM2.5 5.677v5.372c0 .09.047.171.125.216l4.625 2.683V8.432Zm6.25 8.271 4.625-2.683a.25.25 0 0 0 .125-.216V5.677L8.75 8.432Z"/></svg>',
    table: '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M0 1.75C0 .784.784 0 1.75 0h12.5C15.216 0 16 .784 16 1.75v12.5A1.75 1.75 0 0 1 14.25 16H1.75A1.75 1.75 0 0 1 0 14.25ZM6.5 6.5v8h7.75a.25.25 0 0 0 .25-.25V6.5Zm8-1.5V1.75a.25.25 0 0 0-.25-.25H6.5V5ZM5 5V1.5H1.75a.25.25 0 0 0-.25.25V5Zm-3.5 1.5v7.75c0 .138.112.25.25.25H5v-8Z"/></svg>',
    dir: '<svg viewBox="0 0 16 16" width="16" height="16" fill="#54aeff"><path d="M1.75 1A1.75 1.75 0 0 0 0 2.75v10.5C0 14.216.784 15 1.75 15h12.5A1.75 1.75 0 0 0 16 13.25v-8.5A1.75 1.75 0 0 0 14.25 3H7.5a.25.25 0 0 1-.2-.1l-.9-1.2C6.07 1.26 5.55 1 5 1Z"/></svg>',
    file: '<svg viewBox="0 0 16 16" width="16" height="16" fill="#9198a1"><path d="M2 1.75C2 .784 2.784 0 3.75 0h6.586c.464 0 .909.184 1.237.513l2.914 2.914c.329.328.513.773.513 1.237v9.586A1.75 1.75 0 0 1 13.25 16h-9.5A1.75 1.75 0 0 1 2 14.25Zm1.75-.25a.25.25 0 0 0-.25.25v12.5c0 .138.112.25.25.25h9.5a.25.25 0 0 0 .25-.25V6h-2.75A1.75 1.75 0 0 1 9 4.25V1.5Zm6.75.062V4.25c0 .138.112.25.25.25h2.688l-.011-.013-2.914-2.914-.013-.011Z"/></svg>'
};

/* ==================================================================================================
   ROUTER
   ================================================================================================== */
const XPSites = {
    route(u) {
        const host = u.hostname.replace(/^www\./, '').toLowerCase();
        if (host === 'search.xp' || host === 'start.xp') return SITE.search(u);
        if (host === 'vismay.xp') return SITE.vx(u);
        if (host === 'source.xp') return SITE.source(u);
        if (host === 'github.com') return SITE.github(u);
        if (host === 'linkedin.com') return SITE.linkedin(u);
        if (host === 'instagram.com') return SITE.instagram(u);
        if (host === 'en.wikipedia.org' || host === 'wikipedia.org' || host === 'en.m.wikipedia.org') return SITE.wiki(u);
        return null;      // unknown host -> "The page cannot be displayed"
    },

    errorPage(u, err, skin) {
        const host = H(u.hostname), links = `
            <a data-nav="${URLS.search}">Vismay Search</a> &middot; <a data-nav="${URLS.li}">LinkedIn</a> &middot; <a data-nav="${URLS.ig}">Instagram</a> &middot;
            <a data-nav="${URLS.gh}">GitHub</a> &middot; <a data-nav="${URLS.wiki}">Wikipedia</a>`;
        if (skin === 'chrome') return {
            title: 'Problem loading page', html: `
            <div class="err-ch"><div class="ch-sad">&#9785;</div>
            <h1>This webpage is not available</h1>
            <p>The webpage at <b>${H(u.href)}</b> might be temporarily down, or it may have moved. This demo browser can only open the sites listed below.</p>
            <p class="ch-code">Error 105 (net::ERR_NAME_NOT_RESOLVED): The server could not be found.</p>
            <div class="err-avail">Available here: ${links}</div></div>` };
        return {
            title: 'Cannot find server', html: `
            <div class="err-ie"><div class="err-wrap">
            <h1>The page cannot be displayed</h1>
            <p>The page you are looking for is currently unavailable. The Web site might be experiencing technical difficulties, or you may need to adjust your browser settings.</p>
            <hr>
            <p>Please try the following:</p>
            <ul><li>Click the <b>Refresh</b> button, or try again later.</li>
            <li>If you typed the page address in the Address bar, make sure that it is spelled correctly.</li>
            <li>To check your connection settings, click the <b>Tools</b> menu, and then click <b>Internet Options</b>.</li>
            <li>If you reached this page by clicking a link, contact the Web site administrator to alert them that the link is incorrectly formatted.</li></ul>
            <h2>${err && !err.dns ? 'Cannot connect to the server' : 'Cannot find server or DNS Error'}<br>Internet Explorer</h2>
            <div class="err-avail"><b>${host}</b> isn't available in this demo. These sites are: ${links}</div>
            </div></div>` };
    }
};

/* ==================================================================================================
   SEARCH ENGINE  (search.xp) — searches LinkedIn / Instagram / GitHub / About+Projects locally,
   and Wikipedia live through its public API. Answers are shown inside the browser window.
   ================================================================================================== */
function localIndex() {
    const P = XP_PROFILES, g = P.github, ig = P.instagram, li = P.linkedin;
    const idx = [
        { title: li.name + ' - ' + li.headline + ' | LinkedIn', url: URLS.li, icon: 'li',
          snippet: li.location + ' · ' + li.headline + ' · Education: Ramaiah College Of Arts Science and Commerce · ' + li.connections + ' connections.',
          kw: 'vismay rao bn linkedin profile network professional trainer software developer getskilled bengaluru bangalore ramaiah career job resume' },
        { title: ig.username + ' (' + ig.fullName + ') • Instagram photos and videos', url: URLS.ig, icon: 'ig',
          snippet: ig.followers + ' Followers, ' + ig.following + ' Following, ' + ig.posts + ' Posts - See Instagram photos and videos from ' + ig.fullName + ' (@' + ig.username + ')',
          kw: 'vismay instagram insta photos videos reels stories photographer graphic designer social' },
        { title: g.username + ' (' + g.name + ') · GitHub', url: URLS.gh, icon: 'gh',
          snippet: g.bio + '. ' + g.fallbackRepoCount + ' repositories available. Follow their code on GitHub.',
          kw: 'vismay github git code repositories repos source projects developer open source' },
        { title: 'About Me - Vismay Rao B. N.', url: 'http://vismay.xp/about', icon: 'vx',
          snippet: 'Computer Science and Electronics graduate with a strong interest in AI, machine learning, and practical software development.',
          kw: 'vismay about me bio hello skills software canva ai ml web designer photography' },
        { title: 'My Projects - Vismay Rao B. N.', url: 'http://vismay.xp/projects', icon: 'vx',
          snippet: 'Browse projects: Netflix Clone, Meesho Clone, Paytm Clone, Agri-Predict, sign language recognition and more.',
          kw: 'vismay projects portfolio work gallery apps' }
    ];
    g.pinned.forEach(p => idx.push({
        title: g.username + '/' + p.name + ': ' + (p.desc || '').slice(0, 60), url: URLS.gh + '/' + p.name, icon: 'gh',
        snippet: p.desc || 'Repository on GitHub.', kw: 'github repository repo ' + p.name.replace(/[-_.]+/g, ' ') + ' ' + (p.lang || '').toLowerCase()
    }));
    (typeof PROJECTS !== 'undefined' ? PROJECTS : []).forEach((p, i) => idx.push({
        title: p.title + ' - Project by Vismay', url: 'http://vismay.xp/projects/' + i, icon: 'vx',
        snippet: p.brief || (p.description || '').slice(0, 140), kw: 'vismay project ' + p.title.replace(/[-_.]+/g, ' ') + ' ' + (p.description || '')
    }));
    return idx;
}
function localSearch(q) {
    const toks = q.toLowerCase().split(/[^a-z0-9_#+]+/).filter(t => t.length > 1 || /\d/.test(t));
    if (!toks.length) return [];
    return localIndex().map(e => {
        const t = e.title.toLowerCase(), k = (e.kw + ' ' + e.snippet).toLowerCase();
        let s = 0; toks.forEach(w => { if (t.includes(w)) s += 3; if (k.includes(w)) s += 2; });
        return { e, s };
    }).filter(x => x.s > 0).sort((a, b) => b.s - a.s).map(x => x.e);
}
const WIKI_API = 'https://en.wikipedia.org/w/api.php';
async function wikiSearch(q, offset) {
    const j = await xpJson(WIKI_API + '?action=query&list=search&srsearch=' + encodeURIComponent(q) + '&srlimit=8&sroffset=' + (offset || 0) + '&format=json&origin=*', null, 30);
    return { hits: (j.query && j.query.search) || [], total: (j.query && j.query.searchinfo && j.query.searchinfo.totalhits) || 0 };
}
function snippetHtml(s) {       // Wikipedia snippets contain <span class="searchmatch">; keep only that, as <b>
    const d = new DOMParser().parseFromString('<div>' + (s || '') + '</div>', 'text/html').body.firstChild, out = [];
    d.childNodes.forEach(n => { out.push(n.nodeType === 3 ? H(n.nodeValue) : '<b>' + H(n.textContent) + '</b>'); });
    return out.join('');
}
const prettyUrl = u => u.replace(/^https?:\/\//, '').replace(/\/$/, '').replace(/\//g, ' › ');

function searchLogo(small) {
    return `<a class="vs-logo${small ? ' sm' : ''}" data-nav="${URLS.search}"><span style="color:#4285f4">V</span><span style="color:#ea4335">i</span><span style="color:#fbbc05">s</span><span style="color:#4285f4">m</span><span style="color:#34a853">a</span><span style="color:#ea4335">y</span><small>Search</small></a>`;
}
function searchBox(val, big) {
    return `<div class="vs-boxwrap${big ? ' big' : ''}"><div class="vs-box"><span class="vs-mag">&#128269;</span><input class="vs-input" type="text" value="${H(val || '')}" autocomplete="off" spellcheck="false" placeholder="Search the web or Vismay’s portfolio"><span class="vs-clear" hidden>&times;</span></div><div class="vs-sg" hidden></div></div>`;
}

function wireSearchBox(root, ctx, category = 'all') {
    const inp = root.querySelector('.vs-input'), sg = root.querySelector('.vs-sg'), clr = root.querySelector('.vs-clear');
    if (!inp) return;
    let items = [], sel = -1, timer = null, seq = 0;
    const go = t => { t = (t || inp.value).trim(); if (t) ctx.navigate(URLS.search + '?q=' + encodeURIComponent(t) + (category === 'all' ? '' : '&cat=' + category)); };
    const paint = () => {
        sg.hidden = !items.length;
        sg.innerHTML = items.map((t, i) => `<div class="sg${i === sel ? ' sel' : ''}" data-i="${i}">&#128269; ${H(t)}</div>`).join('');
    };
    const suggest = async () => {
        const v = inp.value.trim(); clr.hidden = !v;
        if (!v) { items = []; paint(); return; }
        const mine = ++seq, low = v.toLowerCase();
                const local = XPSearch.suggest(v, 4);
        items = local.slice(0, 3); paint();
        try {
            const j = await xpJson(WIKI_API + '?action=opensearch&search=' + encodeURIComponent(v) + '&limit=6&format=json&origin=*', null, 30);
            if (mine !== seq) return;
            items = items.concat((j[1] || []).filter(t => !items.includes(t))).slice(0, 7); sel = -1; paint();
        } catch (e) { /* offline: local suggestions only */ }
    };
    inp.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(suggest, 160); clr.hidden = !inp.value; });
    inp.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); sel = (sel + 1) % items.length; inp.value = items[sel]; paint(); }
        else if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); sel = (sel - 1 + items.length) % items.length; inp.value = items[sel]; paint(); }
        else if (e.key === 'Enter') { items = []; paint(); go(); }
        else if (e.key === 'Escape') { items = []; paint(); }
    });
    sg.addEventListener('mousedown', e => { const s = e.target.closest('.sg'); if (s) { e.preventDefault(); go(items[+s.dataset.i]); } });
    clr.addEventListener('click', () => { inp.value = ''; items = []; paint(); clr.hidden = true; inp.focus(); });
    inp.addEventListener('blur', () => setTimeout(() => { sg.hidden = true; }, 150));
    inp.addEventListener('focus', () => { if (items.length) sg.hidden = false; });
    const btn = root.querySelector('.vs-btn'); if (btn) btn.addEventListener('click', () => go());
    if (root.querySelector('.vs-boxwrap.big')) setTimeout(() => inp.focus(), 50);
    clr.hidden = !inp.value;
}

const SITE = {};
const webTabs = { all: 'All', images: 'Images', videos: 'Videos', books: 'Books', research: 'Research' };

// Keep provider links on known HTTPS hosts. Their pages open in a real browser tab.
function webLink(url, title, detail, source) {
    return `<div class="sr"><div class="sr-u">${H(source)}</div><a class="sr-t" href="${H(url)}" target="_blank" rel="noopener" data-keep>${H(title)} ↗</a><div class="sr-s">${H(detail)}</div></div>`;
}
async function webResults(kind, query, offset, limit) {
    const q = encodeURIComponent(query);
    const get = url => xpJson(url, null, 30, AbortSignal.timeout(12000));
    if (kind === 'images') {
        const api = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=';
        const data = await get(api + q + '%20filetype%3Abitmap&gsrnamespace=6&gsrlimit=' + limit + '&gsroffset=' + offset + '&prop=imageinfo&iiprop=url&iiurlwidth=320&format=json&origin=*');
        const pages = Object.values(data.query?.pages || {}).sort((a, b) => a.index - b.index);
        return pages.map(page => {
            const thumb = page.imageinfo?.[0]?.thumburl;
            if (!/^https:\/\/(?:upload|thumb)\.wikimedia\.org\//.test(thumb)) return '';
            const title = H(page.title.replace(/^File:/, '').replace(/\.[^.]+$/, ''));
            return `<a class="vs-photo" data-keep target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}"><img loading="lazy" src="${H(thumb)}" alt="${title}"><span>${title}</span><small>Wikimedia Commons ↗</small></a>`;
        });
    }
    if (kind === 'videos') {
        const term = encodeURIComponent('title:"' + query.replace(/"/g, ' ') + '" AND mediatype:movies');
        const data = await get('https://archive.org/advancedsearch.php?q=' + term + '&fl[]=identifier&fl[]=title&fl[]=year&rows=' + limit + '&page=' + (1 + offset / limit) + '&output=json');
        return data.response.docs.map(v => webLink('https://archive.org/details/' + encodeURIComponent(v.identifier), v.title || v.identifier, v.year || '', 'Internet Archive · Video'));
    }
    if (kind === 'books') {
        const data = await get('https://openlibrary.org/search.json?q=' + q + '&limit=' + limit + '&offset=' + offset);
        return data.docs.map(b => webLink('https://openlibrary.org' + b.key, b.title, [b.author_name?.slice(0, 3).join(', '), b.first_publish_year].filter(Boolean).join(' · '), 'Open Library'));
    }
    const data = await get('https://api.crossref.org/works?query.title=' + q + '&rows=' + limit + '&offset=' + offset);
    return data.message.items.map(w => webLink('https://doi.org/' + encodeURI(w.DOI), w.title?.[0] || w.DOI, [w.publisher, w.published?.['date-parts']?.[0]?.[0]].filter(Boolean).join(' · '), 'Crossref · Research'));
}

SITE.search = function (u) {
    const q = (u.searchParams.get('q') || '').trim();
    if (!q) return {
        cls: 'site-search', title: () => 'Vismay Search',
        render: () => `<div class="vs-home">${searchLogo(false)}${searchBox('', true)}
            <div class="vs-btns"><button class="vs-btn">Vismay Search</button><button class="vs-lucky" data-lucky>I'm Feeling Lucky</button></div>
            <div class="vs-quick">
                <a data-nav="${URLS.li}"><img src="./assets/images/linkedin.png">LinkedIn</a>
                <a data-nav="${URLS.ig}"><img src="./assets/images/insta.png">Instagram</a>
                <a data-nav="${URLS.gh}"><img src="./assets/images/github.png">GitHub</a>
                <a data-nav="${URLS.wiki}">${'<img src="' + XPB.favicon('https://en.wikipedia.org') + '">'}Wikipedia</a>
                <a data-nav="http://vismay.xp/about"><img src="./assets/images/about.png">About Me</a>
            </div>
            <div class="vs-foot">Search the web, images, videos, books and research &mdash; links marked ↗ open in a new tab.</div></div>`,
        after: (root, ctx) => {
            wireSearchBox(root, ctx);
            root.querySelector('[data-lucky]').addEventListener('click', async () => {
                const t = root.querySelector('.vs-input').value.trim() || 'Windows XP';
                const loc = XPSearch.query(t).results.find(r => !r.external && !r.internalRoute.startsWith('app:')); if (loc) return ctx.navigate(loc.actualUrl);
                try { const r = await wikiSearch(t, 0); if (r.hits[0]) return ctx.navigate('https://en.wikipedia.org/wiki/' + encodeURIComponent(r.hits[0].title.replace(/ /g, '_'))); } catch (e) { }
                ctx.navigate(URLS.search + '?q=' + encodeURIComponent(t));
            });
        }
    };
    const start = Math.max(0, parseInt(u.searchParams.get('start') || '0', 10) || 0);
    const selected = u.searchParams.get('cat');
    const cat = Object.hasOwn(webTabs, selected) ? selected : 'all';
    const step = cat === 'images' ? 20 : 8;
    const qs = (c, st) => URLS.search + '?q=' + encodeURIComponent(q) + (c && c !== 'all' ? '&cat=' + c : '') + (st ? '&start=' + st : '');
    return {
        cls: 'site-search', title: () => q + ' - Vismay Search',
        prepare: async () => {
            const r = XPSearch.query(q);
            const identity = r.intent.type === 'identity';
            let wiki = null, summary = null, werr = false;
            if (!identity && cat === 'all') {
                try {
                    wiki = await wikiSearch(q, start);
                    if (wiki.hits[0] && start === 0) { try { summary = await xpJson('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(wiki.hits[0].title.replace(/ /g, '_')), null, 60); } catch (e) { } }
                } catch (e) { werr = true; }
            }
            return { r, identity, wiki, summary, werr };
        },
        render: d => {
            const href = e => e.internalRoute.startsWith('app:') ? 'data-app="' + H(e.internalRoute.slice(4)) + '"' : e.external ? 'data-nav="http://source.xp/?id=' + encodeURIComponent(e.id) + '"' : 'data-nav="' + H(e.actualUrl) + '"';
            const local = cat === 'all' && !start ? d.r.results : [];
            const L = local.map(e => `<div class="sr"><div class="sr-u">${e.image ? `<img class="sr-th" src="${H(e.image)}" alt="">` : `<img src="${XPB.favicon(e.actualUrl)}" alt="">`} <span>${H(e.source)}</span> &middot; ${H(e.displayUrl)}</div><a class="sr-t" ${href(e)}>${H(e.title)}</a><div class="sr-s">${H(e.description)}</div></div>`).join('');
            const articles = d.wiki ? d.wiki.hits.map(h => { const url = 'https://en.wikipedia.org/wiki/' + encodeURIComponent(h.title.replace(/ /g, '_'));
                return `<div class="sr"><div class="sr-u"><img src="${XPB.favicon('https://en.wikipedia.org')}"> ${H(prettyUrl(url))}</div><a class="sr-t" data-nav="${H(url)}">${H(h.title)} - Wikipedia</a><div class="sr-s">${snippetHtml(h.snippet)}…</div></div>`; }) : [];
            const providers = cat !== 'all' ? [cat] : d.identity || start ? [] : ['books', 'research'];
            const extra = providers.map(k => `<section data-provider="${k}"><div class="vs-stat">Loading ${webTabs[k].toLowerCase()}…</div></section>`).join('');
            const W = articles.slice(0, 1).join('') + extra + articles.slice(1).join('');
            const nothing = !L && !W;

            let card = '';
            if (cat === 'all' && d.identity && d.r.panel) {
                const k = XPSearch.panel();
                card = `<aside class="vs-card vs-kp"><img class="kc-img kp-photo" src="${H(k.image)}" alt="Photograph of ${H(k.name)}"><h3>${H(k.name)}</h3><div class="kc-d">${H(k.subtitle)}</div><p>${H(k.intro)}</p>
                    <dl class="kp-facts">${k.facts.map(f => `<dt>${H(f[0])}</dt><dd>${H(f[1])}</dd>`).join('')}</dl>
                    <div class="kp-links">${k.links.map(l => /^http:\/\/vismay\.xp/.test(l[1]) ? `<a data-nav="${H(l[1])}">${H(l[0])}</a>` : `<a data-nav="${H(l[1])}">${H(l[0])}</a>`).join('')}</div><div class="kc-src">Profile: Vismay XP</div></aside>`;
            } else if (d.summary && d.summary.extract) {
                const s = d.summary, url = 'https://en.wikipedia.org/wiki/' + encodeURIComponent(s.title.replace(/ /g, '_'));
                card = `<aside class="vs-card">${s.thumbnail ? `<img class="kc-img" src="${H(s.thumbnail.source)}" alt="">` : ''}<h3>${H(s.title)}</h3>${s.description ? `<div class="kc-d">${H(s.description)}</div>` : ''}<p>${H(s.extract)}</p><a class="kc-more" data-nav="${H(url)}">Read the full article &rsaquo;</a><div class="kc-src">Source: Wikipedia</div></aside>`;
            }
            const tabs = Object.entries(webTabs).map(([id, label]) => `<a class="${id === cat ? 'on' : ''}" data-nav="${H(qs(id))}">${label}</a>`).join('');
            const next = `<a class="vs-next" ${articles.length === step ? '' : 'hidden'} data-nav="${H(qs(cat, start + step))}">Next &raquo;</a>`;
            const prev = start ? `<a data-nav="${H(qs(cat, Math.max(0, start - step)))}">&laquo; Previous</a>` : '';
            const term = encodeURIComponent(q);
            const more = { all: 'https://www.google.com/search?q=', images: 'https://www.google.com/search?tbm=isch&q=', videos: 'https://www.youtube.com/results?search_query=', books: 'https://books.google.com/books?q=', research: 'https://scholar.google.com/scholar?q=' };
            return `<div class="vs-res"><div class="vs-top">${searchLogo(true)}${searchBox(q, false)}<button class="vs-btn sm">Search</button></div>
                <div class="vs-tabs">${tabs}</div>
                <div class="vs-body"><div class="vs-list">
                    <div class="vs-stat"><a href="${H(more[cat] + term)}" target="_blank" rel="noopener" data-keep>Search ${cat === 'videos' ? 'YouTube' : 'Google'} for “${H(q)}” ↗</a></div>
                    ${d.werr ? '<div class="vs-warn">Wikipedia is unavailable. Try the other sources below.</div>' : ''}
                    ${L}${W}
                    ${nothing ? '<p>No matching results on this page.</p>' : ''}
                    ${(prev || next) ? `<div class="vs-pages">${prev} ${next}</div>` : ''}
                </div>${card}</div></div>`;
        },
        after: (root, ctx) => {
            wireSearchBox(root, ctx, cat);
            const next = root.querySelector('.vs-next');
            root.querySelectorAll('[data-provider]').forEach(async section => {
                const kind = section.dataset.provider;
                try {
                    const rows = await webResults(kind, q, start, cat === 'all' ? 2 : step);
                    if (cat !== 'all') next.hidden = rows.length < step;
                    const html = rows.join('');
                    section.innerHTML = html ? (kind === 'images' ? `<div class="vs-photos">${html}</div>` : html)
                        : (cat === 'all' ? '' : '<p>No results on this page.</p>');
                } catch {
                    section.textContent = webTabs[kind] + ' could not be loaded. Try the search link above.';
                }
            });
            root.querySelectorAll('[data-app]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (XPApps.defs[a.dataset.app]) XPApps.open(a.dataset.app); }));
        }
    };
};

/* ---- source card: verified external sources (college page, Instagram post, Facebook video). Shows source, original URL,
   title, accurate description and an embed where the site allows one; otherwise opens the original in a new tab. ---- */
SITE.source = function (u) {
    const id = u.searchParams.get('id') || '';
    const e = (window.SEARCH_INDEX || []).find(x => x.id === id);
    if (!e) return SITE.about();
    const media = (window.MEDIA_SOURCES || []).concat(window.WORKSHOPS || []).find(m => m.url === e.actualUrl);
    const ach = (window.ACHIEVEMENTS || []).find(a => a.source && a.source.url === e.actualUrl);
    return {
        cls: 'site-vx', title: () => e.title,
        render: () => `<div class="src-card"><div class="src-name">${H(e.source)}</div><h2>${H(e.title)}</h2><div class="src-url">${H(e.actualUrl)}</div><p>${H(e.description)}</p>
            ${ach ? `<table class="src-tbl"><tr><td>Name</td><td>Vismay Rao BN</td></tr><tr><td>Collaborator</td><td>${H(ach.collaborators.join(', '))}</td></tr><tr><td>Paper title</td><td>&ldquo;Adopting and expanding more guidelines for AI generation from military uses to health care applications.&rdquo;</td></tr><tr><td>Date</td><td>${H(ach.dateLabel)}</td></tr><tr><td>Type</td><td>Collaborative research presentation (not an individual award)</td></tr><tr><td>Source</td><td>${H(ach.source.name)}</td></tr></table>` : ''}
            <button class="src-open" data-ext="${H(e.actualUrl)}">Open the original page &#8599;</button>
            ${media && media.embed ? `<div class="src-embed-note">Embedded preview (shown only if the site allows embedding; otherwise use the button above):</div><iframe class="src-embed" src="${H(media.embed)}" loading="lazy" referrerpolicy="no-referrer" allowfullscreen></iframe>` : ''}</div>`,
        after: root => { root.querySelectorAll('[data-ext]').forEach(b => b.addEventListener('click', () => window.open(b.dataset.ext, '_blank', 'noopener'))); }
    };
};

/* ==================================================================================================
   WIKIPEDIA (en.wikipedia.org) — real articles through the public API, shown inside the window.
   Links between articles navigate inside the browser, so Back / Forward work across articles.
   ================================================================================================== */
function wikiClean(html) {
    const doc = new DOMParser().parseFromString('<div id="r">' + html + '</div>', 'text/html');
    doc.querySelectorAll('script,style,link,meta,iframe,object,embed,form,.mw-editsection,.navbox,.noprint,.mw-empty-elt,.sistersitebox,.metadata.plainlinks,.mw-authority-control').forEach(n => n.remove());
    doc.querySelectorAll('*').forEach(n => [...n.attributes].forEach(a => { if (/^on/i.test(a.name)) n.removeAttribute(a.name); }));
    doc.querySelectorAll('img').forEach(i => {
        let s = i.getAttribute('src') || ''; if (s.startsWith('//')) s = 'https:' + s; i.setAttribute('src', s);
        i.removeAttribute('srcset'); i.setAttribute('loading', 'lazy');
    });
    doc.querySelectorAll('a').forEach(a => {
        const h = a.getAttribute('href') || '';
        if (/^javascript:/i.test(h) || /redlink=1|action=edit/.test(h)) { a.removeAttribute('href'); a.classList.add('new'); }
        else if (h.startsWith('//')) a.setAttribute('href', 'https:' + h);
    });
    return doc.getElementById('r').innerHTML;
}
function wikiShell(inner, q) {
    return `<div class="wk"><div class="wk-head"><a class="wk-logo" data-nav="${URLS.wiki}"><span class="wk-globe">W</span><span><b>Wikipedia</b><small>The Free Encyclopedia</small></span></a>
        <div class="wk-search"><input class="wk-q" type="text" value="${H(q || '')}" placeholder="Search Wikipedia"><button class="wk-go">Search</button></div></div>
        <div class="wk-page">${inner}</div></div>`;
}
function wikiWire(root, ctx) {
    const inp = root.querySelector('.wk-q'), go = () => { const v = inp.value.trim(); if (v) ctx.navigate('https://en.wikipedia.org/w/index.php?search=' + encodeURIComponent(v)); };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); root.querySelector('.wk-go').addEventListener('click', go);
}
SITE.wiki = function (u) {
    let path = decodeURIComponent(u.pathname);
    const sp = u.searchParams.get('search');
    if (sp !== null || /^\/wiki\/Special:Search/i.test(path)) {
        const q = (sp || u.searchParams.get('q') || '').trim(), start = parseInt(u.searchParams.get('offset') || '0', 10) || 0;
        return {
            cls: 'site-wk', title: () => 'Search results for "' + q + '" - Wikipedia',
            prepare: () => wikiSearch(q, start),
            render: d => wikiShell(`<h1>Search results</h1><p class="wk-sub">${d.total.toLocaleString()} results for <b>${H(q)}</b></p>` +
                (d.hits.length ? d.hits.map(h => `<div class="wk-hit"><a data-nav="https://en.wikipedia.org/wiki/${encodeURIComponent(h.title.replace(/ /g, '_'))}">${H(h.title)}</a><div>${snippetHtml(h.snippet)}…</div></div>`).join('') : '<p>There were no results matching the query.</p>') +
                (d.hits.length === 8 ? `<p><a data-nav="https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(q)}&offset=${start + 8}">Next 8 results &raquo;</a></p>` : ''), q),
            after: (root, ctx) => wikiWire(root, ctx)
        };
    }
    if (path === '/' || /^\/wiki\/(Main_Page)?$/.test(path) || path === '/wiki/Main_Page') return {
        cls: 'site-wk', title: () => 'Wikipedia, the free encyclopedia',
        render: () => wikiShell(`<div class="wk-home"><div class="wk-bigglobe">W</div><h1>Wikipedia</h1><p>The Free Encyclopedia</p>
            <div class="wk-search big"><input class="wk-q" type="text" placeholder="Search Wikipedia"><button class="wk-go">Search</button></div>
            <p><button class="wk-rand">&#127922; Random article</button></p>
            <p class="wk-try">Try: <a data-nav="https://en.wikipedia.org/wiki/Windows_XP">Windows XP</a> &middot; <a data-nav="https://en.wikipedia.org/wiki/Internet_Explorer_6">Internet Explorer 6</a> &middot; <a data-nav="https://en.wikipedia.org/wiki/Bangalore">Bangalore</a> &middot; <a data-nav="https://en.wikipedia.org/wiki/Reinforcement_learning">Reinforcement learning</a></p></div>`),
        after: (root, ctx) => {
            wikiWire(root, ctx);
            root.querySelector('.wk-rand').addEventListener('click', async () => {
                try { const j = await xpJson('https://en.wikipedia.org/api/rest_v1/page/random/summary', null, 0); ctx.navigate('https://en.wikipedia.org/wiki/' + encodeURIComponent(j.title.replace(/ /g, '_'))); }
                catch (e) { ctx.toast('Couldn\'t reach Wikipedia right now.'); }
            });
        }
    };
    const m = /^\/wiki\/(.+)$/.exec(path); const title = m ? m[1] : u.searchParams.get('title');
    if (!title) return { cls: 'site-wk', title: () => 'Wikipedia', render: () => wikiShell('<h1>Page not found</h1>') , after: wikiWire };
    return {
        cls: 'site-wk', title: d => (d.title || title.replace(/_/g, ' ')) + ' - Wikipedia',
        prepare: async () => {
            const j = await xpJson(WIKI_API + '?action=parse&page=' + encodeURIComponent(title) + '&prop=text|displaytitle&format=json&formatversion=2&redirects=1&disableeditsection=1&disablelimitreport=1&origin=*', null, 120);
            if (j.error) return { missing: true, title: title.replace(/_/g, ' ') };
            return { title: j.parse.title, display: j.parse.displaytitle, html: wikiClean(j.parse.text) };
        },
        render: d => d.missing
            ? wikiShell(`<h1>${H(d.title)}</h1><p>Wikipedia does not have an article with this exact name. Try <a data-nav="https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(d.title)}">searching for “${H(d.title)}”</a>.</p>`)
            : wikiShell(`<h1 class="wk-title">${d.display || H(d.title)}</h1><div class="wk-from">From Wikipedia, the free encyclopedia</div><div class="wk-art">${d.html}</div>
                <div class="wk-lic">Text from Wikipedia is available under the <a href="https://creativecommons.org/licenses/by-sa/4.0/" data-ext>Creative Commons Attribution-ShareAlike License</a>. &nbsp;<a href="https://en.wikipedia.org/wiki/${encodeURIComponent(title)}" data-ext>View this article on wikipedia.org &#8599;</a></div>`),
        after: (root, ctx) => { wikiWire(root, ctx); root.querySelectorAll('a[data-ext]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); window.open(a.href, '_blank', 'noopener'); })); }
    };
};

/* ==================================================================================================
   GITHUB — live data from api.github.com; overview, repositories, stars, repo pages and files.
   ================================================================================================== */
function ghLangBadge(r) {
    const lang = r.lang || r.language;
    return `<div class="gh-meta">${lang ? `<span><i class="gh-dot" style="background:${XP_LANG[lang] || '#8b949e'}"></i>${H(lang)}</span>` : ''}${r.stars ? `<span>${IC.star}${r.stars}</span>` : ''}${r.forks ? `<span>${IC.fork}${r.forks}</span>` : ''}${r.updated ? `<span>Updated ${H(r.updated)}</span>` : ''}</div>`;
}
const ghNorm = r => ({ name: r.name, desc: r.description || '', lang: r.language, stars: r.stargazers_count, forks: r.forks_count, updated: when(r.pushed_at || r.updated_at) });
function ghHeader(active, tabs) {
    const g = XP_PROFILES.github;
    const t = tabs.map(x => `<a class="gh-tab${active === x[0] ? ' sel' : ''}" data-nav="${URLS.gh}${x[3]}">${IC[x[2]]}<span>${x[1]}</span>${x[4] != null ? `<b>${x[4]}</b>` : ''}</a>`).join('');
    return `<div class="gh-top"><a class="gh-mark" data-nav="${URLS.gh}">${IC.mark}</a><a class="gh-topname" data-nav="${URLS.gh}">${H(g.username)}</a>
        <div class="gh-search"><input class="gh-sq" type="text" placeholder="Type / to search"></div></div>
        <div class="gh-tabs">${t}</div>`;
}
function ghTabs(d) {
    const g = XP_PROFILES.github;
    return [['overview', 'Overview', 'book', '', null], ['repos', 'Repositories', 'repo', '?tab=repositories', d && d.user ? d.user.public_repos : g.fallbackRepoCount],
        ['projects', 'Projects', 'table', '?tab=projects', null], ['packages', 'Packages', 'box', '?tab=packages', null], ['stars', 'Stars', 'star', '?tab=stars', g.starsCount]];
}
function ghWireCommon(root, ctx) {
    const q = root.querySelector('.gh-sq');
    if (q) q.addEventListener('keydown', e => { if (e.key === 'Enter' && q.value.trim()) ctx.navigate('https://github.com/search?q=' + encodeURIComponent(q.value.trim())); });
}
function ghSidebar() {
    const g = XP_PROFILES.github;
    return `<aside class="gh-side"><img class="gh-avatar" src="${H(g.avatar)}" alt="">
        <h1 class="gh-name">${H(g.name)}</h1><div class="gh-login">${H(g.username)} &middot; ${H(g.pronouns)}</div><p class="gh-bio">${H(g.bio)}</p>
        <button class="gh-btn" data-real="${URLS.gh}" data-site="GitHub" data-text="Following someone on GitHub needs you to be signed in there. This opens the real profile in a new tab.">Follow</button>
        <ul class="gh-links">${g.links.map(l => `<li>${IC[l.icon]}<a href="${H(l.href)}">${H(l.text)}</a></li>`).join('')}</ul></aside>`;
}
function ghWireFollow() { /* Follow is a real-tab button now (data-real) — nothing to wire */ }
function ghGraph(g) {
    if (!g || !g.contributions || !g.contributions.length) return `<div class="gh-sec">Contributions</div><img class="gh-snap" src="${H(XP_PROFILES.github.graphSnapshot)}" alt=""><div class="gh-note">Snapshot of the contribution graph.</div>`;
    const days = g.contributions, total = days.reduce((a, c) => a + c.count, 0), first = new Date(days[0].date + 'T00:00:00');
    const cells = Array(first.getDay()).fill(null).concat(days), weeks = []; for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; let last = -1;
    const labels = weeks.map(wk => { const c = wk.find(x => x), m = c ? new Date(c.date + 'T00:00:00').getMonth() : -1, t = (m !== last && m >= 0) ? mon[m] : ''; if (m >= 0) last = m; return `<span>${t}</span>`; }).join('');
    const cols = weeks.map(wk => `<div>${[0, 1, 2, 3, 4, 5, 6].map(i => { const c = wk[i]; return c ? `<i class="l${c.level}" title="${c.count} contributions on ${c.date}"></i>` : '<i class="e"></i>'; }).join('')}</div>`).join('');
    return `<div class="gh-sec">${total} contributions in the last year</div><div class="gh-graph"><div class="gh-months">${labels}</div>
        <div class="gh-gridwrap"><div class="gh-days"><span></span><span>Mon</span><span></span><span>Wed</span><span></span><span>Fri</span><span></span></div><div class="gh-grid">${cols}</div></div>
        <div class="gh-legend">Less <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> More</div></div>`;
}
function ghCrumbs(repo, ref, path, isFile) {
    const parts = path ? path.split('/') : [], out = [`<a data-nav="${URLS.gh}/${repo}">${H(repo)}</a>`];
    parts.forEach((p, i) => { const sub = parts.slice(0, i + 1).join('/'); out.push(i === parts.length - 1 && isFile ? `<b>${H(p)}</b>` : `<a data-nav="${URLS.gh}/${repo}/tree/${ref}/${sub}">${H(p)}</a>`); });
    return out.join(' <span class="gh-sl">/</span> ');
}
function ghNotFound(what) {
    return { cls: 'site-gh', title: () => 'Page not found · GitHub', render: () => `${ghHeader('', ghTabs(null))}<div class="gh-detail"><div class="gh-404"><h1>404</h1><p>${H(what || 'This is not the web page you are looking for.')}</p>
        <button class="gh-btn" style="width:auto;padding:6px 16px" data-nav="${URLS.gh}">Go to ${H(XP_PROFILES.github.username)}</button></div></div>`, after: ghWireCommon };
}

SITE.github = function (u) {
    const g = XP_PROFILES.github, me = g.username.toLowerCase();
    const parts = decodeURIComponent(u.pathname).split('/').filter(Boolean);
    if (!parts.length) return { cls: 'site-gh', title: () => 'GitHub', render: () => `${ghHeader('', ghTabs(null))}<div class="gh-detail"><div class="gh-404"><h2>Welcome to GitHub</h2><p>This demo only includes ${H(g.username)}'s profile.</p><button class="gh-btn" style="width:auto;padding:6px 16px" data-nav="${URLS.gh}">Go to ${H(g.username)}</button></div></div>`, after: ghWireCommon };
    if (parts[0] === 'search') return SITE.ghSearch(u.searchParams.get('q') || '');
    if (parts[0].toLowerCase() !== me) return SITE.gate('site-gh', 'GitHub', 'https://github.com' + u.pathname + u.search, './assets/images/github.png', URLS.gh);
    if (parts.length === 1) {
        const tab = u.searchParams.get('tab') || 'overview';
        if (tab === 'repositories') return SITE.ghRepos();
        if (tab === 'stars') return SITE.ghStars();
        if (tab === 'projects' || tab === 'packages') return SITE.ghEmpty(tab);
        return SITE.ghOverview();
    }
    const repo = parts[1];
    if (parts[2] === 'blob' || parts[2] === 'tree') return SITE.ghFiles(repo, parts[2], parts[3] || 'HEAD', parts.slice(4).join('/'));
    return SITE.ghRepo(repo);
};
SITE.ghOverview = () => ({
    cls: 'site-gh', title: () => g_title(),
    prepare: async () => {
        const [a, b, c] = await Promise.all([sleepy(ghApi('/users/' + XP_PROFILES.github.username)), sleepy(ghApi('/users/' + XP_PROFILES.github.username + '/repos?per_page=100&sort=pushed')),
            sleepy(xpJson('https://github-contributions-api.jogruber.de/v4/' + XP_PROFILES.github.username + '?y=last', null, 60))]);
        return { user: a.ok ? a.v : null, repos: b.ok ? b.v : null, graph: c.ok ? c.v : null };
    },
    render: d => {
        const g = XP_PROFILES.github;
        const cards = g.pinned.map(p => { const live = d.repos && d.repos.find(r => r.name.toLowerCase() === p.name.toLowerCase()); const r = live ? ghNorm(live) : p; if (live) r.updated = '';
            return `<div class="gh-card" data-nav="${URLS.gh}/${H(p.name)}"><div class="gh-card-top"><a class="gh-link">${H(p.name)}</a><span class="gh-pub">Public</span></div><p>${H(r.desc || '')}</p>${ghLangBadge(r)}</div>`; }).join('');
        return `${ghHeader('overview', ghTabs(d))}<div class="gh-layout">${ghSidebar()}<div class="gh-main"><div class="gh-sec-row">Popular repositories</div><div class="gh-cards">${cards}</div><div class="gh-graphbox">${ghGraph(d.graph)}</div></div></div>`;
    },
    after: (root, ctx) => { ghWireCommon(root, ctx); ghWireFollow(root, ctx); }
});
const g_title = () => XP_PROFILES.github.username + ' (' + XP_PROFILES.github.name + ') · GitHub';
SITE.ghRepos = () => ({
    cls: 'site-gh', title: () => 'Repositories · ' + XP_PROFILES.github.username,
    prepare: async () => { try { return { repos: await ghApi('/users/' + XP_PROFILES.github.username + '/repos?per_page=100&sort=pushed'), user: null }; } catch (e) { return { repos: null, user: null }; } },
    render: d => {
        const g = XP_PROFILES.github, list = d.repos ? d.repos.filter(r => !r.fork).map(ghNorm) : g.pinned, langs = [...new Set(list.map(r => r.lang).filter(Boolean))];
        return `${ghHeader('repos', ghTabs(d))}<div class="gh-layout">${ghSidebar()}<div class="gh-main">
            <div class="gh-filters"><input class="gh-find" type="text" placeholder="Find a repository…"><select class="gh-lang"><option value="">All languages</option>${langs.map(l => `<option>${H(l)}</option>`).join('')}</select></div>
            ${d.repos ? '' : '<div class="gh-note">Live list unavailable (GitHub API limit?). Showing popular repositories.</div>'}
            <div class="gh-count"></div><div class="gh-list">${list.map(r => `<div class="gh-row" data-name="${H(r.name.toLowerCase())}" data-lang="${H(r.lang || '')}" data-nav="${URLS.gh}/${H(r.name)}"><a class="gh-link">${H(r.name)}</a><span class="gh-pub">Public</span><p>${H(r.desc || '')}</p>${ghLangBadge(r)}</div>`).join('')}</div></div></div>`;
    },
    after: (root, ctx) => {
        ghWireCommon(root, ctx); ghWireFollow(root, ctx);
        const f = root.querySelector('.gh-find'), l = root.querySelector('.gh-lang'), rows = [...root.querySelectorAll('.gh-row')], c = root.querySelector('.gh-count');
        const apply = () => { let n = 0; rows.forEach(r => { const ok = r.dataset.name.includes(f.value.trim().toLowerCase()) && (!l.value || r.dataset.lang === l.value); r.style.display = ok ? '' : 'none'; if (ok) n++; }); c.textContent = n + ' result' + (n === 1 ? '' : 's') + ' for repositories'; };
        f.addEventListener('input', apply); l.addEventListener('change', apply); apply();
    }
});
SITE.ghStars = () => ({
    cls: 'site-gh', title: () => 'Stars · ' + XP_PROFILES.github.username,
    prepare: async () => { try { return { stars: await ghApi('/users/' + XP_PROFILES.github.username + '/starred?per_page=50') }; } catch (e) { return { stars: null }; } },
    render: d => `${ghHeader('stars', ghTabs(null))}<div class="gh-layout">${ghSidebar()}<div class="gh-main"><div class="gh-sec-row">Starred repositories</div>` +
        (d.stars ? (d.stars.length ? d.stars.map(r => `<div class="gh-row"><a class="gh-link" href="${H(r.html_url)}" data-keep onclick="window.open(this.href,'_blank','noopener');return false;">${H(r.full_name)}</a><p>${H(r.description || '')}</p>${ghLangBadge(ghNorm(r))}</div>`).join('') : '<div class="gh-msg">No starred repositories yet.</div>') : '<div class="gh-msg">Couldn\'t load starred repositories (GitHub API limit or offline).</div>') + '</div></div>',
    after: (root, ctx) => { ghWireCommon(root, ctx); ghWireFollow(root, ctx); }
});
SITE.ghEmpty = tab => ({
    cls: 'site-gh', title: () => (tab === 'projects' ? 'Projects' : 'Packages') + ' · ' + XP_PROFILES.github.username,
    render: () => `${ghHeader(tab, ghTabs(null))}<div class="gh-layout">${ghSidebar()}<div class="gh-main"><div class="gh-msg gh-emptybox">${tab === 'projects' ? 'No projects to show.' : 'No packages published yet.'}</div></div></div>`,
    after: (root, ctx) => { ghWireCommon(root, ctx); ghWireFollow(root, ctx); }
});
SITE.ghSearch = q => ({
    cls: 'site-gh', title: () => 'Search · ' + q,
    prepare: async () => { try { return { repos: await ghApi('/users/' + XP_PROFILES.github.username + '/repos?per_page=100&sort=pushed') }; } catch (e) { return { repos: null }; } },
    render: d => {
        const list = (d.repos ? d.repos.map(ghNorm) : XP_PROFILES.github.pinned).filter(r => (r.name + ' ' + (r.desc || '')).toLowerCase().includes(q.toLowerCase()));
        return `${ghHeader('', ghTabs(null))}<div class="gh-detail"><h2 class="gh-rname">${list.length} repository result${list.length === 1 ? '' : 's'} for “${H(q)}”</h2>
            ${list.map(r => `<div class="gh-row" data-nav="${URLS.gh}/${H(r.name)}"><a class="gh-link">${H(XP_PROFILES.github.username + '/' + r.name)}</a><p>${H(r.desc || '')}</p>${ghLangBadge(r)}</div>`).join('') || '<div class="gh-msg">No repositories matched. (Only this profile is searchable in the demo.)</div>'}</div>`;
    },
    after: (root, ctx) => { ghWireCommon(root, ctx); const i = root.querySelector('.gh-sq'); if (i) i.value = q; }
});
SITE.ghRepo = name => ({
    cls: 'site-gh', title: d => d.__nf ? 'Page not found · GitHub' : XP_PROFILES.github.username + '/' + d.repo.name,
    prepare: async () => {
        const U = XP_PROFILES.github.username;
        let repo; try { repo = await ghApi('/repos/' + U + '/' + encodeURIComponent(name)); } catch (e) { if (e.status === 404) return { __nf: true }; throw e; }
        const [rd, ct, lg] = await Promise.all([sleepy(ghApi('/repos/' + U + '/' + repo.name + '/readme', 'application/vnd.github.html+json')), sleepy(ghApi('/repos/' + U + '/' + repo.name + '/contents/')), sleepy(ghApi('/repos/' + U + '/' + repo.name + '/languages'))]);
        return { repo, readme: rd.ok ? rd.v : '', files: ct.ok ? ct.v : null, langs: lg.ok ? lg.v : null };
    },
    render: (d, u) => {
        if (d.__nf) return ghNotFound('This repository doesn\'t exist on this profile.').render();
        const r = d.repo, U = XP_PROFILES.github.username;
        const rows = d.files ? [...d.files].sort((a, b) => (a.type === 'dir' ? 0 : 1) - (b.type === 'dir' ? 0 : 1) || a.name.localeCompare(b.name)).map(f =>
            `<div class="gh-frow" data-nav="${URLS.gh}/${H(r.name)}/${f.type === 'dir' ? 'tree' : 'blob'}/${H(r.default_branch || 'HEAD')}/${H(f.path)}">${f.type === 'dir' ? IC.dir : IC.file}<a>${H(f.name)}</a></div>`).join('') : '<div class="gh-msg">Couldn\'t load the file list.</div>';
        const total = d.langs ? Object.values(d.langs).reduce((a, b) => a + b, 0) : 0;
        const langs = d.langs && total ? `<div class="gh-langbar">${Object.entries(d.langs).map(([k, v]) => `<i style="width:${(v / total * 100).toFixed(1)}%;background:${XP_LANG[k] || '#8b949e'}"></i>`).join('')}</div><div class="gh-langs">${Object.entries(d.langs).map(([k, v]) => `<span><i class="gh-dot" style="background:${XP_LANG[k] || '#8b949e'}"></i><b>${H(k)}</b> ${(v / total * 100).toFixed(1)}%</span>`).join('')}</div>` : '';
        const topics = (r.topics || []).map(t => `<span class="gh-topic">${H(t)}</span>`).join('');
        return `${ghHeader('', ghTabs(null))}<div class="gh-repohead"><div class="gh-rtitle">${IC.repo}<a data-nav="${URLS.gh}">${H(U)}</a><span class="gh-sl">/</span><a class="gh-rn" data-nav="${URLS.gh}/${H(r.name)}">${H(r.name)}</a><span class="gh-pub">Public</span></div>
            <div class="gh-ract"><button class="gh-btn sm" data-real="${H(r.html_url)}" data-site="GitHub" data-text="Starring a repository needs you to be signed in on GitHub. This opens the real repository in a new tab.">${IC.star}<span>Star</span><b>${r.stargazers_count}</b></button><button class="gh-btn sm" data-real="${H(r.html_url)}" data-site="GitHub" data-text="Forking a repository needs you to be signed in on GitHub. This opens the real repository in a new tab.">${IC.fork}<span>Fork</span><b>${r.forks_count}</b></button></div></div>
            <div class="gh-layout wide"><div class="gh-main"><div class="gh-filebox"><div class="gh-filehead"><span class="gh-branch">&#9095; ${H(r.default_branch || 'main')}</span><span class="gh-codewrap"><button class="gh-btn sm green" data-code>&lt;&gt; Code &#9662;</button>
                <div class="gh-pop" hidden><b>Clone</b><div class="gh-clone"><input readonly value="${H(r.clone_url)}"><button class="gh-btn sm" data-copy>Copy</button></div><a href="${H(r.html_url)}" data-ext>Open on github.com &#8599;</a></div></span></div>${rows}</div>
            <div class="gh-readme-head">${IC.book} README</div><div class="gh-readme">${d.readme ? ghClean(d.readme, U, r.name) : '<i>This repository has no README.</i>'}</div></div>
            <aside class="gh-about"><h3>About</h3><p>${H(r.description || 'No description, website, or topics provided.')}</p>${r.homepage ? `<p><a href="${H(r.homepage)}" data-ext>${IC.link} ${H(r.homepage)}</a></p>` : ''}<div>${topics}</div>
            <div class="gh-stat">${IC.star} <b>${r.stargazers_count}</b> stars</div><div class="gh-stat">${IC.fork} <b>${r.forks_count}</b> forks</div><div class="gh-stat gh-dim">Updated ${when(r.pushed_at || r.updated_at)}</div>
            ${langs ? '<h3>Languages</h3>' + langs : ''}</aside></div>`;
    },
    after: (root, ctx, d) => {
        ghWireCommon(root, ctx); ghExt(root);
        if (d.__nf) return;
        const pop = root.querySelector('.gh-pop'); root.querySelector('[data-code]').addEventListener('click', e => { e.stopPropagation(); pop.hidden = !pop.hidden; });
        root.querySelector('[data-copy]').addEventListener('click', () => { ghCopy(root.querySelector('.gh-clone input').value); ctx.toast('Copied to clipboard'); });
    }
});
SITE.ghFiles = (repo, kind, ref, path) => ({
    cls: 'site-gh', title: () => XP_PROFILES.github.username + '/' + repo + (path ? '/' + path : ''),
    prepare: async () => {
        const U = XP_PROFILES.github.username;
        if (kind === 'tree') { try { return { list: await ghApi('/repos/' + U + '/' + repo + '/contents/' + path.split('/').map(encodeURIComponent).join('/')) }; } catch (e) { if (e.status === 404) return { __nf: true }; throw e; } }
        const url = 'https://raw.githubusercontent.com/' + U + '/' + repo + '/' + ref + '/' + path.split('/').map(encodeURIComponent).join('/');
        if (/\.(png|jpe?g|gif|webp|svg|ico|bmp)$/i.test(path)) return { img: url };
        if (/\.(mp4|zip|pdf|mp3|wav|exe|ttf|woff2?|docx?|xlsx?|pptx?|gz|rar|7z|bin|jar)$/i.test(path)) return { binary: true, url };
        const res = await fetch(url); if (res.status === 404) return { __nf: true }; if (!res.ok) throw new Error('HTTP ' + res.status);
        const text = await res.text(); return { text: text.length > 400000 ? null : text, big: text.length > 400000, url };
    },
    render: d => {
        if (d.__nf) return ghNotFound().render();
        const U = XP_PROFILES.github.username, head = `${ghHeader('', ghTabs(null))}<div class="gh-detail wide"><div class="gh-crumbs">${ghCrumbs(repo, ref, path, kind === 'blob')}</div>`;
        if (kind === 'tree') return head + `<div class="gh-filebox">${[...d.list].sort((a, b) => (a.type === 'dir' ? 0 : 1) - (b.type === 'dir' ? 0 : 1) || a.name.localeCompare(b.name)).map(f => `<div class="gh-frow" data-nav="${URLS.gh}/${H(repo)}/${f.type === 'dir' ? 'tree' : 'blob'}/${H(ref)}/${H(f.path)}">${f.type === 'dir' ? IC.dir : IC.file}<a>${H(f.name)}</a></div>`).join('')}</div></div>`;
        const raw = `<a href="https://github.com/${U}/${repo}/blob/${ref}/${path}" data-ext>View on github.com &#8599;</a>`;
        if (d.img) return head + `<div class="gh-filebox"><div class="gh-filehead"><b>${H(path.split('/').pop())}</b></div><div class="gh-imgview"><img src="${H(d.img)}" alt=""></div></div></div>`;
        if (d.binary || d.big) return head + `<div class="gh-filebox"><div class="gh-filehead"><b>${H(path.split('/').pop())}</b></div><div class="gh-msg">This file can't be displayed here. ${raw}</div></div></div>`;
        const lines = d.text.split('\n').slice(0, 4000);
        return head + `<div class="gh-filebox"><div class="gh-filehead"><b>${H(path.split('/').pop())}</b><span class="gh-dim">${lines.length} lines</span><button class="gh-btn sm" data-copyfile>Copy</button></div>
            <div class="gh-code"><table>${lines.map((l, i) => `<tr><td class="ln">${i + 1}</td><td class="lc">${H(l) || ' '}</td></tr>`).join('')}</table></div></div></div>`;
    },
    after: (root, ctx, d) => {
        ghWireCommon(root, ctx); ghExt(root);
        const b = root.querySelector('[data-copyfile]'); if (b && d.text) b.addEventListener('click', () => { ghCopy(d.text); ctx.toast('File contents copied'); });
    }
});
function ghExt(root) { root.querySelectorAll('a[data-ext]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); window.open(a.href, '_blank', 'noopener'); })); }
function ghCopy(t) { try { navigator.clipboard.writeText(t); } catch (e) { const x = document.createElement('textarea'); x.value = t; document.body.appendChild(x); x.select(); try { document.execCommand('copy'); } catch (er) { } x.remove(); } }
function ghClean(html, user, repo) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script,iframe,object,embed,style,link,form').forEach(n => n.remove());
    doc.querySelectorAll('*').forEach(n => [...n.attributes].forEach(a => { if (/^on/i.test(a.name)) n.removeAttribute(a.name); }));
    doc.querySelectorAll('a').forEach(a => {
        const h = a.getAttribute('href') || '';
        if (/^javascript:/i.test(h)) { a.removeAttribute('href'); return; }
        if (h.startsWith('#')) { a.removeAttribute('href'); return; }
        if (!/^https?:|^mailto:/i.test(h)) a.setAttribute('href', 'https://github.com/' + user + '/' + repo + '/blob/HEAD/' + h.replace(/^\.?\//, ''));
    });
    doc.querySelectorAll('img').forEach(img => { const s = img.getAttribute('src') || ''; if (!/^https?:|^data:/i.test(s)) img.setAttribute('src', 'https://raw.githubusercontent.com/' + user + '/' + repo + '/HEAD/' + s.replace(/^\.?\//, '')); });
    return doc.body.innerHTML;
}

/* ==================================================================================================
   GATE — pages that aren't built into the window. They open the REAL site in a real browser tab.
   ================================================================================================== */
SITE.gate = (cls, label, realUrl, icon, backUrl) => ({
    cls, title: () => label,
    render: () => `<div class="gate"><img src="${H(icon)}" alt=""><h2>${H(label)}</h2>
        <p>This page isn't built into the XP window — it lives on the real website.</p>
        <button class="gate-btn" data-open>Open ${H(new URL(realUrl).hostname.replace(/^www\./, ''))} in a new tab &#8599;</button>
        <p class="gate-sub"><span class="gate-url">${H(realUrl)}</span></p>${backUrl ? `<p class="gate-sub"><a data-nav="${H(backUrl)}">&larr; Back to the profile</a></p>` : ''}</div>`,
    after: root => root.querySelector('[data-open]').addEventListener('click', () => window.open(realUrl, '_blank', 'noopener'))
});
const realAttr = (url, site, text) => `data-real="${H(url)}" data-site="${H(site)}" data-text="${H(text)}"`;

/* ==================================================================================================
   LINKEDIN — profile page. Anything that needs an account (connect, message, feed, jobs…) asks first,
   then opens the real LinkedIn page in a new tab.
   ================================================================================================== */
const LI_REAL = 'https://www.linkedin.com';
function liNav() {
    const items = [['Home', '/feed/'], ['My Network', '/mynetwork/'], ['Jobs', '/jobs/'], ['Messaging', '/messaging/'], ['Notifications', '/notifications/']];
    return `<div class="li-nav"><a class="li-logo" data-nav="${URLS.li}">in</a><div class="li-search"><span>&#128269;</span><input class="li-q" placeholder="Search"></div>
        <div class="li-links">${items.map(i => `<a ${realAttr(LI_REAL + i[1], 'LinkedIn', i[0] + ' on LinkedIn needs you to be signed in. This opens the real page in a new tab.')}>${i[0]}</a>`).join('')}</div></div>`;
}
const liMonths = ym => { const [y, m] = ym.split('-').map(Number), n = new Date(); return Math.max(1, (n.getFullYear() - y) * 12 + (n.getMonth() + 1 - m) + 1); };
const liDur = n => n >= 12 ? Math.floor(n / 12) + ' yr' + (Math.floor(n / 12) > 1 ? 's' : '') + (n % 12 ? ' ' + (n % 12) + ' mo' + (n % 12 > 1 ? 's' : '') : '') : n + ' mo' + (n > 1 ? 's' : '');
const liMon = ym => { const [y, m] = ym.split('-').map(Number); return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1] + ' ' + y; };

SITE.linkedin = function (u) {
    const p = decodeURIComponent(u.pathname);
    if (new RegExp('^/in/' + XP_PROFILES.linkedin.id, 'i').test(p)) return SITE.liProfile();
    return SITE.gate('site-li', 'LinkedIn', LI_REAL + u.pathname + u.search, './assets/images/linkedin.png', URLS.li);
};
SITE.liProfile = () => ({
    cls: 'site-li', title: () => XP_PROFILES.linkedin.name + ' - ' + XP_PROFILES.linkedin.headline + ' | LinkedIn',
    render: () => {
        const p = XP_PROFILES.linkedin, me = p.name;
        const orgs = p.orgs.map(o => `<div class="li-org"><img src="${H(o.logo)}" alt=""><span>${H(o.name)}</span></div>`).join('');
        const edu = e => `<div class="li-entry"><img src="${H(e.logo)}" alt=""><div><b>${H(e.title)}</b>${e.org ? `<div class="li-sub">${H(e.org)}</div>` : ''}</div></div>`;
        const exp = p.experience.map(c => {
            const first = c.roles.map(r => r.start).filter(Boolean).sort()[0];
            const roles = c.roles.map(r => `<div class="li-role"><span class="li-dot"></span><div class="li-rbody">
                <div class="li-rt"><b>${H(r.title)}</b>${r.present === false ? '' : '<span class="li-present">Present</span>'}</div>
                <div class="li-sub">${r.duration ? H(r.duration) : liMon(r.start) + ' - Present · ' + liDur(liMonths(r.start))}</div>
                ${r.description ? `<div class="li-desc">${H(r.description)}</div>` : ''}
                ${r.skills ? `<div class="li-skl"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l3 18M15 3l-3 18"/></svg> ${H(r.skills)}</div>` : ''}
                ${r.media ? `<div class="li-media">${r.media.map(m => `<img src="${H(m)}" alt="" data-zoom="${H(m)}">`).join('')}</div>` : ''}</div></div>`).join('');
            return `<div class="li-exp"><img class="li-explogo" src="${H(c.logo)}" alt=""><div class="li-expmain"><b class="li-company">${H(c.company)}</b>
                <div>${H(c.type)} · ${c.duration ? H(c.duration) : liDur(liMonths(first))}</div><div class="li-sub">${H(c.location)}</div>${roles}</div></div>`;
        }).join('');
        return `${liNav()}<div class="li-wrap"><div class="li-card li-top">
            <div class="li-banner"><img src="${H(p.banner)}" alt="" data-zoom="${H(p.banner)}"><img class="li-avatar" src="${H(p.avatar)}" alt="" data-zoom="${H(p.avatar)}"></div>
            <div class="li-info"><div class="li-left"><h1>${H(me)} <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg> <span class="li-pro">${H(p.pronouns)}</span></h1>
            <div class="li-headline">${H(p.headline)}</div><div class="li-loc">${H(p.location)} &middot; <a data-contact>Contact info</a></div>
            <div class="li-conn"><a ${realAttr(URLS.li, 'LinkedIn', 'Seeing connections needs you to be signed in on LinkedIn. This opens the real profile in a new tab.')}>${p.connections} connections</a></div>
            <div class="li-actions">
              <button class="li-btn fill" ${realAttr(URLS.li, 'LinkedIn', 'To connect with ' + me + ' you need to be signed in on LinkedIn. This opens his real profile in a new tab.')}>Connect</button>
              <button class="li-btn" ${realAttr(URLS.li, 'LinkedIn', 'To message ' + me + ' you need to be signed in on LinkedIn. This opens his real profile in a new tab.')}>Message</button>
              <span class="li-morewrap"><button class="li-btn" data-more>More</button>
              <div class="li-menu" hidden><div data-copyurl>Copy link to profile</div><div data-share>Share via email</div><div data-pdf>Save to PDF</div><div ${realAttr(URLS.li, 'LinkedIn', 'Reporting or blocking needs the real LinkedIn site.')}>Report / Block</div></div></span></div></div>
            <div class="li-right">${orgs}</div></div></div>
            <div class="li-card li-sec"><h2>About</h2>${p.about.map(t => `<p>${H(t)}</p>`).join('')}</div>
            <div class="li-card li-sec"><h2>Experience</h2>${exp}</div>
            <div class="li-card li-sec"><h2>Education</h2>${p.education.map(edu).join('')}</div>
            <div class="li-card li-sec"><h2>Skills</h2><div class="li-skills">${p.skills.map((s, i) => `<span class="li-skill${i > 5 ? ' extra' : ''}" ${i > 5 ? 'hidden' : ''}>${H(s)}</span>`).join('')}</div>${p.skills.length > 6 ? '<button class="li-showall" data-showall>Show all ' + p.skills.length + ' skills &rarr;</button>' : ''}</div></div>`;
    },
    after: (root, ctx) => {
        const p = XP_PROFILES.linkedin, $ = s => root.querySelector(s);
        const q = $('.li-q'); q.addEventListener('keydown', e => { if (e.key === 'Enter' && q.value.trim()) ctx.realTab({ url: LI_REAL + '/search/results/all/?keywords=' + encodeURIComponent(q.value.trim()), site: 'LinkedIn', text: 'Searching LinkedIn needs you to be signed in. This opens the real search in a new tab.' }); });
        $('[data-contact]').addEventListener('click', () => ctx.overlay(`<div class="li-modal"><div class="li-mh"><b>${H(p.name)}</b><span class="li-x">&times;</span></div><div class="li-mb"><h3>Contact info</h3>
            <p><b>Profile</b><br><a href="${URLS.li}" data-keep onclick="window.open(this.href,'_blank','noopener');return false;">linkedin.com/in/${H(p.id)}</a></p><p><b>Email</b><br><a href="mailto:${H(p.contactEmail)}" data-keep>${H(p.contactEmail)}</a></p>
            <p><b>Also on</b><br><a data-nav="${URLS.gh}">GitHub</a> &middot; <a data-nav="${URLS.ig}">Instagram</a></p></div></div>`, 'dark').querySelector('.li-x').onclick = () => ctx.closeOverlay());
        const menu = $('.li-menu'); $('[data-more]').addEventListener('click', e => { e.stopPropagation(); menu.hidden = !menu.hidden; });
        root.addEventListener('click', e => { if (!e.target.closest('.li-morewrap')) menu.hidden = true; });
        $('[data-copyurl]').addEventListener('click', () => { ghCopy(URLS.li); menu.hidden = true; ctx.toast('Profile link copied to your clipboard'); });
        $('[data-share]').addEventListener('click', () => { menu.hidden = true; window.location.href = 'mailto:?subject=' + encodeURIComponent(p.name + ' on LinkedIn') + '&body=' + encodeURIComponent(URLS.li); });
        $('[data-pdf]').addEventListener('click', () => { menu.hidden = true; ctx.print(); });
        const sa = $('[data-showall]'); if (sa) sa.addEventListener('click', () => { root.querySelectorAll('.li-skill.extra').forEach(s => s.hidden = false); sa.remove(); });
        root.querySelectorAll('[data-zoom]').forEach(i => i.addEventListener('click', () => { const o = ctx.overlay(`<div class="li-lightbox"><img src="${H(i.dataset.zoom)}"></div>`, 'dark'); o.addEventListener('click', () => ctx.closeOverlay()); }));
    }
});

/* ==================================================================================================
   INSTAGRAM — profile with a working story viewer + post viewer + tabs. Follow / message / like /
   comment need an account, so they ask first and then open the real Instagram page in a new tab.
   ================================================================================================== */
SITE.instagram = function (u) {
    const ig = XP_PROFILES.instagram, p = decodeURIComponent(u.pathname).replace(/\/+$/, '');
    const low = p.toLowerCase(), me = '/' + ig.username.toLowerCase();
    if (low === me || low === me + '/reels' || low === me + '/tagged') return SITE.igProfile(low === me ? 'posts' : low.slice(me.length + 1));
    return SITE.gate('site-ig', 'Instagram', 'https://www.instagram.com' + u.pathname + u.search, './assets/images/insta.png', URLS.ig);
};
SITE.igProfile = tab => ({
    cls: 'site-ig', title: () => XP_PROFILES.instagram.fullName + ' (@' + XP_PROFILES.instagram.username + ') • Instagram photos and videos',
    render: () => {
        const p = XP_PROFILES.instagram, base = URLS.ig, need = what => realAttr(URLS.ig, 'Instagram', what + ' needs you to be logged in on Instagram. This opens the real profile in a new tab.');
        const hl = p.highlights.map((h, i) => `<div class="ig-hl" data-hl="${i}"><div class="ig-hlring"><img src="${H(h.img)}" alt=""></div><span>${H(h.label)}</span></div>`).join('');
        const ic = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2">${d}</svg>`;
        const tiles = tab === 'tagged' ? '' : p.grid.filter(g => tab === 'posts' || g.reel).map((g, i) => `<div class="ig-tile" data-post="${i}"><img src="${H(g.img)}" alt="">${g.reel ? '<svg class="ig-reel" viewBox="0 0 24 24" width="20" height="20"><rect x="2" y="2" width="20" height="20" rx="5" fill="#fff"/><path d="M10 8v8l6-4-6-4Z" fill="#000"/></svg>' : ''}</div>`).join('');
        const empty = !tiles ? `<div class="ig-empty"><div class="ig-ring">${ic('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>')}</div><b>${tab === 'tagged' ? 'No photos' : 'No posts yet'}</b><span>${tab === 'tagged' ? 'When people tag @' + H(p.username) + ' in photos, they\'ll appear here.' : ''}</span></div>` : '';
        return `<div class="ig-wrap"><header class="ig-head"><img class="ig-avatar" src="${H(p.avatar)}" alt="">
            <div class="ig-hinfo"><div class="ig-user"><h1>${H(p.username)}</h1><button class="ig-btn blue" ${need('Following ' + p.fullName)}>Follow</button><button class="ig-btn" ${need('Messaging ' + p.fullName)}>Message</button></div>
            <div class="ig-full">${H(p.fullName)}</div>
            <div class="ig-stats"><span><b>${p.posts}</b> posts</span><span class="ig-link" ${need('Seeing followers')}><b>${p.followers.toLocaleString()}</b> followers</span><span class="ig-link" ${need('Seeing who ' + p.fullName + ' follows')}><b>${p.following.toLocaleString()}</b> following</span></div>
            <div class="ig-bio">${p.bio.map(l => `<div>${H(l)}</div>`).join('')}<div class="ig-threads"><i>@</i> ${H(p.threads)}</div></div></div></header>
            <div class="ig-hls">${hl}</div>
            <nav class="ig-tabs"><div class="${tab === 'posts' ? 'sel' : ''}" data-nav="${base}">${ic('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>')}<span>POSTS</span></div>
            <div class="${tab === 'reels' ? 'sel' : ''}" data-nav="${base}reels/">${ic('<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M10 8v8l6-4-6-4Z"/>')}<span>REELS</span></div>
            <div class="${tab === 'tagged' ? 'sel' : ''}" data-nav="${base}tagged/">${ic('<rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="12" cy="10" r="3"/><path d="M6.500 19c1-3 3-4 5.500-4s4.500 1 5.500 4"/>')}<span>TAGGED</span></div></nav>
            <div class="ig-grid">${tiles}</div>${empty}
            <div class="ig-foot">Meta · About · Help · Privacy · Terms &nbsp;|&nbsp; © 2026 Instagram from Meta</div></div>`;
    },
    after: (root, ctx) => {
        const p = XP_PROFILES.instagram;
        root.querySelectorAll('[data-hl]').forEach(h => h.addEventListener('click', () => openStory(+h.dataset.hl)));
        root.querySelectorAll('[data-post]').forEach(t => t.addEventListener('click', () => {
            const list = p.grid.filter(g => tab === 'posts' || g.reel), g = list[+t.dataset.post];
            const need = what => realAttr(URLS.ig, 'Instagram', what + ' needs you to be logged in on Instagram. This opens the real profile in a new tab.');
            const o = ctx.overlay(`<div class="ig-postview"><div class="ig-pimg"><img src="${H(g.img)}"></div><div class="ig-pside"><div class="ig-phead"><img src="${H(p.avatar)}"><b>${H(p.username)}</b></div>
                <div class="ig-pbody"><span class="ig-dim">No caption.</span></div><div class="ig-pact"><span class="ig-heart" ${need('Liking a post')}>&#9825;</span><span ${need('Commenting')}>&#128172;</span></div>
                <div class="ig-pcom" ${need('Commenting')}>Log in to like or comment.</div></div><span class="ig-pclose">&times;</span></div>`, 'dark');
            o.querySelector('.ig-pclose').onclick = () => ctx.closeOverlay();
        }));
        function openStory(start) {
            let i = start, timer = null, t0 = 0; const DUR = 5000;
            const o = ctx.overlay(`<div class="ig-story"><div class="ig-sbars"></div><div class="ig-shead"><img src="${H(p.avatar)}"><b>${H(p.username)}</b><span class="ig-sx">&times;</span></div><div class="ig-sstage"><img class="ig-scover"><div class="ig-slabel"></div></div><div class="ig-snav prev">&#10094;</div><div class="ig-snav next">&#10095;</div></div>`, 'dark black');
            const bars = o.querySelector('.ig-sbars'), cover = o.querySelector('.ig-scover'), label = o.querySelector('.ig-slabel');
            const stop = () => { clearInterval(timer); document.removeEventListener('keydown', key); }; o._stop = stop;
            const show = n => { if (n < 0) n = 0; if (n >= p.highlights.length) { ctx.closeOverlay(); return; } i = n; const h = p.highlights[i]; cover.src = h.img; label.textContent = h.label;
                bars.innerHTML = p.highlights.map((_, k) => `<i><b style="width:${k < i ? 100 : 0}%"></b></i>`).join(''); t0 = Date.now(); clearInterval(timer);
                timer = setInterval(() => { const f = Math.min(1, (Date.now() - t0) / DUR), b = bars.children[i] && bars.children[i].firstChild; if (b) b.style.width = (f * 100) + '%'; if (f >= 1) show(i + 1); }, 60); };
            const key = e => { if (e.key === 'Escape') ctx.closeOverlay(); if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); }; document.addEventListener('keydown', key);
            o.querySelector('.ig-sx').onclick = () => ctx.closeOverlay(); o.querySelector('.prev').onclick = () => show(i - 1); o.querySelector('.next').onclick = () => show(i + 1);
            show(start);
        }
    }
});

/* ==================================================================================================
   VISMAY.XP — About Me and My Projects ("YouTube edition"), as pages inside the browser.
   Projects come from projects-data.js — the one file you edit to add projects.
   ================================================================================================== */
const pjImg = f => (!f ? '' : (/[\/:]/.test(f) ? f : PROJECT_IMAGE_DIR + f));
const pjCat = id => (PROJECT_CATEGORIES.find(c => c.id === id) || { label: 'Other' }).label;
function pjAgo(d) {
    if (!d) return '';
    const [y, m] = d.split('-').map(Number), n = new Date(), mo = (n.getFullYear() - y) * 12 + (n.getMonth() + 1 - m);
    if (mo <= 0) return 'This month'; if (mo === 1) return '1 month ago'; if (mo < 12) return mo + ' months ago';
    const yr = Math.floor(mo / 12); return yr + (yr === 1 ? ' year ago' : ' years ago');
}
const pjMeta = pr => [pjCat(pr.category), pjAgo(pr.date)].filter(Boolean).join(' • ');
const YT_ICON = {
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    brain: '<path d="M9.500 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 5.500 1V4.500A2 2 0 0 0 9.500 4zM14.500 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-5.500 1"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.500 3.500 3.500 14.500 0 18M12 3c-3.500 3.500-3.500 14.500 0 18"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 0 0-4-10z"/>',
    moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'
};
const ytIcon = n => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${YT_ICON[n] || ''}</svg>`;
function ytHeader(q) {
    return `<header class="yt-head"><a class="yt-logo" data-nav="http://vismay.xp/projects"><span class="yt-mark"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M8 5v14l11-7z" fill="#fff"/></svg></span><b>MyProjects</b></a>
        <div class="yt-search"><input class="yt-q" type="text" placeholder="Search" value="${H(q || '')}"><button class="yt-sbtn">&#128269;</button></div>
        <div class="yt-soc"><button class="yt-theme" title="Light / Dark" data-theme>${ytIcon(ST.dark ? 'sun' : 'moon')}</button>
        <a data-nav="${URLS.li}" title="LinkedIn">${IC.in.replace(/width="16" height="16"/, 'width="30" height="30"')}</a><a data-nav="${URLS.ig}" title="Instagram">${IC.ig.replace(/width="16" height="16"/, 'width="30" height="30"')}</a><a data-nav="${URLS.gh}" title="GitHub">${IC.mark.replace(/width="32" height="32"/, 'width="30" height="30"')}</a></div></header>`;
}
function ytWire(root, ctx, onSearch) {
    const q = root.querySelector('.yt-q'), rt = root.querySelector('.yt');
    if (onSearch) q.addEventListener('input', () => onSearch(q.value));
    q.addEventListener('keydown', e => { if (e.key === 'Enter' && !onSearch) ctx.navigate('http://vismay.xp/projects?q=' + encodeURIComponent(q.value.trim())); });
    root.querySelector('.yt-sbtn').addEventListener('click', () => { if (!onSearch) ctx.navigate('http://vismay.xp/projects?q=' + encodeURIComponent(q.value.trim())); });
    root.querySelector('[data-theme]').addEventListener('click', e => { ST.dark = !ST.dark; rt.classList.toggle('yt-dark', ST.dark); rt.classList.toggle('yt-light', !ST.dark); e.currentTarget.innerHTML = ytIcon(ST.dark ? 'sun' : 'moon'); });
}
const ytTheme = () => ST.dark ? 'yt-dark' : 'yt-light';
function pjCard(pr, i) {
    const badge = pr.badge || (pr.images && pr.images.length ? (pr.images.length + 1) + ' Items' : '');
    return `<div class="yt-card" data-nav="http://vismay.xp/projects/${i}" data-cat="${H(pr.category || 'other')}" data-q="${H((pr.title + ' ' + (pr.brief || '') + ' ' + (pr.tags || []).join(' ')).toLowerCase())}">
        <div class="yt-thumb"><span class="yt-fb">${H((pr.title || '?')[0])}</span><img src="${H(pjImg(pr.image))}" alt="" onerror="this.remove()">${badge ? `<span class="yt-badge">${H(badge)}</span>` : ''}</div>
        <div class="yt-meta"><img class="yt-av" src="${H(XP_PROFILES.linkedin.avatar)}" alt=""><div><div class="yt-title">${H(pr.title)}</div><div class="yt-sub">${H(pr.brief || '')}</div><div class="yt-sub dim">${H(pjMeta(pr))}</div></div></div></div>`;
}

SITE.vx = function (u) {
    const p = u.pathname.replace(/\/+$/, ''), m = /^\/projects\/(\d+)$/.exec(p);
    if (m && PROJECTS[+m[1]]) return SITE.pjWatch(+m[1]);
    if (p === '/projects') return SITE.pjList(u.searchParams.get('q') || '');
    return SITE.about();
};

SITE.pjList = q0 => ({
    cls: 'site-vx', title: () => 'My Projects',
    render: () => `<div class="yt ${ytTheme()}">${ytHeader(q0)}<div class="yt-body"><nav class="yt-nav">${PROJECT_CATEGORIES.map((c, i) => `<button class="yt-navbtn${i === 0 ? ' sel' : ''}" data-cat="${H(c.id)}" title="${H(c.label)}">${ytIcon(c.icon)}<span>${H(c.label)}</span></button>`).join('')}</nav>
        <main class="yt-main"><div class="yt-grid">${PROJECTS.map(pjCard).join('')}</div><div class="yt-none" hidden>No projects match your search.</div></main></div></div>`,
    after: (root, ctx) => {
        let cat = 'all', q = q0.toLowerCase();
        const cards = [...root.querySelectorAll('.yt-card')], none = root.querySelector('.yt-none');
        const apply = () => { let n = 0; cards.forEach(c => { const ok = (cat === 'all' || c.dataset.cat === cat) && (!q || c.dataset.q.includes(q)); c.style.display = ok ? '' : 'none'; if (ok) n++; }); none.hidden = n > 0; };
        ytWire(root, ctx, v => { q = v.trim().toLowerCase(); apply(); });
        root.querySelectorAll('.yt-navbtn').forEach(b => b.addEventListener('click', () => { cat = b.dataset.cat; root.querySelectorAll('.yt-navbtn').forEach(x => x.classList.toggle('sel', x === b)); apply(); }));
        apply();
    }
});
SITE.pjWatch = i => {
    const pr = PROJECTS[i];
    return {
        cls: 'site-vx', title: () => pr.title + ' - My Projects',
        render: () => {
            const gal = [pr.image].concat(pr.images || []);
            const description = (pr.description || pr.brief || '').split(/\n\s*\n/).map(p => `<p>${H(p)}</p>`).join('');
            const next = PROJECTS.map((x, k) => [x, k]).filter(([, k]) => k !== i).slice(0, 8).map(([x, k]) => `<div class="yt-ncard" data-nav="http://vismay.xp/projects/${k}"><div class="yt-nthumb"><span class="yt-fb">${H(x.title[0])}</span><img src="${H(pjImg(x.image))}" alt="" onerror="this.remove()"></div><div><div class="yt-title sm">${H(x.title)}</div><div class="yt-sub dim">${H(pjMeta(x))}</div></div></div>`).join('');
            return `<div class="yt ${ytTheme()}">${ytHeader('')}<div class="yt-wbody"><div class="yt-wmain">
                <div class="yt-player"><span class="yt-fb big">${H(pr.title[0])}</span><img class="yt-pimg" src="${H(pjImg(pr.image))}" alt="" onerror="this.remove()"></div>
                ${gal.length > 1 ? `<div class="yt-gal">${gal.map((g, k) => `<img class="${k === 0 ? 'sel' : ''}" src="${H(pjImg(g))}" data-g="${H(pjImg(g))}" alt="">`).join('')}</div>` : ''}
                <h1 class="yt-wtitle">${H(pr.title)}</h1>
                <div class="yt-chan"><img class="yt-av lg" src="${H(XP_PROFILES.linkedin.avatar)}" alt=""><div class="yt-cn"><b>Vismay Rao BN</b><span>${H(XP_PROFILES.linkedin.headline)}</span></div>
                  <div class="yt-acts">${pr.url ? `<button class="yt-btn red" data-nav="${H(pr.url)}">${IC.mark.replace(/width="32" height="32"/, 'width="16" height="16"')} View on GitHub</button>` : ''}
                  ${pr.demo ? `<button class="yt-btn" data-demo>Live demo &#8599;</button>` : ''}${pr.url ? '<button class="yt-btn" data-copy>Copy link</button>' : ''}</div></div>
                <div class="yt-desc"><div class="yt-dmeta"><b>${H(pjMeta(pr))}</b></div>${description}
                  ${(pr.tags || []).length ? `<div class="yt-tags">${pr.tags.map(t => `<span>#${H(t.replace(/\s+/g, ''))}</span>`).join('')}</div>` : ''}</div>
                </div><aside class="yt-next"><h3>Up next</h3>${next}</aside></div></div>`;
        },
        after: (root, ctx) => {
            ytWire(root, ctx, null);
            root.querySelectorAll('[data-g]').forEach(g => g.addEventListener('click', () => { const pim = root.querySelector('.yt-pimg'); if (pim) pim.src = g.dataset.g; root.querySelectorAll('[data-g]').forEach(x => x.classList.toggle('sel', x === g)); }));
            const d = root.querySelector('[data-demo]'); if (d) d.addEventListener('click', () => window.open(pr.demo, '_blank', 'noopener'));
            root.querySelector('[data-copy]')?.addEventListener('click', () => { ghCopy(pr.url); ctx.toast('GitHub link copied to your clipboard'); });
        }
    };
};

/* ---------- About Me (XP explorer look: blue task-pane sidebar + big heading + photo beside each paragraph) ---------- */
SITE.about = () => ({
    cls: 'site-vx', title: () => 'About Me',
    render: () => {
        const A = XP_PROFILES.about, soc = [['LinkedIn', URLS.li, './assets/images/linkedin.png'], ['Instagram', URLS.ig, './assets/images/insta.png'], ['GitHub', URLS.gh, './assets/images/github.png']];
        const box = (t, body) => `<div class="ab-box"><div class="ab-bh" data-fold><span>${H(t)}</span><i class="ab-chev">&#9650;</i></div><div class="ab-bb">${body}</div></div>`;
        return `<div class="ab"><div class="ab-bar">
                <button class="ab-tb" data-nav="http://vismay.xp/projects"><img src="./assets/images/projects.png" alt=""> My Projects</button>
                <button class="ab-tb" onclick="openWindow('resume')"><img src="./assets/images/resume.png" alt=""> My Resume</button>
                <button class="ab-tb" onclick="openWindow('contact')"><img src="./assets/images/email.png" alt=""> Contact Me</button></div>
            <div class="ab-cols"><aside class="ab-side">
                ${box('Social Links', soc.map(s => `<a class="ab-item" data-nav="${H(s[1])}"><img src="${H(s[2])}" alt="">${H(s[0])}</a>`).join(''))}
                ${box('Skills', A.skills.map(s => `<div class="ab-item"><span class="ab-ico">${s[0]}</span>${H(s[1])}</div>`).join(''))}
                ${box('Software', A.software.map(s => `<div class="ab-item"><span class="ab-ico">${s[0]}</span>${H(s[1])}</div>`).join(''))}
                ${box('Technologies', (A.technologies || []).map(t => `<div class="ab-item ab-tech"><span class="ab-ico">&#9656;</span><span>${H(t[0])}<small>${H(t[1])}</small></span></div>`).join(''))}
            </aside><main class="ab-main"><h1>About Me</h1>
                ${A.paragraphs.map(p => `<div class="ab-row"><img class="ab-pic" src="${H(p.img)}" alt=""><p>${H(p.text)}</p></div>`).join('')}
            </main></div></div>`;
    },
    after: root => root.querySelectorAll('[data-fold]').forEach(h => h.addEventListener('click', () => h.parentElement.classList.toggle('closed')))
});
