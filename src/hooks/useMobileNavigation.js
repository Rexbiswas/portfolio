import { useEffect, useCallback } from 'react';
import { useStore } from '../store';
import { useLumiaStore } from '../system/mobile/lumiaStore';
import { useFilesystemStore } from '../system/filesystem/filesystemStore';

export const PIVOT_SECTIONS = [
  { id: 'start', label: 'start' },
  { id: 'apps', label: 'apps' },
  { id: 'portfolio', label: 'portfolio' },
  { id: 'about', label: 'about' },
];

export function useMobileNavigation({ isLocked, setIsLocked, onTriggerSearch }) {
  const windows = useStore((s) => s.windows);
  const focusedWindow = useStore((s) => s.focusedWindow);
  const openWindow = useStore((s) => s.openWindow);
  const closeWindow = useStore((s) => s.closeWindow);

  const activePivot = useLumiaStore((s) => s.activePivot);
  const setActivePivot = useLumiaStore((s) => s.setActivePivot);
  const editingTileId = useLumiaStore((s) => s.editingTileId);
  const exitEditMode = useLumiaStore((s) => s.exitEditMode);
  const pushHistory = useLumiaStore((s) => s.pushHistory);
  const popHistory = useLumiaStore((s) => s.popHistory);
  const clearHistory = useLumiaStore((s) => s.clearHistory);

  const recordAppLaunch = useFilesystemStore((s) => s.recordAppLaunch);

  const activeApp =
    focusedWindow && windows[focusedWindow]?.isOpen
      ? focusedWindow
      : Object.keys(windows).find((key) => windows[key]?.isOpen) || null;

  const launchApp = useCallback(
    (appId) => {
      if (!appId) return;
      if (editingTileId) exitEditMode();
      pushHistory(activeApp ? { type: 'app', appId: activeApp } : { type: 'pivot', pivot: activePivot });
      recordAppLaunch?.(appId);
      openWindow(appId);
    },
    [editingTileId, exitEditMode, pushHistory, activeApp, activePivot, recordAppLaunch, openWindow]
  );

  const navigatePivot = useCallback(
    (nextPivot) => {
      if (nextPivot === activePivot && !activeApp) return;
      if (editingTileId) exitEditMode();
      if (activeApp) {
        closeWindow(activeApp);
      }
      setActivePivot(nextPivot);
    },
    [activePivot, activeApp, editingTileId, exitEditMode, closeWindow, setActivePivot]
  );

  const handleBack = useCallback(() => {
    if (isLocked) return;
    if (editingTileId) {
      exitEditMode();
      return;
    }
    if (activeApp) {
      closeWindow(activeApp);
      const prev = popHistory();
      if (prev?.type === 'app' && prev.appId && prev.appId !== activeApp) {
        openWindow(prev.appId);
      } else if (prev?.type === 'pivot') {
        setActivePivot(prev.pivot);
      }
      return;
    }
    if (activePivot !== 'start') {
      setActivePivot('start');
    }
  }, [isLocked, editingTileId, exitEditMode, activeApp, closeWindow, popHistory, openWindow, setActivePivot, activePivot]);

  const handleHome = useCallback(() => {
    if (isLocked) {
      setIsLocked(false);
    }
    exitEditMode();
    Object.keys(windows).forEach((key) => {
      if (windows[key]?.isOpen) {
        closeWindow(key);
      }
    });
    clearHistory();
    setActivePivot('start');
  }, [isLocked, setIsLocked, exitEditMode, windows, closeWindow, clearHistory, setActivePivot]);

  const handleSearch = useCallback(() => {
    if (isLocked) setIsLocked(false);
    exitEditMode();
    if (activeApp) closeWindow(activeApp);
    setActivePivot('apps');
    onTriggerSearch?.();
  }, [isLocked, setIsLocked, exitEditMode, activeApp, closeWindow, setActivePivot, onTriggerSearch]);

  // Listen to hardware buttons in LumiaDeviceWrapper
  useEffect(() => {
    window.addEventListener('lumia-hardware-back', handleBack);
    window.addEventListener('lumia-hardware-home', handleHome);
    window.addEventListener('lumia-hardware-search', handleSearch);
    return () => {
      window.removeEventListener('lumia-hardware-back', handleBack);
      window.removeEventListener('lumia-hardware-home', handleHome);
      window.removeEventListener('lumia-hardware-search', handleSearch);
    };
  }, [handleBack, handleHome, handleSearch]);

  return {
    activeApp,
    activePivot,
    launchApp,
    navigatePivot,
    handleBack,
    handleHome,
    handleSearch,
  };
}
