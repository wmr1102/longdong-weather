export function Verdict({
  locationName,
  current,
  soilPercent,
  soilLabel,
  soilHint,
}: {
  locationName: string;
  current: Record<string, number>;
  soilPercent: number;
  soilLabel: string;
  soilHint: string;
}) {
  const weatherText = describeWeatherCode(current.weather_code);
  const airText = current.us_aqi != null ? aqiBrief(current.us_aqi) : "";

  return (
    <section className="rounded-2xl bg-stone-900 px-5 py-4 text-stone-100">
      <p className="text-sm leading-relaxed">
        {locationName}此刻{weatherText}
        {airText && `，空气${airText}`}；0–30cm 墒情{" "}
        <strong>{soilPercent}%</strong>，{soilLabel}。
      </p >
      <p className="mt-1 text-xs text-stone-400">{soilHint}</p >
    </section>
  );
}

function describeWeatherCode(code?: number): string {
  if (code == null) return "天气数据加载中";
  if (code <= 1) return "晴到多云";
  if (code <= 3) return "多云";
  if (code >= 51 && code <= 67) return "有小雨";
  if (code >= 71 && code <= 77) return "有降雪";
  if (code >= 80 && code <= 82) return "有阵雨";
  if (code >= 95) return "有雷雨，局地雨势可能较强";
  return "天气平稳";
}

function aqiBrief(aqi: number): string {
  if (aqi <= 50) return "优";
  if (aqi <= 100) return "良";
  if (aqi <= 150) return "轻度污染";
  return "需留意";
}