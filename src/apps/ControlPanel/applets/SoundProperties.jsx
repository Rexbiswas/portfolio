import React, { useState } from 'react';
import { useSettingsStore } from '../../../system/settings/settingsStore';
import { playSystemSound } from '../../../system/settings/soundEffects';
import { notify } from '../../../store';

const SOUND_EVENTS = [
  ['startup', 'Windows Startup'],
  ['shutdown', 'Exit Windows'],
  ['error', 'Critical Stop / Error'],
  ['warning', 'Exclamation / Warning'],
  ['info', 'Information / Asterisk'],
  ['menuOpen', 'Menu Popup'],
  ['menuClose', 'Menu Command'],
  ['windowOpen', 'Open Program / Window'],
  ['windowClose', 'Close Program / Window'],
  ['recycleEmpty', 'Empty Recycle Bin'],
];

export const SoundPropertiesApplet = ({ onBack }) => {
  const { settings, updateSection, resetSection } = useSettingsStore();
  const [sounds, setSounds] = useState(settings.sounds);
  const [selectedEvent, setSelectedEvent] = useState('startup');

  const handleApply = () => {
    updateSection('sounds', sounds);
    notify({ type: 'success', title: 'Sounds Properties', message: 'Audio settings saved.' });
  };

  const handlePreview = () => {
    updateSection('sounds', sounds);
    playSystemSound(selectedEvent);
  };

  return (
    <div className="win98-applet">
      <div className="win98-applet-content win-border-inset">
        <fieldset className="win98-applet-fieldset">
          <legend>Master Audio &amp; Scheme</legend>
          <div className="win98-applet-row">
            <label>Sound Scheme:</label>
            <select
              value={sounds.scheme}
              onChange={(e) => setSounds({ ...sounds, scheme: e.target.value })}
              className="win-border-inset"
              style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
            >
              <option value="windows-98">Windows 98 Default</option>
              <option value="minimal">Minimal Chimes</option>
              <option value="silent">No Sounds (Silent)</option>
            </select>
          </div>
          <div className="win98-applet-row">
            <label>Master Volume ({Math.round((sounds.volume ?? 0.6) * 100)}%):</label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={sounds.volume}
              onChange={(e) => setSounds({ ...sounds, volume: Number(e.target.value) })}
            />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <input
              type="checkbox"
              checked={sounds.muted}
              onChange={(e) => setSounds({ ...sounds, muted: e.target.checked })}
            />
            Mute all OS sounds
          </label>
        </fieldset>

        <fieldset className="win98-applet-fieldset">
          <legend>Program Events</legend>
          <div style={{ maxHeight: '130px', overflowY: 'auto', background: '#fff' }} className="win-border-inset">
            {SOUND_EVENTS.map(([key, label]) => (
              <div
                key={key}
                onClick={() => setSelectedEvent(key)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '3px 6px',
                  cursor: 'pointer',
                  background: selectedEvent === key ? '#0a246a' : 'transparent',
                  color: selectedEvent === key ? '#fff' : '#000',
                }}
              >
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(sounds.events?.[key])}
                  onChange={(e) =>
                    setSounds({
                      ...sounds,
                      events: { ...sounds.events, [key]: e.target.checked },
                    })
                  }
                />
              </div>
            ))}
          </div>
          <button type="button" className="win-border-outset win98-cp-btn" style={{ alignSelf: 'flex-start' }} onClick={handlePreview}>
            Preview Sound
          </button>
        </fieldset>
      </div>

      <div className="win98-applet-footer">
        <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { resetSection('sounds'); onBack?.(); }}>Reset</button>
        <div className="win98-applet-footer-right">
          <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { handleApply(); onBack?.(); }}>OK</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={onBack}>Cancel</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={handleApply}>Apply</button>
        </div>
      </div>
    </div>
  );
};
