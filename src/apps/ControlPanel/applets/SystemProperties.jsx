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
          <fieldset className="win98-applet-fieldset">
            <legend>System</legend>
            <div><strong>OS:</strong> Rishi Portfolio OS (Windows 98 SE Simulation)</div>
            <div><strong>Build:</strong> Phase 2.4 (React 19 + Vite 6)</div>
            <div><strong>Registered To:</strong> {settings.user.displayName} ({settings.user.role})</div>
            <div><strong>Computer Name:</strong> {settings.user.computerName}</div>
            <div><strong>Browser Platform:</strong> {navigator.platform || 'Web'}</div>
            <div><strong>User Agent:</strong> <span style={{ fontSize: '10px', color: '#444' }}>{navigator.userAgent}</span></div>
          </fieldset>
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
