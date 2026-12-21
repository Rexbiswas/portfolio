import { DEFAULT_OS_SETTINGS } from './settingsDefaults';

const STORAGE_KEY = 'portfolio_os_settings_v1';

const deepMerge = (base, override) => {
  if (!override || typeof override !== 'object' || Array.isArray(override)) {
    return override !== undefined ? override : base;
  }
  const result = { ...base };
  Object.keys(override).forEach((key) => {
    if (
      base &&
      typeof base[key] === 'object' &&
      base[key] !== null &&
      !Array.isArray(base[key])
    ) {
      result[key] = deepMerge(base[key], override[key]);
    } else {
      result[key] = override[key];
    }
  });
  return result;
};

export const loadSettingsFromStorage = () => {
  try {
    if (typeof localStorage === 'undefined') return DEFAULT_OS_SETTINGS;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_OS_SETTINGS;
    const parsed = JSON.parse(raw);
    return deepMerge(DEFAULT_OS_SETTINGS, parsed);
  } catch (err) {
    console.warn('Failed to load OS settings, using defaults:', err);
    return DEFAULT_OS_SETTINGS;
  }
};

export const saveSettingsToStorage = (settings) => {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (err) {
    console.warn('Failed to save OS settings:', err);
  }
};

export const clearSettingsStorage = () => {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.warn('Failed to clear OS settings:', err);
  }
};
