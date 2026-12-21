import React, { useState } from 'react';
import { useSettingsStore } from '../../../system/settings/settingsStore';
import { notify } from '../../../store';

export const FolderOptionsApplet = ({ onBack }) => {
  const { settings, updateSection, resetSection } = useSettingsStore();
  const [fo, setFo] = useState(settings.folderOptions);

  const handleApply = () => {
    updateSection('folderOptions', fo);
    notify({ type: 'success', title: 'Folder Options', message: 'File Explorer preferences updated.' });
  };

  return (
    <div className="win98-applet">
      <div className="win98-applet-content win-border-inset">
        <fieldset className="win98-applet-fieldset">
          <legend>Browse &amp; View Options</legend>
          {[
            ['singleClickOpen', 'Single-click to open items in File Explorer'],
            ['showFileExtensions', 'Show file extensions for known file types'],
            ['showHiddenFiles', 'Show hidden simulated system files'],
            ['showSidebar', 'Show File Explorer navigation sidebar'],
            ['confirmDelete', 'Confirm before deleting files'],
          ].map(([key, label]) => (
            <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="checkbox"
                checked={Boolean(fo[key])}
                onChange={(e) => setFo({ ...fo, [key]: e.target.checked })}
              />
              {label}
            </label>
          ))}
          <div className="win98-applet-row">
            <label>Default Explorer View:</label>
            <select
              value={fo.defaultView}
              onChange={(e) => setFo({ ...fo, defaultView: e.target.value })}
              className="win-border-inset"
              style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
            >
              <option value="grid">Large Icons</option>
              <option value="list">List Details</option>
            </select>
          </div>
          <div className="win98-applet-row">
            <label>Default Sort Order:</label>
            <select
              value={fo.defaultSort}
              onChange={(e) => setFo({ ...fo, defaultSort: e.target.value })}
              className="win-border-inset"
              style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
            >
              <option value="name">By Name</option>
              <option value="type">By Type</option>
            </select>
          </div>
        </fieldset>
      </div>

      <div className="win98-applet-footer">
        <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { resetSection('folderOptions'); onBack?.(); }}>Reset</button>
        <div className="win98-applet-footer-right">
          <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { handleApply(); onBack?.(); }}>OK</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={onBack}>Cancel</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={handleApply}>Apply</button>
        </div>
      </div>
    </div>
  );
};
