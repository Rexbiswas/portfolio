// Authoritative Portfolio Data — Derived from Rishi_Biswas_Full_Stack_Developer_CV.pdf

export const portfolioData = {
  profile: {
    name: 'Rishi Biswas',
    role: 'Full Stack Developer',
    headline: 'Full Stack Developer | Frontend & Web Applications',
    location: 'Karol Bagh, New Delhi, India',
    email: 'rexbiswas1@gmail.com',
    phone: '+91-9625065557',
    githubUsername: 'Rexbiswas',
    githubUrl: 'https://github.com/Rexbiswas',
    linkedin: 'https://www.linkedin.com/in/rishi-biswas-0474a6258/',
    portfolio: 'https://portfolio-nu-ivory-6osvaih25l.vercel.app/',
    avatar: 'https://ik.imagekit.io/c4aufc4vx/rishi_biswas_full_stack.jpg',
  },

  professionalSummary:
    'Full Stack Developer experienced in building responsive web applications using React, Next.js, Vite, Node.js, Express, MongoDB, PostgreSQL, and REST APIs. Experienced with real-time Socket.IO and WebSockets, D3.js data visualization, VS Code extension development, npm package publishing, and interactive frontend motion with Three.js, GSAP, Framer Motion, and Vercel deployment.',

  technicalSkills: [
    {
      id: 'languages',
      category: 'Languages',
      items: ['JavaScript', 'TypeScript', 'Python', 'R', 'C', 'C++', 'HTML5', 'CSS3'],
    },
    {
      id: 'frontend',
      category: 'Frontend',
      items: [
        'React 19',
        'Next.js 16',
        'Vite 6',
        'React Router v7',
        'React Compiler',
        'Tailwind CSS v4',
        'Bootstrap',
        'DaisyUI',
        'jQuery',
        'Responsive Design',
      ],
    },
    {
      id: 'backend',
      category: 'Backend & Real-Time',
      items: [
        'Node.js',
        'Express.js',
        'NestJS',
        'FastAPI',
        'PHP',
        'REST APIs',
        'Socket.IO',
        'WebSockets',
        'Nodemailer',
        'jsPDF',
      ],
    },
    {
      id: 'databases',
      category: 'Databases & ORM',
      items: ['MongoDB', 'Mongoose', 'PostgreSQL', 'Prisma', 'Redis', 'MySQL', 'SQLite'],
    },
    {
      id: 'ui3d',
      category: 'UI, 3D & Data Visualization',
      items: [
        'Three.js',
        'React Three Fiber',
        'Drei',
        'D3.js',
        'WebGL',
        'GSAP',
        'Framer Motion',
        'Lenis',
        'Matter.js',
        'SplitType',
        'Swiper',
      ],
    },
    {
      id: 'tools',
      category: 'Tools & Testing',
      items: [
        'Git',
        'GitHub',
        'npm',
        'Vercel',
        'VS Code Extension API',
        'Mocha',
        'ESLint 9',
        'Concurrently',
        'Visual Studio Code',
        'Cursor',
      ],
    },
  ],

  experience: [
    {
      id: 'freelance-insd',
      role: 'Freelance Web Developer & Designer',
      company: 'International School of Design (INSD)',
      period: 'February 2026',
      location: 'Karol Bagh, New Delhi, India',
      tech: ['GSAP', 'Lenis', 'Three.js', 'Responsive Design', 'Google Lighthouse', 'Vercel'],
      livePreview: 'https://insd-project.vercel.app/',
      onsiteLive: 'https://insd.edu.in/',
      points: [
        'Developed and refined responsive institutional web interfaces.',
        'Translated stakeholder requirements and brand direction into accessible desktop and mobile layouts.',
        'Engineered smooth scrolling and interactive motion workflows using GSAP, Lenis, and Three.js.',
        'Integrated frontend media assets and modular UI components.',
        'Audited staging and production deployments using Google Lighthouse (SEO and accessibility audited).',
      ],
    },
  ],

  projects: [
    {
      id: 'syncode',
      title: 'Syncode — Collaborative Coding VS Code Extension (Phase 1)',
      shortTitle: 'Syncode',
      stack: ['TypeScript', 'VS Code API', 'WebviewView', 'Mocha'],
      desc: 'Collaborative coding extension inspired by Live Share, with room management, participant presence, roles, and shared workspace previews inside the editor sidebar.',
      highlights: [
        '7 Command Palette commands',
        '5 configurable extension settings',
        'Modular TypeScript services',
        'CSP-protected WebviewView',
        'Automated Mocha and VS Code test coverage',
      ],
      github: 'https://github.com/Rexbiswas/syncode',
      live: null,
    },
    {
      id: 'digitaltimes',
      title: 'Digital Times — Real-Time Digital Publication Platform',
      shortTitle: 'Digital Times',
      stack: ['Next.js 16', 'React 19', 'Socket.IO', 'D3.js', 'Express.js', 'MongoDB/Mongoose'],
      desc: 'Real-time digital news publication platform pairing a Next.js frontend with a dedicated Express and Socket.IO backend for live editorial updates.',
      highlights: [
        'Full-stack concurrent development pipeline',
        'RSS parsing & automated Cron jobs',
        'JWT security',
        'Real-time editorial updates via Socket.IO',
        'D3.js data visualizations & Lighthouse SEO/accessibility audited',
      ],
      live: 'https://digitaltimes.vercel.app/',
      github: 'https://github.com/Rexbiswas/digitaltimes',
    },
    {
      id: 'coralcookies',
      title: 'Coral Cookies — Interactive 3D & Physics E-Commerce Storefront',
      shortTitle: 'Coral Cookies',
      stack: ['React 19', 'Vite 6', 'Express.js', 'MongoDB', 'Three.js', 'Matter.js', 'GSAP', 'Framer Motion'],
      desc: 'Interactive full-stack e-commerce storefront featuring product browsing, cart state management, checkout routing, and automated order receipts.',
      highlights: [
        'React storefront with Express ESM API server',
        'MongoDB/Mongoose checkout persistence',
        'Nodemailer email receipts & jsPDF invoices',
        '3D WebGL scenes & Matter.js physics interactions',
        'Lighthouse audited',
      ],
      live: 'https://coralcookies.vercel.app/',
      github: 'https://github.com/Rexbiswas/coralcookies',
    },
    {
      id: 'lumora-books',
      title: 'Lumora Books Library — 3D Interactive Book Library App',
      shortTitle: 'Lumora Books Library',
      stack: ['Next.js 16', 'React 19', 'Three.js', 'MongoDB/Mongoose'],
      desc: 'Interactive 3D book discovery and library management application.',
      highlights: [
        'Three.js scenes with React Three Fiber & Drei',
        'GSAP, Framer Motion, Lenis, SplitType, and Swiper',
        'React Compiler & Tailwind CSS v4',
        'MongoDB/Mongoose persistence',
        'Lighthouse audited',
      ],
      live: 'https://lumora-books-library.vercel.app/',
      github: 'https://github.com/Rexbiswas/lumora-books-library',
    },
  ],

  additionalProjects: [
    {
      id: 'rex-devkit',
      title: 'Rex DevKit — Open-Source JavaScript/TypeScript Developer Toolkit',
      shortTitle: 'Rex DevKit',
      packageName: '@rexbiswas/devkit',
      installCmd: 'npm install @rexbiswas/devkit',
      website: 'https://rexdev-web.rexbiswas1.workers.dev/',
      stack: ['JavaScript', 'TypeScript', 'ESM/CJS', 'ESLint', 'Prettier'],
      desc: 'Modular JavaScript and TypeScript utility toolkit with tree-shakeable ESM/CJS entry points.',
      highlights: [
        '7 core utility modules',
        '59 typed functions',
        '0 runtime dependencies',
        'Unit testing & type checking',
        'ESLint, Prettier, and package export verification',
      ],
    },
  ],

  education: [
    {
      id: 'ignou',
      institution: 'Indira Gandhi National Open University (IGNOU)',
      degree: 'B.A. (Hons) Economics',
      period: 'September 2022 – 2025',
    },
    {
      id: 'cbse-12',
      institution: 'CBSE Senior Secondary (Class XII)',
      degree: 'Class XII',
      period: '2021 – 2022',
    },
    {
      id: 'cbse-10',
      institution: 'CBSE Secondary (Class X)',
      degree: 'Class X',
      period: '2019 – 2020',
    },
  ],

  certifications: [
    {
      id: 'linkedin-genai',
      title: 'Generative AI: From Prompts to Partnership',
      issuer: 'LinkedIn Learning',
      date: 'November 2026',
      skills: ['AI Literacy', 'Artificial Intelligence', 'Generative AI'],
    },
  ],

  socialLinks: [
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/rishi-biswas-0474a6258/',
    },
    {
      id: 'github',
      label: 'GitHub',
      url: 'https://github.com/Rexbiswas',
    },
    {
      id: 'email',
      label: 'Email',
      url: 'mailto:rexbiswas1@gmail.com',
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      url: 'https://wa.me/919625065557',
    },
    {
      id: 'portfolio',
      label: 'Portfolio',
      url: 'https://portfolio-nu-ivory-6osvaih25l.vercel.app/',
    },
  ],

  resume: {
    pdfPath: '/document/Rishi_Biswas_Full_Stack_Developer_CV.pdf',
    fileName: 'Rishi_Biswas_Full_Stack_Developer_CV.pdf',
  },
};
