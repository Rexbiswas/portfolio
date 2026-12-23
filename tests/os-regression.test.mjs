import test from 'node:test';
import assert from 'node:assert/strict';

// Minimal browser globals shim for Zustand stores & persistence tests
const memStorage = new Map();
globalThis.localStorage = {
  getItem: (k) => (memStorage.has(k) ? memStorage.get(k) : null),
  setItem: (k, v) => memStorage.set(k, String(v)),
  removeItem: (k) => memStorage.delete(k),
  clear: () => memStorage.clear(),
};
if (typeof globalThis.window === 'undefined') {
  globalThis.window = {
    innerWidth: 1280,
    innerHeight: 800,
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  };
}
if (typeof globalThis.document === 'undefined') {
  globalThis.document = {
    documentElement: {
      style: { setProperty: () => {} },
      classList: { toggle: () => {}, add: () => {}, remove: () => {} },
      setAttribute: () => {},
      removeAttribute: () => {},
    },
    body: { classList: { toggle: () => {}, add: () => {}, remove: () => {} } },
    addEventListener: () => {},
    removeEventListener: () => {},
  };
}

const { portfolioData } = await import('../src/data/portfolioData.js');
const { SKILLS_DASHBOARD_CATEGORIES } = await import('../src/data/skillsData.js');
const { BUILT_IN_THEMES } = await import('../src/system/settings/themeManager.js');
const { createDefaultVirtualFS } = await import('../src/system/filesystem/virtualFileSystem.js');
const { getFileAssociation } = await import('../src/system/filesystem/fileAssociations.js');
const { useSettingsStore } = await import('../src/system/settings/settingsStore.js');
const { executeTerminalCommand } = await import('../src/apps/terminal/terminalCommands.js');
const { useStore } = await import('../src/store.js');
const {
  appRegistry,
  getDesktopRegistryApps,
  getStartMenuRegistryApps,
  getMobileRegistryApps,
  formatMobileAppName,
} = await import('../src/registry/appRegistry.js');
const { runUnifiedOsSearch } = await import('../src/services/searchService.js');
const { validateContactForm } = await import('../src/apps/contact/contactService.js');
const { mapWeatherCode, DEFAULT_WEATHER_COORDS } = await import('../src/services/weatherService.js');
const { getOsAiSuggestedActions } = await import('../src/services/osAiClient.js');

test('Portfolio data & CV skills categories are grounded and complete', () => {
  assert.equal(portfolioData.profile.name, 'Rishi Biswas');
  assert.equal(portfolioData.profile.email, 'rexbiswas1@gmail.com');
  assert.equal(portfolioData.resume.pdfPath, '/document/Rishi_Biswas_Full_Stack_Developer_CV.pdf');
  assert.equal(portfolioData.projects.length + portfolioData.additionalProjects.length, 5);
  assert.deepEqual(
    SKILLS_DASHBOARD_CATEGORIES.map((c) => c.id),
    ['frontend', 'backend', 'devops', 'tools']
  );
  SKILLS_DASHBOARD_CATEGORIES.forEach((cat) => {
    assert.ok(cat.skills.length > 0, `${cat.id} must have skills`);
    assert.ok(cat.capabilities.length > 0, `${cat.id} must have capabilities`);
  });
});

test('Theme manager includes all 8 built-in themes including Windows XP Luna', () => {
  const expectedIds = [
    'win95-classic',
    'win98-classic',
    'winxp-luna',
    'win98-high-contrast',
    'win-desert',
    'win-forest',
    'win-ocean',
    'win-midnight',
  ];
  for (const id of expectedIds) {
    const theme = BUILT_IN_THEMES[id];
    assert.ok(theme, `Missing theme ${id}`);
    assert.ok(theme.appearance?.winBg, `Theme ${id} missing winBg`);
    assert.ok(theme.appearance?.activeTitleBg, `Theme ${id} missing activeTitleBg`);
  }
});

test('Virtual filesystem & file associations behave as expected', () => {
  const vfs = createDefaultVirtualFS();
  const docs = vfs['C:']?.children?.Users?.children?.Rishi?.children?.Documents?.children;
  assert.ok(docs, 'Default Documents directory must exist');
  assert.ok(docs['Rishi_Biswas_CV.pdf']);
  assert.ok(docs['Projects.json']);
  assert.equal(getFileAssociation('Rishi_Biswas_CV.pdf').defaultApp, 'resume');
  assert.equal(getFileAssociation('Notes.txt').defaultApp, 'notepad');
});

