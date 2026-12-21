import { portfolioData } from '../../data/portfolioData.js';

export const executeTerminalCommand = (rawInput, { openWindow, clearHistory }) => {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) return [];

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const arg = parts.slice(1).join(' ').toLowerCase();

  const { profile, professionalSummary, technicalSkills, projects, additionalProjects, experience, education } = portfolioData;

  switch (cmd) {
    case 'help':
      return [
        'Portfolio OS Simulation Terminal — Built-in Commands:',
        '  help          List available commands',
        '  about         Display developer summary',
        '  whoami        Display developer profile',
        '  skills        Display technical skills',
        '  projects      List portfolio projects',
        '  experience    Display work experience',
        '  education     Display education history',
        '  contact       Display contact information',
        '  github        Display GitHub profile URL',
        '  date          Display current date',
        '  time          Display current time',
        '  ver           Display Portfolio OS version',
        '  neofetch      Display Portfolio OS system info',
        '  open <app>    Open app: projects | resume | contact | github',
        '  clear / cls   Clear terminal output',
      ];

    case 'about':
      return [
        `${profile.name} — ${profile.headline}`,
        '',
        professionalSummary,
      ];

    case 'whoami':
      return [
        `User:     ${profile.name}`,
        `Role:     ${profile.role}`,
        `Location: ${profile.location}`,
        `GitHub:   @${profile.githubUsername}`,
      ];

    case 'skills':
      return technicalSkills.map(
        (cat) => `[${cat.category}] ${cat.items.join(', ')}`
      );

    case 'projects':
      return [
        'Selected Projects:',
        ...projects.map((p, i) => `  ${i + 1}. ${p.title} (${p.stack.join(', ')})`),
        '',
        'Additional Projects:',
        ...additionalProjects.map((p) => `  • ${p.title} — ${p.installCmd}`),
      ];

    case 'experience':
      return experience.flatMap((exp) => [
        `${exp.role} — ${exp.company} (${exp.period})`,
        ...exp.points.map((pt) => `  • ${pt}`),
      ]);

    case 'education':
      return education.map(
        (ed) => `• ${ed.institution} — ${ed.degree} (${ed.period})`
      );

    case 'contact':
      return [
        `Email:     ${profile.email}`,
        `Phone:     ${profile.phone}`,
        `Location:  ${profile.location}`,
        `LinkedIn:  ${profile.linkedin}`,
        `Portfolio: ${profile.portfolio}`,
      ];

    case 'github':
      return [
        `GitHub Username: ${profile.githubUsername}`,
        `Profile URL:     ${profile.githubUrl}`,
        'Tip: Run "open github" to launch GitHub Explorer.',
      ];

    case 'date':
      return [`Current date: ${new Date().toLocaleDateString()}`];

    case 'time':
      return [`Current time: ${new Date().toLocaleTimeString()}`];

    case 'ver':
      return ['Rishi Portfolio OS [Version 2.0.1998] — Simulation Terminal'];

    case 'neofetch':
      return [
        '   _________   rishi@portfolio-os',
        '  |  Win98  |  -------------------',
        '  |   OS    |  OS: Retro Portfolio OS (Win98 + Lumia)',
        '  |_________|  Kernel: React 19 + Vite 6 + Zustand',
        `               User: ${profile.name}`,
        `               Role: ${profile.role}`,
        `               Projects: ${projects.length + additionalProjects.length}`,
        `               GitHub: ${profile.githubUrl}`,
      ];

    case 'clear':
    case 'cls':
      clearHistory();
      return null;

    case 'open': {
      const targetMap = {
        projects: 'projectShowcase',
        resume: 'resume',
        contact: 'contact',
        github: 'githubExplorer',
      };
      const winId = targetMap[arg];
      if (winId) {
        openWindow(winId);
        return [`Launching ${arg}...`];
      }
      return [
        `Unknown application "${arg || ''}".`,
        'Available targets: projects, resume, contact, github',
      ];
    }

    default:
      return [
        `'${trimmed}' is not recognized as an internal command.`,
        'Type "help" to see all supported commands.',
      ];
  }
};
