import React, { useState, useMemo, useEffect } from 'react';
import { useStore, retroConfirm, notify, openRunDialog } from '../../store';
import { appRegistry } from '../../registry/appRegistry';
import { useSettingsStore } from '../../system/settings/settingsStore';
import { BUILT_IN_THEMES } from '../../system/settings/themeManager';
import { SHORTCUT_SCOPES } from '../../system/keyboard/shortcutScopes';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import './TaskManager.css';

const SESSION_START = Date.now();

function formatUptime(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}

export const TaskManager = () => {
  const { windows, focusedWindow, closeWindow, focusWindow, minimizeWindow } = useStore();
  const activeThemeId = useSettingsStore((s) => s.settings.theme?.activeThemeId || 'win98-classic');
  const [activeTab, setActiveTab] = useState('applications');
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
          mem: `${(12 + ((w.id.length * 7) % 34)).toFixed(1)} MB (Est.)`,
        };
      });
  }, [windows, focusedWindow, refreshTick]);

  const logicalProcesses = useMemo(() => {
    void refreshTick;
    const core = [
      { pid: '100', name: 'explorer.exe', desc: 'Desktop Shell & Taskbar', status: 'Running', mem: '24.2 MB (Est.)' },
      { pid: '104', name: 'winlogon.exe', desc: 'Boot & Session Manager', status: 'Running', mem: '8.4 MB (Est.)' },
      { pid: '112', name: 'vfs-storage.sys', desc: 'Virtual Filesystem (localStorage)', status: 'Active', mem: '4.1 MB (Est.)' },
      { pid: '118', name: 'persona-ai.service', desc: 'Persona AI SSE Client', status: 'Ready', mem: '11.6 MB (Est.)' },
    ];
    const appProcs = runningApps.map((a, idx) => ({
      pid: String(200 + idx * 4),
      name: `${a.id}.app`,
      desc: a.name,
      status: a.status,
      mem: a.mem,
    }));
    return [...core, ...appProcs];
  }, [runningApps, refreshTick]);

  const activeSelection = runningApps.find((a) => a.id === selectedId) || runningApps[0] || null;
  const uptimeMs = Date.now() - SESSION_START + refreshTick * 0;
  const jsHeapMb =
    typeof performance !== 'undefined' && performance.memory?.usedJSHeapSize
      ? `${(performance.memory.usedJSHeapSize / (1024 * 1024)).toFixed(1)} MB`
      : 'Unavailable in this browser';

  const handleEndTask = () => {
    if (!activeSelection) return;
    retroConfirm({
      title: 'Windows Task Manager',
      message: `Close application window "${activeSelection.name}"?`,
      iconType: 'warning',
      confirmText: 'End Task',
      cancelText: 'Cancel',
      onConfirm: () => {
        closeWindow(activeSelection.id);
        notify({ type: 'info', title: 'Task Manager', message: `Closed ${activeSelection.name}.` });
      },
    });
  };

  useKeyboardShortcuts(
    [
      {
        combo: 'Delete',
        scope: SHORTCUT_SCOPES.TASK_MANAGER,
        when: () => focusedWindow === 'taskManager' && activeTab === 'applications' && Boolean(activeSelection),
        handler: handleEndTask,
      },
      {
        combo: 'ArrowDown',
        scope: SHORTCUT_SCOPES.TASK_MANAGER,
        when: () => focusedWindow === 'taskManager' && activeTab === 'applications' && runningApps.length > 0,
        handler: () => {
          const idx = runningApps.findIndex((a) => a.id === activeSelection?.id);
          const next = runningApps[(idx + 1) % runningApps.length];
          if (next) setSelectedId(next.id);
        },
      },
      {
        combo: 'ArrowUp',
        scope: SHORTCUT_SCOPES.TASK_MANAGER,
        when: () => focusedWindow === 'taskManager' && activeTab === 'applications' && runningApps.length > 0,
        handler: () => {
          const idx = runningApps.findIndex((a) => a.id === activeSelection?.id);
          const prev = runningApps[(idx - 1 + runningApps.length) % runningApps.length];
          if (prev) setSelectedId(prev.id);
        },
      },
    ],
    [focusedWindow, activeTab, runningApps, activeSelection]
  );

  const activeWindowCount = runningApps.filter((a) => a.status !== 'Minimized').length;
  const loadPct = Math.min(95, Math.max(8, 10 + runningApps.length * 9));

  return (
    <div className="win98-tm">
      <div className="win98-tm-tabs" role="tablist" aria-label="Task Manager Tabs">
        {[
          { id: 'applications', label: 'Applications' },
          { id: 'processes', label: 'Processes' },
          { id: 'performance', label: 'Performance' },
          { id: 'system', label: 'System Info' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`win98-tm-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="win98-tm-panel" role="tabpanel">
        {activeTab === 'applications' && (
          <>
            <div className="win98-tm-header">
              <span>Open Applications ({runningApps.length})</span>
              <span style={{ fontSize: '10px', color: '#006400' }}>● Live</span>
            </div>

            <div className="win98-tm-table win-border-inset" role="listbox" aria-label="Open applications">
              <div className="win98-tm-row win98-tm-thead">
                <span style={{ flex: 2 }}>Task</span>
                <span style={{ flex: 1 }}>Status</span>
                <span style={{ width: '95px', textAlign: 'right' }}>Memory</span>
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
                      <span style={{ width: '95px', textAlign: 'right' }}>{app.mem}</span>
                    </div>
                  );
                })
              )}
            </div>

            <div className="win98-tm-footer">
              <span style={{ fontSize: '10px', color: '#444' }}>Uptime: {formatUptime(uptimeMs)}</span>
              <div className="win98-tm-footer-actions">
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
                  onClick={() => activeSelection && minimizeWindow(activeSelection.id)}
                  disabled={!activeSelection || activeSelection.status === 'Minimized'}
                >
                  Minimize
                </button>
                <button
                  type="button"
                  className="win-border-outset win98-tm-btn"
                  onClick={() => openRunDialog()}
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
          </>
        )}

        {activeTab === 'processes' && (
          <>
            <div className="win98-tm-header">
              <span>Logical OS Tasks ({logicalProcesses.length})</span>
              <span style={{ fontSize: '10px', color: '#444' }}>Simulated Browser Tasks</span>
            </div>
            <div className="win98-tm-table win-border-inset">
              <div className="win98-tm-row win98-tm-thead">
                <span style={{ width: '42px' }}>PID</span>
                <span style={{ flex: 1.2 }}>Image Name</span>
                <span style={{ flex: 1.8 }}>Role</span>
                <span style={{ width: '90px', textAlign: 'right' }}>Est. Mem</span>
              </div>
              {logicalProcesses.map((proc) => (
                <div key={proc.pid} className="win98-tm-row" style={{ cursor: 'default' }}>
                  <span style={{ width: '42px' }}>{proc.pid}</span>
                  <span style={{ flex: 1.2, fontWeight: 'bold' }}>{proc.name}</span>
                  <span style={{ flex: 1.8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{proc.desc}</span>
                  <span style={{ width: '90px', textAlign: 'right' }}>{proc.mem}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'performance' && (
          <div className="win98-tm-perf-grid">
            <fieldset className="win98-tm-fieldset">
              <legend>Simulated OS Activity</legend>
              <div className="win98-tm-meter">
                <div className="win98-tm-meter-fill" style={{ width: `${loadPct}%` }} />
              </div>
              <div>Estimated Load: <strong>{loadPct}%</strong> (based on open windows)</div>
              <div>Open Windows: <strong>{runningApps.length}</strong></div>
              <div>Visible (Non-Minimized): <strong>{activeWindowCount}</strong></div>
            </fieldset>

            <fieldset className="win98-tm-fieldset">
              <legend>Browser Runtime Metrics</legend>
              <div>Session Uptime: <strong>{formatUptime(uptimeMs)}</strong></div>
              <div>JS Heap Used: <strong>{jsHeapMb}</strong></div>
              <div>Focused Window: <strong>{focusedWindow || 'Desktop'}</strong></div>
              <div style={{ fontSize: '10px', color: '#444', marginTop: 4 }}>
                Note: Browser sandbox restricts native OS CPU/RAM access; metrics reflect runtime state only.
              </div>
            </fieldset>
          </div>
        )}

        {activeTab === 'system' && (
          <fieldset className="win98-tm-fieldset">
            <legend>Portfolio OS Environment</legend>
            <div><strong>OS Name:</strong> Rishi Portfolio OS [Version 2.0.1998]</div>
            <div><strong>Frontend Stack:</strong> React 19 + Vite 6 + Zustand</div>
            <div><strong>Active Theme:</strong> {BUILT_IN_THEMES[activeThemeId]?.name || activeThemeId}</div>
            <div><strong>Viewport Size:</strong> {typeof window !== 'undefined' ? `${window.innerWidth} × ${window.innerHeight}` : 'N/A'}</div>
            <div><strong>Platform:</strong> {typeof navigator !== 'undefined' ? navigator.platform : 'Web'}</div>
            <div><strong>Session Uptime:</strong> {formatUptime(uptimeMs)}</div>
          </fieldset>
        )}
      </div>
    </div>
  );
};