test('Settings store updates, persists to localStorage, and resets cleanly', () => {
  const st = useSettingsStore.getState();
  st.applyTheme('winxp-luna');
  assert.equal(useSettingsStore.getState().settings.theme.activeThemeId, 'winxp-luna');
  assert.ok(globalThis.localStorage.getItem('portfolio_os_settings_v1'));

  st.restoreAllDefaults();
  assert.equal(useSettingsStore.getState().settings.theme.activeThemeId, 'win98-classic');
});

test('Terminal commands execute VFS navigation, CRUD, and app launch', () => {
  let cwd = ['C:', 'Users', 'Rishi'];
  const launched = [];
  const ctx = {
    cwd,
    setCwd: (next) => { cwd = next; },
    openWindow: (id) => launched.push(id),
    closeWindow: () => {},
    clearHistory: () => {},
    cmdHistory: [],
  };

  assert.deepEqual(executeTerminalCommand('pwd', ctx), ['C:\\Users\\Rishi']);
  const dirOut = executeTerminalCommand('dir', ctx);
  assert.ok(dirOut.some((l) => l.includes('Documents')));

  executeTerminalCommand('cd Documents', ctx);
  assert.deepEqual(cwd, ['C:', 'Users', 'Rishi', 'Documents']);

  const mkOut = executeTerminalCommand('mkdir TestFolder', ctx);
  assert.deepEqual(mkOut, ['Directory created: TestFolder']);

  const touchOut = executeTerminalCommand('touch notes.txt', ctx);
  assert.deepEqual(touchOut, ['File created: notes.txt']);

  const delOut = executeTerminalCommand('del notes.txt', ctx);
  assert.deepEqual(delOut, ['Deleted: notes.txt']);
  executeTerminalCommand('del TestFolder', ctx);

  const openOut = executeTerminalCommand('open projects', ctx);
  assert.deepEqual(launched, ['projectShowcase']);
  assert.ok(openOut[0].includes('Launching'));
});

test('Window manager & Notification Center lifecycle works in store', () => {
  const st = useStore.getState();
  st.openWindow('taskManager');
  assert.equal(useStore.getState().windows.taskManager.isOpen, true);

  st.minimizeWindow('taskManager');
  assert.equal(useStore.getState().windows.taskManager.isMinimized, true);

  st.focusWindow('taskManager');
  assert.equal(useStore.getState().windows.taskManager.isMinimized, false);
  assert.equal(useStore.getState().focusedWindow, 'taskManager');

  st.closeWindow('taskManager');
  assert.equal(useStore.getState().windows.taskManager.isOpen, false);
});

test('App registry & unified OS search discover desktop and mobile apps without .exe suffix', () => {
  assert.ok(getDesktopRegistryApps().length > 0);
  assert.ok(getStartMenuRegistryApps().length > 0);
  const mobileApps = getMobileRegistryApps();
  assert.ok(mobileApps.some((a) => a.id === 'orianAI' && a.mobileName === 'Persona AI'));
  assert.ok(mobileApps.some((a) => a.id === 'weather'));
  assert.ok(mobileApps.some((a) => a.id === 'torch'));
  assert.equal(formatMobileAppName(appRegistry.resume), 'Resume');

  const results = runUnifiedOsSearch({ query: 'Syncode', category: 'All', isMobile: false });
  assert.ok(results.some((r) => r.title.includes('Syncode')));
});

test('Contact form validation rejects invalid inputs and accepts valid submissions', () => {
  const emptyErr = validateContactForm({ name: '', email: '', subject: '', message: '' });
  assert.ok(emptyErr.name && emptyErr.email && emptyErr.subject && emptyErr.message);

  const emailErr = validateContactForm({
    name: 'Recruiter',
    email: 'not-an-email',
    subject: 'Role',
    message: 'Hello Rishi, interested in discussing a role.',
  });
  assert.ok(emailErr.email);

  const valid = validateContactForm({
    name: 'Recruiter',
    email: 'recruiter@example.com',
    subject: 'Interview',
    message: 'Hello Rishi, let us connect regarding Full-Stack opportunities.',
  });
  assert.equal(Object.keys(valid).length, 0);
});

test('Weather service maps weather codes & Persona AI suggests safe app actions', () => {
  assert.equal(DEFAULT_WEATHER_COORDS.label, 'Delhi, IN');
  assert.deepEqual(mapWeatherCode(0, true), { label: 'Clear', kind: 'sun' });
  assert.deepEqual(mapWeatherCode(61, true), { label: 'Rain', kind: 'rain' });

  const actions = getOsAiSuggestedActions('Tell me about Syncode projects and resume');
  assert.ok(actions.some((a) => a.appId === 'projectShowcase'));
  assert.ok(actions.some((a) => a.appId === 'resume'));
});
