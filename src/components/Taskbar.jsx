import React, { useState, useEffect, useRef } from 'react';
import { useStore, openRunDialog } from '../store';
import { portfolioData } from '../data/portfolioData';
import { appRegistry, getRegistryApp, getStartMenuRegistryApps } from '../registry/appRegistry';
import { StartLogo, ShutdownIcon, ChevronUpIcon, RetroGlobeIcon, RetroBellIcon, UnpinIcon, FolderIcon } from './Icons';
import { Win98Icon } from './os/Win98Icon';
import { ShortcutHint } from './keyboard/ShortcutHint';
import { LinkedInIcon, GmailIcon, WhatsAppIcon } from './SocialIcons';
import { useSettingsStore } from '../system/settings/settingsStore';
import { TaskbarWeather } from './os/TaskbarWeather';

export const Taskbar = () => {
  const {
    windows,
    focusedWindow,
    focusWindow,
    minimizeWindow,
    openWindow,
    startMenuOpen,
    toggleStartMenu,
    closeStartMenu,
    openShutdownDialog,
    pinnedApps,
    unpinApp,
    recycleBin,
    desktopFiles,
    openNotepad,
    keyboardMode,
    isFullscreen,
    setKeyboardMode,
    notificationHistory,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotificationHistory,
  } = useStore();
  const { settings } = useSettingsStore();
  const tbSettings = settings.taskbar || {};
  const dtSettings = settings.dateTime || {};
  const userSettings = settings.user || {};

  const [time, setTime] = useState(new Date());
  const [clockPopupOpen, setClockPopupOpen] = useState(false);
  const [notifCenterOpen, setNotifCenterOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [battery, setBattery] = useState({ level: 1.0, charging: true, supported: false });
  const [pinnedContextMenu, setPinnedContextMenu] = useState({ visible: false, x: 0, y: 0, appId: null });
  const [taskbarContextMenu, setTaskbarContextMenu] = useState({ visible: false, x: 0, y: 0 });
  const [hiddenIconsVisible, setHiddenIconsVisible] = useState(false);
  const [startSearch, setStartSearch] = useState('');
  const startSearchInputRef = useRef(null);

  useEffect(() => {
    if (!startMenuOpen) setStartSearch('');
  }, [startMenuOpen]);

  const startSearchResults = startSearch.trim()
    ? [
        ...Object.values(appRegistry)
          .filter((app) =>
            (app.desktopLabel || app.title).toLowerCase().includes(startSearch.trim().toLowerCase()) ||
            app.id.toLowerCase().includes(startSearch.trim().toLowerCase())
          )
          .map((app) => ({
            key: `app-${app.id}`,
            label: app.desktopLabel || app.title,
            icon: app.icon(16, { isFull: recycleBin.length > 0 }),
            onSelect: () => handleStartMenuItemClick(app.id),
          })),
        ...(desktopFiles || [])
          .filter((f) => f.name.toLowerCase().includes(startSearch.trim().toLowerCase()))
          .map((f) => ({
            key: `file-${f.id}`,
            label: f.name,
            icon: <Win98Icon name="file" size={16} />,
            onSelect: () => {
              openNotepad({ id: f.id, name: f.name, content: f.content });
              closeStartMenu();
            },
          })),
      ]
    : [];

  const getAppIcon = (id, size = 16) => {
    const regApp = getRegistryApp(id);
    if (regApp) return regApp.icon(size, { isFull: recycleBin.length > 0 });
    return <FolderIcon size={size} />;
  };

  const getAppTitle = (id) => {
    if (id === 'notepad' && windows.notepad?.title) return windows.notepad.title;
    const regApp = getRegistryApp(id);
    return regApp ? regApp.title : 'App';
  };

  const handlePinnedAppContextMenu = (appId, e) => {
    e.preventDefault();
    e.stopPropagation();
    setPinnedContextMenu({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      appId
    });
  };

  useEffect(() => {
    const handleCloseMenu = () => {
      setPinnedContextMenu({ visible: false, x: 0, y: 0, appId: null });
      setTaskbarContextMenu({ visible: false, x: 0, y: 0 });
      setHiddenIconsVisible(false);
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape' && startMenuOpen) {
        closeStartMenu();
      }
    };
    window.addEventListener('click', handleCloseMenu);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('click', handleCloseMenu);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [startMenuOpen, closeStartMenu]);

  // Clock update
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Network connection status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Battery status API
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.getBattery) return;

    let batteryRef = null;
    const handleLevelChange = () => {
      if (batteryRef) {
        setBattery({
          level: batteryRef.level,
          charging: batteryRef.charging,
          supported: true
        });
      }
    };
    const handleChargingChange = () => {
      if (batteryRef) {
        setBattery({
          level: batteryRef.level,
          charging: batteryRef.charging,
          supported: true
        });
      }
    };

    navigator.getBattery().then((batt) => {
      batteryRef = batt;
      setBattery({
        level: batt.level,
        charging: batt.charging,
        supported: true
      });
      batt.addEventListener('levelchange', handleLevelChange);
      batt.addEventListener('chargingchange', handleChargingChange);
    }).catch((err) => {
      console.warn('Failed to get battery status:', err);
    });

    return () => {
      if (batteryRef) {
        batteryRef.removeEventListener('levelchange', handleLevelChange);
        batteryRef.removeEventListener('chargingchange', handleChargingChange);
      }
    };
  }, []);

  const renderBatteryIcon = () => {
    const fillWidth = Math.max(1, Math.round(battery.level * 10));
    let fillColor = '#00ff00';
    if (!battery.charging) {
      if (battery.level <= 0.15) fillColor = '#ff3333';
      else if (battery.level <= 0.3) fillColor = '#ffcc00';
    }
    return (
      <svg width="18" height="12" viewBox="0 0 18 12" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="1" y="2" width="14" height="8" stroke="#000000" strokeWidth="1" />
        <rect x="15" y="4" width="2" height="4" fill="#000000" />
        <rect x="3" y="4" width={fillWidth} height="4" fill={fillColor} />
        {battery.charging && (
          <path d="M9 3L5 7H8L7 10L11 6H8L9 3Z" fill="#ffcc00" stroke="#000000" strokeWidth="0.5" />
        )}
      </svg>
    );
  };

  const handleTabClick = (id) => {
    if (focusedWindow === id && !windows[id].isMinimized) {
      minimizeWindow(id);
    } else {
      focusWindow(id);
    }
    closeStartMenu();
  };

  const handleStartMenuItemClick = (windowId) => {
    openWindow(windowId);
    closeStartMenu();
  };

  const handleRunCommand = () => openRunDialog();

  const taskbarHeight = tbSettings.size === 'compact' ? '28px' : tbSettings.size === 'large' ? '44px' : undefined;
  const taskbarEdgeStyle =
    tbSettings.position === 'top'
      ? { top: 0, bottom: 'auto', height: taskbarHeight }
      : { height: taskbarHeight };

  return (
    <div
      className="retro-taskbar"
      style={{
        cursor: 'default',
        opacity: tbSettings.autoHide && !startMenuOpen ? 0.15 : 1,
        transition: 'opacity 0.2s',
        ...taskbarEdgeStyle,
      }}
      onMouseEnter={(e) => { if (tbSettings.autoHide) e.currentTarget.style.opacity = '1'; }}
      onMouseLeave={(e) => { if (tbSettings.autoHide && !startMenuOpen) e.currentTarget.style.opacity = '0.15'; }}
      onContextMenu={(e) => {
        if (e.target.closest('.quick-launch-btn')) return;
        e.preventDefault();
        e.stopPropagation();
        setPinnedContextMenu({ visible: false, x: 0, y: 0, appId: null });
        setTaskbarContextMenu({ visible: true, x: e.clientX, y: Math.max(10, e.clientY - 170) });
      }}
    >
      {/* Start Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleStartMenu();
        }}
        className={`start-btn win-border-outset ${startMenuOpen ? 'taskbar-tab active' : ''}`}
      >
        <span className="start-btn-logo">
          <StartLogo />
        </span>
        <span>Start</span>
      </button>

      {/* Start Menu Popup */}
      {startMenuOpen && (
        <div
          className="start-menu win-border-outset"
          onMouseDown={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            if (document.activeElement === startSearchInputRef.current) return;
            const items = Array.from(e.currentTarget.querySelectorAll('.start-menu-items > .start-menu-item'));
            if (items.length === 0) return;
            const idx = items.indexOf(document.activeElement);
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              items[(idx + 1) % items.length]?.focus();
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              items[(idx - 1 + items.length) % items.length]?.focus();
            } else if (e.key === 'Home') {
              e.preventDefault();
              items[0]?.focus();
            } else if (e.key === 'End') {
              e.preventDefault();
              items[items.length - 1]?.focus();
            } else if (e.key === 'ArrowRight') {
              const active = document.activeElement;
              const subItem = active?.querySelector('.start-submenu .start-menu-item');
              if (subItem) {
                e.preventDefault();
                subItem.focus();
              }
            } else if (e.key === 'ArrowLeft') {
              const parentItem = document.activeElement?.closest('.start-submenu')?.closest('.start-menu-item');
              if (parentItem) {
                e.preventDefault();
                parentItem.focus();
              }
            } else if (e.key === 'Enter' && idx !== -1) {
              e.preventDefault();
              items[idx].click();
            } else if (e.key.length === 1 && /^[a-z0-9]$/i.test(e.key)) {
              const ch = e.key.toLowerCase();
              const match = items.find((el, i) => i > idx && el.textContent?.trim().toLowerCase().startsWith(ch))
                || items.find((el) => el.textContent?.trim().toLowerCase().startsWith(ch));
              if (match) match.focus();
            }
          }}
        >
          {/* Profile Header */}
          <div className="start-menu-profile">
            <div className="profile-avatar" style={{ overflow: 'hidden' }}>
              <img
                src={portfolioData.profile.avatar}
                alt={portfolioData.profile.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div className="profile-info">
              <div className="profile-name">{userSettings.displayName || portfolioData.profile.name}</div>
              <div className="profile-title">{userSettings.role || portfolioData.profile.role}</div>
            </div>
          </div>

          {/* Search Bar directly below Profile */}
          {tbSettings.showSearch !== false && (
          <div style={{ padding: '6px 6px 4px', borderBottom: '1px solid #808080' }}>
            <div
              className="win-border-inset"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                backgroundColor: '#ffffff',
                padding: '2px 5px',
              }}
            >
              <Win98Icon name="search" size={13} />
              <input
                ref={startSearchInputRef}
                type="text"
                value={startSearch}
                onChange={(e) => setStartSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && startSearchResults.length > 0) {
                    e.preventDefault();
                    startSearchResults[0].onSelect();
                  } else if (e.key === 'Escape' && startSearch !== '') {
                    e.stopPropagation();
                    setStartSearch('');
                  }
                }}
                placeholder="Search apps & files..."
                aria-label="Search applications and files"
                style={{
                  width: '100%',
                  border: 'none',
                  outline: 'none',
                  padding: '2px 0',
                  fontSize: '11px',
                  backgroundColor: 'transparent',
                  color: '#000000',
                  userSelect: 'text',
                }}
              />
            </div>
            {startSearch.trim() !== '' && (
              <div
                className="win-border-inset"
                style={{
                  marginTop: '4px',
                  backgroundColor: '#ffffff',
                  maxHeight: '140px',
                  overflowY: 'auto',
                }}
              >
                {startSearchResults.length === 0 ? (
                  <div style={{ padding: '6px', fontSize: '10px', color: '#666666' }}>No matches found.</div>
                ) : (
                  startSearchResults.map((res) => (
                    <div
                      key={res.key}
                      className="start-menu-item"
                      style={{ padding: '4px 6px' }}
                      onClick={res.onSelect}
                    >
                      <span className="start-menu-item-icon">{res.icon}</span>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{res.label}</span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
          )}

          <div className="start-menu-items">
            {/* Programs Submenu */}
            <div className="start-menu-item has-submenu" tabIndex={0}>
              <span className="start-menu-item-icon"><Win98Icon name="folder" size={16} /></span>
              <span>Programs</span>
              <span className="submenu-arrow" style={{ marginLeft: 'auto', fontSize: '9px' }}>▶</span>
              <div className="win-border-outset start-submenu start-submenu-programs">
                {getStartMenuRegistryApps().map((app) => (
                  <div
                    key={app.id}
                    className="start-menu-item"
                    tabIndex={0}
                    onClick={() => handleStartMenuItemClick(app.id)}
                    onKeyDown={(e) => e.key === 'Enter' && handleStartMenuItemClick(app.id)}
                  >
                    <span className="start-menu-item-icon">{app.icon(16, { isFull: recycleBin.length > 0 })}</span>
                    <span>{app.desktopLabel || app.title}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Documents Submenu */}
            {tbSettings.showDocuments !== false && (
            <div className="start-menu-item has-submenu" tabIndex={0}>
              <span className="start-menu-item-icon"><Win98Icon name="my-documents" size={16} /></span>
              <span>Documents</span>
              <span className="submenu-arrow" style={{ marginLeft: 'auto', fontSize: '9px' }}>▶</span>
              <div className="win-border-outset start-submenu">
                <div className="start-menu-item" onClick={() => handleStartMenuItemClick('resume')}>
                  <span className="start-menu-item-icon"><Win98Icon name="resume" size={16} /></span>
                  <span>Resume.exe</span>
                </div>
                <div className="start-menu-item" onClick={() => handleStartMenuItemClick('aboutMe')}>
                  <span className="start-menu-item-icon"><Win98Icon name="file" size={16} /></span>
                  <span>About_Me.txt</span>
                </div>
                {(desktopFiles || []).slice(0, 6).map((file) => (
                  <div
                    key={file.id}
                    className="start-menu-item"
                    onClick={() => {
                      openNotepad({ id: file.id, name: file.name, content: file.content });
                      closeStartMenu();
                    }}
                  >
                    <span className="start-menu-item-icon"><Win98Icon name="file" size={16} /></span>
                    <span>{file.name}</span>
                  </div>
                ))}
              </div>
            </div>
            )}

            {/* Settings */}
            {tbSettings.showSettings !== false && (
            <div className="start-menu-item" tabIndex={0} onClick={() => handleStartMenuItemClick('controlPanel')}>
              <span className="start-menu-item-icon"><Win98Icon name="control-panel" size={16} /></span>
              <span>Settings (Control Panel)</span>
            </div>
            )}

            {/* Help */}
            {tbSettings.showHelp !== false && (
            <div className="start-menu-item" tabIndex={0} onClick={() => handleStartMenuItemClick('help')}>
              <span className="start-menu-item-icon"><Win98Icon name="help" size={16} /></span>
              <span>Help</span>
              <ShortcutHint keys="F1" className="ml-auto" />
            </div>
            )}

            {/* Run */}
            {tbSettings.showRun !== false && (
            <div className="start-menu-item" tabIndex={0} onClick={handleRunCommand}>
              <span className="start-menu-item-icon"><Win98Icon name="terminal" size={16} /></span>
              <span>Run...</span>
            </div>
            )}

            <div className="start-menu-divider" />
            <div className="start-menu-item" tabIndex={0} onClick={() => openShutdownDialog()}>
              <span className="start-menu-item-icon"><ShutdownIcon size={16} /></span>
              <span>Shut Down...</span>
            </div>
          </div>
        </div>
      )}

      {/* Quick Launch (Pinned Apps) */}
      {tbSettings.showQuickLaunch !== false && pinnedApps && pinnedApps.length > 0 && (
        <>
          <div className="quick-launch-divider" />
          <div className="quick-launch">
            {pinnedApps.map((appId) => (
              <button
                key={appId}
                onClick={() => openWindow(appId)}
                onContextMenu={(e) => handlePinnedAppContextMenu(appId, e)}
                className="quick-launch-btn win-border-outset"
                title={getAppTitle(appId)}
              >
                {getAppIcon(appId)}
              </button>
            ))}
          </div>
        </>
      )}

      <div className="taskbar-divider" />

      {/* Windows Tabs */}
      <div className="taskbar-windows">
        {Object.keys(windows).map((winId) => {
          const win = windows[winId];
          if (!win?.isOpen) return null;
          const regApp = appRegistry[winId];
          const label = winId === 'notepad' ? (win.title || 'Notepad') : (regApp?.desktopLabel || regApp?.title || win.title);
          return (
            <button
              key={winId}
              onClick={() => handleTabClick(winId)}
              className={`taskbar-tab ${focusedWindow === winId && !win.isMinimized ? 'active' : 'inactive'}`}
            >
              <span className="taskbar-tab-icon">
                {getAppIcon(winId, 14)}
              </span>
              {tbSettings.showLabels !== false && <span>{label}</span>}
            </button>
          );
        })}
      </div>

      {/* Live Weather Widget */}
      <TaskbarWeather />

      {/* System Tray */}
      <div className="system-tray win-border-inset" style={{ position: 'relative' }}>
        {/* Notification Center Bell */}
        <div
          className="tray-icon"
          onClick={(e) => {
            e.stopPropagation();
            setNotifCenterOpen((p) => !p);
            setClockPopupOpen(false);
          }}
          title="Notification Center"
          style={{ position: 'relative', cursor: 'pointer', padding: '0 3px', fontSize: '11px' }}
        >
          <RetroBellIcon size={15} />
          {notificationHistory.filter((n) => !n.read).length > 0 && (
            <span
              style={{
                position: 'absolute',
                top: -3,
                right: -3,
                minWidth: 12,
                height: 12,
                borderRadius: '999px',
                background: '#d93025',
                color: '#fff',
                fontSize: 8,
                fontWeight: 'bold',
                lineHeight: '12px',
                textAlign: 'center',
                padding: '0 2px',
              }}
            >
              {notificationHistory.filter((n) => !n.read).length}
            </span>
          )}
        </div>

        {notifCenterOpen && (
          <div
            className="win-border-outset taskbar-weather-popup"
            style={{ width: 280, maxHeight: 300, overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <strong style={{ fontSize: 11 }}>Notifications ({notificationHistory.length})</strong>
              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  type="button"
                  className="win-border-outset"
                  style={{ padding: '1px 5px', fontSize: 10, cursor: 'pointer' }}
                  onClick={markAllNotificationsRead}
                >
                  Mark Read
                </button>
                <button
                  type="button"
                  className="win-border-outset"
                  style={{ padding: '1px 5px', fontSize: 10, cursor: 'pointer' }}
                  onClick={clearNotificationHistory}
                >
                  Clear
                </button>
              </div>
            </div>
            {notificationHistory.length === 0 ? (
              <div style={{ fontSize: 11, color: '#444', padding: '8px 0' }}>No notifications yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {[...notificationHistory].reverse().map((n) => (
                  <div
                    key={n.id}
                    className="win-border-inset"
                    onClick={() => markNotificationRead(n.id)}
                    style={{
                      padding: '5px 6px',
                      background: n.read ? '#ece9d8' : '#ffffff',
                      cursor: 'pointer',
                      fontSize: 10,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: n.read ? 'normal' : 'bold' }}>
                      <span>{n.title}</span>
                      <span style={{ color: '#555' }}>
                        {n.timestamp ? new Date(n.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : ''}
                      </span>
                    </div>
                    <div style={{ marginTop: 2 }}>{n.message}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {/* Chevron Show Hidden Icons */}
        <div 
          className={`tray-icon tray-chevron-btn ${hiddenIconsVisible ? 'active' : ''}`}
          title={hiddenIconsVisible ? "Hide icons" : "Show hidden icons"}
          onClick={(e) => {
            e.stopPropagation();
            setHiddenIconsVisible(!hiddenIconsVisible);
          }}
        >
          <span className={`tray-chevron-arrow ${hiddenIconsVisible ? 'open' : ''}`}>
            <ChevronUpIcon size={12} />
          </span>
        </div>

        {/* Hidden Icons Flyout */}
        {hiddenIconsVisible && (
          <div 
            className="win-border-outset tray-flyout-menu"
            onClick={(e) => e.stopPropagation()}
          >
            <a href="https://www.linkedin.com/in/rishi-biswas-0474a6258/" target="_blank" rel="noreferrer" className="start-menu-item" style={{ textDecoration: 'none' }}>
              <span className="start-menu-item-icon"><LinkedInIcon size={16} /></span>
              <span>LinkedIn</span>
            </a>
            <a href="mailto:rexbiswas1@gmail.com" className="start-menu-item" style={{ textDecoration: 'none' }}>
              <span className="start-menu-item-icon"><GmailIcon size={16} /></span>
              <span>Email</span>
            </a>
            <a href="https://wa.me/919625065557" target="_blank" rel="noreferrer" className="start-menu-item" style={{ textDecoration: 'none' }}>
              <span className="start-menu-item-icon"><WhatsAppIcon size={16} /></span>
              <span>WhatsApp</span>
            </a>
          </div>
        )}

        {/* Internet Connection Globe Icon (Dynamic) */}
        <div className="tray-icon" title={isOnline ? 'Internet: Connected' : 'Internet: Disconnected / Offline'}>
          <RetroGlobeIcon size={16} online={isOnline} />
        </div>

        {/* OS Keyboard Mode & Fullscreen Indicator */}
        <div
          className="tray-icon"
          title={`OS Keyboard: ${keyboardMode}${isFullscreen ? ' (Fullscreen)' : ''} — Click for Keyboard Shortcuts.exe`}
          onClick={() => openWindow('keyboardShortcuts')}
          onContextMenu={(e) => {
            e.preventDefault();
            setKeyboardMode(keyboardMode === 'suspended' ? 'active' : 'suspended');
          }}
          style={{
            fontSize: '10px',
            fontWeight: 'bold',
            padding: '0 3px',
            color: keyboardMode === 'active' ? '#000080' : '#666',
            cursor: 'pointer',
          }}
        >
          {keyboardMode === 'suspended' ? 'KB:OFF' : 'KB'}
        </div>

        {/* Battery Icon (Dynamic) */}
        <div
          className="tray-icon"
          title={battery.supported
            ? `Battery: ${Math.round(battery.level * 100)}% (${battery.charging ? 'Charging' : 'Discharging'})`
            : 'AC Power connected (100%)'}
        >
          {renderBatteryIcon()}
        </div>

        {/* Clock & Date (Dynamic) */}
        <div
          className="tray-clock"
          onClick={(e) => {
            e.stopPropagation();
            setClockPopupOpen((p) => !p);
          }}
          title={time.toLocaleDateString(dtSettings.locale || undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        >
          <span className="tray-time">
            {time.toLocaleTimeString(dtSettings.locale || 'en-US', {
              hour: 'numeric',
              minute: '2-digit',
              second: dtSettings.showSeconds ? '2-digit' : undefined,
              hour12: !dtSettings.format24h,
            })}
          </span>
          <span className="tray-date">
            {time.toLocaleDateString(dtSettings.locale || 'en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}
          </span>
        </div>

        {clockPopupOpen && (
          <div
            className="win-border-outset taskbar-weather-popup"
            style={{ width: 210 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 2 }}>
              {time.toLocaleTimeString(dtSettings.locale || 'en-US', {
                hour: 'numeric',
                minute: '2-digit',
                second: '2-digit',
                hour12: !dtSettings.format24h,
              })}
            </div>
            <div style={{ fontSize: 11, marginBottom: 8, color: '#333' }}>
              {time.toLocaleDateString(dtSettings.locale || 'en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </div>
            <button
              type="button"
              className="win-border-outset"
              style={{ padding: '2px 8px', fontSize: 10, cursor: 'pointer' }}
              onClick={() => {
                setClockPopupOpen(false);
                openWindow('controlPanel');
              }}
            >
              Adjust Date/Time...
            </button>
          </div>
        )}
      </div>

      {/* Taskbar Context Menu */}
      {taskbarContextMenu.visible && (
        <div
          className="win-border-outset desktop-context-menu"
          style={{
            position: 'fixed',
            top: taskbarContextMenu.y,
            left: taskbarContextMenu.x,
            zIndex: 10000,
            backgroundColor: '#d4d0c8',
            padding: '2px',
            minWidth: '170px',
            boxShadow: '2px 2px 5px rgba(0,0,0,0.3)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="context-menu-item" onClick={() => { useStore.getState().cascadeWindows(); setTaskbarContextMenu({ visible: false, x: 0, y: 0 }); }}>
            <span>Cascade Windows</span>
          </div>
          <div className="context-menu-item" onClick={() => { useStore.getState().tileWindows('horizontal'); setTaskbarContextMenu({ visible: false, x: 0, y: 0 }); }}>
            <span>Tile Windows Horizontally</span>
          </div>
          <div className="context-menu-item" onClick={() => { useStore.getState().tileWindows('vertical'); setTaskbarContextMenu({ visible: false, x: 0, y: 0 }); }}>
            <span>Tile Windows Vertically</span>
          </div>
          <div className="context-menu-divider" />
          <div className="context-menu-item" onClick={() => { useStore.getState().minimizeAllWindows(); setTaskbarContextMenu({ visible: false, x: 0, y: 0 }); }}>
            <span>Minimize All Windows</span>
          </div>
          <div className="context-menu-item" onClick={() => { useStore.getState().restoreAllWindows(); setTaskbarContextMenu({ visible: false, x: 0, y: 0 }); }}>
            <span>Restore All Windows</span>
          </div>
          <div className="context-menu-divider" />
          <div className="context-menu-item" onClick={() => { openWindow('taskManager'); setTaskbarContextMenu({ visible: false, x: 0, y: 0 }); }}>
            <span>Task Manager...</span>
          </div>
          <div className="context-menu-item" onClick={() => { useSettingsStore.getState().setActiveApplet('taskbar'); openWindow('controlPanel'); setTaskbarContextMenu({ visible: false, x: 0, y: 0 }); }}>
            <span>Taskbar Properties...</span>
          </div>
        </div>
      )}

      {/* Pinned App Context Menu */}
      {pinnedContextMenu.visible && (
        <div
          className="win-border-outset desktop-context-menu"
          style={{
            position: 'fixed',
            top: pinnedContextMenu.y - 50,
            left: pinnedContextMenu.x,
            zIndex: 10000,
            backgroundColor: '#d4d0c8',
            padding: '2px',
            minWidth: '180px',
            width: 'max-content',
            boxShadow: '2px 2px 5px rgba(0,0,0,0.3)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header option showing app icon and title */}
          <div
            className="context-menu-item"
            onClick={() => {
              openWindow(pinnedContextMenu.appId);
              setPinnedContextMenu({ visible: false, x: 0, y: 0, appId: null });
            }}
            style={{ fontWeight: 'bold' }}
          >
            <span style={{ position: 'absolute', left: '2px', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center' }}>
              {getAppIcon(pinnedContextMenu.appId)}
            </span>
            <span>{getAppTitle(pinnedContextMenu.appId)}</span>
          </div>
          <div className="context-menu-divider" />
          <div
            className="context-menu-item"
            onClick={() => {
              unpinApp(pinnedContextMenu.appId);
              setPinnedContextMenu({ visible: false, x: 0, y: 0, appId: null });
            }}
          >
            <span style={{ position: 'absolute', left: '2px', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center' }}>
              <UnpinIcon size={16} />
            </span>
            <span>Unpin from taskbar</span>
          </div>
        </div>
      )}
    </div>
  );
};
