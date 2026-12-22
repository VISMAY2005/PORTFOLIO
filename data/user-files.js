/* ==========================================================================
   user-files.js — manifest of YOUR personal files (photos, achievements, certificates...)
   Add one record per file after copying the image into assets/user/<folder>/.
   Nothing here is invented: only files you list appear in the virtual C: drive.

   Record format:
   {
     filename:    'award-1.jpg',                       // file name inside assets/user/...
     displayName: 'Best Paper Presentation',           // shown in Explorer / viewer
     description: 'Short, accurate description',
     category:    'achievements/awards',               // one of the folders below
     date:        '2024-05-16',                        // optional
     original:    './assets/user/achievements/awards/award-1.jpg',
     thumbnail:   './assets/user/achievements/awards/award-1-thumb.jpg',  // optional; generated if absent
     vpath:       'C:\\Documents and Settings\\Vismay\\My Pictures\\Achievements\\Awards\\award-1.jpg'
   }

   category -> virtual folder (under C:\Documents and Settings\Vismay\My Pictures):
     achievements/academic     -> Achievements\Academic
     achievements/awards       -> Achievements\Awards
     achievements/recognitions -> Achievements\Recognitions
     achievements/certificates -> Achievements\Certificates
     photography/nature        -> My Photography\Nature      (portraits, architecture, experimental, other likewise)
     profile                   -> Profile Photos
     workshops                 -> Workshops
     memories                  -> Memories

   PROFILE PHOTO: the About page / Search knowledge panel / Start Menu use the entry flagged
   `primaryProfile: true`. It must be the SECOND image of the collection you supply
   (collection order, not alphabetical). Until you supply it, the existing assets/images/profile.jpeg is
   used as a placeholder and is clearly marked in README.
   ========================================================================== */
window.USER_FILES = [
    /* add your records here */
];

const VX_FOLDER_FOR = {
    'achievements/academic': 'Achievements\\Academic', 'achievements/awards': 'Achievements\\Awards',
    'achievements/recognitions': 'Achievements\\Recognitions', 'achievements/certificates': 'Achievements\\Certificates',
    'photography/nature': 'My Photography\\Nature', 'photography/portraits': 'My Photography\\Portraits',
    'photography/architecture': 'My Photography\\Architecture', 'photography/experimental': 'My Photography\\Experimental',
    'photography/other': 'My Photography\\Other', 'profile': 'Profile Photos', 'workshops': 'Workshops', 'memories': 'Memories'
};
// fill in vpath automatically from category when it is omitted
window.USER_FILES.forEach(f => { if (!f.vpath && VX_FOLDER_FOR[f.category]) f.vpath = 'C:\\Documents and Settings\\Vismay\\My Pictures\\' + VX_FOLDER_FOR[f.category] + '\\' + f.filename; });

// The single profile image used by About, Search knowledge panel, Start Menu, Messenger.
window.PROFILE_PHOTO = (window.USER_FILES.find(f => f.primaryProfile) || {}).original || './assets/images/profile.jpeg';

// About page's first photograph = the primary profile photo (placeholder until the real one is supplied)
if (typeof XP_PROFILES !== 'undefined' && XP_PROFILES.about && XP_PROFILES.about.paragraphs[0]) XP_PROFILES.about.paragraphs[0].img = window.PROFILE_PHOTO;
