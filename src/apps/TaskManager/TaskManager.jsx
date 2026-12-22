import React, { useState, useMemo, useEffect } from 'react';
import { useStore, retroConfirm, notify } from '../../store';
import { appRegistry } from '../../registry/appRegistry';
import { SHORTCUT_SCOPES } from '../../system/keyboard/shortcutScopes';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import './TaskManager.css';

export const TaskManager = () => {
  const { windows, focusedWindow, closeWindow, focusWindow, openWindow } = useStore();
  const [selectedId, setSelectedId] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshTick((t) => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const runningApps = useMemo(() => {
    void refreshTick;
    return Object.values(windows)
      .filter((w) => w?.isOpen)
      .map((w) => {
        const reg = appRegistry[w.id];
        return {
          id: w.id,
          name: reg?.title || w.title || w.id,
          status: w.isMinimized ? 'Minimized' : focusedWindow === w.id ? 'Active' : 'Running',
          mem: `${(12 + ((w.id.length * 7) % 34)).toFixed(1)} MB`,
        };
      });
  }, [windows, focusedWindow, refreshTick]);

  const activeSelection = runningApps.find((a) => a.id === selectedId) || runningApps[0] || null;

  const handleEndTask = () => {
    if (!activeSelection) return;
    retroConfirm({
      title: 'Windows Task Manager',
      message: `End simulated process "${activeSelection.name}"?`,
      iconType: 'warning',
      confirmText: 'End Process',
      cancelText: 'Cancel',
      onConfirm: () => {
        closeWindow(activeSelection.id);
        notify({ type: 'info', title: 'Task Manager', message: `Ended ${activeSelection.name}.` });
      },
    });
  };

  useKeyboardShortcuts(
    [
      {
        combo: 'F5',
        scope: SHORTCUT_SCOPES.TASK_MANAGER,
        when: () => focusedWindow === 'taskManager',
        handler: () => {
          setRefreshTick((t) => t + 1);
          notify({ type: 'info', title: 'Task Manager', message: 'Process list refreshed.' });
        },
        label: 'Refresh Task Manager',
      },
      {
        combo: 'Delete',
        scope: SHORTCUT_SCOPES.TASK_MANAGER,
        when: () => focusedWindow === 'taskManager' && Boolean(activeSelection),
        handler: handleEndTask,
        label: 'End Task',
      },
      {
        combo: 'ArrowDown',
        scope: SHORTCUT_SCOPES.TASK_MANAGER,
        when: () => focusedWindow === 'taskManager' && runningApps.length > 0,
        handler: () => {
          const idx = runningApps.findIndex((a) => a.id === activeSelection?.id);
          const next = runningApps[(idx + 1) % runningApps.length];
          if (next) setSelectedId(next.id);
        },
      },
      {
        combo: 'ArrowUp',
        scope: SHORTCUT_SCOPES.TASK_MANAGER,
        when: () => focusedWindow === 'taskManager' && runningApps.length > 0,
        handler: () => {
          const idx = runningApps.findIndex((a) => a.id === activeSelection?.id);
          const prev = runningApps[(idx - 1 + runningApps.length) % runningApps.length];
          if (prev) setSelectedId(prev.id);
        },
      },
    ],
    [focusedWindow, runningApps, activeSelection]
  );

  return (
    <div className="win98-tm">
      <div className="win98-tm-header">
        <span>Applications &amp; Simulated Processes ({runningApps.length})</span>
        <span style={{ fontSize: '10px', color: '#006400', fontWeight: 'bold' }}>● Live</span>
      </div>

      <div className="win98-tm-table win-border-inset" role="listbox" aria-label="Running processes">
        <div className="win98-tm-row win98-tm-thead">
          <span style={{ flex: 2 }}>Task</span>
          <span style={{ flex: 1 }}>Status</span>
          <span style={{ width: '70px', textAlign: 'right' }}>Memory</span>
        </div>
        {runningApps.length === 0 ? (
          <div style={{ padding: '16px', color: '#666', textAlign: 'center' }}>No active windows.</div>
        ) : (
          runningApps.map((app) => {
            const isSel = activeSelection?.id === app.id;
            return (
              <div
                key={app.id}
                role="option"
                aria-selected={isSel}
                className={`win98-tm-row ${isSel ? 'selected' : ''}`}
                onClick={() => setSelectedId(app.id)}
                onDoubleClick={() => focusWindow(app.id)}
              >
                <span style={{ flex: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {app.name}
                </span>
                <span style={{ flex: 1 }}>{app.status}</span>
                <span style={{ width: '70px', textAlign: 'right' }}>{app.mem}</span>
              </div>
            );
          })
        )}
      </div>

      <div className="win98-tm-footer">
        <button
          type="button"
          className="win-border-outset win98-tm-btn"
          onClick={() => activeSelection && focusWindow(activeSelection.id)}
          disabled={!activeSelection}
        >
          Switch To
        </button>
        <button
          type="button"
          className="win-border-outset win98-tm-btn"
          onClick={() => openWindow('terminal')}
        >
          New Task...
        </button>
        <button
          type="button"
          className="win-border-outset win98-tm-btn"
          onClick={handleEndTask}
          disabled={!activeSelection}
        >
          End Task (Del)
        </button>
      </div>
    </div>
  );
};
