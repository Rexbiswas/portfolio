/**
 * Centralized Windows 95/98 Theme Manager & CSS Design-Token Applicator.
 */
export const BUILT_IN_THEMES = {
  'win95-classic': {
    id: 'win95-classic',
    name: 'Windows 95 Classic',
    wallpaper: { type: 'color', color: '#008080', image: '/wallpaper.jpg', mode: 'stretch' },
    appearance: {
      activeTitleBg: 'linear-gradient(90deg, #000080, #000080)',
      inactiveTitleBg: 'linear-gradient(90deg, #808080, #808080)',
      titleTextActive: '#ffffff',
      titleTextInactive: '#c0c0c0',
      winBg: '#c0c0c0',
      winText: '#000000',
      borderLight: '#ffffff',
      borderShadow: '#808080',
      borderDark: '#000000',
      selectionBg: '#000080',
      selectionText: '#ffffff',
      fontFamily: '"MS Sans Serif", Tahoma, sans-serif',
      fontSize: 11,
    },
  },
  'win98-classic': {
    id: 'win98-classic',
    name: 'Windows 98 Classic',
    wallpaper: { type: 'image', color: '#008080', image: '/wallpaper.jpg', mode: 'stretch' },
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
    },
  },
  'winxp-luna': {
    id: 'winxp-luna',
    name: 'Windows XP Luna',
    wallpaper: { type: 'image', color: '#245edb', image: '/wallpaper.jpg', mode: 'stretch' },
    appearance: {
      activeTitleBg: 'linear-gradient(90deg, #0054e3, #3d95ff)',
      inactiveTitleBg: 'linear-gradient(90deg, #7a96df, #a6bdf2)',
      titleTextActive: '#ffffff',
      titleTextInactive: '#e8efff',
      winBg: '#ece9d8',
      winText: '#000000',
      borderLight: '#ffffff',
      borderShadow: '#aca899',
      borderDark: '#003c74',
      selectionBg: '#316ac5',
      selectionText: '#ffffff',
      fontFamily: 'Tahoma, "MS Sans Serif", sans-serif',
      fontSize: 11,
    },
  },
  'win98-high-contrast': {
    id: 'win98-high-contrast',
    name: 'Windows 98 High Contrast',
    wallpaper: { type: 'color', color: '#000000', image: '/wallpaper.jpg', mode: 'stretch' },
    appearance: {
      activeTitleBg: 'linear-gradient(90deg, #800080, #800080)',
      inactiveTitleBg: 'linear-gradient(90deg, #222222, #444444)',
      titleTextActive: '#ffffff',
      titleTextInactive: '#cccccc',
      winBg: '#000000',
      winText: '#00ff00',
      borderLight: '#ffffff',
      borderShadow: '#c0c0c0',
      borderDark: '#ffffff',
      selectionBg: '#008000',
      selectionText: '#ffffff',
      fontFamily: 'Tahoma, sans-serif',
      fontSize: 12,
    },
  },
  'win-desert': {
    id: 'win-desert',
    name: 'Windows Desert',
    wallpaper: { type: 'color', color: '#a28d6b', image: '/wallpaper.jpg', mode: 'stretch' },
    appearance: {
      activeTitleBg: 'linear-gradient(90deg, #008080, #76b5b5)',
      inactiveTitleBg: 'linear-gradient(90deg, #a28d6b, #d5ccb9)',
      titleTextActive: '#ffffff',
      titleTextInactive: '#4a3e2e',
      winBg: '#d5ccb9',
      winText: '#221c14',
      borderLight: '#f4efe6',
      borderShadow: '#8c7a5b',
      borderDark: '#3c3124',
      selectionBg: '#008080',
      selectionText: '#ffffff',
      fontFamily: 'Tahoma, sans-serif',
      fontSize: 11,
    },
  },
  'win-forest': {
    id: 'win-forest',
    name: 'Windows Forest',
    wallpaper: { type: 'color', color: '#274e2d', image: '/wallpaper.jpg', mode: 'stretch' },
    appearance: {
      activeTitleBg: 'linear-gradient(90deg, #2b5b33, #6ca374)',
      inactiveTitleBg: 'linear-gradient(90deg, #6e7b68, #b8c2b0)',
      titleTextActive: '#ffffff',
      titleTextInactive: '#2f3a2c',
      winBg: '#c9d2c0',
      winText: '#142214',
      borderLight: '#eff4ea',
      borderShadow: '#6d7a64',
      borderDark: '#1c2b1c',
      selectionBg: '#2b5b33',
      selectionText: '#ffffff',
      fontFamily: 'Tahoma, sans-serif',
      fontSize: 11,
    },
  },
  'win-ocean': {
    id: 'win-ocean',
    name: 'Windows Ocean',
    wallpaper: { type: 'color', color: '#1b4965', image: '/wallpaper.jpg', mode: 'stretch' },
    appearance: {
      activeTitleBg: 'linear-gradient(90deg, #0b5280, #5fa8d3)',
      inactiveTitleBg: 'linear-gradient(90deg, #5c768d, #a9c0d1)',
      titleTextActive: '#ffffff',
      titleTextInactive: '#1b3144',
      winBg: '#c6d8e4',
      winText: '#081c2c',
      borderLight: '#eef7fc',
      borderShadow: '#63849c',
      borderDark: '#0e293d',
      selectionBg: '#0b5280',
      selectionText: '#ffffff',
      fontFamily: 'Tahoma, sans-serif',
      fontSize: 11,
    },
  },
  'win-midnight': {
    id: 'win-midnight',
    name: 'Windows Midnight',
    wallpaper: { type: 'color', color: '#121826', image: '/wallpaper.jpg', mode: 'stretch' },
    appearance: {
      activeTitleBg: 'linear-gradient(90deg, #1d3557, #457b9d)',
      inactiveTitleBg: 'linear-gradient(90deg, #2b2d42, #4a4e69)',
      titleTextActive: '#f1faee',
      titleTextInactive: '#a8b2c1',
      winBg: '#252a38',
      winText: '#e6edf5',
      borderLight: '#5a6378',
      borderShadow: '#151922',
      borderDark: '#090b10',
      selectionBg: '#3a6ea5',
      selectionText: '#ffffff',
      fontFamily: 'Tahoma, sans-serif',
      fontSize: 11,
    },
  },
};

