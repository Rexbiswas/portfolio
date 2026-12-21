import React, { useState } from 'react';
import { useStore, retroConfirm, notify } from '../../../store';
import { useSettingsStore } from '../../../system/settings/settingsStore';
import { playSystemSound } from '../../../system/settings/soundEffects';

export const RecycleBinPropertiesApplet = ({ onBack }) => {
  const { recycleBin, emptyRecycleBin, restoreFromRecycleBin } = useStore();
  const { settings, updateSection, resetSection } = useSettingsStore();
  const [rb, setRb] = useState(settings.recycleBin);

  const handleApply = () => {
    updateSection('recycleBin', rb);
    updateSection('folderOptions', { confirmDelete: rb.confirmDelete });
    notify({ type: 'success', title: 'Recycle Bin Properties', message: 'Recycle Bin settings updated.' });
  };

  const handleEmpty = () => {
    if (recycleBin.length === 0) return;
    retroConfirm({
      title: 'Confirm Empty Recycle Bin',
      message: `Permanently delete ${recycleBin.length} item(s) in the Recycle Bin?`,
      iconType: 'warning',
      confirmText: 'Yes',
      cancelText: 'No',
      onConfirm: () => {
        emptyRecycleBin();
        playSystemSound('recycleEmpty');
        notify({ type: 'info', title: 'Recycle Bin', message: 'Recycle Bin emptied.' });
      },
    });
  };

  return (
    <div className="win98-applet">
      <div className="win98-applet-content win-border-inset">
        <fieldset className="win98-applet-fieldset">
          <legend>Recycle Bin Configuration</legend>
          <div><strong>Current Items:</strong> {recycleBin.length} item(s)</div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <input
              type="checkbox"
              checked={rb.confirmDelete}
              onChange={(e) => setRb({ ...rb, confirmDelete: e.target.checked })}
            />
            Display delete confirmation dialog
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <input
              type="checkbox"
              checked={rb.bypassRecycleBin}
              onChange={(e) => setRb({ ...rb, bypassRecycleBin: e.target.checked })}
            />
            Do not move files to the Recycle Bin (remove immediately)
          </label>
          <div className="win98-applet-row">
            <label>Maximum Simulated Storage ({rb.maxStorageMB} MB):</label>
            <input
              type="range"
              min={50}
              max={2000}
              step={50}
              value={rb.maxStorageMB}
              onChange={(e) => setRb({ ...rb, maxStorageMB: Number(e.target.value) })}
            />
          </div>
          <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
            <button type="button" className="win-border-outset win98-cp-btn" onClick={handleEmpty} disabled={recycleBin.length === 0}>
              Empty Recycle Bin
            </button>
            <button
              type="button"
              className="win-border-outset win98-cp-btn"
              disabled={recycleBin.length === 0}
              onClick={() => {
                recycleBin.forEach((item) => restoreFromRecycleBin(item.id));
                notify({ type: 'success', title: 'Recycle Bin', message: 'Restored all items.' });
              }}
            >
              Restore All Items
            </button>
          </div>
        </fieldset>
      </div>

      <div className="win98-applet-footer">
        <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { resetSection('recycleBin'); onBack?.(); }}>Reset</button>
        <div className="win98-applet-footer-right">
          <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { handleApply(); onBack?.(); }}>OK</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={onBack}>Cancel</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={handleApply}>Apply</button>
        </div>
      </div>
    </div>
  );
};
