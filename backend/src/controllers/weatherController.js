function mapWeatherCode(code, isDay) {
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

function mapOpenWeatherCondition(id, icon = '') {
  const isDay = !String(icon).endsWith('n');
  if (id >= 200 && id < 300) return { label: 'Storm', kind: 'storm' };
  if (id >= 300 && id < 600) return { label: 'Rain', kind: 'rain' };
  if (id >= 600 && id < 700) return { label: 'Snow', kind: 'snow' };
  if (id >= 700 && id < 800) return { label: 'Fog', kind: 'fog' };
  if (id === 800) return { label: 'Clear', kind: isDay ? 'sun' : 'moon' };
  if (id === 801 || id === 802) return { label: 'Partly Cloudy', kind: isDay ? 'sun' : 'moon' };
  return { label: 'Cloudy', kind: 'cloud' };
}

export async function handleGetWeather(req, res) {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  const label = typeof req.query.label === 'string' && req.query.label.trim()
    ? req.query.label.trim()
    : 'Delhi, IN';

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return res.status(400).json({ error: 'Valid lat and lon query parameters are required.' });
  }

  const provider = (process.env.WEATHER_PROVIDER || 'open-meteo').trim().toLowerCase();
  const apiKey = (process.env.WEATHER_API_KEY || '').trim();
  const baseUrl = (process.env.WEATHER_API_URL || 'https://api.open-meteo.com/v1/forecast').trim();

  try {
    if (provider === 'openweathermap' && apiKey) {
      const owmUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${encodeURIComponent(apiKey)}`;
      const owmRes = await fetch(owmUrl);
      if (!owmRes.ok) {
        return res.status(owmRes.status).json({ error: `OpenWeatherMap HTTP ${owmRes.status}` });
      }
      const owm = await owmRes.json();
      const cond = owm?.weather?.[0] || {};
      const mapped = mapOpenWeatherCondition(cond.id ?? 800, cond.icon);
      return res.json({
        temp: Math.round(owm.main?.temp ?? 0),
        feelsLike: typeof owm.main?.feels_like === 'number' ? Math.round(owm.main.feels_like) : null,
        humidity: typeof owm.main?.humidity === 'number' ? Math.round(owm.main.humidity) : null,
        wind: typeof owm.wind?.speed === 'number' ? Math.round(owm.wind.speed * 3.6) : null,
        condition: mapped.label,
        kind: mapped.kind,
        labelLocation: owm.name || label,
        daily: [],
        fetchedAt: Date.now(),
        provider: 'openweathermap',
      });
    }

    const url = `${baseUrl}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,is_day,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=4&timezone=auto`;
    const response = await fetch(url);
    if (!response.ok) {
      return res.status(response.status).json({ error: `Weather API HTTP ${response.status}` });
    }
    const data = await response.json();
    const cur = data?.current;
    if (!cur || typeof cur.temperature_2m !== 'number') {
      return res.status(502).json({ error: 'Invalid weather payload from upstream API.' });
    }

    const mapped = mapWeatherCode(cur.weather_code, cur.is_day === 1);
    const daily = (data?.daily?.time || []).map((date, idx) => ({
      date,
      max: Math.round(data.daily.temperature_2m_max?.[idx] ?? 0),
      min: Math.round(data.daily.temperature_2m_min?.[idx] ?? 0),
      ...mapWeatherCode(data.daily.weather_code?.[idx] ?? 0, true),
    }));

    return res.json({
      temp: Math.round(cur.temperature_2m),
      feelsLike: typeof cur.apparent_temperature === 'number' ? Math.round(cur.apparent_temperature) : null,
      humidity: typeof cur.relative_humidity_2m === 'number' ? Math.round(cur.relative_humidity_2m) : null,
      wind: typeof cur.wind_speed_10m === 'number' ? Math.round(cur.wind_speed_10m) : null,
      condition: mapped.label,
      kind: mapped.kind,
      labelLocation: label,
      daily,
      fetchedAt: Date.now(),
      provider: 'open-meteo',
    });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Unable to fetch live weather.' });
  }
}
