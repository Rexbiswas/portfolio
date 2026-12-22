import React, { useState } from 'react';
import { useSettingsStore } from '../../../system/settings/settingsStore';
import { notify } from '../../../store';
import { Win98Select } from '../../../components/os/Win98Select';

const Win98MouseSvg = ({ primary = 'left' }) => {
  const isLeft = primary === 'left';
  return (
    <svg width="86" height="68" viewBox="0 0 86 68" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ shapeRendering: 'crispEdges' }}>
      {/* Cord */}
      <path d="M22 18C18 11 22 4 29 3" stroke="#000000" strokeWidth="2" />
      <path d="M22 18C18 11 22 4 29 3" stroke="#ffffff" strokeWidth="1" />
      {/* Mouse shadow */}
      <ellipse cx="45" cy="41" rx="28" ry="20" fill="#808080" />
      {/* Mouse body */}
      <path
        d="M17 31C17 20 28 14 43 14C58 14 69 22 69 36C69 49 58 57 43 57C28 57 17 47 17 31Z"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth="1.5"
      />
      {/* Left button */}
      <path
        d="M18 30C18 21 27 15 41 15V31H18V30Z"
        fill={isLeft ? '#000080' : '#dcdcdc'}
        stroke="#000000"
        strokeWidth="1"
      />
      {/* Right button */}
      <path
        d="M42 15C55 15 65 21 67 31H42V15Z"
        fill={!isLeft ? '#000080' : '#dcdcdc'}
        stroke="#000000"
        strokeWidth="1"
      />
      {/* Bottom shading */}
      <path d="M20 42C24 51 35 55 47 55C57 55 64 50 67 43" stroke="#c0c0c0" strokeWidth="2" />
    </svg>
  );
};

const JackInBoxSvg = ({ open }) => (
  <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ shapeRendering: 'crispEdges' }}>
    {open ? (
      <>
        {/* Popped spring & clown head */}
        <path d="M18 19L15 16L21 14L16 11L18 9" stroke="#404040" strokeWidth="1.5" />
        <circle cx="18" cy="7" r="4" fill="#ffd700" stroke="#000000" strokeWidth="1" />
        <rect x="16" y="6" width="1" height="1" fill="#000000" />
        <rect x="19" y="6" width="1" height="1" fill="#000000" />
        <rect x="17" y="8" width="2" height="1" fill="#ff0000" />
        {/* Open lid */}
        <polygon points="8,19 14,13 24,13 18,19" fill="#d80073" stroke="#000000" strokeWidth="1" />
      </>
    ) : (
      /* Closed lid */
      <polygon points="10,20 15,16 27,16 22,20" fill="#d80073" stroke="#000000" strokeWidth="1" />
    )}
    {/* Box body */}
    <rect x="10" y="20" width="12" height="11" fill="#c000c0" stroke="#000000" strokeWidth="1" />
    <polygon points="22,20 27,16 27,27 22,31" fill="#800080" stroke="#000000" strokeWidth="1" />
    {/* Crank */}
    <line x1="27" y1="22" x2="31" y2="22" stroke="#000000" strokeWidth="1.5" />
    <rect x="30" y="19" width="2" height="3" fill="#ff0000" />
  </svg>
);

