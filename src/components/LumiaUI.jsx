import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { useStore } from '../store';
import { useSettingsStore } from '../system/settings/settingsStore';
import { useLumiaStore, LUMIA_LOCK_WALLPAPERS } from '../system/mobile/lumiaStore';
import { useMobileNavigation } from '../hooks/useMobileNavigation';
import { LumiaStatusBar } from './mobile/LumiaStatusBar';
import { LumiaPivotNavigation } from './mobile/LumiaPivotNavigation';
import { LumiaAppScreen } from './mobile/LumiaAppScreen';

export const LumiaUI = ({ isMobile }) => {
  const lumiaAccent = useStore((s) => s.lumiaAccent);
  const lumiaTheme = useStore((s) => s.lumiaTheme);
  const setActiveOS = useStore((s) => s.setActiveOS);

  const accessibility = useSettingsStore((s) => s.settings.accessibility);
  const format24h = useSettingsStore((s) => Boolean(s.settings.dateTime?.format24h));
  const prefs = useLumiaStore((s) => s.prefs);
  const reducedMotion = Boolean(accessibility?.reducedMotion || prefs?.batterySaver);
  const largeFont = Boolean(accessibility?.largeFont);
  const brightness = Math.max(45, Math.min(100, Number(prefs?.brightness ?? 100)));
  const activeWallpaper =
    LUMIA_LOCK_WALLPAPERS.find((w) => w.id === prefs?.lockWallpaper) || LUMIA_LOCK_WALLPAPERS[0];

  const [isLocked, setIsLocked] = useState(!isMobile);
  const [time, setTime] = useState(() => new Date());
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (isMobile) {
      setIsLocked(false);
    }
  }, [isMobile]);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleFocusSearch = useCallback(() => {
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 80);
  }, []);

  const {
    activeApp,
    activePivot,
    launchApp,
    navigatePivot,
    handleBack,
  } = useMobileNavigation({
    isLocked,
    setIsLocked,
    onTriggerSearch: handleFocusSearch,
  });

  const formatLockTime = (date) =>
    date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: !format24h });

  const formatLockDate = (date) =>
    date.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });

  const themeClass = lumiaTheme === 'light' ? 'lumia-theme-light' : 'lumia-theme-dark';
  const motionClass = reducedMotion ? 'lumia-reduced-motion' : '';
  const fontClass = largeFont ? 'lumia-large-font' : '';

  return (
    <div
      className={`lumia-device-container ${themeClass} ${motionClass} ${fontClass}`}
      style={{
        '--lumia-accent': lumiaAccent || '#0050ef',
        filter: brightness < 100 ? `brightness(${brightness / 100})` : undefined,
      }}
    >
      <LumiaStatusBar time={time} />

      <div className="lumia-screen-viewport">
        <AnimatePresence>
          {isLocked && (
            <Motion.div
              key="lumia-lockscreen"
              className="lumia-lockscreen"
              drag="y"
              dragConstraints={{ top: -800, bottom: 0 }}
              dragElastic={{ top: 0.1, bottom: 0.02 }}
              onDragEnd={(_, info) => {
                if (info.offset.y < -140 || info.velocity.y < -450) {
                  setIsLocked(false);
                }
              }}
              onClick={() => setIsLocked(false)}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { y: '-100%', opacity: 0, transition: { duration: 0.35, ease: 'easeOut' } }
              }
            >
              <div
                className="lumia-lockscreen-wallpaper"
                style={{ background: activeWallpaper.gradient }}
              />
              <div className="lumia-lockscreen-time-container">
                <div className="lumia-lockscreen-time">{formatLockTime(time)}</div>
                <div className="lumia-lockscreen-date">{formatLockDate(time)}</div>
              </div>
              <div className="lumia-lockscreen-hint">
                <span className="lumia-hint-arrow">▲</span>
                <span>Swipe or tap to unlock</span>
              </div>
            </Motion.div>
          )}
        </AnimatePresence>

        {!isLocked && (
          <div className="lumia-os-layer">
            <LumiaPivotNavigation
              activePivot={activePivot}
              onSelectPivot={navigatePivot}
              time={time}
              accentColor={lumiaAccent || '#0050ef'}
              reducedMotion={reducedMotion}
              onOpenApp={launchApp}
              searchInputRef={searchInputRef}
              onSwitchToDesktop={!isMobile ? () => setActiveOS('win98') : undefined}
            />

            <AnimatePresence>
              {activeApp && (
                <LumiaAppScreen
                  appId={activeApp}
                  reducedMotion={reducedMotion}
                  onBack={handleBack}
                  onOpenApp={launchApp}
                  onLockPhone={() => {
                    handleBack();
                    setIsLocked(true);
                  }}
                />
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};
