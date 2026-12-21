import React, { useEffect } from 'react';
import { useStore } from '../../store';
import { appRegistry } from '../../registry/appRegistry';
import { Win98Icon } from '../os/Win98Icon';
import { ShortcutHint } from './ShortcutHint';

/**
 * Renders OS-level keyboard overlays:
 * 1. Alt+Q / Alt+Tab Window Switcher
 * 2. Simulated Security Options (Ctrl+Alt+End)
 * 3. Simulated Lock Screen (Alt+L)
 * 4. Subtle Shortcut Trigger HUD feedback
 */
export const ShortcutHelpOverlay = ({ isMobile }) => {
  const {
    taskSwitcherOpen,
    taskSwitcherIndex,
    windowOrder,
    windows,
    commitTaskSwitcher,
    closeTaskSwitcher,
    focusWindow,
    isLocked,
    unlockSession,
    lockSession,
    securityOverlayOpen,
    setSecurityOverlayOpen,
    openWindow,
    openShutdownDialog,
    shortcutFeedback,
    setShortcutFeedback,
    recycleBin,
    isFullscreen,
  } = useStore();

  const openIds = windowOrder.filter((id) => windows[id]?.isOpen);

  // Auto-hide subtle shortcut HUD feedback
  useEffect(() => {
    if (!shortcutFeedback) return;
    const timer = setTimeout(() => setShortcutFeedback(null), 1600);
    return () => clearTimeout(timer);
  }, [shortcutFeedback, setShortcutFeedback]);

  // Release Alt key commits the Task Switcher selection
  useEffect(() => {
    if (!taskSwitcherOpen) return;
    const onKeyUp = (e) => {
      if (e.key === 'Alt') {
        commitTaskSwitcher();
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeTaskSwitcher();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        commitTaskSwitcher();
      }
    };
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => {
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('keydown', onKeyDown, { capture: true });
    };
  }, [taskSwitcherOpen, commitTaskSwitcher, closeTaskSwitcher]);

  if (isMobile) return null;

  return (
    <>
      {/* 1. Alt+Q / Alt+Tab Window Switcher */}
      {taskSwitcherOpen && openIds.length > 0 && (
        <div
          data-retro-modal="true"
          role="dialog"
          aria-label="Window Switcher"
          style={{
            position: 'fixed',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10050,
            pointerEvents: 'auto',
          }}
          onClick={closeTaskSwitcher}
        >
          <div
            className="win-border-outset"
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#d4d0c8',
              padding: '10px 14px',
              minWidth: '320px',
              maxWidth: '560px',
              boxShadow: '3px 3px 0 rgba(0,0,0,0.4)',
            }}
          >
            <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '8px', color: '#000080' }}>
              Switch To Window (Alt+Tab / Enter)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {openIds.map((id, idx) => {
                const app = appRegistry[id];
                const isSelected = idx === taskSwitcherIndex;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      focusWindow(id);
                      closeTaskSwitcher();
                    }}
                    className={isSelected ? 'win-border-inset' : 'win-border-outset'}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                      width: '88px',
                      padding: '8px 4px',
                      backgroundColor: isSelected ? '#000080' : '#d4d0c8',
                      color: isSelected ? '#ffffff' : '#000000',
                      cursor: 'pointer',
                      fontSize: '11px',
                    }}
                  >
                    {app ? app.icon(24, { isFull: recycleBin.length > 0 }) : <Win98Icon name="folder" size={24} />}
                    <span style={{ maxWidth: '78px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {app?.desktopLabel || app?.title || id}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 2. Simulated Security Options (Ctrl+Alt+End) */}
      {securityOverlayOpen && (
        <div
          data-retro-modal="true"
          role="dialog"
          aria-modal="true"
          aria-label="Windows Security Options"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 40, 80, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10060,
          }}
        >
          <div
            className="win-border-outset"
            style={{
              backgroundColor: '#d4d0c8',
              width: '320px',
              padding: '3px',
              boxShadow: '4px 4px 0 rgba(0,0,0,0.45)',
            }}
          >
            <div className="window-titlebar active">
              <div className="window-title-left">
                <span>Windows Security</span>
              </div>
              <button
                type="button"
                className="win-control-btn close-btn"
                onClick={() => setSecurityOverlayOpen(false)}
                aria-label="Close Security Options"
              >
                X
              </button>
            </div>
            <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontSize: '11px', marginBottom: '4px' }}>
                Select an action for Rishi Biswas (Portfolio OS):
              </div>
              <button
                type="button"
                className="win-border-outset"
                style={{ padding: '6px', fontSize: '11px', cursor: 'pointer', textAlign: 'left', display: 'flex', justifyContent: 'space-between' }}
                onClick={lockSession}
              >
                <span>Lock / Log Off Session</span>
              </button>
              <button
                type="button"
                className="win-border-outset"
                style={{ padding: '6px', fontSize: '11px', cursor: 'pointer', textAlign: 'left', display: 'flex', justifyContent: 'space-between' }}
                onClick={() => {
                  setSecurityOverlayOpen(false);
                  openWindow('taskManager');
                }}
              >
                <span>Task Manager</span>
                <ShortcutHint keys="Ctrl+Shift+Esc" />
              </button>
              <button
                type="button"
                className="win-border-outset"
                style={{ padding: '6px', fontSize: '11px', cursor: 'pointer', textAlign: 'left', display: 'flex', justifyContent: 'space-between' }}
                onClick={() => {
                  setSecurityOverlayOpen(false);
                  openShutdownDialog();
                }}
              >
                <span>Shut Down...</span>
                <ShortcutHint keys="Alt+F4" />
              </button>
              <button
                type="button"
                className="win-border-outset"
                style={{ padding: '5px 12px', fontSize: '11px', cursor: 'pointer', alignSelf: 'flex-end', marginTop: '4px' }}
                onClick={() => setSecurityOverlayOpen(false)}
              >
                Cancel (Esc)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Simulated Lock Screen (Alt+L) */}
      {isLocked && (
        <div
          data-retro-modal="true"
          role="dialog"
          aria-modal="true"
          aria-label="Session Locked"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'linear-gradient(135deg, #004e98 0%, #00264d 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10070,
          }}
        >
          <div
            className="win-border-outset"
            style={{
              backgroundColor: '#d4d0c8',
              width: '320px',
              padding: '3px',
              boxShadow: '4px 4px 0 rgba(0,0,0,0.45)',
            }}
          >
            <div className="window-titlebar active">
              <div className="window-title-left">
                <span>Portfolio OS Locked</span>
              </div>
            </div>
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center', textAlign: 'center' }}>
              <Win98Icon name="my-computer" size={32} />
              <div style={{ fontSize: '12px', fontWeight: 'bold' }}>Rishi Biswas</div>
              <div style={{ fontSize: '11px', color: '#333' }}>
                This simulated Portfolio OS session is locked.
              </div>
              <button
                type="button"
                autoFocus
                className="win-border-outset"
                style={{ padding: '5px 18px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
                onClick={unlockSession}
              >
                Unlock Session (Enter)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Subtle Shortcut Feedback Toast */}
      {shortcutFeedback && (
        <div
          aria-live="polite"
          style={{
            position: 'fixed',
            bottom: '44px',
            left: '10px',
            zIndex: 9990,
            backgroundColor: '#ffffe1',
            border: '1px solid #000',
            padding: '3px 8px',
            fontSize: '11px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: '2px 2px 0 rgba(0,0,0,0.25)',
            pointerEvents: 'none',
          }}
        >
          <ShortcutHint keys={shortcutFeedback.combo} />
          <span>{shortcutFeedback.label}</span>
        </div>
      )}
      {/* 5. Unobtrusive Exit Fullscreen Control */}
      {isFullscreen && (
        <div
          style={{
            position: 'fixed',
            top: '6px',
            right: '10px',
            zIndex: 10040,
            backgroundColor: '#d4d0c8',
            padding: '2px 6px',
            fontSize: '11px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
          className="win-border-outset"
        >
          <span>OS Fullscreen Active</span>
          <button
            type="button"
            className="win-border-outset"
            style={{ padding: '1px 6px', fontSize: '10px', cursor: 'pointer' }}
            onClick={() => document.exitFullscreen?.()}
          >
            Exit Fullscreen (Esc)
          </button>
        </div>
      )}
    </>
  );
};
