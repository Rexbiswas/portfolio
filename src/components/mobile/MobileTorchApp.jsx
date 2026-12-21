import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Flashlight } from 'lucide-react';

export const MobileTorchApp = () => {
  const [isOn, setIsOn] = useState(false);
  const [sosMode, setSosMode] = useState(false);
  const [modeLabel, setModeLabel] = useState('Standby');
  const [error, setError] = useState('');
  const [screenFlash, setScreenFlash] = useState(false);
  const trackRef = useRef(null);
  const sosTimerRef = useRef(null);

  const stopHardwareTrack = useCallback(() => {
    if (sosTimerRef.current) {
      clearInterval(sosTimerRef.current);
      sosTimerRef.current = null;
    }
    if (trackRef.current) {
      try {
        trackRef.current.applyConstraints({ advanced: [{ torch: false }] }).catch(() => {});
        trackRef.current.stop();
      } catch {
        // Ignore cleanup errors
      }
      trackRef.current = null;
    }
    setScreenFlash(false);
  }, []);

  useEffect(() => {
    return () => {
      stopHardwareTrack();
    };
  }, [stopHardwareTrack]);

  const applyTorchState = async (enable) => {
    setError('');
    if (!enable) {
      stopHardwareTrack();
      setIsOn(false);
      setSosMode(false);
      setModeLabel('Off');
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
        });
        const track = stream.getVideoTracks()[0];
        const caps = track?.getCapabilities?.();
        if (track && caps && 'torch' in caps && caps.torch) {
          await track.applyConstraints({ advanced: [{ torch: true }] });
          trackRef.current = track;
          setIsOn(true);
          setScreenFlash(false);
          setModeLabel('Hardware LED Torch Active');
          return;
        }
        track?.stop();
      } catch (err) {
        setError(
          err?.name === 'NotAllowedError'
            ? 'Camera permission denied — using Screen Flashlight mode.'
            : 'Hardware LED torch unavailable on this device — using Screen Flashlight mode.'
        );
      }
    } else {
      setError('Camera Torch API unavailable — using Screen Flashlight mode.');
    }

    setIsOn(true);
    setScreenFlash(true);
    setModeLabel('Screen Flashlight Active');
  };

  useEffect(() => {
    if (sosTimerRef.current) {
      clearInterval(sosTimerRef.current);
      sosTimerRef.current = null;
    }
    if (!isOn || !sosMode) return undefined;

    let pulse = true;
    sosTimerRef.current = setInterval(() => {
      pulse = !pulse;
      if (trackRef.current) {
        trackRef.current.applyConstraints({ advanced: [{ torch: pulse }] }).catch(() => {});
      } else {
        setScreenFlash(pulse);
      }
    }, 350);

    return () => {
      if (sosTimerRef.current) {
        clearInterval(sosTimerRef.current);
        sosTimerRef.current = null;
      }
    };
  }, [isOn, sosMode]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        minHeight: '100%',
        padding: 4,
        backgroundColor: screenFlash ? '#ffffff' : 'transparent',
        color: screenFlash ? '#111111' : 'inherit',
        transition: 'background-color 0.15s ease',
      }}
    >
      <div className="lumia-card" style={{ textAlign: 'center', padding: '24px 16px' }}>
        <div
          style={{
            width: 72,
            height: 72,
            margin: '0 auto 12px',
            backgroundColor: isOn ? '#d97706' : 'var(--lumia-surface-alt)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Flashlight size={36} />
        </div>
        <div className="lumia-app-kicker">{modeLabel}</div>
        <div style={{ fontSize: 24, fontWeight: 300, margin: '6px 0 14px' }}>
          {isOn ? (sosMode ? 'SOS Strobe On' : 'Torch On') : 'Torch Off'}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`lumia-metro-btn ${isOn ? '' : 'primary'}`}
            style={{ minWidth: 120, minHeight: 44 }}
            onClick={() => applyTorchState(!isOn)}
          >
            {isOn ? 'Turn Off' : 'Turn On'}
          </button>
          <button
            type="button"
            className={`lumia-metro-btn ${sosMode ? 'primary' : ''}`}
            style={{ minHeight: 44 }}
            disabled={!isOn}
            onClick={() => setSosMode((p) => !p)}
          >
            {sosMode ? 'SOS: ON' : 'SOS Strobe'}
          </button>
        </div>
      </div>

      {error && (
        <div className="lumia-card" style={{ borderLeftColor: '#d97706', fontSize: 12 }}>
          {error}
        </div>
      )}

      <div className="lumia-card" style={{ fontSize: 12, color: 'var(--lumia-text-muted)' }}>
        Uses the browser MediaDevices Torch API on supported mobile phones (Chrome on Android) and falls back to full-screen light when hardware LED control is unavailable.
      </div>
    </div>
  );
};
