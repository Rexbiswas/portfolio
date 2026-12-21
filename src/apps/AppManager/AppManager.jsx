import React, { useState } from 'react';
import { appRegistry } from '../../registry/appRegistry';
import { useFilesystemStore } from '../../system/filesystem/filesystemStore';
import { useStore, notify, retroConfirm } from '../../store';

const CORE_SYSTEM_APPS = new Set(['myComputer', 'fileExplorer', 'controlPanel', 'recycleBin']);

export const AppManager = () => {
  const { installedApps, installApp, uninstallApp, restoreDefaultFS } = useFilesystemStore();
  const { pinnedApps, pinApp, unpinApp, openWindow, recycleBin } = useStore();
  const [filter, setFilter] = useState('');

  const allApps = Object.values(appRegistry).filter((app) => {
    const label = (app.desktopLabel || app.title).toLowerCase();
    return !filter.trim() || label.includes(filter.trim().toLowerCase());
  });

  const handleResetFS = () => {
    retroConfirm({
      title: 'Restore Default File System',
      message: 'Restore the simulated C:\\Users\\Rishi virtual file system to defaults?',
      iconType: 'warning',
      confirmText: 'Restore',
      cancelText: 'Cancel',
      onConfirm: () => {
        restoreDefaultFS();
        notify({ type: 'info', title: 'Application Manager', message: 'Virtual file system restored to defaults.' });
      },
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '8px', gap: '8px', background: 'var(--win-bg, #d4d0c8)', fontSize: '11px' }}>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        <input
          type="text"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter registered applications..."
          className="win-border-inset"
          style={{ flex: 1, padding: '3px 6px', background: '#fff', color: '#000' }}
        />
        <button type="button" className="win-border-outset" style={{ padding: '3px 8px', cursor: 'pointer' }} onClick={handleResetFS}>
          Restore Default FS
        </button>
      </div>

      <div className="win-border-inset" style={{ flex: 1, background: '#fff', color: '#000', overflowY: 'auto' }}>
        {allApps.map((app) => {
          const isInstalled = installedApps.includes(app.id);
          const isPinned = pinnedApps.includes(app.id);
          const isCore = CORE_SYSTEM_APPS.has(app.id);

          return (
            <div
              key={app.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 8px',
                borderBottom: '1px solid #eee',
              }}
            >
              <span>{app.icon(20, { isFull: recycleBin.length > 0 })}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 'bold' }}>{app.desktopLabel || app.title}</div>
                <div style={{ fontSize: '10px', color: '#555' }}>
                  Category: {app.category} • Status: {isInstalled ? 'Installed' : 'Uninstalled'}
                </div>
              </div>
              <button
                type="button"
                className="win-border-outset"
                style={{ padding: '2px 8px', fontSize: '10px', cursor: 'pointer' }}
                disabled={!isInstalled}
                onClick={() => openWindow(app.id)}
              >
                Launch
              </button>
              <button
                type="button"
                className="win-border-outset"
                style={{ padding: '2px 8px', fontSize: '10px', cursor: 'pointer' }}
                onClick={() => (isPinned ? unpinApp(app.id) : pinApp(app.id))}
              >
                {isPinned ? 'Unpin Taskbar' : 'Pin Taskbar'}
              </button>
              <button
                type="button"
                className="win-border-outset"
                style={{ padding: '2px 8px', fontSize: '10px', cursor: 'pointer' }}
                disabled={isCore}
                onClick={() => {
                  if (isInstalled) {
                    uninstallApp(app.id);
                    notify({ type: 'info', title: 'Application Manager', message: `${app.desktopLabel || app.title} uninstalled (simulation).` });
                  } else {
                    installApp(app.id);
                    notify({ type: 'success', title: 'Application Manager', message: `${app.desktopLabel || app.title} installed.` });
                  }
                }}
              >
                {isCore ? 'System' : isInstalled ? 'Uninstall' : 'Install'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
