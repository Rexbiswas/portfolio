import React, { useState, useMemo, useEffect } from 'react';
import { CONTROL_PANEL_APPLETS } from '../../system/settings/settingsRegistry';
import { useSettingsStore } from '../../system/settings/settingsStore';
import { retroConfirm, notify } from '../../store';
import { Win98Icon } from '../../components/os/Win98Icon';
import { DisplayPropertiesApplet } from './applets/DisplayProperties';
import { ThemesPropertiesApplet } from './applets/ThemesProperties';
import { AppearancePropertiesApplet } from './applets/AppearanceProperties';
import { TaskbarPropertiesApplet } from './applets/TaskbarProperties';
import { MousePropertiesApplet } from './applets/MouseProperties';
import { KeyboardPropertiesApplet } from './applets/KeyboardProperties';
import { SoundPropertiesApplet } from './applets/SoundProperties';
import { DateTimePropertiesApplet } from './applets/DateTimeProperties';
import { FolderOptionsApplet } from './applets/FolderOptions';
import { AccessibilityPropertiesApplet } from './applets/AccessibilityProperties';
import { SystemPropertiesApplet } from './applets/SystemProperties';
import { NetworkPropertiesApplet } from './applets/NetworkProperties';
import { RecycleBinPropertiesApplet } from './applets/RecycleBinProperties';
import { PowerManagementApplet, UsersApplet } from './applets/AdditionalApplets';
import './ControlPanel.css';

