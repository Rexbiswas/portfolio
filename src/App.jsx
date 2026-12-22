import React, { useEffect, useState } from 'react';
import { useStore } from './store';
import { Desktop } from './components/Desktop';
import { Taskbar } from './components/Taskbar';
import { ShutdownDialog } from './components/ShutdownDialog';
import { RetroDialog } from './components/RetroDialog';
import { ShutdownScreen } from './components/ShutdownScreen';
import { MSDOSPrompt } from './components/MSDOSPrompt';
import { BootScreen } from './components/BootScreen';
import { LumiaUI } from './components/LumiaUI';
import { LumiaDeviceWrapper } from './components/LumiaDeviceWrapper';
import { SystemNotifications } from './components/os/SystemNotifications';
import { ScreenSaverOverlay } from './components/os/ScreenSaverOverlay';
import { OsErrorBoundary } from './components/os/OsErrorBoundary';
import { ShortcutHelpOverlay } from './components/keyboard/ShortcutHelpOverlay';
import { MenuDialogs } from './components/menus/MenuDialogs';
import { shortcutManager } from './system/keyboard/shortcutManager';
import { SHORTCUT_SCOPES } from './system/keyboard/shortcutScopes';
import { gsap } from 'gsap';

function App() {
  const {
    systemMode,
    isShutdownDialogOpen,
    isBooting,
    activeOS,
    isLocked,
    keyboardMode,
    setKeyboardMode,
    setFullscreen,
    setFocusedKeyboardMode,
  } = useStore();
  const [isMobile, setIsMobile] = useState(false);

  // Sync centralized OS keyboard mode and clean up on exit
  useEffect(() => {
    const inDesktopOS = systemMode === 'normal' && !isBooting && activeOS !== 'lumia' && !isMobile;
    if (!inDesktopOS) {
      shortcutManager.setMode('inactive');
      if (keyboardMode !== 'inactive') setKeyboardMode('inactive');
      return;
    }
    if (isLocked) {
      shortcutManager.setMode('locked');
      if (keyboardMode !== 'locked') setKeyboardMode('locked');
    } else if (keyboardMode === 'suspended') {
      shortcutManager.setMode('suspended');
    } else {
      shortcutManager.setMode('active');
      if (keyboardMode !== 'active') setKeyboardMode('active');
    }
  }, [systemMode, isBooting, activeOS, isMobile, isLocked, keyboardMode, setKeyboardMode]);

  // Sync browser fullscreen state
  useEffect(() => {
    const onFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);
      setFullscreen(active);
      if (!active) {
        setFocusedKeyboardMode(false);
        try {
          navigator.keyboard?.unlock?.();
        } catch {
          // Ignore if Keyboard Lock API is unsupported
        }
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      shortcutManager.setMode('inactive');
    };
  }, [setFullscreen, setFocusedKeyboardMode]);

  useEffect(() => {
    shortcutManager.setScopeResolver(() => {
      const st = useStore.getState();
      if (st.activeOS === 'lumia' || window.innerWidth < 1024) {
        return [];
      }
      const scopes = [SHORTCUT_SCOPES.GLOBAL];
      if (st.startMenuOpen) scopes.push(SHORTCUT_SCOPES.START_MENU);
      if (st.focusedWindow) {
        scopes.push(SHORTCUT_SCOPES.WINDOW);
        if (st.focusedWindow === 'fileExplorer' || st.focusedWindow === 'myComputer') {
          scopes.push(SHORTCUT_SCOPES.FILE_EXPLORER);
        } else {
          scopes.push(st.focusedWindow);
        }
      } else {
        scopes.push(SHORTCUT_SCOPES.DESKTOP);
      }
      return scopes;
    });
    shortcutManager.setOnTrigger((info) => {
      useStore.getState().setShortcutFeedback({ ...info, id: Date.now() });
    });
    shortcutManager.setBrowserConflictHandler((combo) => {
      const st = useStore.getState();
      if (combo === 'Ctrl+W' && st.focusedWindow) {
        st.closeWindow(st.focusedWindow);
        return true;
      }
      if (combo === 'F5' || combo === 'Ctrl+R' || combo === 'Ctrl+Shift+R') {
        return true;
      }
      if (['Ctrl+S', 'Ctrl+P', 'Ctrl+O', 'Ctrl+F', 'Ctrl+L'].includes(combo)) {
        return true;
      }
      return false;
    });
  }, []);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (systemMode !== 'normal' || isBooting || isMobile) return;

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // GSAP Startup Animation Sequence with StrictMode context cleanup
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      // 1. Slide taskbar up
      tl.fromTo('.retro-taskbar',
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }
      );

      // 2. Stagger desktop icons in
      tl.fromTo('.desktop-icon',
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.4, stagger: 0.08, ease: 'back.out(1.5)' },
        '-=0.2'
      );

      // 3. Stagger retro windows in
      tl.fromTo('.retro-window',
        { scale: 0.9, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.4, stagger: 0.15, ease: 'power2.out' },
        '-=0.1'
      );
    });

    return () => ctx.revert();
  }, [systemMode, isBooting, isMobile]);

  if (isBooting) {
    return <BootScreen />;
  }

  if (systemMode === 'shutdown') {
    return <ShutdownScreen />;
  }

  if (systemMode === 'msdos') {
    return <MSDOSPrompt />;
  }

  return (
    <div className="os-viewport">
      <OsErrorBoundary isMobile={activeOS === 'lumia' || isMobile} appTitle="Portfolio OS Shell">
        {activeOS === 'lumia' || isMobile ? (
          <LumiaDeviceWrapper>
            <LumiaUI isMobile={isMobile} />
          </LumiaDeviceWrapper>
        ) : (
          <>
            <Desktop />
            <Taskbar />
            {isShutdownDialogOpen && <ShutdownDialog />}
          </>
        )}
      </OsErrorBoundary>
      <RetroDialog />
      <SystemNotifications isMobile={isMobile} />
      <ShortcutHelpOverlay isMobile={isMobile} />
      <ScreenSaverOverlay isMobile={isMobile} />
      <MenuDialogs />
    </div>
  );
}

export default App;
