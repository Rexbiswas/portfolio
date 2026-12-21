import { create } from 'zustand';
import { DEFAULT_OS_SETTINGS } from './settingsDefaults';
import {
  loadSettingsFromStorage,
  saveSettingsToStorage,
  clearSettingsStorage,
} from './settingsPersistence';
import { BUILT_IN_THEMES, applySettingsToDOM } from './themeManager';
import { useStore } from '../../store';

const initialSettings = loadSettingsFromStorage();
if (typeof document !== 'undefined') {
  applySettingsToDOM(initialSettings);
}

export const useSettingsStore = create((set, get) => ({
  settings: initialSettings,
  activeApplet: null, // e.g. 'display' | 'themes' | ...

  setActiveApplet: (appletId) => set({ activeApplet: appletId }),

  updateSection: (section, patch) => {
    set((state) => {
      const next = {
        ...state.settings,
        [section]: {
          ...state.settings[section],
          ...patch,
        },
      };
      saveSettingsToStorage(next);
      applySettingsToDOM(next);
      return { settings: next };
    });
  },

  replaceSettings: (nextSettings) => {
    saveSettingsToStorage(nextSettings);
    applySettingsToDOM(nextSettings);
    set({ settings: nextSettings });
  },

  applyTheme: (themeId) => {
    const state = get();
    const theme =
      BUILT_IN_THEMES[themeId] || state.settings.theme.customThemes?.[themeId];
    if (!theme) return;

    const next = {
      ...state.settings,
      theme: {
        ...state.settings.theme,
        activeThemeId: themeId,
      },
      appearance: {
        ...state.settings.appearance,
        ...theme.appearance,
      },
    };
    saveSettingsToStorage(next);
    applySettingsToDOM(next);
    set({ settings: next });

    if (theme.wallpaper) {
      useStore.getState().setWallpaperSettings({
        wallpaperType: theme.wallpaper.type,
        wallpaperColor: theme.wallpaper.color,
        wallpaperImage: theme.wallpaper.image,
        wallpaperImageMode: theme.wallpaper.mode,
      });
    }
  },

  saveCustomTheme: (name) => {
    const clean = String(name || '').trim();
    if (!clean) return;
    const id = `custom-${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    const state = get();
    const mainState = useStore.getState();
    const newTheme = {
      id,
      name: clean,
      wallpaper: {
        type: mainState.wallpaperType,
        color: mainState.wallpaperColor,
        image: mainState.wallpaperImage,
        mode: mainState.wallpaperImageMode,
      },
      appearance: { ...state.settings.appearance },
    };
    const next = {
      ...state.settings,
      theme: {
        activeThemeId: id,
        customThemes: {
          ...state.settings.theme.customThemes,
          [id]: newTheme,
        },
      },
    };
    saveSettingsToStorage(next);
    set({ settings: next });
  },

  resetSection: (section) => {
    set((state) => {
      const next = {
        ...state.settings,
        [section]: JSON.parse(JSON.stringify(DEFAULT_OS_SETTINGS[section])),
      };
      saveSettingsToStorage(next);
      applySettingsToDOM(next);
      return { settings: next };
    });
  },

  restoreAllDefaults: () => {
    clearSettingsStorage();
    const fresh = JSON.parse(JSON.stringify(DEFAULT_OS_SETTINGS));
    saveSettingsToStorage(fresh);
    applySettingsToDOM(fresh);
    set({ settings: fresh });
    useStore.getState().resetWallpaperSettings();
  },
}));
