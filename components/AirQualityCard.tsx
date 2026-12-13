export function AirQualityCard({
  air,
}: {
  air: { us_aqi?: number; pm2_5?: number; pm10?: number; ozone?: number };
}) {
  const aqi = air.us_aqi ?? null;
  const dusty = (air.pm10 ?? 0) > 150 && (air.pm2_5 ?? 0) < 80;

  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-stone-200">
      <h2 className="text-sm font-medium text-stone-500">空气质量</h2>
      <div className="mt-2 flex items-baseline gap-3">
        <span className="text-3xl font-semibold tabular-nums text-stone-900">
          {aqi ?? "—"}
        </span>
        <span className="text-xs text-stone-500">US AQI</span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-stone-600">
        <span>PM2.5 {air.pm2_5 ?? "—"}</span>
        <span className={dusty ? "font-semibold text-amber-700" : ""}>
          PM10 {air.pm10 ?? "—"}
        </span>
        <span>O₃ {air.ozone ?? "—"}</span>
      </div>
      {dusty && (
        <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
          颗粒物以 PM10 为主，可能为沙尘或扬尘，敏感人群减少户外活动。
        </p >
      )}
    </div>
  );
}