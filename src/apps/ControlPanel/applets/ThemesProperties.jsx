import React, { useState } from 'react';
import { useSettingsStore } from '../../../system/settings/settingsStore';
import { BUILT_IN_THEMES } from '../../../system/settings/themeManager';
import { notify, retroPrompt } from '../../../store';

export const ThemesPropertiesApplet = ({ onBack }) => {
  const { settings, applyTheme, saveCustomTheme, resetSection } = useSettingsStore();
  const [selectedId, setSelectedId] = useState(settings.theme.activeThemeId || 'win98-classic');

  const allThemes = {
    ...BUILT_IN_THEMES,
    ...(settings.theme.customThemes || {}),
  };
  const previewTheme = allThemes[selectedId] || BUILT_IN_THEMES['win98-classic'];

  const handleSaveCustom = async () => {
    const name = await retroPrompt({
      title: 'Save Theme',
      message: 'Enter a name for your custom theme:',
      defaultValue: 'My Custom Theme',
      iconType: 'question',
    });
    if (name && name.trim()) {
      saveCustomTheme(name.trim());
      notify({ type: 'success', title: 'Desktop Themes', message: `Saved theme "${name.trim()}".` });
    }
  };

  return (
    <div className="win98-applet">
      <div className="win98-applet-content win-border-inset">
        <div className="win98-applet-row">
          <label><strong>Theme:</strong></label>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="win-border-inset"
            style={{ flex: 1, padding: '3px 6px', background: '#fff', color: '#000' }}
          >
            {Object.values(allThemes).map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={handleSaveCustom}>
            Save As...
          </button>
        </div>

        {/* Live Theme Preview */}
        <div
          className="win-border-inset"
          style={{
            height: '130px',
            backgroundColor: previewTheme.wallpaper?.color || '#008080',
            backgroundImage: previewTheme.wallpaper?.type === 'image' ? `url(${previewTheme.wallpaper.image})` : 'none',
            backgroundSize: 'cover',
            padding: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: '210px',
              background: previewTheme.appearance.winBg,
              color: previewTheme.appearance.winText,
              border: `2px solid ${previewTheme.appearance.borderDark}`,
              padding: '2px',
            }}
          >
            <div
              style={{
                background: previewTheme.appearance.activeTitleBg,
                color: previewTheme.appearance.titleTextActive,
                padding: '2px 6px',
                fontWeight: 'bold',
                fontSize: '10px',
              }}
            >
              Active Window Preview
            </div>
            <div style={{ padding: '8px', fontSize: '10px' }}>
              {previewTheme.name}
            </div>
          </div>
        </div>
      </div>

      <div className="win98-applet-footer">
        <button
          type="button"
          className="win-border-outset win98-cp-btn"
          onClick={() => {
            resetSection('theme');
            applyTheme('win98-classic');
            setSelectedId('win98-classic');
            notify({ type: 'info', title: 'Desktop Themes', message: 'Restored Windows 98 Classic theme.' });
          }}
        >
          Restore Default
        </button>
        <div className="win98-applet-footer-right">
          <button
            type="button"
            className="win-border-outset win98-cp-btn"
            onClick={() => {
              applyTheme(selectedId);
              onBack?.();
            }}
          >
            OK
          </button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={onBack}>
            Cancel
          </button>
          <button
            type="button"
            className="win-border-outset win98-cp-btn"
            onClick={() => {
              applyTheme(selectedId);
              notify({ type: 'success', title: 'Desktop Themes', message: `Applied "${previewTheme.name}".` });
            }}
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
};