export const ControlPanel = () => {
  const { activeApplet, setActiveApplet, restoreAllDefaults } = useSettingsStore();
  const [viewMode, setViewMode] = useState('classic'); // 'classic' | 'category'
  const [search, setSearch] = useState('');

  const filteredApplets = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return CONTROL_PANEL_APPLETS;
    return CONTROL_PANEL_APPLETS.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q)
    );
  }, [search]);

  const groupedApplets = useMemo(() => {
    const map = {};
    filteredApplets.forEach((a) => {
      if (!map[a.category]) map[a.category] = [];
      map[a.category].push(a);
    });
    return Object.entries(map);
  }, [filteredApplets]);

  const handleRestoreAll = () => {
    retroConfirm({
      title: 'Restore All OS Defaults',
      message: 'Reset all Control Panel, theme, taskbar, mouse, and accessibility settings to default?',
      iconType: 'warning',
      confirmText: 'Restore Defaults',
      cancelText: 'Cancel',
      onConfirm: () => {
        restoreAllDefaults();
        notify({ type: 'info', title: 'Control Panel', message: 'All OS settings restored to defaults.' });
      },
    });
  };

  useEffect(() => {
    const onMenuCmd = (e) => {
      if (e.detail?.appId !== 'controlPanel') return;
      const cmd = e.detail.cmd;
      if (cmd === 'cp:home') setActiveApplet(null);
      else if (cmd === 'cp:classic') { setActiveApplet(null); setViewMode('classic'); }
      else if (cmd === 'cp:category') { setActiveApplet(null); setViewMode('category'); }
      else if (cmd === 'cp:restoreAll') {
        restoreAllDefaults();
        notify({ type: 'info', title: 'Control Panel', message: 'All OS settings restored to defaults.' });
      }
    };
    window.addEventListener('portfolio_app_menu_cmd', onMenuCmd);
    return () => window.removeEventListener('portfolio_app_menu_cmd', onMenuCmd);
  }, [setActiveApplet, restoreAllDefaults]);

  const renderApplet = () => {
    const onBack = () => setActiveApplet(null);
    switch (activeApplet) {
      case 'display':
        return <DisplayPropertiesApplet onBack={onBack} onPreviewScreenSaver={() => window.dispatchEvent(new CustomEvent('portfolio_preview_screensaver'))} />;
      case 'themes':
        return <ThemesPropertiesApplet onBack={onBack} />;
      case 'appearance':
        return <AppearancePropertiesApplet onBack={onBack} />;
      case 'screenSaver':
        return <DisplayPropertiesApplet onBack={onBack} onPreviewScreenSaver={() => window.dispatchEvent(new CustomEvent('portfolio_preview_screensaver'))} />;
      case 'taskbar':
        return <TaskbarPropertiesApplet onBack={onBack} />;
      case 'mouse':
        return <MousePropertiesApplet onBack={onBack} />;
      case 'keyboard':
        return <KeyboardPropertiesApplet onBack={onBack} />;
      case 'sounds':
        return <SoundPropertiesApplet onBack={onBack} />;
      case 'dateTime':
        return <DateTimePropertiesApplet onBack={onBack} initialTab="dateTime" />;
      case 'regional':
        return <DateTimePropertiesApplet onBack={onBack} initialTab="regional" />;
      case 'folderOptions':
        return <FolderOptionsApplet onBack={onBack} />;
      case 'accessibility':
        return <AccessibilityPropertiesApplet onBack={onBack} />;
      case 'system':
        return <SystemPropertiesApplet onBack={onBack} />;
      case 'network':
        return <NetworkPropertiesApplet onBack={onBack} />;
      case 'recycleBin':
        return <RecycleBinPropertiesApplet onBack={onBack} />;
      case 'power':
        return <PowerManagementApplet onBack={onBack} />;
      case 'users':
        return <UsersApplet onBack={onBack} />;
      default:
        return null;
    }
  };

  if (activeApplet) {
    const meta = CONTROL_PANEL_APPLETS.find((a) => a.id === activeApplet);
    return (
      <div className="win98-cp">
        <div className="win98-cp-toolbar">
          <button type="button" className="win-border-outset win98-cp-btn" onClick={() => setActiveApplet(null)}>
            ← All Control Panel Items
          </button>
          <span style={{ fontWeight: 'bold' }}>{meta?.title || 'Settings'}</span>
        </div>
        <div style={{ flex: 1, minHeight: 0 }}>{renderApplet()}</div>
      </div>
    );
  }

  return (
    <div className="win98-cp">
      <div className="win98-cp-toolbar">
        <button
          type="button"
          className={`win-border-outset win98-cp-btn ${viewMode === 'classic' ? 'active' : ''}`}
          onClick={() => setViewMode('classic')}
        >
          Classic View
        </button>
        <button
          type="button"
          className={`win-border-outset win98-cp-btn ${viewMode === 'category' ? 'active' : ''}`}
          onClick={() => setViewMode('category')}
        >
          Category View
        </button>
        <button type="button" className="win-border-outset win98-cp-btn" onClick={handleRestoreAll}>
          Restore All Defaults
        </button>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Control Panel..."
          className="win-border-inset win98-cp-search"
          aria-label="Search Control Panel applets"
        />
      </div>

      <div className="win98-cp-body">
        <div className="win98-cp-sidebar">
          <div style={{ fontWeight: 'bold', color: '#0a246a' }}>Control Panel</div>
          <div style={{ fontSize: '10px', color: '#333', lineHeight: 1.4 }}>
            Use Control Panel to customize Windows 98 themes, display, taskbar, mouse, keyboard, sounds, and accessibility.
          </div>
        </div>

        <div className="win98-cp-main win-border-inset">
          {viewMode === 'classic' ? (
            <div className="win98-cp-grid">
              {filteredApplets.map((applet) => (
                <button
                  key={applet.id}
                  type="button"
                  className="win98-cp-applet-tile"
                  onClick={() => setActiveApplet(applet.id)}
                  title={applet.description}
                >
                  <Win98Icon name={applet.icon} size={32} />
                  <span style={{ fontSize: '11px' }}>{applet.title}</span>
                </button>
              ))}
            </div>
          ) : (
            groupedApplets.map(([cat, items]) => (
              <div key={cat} className="win98-cp-category-group">
                <div className="win98-cp-category-title">{cat}</div>
                <div className="win98-cp-category-items">
                  {items.map((applet) => (
                    <button
                      key={applet.id}
                      type="button"
                      className="win98-cp-cat-row"
                      onClick={() => setActiveApplet(applet.id)}
                    >
                      <Win98Icon name={applet.icon} size={24} />
                      <div>
                        <div style={{ fontWeight: 'bold', fontSize: '11px' }}>{applet.title}</div>
                        <div style={{ fontSize: '10px', color: '#555' }}>{applet.description}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
