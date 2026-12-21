import React, { useState } from 'react';
import { useSettingsStore } from '../../../system/settings/settingsStore';
import { notify } from '../../../store';

export const PowerManagementApplet = ({ onBack }) => {
  const { settings, updateSection, resetSection } = useSettingsStore();
  const [power, setPower] = useState(settings.power);

  const handleApply = () => {
    updateSection('power', power);
    notify({ type: 'success', title: 'Power Management', message: 'Simulated power plan saved.' });
  };

  return (
    <div className="win98-applet">
      <div className="win98-applet-content win-border-inset">
        <fieldset className="win98-applet-fieldset">
          <legend>Power Schemes (Simulated)</legend>
          <div className="win98-applet-row">
            <label>Power Scheme:</label>
            <select
              value={power.plan}
              onChange={(e) => setPower({ ...power, plan: e.target.value })}
              className="win-border-inset"
              style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
            >
              <option value="balanced">Home/Office Desk (Balanced)</option>
              <option value="high-performance">Always On (High Performance)</option>
              <option value="power-saver">Portable/Laptop (Power Saver)</option>
            </select>
          </div>
          <div className="win98-applet-row">
            <label>Turn off monitor simulation (minutes):</label>
            <input
              type="number"
              min={1}
              max={120}
              value={power.dimAfterMinutes}
              onChange={(e) => setPower({ ...power, dimAfterMinutes: Number(e.target.value) || 10 })}
              className="win-border-inset"
              style={{ width: '65px', padding: '2px 4px', background: '#fff', color: '#000' }}
            />
          </div>
        </fieldset>
      </div>
      <div className="win98-applet-footer">
        <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { resetSection('power'); onBack?.(); }}>Reset</button>
        <div className="win98-applet-footer-right">
          <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { handleApply(); onBack?.(); }}>OK</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={onBack}>Cancel</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={handleApply}>Apply</button>
        </div>
      </div>
    </div>
  );
};

export const UsersApplet = ({ onBack }) => {
  const { settings, updateSection, resetSection } = useSettingsStore();
  const [user, setUser] = useState(settings.user);

  const handleApply = () => {
    updateSection('user', user);
    notify({ type: 'success', title: 'Users & Profile', message: 'User profile settings updated.' });
  };

  return (
    <div className="win98-applet">
      <div className="win98-applet-content win-border-inset">
        <fieldset className="win98-applet-fieldset">
          <legend>Simulated Windows User Profile</legend>
          <div className="win98-applet-row">
            <label>Display Name:</label>
            <input
              type="text"
              value={user.displayName}
              onChange={(e) => setUser({ ...user, displayName: e.target.value })}
              className="win-border-inset"
              style={{ width: '210px', padding: '2px 5px', background: '#fff', color: '#000' }}
            />
          </div>
          <div className="win98-applet-row">
            <label>Role / Title:</label>
            <input
              type="text"
              value={user.role}
              onChange={(e) => setUser({ ...user, role: e.target.value })}
              className="win-border-inset"
              style={{ width: '210px', padding: '2px 5px', background: '#fff', color: '#000' }}
            />
          </div>
          <div className="win98-applet-row">
            <label>Computer Name:</label>
            <input
              type="text"
              value={user.computerName}
              onChange={(e) => setUser({ ...user, computerName: e.target.value })}
              className="win-border-inset"
              style={{ width: '210px', padding: '2px 5px', background: '#fff', color: '#000' }}
            />
          </div>
        </fieldset>
      </div>
      <div className="win98-applet-footer">
        <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { resetSection('user'); onBack?.(); }}>Reset</button>
        <div className="win98-applet-footer-right">
          <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { handleApply(); onBack?.(); }}>OK</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={onBack}>Cancel</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={handleApply}>Apply</button>
        </div>
      </div>
    </div>
  );
};
