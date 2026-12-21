import React, { useState, useRef } from 'react';
import { useStore, notify } from '../../../store';
import { useSettingsStore } from '../../../system/settings/settingsStore';
import { BUILT_IN_THEMES } from '../../../system/settings/themeManager';

const PRESET_COLORS = [
  { name: 'Classic Teal', value: '#008080' },
  { name: 'Slate Blue', value: '#2d5573' },
  { name: 'Charcoal Grey', value: '#333333' },
  { name: 'Midnight', value: '#121826' },
];

export const DisplayPropertiesApplet = ({ onBack, onPreviewScreenSaver }) => {
  const {
    wallpaperType,
    wallpaperColor,
    wallpaperImage,
    wallpaperImageMode,
    setWallpaperSettings,
  } = useStore();
  const { settings, updateSection, resetSection } = useSettingsStore();

  const [tab, setTab] = useState('background');

  // Pending Background state
  const [wpType, setWpType] = useState(wallpaperType);
  const [wpColor, setWpColor] = useState(wallpaperColor);
  const [wpImage, setWpImage] = useState(wallpaperImage);
  const [wpMode, setWpMode] = useState(wallpaperImageMode);

  // Pending Screen Saver, Appearance, Settings
  const [ss, setSs] = useState(settings.screenSaver);
  const [app, setApp] = useState(settings.appearance);
  const [disp, setDisp] = useState(settings.display);

  const fileInputRef = useRef(null);

  const handleApply = () => {
    setWallpaperSettings({
      wallpaperType: wpType,
      wallpaperColor: wpColor,
      wallpaperImage: wpImage,
      wallpaperImageMode: wpMode,
    });
    updateSection('screenSaver', ss);
    updateSection('appearance', app);
    updateSection('display', disp);
    notify({ type: 'success', title: 'Display Properties', message: 'Display settings applied.' });
  };

  const handleOk = () => {
    handleApply();
    onBack?.();
  };

  const handleCancel = () => {
    setWpType(wallpaperType);
    setWpColor(wallpaperColor);
    setWpImage(wallpaperImage);
    setWpMode(wallpaperImageMode);
    setSs(settings.screenSaver);
    setApp(settings.appearance);
    setDisp(settings.display);
    onBack?.();
  };

  const handleReset = () => {
    resetSection('screenSaver');
    resetSection('appearance');
    resetSection('display');
    useStore.getState().resetWallpaperSettings();
    setWpType('image');
    setWpColor('#008080');
    setWpImage('/wallpaper.jpg');
    setWpMode('stretch');
    notify({ type: 'info', title: 'Display Properties', message: 'Restored Display defaults.' });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result) {
        setWpImage(ev.target.result);
        setWpType('image');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="win98-applet">
      <div className="win98-applet-tabs">
        {['background', 'screenSaver', 'appearance', 'settings'].map((t) => (
          <button
            key={t}
            type="button"
            className={`win98-applet-tab ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t === 'background'
              ? 'Background'
              : t === 'screenSaver'
                ? 'Screen Saver'
                : t === 'appearance'
                  ? 'Appearance'
                  : 'Settings'}
          </button>
        ))}
      </div>

      <div className="win98-applet-content win-border-inset">
        {tab === 'background' && (
          <>
            <div
              className="win-border-inset"
              style={{
                height: '95px',
                backgroundColor: wpColor,
                backgroundImage: wpType === 'image' ? `url(${wpImage})` : 'none',
                backgroundSize: wpMode === 'stretch' ? 'cover' : wpMode === 'tile' ? '48px 48px' : 'contain',
                backgroundRepeat: wpMode === 'tile' ? 'repeat' : 'no-repeat',
                backgroundPosition: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span style={{ background: 'rgba(0,0,0,0.55)', color: '#fff', padding: '2px 8px', fontSize: '10px' }}>
                Wallpaper Preview
              </span>
            </div>

            <fieldset className="win98-applet-fieldset">
              <legend>Wallpaper</legend>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="win-border-outset win98-cp-btn"
                  onClick={() => { setWpType('image'); setWpImage('/wallpaper.jpg'); }}
                >
                  Bliss Classic
                </button>
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    className="win-border-outset win98-cp-btn"
                    onClick={() => { setWpType('color'); setWpColor(c.value); }}
                  >
                    {c.name}
                  </button>
                ))}
                <button
                  type="button"
                  className="win-border-outset win98-cp-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Browse Image...
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
              </div>
              <div className="win98-applet-row">
                <label>Positioning:</label>
                <select
                  value={wpMode}
                  onChange={(e) => setWpMode(e.target.value)}
                  className="win-border-inset"
                  style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
                >
                  <option value="stretch">Stretch</option>
                  <option value="tile">Tile</option>
                  <option value="center">Center</option>
                </select>
              </div>
              <div className="win98-applet-row">
                <label>Solid Color:</label>
                <input type="color" value={wpColor} onChange={(e) => { setWpType('color'); setWpColor(e.target.value); }} />
              </div>
            </fieldset>
          </>
        )}

        {tab === 'screenSaver' && (
          <fieldset className="win98-applet-fieldset">
            <legend>Screen Saver</legend>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="checkbox"
                checked={ss.enabled}
                onChange={(e) => setSs({ ...ss, enabled: e.target.checked })}
              />
              Enable Idle Screen Saver
            </label>
            <div className="win98-applet-row">
              <label>Screen Saver:</label>
              <select
                value={ss.type}
                onChange={(e) => setSs({ ...ss, type: e.target.value })}
                className="win-border-inset"
                style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
              >
                <option value="none">(None)</option>
                <option value="blank">Blank Screen</option>
                <option value="starfield">Flying Stars</option>
                <option value="marquee">Scrolling Marquee</option>
              </select>
            </div>
            <div className="win98-applet-row">
              <label>Wait (minutes):</label>
              <input
                type="number"
                min={1}
                max={60}
                value={ss.idleMinutes}
                onChange={(e) => setSs({ ...ss, idleMinutes: Math.max(1, Number(e.target.value) || 1) })}
                className="win-border-inset"
                style={{ width: '70px', padding: '2px 4px', background: '#fff', color: '#000' }}
              />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="checkbox"
                checked={ss.passwordProtected}
                onChange={(e) => setSs({ ...ss, passwordProtected: e.target.checked })}
              />
              Password protected (locks simulated session on resume)
            </label>
            <button
              type="button"
              className="win-border-outset win98-cp-btn"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => onPreviewScreenSaver?.(ss.type)}
            >
              Preview Screen Saver
            </button>
          </fieldset>
        )}

        {tab === 'appearance' && (
          <fieldset className="win98-applet-fieldset">
            <legend>Colors &amp; Typography</legend>
            <div className="win98-applet-row">
              <label>Preset Scheme:</label>
              <select
                onChange={(e) => {
                  const t = BUILT_IN_THEMES[e.target.value];
                  if (t) setApp({ ...app, ...t.appearance });
                }}
                className="win-border-inset"
                style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
              >
                <option value="">-- Choose Preset --</option>
                {Object.values(BUILT_IN_THEMES).map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div className="win98-applet-row">
              <label>Window Background:</label>
              <input type="color" value={app.winBg} onChange={(e) => setApp({ ...app, winBg: e.target.value })} />
            </div>
            <div className="win98-applet-row">
              <label>Text Color:</label>
              <input type="color" value={app.winText} onChange={(e) => setApp({ ...app, winText: e.target.value })} />
            </div>
            <div className="win98-applet-row">
              <label>Font Size (px):</label>
              <input
                type="number"
                min={10}
                max={16}
                value={app.fontSize}
                onChange={(e) => setApp({ ...app, fontSize: Number(e.target.value) || 11 })}
                className="win-border-inset"
                style={{ width: '65px', padding: '2px 4px', background: '#fff', color: '#000' }}
              />
            </div>
          </fieldset>
        )}

        {tab === 'settings' && (
          <fieldset className="win98-applet-fieldset">
            <legend>Simulated Display Adapter</legend>
            <div className="win98-applet-row">
              <label>Simulated Resolution:</label>
              <select
                value={disp.resolution}
                onChange={(e) => setDisp({ ...disp, resolution: e.target.value })}
                className="win-border-inset"
                style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
              >
                <option value="native">Native Viewport ({window.innerWidth} x {window.innerHeight})</option>
                <option value="1280x720">1280 x 720 (Simulated)</option>
                <option value="1024x768">1024 x 768 (Simulated)</option>
                <option value="800x600">800 x 600 (Simulated)</option>
              </select>
            </div>
            <div className="win98-applet-row">
              <label>Color Depth:</label>
              <select
                value={disp.colorDepth}
                onChange={(e) => setDisp({ ...disp, colorDepth: e.target.value })}
                className="win-border-inset"
                style={{ padding: '2px 4px', background: '#fff', color: '#000' }}
              >
                <option value="32bit">True Color (32 bit)</option>
                <option value="16bit">High Color (16 bit)</option>
                <option value="256color">256 Colors (Retro Filter)</option>
              </select>
            </div>
            <div style={{ fontSize: '10px', color: '#444' }}>
              Note: Browser security prevents changing physical monitor hardware resolution; presets simulate retro color depth and viewport scaling.
            </div>
          </fieldset>
        )}
      </div>

      <div className="win98-applet-footer">
        <button type="button" className="win-border-outset win98-cp-btn" onClick={handleReset}>
          Reset Defaults
        </button>
        <div className="win98-applet-footer-right">
          <button type="button" className="win-border-outset win98-cp-btn" onClick={handleOk}>OK</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={handleCancel}>Cancel</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={handleApply}>Apply</button>
        </div>
      </div>
    </div>
  );
};
