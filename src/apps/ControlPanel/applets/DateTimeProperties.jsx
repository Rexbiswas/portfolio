import React, { useState, useEffect } from 'react';
import { useSettingsStore } from '../../../system/settings/settingsStore';
import { notify } from '../../../store';
import { Win98Select } from '../../../components/os/Win98Select';

const Win98AnalogClock = ({ date }) => {
  const sec = date.getSeconds();
  const min = date.getMinutes() + sec / 60;
  const hr = (date.getHours() % 12) + min / 60;
  return (
    <svg width="110" height="110" viewBox="0 0 110 110" style={{ display: 'block' }}>
      <circle cx="55" cy="55" r="50" fill="#c0c0c0" stroke="#808080" strokeWidth="2" />
      <circle cx="55" cy="55" r="46" fill="#ffffff" stroke="#000000" strokeWidth="1" />
      {Array.from({ length: 12 }).map((_, i) => {
        const ang = (i * 30 * Math.PI) / 180;
        const x1 = 55 + Math.sin(ang) * 38;
        const y1 = 55 - Math.cos(ang) * 38;
        const x2 = 55 + Math.sin(ang) * 43;
        const y2 = 55 - Math.cos(ang) * 43;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#000080" strokeWidth={i % 3 === 0 ? '2' : '1'} />;
      })}
      <line
        x1="55"
        y1="55"
        x2={55 + Math.sin((hr * 30 * Math.PI) / 180) * 24}
        y2={55 - Math.cos((hr * 30 * Math.PI) / 180) * 24}
        stroke="#000000"
        strokeWidth="2.5"
      />
      <line
        x1="55"
        y1="55"
        x2={55 + Math.sin((min * 6 * Math.PI) / 180) * 34}
        y2={55 - Math.cos((min * 6 * Math.PI) / 180) * 34}
        stroke="#000000"
        strokeWidth="1.8"
      />
      <line
        x1="55"
        y1="55"
        x2={55 + Math.sin((sec * 6 * Math.PI) / 180) * 37}
        y2={55 - Math.cos((sec * 6 * Math.PI) / 180) * 37}
        stroke="#008080"
        strokeWidth="1"
      />
      <circle cx="55" cy="55" r="2.5" fill="#000000" />
    </svg>
  );
};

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
            <legend>Date &amp; Time</legend>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', padding: '6px' }} className="win-border-inset">
              <div style={{ background: '#fff', padding: '6px', border: '1px solid #808080' }}>
                <Win98AnalogClock date={now} />
              </div>
              <div style={{ flex: 1, minWidth: 180 }}>
                <div style={{ fontWeight: 'bold', fontSize: '12px' }}>
                  {now.toLocaleDateString(dt.locale || undefined, {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
                <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#000080', marginTop: '4px' }}>
                  {now.toLocaleTimeString(dt.locale || undefined, {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: dt.showSeconds ? '2-digit' : undefined,
                    hour12: !dt.format24h,
                  })}
                </div>
                <div style={{ fontSize: '10px', color: '#444', marginTop: '4px' }}>
                  Time Zone: {dt.timezone}
                </div>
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
              <Win98Select
                value={dt.locale}
                onChange={(e) => setDt({ ...dt, locale: e.target.value })}
                style={{ minWidth: 185 }}
              >
                <option value="en-US">English (United States)</option>
                <option value="en-IN">English (India)</option>
                <option value="en-GB">English (United Kingdom)</option>
              </Win98Select>
            </div>
            <div className="win98-applet-row">
              <label>First Day of Week:</label>
              <Win98Select
                value={dt.weekStart}
                onChange={(e) => setDt({ ...dt, weekStart: e.target.value })}
                style={{ minWidth: 120 }}
              >
                <option value="sunday">Sunday</option>
                <option value="monday">Monday</option>
              </Win98Select>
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
