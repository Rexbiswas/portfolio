import { create } from 'zustand';
import { appRegistry } from '../../registry/appRegistry';
import { createDefaultVirtualFS } from './virtualFileSystem';
import {
  loadPersistedFS,
  savePersistedFS,
  loadInstalledApps,
  saveInstalledApps,
  loadRecentApps,
  saveRecentApps,
} from './filesystemPersistence';
import { getFileAssociation } from './fileAssociations';
import { useStore } from '../../store';

const ALL_APP_IDS = Object.keys(appRegistry);

export const useFilesystemStore = create((set, get) => ({
  fs: loadPersistedFS(createDefaultVirtualFS()),
  installedApps: loadInstalledApps(ALL_APP_IDS),
  recentApps: loadRecentApps(),
  customDesktopApps: [], // additional app shortcuts pinned to desktop
  defaultAssociations: {}, // ext -> appId

  setDefaultAssociation: (ext, appId) =>
    set((state) => ({
      defaultAssociations: { ...state.defaultAssociations, [ext]: appId },
    })),

  recordAppLaunch: (appId) => {
    if (!appId || !appRegistry[appId]) return;
    set((state) => {
      const next = [appId, ...state.recentApps.filter((id) => id !== appId)].slice(0, 8);
      saveRecentApps(next);
      return { recentApps: next };
    });
  },

  installApp: (appId) =>
    set((state) => {
      if (state.installedApps.includes(appId)) return state;
      const next = [...state.installedApps, appId];
      saveInstalledApps(next);
      return { installedApps: next };
    }),

  uninstallApp: (appId) =>
    set((state) => {
      // System core apps cannot be uninstalled
      if (['myComputer', 'fileExplorer', 'controlPanel', 'recycleBin'].includes(appId)) {
        return state;
      }
      const next = state.installedApps.filter((id) => id !== appId);
      saveInstalledApps(next);
      return { installedApps: next };
    }),

  restoreDefaultFS: () => {
    const fresh = createDefaultVirtualFS();
    savePersistedFS(fresh);
    set({ fs: fresh });
  },

  setFsTree: (nextFs) => {
    savePersistedFS(nextFs);
    set({ fs: nextFs });
  },

  openAssociatedFile: (name, node = {}, preferredAppId = null) => {
    const main = useStore.getState();
    if (node.appTarget && appRegistry[node.appTarget]) {
      get().recordAppLaunch(node.appTarget);
      main.openWindow(node.appTarget);
      return;
    }
    const assoc = getFileAssociation(name);
    const targetApp = preferredAppId || get().defaultAssociations[assoc.ext] || assoc.defaultApp;
    if (targetApp === 'resume') {
      get().recordAppLaunch('resume');
      main.openWindow('resume');
    } else if (targetApp === 'githubExplorer') {
      get().recordAppLaunch('githubExplorer');
      main.openWindow('githubExplorer');
    } else if (targetApp === 'aboutMe') {
      get().recordAppLaunch('aboutMe');
      main.openWindow('aboutMe');
    } else {
      main.openTextFile(name, node.content || '');
    }
  },
}));
