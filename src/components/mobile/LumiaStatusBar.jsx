import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, BatteryCharging, Battery, Plane } from 'lucide-react';
import { useLumiaStore } from '../../system/mobile/lumiaStore';
import { useSettingsStore } from '../../system/settings/settingsStore';

export const LumiaStatusBar = ({ time }) => {
  const airplaneMode = useLumiaStore((s) => Boolean(s.prefs?.airplaneMode));
  const format24h = useSettingsStore((s) => Boolean(s.settings.dateTime?.format24h));
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [battery, setBattery] = useState({
    supported: false,
    level: null,
    charging: false,
  });

  useEffect(() => {
    const syncOnlineStatus = () => {
      if (typeof navigator !== 'undefined') {
        setIsOnline(Boolean(navigator.onLine));
      }
    };
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    syncOnlineStatus();
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('focus', syncOnlineStatus);
    document.addEventListener('visibilitychange', syncOnlineStatus);

    const conn = typeof navigator !== 'undefined'
      ? navigator.connection || navigator.mozConnection || navigator.webkitConnection
      : null;
    if (conn && typeof conn.addEventListener === 'function') {
      conn.addEventListener('change', syncOnlineStatus);
    }

    const intervalId = setInterval(syncOnlineStatus, 3000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('focus', syncOnlineStatus);
      document.removeEventListener('visibilitychange', syncOnlineStatus);
      if (conn && typeof conn.removeEventListener === 'function') {
        conn.removeEventListener('change', syncOnlineStatus);
      }
      clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.getBattery) return undefined;
    let battRef = null;
    const syncBattery = () => {
      if (!battRef) return;
      setBattery({
        supported: true,
        level: Math.round(battRef.level * 100),
        charging: Boolean(battRef.charging),
      });
    };
    navigator
      .getBattery()
      .then((batt) => {
        battRef = batt;
        syncBattery();
        batt.addEventListener('levelchange', syncBattery);
        batt.addEventListener('chargingchange', syncBattery);
      })
      .catch(() => {
        // Battery API unavailable
      });

    return () => {
      if (battRef) {
        battRef.removeEventListener('levelchange', syncBattery);
        battRef.removeEventListener('chargingchange', syncBattery);
      }
    };
  }, []);

  const formattedTime = time
    ? time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: !format24h })
    : '';

  return (
    <header className="lumia-status-bar" aria-label="Device status bar">
      <div className="lumia-status-left">
        {airplaneMode ? (
          <span className="lumia-status-pill" title="Airplane Mode">
            <Plane size={13} />
            <span>Airplane</span>
          </span>
        ) : (
          <span
            className="lumia-status-pill"
            title={isOnline ? 'Wi-Fi connected' : 'Offline'}
            aria-label={isOnline ? 'Wi-Fi connected' : 'Offline'}
          >
            {isOnline ? <Wifi size={13} /> : <WifiOff size={13} />}
          </span>
        )}
      </div>
      <div className="lumia-status-right">
        {battery.supported && battery.level !== null && (
          <span
            className="lumia-status-pill"
            title={`Battery ${battery.level}%${battery.charging ? ' (Charging)' : ''}`}
          >
            {battery.charging ? <BatteryCharging size={14} /> : <Battery size={14} />}
            <span>{battery.level}%</span>
          </span>
        )}
        <span style={{ fontWeight: 500 }}>{formattedTime}</span>
      </div>
    </header>
  );
};
