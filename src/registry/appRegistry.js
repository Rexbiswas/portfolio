import React, { lazy } from 'react';
import { Win98Icon } from '../components/os/Win98Icon';

// Lazy-loaded applications for optimal bundle splitting
const FileExplorer = lazy(() => import('../components/FileExplorer').then(m => ({ default: m.FileExplorer })));
const MyComputer = lazy(() => import('../apps/MyComputer/MyComputer').then(m => ({ default: m.MyComputer })));
const ProjectShowcase = lazy(() => import('../components/ProjectShowcase').then(m => ({ default: m.ProjectShowcase })));
const ResumeViewer = lazy(() => import('../components/ResumeViewer').then(m => ({ default: m.ResumeViewer })));
const DisplayProperties = lazy(() => import('../components/DisplayProperties').then(m => ({ default: m.DisplayProperties })));
const Notepad = lazy(() => import('../components/Notepad').then(m => ({ default: m.Notepad })));
const RecycleBin = lazy(() => import('../components/RecycleBin').then(m => ({ default: m.RecycleBin })));
const Help = lazy(() => import('../components/Help').then(m => ({ default: m.Help })));
const AboutMe = lazy(() => import('../components/AboutMe').then(m => ({ default: m.AboutMe })));
const Skills = lazy(() => import('../components/Skills').then(m => ({ default: m.Skills })));
const Experience = lazy(() => import('../components/Experience').then(m => ({ default: m.Experience })));
const Terminal = lazy(() => import('../apps/terminal/Terminal').then(m => ({ default: m.Terminal })));
const Contact = lazy(() => import('../apps/contact/Contact').then(m => ({ default: m.Contact })));
const GitHubExplorer = lazy(() => import('../apps/github-explorer/GitHubExplorer').then(m => ({ default: m.GitHubExplorer })));
const KeyboardShortcuts = lazy(() => import('../apps/KeyboardShortcuts/KeyboardShortcuts').then(m => ({ default: m.KeyboardShortcuts })));
const TaskManager = lazy(() => import('../apps/TaskManager/TaskManager').then(m => ({ default: m.TaskManager })));
const ControlPanel = lazy(() => import('../apps/ControlPanel/ControlPanel').then(m => ({ default: m.ControlPanel })));
const Calculator = lazy(() => import('../apps/Calculator/Calculator').then(m => ({ default: m.Calculator })));
const AppManager = lazy(() => import('../apps/AppManager/AppManager').then(m => ({ default: m.AppManager })));
const SearchOS = lazy(() => import('../apps/SearchOS/SearchOS').then(m => ({ default: m.SearchOS })));
const Education = lazy(() => import('../apps/Education/Education').then(m => ({ default: m.Education })));
const OsAiShell = lazy(() => import('../apps/OsAi/OsAiShell').then(m => ({ default: m.OsAiShell })));

/**
 * Centralized Application Registry
 * Single source of truth for Desktop, Start Menu, Taskbar, and WindowManager.
 */
