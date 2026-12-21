const FS_KEY = 'portfolio_fs';
const APP_INSTALL_KEY = 'portfolio_os_installed_apps_v1';
const RECENT_APPS_KEY = 'portfolio_os_recent_apps_v1';

export const loadPersistedFS = (fallbackFS) => {
  try {
    if (typeof localStorage === 'undefined') return fallbackFS;
    const raw = localStorage.getItem(FS_KEY);
    if (!raw) return fallbackFS;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallbackFS;
  } catch (err) {
    console.warn('Corrupted portfolio_fs detected, using default:', err);
    return fallbackFS;
  }
};

export const savePersistedFS = (fs) => {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(FS_KEY, JSON.stringify(fs));
    window.dispatchEvent(new CustomEvent('portfolio_fs_updated'));
  } catch (err) {
    console.warn('Failed to persist virtual filesystem:', err);
  }
};

export const loadInstalledApps = (defaultIds) => {
  try {
    if (typeof localStorage === 'undefined') return defaultIds;
    const raw = localStorage.getItem(APP_INSTALL_KEY);
    if (!raw) return defaultIds;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : defaultIds;
  } catch {
    return defaultIds;
  }
};

export const saveInstalledApps = (ids) => {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(APP_INSTALL_KEY, JSON.stringify(ids));
  } catch {
    // Ignore
  }
};

export const loadRecentApps = () => {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(RECENT_APPS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveRecentApps = (ids) => {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(RECENT_APPS_KEY, JSON.stringify(ids));
  } catch {
    // Ignore
  }
};
