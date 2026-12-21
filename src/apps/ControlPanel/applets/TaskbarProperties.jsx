import React, { useState } from 'react';
import { useSettingsStore } from '../../../system/settings/settingsStore';
import { notify } from '../../../store';

export const TaskbarPropertiesApplet = ({ onBack }) => {
  const { settings, updateSection, resetSection } = useSettingsStore();
  const [tb, setTb] = useState(settings.taskbar);
  const [tab, setTab] = useState('taskbar');

  const handleApply = () => {
    updateSection('taskbar', tb);
    notify({ type: 'success', title: 'Taskbar & Start Menu', message: 'Taskbar settings updated.' });
  };

  return (
    <div className="win98-applet">
      <div className="win98-applet-tabs">
        <button
          type="button"
          className={`win98-applet-tab ${tab === 'taskbar' ? 'active' : ''}`}
          onClick={() => setTab('taskbar')}
        >
          Taskbar Options
        </button>
        <button
          type="button"
          className={`win98-applet-tab ${tab === 'startMenu' ? 'active' : ''}`}
          onClick={() => setTab('startMenu')}
        >
          Start Menu Programs
        </button>
      </div>

      <div className="win98-applet-content win-border-inset">
        {tab === 'taskbar' ? (
          <fieldset className="win98-applet-fieldset">
            <legend>Taskbar Appearance &amp; Behavior</legend>
            {[
              ['locked', 'Lock the taskbar'],
              ['autoHide', 'Auto-hide the taskbar'],
              ['showClock', 'Show clock in system tray'],
              ['showQuickLaunch', 'Show Quick Launch icons'],
              ['showLabels', 'Show window labels on taskbar tabs'],
            ].map(([key, label]) => (
              <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input
                  type="checkbox"
                  checked={Boolean(tb[key])}
                  onChange={(e) => setTb({ ...tb, [key]: e.target.checked })}
                />
                {label}
              </label>
            ))}
            <div className="win98-applet-row">
              <label>Taskbar Position:</label>
              <select
                value={tb.position}
                onChange={(e) => setTb({ ...tb, position: e.target.value })}
                className="win-border-inset"
                style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
              >
                <option value="bottom">Bottom</option>
                <option value="top">Top</option>
              </select>
            </div>
            <div className="win98-applet-row">
              <label>Taskbar Size:</label>
              <select
                value={tb.size}
                onChange={(e) => setTb({ ...tb, size: e.target.value })}
                className="win-border-inset"
                style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
              >
                <option value="compact">Compact</option>
                <option value="normal">Normal</option>
                <option value="large">Large</option>
              </select>
            </div>
          </fieldset>
        ) : (
          <fieldset className="win98-applet-fieldset">
            <legend>Start Menu Items</legend>
            {[
              ['showDocuments', 'Show Documents submenu'],
              ['showSettings', 'Show Settings (Control Panel)'],
              ['showSearch', 'Show Start Menu Search bar'],
              ['showRun', 'Show Run...'],
              ['showHelp', 'Show Help'],
            ].map(([key, label]) => (
              <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input
                  type="checkbox"
                  checked={Boolean(tb[key])}
                  onChange={(e) => setTb({ ...tb, [key]: e.target.checked })}
                />
                {label}
              </label>
            ))}
          </fieldset>
        )}
      </div>

      <div className="win98-applet-footer">
        <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { resetSection('taskbar'); onBack?.(); }}>
          Reset
        </button>
        <div className="win98-applet-footer-right">
          <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { handleApply(); onBack?.(); }}>OK</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={onBack}>Cancel</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={handleApply}>Apply</button>
        </div>
      </div>
    </div>
  );
};
