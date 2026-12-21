import React, { useState, useEffect, useCallback } from 'react';
import { Sun, Moon, Cloud, CloudRain, CloudSnow, CloudLightning, CloudFog, RefreshCw, MapPin } from 'lucide-react';
import { useStore } from '../../store';
import { DEFAULT_WEATHER_COORDS, readCachedWeather, fetchLiveWeather } from '../../services/weatherService';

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
    }, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [coords, loadWeather]);

  const handleUseMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setError('Geolocation unsupported');
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = {
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4)),
          label: 'Local GPS',
        };
        setCoords(next);
        loadWeather(next, true);
      },
      () => {
        setLoading(false);
        setError('Location permission denied');
      },
      { timeout: 6000 }
    );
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
            <button
              type="button"
              className="win-border-outset"
              style={{ padding: '1px 5px', fontSize: 10, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 3 }}
              onClick={() => loadWeather(coords, true)}
              disabled={loading}
            >
              <RefreshCw size={10} /> {loading ? '...' : 'Refresh'}
            </button>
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
            >
              <MapPin size={10} /> My Location
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
