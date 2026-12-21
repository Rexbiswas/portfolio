import { create } from 'zustand'
import { appRegistry } from './registry/appRegistry'

const buildInitialWindows = () => {
  const result = {};
  Object.values(appRegistry).forEach((app) => {
    if (app.launchSystemMode) return;
    result[app.id] = {
      id: app.id,
      title: app.title,
      isOpen: false,
      isMinimized: false,
      isMaximized: !!app.defaultMaximized,
      x: app.defaultPosition?.x ?? 180,
      y: app.defaultPosition?.y ?? 100,
      width: app.defaultSize?.width ?? 540,
      height: app.defaultSize?.height ?? 380,
      ...(app.id === 'notepad' ? {
        fileId: null,
        fileName: 'Untitled.txt',
        content: '',
        isDirty: false,
      } : {}),
    };
  });
  return result;
};

const initialWindows = buildInitialWindows();
const initialOrder = Object.keys(initialWindows);
const initialZIndices = {};
initialOrder.forEach((wId, idx) => {
  initialZIndices[wId] = 10 + idx;
});

export const useStore = create((set) => ({
  windows: initialWindows,
  focusedWindow: 'projectShowcase',
  maxZIndex: 10 + initialOrder.length - 1,
  windowOrder: initialOrder,
  zIndices: initialZIndices,
  startMenuOpen: false,
  isLocked: false,
  keyboardMode: 'inactive', // 'inactive' | 'active' | 'locked' | 'suspended'
  isFullscreen: false,
  focusedKeyboardMode: false,
  securityOverlayOpen: false,
  activeMenuModal: null, // { type: 'about' | 'search' | 'openPicker' | 'printPreview', appId }
  taskSwitcherOpen: false,
  taskSwitcherIndex: 0,
  shortcutFeedback: null,
  wallpaperType: (() => {
    if (!localStorage.getItem('portfolio_wallpaper_customized_v2')) {
      try {
        localStorage.removeItem('portfolio_wallpaper_image');
        localStorage.removeItem('portfolio_wallpaper_type');
        localStorage.removeItem('portfolio_wallpaper_color');
        localStorage.removeItem('portfolio_wallpaper_customized');
      } catch (err) { console.warn('Storage operation failed:', err); }
      return 'image';
    }
    return localStorage.getItem('portfolio_wallpaper_type') || 'image';
  })(),
  wallpaperColor: localStorage.getItem('portfolio_wallpaper_color') || '#008080',
  wallpaperImage: (() => {
    if (!localStorage.getItem('portfolio_wallpaper_customized_v2')) return '/wallpaper.jpg';
    const saved = localStorage.getItem('portfolio_wallpaper_image');
    return (saved && saved.trim() !== '') ? saved : '/wallpaper.jpg';
  })(),
  wallpaperImageMode: localStorage.getItem('portfolio_wallpaper_image_mode') || 'stretch',
  setWallpaperSettings: (settings) => set(() => {
    localStorage.setItem('portfolio_wallpaper_customized_v2', 'true');
    const newState = {};
    if (settings.wallpaperType !== undefined) {
      localStorage.setItem('portfolio_wallpaper_type', settings.wallpaperType);
      newState.wallpaperType = settings.wallpaperType;
    }
    if (settings.wallpaperColor !== undefined) {
      localStorage.setItem('portfolio_wallpaper_color', settings.wallpaperColor);
      newState.wallpaperColor = settings.wallpaperColor;
    }
    if (settings.wallpaperImage !== undefined) {
      try {
        localStorage.setItem('portfolio_wallpaper_image', settings.wallpaperImage);
      } catch (err) {
        console.error('Failed to save custom wallpaper image to localStorage:', err);
      }
      newState.wallpaperImage = settings.wallpaperImage;
    }
    if (settings.wallpaperImageMode !== undefined) {
      localStorage.setItem('portfolio_wallpaper_image_mode', settings.wallpaperImageMode);
      newState.wallpaperImageMode = settings.wallpaperImageMode;
    }
    return newState;
  }),
  resetWallpaperSettings: () => set(() => {
    try {
      localStorage.removeItem('portfolio_wallpaper_customized');
      localStorage.removeItem('portfolio_wallpaper_customized_v2');
      localStorage.removeItem('portfolio_wallpaper_type');
      localStorage.removeItem('portfolio_wallpaper_color');
      localStorage.removeItem('portfolio_wallpaper_image');
      localStorage.removeItem('portfolio_wallpaper_image_mode');
    } catch (err) { console.warn('Storage operation failed:', err); }
    return {
      wallpaperType: 'image',
      wallpaperColor: '#008080',
      wallpaperImage: '/wallpaper.jpg',
      wallpaperImageMode: 'stretch'
    };
  }),
  systemMode: 'normal',
  isShutdownDialogOpen: false,
  isBooting: true,
  setBooting: (bool) => set({ isBooting: bool }),
  openShutdownDialog: () => set({ isShutdownDialogOpen: true, startMenuOpen: false }),
  closeShutdownDialog: () => set({ isShutdownDialogOpen: false }),
  setSystemMode: (mode) => set({ systemMode: mode, isShutdownDialogOpen: false }),
  pinnedApps: JSON.parse(localStorage.getItem('portfolio_pinned_apps') || '[]'),
  pinApp: (id) => set((state) => {
    if (state.pinnedApps.includes(id)) return {};
    const newPinned = [...state.pinnedApps, id];
    localStorage.setItem('portfolio_pinned_apps', JSON.stringify(newPinned));
    return { pinnedApps: newPinned };
  }),
  unpinApp: (id) => set((state) => {
    const newPinned = state.pinnedApps.filter(appId => appId !== id);
    localStorage.setItem('portfolio_pinned_apps', JSON.stringify(newPinned));
    return { pinnedApps: newPinned };
  }),

  // Retro Modal Dialog State
  retroDialog: null,
  showRetroDialog: (options = {}) => {
    return new Promise((resolve) => {
      set({
        retroDialog: {
          type: options.type || 'confirm',
          title: options.title || (options.type === 'alert' ? 'Windows' : 'Confirm File Delete'),
          message: options.message || '',
          defaultValue: options.defaultValue || '',
          iconType: options.iconType || (options.type === 'alert' ? 'warning' : options.type === 'prompt' ? 'question' : 'recycle'),
          confirmText: options.confirmText || (options.type === 'confirm' ? 'Yes' : 'OK'),
          cancelText: options.cancelText !== undefined ? options.cancelText : (options.type === 'alert' ? null : (options.type === 'prompt' ? 'Cancel' : 'No')),
          onConfirm: (val) => {
            if (options.onConfirm) options.onConfirm(val);
            set({ retroDialog: null });
            resolve(val !== undefined ? val : true);
          },
          onCancel: () => {
            if (options.onCancel) options.onCancel();
            set({ retroDialog: null });
            resolve(options.type === 'prompt' ? null : false);
          },
        }
      });
    });
  },
  closeRetroDialog: () => {
    set((state) => {
      if (state.retroDialog && state.retroDialog.onCancel) {
        state.retroDialog.onCancel();
      }
      return { retroDialog: null };
    });
  },

  // Recycle Bin State & Real-Time Actions
  recycleBin: (() => {
    try {
      const saved = localStorage.getItem('portfolio_recycle_bin');
      if (saved !== null) return JSON.parse(saved);
      return [
        {
          id: 'rb-1',
          name: 'Draft_Portfolio_Notes.txt',
          originalLocation: 'C:\\Users\\Rishi\\Desktop',
          dateDeleted: '10/11/2026, 4:30 PM',
          size: '2 KB',
          type: 'Text Document',
          content: 'Old ideas for the portfolio website:\n- Add CRT scanline effects\n- Windows XP Bliss wallpaper\n- Retro Recycle Bin with real-time updates\n- File Explorer with folder tree'
        },
        {
          id: 'rb-2',
          name: 'temp_icon_sketch.png',
          originalLocation: 'C:\\Users\\Rishi\\Pictures',
          dateDeleted: '10/11/2026, 5:15 PM',
          size: '48 KB',
          type: 'PNG Image',
          content: 'https://ik.imagekit.io/c4aufc4vx/rishi_biswas_full_stack.jpg'
        }
      ];
    } catch (err) {
      console.warn('Storage read failed:', err);
      return [];
    }
  })(),

  moveToRecycleBin: (item) => set((state) => {
    const newItem = {
      id: `rb-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      name: item.name || 'Untitled',
      originalLocation: item.originalLocation || 'C:\\Users\\Rishi\\Desktop',
      dateDeleted: new Date().toLocaleString(),
      size: item.size || '4 KB',
      type: item.type || (item.name?.endsWith('.txt') ? 'Text Document' : item.isImage ? 'JPEG Image' : 'File'),
      content: item.content || '',
      rawItem: item.rawItem || null,
      parentPath: item.parentPath || null
    };
    const updated = [newItem, ...state.recycleBin];
    try {
      localStorage.setItem('portfolio_recycle_bin', JSON.stringify(updated));
    } catch (err) { console.warn('Storage operation failed:', err); }
    return { recycleBin: updated };
  }),

  emptyRecycleBin: () => set(() => {
    try {
      localStorage.setItem('portfolio_recycle_bin', JSON.stringify([]));
    } catch (err) { console.warn('Storage operation failed:', err); }
    return { recycleBin: [] };
  }),

  restoreFromRecycleBin: (itemId) => set((state) => {
    const item = state.recycleBin.find(x => x.id === itemId);
    if (!item) return {};
    const updated = state.recycleBin.filter(x => x.id !== itemId);
    try {
      localStorage.setItem('portfolio_recycle_bin', JSON.stringify(updated));
    } catch (err) { console.warn('Storage operation failed:', err); }

    if (item.rawItem && item.parentPath) {
      try {
        const savedFs = localStorage.getItem('portfolio_fs');
        if (savedFs) {
          const fs = JSON.parse(savedFs);
          let current = { children: fs };
          const lookup = item.parentPath[0] === 'This PC' ? item.parentPath.slice(1) : item.parentPath;
          for (let seg of lookup) {
            if (current.children && current.children[seg]) {
              current = current.children[seg];
            }
          }
          if (current.children) {
            current.children[item.name] = item.rawItem;
            localStorage.setItem('portfolio_fs', JSON.stringify(fs));
            window.dispatchEvent(new CustomEvent('portfolio_fs_updated'));
          }
        }
      } catch (err) {
        console.warn('Could not restore to virtual fs:', err);
      }
    }
    return { recycleBin: updated };
  }),

  restoreAllRecycleBin: () => set((state) => {
    try {
      const savedFs = localStorage.getItem('portfolio_fs');
      if (savedFs) {
        const fs = JSON.parse(savedFs);
        state.recycleBin.forEach(item => {
          if (item.rawItem && item.parentPath) {
            let current = { children: fs };
            const lookup = item.parentPath[0] === 'This PC' ? item.parentPath.slice(1) : item.parentPath;
            for (let seg of lookup) {
              if (current.children && current.children[seg]) {
                current = current.children[seg];
              }
            }
            if (current.children) {
              current.children[item.name] = item.rawItem;
            }
          }
        });
        localStorage.setItem('portfolio_fs', JSON.stringify(fs));
        window.dispatchEvent(new CustomEvent('portfolio_fs_updated'));
      }
    } catch (err) { console.warn('Storage operation failed:', err); }

    try {
      localStorage.setItem('portfolio_recycle_bin', JSON.stringify([]));
    } catch (err) { console.warn('Storage operation failed:', err); }
    return { recycleBin: [] };
  }),

  deletePermanentlyFromRecycleBin: (itemId) => set((state) => {
    const updated = state.recycleBin.filter(x => x.id !== itemId);
    try {
      localStorage.setItem('portfolio_recycle_bin', JSON.stringify(updated));
    } catch (err) { console.warn('Storage operation failed:', err); }
    return { recycleBin: updated };
  }),

  // Desktop User Files (Notepad Files & Folders)
  desktopFiles: (() => {
    try {
      const saved = localStorage.getItem('portfolio_desktop_files');
      return saved ? JSON.parse(saved) : [];
    } catch (err) {
      console.warn('Storage read failed:', err);
      return [];
    }
  })(),

  createDesktopFile: (name = 'New Text Document.txt', content = '') => set((state) => {
    const extIndex = name.lastIndexOf('.');
    const base = extIndex !== -1 ? name.substring(0, extIndex) : name;
    const ext = extIndex !== -1 ? name.substring(extIndex) : '';

    let finalName = name;
    let counter = 2;
    const existingNames = state.desktopFiles.map(f => f.name.toLowerCase());
    while (existingNames.includes(finalName.toLowerCase())) {
      finalName = `${base} (${counter})${ext}`;
      counter++;
    }

    const newFile = {
      id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: finalName,
      content: content || '',
      type: 'Text Document',
      createdAt: new Date().toLocaleString(),
      updatedAt: new Date().toLocaleString(),
    };
    const updated = [...state.desktopFiles, newFile];
    try {
      localStorage.setItem('portfolio_desktop_files', JSON.stringify(updated));
    } catch (err) { console.warn('Storage operation failed:', err); }

    // Also sync into virtual FS under Desktop
    try {
      const savedFs = localStorage.getItem('portfolio_fs');
      if (savedFs) {
        const fs = JSON.parse(savedFs);
        const desktopChildren = fs['C:']?.children?.Users?.children?.Rishi?.children?.Desktop?.children;
        if (desktopChildren) {
          desktopChildren[finalName] = {
            type: 'file',
            content: content || ''
          };
          localStorage.setItem('portfolio_fs', JSON.stringify(fs));
          window.dispatchEvent(new CustomEvent('portfolio_fs_updated'));
        }
      }
    } catch (err) { console.warn('Storage operation failed:', err); }

    return { desktopFiles: updated };
  }),

  updateDesktopFile: (id, updates) => set((state) => {
    const file = state.desktopFiles.find(f => f.id === id);
    const updated = state.desktopFiles.map(f => f.id === id ? { ...f, ...updates, updatedAt: new Date().toLocaleString() } : f);
    try {
      localStorage.setItem('portfolio_desktop_files', JSON.stringify(updated));
    } catch (err) { console.warn('Storage operation failed:', err); }

    if (file) {
      try {
        const savedFs = localStorage.getItem('portfolio_fs');
        if (savedFs) {
          const fs = JSON.parse(savedFs);
          const desktopChildren = fs['C:']?.children?.Users?.children?.Rishi?.children?.Desktop?.children;
          if (desktopChildren) {
            const oldName = file.name;
            const newName = updates.name || file.name;
            const newContent = updates.content !== undefined ? updates.content : file.content;
            if (oldName !== newName) {
              delete desktopChildren[oldName];
            }
            desktopChildren[newName] = { type: 'file', content: newContent };
            localStorage.setItem('portfolio_fs', JSON.stringify(fs));
            window.dispatchEvent(new CustomEvent('portfolio_fs_updated'));
          }
        }
      } catch (err) { console.warn('Storage operation failed:', err); }
    }

    // Keep Notepad window in sync if this file is open
    let updatedNotepad = state.windows.notepad;
    if (file && updates.name && (updatedNotepad.fileId === id || updatedNotepad.fileName === file.name)) {
      updatedNotepad = {
        ...updatedNotepad,
        fileId: id,
        fileName: updates.name,
        title: updatedNotepad.isDirty ? `*${updates.name} - Notepad` : `${updates.name} - Notepad`
      };
    }

    return { 
      desktopFiles: updated,
      windows: {
        ...state.windows,
        notepad: updatedNotepad
      }
    };
  }),

  renameFileInFs: (parentPathArray, oldName, newName) => set((state) => {
    // If renamed inside C:\Users\Rishi\Desktop, sync with desktopFiles
    const isDesktop = 
      parentPathArray &&
      parentPathArray.length >= 4 &&
      parentPathArray[parentPathArray.length - 1] === 'Desktop' &&
      parentPathArray.includes('Users') &&
      parentPathArray.includes('Rishi');

    let updatedDesktopFiles = state.desktopFiles;
    let updatedNotepad = state.windows.notepad;

    if (isDesktop) {
      const targetFile = state.desktopFiles.find(f => f.name.toLowerCase() === oldName.toLowerCase());
      if (targetFile) {
        updatedDesktopFiles = state.desktopFiles.map(f =>
          f.id === targetFile.id ? { ...f, name: newName, updatedAt: new Date().toLocaleString() } : f
        );
        try {
          localStorage.setItem('portfolio_desktop_files', JSON.stringify(updatedDesktopFiles));
        } catch (err) { console.warn('Storage operation failed:', err); }
      }
    }

    if (updatedNotepad.fileName && updatedNotepad.fileName.toLowerCase() === oldName.toLowerCase()) {
      updatedNotepad = {
        ...updatedNotepad,
        fileName: newName,
        title: updatedNotepad.isDirty ? `*${newName} - Notepad` : `${newName} - Notepad`
      };
    }

    return {
      desktopFiles: updatedDesktopFiles,
      windows: {
        ...state.windows,
        notepad: updatedNotepad
      }
    };
  }),

  deleteDesktopFile: (id) => set((state) => {
    const file = state.desktopFiles.find(f => f.id === id);
    if (!file) return {};
    const updated = state.desktopFiles.filter(f => f.id !== id);
    try {
      localStorage.setItem('portfolio_desktop_files', JSON.stringify(updated));
    } catch (err) { console.warn('Storage operation failed:', err); }

    const rbItem = {
      id: `rb-${Date.now()}`,
      name: file.name,
      originalLocation: 'C:\\Users\\Rishi\\Desktop',
      dateDeleted: new Date().toLocaleString(),
      size: `${Math.max(1, Math.round((file.content || '').length / 1024))} KB`,
      type: 'Text Document',
      content: file.content || '',
      rawItem: { type: 'file', content: file.content || '' },
      parentPath: ['This PC', 'C:', 'Users', 'Rishi', 'Desktop']
    };
    const newRb = [rbItem, ...state.recycleBin];
    try {
      localStorage.setItem('portfolio_recycle_bin', JSON.stringify(newRb));
    } catch (err) { console.warn('Storage operation failed:', err); }

    try {
      const savedFs = localStorage.getItem('portfolio_fs');
      if (savedFs) {
        const fs = JSON.parse(savedFs);
        const desktopChildren = fs['C:']?.children?.Users?.children?.Rishi?.children?.Desktop?.children;
        if (desktopChildren && desktopChildren[file.name]) {
          delete desktopChildren[file.name];
          localStorage.setItem('portfolio_fs', JSON.stringify(fs));
          window.dispatchEvent(new CustomEvent('portfolio_fs_updated'));
        }
      }
    } catch (err) { console.warn('Storage operation failed:', err); }

    return { desktopFiles: updated, recycleBin: newRb };
  }),

  permanentDeleteDesktopFile: (id) => set((state) => {
    const file = state.desktopFiles.find(f => f.id === id);
    if (!file) return {};
    const updated = state.desktopFiles.filter(f => f.id !== id);
    try {
      localStorage.setItem('portfolio_desktop_files', JSON.stringify(updated));
    } catch (err) { console.warn('Storage operation failed:', err); }

    try {
      const savedFs = localStorage.getItem('portfolio_fs');
      if (savedFs) {
        const fs = JSON.parse(savedFs);
        const desktopChildren = fs['C:']?.children?.Users?.children?.Rishi?.children?.Desktop?.children;
        if (desktopChildren && desktopChildren[file.name]) {
          delete desktopChildren[file.name];
          localStorage.setItem('portfolio_fs', JSON.stringify(fs));
          window.dispatchEvent(new CustomEvent('portfolio_fs_updated'));
        }
      }
    } catch (err) { console.warn('Storage operation failed:', err); }

    return { desktopFiles: updated };
  }),

  // Dedicated Notepad actions
  openNotepad: (file = {}) => set((state) => {
    const fileName = file.name || 'Untitled.txt';
    const content = file.content !== undefined ? file.content : '';
    const fileId = file.id || null;
    const id = 'notepad';
    const newOrder = state.windowOrder.filter(wId => wId !== id);
    newOrder.push(id);
    const newZIndices = {};
    newOrder.forEach((wId, index) => {
      newZIndices[wId] = 10 + index;
    });

    return {
      windows: {
        ...state.windows,
        notepad: {
          ...state.windows.notepad,
          isOpen: true,
          isMinimized: false,
          title: `${fileName} - Notepad`,
          fileName,
          fileId,
          content,
          isDirty: false,
        }
      },
      focusedWindow: 'notepad',
      windowOrder: newOrder,
      zIndices: newZIndices,
      maxZIndex: 10 + newOrder.length - 1,
    };
  }),

  setNotepadContent: (content, isDirty = true) => set((state) => ({
    windows: {
      ...state.windows,
      notepad: {
        ...state.windows.notepad,
        content,
        isDirty,
        title: isDirty ? `*${state.windows.notepad.fileName} - Notepad` : `${state.windows.notepad.fileName} - Notepad`
      }
    }
  })),

  saveNotepadFile: (content, customFileName = null) => set((state) => {
    const fileName = customFileName || state.windows.notepad.fileName || 'Untitled.txt';
    const fileId = state.windows.notepad.fileId;

    let updatedDesktopFiles = [...state.desktopFiles];
    let matchedId = fileId;
    if (matchedId) {
      updatedDesktopFiles = updatedDesktopFiles.map(f =>
        f.id === matchedId ? { ...f, name: fileName, content, updatedAt: new Date().toLocaleString() } : f
      );
    } else {
      const existingIdx = updatedDesktopFiles.findIndex(f => f.name.toLowerCase() === fileName.toLowerCase());
      if (existingIdx !== -1) {
        matchedId = updatedDesktopFiles[existingIdx].id;
        updatedDesktopFiles[existingIdx] = { ...updatedDesktopFiles[existingIdx], content, updatedAt: new Date().toLocaleString() };
      } else {
        matchedId = `file-${Date.now()}`;
        updatedDesktopFiles.push({
          id: matchedId,
          name: fileName,
          content,
          type: 'Text Document',
          createdAt: new Date().toLocaleString(),
          updatedAt: new Date().toLocaleString(),
        });
      }
    }
    try {
      localStorage.setItem('portfolio_desktop_files', JSON.stringify(updatedDesktopFiles));
    } catch (err) { console.warn('Storage operation failed:', err); }

    try {
      const savedFs = localStorage.getItem('portfolio_fs');
      if (savedFs) {
        const fs = JSON.parse(savedFs);
        const desktopChildren = fs['C:']?.children?.Users?.children?.Rishi?.children?.Desktop?.children;
        if (desktopChildren) {
          desktopChildren[fileName] = { type: 'file', content };
          localStorage.setItem('portfolio_fs', JSON.stringify(fs));
          window.dispatchEvent(new CustomEvent('portfolio_fs_updated'));
        }
      }
    } catch (err) { console.warn('Storage operation failed:', err); }

    return {
      desktopFiles: updatedDesktopFiles,
      windows: {
        ...state.windows,
        notepad: {
          ...state.windows.notepad,
          fileId: matchedId,
          fileName,
          content,
          isDirty: false,
          title: `${fileName} - Notepad`
        }
      }
    };
  }),

  openWindow: (id) =>
    set((state) => {
      const regApp = appRegistry[id];
      if (regApp && regApp.launchSystemMode) {
        return { systemMode: regApp.launchSystemMode, startMenuOpen: false };
      }
      if (!regApp && !state.windows[id]) return {};

      const baseWin = state.windows[id] || {
        id,
        title: regApp.title,
        isOpen: false,
        isMinimized: false,
        isMaximized: false,
        size: regApp.defaultSize || { width: 520, height: 380 },
        minSize: regApp.minSize || { width: 280, height: 200 },
        position: regApp.defaultPosition || { x: 140, y: 80 },
      };

      const newOrder = state.windowOrder.filter(wId => wId !== id);
      newOrder.push(id);

      const newZIndices = {};
      newOrder.forEach((wId, index) => {
        newZIndices[wId] = 10 + index;
      });

      return {
        windows: {
          ...state.windows,
          [id]: { ...baseWin, isOpen: true, isMinimized: false },
        },
        focusedWindow: id,
        windowOrder: newOrder,
        zIndices: newZIndices,
        maxZIndex: 10 + newOrder.length - 1,
      };
    }),

  openTextFile: (fileName, content, fileId = null) =>
    set((state) => {
      if (fileName === 'About_Me.txt' && !fileId) {
        const id = 'aboutMe';
        const newOrder = state.windowOrder.filter(wId => wId !== id);
        newOrder.push(id);
        const newZIndices = {};
        newOrder.forEach((wId, index) => {
          newZIndices[wId] = 10 + index;
        });

        return {
          windows: {
            ...state.windows,
            aboutMe: {
              ...state.windows.aboutMe,
              isOpen: true,
              isMinimized: false,
              title: `${fileName} - Notepad`,
              content: content,
            },
          },
          focusedWindow: 'aboutMe',
          windowOrder: newOrder,
          zIndices: newZIndices,
          maxZIndex: 10 + newOrder.length - 1,
        };
      }

      const id = 'notepad';
      const newOrder = state.windowOrder.filter(wId => wId !== id);
      newOrder.push(id);
      const newZIndices = {};
      newOrder.forEach((wId, index) => {
        newZIndices[wId] = 10 + index;
      });

      return {
        windows: {
          ...state.windows,
          notepad: {
            ...state.windows.notepad,
            isOpen: true,
            isMinimized: false,
            title: `${fileName} - Notepad`,
            fileName,
            fileId,
            content: content || '',
            isDirty: false,
          },
        },
        focusedWindow: 'notepad',
        windowOrder: newOrder,
        zIndices: newZIndices,
        maxZIndex: 10 + newOrder.length - 1,
      };
    }),

  closeWindow: (id) =>
    set((state) => {
      const windowState = { ...state.windows[id], isOpen: false };
      if (id === 'aboutMe') {
        windowState.content = undefined;
        windowState.title = 'About_Me.txt - Notepad';
      }

      // Determine next focused window
      let nextFocused = state.focusedWindow;
      if (state.focusedWindow === id) {
        nextFocused = null;
        for (let i = state.windowOrder.length - 1; i >= 0; i--) {
          const wId = state.windowOrder[i];
          if (wId !== id) {
            const w = state.windows[wId];
            if (w.isOpen && !w.isMinimized) {
              nextFocused = wId;
              break;
            }
          }
        }
      }

      // If we focused a new window, move it to the top of the stack
      let newOrder = [...state.windowOrder];
      let newZIndices = { ...state.zIndices };
      if (nextFocused) {
        newOrder = newOrder.filter(wId => wId !== nextFocused);
        newOrder.push(nextFocused);
        newOrder.forEach((wId, index) => {
          newZIndices[wId] = 10 + index;
        });
      }

      return {
        windows: {
          ...state.windows,
          [id]: windowState,
        },
        focusedWindow: nextFocused,
        windowOrder: newOrder,
        zIndices: newZIndices,
        maxZIndex: 10 + newOrder.length - 1,
      };
    }),

  minimizeWindow: (id) =>
    set((state) => {
      // Determine next focused window
      let nextFocused = state.focusedWindow;
      if (state.focusedWindow === id) {
        nextFocused = null;
        for (let i = state.windowOrder.length - 1; i >= 0; i--) {
          const wId = state.windowOrder[i];
          if (wId !== id) {
            const w = state.windows[wId];
            if (w.isOpen && !w.isMinimized) {
              nextFocused = wId;
              break;
            }
          }
        }
      }

      // If we focused a new window, move it to the top of the stack
      let newOrder = [...state.windowOrder];
      let newZIndices = { ...state.zIndices };
      if (nextFocused) {
        newOrder = newOrder.filter(wId => wId !== nextFocused);
        newOrder.push(nextFocused);
        newOrder.forEach((wId, index) => {
          newZIndices[wId] = 10 + index;
        });
      }

      return {
        windows: {
          ...state.windows,
          [id]: { ...state.windows[id], isMinimized: true },
        },
        focusedWindow: nextFocused,
        windowOrder: newOrder,
        zIndices: newZIndices,
        maxZIndex: 10 + newOrder.length - 1,
      };
    }),

  toggleMaximize: (id) =>
    set((state) => ({
      windows: {
        ...state.windows,
        [id]: { ...state.windows[id], isMaximized: !state.windows[id].isMaximized, snapMode: null },
      },
    })),

  snapWindow: (id, side) =>
    set((state) => {
      if (!state.windows[id]) return state;
      return {
        windows: {
          ...state.windows,
          [id]: {
            ...state.windows[id],
            isMaximized: false,
            isMinimized: false,
            snapMode: state.windows[id].snapMode === side ? null : side,
          },
        },
      };
    }),

  restoreDownWindow: (id) =>
    set((state) => {
      const w = state.windows[id];
      if (!w) return state;
      if (w.isMaximized || w.snapMode) {
        return {
          windows: {
            ...state.windows,
            [id]: { ...w, isMaximized: false, snapMode: null },
          },
        };
      }
      return state;
    }),

  restoreAllWindows: () =>
    set((state) => {
      const nextWindows = { ...state.windows };
      let lastRestored = state.focusedWindow;
      Object.keys(nextWindows).forEach((id) => {
        if (nextWindows[id]?.isOpen && nextWindows[id].isMinimized) {
          nextWindows[id] = { ...nextWindows[id], isMinimized: false };
          lastRestored = id;
        }
      });
      return { windows: nextWindows, focusedWindow: lastRestored };
    }),

  minimizeInactiveWindows: (keepId) =>
    set((state) => {
      const nextWindows = { ...state.windows };
      Object.keys(nextWindows).forEach((id) => {
        if (id !== keepId && nextWindows[id]?.isOpen) {
          nextWindows[id] = { ...nextWindows[id], isMinimized: true };
        }
      });
      return { windows: nextWindows, focusedWindow: keepId || null };
    }),

  lockSession: () => set({ isLocked: true, keyboardMode: 'locked', startMenuOpen: false, securityOverlayOpen: false }),
  unlockSession: () => set({ isLocked: false, keyboardMode: 'active' }),
  setKeyboardMode: (mode) => set({ keyboardMode: mode }),
  setFullscreen: (val) => set({ isFullscreen: Boolean(val) }),
  setFocusedKeyboardMode: (val) => set({ focusedKeyboardMode: Boolean(val) }),
  setActiveMenuModal: (modal) => set({ activeMenuModal: modal }),

  cascadeWindows: () =>
    set((state) => {
      const openIds = state.windowOrder.filter((id) => state.windows[id]?.isOpen && !state.windows[id].isMinimized);
      if (openIds.length === 0) return state;
      const nextWindows = { ...state.windows };
      openIds.forEach((id, idx) => {
        const offset = 30 + (idx % 8) * 28;
        nextWindows[id] = {
          ...nextWindows[id],
          isMaximized: false,
          snapMode: null,
          x: offset,
          y: offset,
        };
      });
      return { windows: nextWindows };
    }),

  tileWindows: (direction = 'horizontal') =>
    set((state) => {
      const openIds = state.windowOrder.filter((id) => state.windows[id]?.isOpen && !state.windows[id].isMinimized);
      if (openIds.length === 0) return state;
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
      const vh = typeof window !== 'undefined' ? Math.max(300, window.innerHeight - 44) : 720;
      const nextWindows = { ...state.windows };
      const count = openIds.length;
      openIds.forEach((id, idx) => {
        if (direction === 'vertical') {
          const w = Math.floor(vw / count);
          nextWindows[id] = {
            ...nextWindows[id],
            isMaximized: false,
            snapMode: null,
            x: idx * w,
            y: 0,
            width: w,
            height: vh,
          };
        } else {
          const h = Math.floor(vh / count);
          nextWindows[id] = {
            ...nextWindows[id],
            isMaximized: false,
            snapMode: null,
            x: 0,
            y: idx * h,
            width: vw,
            height: h,
          };
        }
      });
      return { windows: nextWindows };
    }),
  setSecurityOverlayOpen: (open) => set({ securityOverlayOpen: open }),
  setShortcutFeedback: (feedback) => set({ shortcutFeedback: feedback }),
  openTaskSwitcher: (reverse = false) =>
    set((state) => {
      const openIds = state.windowOrder.filter((id) => state.windows[id]?.isOpen);
      if (openIds.length === 0) return state;
      const curIdx = openIds.indexOf(state.focusedWindow);
      const delta = reverse ? -1 : 1;
      const nextIdx =
        state.taskSwitcherOpen
          ? (state.taskSwitcherIndex + delta + openIds.length) % openIds.length
          : curIdx === -1
            ? 0
            : (curIdx + delta + openIds.length) % openIds.length;
      return { taskSwitcherOpen: true, taskSwitcherIndex: nextIdx };
    }),
  commitTaskSwitcher: () =>
    set((state) => {
      if (!state.taskSwitcherOpen) return state;
      const openIds = state.windowOrder.filter((id) => state.windows[id]?.isOpen);
      const targetId = openIds[state.taskSwitcherIndex];
      if (!targetId) return { taskSwitcherOpen: false };
      const newOrder = state.windowOrder.filter((wId) => wId !== targetId);
      newOrder.push(targetId);
      const newZIndices = {};
      newOrder.forEach((wId, idx) => {
        newZIndices[wId] = 10 + idx;
      });
      return {
        taskSwitcherOpen: false,
        focusedWindow: targetId,
        windowOrder: newOrder,
        zIndices: newZIndices,
        maxZIndex: 10 + newOrder.length - 1,
        windows: {
          ...state.windows,
          [targetId]: { ...state.windows[targetId], isMinimized: false },
        },
      };
    }),
  closeTaskSwitcher: () => set({ taskSwitcherOpen: false }),

  minimizeAllWindows: () =>
    set((state) => {
      const openIds = Object.keys(state.windows).filter((id) => state.windows[id]?.isOpen);
      if (openIds.length === 0) return state;
      const anyVisible = openIds.some((id) => !state.windows[id].isMinimized);
      const nextWindows = { ...state.windows };
      openIds.forEach((id) => {
        nextWindows[id] = { ...nextWindows[id], isMinimized: anyVisible };
      });
      return {
        windows: nextWindows,
        focusedWindow: anyVisible ? null : openIds[openIds.length - 1],
      };
    }),

  cycleWindows: () => {
    const state = useStore.getState();
    const openIds = state.windowOrder.filter((id) => state.windows[id]?.isOpen);
    if (openIds.length === 0) return;
    const currentIndex = openIds.indexOf(state.focusedWindow);
    const nextId = currentIndex === -1 ? openIds[0] : openIds[(currentIndex + 1) % openIds.length];
    state.focusWindow(nextId);
  },

  focusWindow: (id) =>
    set((state) => {
      if (!id || !state.windows[id]) {
        return { focusedWindow: null };
      }
      const newOrder = state.windowOrder.filter(wId => wId !== id);
      newOrder.push(id);

      const newZIndices = {};
      newOrder.forEach((wId, index) => {
        newZIndices[wId] = 10 + index;
      });

      return {
        focusedWindow: id,
        windowOrder: newOrder,
        zIndices: newZIndices,
        maxZIndex: 10 + newOrder.length - 1,
        windows: {
          ...state.windows,
          [id]: { ...state.windows[id], isMinimized: false },
        },
      };
    }),

  toggleStartMenu: () =>
    set((state) => ({ startMenuOpen: !state.startMenuOpen })),

  closeStartMenu: () =>
    set({ startMenuOpen: false }),

  // Nokia Lumia & OS Switcher State
  activeOS: localStorage.getItem('portfolio_active_os') || 'win98',
  setActiveOS: (os) => set(() => {
    localStorage.setItem('portfolio_active_os', os);
    return { activeOS: os };
  }),

  lumiaTheme: localStorage.getItem('portfolio_lumia_theme') || 'dark',
  setLumiaTheme: (theme) => set(() => {
    localStorage.setItem('portfolio_lumia_theme', theme);
    return { lumiaTheme: theme };
  }),

  phoneColor: localStorage.getItem('portfolio_phone_color') || 'yellow',
  setPhoneColor: (color) => set(() => {
    localStorage.setItem('portfolio_phone_color', color);
    return { phoneColor: color };
  }),

  lumiaAccent: localStorage.getItem('portfolio_lumia_accent') || '#0050ef',
  setLumiaAccent: (accent) => set(() => {
    localStorage.setItem('portfolio_lumia_accent', accent);
    return { lumiaAccent: accent };
  }),

  // System Notifications Queue + Persistent Notification Center History
  notifications: [],
  notificationHistory: (() => {
    try {
      const raw = localStorage.getItem('portfolio_os_notifications_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.slice(-30) : [];
    } catch {
      return [];
    }
  })(),
  addNotification: (opts = {}) => set((state) => {
    const type = opts.type || 'info'; // 'info' | 'success' | 'warning' | 'error'
    const category = opts.category || 'system';
    const title = opts.title || 'Portfolio OS';
    const message = opts.message || '';
    const duration = opts.duration !== undefined ? opts.duration : 4000;

    // Anti-spam deduplication
    const isDuplicate = state.notifications.some(
      n => n.message === message && n.type === type
    );
    if (isDuplicate) return {};

    const id = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const timestamp = Date.now();
    const newNotif = { id, type, category, title, message, duration, timestamp, read: false };
    const nextHistory = [...state.notificationHistory, newNotif].slice(-30);
    try {
      localStorage.setItem('portfolio_os_notifications_v1', JSON.stringify(nextHistory));
    } catch {
      // Ignore storage quota errors
    }
    return {
      notifications: [...state.notifications.slice(-3), newNotif],
      notificationHistory: nextHistory,
    };
  }),
  dismissNotification: (id) => set((state) => ({
    notifications: state.notifications.filter(n => n.id !== id),
  })),
  markNotificationRead: (id) => set((state) => {
    const nextHistory = state.notificationHistory.map((n) => (n.id === id ? { ...n, read: true } : n));
    try {
      localStorage.setItem('portfolio_os_notifications_v1', JSON.stringify(nextHistory));
    } catch {
      // Ignore
    }
    return { notificationHistory: nextHistory };
  }),
  markAllNotificationsRead: () => set((state) => {
    const nextHistory = state.notificationHistory.map((n) => ({ ...n, read: true }));
    try {
      localStorage.setItem('portfolio_os_notifications_v1', JSON.stringify(nextHistory));
    } catch {
      // Ignore
    }
    return { notificationHistory: nextHistory };
  }),
  clearNotificationHistory: () => set(() => {
    try {
      localStorage.removeItem('portfolio_os_notifications_v1');
    } catch {
      // Ignore
    }
    return { notificationHistory: [], notifications: [] };
  }),
}));

export const notify = (options) => {
  if (typeof options === 'string') {
    return useStore.getState().addNotification({ message: options });
  }
  return useStore.getState().addNotification(options);
};

export const retroConfirm = (options = {}) => {
  return useStore.getState().showRetroDialog({
    type: 'confirm',
    confirmText: 'Yes',
    cancelText: 'No',
    iconType: 'recycle',
    ...options,
  });
};

export const retroAlert = (options = {}) => {
  if (typeof options === 'string') {
    options = { message: options };
  }
  return useStore.getState().showRetroDialog({
    type: 'alert',
    confirmText: 'OK',
    cancelText: null,
    iconType: 'warning',
    ...options,
  });
};

export const retroPrompt = (options = {}) => {
  if (typeof options === 'string') {
    options = { message: options };
  }
  return useStore.getState().showRetroDialog({
    type: 'prompt',
    confirmText: 'OK',
    cancelText: 'Cancel',
    iconType: 'question',
    ...options,
  });
};

export const openRunDialog = async () => {
  const { closeStartMenu, openWindow } = useStore.getState();
  closeStartMenu();
  const cmd = await retroPrompt({
    title: 'Run',
    message: 'Type the name of a program or portfolio app (e.g., terminal, projects, resume, contact, github, notepad):',
    defaultValue: 'terminal',
    iconType: 'question',
  });
  if (!cmd || !cmd.trim()) return;
  const key = cmd.trim().toLowerCase();
  const aliasMap = {
    terminal: 'terminal',
    cmd: 'terminal',
    'cmd.exe': 'terminal',
    calc: 'calculator',
    'calc.exe': 'calculator',
    calculator: 'calculator',
    projects: 'projectShowcase',
    resume: 'resume',
    'resume.exe': 'resume',
    contact: 'contact',
    'contact.exe': 'contact',
    github: 'githubExplorer',
    notepad: 'notepad',
    'notepad.exe': 'notepad',
    explorer: 'fileExplorer',
    'explorer.exe': 'fileExplorer',
    mycomputer: 'myComputer',
    skills: 'skills',
    experience: 'experience',
    education: 'education',
    osai: 'orianAI',
    ai: 'orianAI',
    about: 'aboutMe',
    control: 'controlPanel',
    'control.exe': 'controlPanel',
    taskmgr: 'taskManager',
    'taskmgr.exe': 'taskManager',
    help: 'help',
  };
  const targetId = aliasMap[key] || (appRegistry[cmd.trim()] ? cmd.trim() : null);
  if (targetId) {
    openWindow(targetId);
  } else {
    retroAlert({
      title: 'Run',
      message: `Cannot find '${cmd.trim()}'. Try: terminal, projects, resume, contact, github, or notepad.`,
      iconType: 'error',
    });
  }
};