export const appRegistry = {
  myComputer: {
    id: 'myComputer',
    title: 'My Computer',
    desktopLabel: 'My Computer',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'my-computer', size }),
    category: 'system',
    defaultSize: { width: 680, height: 420 },
    minSize: { width: 320, height: 240 },
    defaultPosition: { x: 140, y: 45 },
    singleInstance: true,
    desktopVisible: true,
    startMenuVisible: true,
    component: MyComputer,
  },

  fileExplorer: {
    id: 'fileExplorer',
    title: 'File Explorer',
    desktopLabel: 'File Explorer',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'file-explorer', size }),
    category: 'system',
    defaultSize: { width: 680, height: 420 },
    minSize: { width: 320, height: 240 },
    defaultPosition: { x: 150, y: 50 },
    singleInstance: true,
    desktopVisible: true,
    startMenuVisible: true,
    component: MyComputer,
  },

  projectShowcase: {
    id: 'projectShowcase',
    title: 'Projects Explorer',
    desktopLabel: 'Projects',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'folder', size }),
    titlebarIcon: () => React.createElement(Win98Icon, { name: 'projects', size: 14 }),
    category: 'portfolio',
    defaultSize: { width: 600, height: 340 },
    minSize: { width: 340, height: 240 },
    defaultPosition: { x: 340, y: 200 },
    singleInstance: true,
    desktopVisible: true,
    startMenuVisible: true,
    component: ProjectShowcase,
  },

  resume: {
    id: 'resume',
    title: 'Resume.exe',
    desktopLabel: 'Resume.exe',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'resume', size }),
    category: 'portfolio',
    defaultSize: { width: 800, height: 600 },
    minSize: { width: 340, height: 260 },
    defaultPosition: { x: 100, y: 50 },
    defaultMaximized: true,
    singleInstance: true,
    desktopVisible: true,
    startMenuVisible: true,
    component: ResumeViewer,
  },

  skills: {
    id: 'skills',
    title: 'Rishi Biswas - Skills Dashboard - Mozilla Firefox',
    desktopLabel: 'Skills',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'skills', size }),
    category: 'portfolio',
    defaultSize: { width: 620, height: 480 },
    minSize: { width: 340, height: 280 },
    defaultPosition: { x: 180, y: 65 },
    singleInstance: true,
    desktopVisible: true,
    startMenuVisible: true,
    component: Skills,
  },

  experience: {
    id: 'experience',
    title: 'Work Experience',
    desktopLabel: 'Experience',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'experience', size }),
    category: 'portfolio',
    defaultSize: { width: 540, height: 420 },
    minSize: { width: 340, height: 260 },
    defaultPosition: { x: 200, y: 100 },
    singleInstance: true,
    desktopVisible: true,
    startMenuVisible: true,
    component: Experience,
  },

  aboutMe: {
    id: 'aboutMe',
    title: 'About_Me.txt - Notepad',
    desktopLabel: 'About Me',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'about-me', size }),
    category: 'portfolio',
    defaultSize: { width: 500, height: 320 },
    minSize: { width: 300, height: 220 },
    defaultPosition: { x: 260, y: 140 },
    singleInstance: true,
    desktopVisible: true,
    startMenuVisible: true,
    component: AboutMe,
  },

  terminal: {
    id: 'terminal',
    title: 'Terminal.exe — Portfolio Shell',
    desktopLabel: 'Terminal.exe',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'terminal', size }),
    category: 'tools',
    defaultSize: { width: 580, height: 360 },
    minSize: { width: 320, height: 220 },
    defaultPosition: { x: 180, y: 120 },
    singleInstance: true,
    desktopVisible: false,
    startMenuVisible: true,
    component: Terminal,
  },

  orianAI: {
    id: 'orianAI',
    title: 'Persona AI — Portfolio Assistant',
    desktopLabel: 'Persona AI',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'os-ai', size }),
    category: 'ai',
    defaultSize: { width: 480, height: 420 },
    minSize: { width: 320, height: 280 },
    defaultPosition: { x: 280, y: 90 },
    singleInstance: true,
    desktopVisible: true,
    startMenuVisible: true,
    component: OsAiShell,
  },

  githubExplorer: {
    id: 'githubExplorer',
    title: 'GitHub Explorer',
    desktopLabel: 'GitHub Explorer',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'github-explorer', size }),
    category: 'portfolio',
    defaultSize: { width: 620, height: 420 },
    minSize: { width: 340, height: 280 },
    defaultPosition: { x: 220, y: 90 },
    singleInstance: true,
    desktopVisible: false,
    startMenuVisible: true,
    component: GitHubExplorer,
  },

  contact: {
    id: 'contact',
    title: 'Contact.exe — Address Book',
    desktopLabel: 'Contact.exe',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'contact', size }),
    category: 'portfolio',
    defaultSize: { width: 540, height: 390 },
    minSize: { width: 340, height: 280 },
    defaultPosition: { x: 240, y: 110 },
    singleInstance: true,
    desktopVisible: true,
    startMenuVisible: true,
    component: Contact,
  },

  displayProperties: {
    id: 'displayProperties',
    title: 'Control Panel — Display',
    desktopLabel: 'Control Panel',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'control-panel', size }),
    category: 'system',
    defaultSize: { width: 420, height: 360 },
    minSize: { width: 320, height: 280 },
    defaultPosition: { x: 220, y: 100 },
    singleInstance: true,
    desktopVisible: false,
    startMenuVisible: true,
    component: DisplayProperties,
  },

  notepad: {
    id: 'notepad',
    title: 'Untitled - Notepad',
    desktopLabel: 'Notepad',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'notepad', size }),
    category: 'tools',
    defaultSize: { width: 580, height: 380 },
    minSize: { width: 280, height: 200 },
    defaultPosition: { x: 230, y: 110 },
    singleInstance: true,
    desktopVisible: false,
    startMenuVisible: true,
    component: Notepad,
  },

  recycleBin: {
    id: 'recycleBin',
    title: 'Recycle Bin',
    desktopLabel: 'Recycle Bin',
    icon: (size = 32, opts = {}) => React.createElement(Win98Icon, { name: 'recycle-bin', size, isFull: !!opts.isFull }),
    category: 'system',
    defaultSize: { width: 650, height: 420 },
    minSize: { width: 320, height: 240 },
    defaultPosition: { x: 220, y: 90 },
    singleInstance: true,
    desktopVisible: true,
    startMenuVisible: false,
    component: RecycleBin,
  },

  help: {
    id: 'help',
    title: 'Windows Help',
    desktopLabel: 'Help',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'help', size }),
    category: 'system',
    defaultSize: { width: 550, height: 400 },
    minSize: { width: 320, height: 240 },
    defaultPosition: { x: 180, y: 120 },
    singleInstance: true,
    desktopVisible: false,
    startMenuVisible: false,
    component: Help,
  },

  keyboardShortcuts: {
    id: 'keyboardShortcuts',
    title: 'Keyboard Shortcuts.exe',
    desktopLabel: 'Keyboard Shortcuts',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'help', size }),
    category: 'tools',
    defaultSize: { width: 620, height: 430 },
    minSize: { width: 360, height: 280 },
    defaultPosition: { x: 190, y: 90 },
    singleInstance: true,
    desktopVisible: false,
    startMenuVisible: false,
    component: KeyboardShortcuts,
  },

  taskManager: {
    id: 'taskManager',
    title: 'Windows Task Manager',
    desktopLabel: 'Task Manager',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'terminal', size }),
    category: 'system',
    defaultSize: { width: 440, height: 340 },
    minSize: { width: 320, height: 240 },
    defaultPosition: { x: 250, y: 120 },
    singleInstance: true,
    desktopVisible: false,
    startMenuVisible: true,
    component: TaskManager,
  },

  controlPanel: {
    id: 'controlPanel',
    title: 'Control Panel',
    desktopLabel: 'Control Panel',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'control-panel', size }),
    category: 'system',
    defaultSize: { width: 640, height: 450 },
    minSize: { width: 380, height: 300 },
    defaultPosition: { x: 170, y: 70 },
    singleInstance: true,
    desktopVisible: false,
    startMenuVisible: true,
    component: ControlPanel,
  },

  calculator: {
    id: 'calculator',
    title: 'Calculator',
    desktopLabel: 'Calculator',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'calculator', size }),
    category: 'tools',
    defaultSize: { width: 510, height: 370 },
    minSize: { width: 340, height: 300 },
    defaultPosition: { x: 220, y: 95 },
    singleInstance: true,
    desktopVisible: false,
    startMenuVisible: true,
    component: Calculator,
  },

  appManager: {
    id: 'appManager',
    title: 'Application Manager',
    desktopLabel: 'App Manager',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'control-panel', size }),
    category: 'system',
    defaultSize: { width: 560, height: 400 },
    minSize: { width: 360, height: 280 },
    defaultPosition: { x: 190, y: 85 },
    singleInstance: true,
    desktopVisible: false,
    startMenuVisible: true,
    component: AppManager,
  },

  searchOS: {
    id: 'searchOS',
    title: 'Search Portfolio OS',
    desktopLabel: 'Search OS',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'search', size }),
    category: 'system',
    defaultSize: { width: 520, height: 380 },
    minSize: { width: 340, height: 260 },
    defaultPosition: { x: 210, y: 95 },
    singleInstance: true,
    desktopVisible: false,
    startMenuVisible: true,
    component: SearchOS,
  },

  education: {
    id: 'education',
    title: 'Education.exe',
    desktopLabel: 'Education',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'resume', size }),
    category: 'portfolio',
    defaultSize: { width: 520, height: 380 },
    minSize: { width: 320, height: 240 },
    defaultPosition: { x: 220, y: 110 },
    singleInstance: true,
    desktopVisible: false,
    startMenuVisible: true,
    component: Education,
  },

  weather: {
    id: 'weather',
    title: 'Weather',
    desktopLabel: 'Weather',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'help', size }),
    category: 'system',
    defaultSize: { width: 420, height: 340 },
    minSize: { width: 300, height: 240 },
    defaultPosition: { x: 240, y: 120 },
    singleInstance: true,
    desktopVisible: false,
    startMenuVisible: false,
    mobileSupport: 'supported',
    component: null,
  },

  torch: {
    id: 'torch',
    title: 'Torch',
    desktopLabel: 'Torch',
    icon: (size = 32) => React.createElement(Win98Icon, { name: 'help', size }),
    category: 'system',
    defaultSize: { width: 360, height: 320 },
    minSize: { width: 280, height: 220 },
    defaultPosition: { x: 260, y: 130 },
    singleInstance: true,
    desktopVisible: false,
    startMenuVisible: false,
    mobileSupport: 'supported',
    component: null,
  },
};

