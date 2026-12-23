import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useMotionValue, animate, motion as Motion } from 'framer-motion';
import { useStore, retroConfirm, retroAlert, openRunDialog } from '../store';
import { RetroWindow } from './RetroWindow';
import { appRegistry, getDesktopRegistryApps } from '../registry/appRegistry';
import { PinIcon, UnpinIcon, NotepadIcon, getFileIcon } from './Icons';
import { SHORTCUT_SCOPES } from '../system/keyboard/shortcutScopes';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useSettingsStore } from '../system/settings/settingsStore';
import { ApplicationMenuBar } from './menus/ApplicationMenuBar';

const DesktopIcon = ({
  icon,
  iconSize,
  selectedIcons,
  draggedIcon,
  setDraggedIcon,
  pinApp,
  handleIconClick,
  handleIconDoubleClick,
  handleIconContextMenu,
  initialPosition,
  onDragEndSave,
  onDropOnRecycleBin,
  onDragMoveRecycleCheck,
  isRecycleTarget,
  isRenaming,
  renameValue,
  setRenameValue,
  onStartRename,
  onCommitRename,
  onCancelRename,
}) => {
  const x = useMotionValue(initialPosition?.x || 0);
  const y = useMotionValue(initialPosition?.y || 0);
  const renameInputRef = useRef(null);
  const labelClickRef = useRef(0);

  useEffect(() => {
    x.set(initialPosition?.x || 0);
    y.set(initialPosition?.y || 0);
  }, [initialPosition, x, y]);

  useEffect(() => {
    if (isRenaming && renameInputRef.current) {
      renameInputRef.current.focus();
      const val = renameInputRef.current.value || '';
      const lastDot = val.lastIndexOf('.');
      if (lastDot > 0) {
        renameInputRef.current.setSelectionRange(0, lastDot);
      } else {
        renameInputRef.current.select();
      }
    }
  }, [isRenaming]);

  return (
    <Motion.div
      key={icon.id}
      data-id={icon.id}
      drag={!isRenaming}
      dragMomentum={false}
      dragElastic={0.05}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        x,
        y,
        width: iconSize === 64 ? '110px' : iconSize === 32 ? '76px' : '92px',
        zIndex: draggedIcon === icon.id ? 2000 : undefined,
      }}
      onDragStart={() => setDraggedIcon(icon.id)}
      onDrag={(event, info) => {
        if (icon.id !== 'recycleBin' && onDragMoveRecycleCheck) {
          onDragMoveRecycleCheck(info.point.x, info.point.y);
        }
      }}
      onDragEnd={(event, info) => {
        setDraggedIcon(null);
        if (onDragMoveRecycleCheck) onDragMoveRecycleCheck(null, null);
        if (info.point.y > window.innerHeight - 50) {
          pinApp(icon.id);
          animate(x, 0, { type: 'spring', stiffness: 300, damping: 30 });
          animate(y, 0, { type: 'spring', stiffness: 300, damping: 30 });
          onDragEndSave(icon.id, 0, 0);
          return;
        }
        const dropResult = onDropOnRecycleBin && onDropOnRecycleBin(icon, info.point.x, info.point.y);
        if (dropResult === true) {
          return;
        }
        if (dropResult === 'rejected') {
          animate(x, initialPosition?.x || 0, { type: 'spring', stiffness: 300, damping: 30 });
          animate(y, initialPosition?.y || 0, { type: 'spring', stiffness: 300, damping: 30 });
          onDragEndSave(icon.id, initialPosition?.x || 0, initialPosition?.y || 0);
          return;
        }
        const maxX = Math.max(0, window.innerWidth - 96);
        const maxY = Math.max(0, window.innerHeight - 120);
        const clampedX = Math.max(0, Math.min(maxX, x.get()));
        const clampedY = Math.max(0, Math.min(maxY, y.get()));
        if (clampedX !== x.get()) x.set(clampedX);
        if (clampedY !== y.get()) y.set(clampedY);
        onDragEndSave(icon.id, clampedX, clampedY);
      }}
      onClick={(e) => {
        if (!isRenaming) handleIconClick(icon.id, e);
      }}
      onDoubleClick={(e) => {
        if (!isRenaming) handleIconDoubleClick(icon.action, e);
      }}
      onContextMenu={(e) => {
        if (!isRenaming) handleIconContextMenu(icon.id, e);
      }}
      onTouchStart={(e) => {
        if (isRenaming) return;
        const now = Date.now();
        const lastTap = e.currentTarget.lastTap || 0;
        if (now - lastTap < 300) {
          handleIconDoubleClick(icon.action, e);
        } else {
          handleIconClick(icon.id, e);
        }
        e.currentTarget.lastTap = now;
      }}
      className={`desktop-icon ${selectedIcons.includes(icon.id) || isRecycleTarget ? 'selected' : ''}`}
    >
      <div
        className="desktop-icon-img"
        style={{
          width: `${iconSize}px`,
          height: `${iconSize}px`,
        }}
      >
        {React.isValidElement(icon.icon)
          ? React.cloneElement(icon.icon, { size: iconSize })
          : icon.icon}
      </div>
      {isRenaming ? (
        <input
          ref={renameInputRef}
          type="text"
          className="desktop-icon-rename-input"
          value={renameValue}
          onChange={(e) => setRenameValue(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === 'Enter') {
              onCommitRename(icon.id, e.target.value);
            } else if (e.key === 'Escape') {
              onCancelRename();
            }
          }}
          onBlur={(e) => {
            onCommitRename(icon.id, e.target.value);
          }}
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          style={{ fontSize: iconSize === 64 ? '12px' : iconSize === 32 ? '10px' : '11px' }}
        />
      ) : (
        <div
          className="desktop-icon-text"
          style={{ fontSize: iconSize === 64 ? '12px' : iconSize === 32 ? '10px' : '11px' }}
          onClick={(e) => {
            if (icon.isUserFile && selectedIcons.length === 1 && selectedIcons[0] === icon.id) {
              const now = Date.now();
              if (labelClickRef.current && now - labelClickRef.current > 400 && now - labelClickRef.current < 2500) {
                e.stopPropagation();
                onStartRename(icon.id);
                return;
              }
            }
            labelClickRef.current = Date.now();
          }}
        >
          {icon.label}
        </div>
      )}
    </Motion.div>
  );
};

