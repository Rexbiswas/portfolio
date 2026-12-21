const WEATHER_CACHE_KEY = 'portfolio_taskbar_weather_v1';
const CACHE_TTL_MS = 10 * 60 * 1000;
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
