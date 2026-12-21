/**
 * Default configuration for all Windows 98 Control Panel & OS Settings.
 */
export const DEFAULT_OS_SETTINGS = {
  theme: {
    activeThemeId: 'win98-classic',
    customThemes: {},
  },
  appearance: {
    activeTitleBg: 'linear-gradient(90deg, #0a246a, #a6caf0)',
    inactiveTitleBg: 'linear-gradient(90deg, #808080, #c0c0c0)',
    titleTextActive: '#ffffff',
    titleTextInactive: '#d4d0c8',
    winBg: '#d4d0c8',
    winText: '#000000',
    borderLight: '#ffffff',
    borderShadow: '#808080',
    borderDark: '#000000',
    selectionBg: '#0a246a',
    selectionText: '#ffffff',
    fontFamily: '"MS Sans Serif", Tahoma, sans-serif',
    fontSize: 11,
    titleBarHeight: 20,
    borderWidth: 2,
    windowShadows: true,
    buttonStyle: 'classic', // 'classic' | 'flat'
  },
  display: {
    resolution: 'native', // 'native' | '1280x720' | '1024x768' | '800x600'
    colorDepth: '32bit', // '32bit' | '16bit' | '256color'
    scale: 1,
  },
  screenSaver: {
    enabled: false,
    type: 'starfield', // 'none' | 'blank' | 'starfield' | 'marquee'
    idleMinutes: 3,
    passwordProtected: false,
    marqueeText: 'Rishi Biswas — Portfolio OS',
  },
  windowPrefs: {
    openMode: 'double', // 'double' | 'single'
    bringToFront: true,
    rememberPositions: true,
    rememberSizes: true,
    minimizeAnimation: true,
    maximizeAnimation: true,
    snapping: true,
    alwaysOnTop: false,
    allowMultipleInstances: false,
  },
  taskbar: {
    locked: true,
    autoHide: false,
    showClock: true,
    showQuickLaunch: true,
    showLabels: true,
    groupSimilar: false,
    position: 'bottom', // 'bottom' | 'top' | 'left' | 'right'
    size: 'normal', // 'compact' | 'normal' | 'large'
    showDocuments: true,
    showSettings: true,
    showSearch: true,
    showRun: true,
    showHelp: true,
  },
  mouse: {
    primaryButton: 'left', // 'left' | 'right'
    doubleClickSpeed: 400, // ms
    pointerSpeed: 1,
    pointerScheme: 'default', // 'default' | 'large' | 'dark'
    pointerTrail: false,
    singleClickOpen: false,
  },
  keyboard: {
    repeatDelay: 500,
    repeatRate: 30,
    cursorBlinkRate: 530,
    showShortcutHints: true,
  },
  sounds: {
    scheme: 'windows-98', // 'windows-98' | 'minimal' | 'silent'
    volume: 0.6,
    muted: false,
    events: {
      startup: true,
      shutdown: true,
      error: true,
      warning: true,
      info: true,
      menuOpen: true,
      menuClose: false,
      windowOpen: true,
      windowClose: true,
      appLaunch: true,
      recycleEmpty: true,
    },
  },
  dateTime: {
    format24h: false,
    showSeconds: false,
    weekStart: 'sunday', // 'sunday' | 'monday'
    locale: 'en-US',
    timezone:
      typeof Intl !== 'undefined'
        ? Intl.DateTimeFormat().resolvedOptions().timeZone
        : 'UTC',
  },
  folderOptions: {
    singleClickOpen: false,
    showHiddenFiles: false,
    showFileExtensions: true,
    showThumbnails: true,
    showDetails: true,
    defaultView: 'grid', // 'grid' | 'list'
    defaultSort: 'name', // 'name' | 'type'
    showSidebar: true,
    confirmDelete: true,
  },
  recycleBin: {
    confirmDelete: true,
    maxStorageMB: 500,
    bypassRecycleBin: false,
  },
  accessibility: {
    highContrast: false,
    largeFont: false,
    reducedMotion: false,
    enhancedFocus: false,
    largeIcons: false,
    keyboardOnlyHints: true,
  },
  power: {
    plan: 'balanced', // 'balanced' | 'high-performance' | 'power-saver'
    dimAfterMinutes: 10,
    sleepAfterMinutes: 30,
  },
  user: {
    displayName: 'Rishi Biswas',
    role: 'Full Stack Developer',
    computerName: 'RISHI-WIN98-PC',
    workgroup: 'PORTFOLIO',
  },
};
