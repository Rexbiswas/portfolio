import React, { useState, useEffect } from 'react';
import { notify } from '../../../store';

export const NetworkPropertiesApplet = ({ onBack }) => {
  const [online, setOnline] = useState(navigator.onLine);
  const [diagResult, setDiagResult] = useState('');

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

  const runTroubleshooter = () => {
    const msg = navigator.onLine
      ? 'Connectivity check passed: Browser reports active internet access.'
      : 'Offline detected: Browser reports no active network connection.';
    setDiagResult(msg);
    notify({ type: navigator.onLine ? 'success' : 'warning', title: 'Network Diagnostics', message: msg });
  };

  return (
    <div className="win98-applet">
      <div className="win98-applet-content win-border-inset">
        <fieldset className="win98-applet-fieldset">
          <legend>Connection Status (Browser Read-Only)</legend>
          <div><strong>Status:</strong> {online ? 'Connected (Online)' : 'Disconnected (Offline)'}</div>
          {conn?.effectiveType && <div><strong>Effective Link:</strong> {conn.effectiveType.toUpperCase()}</div>}
          {conn?.downlink !== undefined && <div><strong>Estimated Downlink:</strong> {conn.downlink} Mbps</div>}
          <div><strong>Simulated Adapter:</strong> Portfolio OS Virtual Ethernet Adapter</div>
          <div style={{ fontSize: '10px', color: '#555' }}>
            Note: Browser security restricts reading or modifying real system IP addresses or OS network adapters.
          </div>
        </fieldset>

        <fieldset className="win98-applet-fieldset">
          <legend>Troubleshooting</legend>
          <button type="button" className="win-border-outset win98-cp-btn" style={{ alignSelf: 'flex-start' }} onClick={runTroubleshooter}>
            Run Connection Check
          </button>
          {diagResult && <div style={{ color: online ? '#006400' : '#800000' }}>{diagResult}</div>}
        </fieldset>
      </div>

      <div className="win98-applet-footer">
        <span />
        <div className="win98-applet-footer-right">
          <button type="button" className="win-border-outset win98-cp-btn" onClick={onBack}>OK</button>
        </div>
      </div>
    </div>
  );
};