export const MousePropertiesApplet = ({ onBack }) => {
  const { settings, updateSection, resetSection } = useSettingsStore();
  const [mouse, setMouse] = useState(settings.mouse);
  const [activeTab, setActiveTab] = useState('buttons');
  const [testOpen, setTestOpen] = useState(false);

  const handleApply = () => {
    updateSection('mouse', mouse);
    updateSection('windowPrefs', { openMode: mouse.singleClickOpen ? 'single' : 'double' });
    notify({ type: 'success', title: 'Mouse Properties', message: 'Mouse settings applied.' });
  };

  const isRightHanded = mouse.primaryButton === 'left';

  return (
    <div className="win98-applet win98-prop-sheet-wrap">
      <div className="win98-prop-sheet">
        <div className="win98-prop-tabs" role="tablist" aria-label="Mouse Properties Tabs">
          {[
            { id: 'buttons', label: 'Buttons' },
            { id: 'pointers', label: 'Pointers' },
            { id: 'motion', label: 'Motion' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`win98-prop-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="win98-prop-panel" role="tabpanel">
          {activeTab === 'buttons' && (
            <>
              <fieldset className="win98-applet-fieldset">
                <legend>Button configuration</legend>
                <div style={{ display: 'flex', gap: '20px', padding: '2px 4px' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="primaryButton"
                      checked={isRightHanded}
                      onChange={() => setMouse({ ...mouse, primaryButton: 'left' })}
                    />
                    <span>Right-handed</span>
                  </label>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="primaryButton"
                      checked={!isRightHanded}
                      onChange={() => setMouse({ ...mouse, primaryButton: 'right' })}
                    />
                    <span>Left-handed</span>
                  </label>
                </div>

                <div className="win98-mouse-diagram-row">
                  <div className="win98-mouse-col">
                    <div style={{ fontWeight: 'bold', marginBottom: 2 }}>Left Button:</div>
                    <div>- {isRightHanded ? 'Normal Select' : 'Context Menu'}</div>
                    <div>- {isRightHanded ? 'Normal Drag' : 'Special Drag'}</div>
                  </div>
                  <Win98MouseSvg primary={mouse.primaryButton} />
                  <div className="win98-mouse-col">
                    <div style={{ fontWeight: 'bold', marginBottom: 2 }}>Right Button:</div>
                    <div>- {isRightHanded ? 'Context Menu' : 'Normal Select'}</div>
                    <div>- {isRightHanded ? 'Special Drag' : 'Normal Drag'}</div>
                  </div>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: 4 }}>
                  <input
                    type="checkbox"
                    checked={mouse.singleClickOpen}
                    onChange={(e) => setMouse({ ...mouse, singleClickOpen: e.target.checked })}
                  />
                  Single-click to open Desktop &amp; Explorer items
                </label>
              </fieldset>

              <fieldset className="win98-applet-fieldset">
                <legend>Double-click speed</legend>
                <div className="win98-dblclick-row">
                  <div className="win98-dblclick-slider-wrap">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>Slow</span>
                      <input
                        type="range"
                        className="win98-slider"
                        min={200}
                        max={800}
                        step={50}
                        value={mouse.doubleClickSpeed}
                        onChange={(e) => setMouse({ ...mouse, doubleClickSpeed: Number(e.target.value) })}
                        aria-label="Double-click speed"
                      />
                      <span>Fast</span>
                    </div>
                    <div style={{ fontSize: 10, color: '#444', textAlign: 'center', marginTop: 4 }}>
                      Threshold: {mouse.doubleClickSpeed} ms
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                    <span style={{ fontSize: 11 }}>Test area:</span>
                    <button
                      type="button"
                      className="win98-mouse-test-box win-border-inset"
                      onDoubleClick={() => setTestOpen((p) => !p)}
                      title="Double-click to test speed"
                    >
                      <JackInBoxSvg open={testOpen} />
                    </button>
                  </div>
                </div>
              </fieldset>
            </>
          )}

          {activeTab === 'pointers' && (
            <fieldset className="win98-applet-fieldset">
              <legend>Pointers</legend>
              <div className="win98-applet-row">
                <label htmlFor="pointer-scheme-select">Scheme:</label>
                <Win98Select
                  id="pointer-scheme-select"
                  value={mouse.pointerScheme}
                  onChange={(e) => setMouse({ ...mouse, pointerScheme: e.target.value })}
                  style={{ minWidth: 180 }}
                >
                  <option value="default">Windows Default</option>
                  <option value="large">Windows Large</option>
                  <option value="dark">Retro High Visibility</option>
                </Win98Select>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: 6 }}>
                <input
                  type="checkbox"
                  checked={mouse.pointerTrail}
                  onChange={(e) => setMouse({ ...mouse, pointerTrail: e.target.checked })}
                />
                Show simulated pointer trails
              </label>
            </fieldset>
          )}

          {activeTab === 'motion' && (
            <fieldset className="win98-applet-fieldset">
              <legend>Motion &amp; Click Summary</legend>
              <div style={{ fontSize: 11, lineHeight: 1.5 }}>
                <div><strong>Active Handedness:</strong> {isRightHanded ? 'Right-handed (Left primary)' : 'Left-handed (Right primary)'}</div>
                <div><strong>Icon Open Mode:</strong> {mouse.singleClickOpen ? 'Single-click' : 'Double-click'}</div>
                <div><strong>Double-Click Threshold:</strong> {mouse.doubleClickSpeed} ms</div>
                <div><strong>Pointer Trails:</strong> {mouse.pointerTrail ? 'Enabled' : 'Disabled'}</div>
              </div>
            </fieldset>
          )}
        </div>

        <div className="win98-applet-footer">
          <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { resetSection('mouse'); onBack?.(); }}>
            Reset
          </button>
          <div className="win98-applet-footer-right">
            <button type="button" className="win-border-outset win98-cp-btn" onClick={() => { handleApply(); onBack?.(); }}>
              OK
            </button>
            <button type="button" className="win-border-outset win98-cp-btn" onClick={onBack}>
              Cancel
            </button>
            <button type="button" className="win-border-outset win98-cp-btn" onClick={handleApply}>
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
