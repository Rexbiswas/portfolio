import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useStore } from '../../store';
import { useSettingsStore } from '../../system/settings/settingsStore';
import { MenuContext } from './MenuContext';
import { MenuDropdown } from './MenuDropdown';
import { getApplicationMenus } from './MenuRegistry';
import { executeMenuAction } from './MenuActions';
import './MenuSystem.css';

export const ApplicationMenuBar = ({ appId }) => {
  const { windows, focusedWindow, desktopFiles, isFullscreen } = useStore();
  const { settings } = useSettingsStore();
  const [activeMenuId, setActiveMenuId] = useState(null);
  const barRef = useRef(null);

  const menus = useMemo(
    () =>
      getApplicationMenus(appId, {
        windows,
        focusedWindow,
        desktopFiles,
        isFullscreen,
        settings,
      }),
    [appId, windows, focusedWindow, desktopFiles, isFullscreen, settings]
  );

  // Close menu when window loses focus or closes
  useEffect(() => {
    if (focusedWindow !== appId) {
      setActiveMenuId(null);
    }
  }, [focusedWindow, appId]);

  useEffect(() => {
    const close = (e) => {
      if (barRef.current && barRef.current.contains(e.target)) return;
      setActiveMenuId(null);
    };
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, []);

  // ArrowLeft / ArrowRight navigation across top-level menu headings
  useEffect(() => {
    if (!activeMenuId) return;
    const onKeyDown = (e) => {
      const idx = menus.findIndex((m) => m.id === activeMenuId);
      if (idx === -1) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveMenuId(menus[(idx + 1) % menus.length].id);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveMenuId(menus[(idx - 1 + menus.length) % menus.length].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeMenuId, menus]);

  const handleActivate = (item) => {
    setActiveMenuId(null);
    executeMenuAction(item, appId);
  };

  return (
    <MenuContext.Provider
      value={{
        appId,
        activeMenu: activeMenuId,
        setActiveMenu: setActiveMenuId,
        closeAllMenus: () => setActiveMenuId(null),
        executeAction: handleActivate,
      }}
    >
      <div
        ref={barRef}
        className="win98-menubar"
        role="menubar"
      >
        {menus.map((menu) => {
          const isOpen = activeMenuId === menu.id;
          return (
            <div key={menu.id} className="win98-menubar-item-wrap">
              <button
                type="button"
                role="menuitem"
                aria-haspopup="true"
                aria-expanded={isOpen}
                className={`win98-menubar-btn ${isOpen ? 'active' : ''}`}
                onClick={() => setActiveMenuId(isOpen ? null : menu.id)}
                onMouseEnter={() => {
                  if (activeMenuId && activeMenuId !== menu.id) {
                    setActiveMenuId(menu.id);
                  }
                }}
              >
                {menu.label}
              </button>
              {isOpen && (
                <MenuDropdown
                  items={menu.items}
                  onActivate={handleActivate}
                  onClose={() => setActiveMenuId(null)}
                />
              )}
            </div>
          );
        })}
      </div>
    </MenuContext.Provider>
  );
};
