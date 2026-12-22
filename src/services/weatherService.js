const WEATHER_CACHE_KEY = 'portfolio_taskbar_weather_v1';
const CACHE_TTL_MS = 60 * 1000;
export const DEFAULT_WEATHER_COORDS = { lat: 28.6139, lon: 77.209, label: 'Delhi, IN' };

export function mapWeatherCode(code, isDay) {
  if (code === 0) return { label: 'Clear', kind: isDay ? 'sun' : 'moon' };
  if (code === 1 || code === 2) return { label: 'Partly Cloudy', kind: isDay ? 'sun' : 'moon' };
  if (code === 3) return { label: 'Cloudy', kind: 'cloud' };
  if (code === 45 || code === 48) return { label: 'Fog', kind: 'fog' };
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return { label: 'Rain', kind: 'rain' };
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { label: 'Snow', kind: 'snow' };
  if ([95, 96, 99].includes(code)) return { label: 'Storm', kind: 'storm' };
  return { label: 'Clear', kind: isDay ? 'sun' : 'moon' };
}

export async function resolveLocationName(lat, lon) {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
    );
    if (res.ok) {
      const data = await res.json();
      const locality = data.locality && data.locality !== data.city ? data.locality : '';
      const city = data.city || data.principalSubdivision || '';
      const country = data.countryCode || '';
      const parts = [locality, city, !locality && country ? country : ''].filter(Boolean);
      if (parts.length > 0) return parts.join(', ');
    }
  } catch {
    // Fallback to Nominatim
  }

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=14&addressdetails=1`
    );
    if (res.ok) {
      const data = await res.json();
      const addr = data?.address || {};
      const area = addr.suburb || addr.neighbourhood || addr.quarter || '';
      const city = addr.city || addr.town || addr.village || addr.state_district || addr.state || '';
      const country = addr.country_code ? addr.country_code.toUpperCase() : '';
      const parts = [area, city, !area && country ? country : ''].filter(Boolean);
      if (parts.length > 0) return parts.join(', ');
    }
  } catch {
    // Fallback to coordinates
  }

  return `${Number(lat).toFixed(2)}°, ${Number(lon).toFixed(2)}°`;
}

export function getExactGpsCoords() {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation unsupported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        const label = await resolveLocationName(lat, lon);
        resolve({ lat, lon, label });
      },
      (err) => {
        reject(err || new Error('Location permission denied'));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });
}

export function readCachedWeather() {
  try {
    const raw = localStorage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed.temp === 'number' ? parsed : null;
  } catch {
    return null;
  }
}

export async function fetchLiveWeather(targetCoords = DEFAULT_WEATHER_COORDS, force = false) {
  const cached = readCachedWeather();
  if (
    !force &&
    cached?.fetchedAt &&
    Date.now() - cached.fetchedAt < CACHE_TTL_MS &&
    cached.labelLocation === targetCoords.label
  ) {
    return cached;
  }

  try {
    const apiRes = await fetch(
      `/api/weather?lat=${targetCoords.lat}&lon=${targetCoords.lon}&label=${encodeURIComponent(targetCoords.label)}`
    );
    if (apiRes.ok) {
      const apiData = await apiRes.json();
      if (apiData && typeof apiData.temp === 'number') {
        try {
          localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(apiData));
        } catch {
          // Ignore storage quota errors
        }
        return apiData;
      }
    }
  } catch {
    // Backend unavailable; fall back to direct Open-Meteo request
  }

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${targetCoords.lat}&longitude=${targetCoords.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,is_day,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=4&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const cur = data?.current;
  if (!cur || typeof cur.temperature_2m !== 'number') {
    throw new Error('Invalid weather payload');
  }

  const mapped = mapWeatherCode(cur.weather_code, cur.is_day === 1);
  const daily = (data?.daily?.time || []).map((date, idx) => ({
    date,
    max: Math.round(data.daily.temperature_2m_max?.[idx] ?? 0),
    min: Math.round(data.daily.temperature_2m_min?.[idx] ?? 0),
    ...mapWeatherCode(data.daily.weather_code?.[idx] ?? 0, true),
  }));

  const nextWeather = {
    temp: Math.round(cur.temperature_2m),
    feelsLike: typeof cur.apparent_temperature === 'number' ? Math.round(cur.apparent_temperature) : null,
    humidity: typeof cur.relative_humidity_2m === 'number' ? Math.round(cur.relative_humidity_2m) : null,
    wind: typeof cur.wind_speed_10m === 'number' ? Math.round(cur.wind_speed_10m) : null,
    condition: mapped.label,
    kind: mapped.kind,
    labelLocation: targetCoords.label,
    daily,
    fetchedAt: Date.now(),
  };

  try {
    localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(nextWeather));
  } catch {
    // Ignore storage quota errors
  }

  return nextWeather;
}