/**
 * Applies appearance, accessibility, display, and cursor tokens onto the DOM root.
 */
export const applySettingsToDOM = (settings) => {
  if (typeof document === 'undefined' || !settings) return;
  const root = document.documentElement;
  const a11y = settings.accessibility || {};
  const app = settings.appearance || {};

  if (a11y.highContrast) {
    const hc = BUILT_IN_THEMES['win98-high-contrast'].appearance;
    root.style.setProperty('--win-bg', hc.winBg);
    root.style.setProperty('--win-text', hc.winText);
    root.style.setProperty('--win-border-light', hc.borderLight);
    root.style.setProperty('--win-border-shadow', hc.borderShadow);
    root.style.setProperty('--win-border-dark', hc.borderDark);
    root.style.setProperty('--title-bg-active', hc.activeTitleBg);
    root.style.setProperty('--title-bg-inactive', hc.inactiveTitleBg);
    root.style.setProperty('--title-text-active', hc.titleTextActive);
    root.style.setProperty('--title-text-inactive', hc.titleTextInactive);
    root.style.setProperty('--selection-bg', hc.selectionBg);
    root.style.setProperty('--selection-text', hc.selectionText);
  } else {
    root.style.setProperty('--win-bg', app.winBg || '#d4d0c8');
    root.style.setProperty('--win-text', app.winText || '#000000');
    root.style.setProperty('--win-border-light', app.borderLight || '#ffffff');
    root.style.setProperty('--win-border-shadow', app.borderShadow || '#808080');
    root.style.setProperty('--win-border-dark', app.borderDark || '#000000');
    root.style.setProperty('--title-bg-active', app.activeTitleBg || 'linear-gradient(90deg, #0a246a, #a6caf0)');
    root.style.setProperty('--title-bg-inactive', app.inactiveTitleBg || 'linear-gradient(90deg, #808080, #c0c0c0)');
    root.style.setProperty('--title-text-active', app.titleTextActive || '#ffffff');
    root.style.setProperty('--title-text-inactive', app.titleTextInactive || '#d4d0c8');
    root.style.setProperty('--selection-bg', app.selectionBg || '#0a246a');
    root.style.setProperty('--selection-text', app.selectionText || '#ffffff');
  }

  const fontSize = a11y.largeFont ? Math.max(13, (app.fontSize || 11) + 2) : (app.fontSize || 11);
  root.style.setProperty('--os-font-family', app.fontFamily || '"MS Sans Serif", Tahoma, sans-serif');
  root.style.setProperty('--os-font-size', `${fontSize}px`);
  root.style.setProperty('--os-titlebar-height', `${app.titleBarHeight || 20}px`);
  root.style.setProperty('--os-border-width', `${app.borderWidth || 2}px`);
  root.style.setProperty('--os-repeat-delay', `${settings.keyboard?.repeatDelay || 500}ms`);

  document.body.classList.toggle('os-reduced-motion', Boolean(a11y.reducedMotion));
  document.body.classList.toggle('os-enhanced-focus', Boolean(a11y.enhancedFocus));
  document.body.classList.toggle('os-high-contrast', Boolean(a11y.highContrast));
  document.body.classList.toggle('os-large-font', Boolean(a11y.largeFont));
  document.body.classList.toggle('os-flat-buttons', app.buttonStyle === 'flat');
  document.body.classList.toggle('os-no-shadows', app.windowShadows === false);

  const display = settings.display || {};
  document.body.classList.remove('os-depth-16bit', 'os-depth-256color');
  if (display.colorDepth === '16bit') document.body.classList.add('os-depth-16bit');
  if (display.colorDepth === '256color') document.body.classList.add('os-depth-256color');
};
