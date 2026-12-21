import React, { useState } from 'react';
import { useSettingsStore } from '../../../system/settings/settingsStore';
import { notify } from '../../../store';

export const MousePropertiesApplet = ({ onBack }) => {
  const { settings, updateSection, resetSection } = useSettingsStore();
  const [mouse, setMouse] = useState(settings.mouse);
  const [testOpen, setTestOpen] = useState(false);

  const handleApply = () => {
    updateSection('mouse', mouse);
    updateSection('windowPrefs', { openMode: mouse.singleClickOpen ? 'single' : 'double' });
    notify({ type: 'success', title: 'Mouse Properties', message: 'Mouse settings applied.' });
  };

  return (
    <div className="win98-applet">
      <div className="win98-applet-content win-border-inset">
        <fieldset className="win98-applet-fieldset">
          <legend>Button Configuration &amp; Click Behavior</legend>
          <div className="win98-applet-row">
            <label>Primary Button Preference:</label>
            <select
              value={mouse.primaryButton}
              onChange={(e) => setMouse({ ...mouse, primaryButton: e.target.value })}
              className="win-border-inset"
              style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
            >
              <option value="left">Right-handed (Left primary)</option>
              <option value="right">Left-handed (Right primary)</option>
            </select>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <input
              type="checkbox"
              checked={mouse.singleClickOpen}
              onChange={(e) => setMouse({ ...mouse, singleClickOpen: e.target.checked })}
            />
            Single-click to open Desktop &amp; Explorer items
          </label>
        </fieldset>

        <fieldset className="win98-applet-fieldset">
          <legend>Double-Click Speed &amp; Test</legend>
          <div className="win98-applet-row">
            <label>Threshold ({mouse.doubleClickSpeed} ms):</label>
            <input
              type="range"
              min={200}
              max={800}
              step={50}
              value={mouse.doubleClickSpeed}
              onChange={(e) => setMouse({ ...mouse, doubleClickSpeed: Number(e.target.value) })}
            />
          </div>
          <div
            className="win-border-inset"
            onDoubleClick={() => setTestOpen((p) => !p)}
            style={{
              padding: '10px',
              background: '#fff',
              textAlign: 'center',
              cursor: 'pointer',
              fontWeight: 'bold',
              color: testOpen ? '#008000' : '#0a246a',
            }}
          >
            {testOpen ? 'Jack-in-the-Box Open! (Double-click to close)' : 'Double-click here to test speed'}
          </div>
        </fieldset>

        <fieldset className="win98-applet-fieldset">
          <legend>Pointers</legend>
          <div className="win98-applet-row">
            <label>Pointer Scheme:</label>
            <select
              value={mouse.pointerScheme}
              onChange={(e) => setMouse({ ...mouse, pointerScheme: e.target.value })}
              className="win-border-inset"
              style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
            >
              <option value="default">Windows Default</option>
              <option value="large">Windows Large</option>
              <option value="dark">Retro High Visibility</option>
            </select>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <input
              type="checkbox"
              checked={mouse.pointerTrail}
              onChange={(e) => setMouse({ ...mouse, pointerTrail: e.target.checked })}
            />
            Show simulated pointer trails
          </label>
        </fieldset>
      </div>

      <div className="win98-applet-footer">
        <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { resetSection('mouse'); onBack?.(); }}>Reset</button>
        <div className="win98-applet-footer-right">
          <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { handleApply(); onBack?.(); }}>OK</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={onBack}>Cancel</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={handleApply}>Apply</button>
        </div>
      </div>
    </div>
  );
};
