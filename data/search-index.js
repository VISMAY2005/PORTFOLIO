/* ==========================================================================
   search-index.js — EDITABLE index for Vismay Search (the curated internal search engine).
   It controls what appears inside this portfolio. It does not influence Google's rankings.

   Entry fields: id, title, description, displayUrl, actualUrl, category, source, keywords[], priority,
                 image, internalRoute ('app:<appId>' | 'vx:<path>' | ''), external (true = opens a source card)
   category is one of: about | achievements | projects | workshops | photography | media | profiles
   `tabs` (optional) lists extra tabs an entry should appear under.
   ========================================================================== */
window.SEARCH_IDENTITY = {
    id: 'vismay-rao-bn', entityType: 'person', canonicalName: 'Vismay Rao BN',
    aliases: ['vismay', 'vismay rao', 'vismay rao bn', 'vismay rao b n', 'vismay2005'],
    primaryProfile: true, priority: 1000
};

window.SEARCH_CATEGORIES = [
    { id: 'all', label: 'All' }, { id: 'about', label: 'About' }, { id: 'achievements', label: 'Achievements' }, { id: 'projects', label: 'Projects' },
    { id: 'workshops', label: 'Workshops' }, { id: 'photography', label: 'Photography' }, { id: 'media', label: 'Media' }, { id: 'profiles', label: 'Professional Profiles' }
];