export const Desktop = () => {
  const { 
    windows, 
    focusedWindow,
    openWindow, 
    focusWindow, 
    closeStartMenu, 
    wallpaperType, 
    wallpaperColor, 
    wallpaperImage, 
    wallpaperImageMode, 
    pinApp, 
    unpinApp, 
    pinnedApps,
    recycleBin,
    emptyRecycleBin,
    desktopFiles,
    createDesktopFile,
    updateDesktopFile,
    deleteDesktopFile,
    permanentDeleteDesktopFile,
    openNotepad
  } = useStore();
  const [selectedIcons, setSelectedIcons] = useState([]);
  const [recycleBinDropActive, setRecycleBinDropActive] = useState(false);
  const [iconSize, setIconSize] = useState(48);
  const { settings } = useSettingsStore();
  const effectiveIconSize = settings.accessibility?.largeIcons ? 64 : iconSize;
  const singleClickOpen = settings.windowPrefs?.openMode === 'single' || settings.mouse?.singleClickOpen;
  const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0, type: 'desktop', targetId: null });
  const [draggedIcon, setDraggedIcon] = useState(null);
  const [renamingIconId, setRenamingIconId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  const defaultPositions = {
    myComputer: { x: 0, y: 0 },
    fileExplorer: { x: 100, y: 0 },
    resume: { x: 200, y: 0 },
    recycleBin: { x: 100, y: 100 },
    projectShowcase: { x: 0, y: 100 },
    skills: { x: 0, y: 200 },
    experience: { x: 0, y: 300 },
    aboutMe: { x: 0, y: 400 },
    orianAI: { x: 100, y: 200 },
    contact: { x: 100, y: 300 },
    controlPanel: { x: 100, y: 400 },
  };

  const getInitialFilePosition = (id) => {
    if (iconPositions[id]) return iconPositions[id];
    const userFileIdx = (desktopFiles || []).findIndex(f => f.id === id);
    if (userFileIdx !== -1) {
      return { x: 300, y: (userFileIdx % 5) * 100 };
    }
    return defaultPositions[id] || { x: 0, y: 0 };
  };

  const [iconPositions, setIconPositions] = useState(() => {
    try {
      const saved = localStorage.getItem('portfolio_desktop_icon_positions');
      const parsed = saved ? JSON.parse(saved) : {};
      return { ...defaultPositions, ...parsed };
    } catch (err) {
      console.warn('Failed to load desktop icon positions:', err);
      return defaultPositions;
    }
  });

  const handleIconDragEnd = (id, xVal, yVal) => {
    setIconPositions(prev => {
      const updated = { ...prev, [id]: { x: xVal, y: yVal } };
      localStorage.setItem('portfolio_desktop_icon_positions', JSON.stringify(updated));
      return updated;
    });
  };

  const [dragStart, setDragStart] = useState(null);
  const [dragCurrent, setDragCurrent] = useState(null);
  const dragMoved = useRef(false);

  const isDesktopBackground = (target) => {
    if (!target) return false;
    if (
      target.closest('.retro-window') ||
      target.closest('.desktop-context-menu') ||
      target.closest('.retro-taskbar') ||
      target.closest('.start-menu') ||
      target.closest('.desktop-icon')
    ) {
      return false;
    }
    return true;
  };

  const handleStartRename = (id) => {
    // Only user files can be renamed - shortcuts cannot be renamed
    const isUserFile = desktopFiles.some(f => f.id === id);
    if (!isUserFile) return;

    const target = desktopFiles.find(f => f.id === id);
    if (!target) return;
    setRenamingIconId(id);
    setRenameValue(target.name);
    setSelectedIcons([id]);
  };

  const handleCommitRename = (id, newName) => {
    if (!renamingIconId || renamingIconId !== id) return;
    const trimmed = (newName !== undefined ? newName : renameValue).trim();
    const userFile = desktopFiles.find(f => f.id === id);

    if (userFile) {
      if (!trimmed || trimmed === userFile.name) {
        setRenamingIconId(null);
        return;
      }
      const illegalCharsRegex = /[\\/:*?"<>|]/;
      if (illegalCharsRegex.test(trimmed)) {
        retroAlert({
          title: 'Error Renaming File',
          message: 'A file name cannot contain any of the following characters:\n\\ / : * ? " < > |',
          iconType: 'warning'
        });
        setRenamingIconId(null);
        return;
      }
      const isDuplicate = desktopFiles.some(f => f.id !== id && f.name.toLowerCase() === trimmed.toLowerCase());
      if (isDuplicate) {
        retroAlert({
          title: 'Error Renaming File',
          message: `A file with the name '${trimmed}' already exists. Specify a different name.`,
          iconType: 'warning'
        });
        setRenamingIconId(null);
        return;
      }
      updateDesktopFile(id, { name: trimmed });
    }
    setRenamingIconId(null);
  };

  const handleCancelRename = () => {
    setRenamingIconId(null);
  };

  // Global mouseup to release selection dragging
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setDragStart(null);
      setDragCurrent(null);
    };
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  const allDesktopIconsRef = useRef([]);

  // Centralized Global, Window Management & Desktop Keyboard Shortcuts
  const handleDesktopDelete = (permanent) => {
    if (selectedIcons.length === 0) return;
    const userFilesToDelete = (desktopFiles || []).filter((f) => selectedIcons.includes(f.id));
    if (userFilesToDelete.length === 0) {
      if (selectedIcons.includes('recycleBin')) {
        retroAlert({
          title: 'Recycle Bin',
          message: 'Cannot delete the Recycle Bin.',
          iconType: 'warning',
        });
      }
      return;
    }

    if (permanent) {
      const msg =
        userFilesToDelete.length === 1
          ? `Are you sure you want to permanently delete '${userFilesToDelete[0].name}'?`
          : `Are you sure you want to permanently delete these ${userFilesToDelete.length} items?`;

      retroConfirm({
        title: userFilesToDelete.length === 1 ? 'Confirm File Delete' : 'Confirm Multiple File Delete',
        message: msg,
        iconType: 'warning',
        confirmText: 'Yes',
        cancelText: 'No',
        onConfirm: () => {
          userFilesToDelete.forEach((f) => permanentDeleteDesktopFile(f.id));
          setSelectedIcons([]);
        },
      });
    } else {
      const msg =
        userFilesToDelete.length === 1
          ? `Are you sure you want to send '${userFilesToDelete[0].name}' to the Recycle Bin?`
          : `Are you sure you want to send these ${userFilesToDelete.length} items to the Recycle Bin?`;

      retroConfirm({
        title: userFilesToDelete.length === 1 ? 'Confirm File Delete' : 'Confirm Multiple File Delete',
        message: msg,
        iconType: 'recycle',
        confirmText: 'Yes',
        cancelText: 'No',
        onConfirm: () => {
          userFilesToDelete.forEach((f) => deleteDesktopFile(f.id));
          setSelectedIcons([]);
        },
      });
    }
  };

  useKeyboardShortcuts(
    [
      // --- GLOBAL AUTHENTIC WINDOWS SHORTCUTS ---
      {
        combo: 'Ctrl+Shift+Esc',
        scope: SHORTCUT_SCOPES.GLOBAL,
        allowInEditable: true,
        handler: () => useStore.getState().openWindow('taskManager'),
        label: 'Task Manager',
      },
      {
        combo: 'Ctrl+Esc',
        scope: SHORTCUT_SCOPES.GLOBAL,
        allowInEditable: true,
        handler: () => {
          const st = useStore.getState();
          st.setStartMenuOpen ? st.setStartMenuOpen(!st.startMenuOpen) : st.toggleStartMenu();
        },
        label: 'Start Menu',
      },
      {
        combo: 'Alt+F4',
        scope: SHORTCUT_SCOPES.GLOBAL,
        allowInEditable: true,
        handler: () => {
          const st = useStore.getState();
          if (st.focusedWindow) st.closeWindow(st.focusedWindow);
          else st.openShutdownDialog?.();
        },
        label: 'Close / Shut Down',
      },
      {
        combo: 'Alt+Tab',
        scope: SHORTCUT_SCOPES.GLOBAL,
        allowInEditable: true,
        handler: () => useStore.getState().openTaskSwitcher(false),
        label: 'Switch Window',
      },
      {
        combo: 'Alt+Shift+Tab',
        scope: SHORTCUT_SCOPES.GLOBAL,
        allowInEditable: true,
        handler: () => useStore.getState().openTaskSwitcher(true),
        label: 'Reverse Switch Window',
      },
      {
        combo: 'F1',
        scope: SHORTCUT_SCOPES.GLOBAL,
        handler: () => useStore.getState().openWindow('help'),
        label: 'Windows Help',
      },
      {
        combo: 'Meta+R',
        scope: SHORTCUT_SCOPES.GLOBAL,
        allowInEditable: true,
        handler: () => openRunDialog(),
        label: 'Run Dialog (Win+R)',
      },
      {
        combo: 'Alt+R',
        scope: SHORTCUT_SCOPES.GLOBAL,
        allowInEditable: true,
        handler: () => openRunDialog(),
        label: 'Run Dialog',
      },

      // --- WINDOW MANAGEMENT ---
      {
        combo: 'Ctrl+F4',
        scope: SHORTCUT_SCOPES.WINDOW,
        when: () => Boolean(useStore.getState().focusedWindow),
        handler: () => {
          const st = useStore.getState();
          if (st.focusedWindow) st.closeWindow(st.focusedWindow);
        },
        label: 'Close Document Window',
      },

      // --- DESKTOP ---
      {
        combo: 'Ctrl+A',
        scope: SHORTCUT_SCOPES.DESKTOP,
        when: () => !useStore.getState().focusedWindow,
        handler: () => setSelectedIcons(allDesktopIconsRef.current.map((ic) => ic.id)),
        label: 'Select All Icons',
      },
      {
        combo: 'F5',
        scope: SHORTCUT_SCOPES.DESKTOP,
        when: () => !useStore.getState().focusedWindow,
        handler: () => setSelectedIcons([]),
        label: 'Refresh Desktop',
      },
      {
        combo: 'Escape',
        scope: SHORTCUT_SCOPES.DESKTOP,
        when: () => !useStore.getState().focusedWindow && (selectedIcons.length > 0 || contextMenu.visible),
        handler: () => {
          setSelectedIcons([]);
          setContextMenu({ visible: false, x: 0, y: 0, targetId: null });
        },
      },
      {
        combo: 'Home',
        scope: SHORTCUT_SCOPES.DESKTOP,
        when: () => !useStore.getState().focusedWindow && allDesktopIconsRef.current.length > 0 && !renamingIconId,
        handler: () => setSelectedIcons([allDesktopIconsRef.current[0].id]),
      },
      {
        combo: 'End',
        scope: SHORTCUT_SCOPES.DESKTOP,
        when: () => !useStore.getState().focusedWindow && allDesktopIconsRef.current.length > 0 && !renamingIconId,
        handler: () => setSelectedIcons([allDesktopIconsRef.current[allDesktopIconsRef.current.length - 1].id]),
      },
      {
        combo: 'F2',
        scope: SHORTCUT_SCOPES.DESKTOP,
        when: () => !useStore.getState().focusedWindow && selectedIcons.length === 1 && !renamingIconId,
        handler: () => {
          const targetId = selectedIcons[0];
          if (desktopFiles.some((f) => f.id === targetId)) {
            handleStartRename(targetId);
          }
        },
      },
      {
        combo: 'Enter',
        scope: SHORTCUT_SCOPES.DESKTOP,
        when: () => !useStore.getState().focusedWindow && selectedIcons.length === 1 && !renamingIconId,
        handler: () => {
          const iconObj = allDesktopIconsRef.current.find((ic) => ic.id === selectedIcons[0]);
          if (iconObj) iconObj.action();
        },
      },
      {
        combo: 'Delete',
        scope: SHORTCUT_SCOPES.DESKTOP,
        when: () => !useStore.getState().focusedWindow && selectedIcons.length > 0,
        handler: () => handleDesktopDelete(false),
      },
      {
        combo: 'Shift+Delete',
        scope: SHORTCUT_SCOPES.DESKTOP,
        when: () => !useStore.getState().focusedWindow && selectedIcons.length > 0,
        handler: () => handleDesktopDelete(true),
      },
      {
        combo: 'Shift+F10',
        scope: SHORTCUT_SCOPES.DESKTOP,
        when: () => !useStore.getState().focusedWindow,
        handler: () => {
          setContextMenu({
            visible: true,
            x: 160,
            y: 160,
            targetId: selectedIcons.length === 1 ? selectedIcons[0] : null,
          });
        },
      },
      ...['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].map((dir) => ({
        combo: dir,
        scope: SHORTCUT_SCOPES.DESKTOP,
        when: () => !useStore.getState().focusedWindow && allDesktopIconsRef.current.length > 0 && !renamingIconId,
        handler: () => {
          const icons = allDesktopIconsRef.current;
          const curIdx =
            selectedIcons.length === 1 ? icons.findIndex((ic) => ic.id === selectedIcons[0]) : -1;
          const delta = dir === 'ArrowDown' || dir === 'ArrowRight' ? 1 : -1;
          const nextIdx = curIdx === -1 ? 0 : (curIdx + delta + icons.length) % icons.length;
          setSelectedIcons([icons[nextIdx].id]);
        },
      })),
    ],
    [focusedWindow, selectedIcons, desktopFiles, renamingIconId, contextMenu.visible]
  );

  const isPointerOverRecycleBin = (pointX, pointY) => {
    if (pointX == null || pointY == null) return false;
    const rbElem = document.querySelector('[data-id="recycleBin"]');
    if (!rbElem) return false;
    const rect = rbElem.getBoundingClientRect();
    return (
      pointX >= rect.left - 4 &&
      pointX <= rect.right + 4 &&
      pointY >= rect.top - 4 &&
      pointY <= rect.bottom + 4
    );
  };

  const handleDragMoveRecycleCheck = (pointX, pointY) => {
    const hit = isPointerOverRecycleBin(pointX, pointY);
    setRecycleBinDropActive((prev) => (prev === hit ? prev : hit));
  };

  // Drag and drop deletion onto Recycle Bin
  const handleDropOnRecycleBin = (icon, pointX, pointY) => {
    setRecycleBinDropActive(false);
    if (icon.id === 'recycleBin') return false;

    const isHit = isPointerOverRecycleBin(pointX, pointY);

    if (isHit) {
      if (icon.isUserFile) {
        const filesToDelete = selectedIcons.includes(icon.id)
          ? (desktopFiles || []).filter(f => selectedIcons.includes(f.id))
          : [desktopFiles.find(f => f.id === icon.id)].filter(Boolean);

        filesToDelete.forEach(f => deleteDesktopFile(f.id));
        setSelectedIcons([]);
        return true;
      } else {
        retroAlert({
          title: 'Recycle Bin',
          message: `Cannot send system icon "${icon.label}" to the Recycle Bin.`,
          iconType: 'warning'
        });
        return 'rejected';
      }
    }
    return false;
  };

  const [icons, setIcons] = useState(() =>
    getDesktopRegistryApps().map((app) => ({
      id: app.id,
      label: app.desktopLabel || app.title,
      action: () => openWindow(app.id),
    }))
  );

  const desktopIcons = icons.map((icon) => {
    const regApp = appRegistry[icon.id];
    return {
      ...icon,
      icon: regApp
        ? regApp.icon(effectiveIconSize, { isFull: recycleBin.length > 0 })
        : null,
    };
  });

  const customFileIcons = (desktopFiles || []).map((file) => ({
    id: file.id,
    label: file.name,
    icon: getFileIcon(file.name, effectiveIconSize),
    action: () => openNotepad({ id: file.id, name: file.name, content: file.content }),
    isUserFile: true,
  }));

  const allDesktopIcons = [...desktopIcons, ...customFileIcons];
  allDesktopIconsRef.current = allDesktopIcons;

  const handleIconClick = (id, e) => {
    e.stopPropagation();
    focusWindow(null);
    closeStartMenu();
    setContextMenu({ visible: false, x: 0, y: 0 });

    if (e.shiftKey || e.ctrlKey) {
      setSelectedIcons(prev => 
        prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
      );
    } else {
      setSelectedIcons([id]);
      if (singleClickOpen) {
        const iconObj = allDesktopIcons.find((ic) => ic.id === id);
        if (iconObj) iconObj.action();
      }
    }
  };

  const handleIconDoubleClick = (action, e) => {
    e.stopPropagation();
    action();
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0) return; // only left click
    if (isDesktopBackground(e.target)) {
      focusWindow(null);
      closeStartMenu();
      setContextMenu({ visible: false, x: 0, y: 0 });
      
      dragMoved.current = false;

      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setDragStart({ x, y });
      setDragCurrent({ x, y });

      if (!e.shiftKey && !e.ctrlKey) {
        setSelectedIcons([]);
      }
    }
  };

  const handleMouseMove = (e) => {
    if (!dragStart) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setDragCurrent({ x, y });

    const dist = Math.hypot(x - dragStart.x, y - dragStart.y);
    if (dist > 3) {
      dragMoved.current = true;
    }

    const selBox = {
      left: Math.min(dragStart.x, x),
      right: Math.max(dragStart.x, x),
      top: Math.min(dragStart.y, y),
      bottom: Math.max(dragStart.y, y)
    };

    const iconElements = e.currentTarget.querySelectorAll('.desktop-icon');
    const newSelected = [];
    iconElements.forEach((el) => {
      const iconRect = el.getBoundingClientRect();
      const relativeIconBox = {
         left: iconRect.left - rect.left,
         right: iconRect.right - rect.left,
         top: iconRect.top - rect.top,
         bottom: iconRect.bottom - rect.top
      };

      const overlap = !(
        selBox.right < relativeIconBox.left ||
        selBox.left > relativeIconBox.right ||
        selBox.bottom < relativeIconBox.top ||
        selBox.top > relativeIconBox.bottom
      );

      if (overlap) {
        const id = el.getAttribute('data-id');
        if (id) newSelected.push(id);
      }
    });

    setSelectedIcons(newSelected);
  };

  const handleContextMenu = (e) => {
    if (isDesktopBackground(e.target)) {
      e.preventDefault();
      closeStartMenu();
      setContextMenu({
        visible: true,
        x: e.clientX,
        y: e.clientY,
        type: 'desktop',
        targetId: null
      });
    }
  };

  const handleIconContextMenu = (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    closeStartMenu();
    setSelectedIcons([id]);
    setContextMenu({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      type: 'icon',
      targetId: id
    });
  };

  const handleRefresh = () => {
    setContextMenu({ visible: false, x: 0, y: 0 });
    window.location.reload();
  };

  const arrangeGridPositions = (sortedList) => {
    const maxRows = Math.max(4, Math.floor((window.innerHeight - 90) / 100));
    const nextPositions = {};
    sortedList.forEach((item, idx) => {
      const col = Math.floor(idx / maxRows);
      const row = idx % maxRows;
      nextPositions[item.id] = { x: col * 100, y: row * 100 };
    });
    setIconPositions(nextPositions);
    localStorage.setItem('portfolio_desktop_icon_positions', JSON.stringify(nextPositions));
  };

  const handleSortByName = () => {
    setContextMenu({ visible: false, x: 0, y: 0 });
    const sortedApps = [...icons].sort((a, b) => a.label.localeCompare(b.label));
    setIcons(sortedApps);
    const combined = [...sortedApps, ...customFileIcons].sort((a, b) => a.label.localeCompare(b.label));
    arrangeGridPositions(combined);
  };

  const handleSortByType = () => {
    setContextMenu({ visible: false, x: 0, y: 0 });
    const priority = { myComputer: 1, fileExplorer: 2, aboutMe: 3, projectShowcase: 4, experience: 5, skills: 6, resume: 7, contact: 8, orianAI: 9, recycleBin: 10 };
    const sortedApps = [...icons].sort((a, b) => (priority[a.id] || 99) - (priority[b.id] || 99));
    setIcons(sortedApps);
    arrangeGridPositions([...sortedApps, ...customFileIcons]);
  };



  return (
    <div 
      className="desktop-content" 
      style={{ cursor: 'default' }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onClick={() => {
        focusWindow(null);
        if (!dragMoved.current) {
          setSelectedIcons([]);
        }
        closeStartMenu();
        setContextMenu({ visible: false, x: 0, y: 0 });
      }}
      onContextMenu={handleContextMenu}
    >
      {/* Wallpaper Background */}
      <div 
        className="os-wallpaper"
        style={{
          backgroundColor: wallpaperType === 'color' ? wallpaperColor : undefined,
          backgroundImage: wallpaperType === 'image' ? `url(${wallpaperImage || '/wallpaper.jpg'})` : undefined,
          backgroundSize: wallpaperType === 'image' ? (
            wallpaperImageMode === 'stretch' ? 'cover' : 
            wallpaperImageMode === 'center' ? 'auto' : 
            undefined
          ) : undefined,
          backgroundRepeat: wallpaperType === 'image' ? (
            wallpaperImageMode === 'tile' ? 'repeat' : 'no-repeat'
          ) : undefined,
          backgroundPosition: wallpaperType === 'image' ? 'center' : undefined,
        }}
      />

      {/* Selection Marquee Box */}
      {dragStart && dragCurrent && (
        <div 
          className="selection-marquee"
          style={{
            left: `${Math.min(dragStart.x, dragCurrent.x)}px`,
            top: `${Math.min(dragStart.y, dragCurrent.y)}px`,
            width: `${Math.abs(dragStart.x - dragCurrent.x)}px`,
            height: `${Math.abs(dragStart.y - dragCurrent.y)}px`,
          }}
        />
      )}

      {/* Column of Desktop Icons */}
      <div className="desktop-icons-container">
        {allDesktopIcons.map((icon) => (
          <DesktopIcon
            key={icon.id}
            icon={icon}
            iconSize={effectiveIconSize}
            selectedIcons={selectedIcons}
            draggedIcon={draggedIcon}
            setDraggedIcon={setDraggedIcon}
            pinApp={pinApp}
            handleIconClick={handleIconClick}
            handleIconDoubleClick={handleIconDoubleClick}
            handleIconContextMenu={handleIconContextMenu}
            initialPosition={iconPositions[icon.id] || getInitialFilePosition(icon.id)}
            onDragEndSave={handleIconDragEnd}
            onDropOnRecycleBin={handleDropOnRecycleBin}
            onDragMoveRecycleCheck={handleDragMoveRecycleCheck}
            isRecycleTarget={icon.id === 'recycleBin' && recycleBinDropActive}
            isRenaming={renamingIconId === icon.id}
            renameValue={renameValue}
            setRenameValue={setRenameValue}
            onStartRename={handleStartRename}
            onCommitRename={handleCommitRename}
            onCancelRename={handleCancelRename}
          />
        ))}
      </div>

      {/* Floating Retro Windows (Driven by Centralized App Registry) */}
      {Object.values(appRegistry).map((app) => {
        if (app.launchSystemMode || !app.component) return null;
        const win = windows[app.id];
        if (!win) return null;
        const AppComponent = app.component;
        const titleIcon = app.titlebarIcon
          ? app.titlebarIcon()
          : app.icon(14, { isFull: recycleBin.length > 0 });

        const menubar = !['notepad', 'skills'].includes(app.id) ? <ApplicationMenuBar appId={app.id} /> : undefined;

        return (
          <RetroWindow
            key={app.id}
            id={app.id}
            title={win.title}
            isOpen={win.isOpen}
            isMinimized={win.isMinimized}
            isMaximized={win.isMaximized}
            snapMode={win.snapMode}
            defaultX={win.x}
            defaultY={win.y}
            width={win.width}
            height={win.height}
            minWidth={app.minSize?.width}
            minHeight={app.minSize?.height}
            icon={titleIcon}
            menubar={menubar}
          >
            <Suspense fallback={<div style={{ padding: '12px', fontSize: '11px' }}>Loading {app.title}...</div>}>
              <AppComponent />
            </Suspense>
          </RetroWindow>
        );
      })}

      {/* Right-click Context Menu */}
      {contextMenu.visible && (
        <div 
          className={`win-border-outset desktop-context-menu ${contextMenu.x > window.innerWidth - 320 ? 'right-aligned' : ''}`}
          style={{
            position: 'absolute',
            top: contextMenu.y,
            left: contextMenu.x,
            zIndex: 9999,
            backgroundColor: '#d4d0c8',
            padding: '2px',
            minWidth: '180px',
            width: 'max-content',
            boxShadow: '2px 2px 5px rgba(0,0,0,0.3)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {contextMenu.type === 'desktop' ? (
            <>
              <div className="context-menu-item has-submenu">
                <span>View</span>
                <span className="submenu-arrow">▶</span>
                <div className="win-border-outset context-submenu">
                  <div 
                    className="context-menu-item" 
                    onClick={() => { setIconSize(64); setContextMenu({ visible: false, x: 0, y: 0 }); }}
                  >
                    <span>{iconSize === 64 ? '✓ ' : ''}Large Icons</span>
                  </div>
                  <div 
                    className="context-menu-item" 
                    onClick={() => { setIconSize(48); setContextMenu({ visible: false, x: 0, y: 0 }); }}
                  >
                    <span>{iconSize === 48 ? '✓ ' : ''}Medium Icons</span>
                  </div>
                  <div 
                    className="context-menu-item" 
                    onClick={() => { setIconSize(32); setContextMenu({ visible: false, x: 0, y: 0 }); }}
                  >
                    <span>{iconSize === 32 ? '✓ ' : ''}Small Icons</span>
                  </div>
                </div>
              </div>

              <div className="context-menu-item has-submenu">
                <span>Arrange Icons</span>
                <span className="submenu-arrow">▶</span>
                <div className="win-border-outset context-submenu">
                  <div className="context-menu-item" onClick={handleSortByName}>By Name</div>
                  <div className="context-menu-item" onClick={handleSortByType}>By Type</div>
                  <div
                    className="context-menu-item"
                    onClick={() => {
                      setIconPositions(defaultPositions);
                      localStorage.setItem('portfolio_desktop_icon_positions', JSON.stringify(defaultPositions));
                      setContextMenu({ visible: false, x: 0, y: 0 });
                    }}
                  >
                    Align to Grid
                  </div>
                </div>
              </div>

              <div className="context-menu-item" onClick={handleRefresh}>
                <span>Refresh</span>
              </div>

              <div className="context-menu-divider" />

              <div className="context-menu-item has-submenu">
                <span>New</span>
                <span className="submenu-arrow">▶</span>
                <div className="win-border-outset context-submenu" style={{ minWidth: '160px' }}>
                  <div 
                    className="context-menu-item" 
                    onClick={() => {
                      createDesktopFile('New Text Document.txt');
                      setContextMenu({ visible: false, x: 0, y: 0 });
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <NotepadIcon size={16} />
                      <span>Text Document</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="context-menu-divider" />

              <div className="context-menu-item disabled">
                <span>Paste</span>
              </div>
              <div className="context-menu-item disabled">
                <span>Paste shortcut</span>
              </div>

              <div className="context-menu-divider" />

              <div className="context-menu-item" onClick={() => { openWindow('displayProperties'); setContextMenu({ visible: false, x: 0, y: 0 }); }}>
                <strong>Display Properties</strong>
              </div>
            </>
          ) : (
            <>
              <div 
                className="context-menu-item" 
                onClick={() => {
                  const matchedIcon = allDesktopIcons.find(ic => ic.id === contextMenu.targetId);
                  if (matchedIcon) matchedIcon.action();
                  setContextMenu({ visible: false, x: 0, y: 0 });
                }}
              >
                <strong>Open</strong>
              </div>

              {contextMenu.targetId === 'recycleBin' && (
                <div 
                  className={`context-menu-item ${recycleBin.length === 0 ? 'disabled' : ''}`}
                  onClick={() => {
                    if (recycleBin.length > 0) {
                      retroConfirm({
                        title: 'Confirm Multiple File Delete',
                        message: `Are you sure you want to permanently delete all ${recycleBin.length} items in the Recycle Bin?`,
                        iconType: 'warning',
                        confirmText: 'Yes',
                        cancelText: 'No',
                        onConfirm: () => {
                          emptyRecycleBin();
                        }
                      });
                    }
                    setContextMenu({ visible: false, x: 0, y: 0 });
                  }}
                  style={{ opacity: recycleBin.length === 0 ? 0.5 : 1 }}
                >
                  <span>Empty Recycle Bin</span>
                </div>
              )}

              {desktopFiles.some(f => f.id === contextMenu.targetId) && (
                <>
                  <div 
                    className="context-menu-item" 
                    onClick={() => {
                      const targetId = contextMenu.targetId;
                      setContextMenu({ visible: false, x: 0, y: 0 });
                      handleStartRename(targetId);
                    }}
                  >
                    <span>Rename</span>
                  </div>
                  <div 
                    className="context-menu-item" 
                    onClick={() => {
                      const file = desktopFiles.find(f => f.id === contextMenu.targetId);
                      setContextMenu({ visible: false, x: 0, y: 0 });
                      if (file) {
                        retroConfirm({
                          title: 'Confirm File Delete',
                          message: `Are you sure you want to send '${file.name}' to the Recycle Bin?`,
                          iconType: 'recycle',
                          confirmText: 'Yes',
                          cancelText: 'No',
                          onConfirm: () => {
                            deleteDesktopFile(file.id);
                          }
                        });
                      }
                    }}
                  >
                    <span>Delete</span>
                  </div>
                  <div 
                    className="context-menu-item" 
                    onClick={() => {
                      const file = desktopFiles.find(f => f.id === contextMenu.targetId);
                      setContextMenu({ visible: false, x: 0, y: 0 });
                      if (file) {
                        retroConfirm({
                          title: 'Confirm File Delete',
                          message: `Are you sure you want to permanently delete '${file.name}'?`,
                          iconType: 'warning',
                          confirmText: 'Yes',
                          cancelText: 'No',
                          onConfirm: () => {
                            permanentDeleteDesktopFile(file.id);
                          }
                        });
                      }
                    }}
                  >
                    <span>Delete Permanently</span>
                  </div>
                </>
              )}

              <div className="context-menu-divider" />
              <div 
                className="context-menu-item" 
                onClick={() => {
                  const isPinned = pinnedApps.includes(contextMenu.targetId);
                  if (isPinned) {
                    unpinApp(contextMenu.targetId);
                  } else {
                    pinApp(contextMenu.targetId);
                  }
                  setContextMenu({ visible: false, x: 0, y: 0 });
                }}
              >
                <span style={{ position: 'absolute', left: '2px', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center' }}>
                  {pinnedApps.includes(contextMenu.targetId) ? (
                    <UnpinIcon size={16} />
                  ) : (
                    <PinIcon size={16} />
                  )}
                </span>
                <span>
                  {pinnedApps.includes(contextMenu.targetId) ? 'Unpin from Taskbar' : 'Pin to Taskbar'}
                </span>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
