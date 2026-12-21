import React, { useState } from 'react';
import { useSettingsStore } from '../../../system/settings/settingsStore';
import { notify } from '../../../store';

export const AccessibilityPropertiesApplet = ({ onBack }) => {
  const { settings, updateSection, resetSection } = useSettingsStore();
  const [a11y, setA11y] = useState(settings.accessibility);

  const handleApply = () => {
    updateSection('accessibility', a11y);
    notify({ type: 'success', title: 'Accessibility Options', message: 'Accessibility preferences applied.' });
  };

  return (
    <div className="win98-applet">
      <div className="win98-applet-content win-border-inset">
        <fieldset className="win98-applet-fieldset">
          <legend>Visual &amp; Motion Accessibility</legend>
          {[
            ['highContrast', 'Use High Contrast Windows 98 theme'],
            ['largeFont', 'Increase OS UI font size'],
            ['largeIcons', 'Use larger Desktop icons (64px)'],
            ['reducedMotion', 'Reduce animations and window transitions'],
            ['enhancedFocus', 'Show enhanced high-visibility focus indicators'],
            ['keyboardOnlyHints', 'Show keyboard shortcut hints in menus'],
          ].map(([key, label]) => (
            <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="checkbox"
                checked={Boolean(a11y[key])}
                onChange={(e) => setA11y({ ...a11y, [key]: e.target.checked })}
              />
              {label}
            </label>
          ))}
        </fieldset>
      </div>

      <div className="win98-applet-footer">
        <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { resetSection('accessibility'); onBack?.(); }}>Reset</button>
        <div className="win98-applet-footer-right">
          <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { handleApply(); onBack?.(); }}>OK</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={onBack}>Cancel</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={handleApply}>Apply</button>
        </div>
      </div>
    </div>
  );
};
