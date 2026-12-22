/*
 * projects-data.js — THE ONLY FILE YOU NEED TO EDIT TO ADD / CHANGE PROJECTS.
 * ---------------------------------------------------------------------------
 * To add a project, copy one block below, paste it at the end of the list (before the final ]),
 * and change the fields. Newest projects look best at the TOP of the list — put new ones first.
 *
 *   title        Project name (shown on the card and the page title)
 *   image        File name of the thumbnail. Put the image file in:  assets/projects/
 *                (just the file name here, e.g. 'my-app.png'. Any size — it is cropped to 16:9.)
 *   images       OPTIONAL list of extra screenshots (file names in assets/projects/) for a gallery
 *   url          OPTIONAL GitHub repo URL (opens inside the window — /VISMAY2005/<repo>)
 *   demo         OPTIONAL live-demo link (opens in a real browser tab)
 *   brief        One short line shown under the title on the card
 *   description  Longer text shown on the project page
 *   category     'ai', 'web' or 'other'  — drives the filter icons on the left (see PROJECT_CATEGORIES)
 *   tags         OPTIONAL list of tech tags
 *   date         OPTIONAL 'YYYY-MM' (e.g. '2026-10') — shows "2 months ago" like YouTube
 *   badge        OPTIONAL text for the corner badge of the thumbnail (default: "N Items" if images[] is set)
 *
 * If an image file is missing, the card falls back to a plain gradient tile — nothing breaks.
 */
const PROJECT_IMAGE_DIR = './assets/projects/';

// Filter icons shown in the left rail of the gallery. Add/remove categories freely.
const PROJECT_CATEGORIES = [
    { id: 'all',   label: 'Home',        icon: 'home' },
    { id: 'ai',    label: 'AI & ML',     icon: 'brain' },
    { id: 'web',   label: 'Web',         icon: 'globe' },
    { id: 'other', label: 'Other',       icon: 'bulb' }
];

