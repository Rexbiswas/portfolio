import React, { useState, useEffect, useRef } from 'react';
import { useSettingsStore } from '../../system/settings/settingsStore';
import { useStore } from '../../store';

export const ScreenSaverOverlay = ({ isMobile }) => {
  const { settings } = useSettingsStore();
  const { systemMode, isBooting, activeOS, isLocked, lockSession } = useStore();
  const ss = settings.screenSaver;

  const [active, setActive] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const onPreview = () => setActive(true);
    window.addEventListener('portfolio_preview_screensaver', onPreview);
    return () => window.removeEventListener('portfolio_preview_screensaver', onPreview);
  }, []);

  useEffect(() => {
    if (isMobile || activeOS === 'lumia' || systemMode !== 'normal' || isBooting || isLocked) {
      setActive(false);
      return;
    }
    if (!ss.enabled || ss.type === 'none') {
      setActive(false);
      return;
    }

    const timeoutMs = Math.max(1, ss.idleMinutes || 3) * 60 * 1000;
    const resetTimer = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setActive(true);
      }, timeoutMs);
    };

    resetTimer();
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [ss.enabled, ss.type, ss.idleMinutes, isMobile, activeOS, systemMode, isBooting, isLocked]);

  if (!active || ss.type === 'none') return null;

  const dismiss = () => {
    setActive(false);
    if (ss.passwordProtected) {
      lockSession();
    }
  };

  return (
    <div
      onMouseMove={dismiss}
      onMouseDown={dismiss}
      onKeyDown={dismiss}
      tabIndex={0}
      role="dialog"
      aria-label="Screen Saver"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10090,
        backgroundColor: '#000',
        color: '#00ff66',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        cursor: 'none',
      }}
    >
      {ss.type === 'starfield' && (
        <div style={{ textAlign: 'center', fontFamily: 'monospace' }}>
          <div style={{ fontSize: '20px', letterSpacing: '4px', color: '#fff' }}>
            ★ ✦ ✧ PORTFOLIO OS ✧ ✦ ★
          </div>
          <div style={{ fontSize: '11px', color: '#888', marginTop: '12px' }}>
            Move mouse or press any key to resume
          </div>
        </div>
      )}
      {ss.type === 'marquee' && (
        <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#38bdf8', fontFamily: 'Tahoma, sans-serif' }}>
          {ss.marqueeText || 'Rishi Biswas — Portfolio OS'}
        </div>
      )}
    </div>
  );
};
