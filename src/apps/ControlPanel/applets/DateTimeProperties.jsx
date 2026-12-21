import React, { useState, useEffect } from 'react';
import { useSettingsStore } from '../../../system/settings/settingsStore';
import { notify } from '../../../store';

export const DateTimePropertiesApplet = ({ onBack, initialTab = 'dateTime' }) => {
  const { settings, updateSection, resetSection } = useSettingsStore();
  const [dt, setDt] = useState(settings.dateTime);
  const [tb, setTb] = useState(settings.taskbar);
  const [now, setNow] = useState(new Date());
  const [tab, setTab] = useState(initialTab);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const handleApply = () => {
    updateSection('dateTime', dt);
    updateSection('taskbar', tb);
    notify({ type: 'success', title: 'Date, Time & Regional', message: 'Clock and regional formatting updated.' });
  };

  return (
    <div className="win98-applet">
      <div className="win98-applet-tabs">
        <button type="button" className={`win98-applet-tab ${tab === 'dateTime' ? 'active' : ''}`} onClick={() => setTab('dateTime')}>
          Date &amp; Time
        </button>
        <button type="button" className={`win98-applet-tab ${tab === 'regional' ? 'active' : ''}`} onClick={() => setTab('regional')}>
          Regional Formatting
        </button>
      </div>

      <div className="win98-applet-content win-border-inset">
        {tab === 'dateTime' ? (
          <fieldset className="win98-applet-fieldset">
            <legend>Live Device Clock Preview</legend>
            <div style={{ padding: '8px', background: '#fff', textAlign: 'center', fontWeight: 'bold' }} className="win-border-inset">
              <div>
                {now.toLocaleDateString(dt.locale || undefined, {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
              <div style={{ fontSize: '14px', color: '#0a246a', marginTop: '4px' }}>
                {now.toLocaleTimeString(dt.locale || undefined, {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: dt.showSeconds ? '2-digit' : undefined,
                  hour12: !dt.format24h,
                })}
              </div>
              <div style={{ fontSize: '10px', color: '#555', marginTop: '2px' }}>
                Time Zone: {dt.timezone}
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input type="checkbox" checked={dt.format24h} onChange={(e) => setDt({ ...dt, format24h: e.target.checked })} />
              Use 24-hour clock format
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input type="checkbox" checked={dt.showSeconds} onChange={(e) => setDt({ ...dt, showSeconds: e.target.checked })} />
              Show seconds in taskbar clock
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input type="checkbox" checked={tb.showClock} onChange={(e) => setTb({ ...tb, showClock: e.target.checked })} />
              Show clock in taskbar system tray
            </label>
          </fieldset>
        ) : (
          <fieldset className="win98-applet-fieldset">
            <legend>Locale &amp; Calendar Preferences</legend>
            <div className="win98-applet-row">
              <label>Region / Locale:</label>
              <select
                value={dt.locale}
                onChange={(e) => setDt({ ...dt, locale: e.target.value })}
                className="win-border-inset"
                style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
              >
                <option value="en-US">English (United States)</option>
                <option value="en-IN">English (India)</option>
                <option value="en-GB">English (United Kingdom)</option>
              </select>
            </div>
            <div className="win98-applet-row">
              <label>First Day of Week:</label>
              <select
                value={dt.weekStart}
                onChange={(e) => setDt({ ...dt, weekStart: e.target.value })}
                className="win-border-inset"
                style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
              >
                <option value="sunday">Sunday</option>
                <option value="monday">Monday</option>
              </select>
            </div>
            <div style={{ fontSize: '10px', color: '#444' }}>
              Sample Number: {(1234567.89).toLocaleString(dt.locale)}
            </div>
          </fieldset>
        )}
      </div>

      <div className="win98-applet-footer">
        <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { resetSection('dateTime'); onBack?.(); }}>Reset</button>
        <div className="win98-applet-footer-right">
          <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { handleApply(); onBack?.(); }}>OK</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={onBack}>Cancel</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={handleApply}>Apply</button>
        </div>
      </div>
    </div>
  );
};
