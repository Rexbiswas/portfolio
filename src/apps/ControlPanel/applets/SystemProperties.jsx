import React, { useState, useMemo } from 'react';
import { useStore } from '../../../store';
import { useSettingsStore } from '../../../system/settings/settingsStore';

export const SystemPropertiesApplet = ({ onBack }) => {
  const { windows, desktopFiles, recycleBin } = useStore();
  const { settings } = useSettingsStore();
  const [tab, setTab] = useState('general');

  const openWindowCount = Object.values(windows).filter((w) => w?.isOpen).length;
  const fsBytes = useMemo(() => {
    try {
      return (localStorage.getItem('portfolio_fs') || '').length + (localStorage.getItem('portfolio_desktop_files') || '').length;
    } catch {
      return 0;
    }
  }, []);

  return (
    <div className="win98-applet">
      <div className="win98-applet-tabs">
        {['general', 'deviceManager', 'hardware', 'performance'].map((t) => (
          <button key={t} type="button" className={`win98-applet-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'general' ? 'General' : t === 'deviceManager' ? 'Device Manager' : t === 'hardware' ? 'Hardware' : 'Performance'}
          </button>
        ))}
      </div>

      <div className="win98-applet-content win-border-inset">
        {tab === 'general' && (
          <div style={{ display: 'flex', gap: '18px', alignItems: 'flex-start', flexWrap: 'wrap', padding: '6px' }}>
            <svg width="112" height="96" viewBox="0 0 112 96" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ shapeRendering: 'crispEdges', flexShrink: 0 }}>
              {/* CRT Monitor */}
              <rect x="8" y="8" width="96" height="68" fill="#c0c0c0" stroke="#000000" strokeWidth="2" />
              <rect x="16" y="15" width="80" height="54" fill="#008080" stroke="#808080" strokeWidth="2" />
              {/* Windows Flag */}
              <rect x="38" y="26" width="16" height="14" fill="#ff3b1f" stroke="#000000" strokeWidth="1" />
              <rect x="57" y="26" width="16" height="14" fill="#4cb848" stroke="#000000" strokeWidth="1" />
              <rect x="38" y="43" width="16" height="14" fill="#00a2e8" stroke="#000000" strokeWidth="1" />
              <rect x="57" y="43" width="16" height="14" fill="#ffd200" stroke="#000000" strokeWidth="1" />
              {/* Stand */}
              <rect x="40" y="76" width="32" height="8" fill="#808080" stroke="#000000" strokeWidth="1" />
              <rect x="24" y="84" width="64" height="6" fill="#c0c0c0" stroke="#000000" strokeWidth="1" />
            </svg>
            <div style={{ flex: 1, minWidth: 200, display: 'flex', flexDirection: 'column', gap: '8px', lineHeight: 1.45 }}>
              <div>
                <div><strong>System:</strong></div>
                <div style={{ paddingLeft: 12 }}>Rishi Portfolio OS (Windows 98 SE Simulation)</div>
                <div style={{ paddingLeft: 12 }}>4.10.1998 (React 19 + Vite 6)</div>
              </div>
              <div>
                <div><strong>Registered to:</strong></div>
                <div style={{ paddingLeft: 12 }}>{settings.user.displayName}</div>
                <div style={{ paddingLeft: 12 }}>{settings.user.role}</div>
              </div>
              <div>
                <div><strong>Computer:</strong></div>
                <div style={{ paddingLeft: 12 }}>{settings.user.computerName}</div>
                <div style={{ paddingLeft: 12 }}>{navigator.platform || 'Web'}</div>
              </div>
            </div>
          </div>
        )}

        {tab === 'deviceManager' && (
          <fieldset className="win98-applet-fieldset">
            <legend>Simulated Device Manager</legend>
            <div>+ Display adapters: Virtual WebGL / CSS Compositor</div>
            <div>+ Sound controllers: Web Audio API Synthesizer</div>
            <div>+ Keyboards: Portfolio OS Shortcut Engine (Phase 2.3)</div>
            <div>+ Mouse: Browser Pointer Event Interface</div>
            <div>+ Network adapters: Browser Fetch / Online State Adapter</div>
            <div style={{ fontSize: '10px', color: '#555', marginTop: '4px' }}>
              Note: Devices listed above are browser-sandboxed simulations, not raw hardware drivers.
            </div>
          </fieldset>
        )}

        {tab === 'hardware' && (
          <fieldset className="win98-applet-fieldset">
            <legend>Simulated Hardware Profile</legend>
            <div>Logical CPU Threads (navigator.hardwareConcurrency): {navigator.hardwareConcurrency || 'N/A'}</div>
            <div>Simulated Display Resolution: {settings.display.resolution}</div>
            <div>Simulated Color Depth: {settings.display.colorDepth}</div>
          </fieldset>
        )}

        {tab === 'performance' && (
          <fieldset className="win98-applet-fieldset">
            <legend>Performance &amp; Storage Status</legend>
            <div>Open Application Windows: {openWindowCount}</div>
            <div>Desktop User Files: {(desktopFiles || []).length}</div>
            <div>Recycle Bin Items: {(recycleBin || []).length}</div>
            <div>Virtual Filesystem Storage Used: {(fsBytes / 1024).toFixed(2)} KB</div>
            <div>Memory Estimate: {(18 + openWindowCount * 4.5).toFixed(1)} MB (Simulated)</div>
          </fieldset>
        )}
      </div>

      <div className="win98-applet-footer">
        <span />
        <div className="win98-applet-footer-right">
          <button type="button" className="win-border-outset win98-cp-btn" onClick={onBack}>OK</button>
          <button type="button" className="win-border-outset win98-cp-btn" onClick={onBack}>Close</button>
        </div>
      </div>
    </div>
  );
};
