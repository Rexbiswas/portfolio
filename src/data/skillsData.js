import { portfolioData } from './portfolioData';

const byId = Object.fromEntries(portfolioData.technicalSkills.map((c) => [c.id, c.items || []]));

export const SKILLS_DASHBOARD_CATEGORIES = [
  {
    id: 'frontend',
    label: 'Frontend',
    legend: 'Frontend & UI Skills',
    address: 'about:skills#frontend',
    skills: [
      ...(byId.frontend || []).map((name) => ({ name, type: 'Frontend Framework / UI', level: 88 })),
      ...(byId.ui3d || []).map((name) => ({ name, type: 'UI / 3D / Animation', level: 84 })),
      ...(byId.languages || [])
        .filter((l) => ['JavaScript ES6+', 'HTML5', 'CSS3', 'TypeScript'].includes(l))
        .map((name) => ({ name, type: 'Core Web Language', level: 90 })),
    ],
    capabilities: [
      'Responsive desktop and mobile interfaces with React 19, Next.js 16, Vite 6, and Tailwind CSS v4',
      'Interactive motion & 3D WebGL experiences using Three.js, React Three Fiber, GSAP, Framer Motion, and Lenis',
      'Institutional & e-commerce UI refinement audited with Google Lighthouse (INSD SEO 100/100, Accessibility 85/100)',
      'Component architecture and client-side routing with React Router v7',
    ],
  },
  {
    id: 'backend',
    label: 'Backend',
    legend: 'Backend & Database Skills',
    address: 'about:skills#backend',
    skills: [
      ...(byId.backend || []).map((name) => ({ name, type: 'Backend & Real-Time', level: 85 })),
      ...(byId.databases || []).map((name) => ({ name, type: 'Database / ORM', level: 82 })),
      ...(byId.languages || [])
        .filter((l) => ['Python', 'R', 'C', 'C++'].includes(l))
        .map((name) => ({ name, type: 'Programming Language', level: 78 })),
    ],
    capabilities: [
      'REST API design and Express.js / Node.js / NestJS / FastAPI service integration',
      'Real-time bidirectional communication using Socket.IO and WebSockets (Digital Times)',
      'Database persistence and schema modeling with MongoDB/Mongoose, PostgreSQL, Prisma, Redis, MySQL, and SQLite',
      'Automated email & PDF receipt workflows via Nodemailer and jsPDF',
    ],
  },
  {
    id: 'devops',
    label: 'DevOps',
    legend: 'Deployment, Quality & Hosting',
    address: 'about:skills#devops',
    skills: [
      { name: 'Vercel', type: 'Deployment & Hosting', level: 88 },
      { name: 'Git', type: 'Version Control', level: 88 },
      { name: 'GitHub', type: 'Source Hosting & Workflows', level: 88 },
      { name: 'npm', type: 'Package Publishing (@rexbiswas/devkit)', level: 85 },
      { name: 'Concurrently', type: 'Multi-Process Pipelines', level: 82 },
      { name: 'Google Lighthouse', type: 'SEO & Accessibility Auditing', level: 85 },
    ],
    capabilities: [
      'Full-stack concurrent development pipelines pairing frontend apps with Express & Socket.IO backends',
      'Staging and production deployment on Vercel with SEO and accessibility auditing',
      'Open-source npm package publishing and tree-shakeable ESM/CJS distribution (@rexbiswas/devkit)',
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    legend: 'Developer Tooling & Testing',
    address: 'about:skills#tools',
    skills: (byId.tools || []).map((name) => ({ name, type: 'Developer Tooling / Testing', level: 84 })),
    capabilities: [
      'VS Code Extension API architecture with CSP-protected WebviewView and Command Palette commands (Syncode Phase 1)',
      'Automated test coverage with Mocha and VS Code test runners',
      'Code quality enforcement and linting with ESLint 9',
      'Modular TypeScript/JavaScript developer utilities with zero runtime dependencies',
    ],
  },
];

export const skillsData = {
  categories: portfolioData.technicalSkills,
  dashboardCategories: SKILLS_DASHBOARD_CATEGORIES,
  allSkills: portfolioData.technicalSkills.flatMap((cat) =>
    cat.items.map((name) => ({
      name,
      category: cat.category,
      categoryId: cat.id,
    }))
  ),
};
