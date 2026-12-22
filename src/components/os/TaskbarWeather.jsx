import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sun, Moon, Cloud, CloudRain, CloudSnow, CloudLightning, CloudFog, MapPin, X } from 'lucide-react';
import { useStore } from '../../store';
import { DEFAULT_WEATHER_COORDS, readCachedWeather, fetchLiveWeather, getExactGpsCoords, resolveLocationName } from '../../services/weatherService';

function WeatherGlyph({ kind, size = 15 }) {
  switch (kind) {
    case 'sun':
      return <Sun size={size} color="#f59e0b" fill="#f59e0b" />;
    case 'moon':
      return <Moon size={size} color="#f59e0b" fill="#f59e0b" />;
    case 'rain':
      return <CloudRain size={size} color="#2563eb" />;
    case 'snow':
      return <CloudSnow size={size} color="#38bdf8" />;
    case 'storm':
      return <CloudLightning size={size} color="#eab308" />;
    case 'fog':
      return <CloudFog size={size} color="#64748b" />;
    default:
      return <Cloud size={size} color="#64748b" />;
  }
}

export const TaskbarWeather = () => {
  const notifications = useStore((s) => s.notifications || []);
  const [coords, setCoords] = useState(DEFAULT_WEATHER_COORDS);
  const [weather, setWeather] = useState(() => readCachedWeather());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [openPopup, setOpenPopup] = useState(false);
  const [showMapWindow, setShowMapWindow] = useState(false);
  const [gpsMeta, setGpsMeta] = useState(null);
  const watchIdRef = useRef(null);

  const loadWeather = useCallback(
    async (targetCoords = coords, force = false) => {
      setLoading(true);
      setError(null);
      try {
        const nextWeather = await fetchLiveWeather(targetCoords, force);
        setWeather(nextWeather);
      } catch {
        setError('Offline / weather unavailable');
      } finally {
        setLoading(false);
      }
    },
    [coords]
  );

  useEffect(() => {
    loadWeather(coords, false);
    const interval = setInterval(() => {
      loadWeather(coords, true);
    }, 60 * 1000);
    return () => clearInterval(interval);
  }, [coords, loadWeather]);

  useEffect(() => {
    if (!showMapWindow && watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [showMapWindow]);

  const handleUseMyLocation = async () => {
    setLoading(true);
    setError(null);
    setShowMapWindow(true);
    try {
      const next = await getExactGpsCoords();
      setCoords(next);
      setGpsMeta({ lat: next.lat, lon: next.lon, updatedAt: Date.now() });
      await loadWeather(next, true);

      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        if (watchIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchIdRef.current);
        }
        watchIdRef.current = navigator.geolocation.watchPosition(
          async (pos) => {
            const lat = Number(pos.coords.latitude.toFixed(4));
            const lon = Number(pos.coords.longitude.toFixed(4));
            const accuracy = pos.coords.accuracy ? Math.round(pos.coords.accuracy) : null;
            setGpsMeta({ lat, lon, accuracy, updatedAt: Date.now() });
            setCoords((prev) => {
              if (Math.abs(prev.lat - lat) < 0.0005 && Math.abs(prev.lon - lon) < 0.0005) {
                return prev;
              }
              resolveLocationName(lat, lon).then((label) => {
                const updated = { lat, lon, label };
                setCoords(updated);
                loadWeather(updated, true);
              });
              return prev;
            });
          },
          () => {
            // Keep last known coordinates if watch fails transiently
          },
          { enableHighAccuracy: true, maximumAge: 15000, timeout: 10000 }
        );
      }
    } catch (err) {
      setLoading(false);
      setError(err?.message === 'Geolocation unsupported' ? 'Geolocation unsupported' : 'Location permission denied');
    }
  };

  const unreadCount = notifications.length;

  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
      <button
        type="button"
        className="taskbar-weather-btn win-border-inset"
        onClick={(e) => {
          e.stopPropagation();
          setOpenPopup((p) => !p);
        }}
        title={
          weather
            ? `${weather.labelLocation}: ${weather.temp}°C ${weather.condition}`
            : 'Live Weather'
        }
      >
        <span className="taskbar-weather-icon-wrap">
          <WeatherGlyph kind={weather?.kind || 'moon'} size={15} />
          {unreadCount > 0 && (
            <span className="taskbar-weather-badge">{unreadCount}</span>
          )}
        </span>
        <span className="taskbar-weather-text">
          {weather ? `${weather.temp}°C ${weather.condition}` : loading ? 'Loading...' : 'Weather'}
        </span>
      </button>

      {openPopup && (
        <div
          className="win-border-outset taskbar-weather-popup"
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <strong style={{ fontSize: 11 }}>{weather?.labelLocation || coords.label}</strong>
          </div>
          {weather ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <WeatherGlyph kind={weather.kind} size={26} />
              <div>
                <div style={{ fontSize: 16, fontWeight: 'bold' }}>{weather.temp}°C</div>
                <div style={{ fontSize: 11 }}>
                  {weather.condition}
                  {weather.wind !== null ? ` · Wind ${weather.wind} km/h` : ''}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 11, marginBottom: 8 }}>
              {error || 'Fetching live weather...'}
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10, color: '#444' }}>
            <span>
              {weather?.fetchedAt
                ? `Updated ${new Date(weather.fetchedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
                : error || ''}
            </span>
            <button
              type="button"
              className="win-border-outset"
              style={{ padding: '1px 6px', fontSize: 10, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 3 }}
              onClick={handleUseMyLocation}
              disabled={loading}
            >
              <MapPin size={10} /> {loading ? 'Locating...' : 'My Location'}
            </button>
          </div>
        </div>
      )}

      {showMapWindow && (
        <div
          className="win-border-outset"
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            right: 12,
            bottom: 38,
            width: 340,
            maxWidth: 'calc(100vw - 24px)',
            background: '#d4d0c8',
            color: '#000',
            zIndex: 9999,
            padding: 2,
            fontFamily: '"MS Sans Serif", Tahoma, sans-serif',
          }}
        >
          <div
            style={{
              background: 'linear-gradient(90deg, #000080, #1084d0)',
              color: '#fff',
              padding: '3px 6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 11,
              fontWeight: 'bold',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <MapPin size={12} />
              GPS Map — {weather?.labelLocation || coords.label}
            </span>
            <button
              type="button"
              className="win-border-outset"
              onClick={() => setShowMapWindow(false)}
              aria-label="Close GPS Map"
              style={{
                width: 16,
                height: 14,
                padding: 0,
                background: '#d4d0c8',
                color: '#000',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={10} />
            </button>
          </div>

          <div style={{ padding: 6, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11 }}>
              <span style={{ fontWeight: 'bold' }}>{weather?.labelLocation || coords.label}</span>
              <span style={{ fontSize: 10, color: '#006400', fontWeight: 'bold' }}>
                {loading ? 'Locating...' : '● Live GPS'}
              </span>
            </div>

            {error && (
              <div className="win-border-inset" style={{ background: '#fff4e5', padding: '4px 6px', fontSize: 10, color: '#8b0000' }}>
                {error}
              </div>
            )}

            <div className="win-border-inset" style={{ width: '100%', height: 210, background: '#fff', overflow: 'hidden' }}>
              <iframe
                title="Live GPS Map"
                width="100%"
                height="100%"
                style={{ border: 0, display: 'block' }}
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${(coords.lon - 0.015).toFixed(4)},${(coords.lat - 0.015).toFixed(4)},${(coords.lon + 0.015).toFixed(4)},${(coords.lat + 0.015).toFixed(4)}&layer=mapnik&marker=${coords.lat},${coords.lon}`}
              />
            </div>

            <div className="win-border-inset" style={{ padding: '3px 6px', fontSize: 10, background: '#d4d0c8', display: 'flex', justifyContent: 'space-between', gap: 6 }}>
              <span>Lat: {gpsMeta?.lat ?? coords.lat}°, Lon: {gpsMeta?.lon ?? coords.lon}°</span>
              <span>{weather ? `${weather.temp}°C ${weather.condition}` : ''}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
