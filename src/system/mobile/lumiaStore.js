import { create } from 'zustand';
import { getRegistryApp } from '../../registry/appRegistry';

const TILES_STORAGE_KEY = 'portfolio_lumia_tiles_v1';
const LUMIA_PREFS_KEY = 'portfolio_lumia_prefs_v1';

export const LUMIA_LOCK_WALLPAPERS = [
  { id: 'ocean', name: 'Lumia Ocean', gradient: 'linear-gradient(135deg, #0d1b2a 0%, #1b263b 50%, #415a77 100%)' },
  { id: 'aurora', name: 'Northern Lights', gradient: 'linear-gradient(135deg, #042f2e 0%, #0f766e 48%, #1e1b4b 100%)' },
  { id: 'sunset', name: 'Crimson Dusk', gradient: 'linear-gradient(135deg, #2b0918 0%, #9d174d 55%, #ea580c 100%)' },
  { id: 'carbon', name: 'Classic Carbon', gradient: 'linear-gradient(135deg, #09090b 0%, #18181b 60%, #27272a 100%)' },
];

export const LUMIA_PHONE_COLORS = [
  { name: 'Yellow', id: 'yellow', hex: '#ffd300' },
  { name: 'Cyan', id: 'cyan', hex: '#00a2e8' },
  { name: 'Magenta', id: 'magenta', hex: '#d80073' },
  { name: 'White', id: 'white', hex: '#ffffff' },
  { name: 'Black', id: 'black', hex: '#1d1d1d' },
];

const DEFAULT_LUMIA_PREFS = {
  lockWallpaper: 'ocean',
  brightness: 100,
  airplaneMode: false,
  glanceEnabled: true,
  batterySaver: false,
};