const PROJECTS = [
    {
        title: 'Apex RL',
        image: 'apex-rl.png',
        url: 'https://github.com/VISMAY2005/Apex---RL',
        brief: 'An AI that learns to race the Nürburgring Nordschleife.',
        description: 'ApexRL is a JavaScript-based reinforcement learning project that trains an AI to race on the Nürburgring Nordschleife using PPO, vehicle physics, and sensor-based perception.',
        category: 'ai',
        tags: ['JavaScript', 'Reinforcement Learning', 'PPO'],
    },
    {
        title: 'Fly Brain Dino',
        image: 'fly-brain-dino.png',
        url: 'https://github.com/VISMAY2005/FlyBrain-Dino1.1-Dino-Game--RL-NN-',
        brief: 'Real fly-brain connectome data + PPO playing a Dino game.',
        description: 'Fly Brain Dino 1.1: A hybrid AI experiment combining real fly-brain connectome data, neural networks, and PPO reinforcement learning in a custom Dino environment.',
        category: 'ai',
        tags: ['HTML', 'Neural Network', 'PPO', 'FlyWire'],
    },
    {
        title: 'Netflix Clone',
        category: 'web',
        tags: ['HTML','CSS','JavaScript'],
        image: 'project-netflix.png',
        url: 'https://github.com/VISMAY2005/Netflix-Clone',
        brief: 'A front-end clone of the Netflix browsing UI.',
        description: 'This project is a front-end clone of the Netflix browsing UI, built using HTML, CSS, and JavaScript. It replicates the layout and design of the Netflix homepage, including the navigation bar, movie thumbnails, and responsive design. Through this project, I learned about web development best practices, responsive design techniques, and how to create a visually appealing user interface.'
    },
    {
        title: 'Meesho Clone',
        category: 'web',
        tags: ['HTML','CSS','JavaScript'],
        image: 'project-meesho.png',
        url: 'https://github.com/VISMAY2005/Meesho-Clone',
        brief: 'A front-end clone of the Meesho shopping app.',
        description: 'This project is a front-end clone of the Meesho shopping app, built using HTML, CSS, and JavaScript. It replicates the layout and design of the Meesho homepage, including the navigation bar, product listings, and responsive design. Through this project, I learned about web development best practices, responsive design techniques, and how to create a visually appealing user interface.'
    },
    {
        title: 'Paytm Clone',
        category: 'web',
        tags: ['HTML','CSS','JavaScript'],
        image: 'project-paytm.png',
        url: 'https://github.com/VISMAY2005/Paytm-Clone',
        brief: 'A front-end clone of the Paytm payments UI.',
        description: 'This project is a front-end clone of the Paytm payments UI, built using HTML, CSS, and JavaScript. It replicates the layout and design of the Paytm payment page, including the navigation bar, payment options, and responsive design. Through this project, I learned about web development best practices, responsive design techniques, and how to create a visually appealing user interface.'
    },
    {
        title: 'Agri-Predict',
        category: 'ai',
        tags: ['Python','Machine Learning'],
        image: 'project-agri.png',
        url: 'https://github.com/VISMAY2005/Agri-Predict-An-Crop-Yeild-Predictor',
        brief: 'A crop-yield prediction tool.',
        description: 'This project is a crop-yield prediction tool, built using Python and machine learning algorithms. It analyzes various factors such as weather data, soil conditions, and historical yield data to predict future crop yields. Through this project, I learned about data analysis, machine learning techniques, and how to build predictive models.'
    },
    {
         title: 'Agri-Predict -V2',
        category: 'ai',
        tags: ['Python','AI','FAOSTAT'],
        image: 'project-agriv2.png',
        url: 'https://github.com/VISMAY2005/AgriPred--v2.0',
        brief: 'A crop-yield prediction tool.',
        description: 'AgriPredict is an AI-based crop prediction and simulation system designed to provide data-driven agricultural insights. Unlike the previous version, it integrates FAOSTAT data to build realistic agricultural scenarios using factors such as temperature, rainfall, irrigation, fertilizer usage, soil quality, and pest pressure. It uses a stacked ensemble of XGBoost, Random Forest, and Ridge Regression to predict crop yield and production, calculate confidence scores, and recommend the top 5 suitable crops. The system also provides an interactive Streamlit dashboard for easy simulation and analysis..'
    },
    {
        title: 'Sign Lang CNN',
        category: 'ai',
        tags: ['MediaPipe','CNN','Computer Vision'],
        image: 'project-sign.png',
        url: 'https://github.com/VISMAY2005/SIGN-LANGUAGE-USING-MediaPipe-and-CNN',
        brief: 'Sign-language recognition using MediaPipe and a CNN.',
        description: 'This project is a sign-language recognition system, built using MediaPipe for hand tracking and a Convolutional Neural Network (CNN) for classification. It can recognize various sign languages in real-time. Through this project, I learned about computer vision, deep learning, and how to build real-time applications.'
    },
    {
        title: 'Valentine Proposal',
        category: 'web',
        tags: ['HTML','CSS','JavaScript'],
        image: 'project-valentine.png',
        url: 'https://github.com/VISMAY2005/Valentine-Proposal-',
        brief: 'A creative way to propose to someone special.',
        description: 'This project is a creative way to propose to someone special, built using HTML, CSS, and JavaScript. It features a romantic design and interactive elements to make the proposal memorable. Through this project, I learned about web development best practices, responsive design techniques, and how to create a visually appealing user interface.'
    },
    {
        title: 'Windows XP Portfolio',
        category: 'web',
        tags: ['HTML','CSS','JavaScript'],
        image: 'project-xp.png',
        url: 'https://github.com/VISMAY2005/Windows-Xp',
        brief: 'A portfolio website inspired by Windows XP.',
        description: 'This project is a portfolio website inspired by the classic Windows XP interface, built using HTML, CSS, and JavaScript. It features a nostalgic design with interactive elements reminiscent of the original OS. Through this project, I learned about web development best practices, responsive design techniques, and how to create a visually appealing user interface. Still in progress, I am continuously adding more features and content to showcase my skills and projects.'
    },
    {
        title: 'MazeRL',
        category: 'ai',
        tags: ['JavaScript', 'Python', 'Reinforcement Learning', 'PPO', 'HTML Canvas'],
        image: 'mazerl.jpg',
        url: 'https://github.com/VISMAY2005/MazeRL/tree/main/MazeRL',
        brief: 'Watch an AI agent learn to escape a maze through trial and error.',
        description: [
            'MazeRL is an interactive reinforcement learning simulator. An agent starts at one corner of a grid maze and learns to reach the exit using Proximal Policy Optimization (PPO), implemented in JavaScript. It makes decisions from wall distances, visits to neighboring cells, its previous move, and an optional compass pointing toward the exit.',
            'Train on a fixed maze to see the route improve, or generate a fresh maze after each attempt to see how the agent handles unfamiliar layouts. A live chart compares successful routes against the shortest possible path. You can adjust the speed, switch to demonstration mode, and save or reload the trained network.',
            'To run it on Windows, open start.bat in the MazeRL folder with Python 3.8 or later installed. The simulation opens in your browser. The local Python server handles saving and loading, and the project runs offline without extra packages.'
        ].join('\n\n')
    }
];
