import React, { useState } from 'react';
import { useStore } from '../../store';
import { useSettingsStore } from '../../system/settings/settingsStore';
import { Win98Icon } from '../../components/os/Win98Icon';

export const MyComputer = () => {
  const { openWindow, recycleBin } = useStore();
  const { setActiveApplet } = useSettingsStore();
  const [selectedId, setSelectedId] = useState(null);

  const items = [
    { id: 'c-drive', label: 'Local Disk (C:)', group: 'Hard Disk Drives', icon: 'drive', action: () => openWindow('fileExplorer') },
    { id: 'f-drive', label: 'New Volume (F:)', group: 'Hard Disk Drives', icon: 'drive', action: () => openWindow('fileExplorer') },
    { id: 'desktop', label: 'Desktop', group: 'Portfolio & System Folders', icon: 'folder', action: () => openWindow('fileExplorer') },
    { id: 'documents', label: 'Documents', group: 'Portfolio & System Folders', icon: 'my-documents', action: () => openWindow('fileExplorer') },
    { id: 'projects', label: 'Projects', group: 'Portfolio & System Folders', icon: 'projects', action: () => openWindow('projectShowcase') },
    { id: 'apps', label: 'Applications', group: 'Portfolio & System Folders', icon: 'file-explorer', action: () => openWindow('appManager') },
    { id: 'resume', label: 'Resume.exe', group: 'Portfolio & System Folders', icon: 'resume', action: () => openWindow('resume') },
    { id: 'recycle', label: `Recycle Bin (${recycleBin.length})`, group: 'System Tools', icon: 'recycle-bin', isFull: recycleBin.length > 0, action: () => openWindow('recycleBin') },
    { id: 'cp', label: 'Control Panel', group: 'System Tools', icon: 'control-panel', action: () => openWindow('controlPanel') },
    {
      id: 'sysinfo',
      label: 'System Information',
      group: 'System Tools',
      icon: 'my-computer',
      action: () => {
        setActiveApplet('system');
        openWindow('controlPanel');
      },
    },
  ];

  const groups = ['Hard Disk Drives', 'Portfolio & System Folders', 'System Tools'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#fff', color: '#000', fontSize: '11px' }}>
      <div style={{ padding: '6px 10px', background: 'var(--win-bg, #d4d0c8)', borderBottom: '1px solid #808080', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Win98Icon name="my-computer" size={16} />
        <strong>My Computer</strong>
        <span style={{ marginLeft: 'auto', color: '#444', fontSize: '10px' }}>Double-click any item to open</span>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
        {groups.map((grp) => (
          <div key={grp} style={{ marginBottom: '16px' }}>
            <div style={{ fontWeight: 'bold', color: '#0a246a', borderBottom: '1px solid #c0c0c0', paddingBottom: '3px', marginBottom: '8px' }}>
              {grp}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(115px, 1fr))', gap: '10px' }}>
              {items
                .filter((it) => it.group === grp)
                .map((it) => {
                  const isSel = selectedId === it.id;
                  return (
                    <button
                      key={it.id}
                      type="button"
                      onClick={() => setSelectedId(it.id)}
                      onDoubleClick={it.action}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '8px 4px',
                        border: isSel ? '1px dotted #000' : '1px solid transparent',
                        background: isSel ? '#0a246a' : 'transparent',
                        color: isSel ? '#fff' : '#000',
                        cursor: 'pointer',
                        textAlign: 'center',
                      }}
                    >
                      <Win98Icon name={it.icon} size={32} isFull={it.isFull} />
                      <span style={{ fontSize: '11px' }}>{it.label}</span>
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