function loadLumiaPrefs() {
  try {
    const raw = localStorage.getItem(LUMIA_PREFS_KEY);
    if (!raw) return DEFAULT_LUMIA_PREFS;
    return { ...DEFAULT_LUMIA_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_LUMIA_PREFS;
  }
}

function persistLumiaPrefs(prefs) {
  try {
    localStorage.setItem(LUMIA_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export const LUMIA_ACCENT_PRESETS = [
  { name: 'Cobalt', hex: '#0050ef' },
  { name: 'Cyan', hex: '#1ba1e2' },
  { name: 'Teal', hex: '#00aba9' },
  { name: 'Emerald', hex: '#008a00' },
  { name: 'Lime', hex: '#a2c139' },
  { name: 'Magenta', hex: '#d80073' },
  { name: 'Crimson', hex: '#e51400' },
  { name: 'Orange', hex: '#fa6800' },
  { name: 'Amber', hex: '#f0a30a' },
  { name: 'Violet', hex: '#aa00ff' },
];

export const DEFAULT_LUMIA_TILES = [
  { id: 'tile-aboutMe', appId: 'aboutMe', title: 'My Profile', size: 'medium', color: '' },
  { id: 'tile-projects', appId: 'projectShowcase', title: 'Projects', size: 'wide', color: '' },
  { id: 'tile-resume', appId: 'resume', title: 'Resume', size: 'medium', color: '#008a00' },
  { id: 'tile-skills', appId: 'skills', title: 'Skills', size: 'medium', color: '#00aba9' },
  { id: 'tile-experience', appId: 'experience', title: 'Experience', size: 'medium', color: '#fa6800' },
  { id: 'tile-education', appId: 'education', title: 'Education', size: 'small', color: '#6a00ff' },
  { id: 'tile-contact', appId: 'contact', title: 'Contact', size: 'small', color: '#d80073' },
  { id: 'tile-github', appId: 'githubExplorer', title: 'GitHub', size: 'medium', color: '#1b1f23' },
  { id: 'tile-osai', appId: 'orianAI', title: 'Persona AI', size: 'wide', color: '#0050ef' },
  { id: 'tile-weather', appId: 'weather', title: 'Weather', size: 'medium', color: '#0284c7' },
  { id: 'tile-torch', appId: 'torch', title: 'Torch', size: 'medium', color: '#d97706' },
  { id: 'tile-settings', appId: 'controlPanel', title: 'Settings', size: 'small', color: '#444444' },
  { id: 'tile-help', appId: 'help', title: 'About', size: 'small', color: '#1ba1e2' },
];

function loadSavedTiles() {
  try {
    const raw = localStorage.getItem(TILES_STORAGE_KEY);
    if (!raw) return DEFAULT_LUMIA_TILES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_LUMIA_TILES;
    const valid = parsed.filter(
      (t) => t && typeof t.id === 'string' && typeof t.appId === 'string' && ['small', 'medium', 'wide', 'large'].includes(t.size)
    );
    // Migrate legacy saved tiles to include Weather & Torch panels and Persona AI label
    let nextValid = valid.map((t) =>
      t.appId === 'orianAI' && t.title === 'OS AI' ? { ...t, title: 'Persona AI' } : t
    );
    const hasLegacyPair = nextValid.some((t) => t.id === 'tile-explorer') && nextValid.some((t) => t.id === 'tile-terminal');
    if (hasLegacyPair && !nextValid.some((t) => t.id === 'tile-weather')) {
      nextValid = nextValid.filter((t) => t.id !== 'tile-explorer' && t.id !== 'tile-terminal');
      const settingsIdx = nextValid.findIndex((t) => t.id === 'tile-settings');
      const weatherTile = { id: 'tile-weather', appId: 'weather', title: 'Weather', size: 'medium', color: '#0284c7' };
      if (settingsIdx !== -1) nextValid.splice(settingsIdx, 0, weatherTile);
      else nextValid.push(weatherTile);
      persistTiles(nextValid);
    }
    if (nextValid.some((t) => t.id === 'tile-weather') && !nextValid.some((t) => t.id === 'tile-torch')) {
      const weatherIdx = nextValid.findIndex((t) => t.id === 'tile-weather');
      const torchTile = { id: 'tile-torch', appId: 'torch', title: 'Torch', size: 'medium', color: '#d97706' };
      nextValid = [...nextValid.slice(0, weatherIdx + 1), torchTile, ...nextValid.slice(weatherIdx + 1)];
      persistTiles(nextValid);
    }
    return nextValid;
  } catch {
    return DEFAULT_LUMIA_TILES;
  }
}

function persistTiles(tiles) {
  try {
    localStorage.setItem(TILES_STORAGE_KEY, JSON.stringify(tiles));
  } catch {
    // Ignore storage quota errors
  }
}

export const useLumiaStore = create((set, get) => ({
  tiles: loadSavedTiles(),
  prefs: loadLumiaPrefs(),
  editingTileId: null,
  activePivot: 'start', // 'start' | 'apps' | 'portfolio' | 'about'
  navHistory: [], // stack of { type: 'app', appId } or { type: 'pivot', pivot }

  updatePrefs: (patch) =>
    set((state) => {
      const next = { ...state.prefs, ...patch };
      persistLumiaPrefs(next);
      return { prefs: next };
    }),

  resetPrefs: () => {
    persistLumiaPrefs(DEFAULT_LUMIA_PREFS);
    set({ prefs: DEFAULT_LUMIA_PREFS });
  },

  setActivePivot: (pivot) => set({ activePivot: pivot }),

  setEditingTileId: (tileId) => set({ editingTileId: tileId }),

  exitEditMode: () => set({ editingTileId: null }),

  resizeTile: (tileId, nextSize) => {
    const validSizes = ['small', 'medium', 'wide', 'large'];
    if (!validSizes.includes(nextSize)) return;
    set((state) => {
      const tiles = state.tiles.map((t) => (t.id === tileId ? { ...t, size: nextSize } : t));
      persistTiles(tiles);
      return { tiles };
    });
  },

  cycleTileSize: (tileId) => {
    const order = ['small', 'medium', 'wide', 'large'];
    const current = get().tiles.find((t) => t.id === tileId);
    if (!current) return;
    const nextSize = order[(order.indexOf(current.size) + 1) % order.length];
    get().resizeTile(tileId, nextSize);
  },

  pinApp: (appId, size = 'medium') => {
    const exists = get().tiles.some((t) => t.appId === appId);
    if (exists) return false;
    const reg = getRegistryApp(appId);
    const title = reg?.desktopLabel || reg?.title?.split('—')[0]?.trim() || appId;
    const newTile = {
      id: `tile-${appId}-${Date.now()}`,
      appId,
      title,
      size,
      color: '',
    };
    set((state) => {
      const tiles = [...state.tiles, newTile];
      persistTiles(tiles);
      return { tiles };
    });
    return true;
  },

  unpinTile: (tileId) => {
    set((state) => {
      const tiles = state.tiles.filter((t) => t.id !== tileId);
      persistTiles(tiles);
      return {
        tiles,
        editingTileId: state.editingTileId === tileId ? null : state.editingTileId,
      };
    });
  },

  unpinApp: (appId) => {
    set((state) => {
      const tiles = state.tiles.filter((t) => t.appId !== appId);
      persistTiles(tiles);
      return { tiles, editingTileId: null };
    });
  },

  reorderTiles: (fromIndex, toIndex) => {
    set((state) => {
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= state.tiles.length ||
        toIndex >= state.tiles.length ||
        fromIndex === toIndex
      ) {
        return state;
      }
      const next = [...state.tiles];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      persistTiles(next);
      return { tiles: next };
    });
  },

  moveTile: (tileId, delta) => {
    const tiles = get().tiles;
    const idx = tiles.findIndex((t) => t.id === tileId);
    if (idx === -1) return;
    const target = Math.max(0, Math.min(tiles.length - 1, idx + delta));
    if (target !== idx) {
      get().reorderTiles(idx, target);
    }
  },

  resetTiles: () => {
    persistTiles(DEFAULT_LUMIA_TILES);
    set({ tiles: DEFAULT_LUMIA_TILES, editingTileId: null });
  },

  pushHistory: (entry) =>
    set((state) => ({
      navHistory: [...state.navHistory.slice(-15), entry],
    })),

  popHistory: () => {
    const hist = get().navHistory;
    if (hist.length === 0) return null;
    const last = hist[hist.length - 1];
    set({ navHistory: hist.slice(0, -1) });
    return last;
  },

  clearHistory: () => set({ navHistory: [] }),
}));
