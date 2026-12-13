export function WeeklyForecast({
  daily,
}: {
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
}) {
  const getDayName = (dateString: string, index: number) => {
    if (index === 0) return "今天";
    if (index === 1) return "明天";
    const date = new Date(dateString);
    const days = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    return days[date.getDay()];
  };

  const getIcon = (code: number) => {
    if (code === 0) return "☀️";
    if (code <= 3) return "⛅";
    if (code >= 51 && code <= 67) return "🌧️";
    if (code >= 71 && code <= 77) return "❄️";
    if (code >= 95) return "⛈️";
    return "☁️";
  };

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-100">
      <h2 className="text-sm font-semibold text-stone-400 tracking-wider mb-4">未来 7 天预报</h2>
      <div className="flex flex-col gap-3">
        {daily.time.map((date, i) => (
          <div key={date} className="flex items-center justify-between text-sm">
            <span className="w-12 text-stone-600 font-medium">{getDayName(date, i)}</span>
            <span className="text-2xl">{getIcon(daily.weather_code[i])}</span>
            <div className="flex items-center gap-3 w-32 justify-end">
              <span className="text-stone-400">{Math.round(daily.temperature_2m_min[i])}°</span>
              <div className="h-1 flex-1 bg-stone-100 rounded-full relative overflow-hidden">
                 <div className="absolute top-0 bottom-0 bg-amber-400" style={{ left: '20%', right: '20%' }}></div>
              </div>
              <span className="text-stone-800 font-medium">{Math.round(daily.temperature_2m_max[i])}°</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}