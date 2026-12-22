import { appRegistry } from '../../registry/appRegistry';

/**
 * Builds contextual Windows 98 menus for a given application ID and live OS state.
 */
export const getApplicationMenus = (appId, context = {}) => {
  const { windows = {}, focusedWindow, desktopFiles = [], isFullscreen = false, settings = {} } = context;
  const appMeta = appRegistry[appId];
  const appTitle = appMeta?.desktopLabel || appMeta?.title || appId;

  const openWindowItems = Object.keys(windows)
    .filter((id) => windows[id]?.isOpen)
    .map((id) => ({
      id: `win-focus-${id}`,
      label: appRegistry[id]?.desktopLabel || appRegistry[id]?.title || id,
      checked: focusedWindow === id,
      action: 'focusWindow',
      payload: id,
    }));

  const recentFileItems = (desktopFiles || []).slice(0, 5).map((f) => ({
    id: `recent-${f.id}`,
    label: f.name,
    action: 'openDesktopFile',
    payload: f,
  }));

  const commonWindowMenu = {
    id: 'window',
    label: 'Window',
    items: [
      { id: 'win-cascade', label: 'Cascade', action: 'cascadeWindows' },
      { id: 'win-tile-h', label: 'Tile Horizontally', action: 'tileHorizontally' },
      { id: 'win-tile-v', label: 'Tile Vertically', action: 'tileVertically' },
      { type: 'separator' },
      { id: 'win-min-all', label: 'Minimize All', action: 'minimizeAll' },
      { id: 'win-res-all', label: 'Restore All', action: 'restoreAll' },
      ...(openWindowItems.length > 0 ? [{ type: 'separator' }, ...openWindowItems] : []),
    ],
  };

  const commonToolsItems = [
    { id: 'tools-cp', label: 'Control Panel...', action: 'openApp', payload: 'controlPanel' },
    { id: 'tools-ks', label: 'Keyboard Shortcuts...', action: 'openApp', payload: 'keyboardShortcuts' },
    { id: 'tools-tm', label: 'Task Manager...', shortcut: 'Ctrl+Shift+Esc', action: 'openApp', payload: 'taskManager' },
    { id: 'tools-sys', label: 'System Information...', action: 'openControlApplet', payload: 'system' },
    { id: 'tools-a11y', label: 'Accessibility...', action: 'openControlApplet', payload: 'accessibility' },
  ];

  const commonHelpMenu = (helpLabel) => ({
    id: 'help',
    label: 'Help',
    items: [
      { id: 'help-contents', label: 'Help Contents', shortcut: 'F1', action: 'openApp', payload: 'help' },
      { id: 'help-app', label: helpLabel || `${appTitle} Help`, action: 'openApp', payload: 'help' },
      { id: 'help-ks', label: 'Keyboard Shortcuts', action: 'openApp', payload: 'keyboardShortcuts' },
      { type: 'separator' },
      { id: 'help-about-app', label: `About ${appTitle}...`, action: 'aboutApp', payload: appId },
      { id: 'help-about-os', label: 'About Portfolio OS...', action: 'aboutOS' },
    ],
  });

  switch (appId) {
    case 'fileExplorer':
    case 'myComputer':
      return [
        {
          id: 'file',
          label: 'File',
          items: [
            { id: 'fe-new-folder', label: 'New Folder', action: 'appCmd', payload: 'fe:newFolder' },
            { id: 'fe-new-doc', label: 'New Text Document', action: 'appCmd', payload: 'fe:newDoc' },
            { id: 'fe-open', label: 'Open...', action: 'openFilePicker' },
            { type: 'separator' },
            { id: 'fe-close', label: 'Close Window', shortcut: 'Alt+F4', action: 'closeCurrentWindow' },
          ],
        },
        {
          id: 'edit',
          label: 'Edit',
          items: [
            { id: 'fe-cut', label: 'Cut', shortcut: 'Ctrl+X', action: 'appCmd', payload: 'fe:cut' },
            { id: 'fe-copy', label: 'Copy', shortcut: 'Ctrl+C', action: 'appCmd', payload: 'fe:copy' },
            { id: 'fe-paste', label: 'Paste', shortcut: 'Ctrl+V', action: 'appCmd', payload: 'fe:paste' },
            { type: 'separator' },
            { id: 'fe-selall', label: 'Select All', shortcut: 'Ctrl+A', action: 'appCmd', payload: 'fe:selectAll' },
          ],
        },
        {
          id: 'view',
          label: 'View',
          items: [
            { id: 'fe-grid', label: 'Large Icons', checked: settings.folderOptions?.defaultView === 'grid', action: 'appCmd', payload: 'fe:viewGrid' },
            { id: 'fe-list', label: 'List / Details', checked: settings.folderOptions?.defaultView === 'list', action: 'appCmd', payload: 'fe:viewList' },
            { type: 'separator' },
            { id: 'fe-sort-name', label: 'Sort by Name', action: 'appCmd', payload: 'fe:sortName' },
            { id: 'fe-sort-type', label: 'Sort by Type', action: 'appCmd', payload: 'fe:sortType' },
            { type: 'separator' },
            { id: 'fe-refresh', label: 'Refresh', shortcut: 'F5', action: 'appCmd', payload: 'fe:refresh' },
            { id: 'fe-fullscreen', label: 'Full Screen', checked: isFullscreen, action: 'toggleFullscreen' },
          ],
        },
        {
          id: 'search',
          label: 'Search',
          items: [
            { id: 'fe-find-files', label: 'Search Files & Folders...', shortcut: 'F3', action: 'appCmd', payload: 'fe:focusSearch' },
            { id: 'fe-search-os', label: 'Search Portfolio OS...', action: 'openSearchDialog' },
          ],
        },
        {
          id: 'tools',
          label: 'Tools',
          items: [
            { id: 'fe-folder-opts', label: 'Folder Options...', action: 'openControlApplet', payload: 'folderOptions' },
            { type: 'separator' },
            ...commonToolsItems,
          ],
        },
        commonWindowMenu,
        commonHelpMenu('Explorer Help'),
      ];

    case 'terminal':
      return [
        {
          id: 'file',
          label: 'File',
          items: [
            { id: 'term-new', label: 'Open Run Dialog...', shortcut: 'Alt+R', action: 'openRun' },
            { type: 'separator' },
            { id: 'term-close', label: 'Close', shortcut: 'Alt+F4', action: 'closeCurrentWindow' },
          ],
        },
        {
          id: 'edit',
          label: 'Edit',
          items: [
            { id: 'term-copy', label: 'Copy Selection', shortcut: 'Ctrl+C', action: 'copySelection' },
            { id: 'term-select-all', label: 'Select All', action: 'selectAllText' },
            { type: 'separator' },
            { id: 'term-clear', label: 'Clear Screen', shortcut: 'Ctrl+L', action: 'appCmd', payload: 'term:clear' },
          ],
        },
        {
          id: 'view',
          label: 'View',
          items: [
            { id: 'term-bottom', label: 'Scroll to Bottom', action: 'appCmd', payload: 'term:scrollBottom' },
            { id: 'term-fs', label: 'Full Screen', checked: isFullscreen, action: 'toggleFullscreen' },
          ],
        },
        {
          id: 'search',
          label: 'Search',
          items: [
            { id: 'term-search-os', label: 'Search Portfolio Content...', action: 'openSearchDialog' },
          ],
        },
        { id: 'tools', label: 'Tools', items: commonToolsItems },
        commonWindowMenu,
        commonHelpMenu('Terminal Help'),
      ];

    case 'contact':
      return [
        {
          id: 'file',
          label: 'File',
          items: [
            { id: 'cnt-new', label: 'New Message', action: 'appCmd', payload: 'contact:clear' },
            { id: 'cnt-print', label: 'Print Preview...', action: 'openPrintPreview' },
            { type: 'separator' },
            { id: 'cnt-close', label: 'Close', shortcut: 'Alt+F4', action: 'closeCurrentWindow' },
          ],
        },
        {
          id: 'edit',
          label: 'Edit',
          items: [
            { id: 'cnt-copy', label: 'Copy Email', action: 'appCmd', payload: 'contact:copyEmail' },
            { id: 'cnt-select', label: 'Select All', shortcut: 'Ctrl+A', action: 'selectAllText' },
          ],
        },
        { id: 'tools', label: 'Tools', items: commonToolsItems },
        commonWindowMenu,
        commonHelpMenu('Contact Help'),
      ];

    case 'githubExplorer':
      return [
        {
          id: 'file',
          label: 'File',
          items: [
            { id: 'gh-refresh', label: 'Refresh Repositories', shortcut: 'Ctrl+R', action: 'appCmd', payload: 'gh:refresh' },
            { type: 'separator' },
            { id: 'gh-close', label: 'Close', shortcut: 'Alt+F4', action: 'closeCurrentWindow' },
          ],
        },
        {
          id: 'edit',
          label: 'Edit',
          items: [
            { id: 'gh-copy-url', label: 'Copy Profile URL', action: 'appCmd', payload: 'gh:copyProfile' },
          ],
        },
        {
          id: 'view',
          label: 'View',
          items: [
            { id: 'gh-sort-upd', label: 'Sort by Recently Updated', action: 'appCmd', payload: 'gh:sortUpdated' },
            { id: 'gh-sort-stars', label: 'Sort by Most Stars', action: 'appCmd', payload: 'gh:sortStars' },
            { type: 'separator' },
            { id: 'gh-refresh-v', label: 'Refresh', shortcut: 'F5', action: 'appCmd', payload: 'gh:refresh' },
          ],
        },
        {
          id: 'search',
          label: 'Search',
          items: [
            { id: 'gh-find', label: 'Find Repository...', shortcut: 'Ctrl+F', action: 'appCmd', payload: 'gh:focusSearch' },
            { id: 'gh-search-os', label: 'Search Portfolio Content...', action: 'openSearchDialog' },
          ],
        },
        { id: 'tools', label: 'Tools', items: commonToolsItems },
        commonWindowMenu,
        commonHelpMenu('GitHub Explorer Help'),
      ];

    case 'controlPanel':
      return [
        {
          id: 'file',
          label: 'File',
          items: [
            { id: 'cp-all', label: 'All Control Panel Items', action: 'appCmd', payload: 'cp:home' },
            { type: 'separator' },
            { id: 'cp-disp', label: 'Display...', action: 'openControlApplet', payload: 'display' },
            { id: 'cp-mouse', label: 'Mouse...', action: 'openControlApplet', payload: 'mouse' },
            { id: 'cp-kb', label: 'Keyboard...', action: 'openControlApplet', payload: 'keyboard' },
            { id: 'cp-sounds', label: 'Sounds...', action: 'openControlApplet', payload: 'sounds' },
            { id: 'cp-dt', label: 'Date and Time...', action: 'openControlApplet', payload: 'dateTime' },
            { id: 'cp-sys', label: 'System...', action: 'openControlApplet', payload: 'system' },
            { type: 'separator' },
            { id: 'cp-close', label: 'Close', shortcut: 'Alt+F4', action: 'closeCurrentWindow' },
          ],
        },
        {
          id: 'edit',
          label: 'Edit',
          items: [
            { id: 'cp-restore', label: 'Restore All Defaults...', action: 'appCmd', payload: 'cp:restoreAll' },
          ],
        },
        {
          id: 'search',
          label: 'Search',
          items: [
            { id: 'cp-search', label: 'Search Portfolio OS...', action: 'openSearchDialog' },
          ],
        },
        {
          id: 'view',
          label: 'View',
          items: [
            { id: 'cp-classic', label: 'Classic View', action: 'appCmd', payload: 'cp:classic' },
            { id: 'cp-category', label: 'Category View', action: 'appCmd', payload: 'cp:category' },
            { type: 'separator' },
            { id: 'cp-fs', label: 'Full Screen', checked: isFullscreen, action: 'toggleFullscreen' },
          ],
        },
        {
          id: 'tools',
          label: 'Tools',
          items: [
            { id: 'cp-themes', label: 'Manage Themes...', action: 'openControlApplet', payload: 'themes' },
            { id: 'cp-appearance', label: 'Appearance...', action: 'openControlApplet', payload: 'appearance' },
            { id: 'cp-folder', label: 'Folder Options...', action: 'openControlApplet', payload: 'folderOptions' },
            { type: 'separator' },
            ...commonToolsItems,
          ],
        },
        commonWindowMenu,
        commonHelpMenu('Control Panel Help'),
      ];

    case 'displayProperties':
      return [
        {
          id: 'file',
          label: 'File',
          items: [
            { id: 'dp-close', label: 'Close', shortcut: 'Alt+F4', action: 'closeCurrentWindow' },
          ],
        },
        {
          id: 'view',
          label: 'View',
          items: [
            { id: 'dp-fs', label: 'Full Screen', checked: isFullscreen, action: 'toggleFullscreen' },
          ],
        },
        {
          id: 'tools',
          label: 'Tools',
          items: [
            { id: 'dp-cp', label: 'Open Control Panel...', action: 'openApp', payload: 'controlPanel' },
            { id: 'dp-themes', label: 'Manage Themes...', action: 'openControlApplet', payload: 'themes' },
            { type: 'separator' },
            ...commonToolsItems,
          ],
        },
        commonWindowMenu,
        commonHelpMenu('Display Properties Help'),
      ];

    case 'orianAI':
      return [
        {
          id: 'file',
          label: 'File',
          items: [
            { id: 'ai-new', label: 'New / Clear Conversation', action: 'appCmd', payload: 'ai:clear' },
            { id: 'ai-export', label: 'Export Conversation to Clipboard', action: 'appCmd', payload: 'ai:export' },
            { type: 'separator' },
            { id: 'ai-close', label: 'Close', shortcut: 'Alt+F4', action: 'closeCurrentWindow' },
          ],
        },
        {
          id: 'edit',
          label: 'Edit',
          items: [
            { id: 'ai-copy', label: 'Copy Selection', shortcut: 'Ctrl+C', action: 'copySelection' },
            { id: 'ai-select-all', label: 'Select All', shortcut: 'Ctrl+A', action: 'selectAllText' },
            { type: 'separator' },
            { id: 'ai-voice', label: 'Toggle Voice Output', action: 'appCmd', payload: 'ai:toggleVoice' },
          ],
        },
        {
          id: 'view',
          label: 'View',
          items: [
            { id: 'ai-cfg', label: 'Toggle AI Config', action: 'appCmd', payload: 'ai:toggleConfig' },
            { id: 'ai-fs', label: 'Full Screen', checked: isFullscreen, action: 'toggleFullscreen' },
          ],
        },
        {
          id: 'tools',
          label: 'Tools',
          items: commonToolsItems,
        },
        commonWindowMenu,
        commonHelpMenu('Persona AI Help'),
      ];

    case 'aboutMe':
    case 'resume':
    case 'projectShowcase':
    case 'experience':
    case 'education':
      return [
        {
          id: 'file',
          label: 'File',
          items: [
            { id: 'pf-print-prev', label: 'Print Preview...', action: 'openPrintPreview' },
            { id: 'pf-print', label: 'Print...', action: 'printPage' },
            { type: 'separator' },
            { id: 'pf-close', label: 'Close', shortcut: 'Alt+F4', action: 'closeCurrentWindow' },
          ],
        },
        {
          id: 'edit',
          label: 'Edit',
          items: [
            { id: 'pf-copy', label: 'Copy Selection', shortcut: 'Ctrl+C', action: 'copySelection' },
            { id: 'pf-sel', label: 'Select All', shortcut: 'Ctrl+A', action: 'selectAllText' },
          ],
        },
        {
          id: 'search',
          label: 'Search',
          items: [
            { id: 'pf-search', label: 'Search Portfolio OS...', action: 'openSearchDialog' },
          ],
        },
        {
          id: 'view',
          label: 'View',
          items: [
            { id: 'pf-fs', label: 'Full Screen', checked: isFullscreen, action: 'toggleFullscreen' },
          ],
        },
        { id: 'tools', label: 'Tools', items: commonToolsItems },
        commonWindowMenu,
        commonHelpMenu(`${appTitle} Help`),
      ];

    case 'calculator':
      return [
        {
          id: 'edit',
          label: 'Edit',
          items: [
            { id: 'calc-copy', label: 'Copy Result', shortcut: 'Ctrl+C', action: 'copySelection' },
          ],
        },
        {
          id: 'view',
          label: 'View',
          items: [
            { id: 'calc-fs', label: 'Full Screen', checked: isFullscreen, action: 'toggleFullscreen' },
          ],
        },
        commonWindowMenu,
        commonHelpMenu('Calculator Help'),
      ];

    case 'taskManager':
      return [
        {
          id: 'file',
          label: 'File',
          items: [
            { id: 'tm-run', label: 'New Task (Run...)', action: 'openRun' },
            { type: 'separator' },
            { id: 'tm-exit', label: 'Exit Task Manager', shortcut: 'Alt+F4', action: 'closeCurrentWindow' },
          ],
        },
        {
          id: 'view',
          label: 'View',
          items: [
            { id: 'tm-fs', label: 'Full Screen', checked: isFullscreen, action: 'toggleFullscreen' },
          ],
        },
        commonWindowMenu,
        commonHelpMenu('Task Manager Help'),
      ];

    default:
      return [
        {
          id: 'file',
          label: 'File',
          items: [
            { id: 'def-open', label: 'Open Virtual File...', action: 'openFilePicker' },
            ...(recentFileItems.length > 0
              ? [{ id: 'def-recent', label: 'Open Recent', submenu: recentFileItems }]
              : [{ id: 'def-recent-empty', label: 'Open Recent', enabled: false }]),
            { type: 'separator' },
            { id: 'def-print-prev', label: 'Print Preview...', action: 'openPrintPreview' },
            { id: 'def-print', label: 'Print...', action: 'printPage' },
            { type: 'separator' },
            { id: 'def-close', label: 'Exit', shortcut: 'Alt+F4', action: 'closeCurrentWindow' },
          ],
        },
        {
          id: 'edit',
          label: 'Edit',
          items: [
            { id: 'def-undo', label: 'Undo', enabled: false },
            { type: 'separator' },
            { id: 'def-copy', label: 'Copy Selection', shortcut: 'Ctrl+C', action: 'copySelection' },
            { id: 'def-sel', label: 'Select All', shortcut: 'Ctrl+A', action: 'selectAllText' },
            { type: 'separator' },
            { id: 'def-prefs', label: 'Preferences...', action: 'openApp', payload: 'controlPanel' },
          ],
        },
        {
          id: 'search',
          label: 'Search',
          items: [
            { id: 'def-search', label: 'Search Portfolio OS...', action: 'openSearchDialog' },
          ],
        },
        {
          id: 'view',
          label: 'View',
          items: [
            { id: 'def-fs', label: 'Full Screen', checked: isFullscreen, action: 'toggleFullscreen' },
          ],
        },
        { id: 'tools', label: 'Tools', items: commonToolsItems },
        commonWindowMenu,
        commonHelpMenu(`${appTitle} Help`),
      ];
  }
};