export const getRegistryApp = (id) => appRegistry[id] || null;
export const getDesktopRegistryApps = () => Object.values(appRegistry).filter(app => app.desktopVisible);
export const getStartMenuRegistryApps = () => Object.values(appRegistry).filter(app => app.startMenuVisible);

const MOBILE_DESKTOP_ONLY_IDS = new Set([
  'myComputer',
  'displayProperties',
  'notepad',
  'recycleBin',
  'help',
  'keyboardShortcuts',
  'taskManager',
  'appManager',
  'terminal',
  'searchOS',
]);

export const formatMobileAppName = (app) => {
  if (!app) return '';
  if (app.id === 'controlPanel') return 'Settings';
  const base = app.desktopLabel || app.title?.split('—')[0]?.trim() || app.id;
  return base.replace(/\.exe$/i, '').trim();
};

export const getMobileAppClassification = (appId) => {
  const app = appRegistry[appId];
  if (!app) return 'desktopOnly';
  if (app.mobileSupport) return app.mobileSupport;
  if (MOBILE_DESKTOP_ONLY_IDS.has(appId)) return 'desktopOnly';
  return 'supported';
};

export const getMobileRegistryApps = () =>
  Object.values(appRegistry)
    .filter((app) => app && app.id && getMobileAppClassification(app.id) !== 'desktopOnly')
    .map((app) => ({
      ...app,
      mobileName: formatMobileAppName(app),
      mobileSupport: getMobileAppClassification(app.id),
    }));
