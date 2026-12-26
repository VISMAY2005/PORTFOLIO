/* ==========================================================================
   achievements-data.js — EDIT THIS FILE to add achievements. Nothing here is invented:
   only entries you have verified are listed.

   Each entry:
     type          'research' | 'innovation' | 'award'
                     research   -> a research presentation (collaborative unless collaborators is empty)
                     innovation -> a project / innovation (collaborative unless collaborators is empty)
                     award      -> an individual award or prize
     kind          the category label shown on the card
     collaborators ['Name', ...]   shown on the card; leave out / empty for individual work
     achievement   result text for individual awards (e.g. 'Second Prize Winner')
     source        { name, url }  OPTIONAL — only add it when you have a real link
     image / certificate / photos   OPTIONAL — see "Pictures and certificates" below

   Pictures and certificates (no code editing needed):
     Drop the file into assets/media/gallery/certificates/ (certificates) or assets/media/gallery/<any category>/
     (photographs) and start its file name with the entry id, e.g.  photography-second-prize.jpg ,
     photography-second-prize-2.jpg , smart-bandage-certificate.png — it is attached to that card
     automatically. You can still set `image` / `certificate` below by hand if you prefer.
   ========================================================================== */
window.ACHIEVEMENTS = [
    {
        id: 'best-nss-volunteer',
        type: 'award',
        title: 'Best NSS Volunteer',
        kind: 'National Service Scheme',
        description: 'Received the Best NSS Volunteer award for 2023–2026.',
        date: '', dateLabel: '2023–2026',
        collaborators: [],
        achievement: 'Best NSS Volunteer',
        category: 'achievements/awards'
    },
    {
        id: 'ncp-2024-ai-guidelines',
        type: 'research',
        title: 'National Conference Paper Presentation (Collaborative)',
        kind: 'Research Presentation',
        description: 'Presented a collaborative research paper titled \'Adopting and expanding more guidelines for AI generation from military uses to health care applications.\'',
        institution: 'MS Ramaiah College of Arts, Science and Commerce',
        date: '2024-05-16',
        dateLabel: '16 May 2024',
        collaborators: ['Naveen B.'],
        image: '',
        certificate: '',
        source: { name: 'MS Ramaiah College of Arts, Science and Commerce', url: 'https://www.msrcasc.edu.in/bsc-ele-achievements' },
        category: 'achievements/academic'
    },
    {
        id: 'smart-bandage',
        type: 'innovation',
        title: 'Smart Bandage System',
        kind: 'Collaborative Innovation',
        description: 'An award-winning innovation project developed collaboratively, focusing on the application of smart technology in healthcare.',
        institution: '',
        date: '2025-08-01',
        dateLabel: '01 August 2025',
        collaborators: ['Nanditha PS', 'Varsha V'],
        image: '',
        certificate: '',
        source: { name: 'Vismay\'s LinkedIn profile', url: 'https://www.linkedin.com/in/vismay-rao-bn-22ba78376/' },
        category: 'achievements/awards'
    },
    {
        id: 'accident-prevention-glasses',
        type: 'innovation',
        title: 'Accident Prevention Glasses',
        kind: 'Collaborative Innovation',
        description: 'Our team won first prize for Accident Prevention Glasses.',
        achievement: 'First Prize',
        institution: '',
        date: '', dateLabel: '',
        collaborators: ['Naveen B.', 'Nanditha'],
        image: '', certificate: '',
        source: { name: 'Vismay\'s LinkedIn profile', url: 'https://www.linkedin.com/in/vismay-rao-bn-22ba78376/' },
        category: 'achievements/awards'
    },
    {
        id: 'photography-second-prize',
        type: 'award',
        title: 'Photography Competition - Second Prize',
        kind: 'Photography / Creative Achievement',
        description: 'Secured second prize in a photography competition conducted at my college.',
        institution: '',
        date: '', dateLabel: '',
        collaborators: [],
        achievement: 'Second Prize Winner',
        image: '', certificate: '',
        category: 'achievements/awards'
    }
];

/* Workshops & media (verified sources only). */
window.WORKSHOPS = [
    {
        id: 'gsss-ds-workshop',
        title: 'Mastering Core Fundamentals | Workshop on Data Structures and Applications',
        institution: 'GSSS Institute of Engineering and Technology for Women',
        role: 'Workshop session',
        description: 'Workshop video published by GSSS Institute of Engineering and Technology for Women on Facebook.',
        url: 'https://www.facebook.com/gsssietwofficial/videos/-mastering-core-fundamentals-workshop-on-data-structures-applications-building-s/1132244643085274/',
        embed: 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent('https://www.facebook.com/gsssietwofficial/videos/-mastering-core-fundamentals-workshop-on-data-structures-applications-building-s/1132244643085274/') + '&show_text=false',
        source: 'Facebook - GSSS Institute of Engineering and Technology for Women'
    }
];
window.MEDIA_SOURCES = [
    {
        id: 'instagram-post-1',
        title: 'Instagram post',
        description: 'Original media post on Instagram. Open the original post to view its photos and caption.',
        url: 'https://www.instagram.com/p/DdvLrrnk8X2/?img_index=2',
        embed: 'https://www.instagram.com/p/DdvLrrnk8X2/embed',
        source: 'Instagram'
    }
];
