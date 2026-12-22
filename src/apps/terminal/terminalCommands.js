import { portfolioData } from '../../data/portfolioData.js';
import { useFilesystemStore } from '../../system/filesystem/filesystemStore.js';
import { savePersistedFS } from '../../system/filesystem/filesystemPersistence.js';

const APP_TARGET_MAP = {
  projects: 'projectShowcase',
  project: 'projectShowcase',
  resume: 'resume',
  cv: 'resume',
  contact: 'contact',
  github: 'githubExplorer',
  skills: 'skills',
  experience: 'experience',
  education: 'education',
  about: 'aboutMe',
  aboutme: 'aboutMe',
  explorer: 'fileExplorer',
  fileexplorer: 'fileExplorer',
  mycomputer: 'myComputer',
  computer: 'myComputer',
  controlpanel: 'controlPanel',
  settings: 'controlPanel',
  calculator: 'calculator',
  calc: 'calculator',
  notepad: 'notepad',
  ai: 'orianAI',
  persona: 'orianAI',
  personaai: 'orianAI',
  taskmanager: 'taskManager',
  shortcuts: 'keyboardShortcuts',
  help: 'help',
  recyclebin: 'recycleBin',
  display: 'displayProperties',
};

function getNodeAtPath(fs, pathArr) {
  let curr = fs[pathArr[0]];
  for (let i = 1; i < pathArr.length; i += 1) {
    if (!curr || curr.type !== 'dir' || !curr.children?.[pathArr[i]]) return null;
    curr = curr.children[pathArr[i]];
  }
  return curr || null;
}