window.SEARCH_INDEX = [
    { id: 'about', title: 'About Vismay Rao BN - Portfolio', description: 'Computer Science and Electronics graduate, lead technical trainer of 500+ students, and AI/ML intern building reinforcement learning and embedded systems projects.', displayUrl: 'vismay.xp/about', actualUrl: 'http://vismay.xp/about', category: 'about', source: 'Vismay XP', keywords: ['about', 'profile', 'bio', 'introduction', 'who', 'skills', 'education', 'experience', 'ai', 'machine learning'], priority: 1000, image: '', internalRoute: 'vx:about', external: false, identity: true },
    { id: 'achievements-ramaiah', title: 'Achievements - MS Ramaiah College of Arts, Science and Commerce', description: 'Collaborative National Conference paper presentation by Vismay Rao BN and Naveen B on 16 May 2024: "Adopting and expanding more guidelines for AI generation from military uses to health care applications."', displayUrl: 'msrcasc.edu.in/bsc-ele-achievements', actualUrl: 'https://www.msrcasc.edu.in/bsc-ele-achievements', category: 'achievements', source: 'MS Ramaiah College of Arts, Science and Commerce', keywords: ['achievements', 'college', 'conference', 'paper', 'national conference', 'research', 'naveen', 'ramaiah', 'ai', 'healthcare', 'military'], priority: 900, image: '', internalRoute: '', external: true, identity: true },
    { id: 'achievements-app', title: 'My Achievements - Vismay XP', description: 'Best NSS Volunteer (2023–2026), first prize for Accident Prevention Glasses, research presentations and more.', displayUrl: 'vismay.xp/achievements', actualUrl: 'http://vismay.xp/achievements', category: 'achievements', source: 'Vismay XP', keywords: ['achievements', 'awards', 'certificates', 'recognition', 'best nss volunteer', 'first prize', 'smart bandage', 'accident prevention glasses', 'innovation'], priority: 880, image: '', internalRoute: 'app:achievements', external: false, identity: true },
    { id: 'workshop-gsss', title: 'Mastering Core Fundamentals | Workshop on Data Structures and Applications', description: 'Workshop video from GSSS Institute of Engineering and Technology for Women.', displayUrl: 'facebook.com/gsssietwofficial/videos', actualUrl: 'https://www.facebook.com/gsssietwofficial/videos/-mastering-core-fundamentals-workshop-on-data-structures-applications-building-s/1132244643085274/', category: 'workshops', tabs: ['media'], source: 'GSSS Institute of Engineering and Technology for Women (Facebook)', keywords: ['workshop', 'workshops', 'data structures', 'applications', 'gsss', 'instructor', 'lead instructor', 'trainer', 'teaching', 'video', 'media'], priority: 850, image: '', internalRoute: '', external: true, identity: true },
    { id: 'workshops-app', title: 'My Workshops - Vismay XP', description: 'Instructor experience, workshop topics, institutions, photographs and videos.', displayUrl: 'vismay.xp/workshops', actualUrl: 'http://vismay.xp/workshops', category: 'workshops', source: 'Vismay XP', keywords: ['workshops', 'instructor', 'lead instructor', 'trainer', 'teaching', 'sessions'], priority: 840, image: '', internalRoute: 'app:workshops', external: false, identity: true },
    { id: 'media-instagram-post', title: 'Instagram post - original media', description: 'Original media post on Instagram. Open the original post to view its photos and caption.', displayUrl: 'instagram.com/p/DdvLrrnk8X2', actualUrl: 'https://www.instagram.com/p/DdvLrrnk8X2/?img_index=2', category: 'media', source: 'Instagram', keywords: ['instagram', 'post', 'media', 'photos'], priority: 800, image: '', internalRoute: '', external: true, identity: true },
    { id: 'profile-linkedin', title: 'Vismay Rao BN - Lead Trainer and Software Developer | LinkedIn', description: 'Greater Bengaluru Area. Professional profile: experience, education and skills.', displayUrl: 'linkedin.com/in/vismay-rao-bn-22ba78376', actualUrl: 'https://www.linkedin.com/in/vismay-rao-bn-22ba78376/', category: 'profiles', source: 'LinkedIn', keywords: ['linkedin', 'professional', 'resume', 'career', 'experience', 'network'], priority: 700, image: '', internalRoute: '', external: false, identity: true },
    { id: 'profile-github', title: 'VISMAY2005 (Vismay Rao BN) · GitHub', description: 'Repositories and open-source code, including Windows-Xp, Apex-RL and Fly Brain Dino.', displayUrl: 'github.com/VISMAY2005', actualUrl: 'https://github.com/VISMAY2005', category: 'profiles', source: 'GitHub', keywords: ['github', 'code', 'repositories', 'repos', 'source', 'developer', 'open source'], priority: 690, image: '', internalRoute: '', external: false, identity: true },
    { id: 'profile-instagram', title: 'vismay._.1431 • Instagram photos and videos', description: 'Instagram profile: photography and design posts.', displayUrl: 'instagram.com/vismay._.1431', actualUrl: 'https://www.instagram.com/vismay._.1431/', category: 'profiles', tabs: ['media'], source: 'Instagram', keywords: ['instagram', 'insta', 'photos', 'photography', 'social'], priority: 680, image: '', internalRoute: '', external: false, identity: true },
    { id: 'photography-app', title: 'My Photography - Vismay XP', description: 'Photographs by Vismay organised by nature, portraits, architecture and experimental work, in C:\\Documents and Settings\\Vismay\\My Pictures.', displayUrl: 'vismay.xp/photography', actualUrl: 'http://vismay.xp/photography', category: 'photography', source: 'Vismay XP', keywords: ['photography', 'photos', 'pictures', 'photographer', 'nature', 'portraits', 'architecture', 'camera', 'lightroom'], priority: 600, image: '', internalRoute: 'app:photography', external: false, identity: true },
    { id: 'projects-app', title: 'My Projects - Vismay XP', description: 'Project gallery: AI and ML, web and other builds with screenshots, technologies, GitHub repositories and demos.', displayUrl: 'vismay.xp/projects', actualUrl: 'http://vismay.xp/projects', category: 'projects', source: 'Vismay XP', keywords: ['projects', 'portfolio', 'work', 'gallery', 'apps', 'github'], priority: 650, image: '', internalRoute: 'vx:projects', external: false, identity: true },
    { id: 'resume', title: 'Resume.pdf - Vismay Rao BN', description: 'Resume of Vismay Rao BN (PDF).', displayUrl: 'vismay.xp/resume', actualUrl: 'http://vismay.xp/resume', category: 'about', source: 'Vismay XP', keywords: ['resume', 'cv', 'pdf'], priority: 620, image: '', internalRoute: 'app:resume', external: false, identity: true }
];

// every project in projects-data.js becomes a searchable entry automatically
(function () {
    if (typeof PROJECTS === 'undefined') return;
    PROJECTS.forEach((p, i) => window.SEARCH_INDEX.push({
        id: 'project-' + i, title: p.title + ' - Project by Vismay Rao BN', description: p.brief || (p.description || '').slice(0, 180), displayUrl: 'vismay.xp/projects/' + i, actualUrl: 'http://vismay.xp/projects/' + i,
        category: 'projects', source: 'Vismay XP', keywords: ['project', 'projects'].concat((p.tags || []).map(t => String(t).toLowerCase()), String(p.title || '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean), [p.category || '']),
        priority: 560, image: p.image ? './assets/projects/' + p.image : '', internalRoute: 'vx:projects/' + i, external: false, identity: true, text: p.description || ''
    }));
})();
