import React, { useState } from 'react';
import { useSettingsStore } from '../../../system/settings/settingsStore';
import { useStore, notify } from '../../../store';

export const KeyboardPropertiesApplet = ({ onBack }) => {
  const { settings, updateSection, resetSection } = useSettingsStore();
  const { keyboardMode, setKeyboardMode, openWindow } = useStore();
  const [kb, setKb] = useState(settings.keyboard);
  const [testInput, setTestInput] = useState('');

  const handleApply = () => {
    updateSection('keyboard', kb);
    notify({ type: 'success', title: 'Keyboard Properties', message: 'Keyboard settings applied.' });
  };

  return (
    <div className="win98-applet">
      <div className="win98-applet-content win-border-inset">
        <fieldset className="win98-applet-fieldset">
          <legend>Character Repeat &amp; Cursor</legend>
          <div className="win98-applet-row">
            <label>Repeat Delay ({kb.repeatDelay} ms):</label>
            <input
              type="range"
              min={250}
              max={1000}
              step={50}
              value={kb.repeatDelay}
              onChange={(e) => setKb({ ...kb, repeatDelay: Number(e.target.value) })}
            />
          </div>
          <div className="win98-applet-row">
            <label>Repeat Rate ({kb.repeatRate} chars/s):</label>
            <input
              type="range"
              min={10}
              max={60}
              step={5}
              value={kb.repeatRate}
              onChange={(e) => setKb({ ...kb, repeatRate: Number(e.target.value) })}
            />
          </div>
          <div className="win98-applet-row">
            <label>Cursor Blink Rate ({kb.cursorBlinkRate} ms):</label>
            <input
              type="range"
              min={200}
              max={1000}
              step={50}
              value={kb.cursorBlinkRate}
              onChange={(e) => setKb({ ...kb, cursorBlinkRate: Number(e.target.value) })}
            />
          </div>
          <input
            type="text"
            value={testInput}
            onChange={(e) => setTestInput(e.target.value)}
            placeholder="Click here and type to test keyboard input..."
            className="win-border-inset"
            style={{ padding: '4px 6px', background: '#fff', color: '#000' }}
          />
        </fieldset>

        <fieldset className="win98-applet-fieldset">
          <legend>Portfolio OS Shortcut Integration</legend>
          <div className="win98-applet-row">
            <span>Current OS Keyboard Mode: <strong>{keyboardMode}</strong></span>
            <button
              type="button"
              className="win-border-outset win98-cp-btn"
              onClick={() => setKeyboardMode(keyboardMode === 'suspended' ? 'active' : 'suspended')}
            >
              {keyboardMode === 'suspended' ? 'Resume OS Shortcuts' : 'Suspend OS Shortcuts'}
            </button>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <input
              type="checkbox"
              checked={kb.showShortcutHints}
              onChange={(e) => setKb({ ...kb, showShortcutHints: e.target.checked })}
            />
            Show keyboard shortcut hints in menus and tooltips
          </label>
          <button
            type="button"
            className="win-border-outset win98-cp-btn"
            style={{ alignSelf: 'flex-start' }}
            onClick={() => openWindow('keyboardShortcuts')}
          >
            Open Keyboard Shortcuts.exe...
          </button>
        </fieldset>
      </div>

      <div className="win98-applet-footer">
        <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { resetSection('keyboard'); onBack?.(); }}>Reset</button>
        <div className="win98-applet-footer-right">
          <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { handleApply(); onBack?.(); }}>OK</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={onBack}>Cancel</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={handleApply}>Apply</button>
        </div>
      </div>
    </div>
  );
};
