import React, { useState } from 'react';
import { useSettingsStore } from '../../../system/settings/settingsStore';
import { notify } from '../../../store';

export const AppearancePropertiesApplet = ({ onBack }) => {
  const { settings, updateSection, resetSection } = useSettingsStore();
  const [app, setApp] = useState(settings.appearance);
  const [winPrefs, setWinPrefs] = useState(settings.windowPrefs);

  const handleApply = () => {
    updateSection('appearance', app);
    updateSection('windowPrefs', winPrefs);
    notify({ type: 'success', title: 'Appearance & Windows', message: 'Window settings applied.' });
  };

  return (
    <div className="win98-applet">
      <div className="win98-applet-content win-border-inset">
        <fieldset className="win98-applet-fieldset">
          <legend>Window Appearance</legend>
          <div className="win98-applet-row">
            <label>Title Bar Height (px):</label>
            <input
              type="number"
              min={16}
              max={32}
              value={app.titleBarHeight}
              onChange={(e) => setApp({ ...app, titleBarHeight: Number(e.target.value) || 20 })}
              className="win-border-inset"
              style={{ width: '65px', padding: '2px 4px', background: '#fff', color: '#000' }}
            />
          </div>
          <div className="win98-applet-row">
            <label>Button Style:</label>
            <select
              value={app.buttonStyle}
              onChange={(e) => setApp({ ...app, buttonStyle: e.target.value })}
              className="win-border-inset"
              style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
            >
              <option value="classic">Classic 3D Bevel</option>
              <option value="flat">Flat Modern</option>
            </select>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <input
              type="checkbox"
              checked={app.windowShadows}
              onChange={(e) => setApp({ ...app, windowShadows: e.target.checked })}
            />
            Show window drop shadows
          </label>
        </fieldset>

        <fieldset className="win98-applet-fieldset">
          <legend>Window Behavior</legend>
          <div className="win98-applet-row">
            <label>Open Desktop Icons:</label>
            <select
              value={winPrefs.openMode}
              onChange={(e) => setWinPrefs({ ...winPrefs, openMode: e.target.value })}
              className="win-border-inset"
              style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
            >
              <option value="double">Double-click to open</option>
              <option value="single">Single-click to open</option>
            </select>
          </div>
          {[
            ['bringToFront', 'Bring active window to front on click'],
            ['rememberPositions', 'Remember window positions'],
            ['rememberSizes', 'Remember window sizes'],
            ['minimizeAnimation', 'Animate window minimize/restore'],
            ['snapping', 'Allow edge window snapping'],
            ['alwaysOnTop', 'Keep focused window on top'],
          ].map(([key, label]) => (
            <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="checkbox"
                checked={Boolean(winPrefs[key])}
                onChange={(e) => setWinPrefs({ ...winPrefs, [key]: e.target.checked })}
              />
              {label}
            </label>
          ))}
        </fieldset>
      </div>

      <div className="win98-applet-footer">
        <button
          type="button"
          className="win-border-outset win98-cp-btn"
          onClick={() => {
            resetSection('appearance');
            resetSection('windowPrefs');
            onBack?.();
          }}
        >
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