function resolvePath(fs, cwd, rawPath = '') {
  const cleaned = rawPath.trim().replace(/^["']|["']$/g, '').replace(/\//g, '\\');
  if (!cleaned || cleaned === '.') return [...cwd];
  if (cleaned === '\\' || cleaned.toUpperCase() === 'C:\\' || cleaned.toUpperCase() === 'C:') {
    return ['C:'];
  }

  let base = [...cwd];
  let rest = cleaned;
  if (/^[a-zA-Z]:/.test(cleaned)) {
    const drive = cleaned.slice(0, 2).toUpperCase();
    if (drive !== 'C:') return null;
    base = ['C:'];
    rest = cleaned.slice(2).replace(/^\\+/, '');
  } else if (cleaned.startsWith('\\')) {
    base = ['C:'];
    rest = cleaned.replace(/^\\+/, '');
  }

  const segments = rest.split('\\').filter(Boolean);
  for (const seg of segments) {
    if (seg === '.') continue;
    if (seg === '..') {
      if (base.length > 1) base.pop();
      continue;
    }
    const parentNode = getNodeAtPath(fs, base);
    if (!parentNode || parentNode.type !== 'dir' || !parentNode.children) return null;
    const matchKey = Object.keys(parentNode.children).find(
      (k) => k.toLowerCase() === seg.toLowerCase()
    );
    if (!matchKey) return null;
    base.push(matchKey);
  }
  return base;
}

function buildTreeLines(node, prefix = '') {
  if (!node || node.type !== 'dir' || !node.children) return [];
  const entries = Object.entries(node.children);
  const lines = [];
  entries.forEach(([name, child], idx) => {
    const isLast = idx === entries.length - 1;
    const branch = isLast ? '└── ' : '├── ';
    lines.push(`${prefix}${branch}${name}${child.type === 'dir' ? '\\' : ''}`);
    if (child.type === 'dir') {
      lines.push(...buildTreeLines(child, `${prefix}${isLast ? '    ' : '│   '}`));
    }
  });
  return lines;
}

export const executeTerminalCommand = (
  rawInput,
  { openWindow, closeWindow, clearHistory, cwd = ['C:', 'Users', 'Rishi'], setCwd, cmdHistory = [] } = {}
) => {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) return [];

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const rawArg = trimmed.slice(parts[0].length).trim();
  const arg = rawArg.toLowerCase();

  const { profile, professionalSummary, technicalSkills, projects, additionalProjects, experience, education } = portfolioData;
  const fsState = useFilesystemStore.getState();
  const fs = fsState.fs;

  // Handle drive switch like "C:", "F:", "D:"
  if (/^[a-zA-Z]:$/.test(cmd)) {
    const drive = cmd.toUpperCase();
    if (drive === 'C:') {
      setCwd?.(['C:']);
      return ['Switched to Local Disk (C:)'];
    }
    return [
      `Virtual drive ${drive} is not mounted in Portfolio OS.`,
      'Mounted drive: C:\\ (Local Disk)',
    ];
  }

  switch (cmd) {
    case 'help':
      return [
        'Portfolio OS Simulation Terminal — Supported Commands:',
        '  help               List available commands',
        '  dir / ls           List files & folders in current directory',
        '  cd <path>          Change directory (cd .., cd \\, cd Documents)',
        '  pwd                Print current working directory',
        '  tree               Display virtual directory tree',
        '  type / cat <file>  Display contents of a virtual file',
        '  mkdir / md <name>  Create a new virtual folder',
        '  touch <name>       Create a new virtual text file',
        '  del / rm <name>    Delete a virtual file or folder',
        '  find <query>       Search virtual files & portfolio items',
        '  about | whoami     Developer summary & profile',
        '  skills | projects  Technical skills & portfolio projects',
        '  experience         Work experience history',
        '  education          Education history',
        '  contact | github   Contact details & GitHub URL',
        '  open / start <app> Launch app (projects, resume, skills, ai, etc.)',
        '  date | time | ver  Date, time, and OS version',
        '  neofetch | sysinfo Portfolio OS system summary',
        '  echo <text>        Print text to terminal',
        '  history            Show command history',
        '  clear / cls        Clear terminal output',
        '  exit               Close Terminal.exe',
      ];

    case 'pwd':
      return [cwd.join('\\') || 'C:\\'];

    case 'cd':
    case 'chdir': {
      if (!rawArg) {
        return [cwd.length === 1 ? 'C:\\' : cwd.join('\\')];
      }
      const nextPath = resolvePath(fs, cwd, rawArg);
      if (!nextPath) {
        return [`The system cannot find the path specified: ${rawArg}`];
      }
      const targetNode = getNodeAtPath(fs, nextPath);
      if (!targetNode || targetNode.type !== 'dir') {
        return [`The directory name is invalid: ${rawArg}`];
      }
      setCwd?.(nextPath);
      return [];
    }

    case 'dir':
    case 'ls': {
      const targetPath = rawArg ? resolvePath(fs, cwd, rawArg) : cwd;
      if (!targetPath) {
        return [`File Not Found: ${rawArg}`];
      }
      const dirNode = getNodeAtPath(fs, targetPath);
      if (!dirNode || dirNode.type !== 'dir') {
        return [`Directory not found: ${rawArg}`];
      }
      const entries = Object.entries(dirNode.children || {});
      const dirLabel = targetPath.length === 1 ? 'C:\\' : targetPath.join('\\');
      const rows = entries.map(([name, child]) =>
        child.type === 'dir'
          ? `  <DIR>          ${name}`
          : `  ${String((child.content || '').length).padStart(8, ' ')} B     ${name}`
      );
      return [
        ` Directory of ${dirLabel}`,
        '',
        ...(rows.length > 0 ? rows : ['  (empty directory)']),
        `               ${entries.length} item(s)`,
      ];
    }

    case 'tree': {
      const targetPath = rawArg ? resolvePath(fs, cwd, rawArg) : cwd;
      if (!targetPath) return [`Path not found: ${rawArg}`];
      const dirNode = getNodeAtPath(fs, targetPath);
      if (!dirNode || dirNode.type !== 'dir') return [`Not a directory: ${rawArg}`];
      const treeLines = buildTreeLines(dirNode);
      return [targetPath.join('\\'), ...(treeLines.length > 0 ? treeLines : ['└── (empty)'])];
    }

    case 'type':
    case 'cat': {
      if (!rawArg) return ['Usage: type <filename>'];
      const filePath = resolvePath(fs, cwd, rawArg);
      if (!filePath) return [`The system cannot find the file specified: ${rawArg}`];
      const node = getNodeAtPath(fs, filePath);
      if (!node || node.type === 'dir') return [`Access denied or is a directory: ${rawArg}`];
      return (node.content || '(empty file)').split('\n');
    }

    case 'mkdir':
    case 'md': {
      if (!rawArg) return ['Usage: mkdir <folder_name>'];
      const folderName = rawArg.replace(/[\\/:*?"<>|]/g, '').trim();
      if (!folderName) return ['Invalid folder name.'];
      const cloned = structuredClone(fs);
      const parentNode = getNodeAtPath(cloned, cwd);
      if (!parentNode || parentNode.type !== 'dir') return ['Current directory is invalid.'];
      if (parentNode.children[folderName]) return [`A subdirectory or file "${folderName}" already exists.`];
      parentNode.children[folderName] = { type: 'dir', label: folderName, children: {} };
      savePersistedFS(cloned);
      fsState.setFsTree(cloned);
      return [`Directory created: ${folderName}`];
    }

    case 'touch': {
      if (!rawArg) return ['Usage: touch <filename>'];
      const fileName = rawArg.replace(/[\\/:*?"<>|]/g, '').trim();
      if (!fileName) return ['Invalid file name.'];
      const cloned = structuredClone(fs);
      const parentNode = getNodeAtPath(cloned, cwd);
      if (!parentNode || parentNode.type !== 'dir') return ['Current directory is invalid.'];
      if (parentNode.children[fileName]) return [`File "${fileName}" already exists.`];
      parentNode.children[fileName] = { type: 'file', content: '' };
      savePersistedFS(cloned);
      fsState.setFsTree(cloned);
      return [`File created: ${fileName}`];
    }

    case 'del':
    case 'rm': {
      if (!rawArg) return ['Usage: del <name>'];
      const cloned = structuredClone(fs);
      const parentNode = getNodeAtPath(cloned, cwd);
      if (!parentNode || parentNode.type !== 'dir') return ['Current directory is invalid.'];
      const matchKey = Object.keys(parentNode.children || {}).find(
        (k) => k.toLowerCase() === rawArg.toLowerCase()
      );
      if (!matchKey) return [`Could Not Find ${rawArg}`];
      delete parentNode.children[matchKey];
      savePersistedFS(cloned);
      fsState.setFsTree(cloned);
      return [`Deleted: ${matchKey}`];
    }

    case 'find':
    case 'grep': {
      if (!arg) return ['Usage: find <keyword>'];
      const hits = [];
      const walk = (node, p) => {
        if (!node || node.type !== 'dir' || !node.children) return;
        for (const [name, child] of Object.entries(node.children)) {
          const full = `${p}\\${name}`;
          if (name.toLowerCase().includes(arg)) hits.push(`[VFS] ${full}`);
          if (child.type === 'dir') walk(child, full);
        }
      };
      walk(fs['C:'], 'C:');
      projects.forEach((p) => {
        if (p.title.toLowerCase().includes(arg) || p.stack.some((s) => s.toLowerCase().includes(arg))) {
          hits.push(`[Project] ${p.title}`);
        }
      });
      return hits.length > 0 ? hits : [`No matches found for "${rawArg}".`];
    }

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
    case 'uname':
      return ['Rishi Portfolio OS [Version 2.0.1998] — Simulation Terminal'];

    case 'hostname':
      return ['RISHI-WIN98'];

    case 'echo':
      return [rawArg];

    case 'history':
      return cmdHistory.length > 0
        ? cmdHistory.map((c, i) => `  ${String(i + 1).padStart(2, ' ')}  ${c}`)
        : ['(command history is empty)'];

    case 'neofetch':
    case 'systeminfo':
    case 'sysinfo':
      return [
        '   _________   rishi@portfolio-os',
        '  |  Win98  |  -------------------',
        '  |   OS    |  OS: Retro Portfolio OS (Win98 + Lumia)',
        '  |_________|  Kernel: React 19 + Vite 6 + Zustand',
        `               User: ${profile.name}`,
        `               Role: ${profile.role}`,
        `               CWD: ${cwd.join('\\')}`,
        `               Projects: ${projects.length + additionalProjects.length}`,
        `               GitHub: ${profile.githubUrl}`,
      ];

    case 'clear':
    case 'cls':
      clearHistory?.();
      return null;

    case 'exit':
    case 'quit':
      closeWindow?.('terminal');
      return ['Closing Terminal...'];

    case 'open':
    case 'start': {
      const cleanTarget = arg.replace(/\.exe$/i, '').replace(/\s+/g, '');
      const winId = APP_TARGET_MAP[cleanTarget];
      if (winId) {
        openWindow?.(winId);
        return [`Launching ${rawArg}...`];
      }
      return [
        `Unknown application "${rawArg || ''}".`,
        'Available: projects, resume, skills, experience, education, about, contact, github, explorer, mycomputer, controlpanel, calculator, notepad, ai, taskmanager, shortcuts, help, recyclebin, display',
      ];
    }

    default:
      return [
        `'${trimmed}' is not recognized as an internal command.`,
        'Type "help" to see all supported commands.',
      ];
  }
};
