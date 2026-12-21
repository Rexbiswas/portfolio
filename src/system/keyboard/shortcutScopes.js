/**
 * Shortcut Scopes & Priority Weights
 * Higher priority scopes take precedence when two shortcuts share a key combination.
 */
export const SHORTCUT_SCOPES = {
  MODAL: 'modal',
  START_MENU: 'startMenu',
  TASK_MANAGER: 'taskManager',
  KEYBOARD_SHORTCUTS: 'keyboardShortcuts',
  FILE_EXPLORER: 'fileExplorer',
  TERMINAL: 'terminal',
  NOTEPAD: 'notepad',
  CONTACT: 'contact',
  GITHUB_EXPLORER: 'githubExplorer',
  DISPLAY_PROPERTIES: 'displayProperties',
  WINDOW: 'window',
  DESKTOP: 'desktop',
  GLOBAL: 'global',
};

export const SCOPE_PRIORITY = {
  [SHORTCUT_SCOPES.MODAL]: 100,
  [SHORTCUT_SCOPES.START_MENU]: 90,
  [SHORTCUT_SCOPES.TASK_MANAGER]: 80,
  [SHORTCUT_SCOPES.KEYBOARD_SHORTCUTS]: 80,
  [SHORTCUT_SCOPES.FILE_EXPLORER]: 80,
  [SHORTCUT_SCOPES.TERMINAL]: 80,
  [SHORTCUT_SCOPES.NOTEPAD]: 80,
  [SHORTCUT_SCOPES.CONTACT]: 80,
  [SHORTCUT_SCOPES.GITHUB_EXPLORER]: 80,
  [SHORTCUT_SCOPES.DISPLAY_PROPERTIES]: 80,
  [SHORTCUT_SCOPES.WINDOW]: 50,
  [SHORTCUT_SCOPES.DESKTOP]: 40,
  [SHORTCUT_SCOPES.GLOBAL]: 10,
};
