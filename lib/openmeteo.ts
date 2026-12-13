const FORECAST_BASE = "https://api.open-meteo.com/v1/forecast";
const AIR_BASE = "https://air-quality-api.open-meteo.com/v1/air-quality";

const FORECAST_CURRENT = [
  "temperature_2m",
  "relative_humidity_2m",
  "dew_point_2m",
  "apparent_temperature",
  "precipitation",
  "weather_code",
  "wind_speed_10m",
  "wind_direction_10m",
].join(",");

const FORECAST_HOURLY = [
  "temperature_2m",
  "precipitation_probability",
  "precipitation",
  "soil_moisture_0_to_1cm",
  "soil_moisture_1_to_3cm",
  "soil_moisture_3_to_9cm",
  "soil_moisture_9_to_27cm",
].join(",");

const FORECAST_DAILY = [
  "weather_code",
  "temperature_2m_max",
  "temperature_2m_min",
  "precipitation_sum"
].join(",");

const AIR_CURRENT = ["us_aqi", "pm2_5", "pm10", "ozone"].join(",");

export async function fetchForecast(lat: number, lon: number) {
  const url = new URL(FORECAST_BASE);
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lon));
  url.searchParams.set("current", FORECAST_CURRENT);
  url.searchParams.set("hourly", FORECAST_HOURLY);
  url.searchParams.set("daily", FORECAST_DAILY); // 新增请求7天数据
  url.searchParams.set("timezone", "Asia/Shanghai");
  url.searchParams.set("forecast_days", "7");

  const res = await fetch(url.toString(), { next: { revalidate: 300 } });
  if (!res.ok) throw new Error(`Forecast ${res.status}`);
  return await res.json();
}

export async function fetchAirQuality(lat: number, lon: number) {
  const url = new URL(AIR_BASE);
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lon));
  url.searchParams.set("current", AIR_CURRENT);
  url.searchParams.set("timezone", "Asia/Shanghai");

  const res = await fetch(url.toString(), { next: { revalidate: 600 } });
  if (!res.ok) throw new Error(`Air quality ${res.status}`);
  return await res.json();
}
export async function fetchAllPrecipitation(locations: any[]) {
  const promises = locations.map(async (loc: any) => {
    const url = new URL(FORECAST_BASE);
    url.searchParams.set("latitude", String(loc.lat));
    url.searchParams.set("longitude", String(loc.lon));
    url.searchParams.set("current", "precipitation,precipitation_probability");
    url.searchParams.set("timezone", "Asia/Shanghai");

    const res = await fetch(url.toString(), { next: { revalidate: 300 } });
    if (!res.ok) return { id: loc.id, name: loc.name, precipitation: 0, probability: 0 };
    const data = await res.json();
    return {
      id: loc.id,
      name: loc.name,
      precipitation: data.current.precipitation || 0,
      probability: data.current.precipitation_probability || 0,
    };
  });
  return await Promise.all(promises);
}