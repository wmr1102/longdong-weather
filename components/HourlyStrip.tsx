export function HourlyStrip({
  hours,
  temps,
  precipitation,
}: {
  hours: string[];
  temps: number[];
  precipitation: number[];
}) {
  const width = 720;
  const height = 120;
  const pad = 12;
  const min = Math.min(...temps);
  const max = Math.max(...temps);
  const range = Math.max(max - min, 1);

  const points = temps.map((t, i) => {
    const x = pad + (i / Math.max(temps.length - 1, 1)) * (width - pad * 2);
    const y = height - pad - ((t - min) / range) * (height - pad * 2);
    return { x, y, t, p: precipitation[i] ?? 0 };
  });

  const line = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="overflow-x-auto rounded-2xl bg-white p-4 ring-1 ring-stone-200">
      <h2 className="mb-2 text-sm font-medium text-stone-500">未来 24 小时</h2>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[560px]"
        role="img"
        aria-label="未来24小时温度与降水趋势"
      >
        <polyline fill="none" stroke="#44403c" strokeWidth="2" points={line} />
        {points.map((p, i) => (
          <g key={i}>
            {p.p > 0.1 && (
              <rect
                x={p.x - 3}
                y={height - 6 - Math.min(p.p * 8, 24)}
                width="6"
                height={Math.min(p.p * 8, 24)}
                fill="#0ea5e9"
                opacity={0.7}
                rx="1"
              />
            )}
            {i % 4 === 0 && (
              <>
                <circle cx={p.x} cy={p.y} r="2.5" fill="#44403c" />
                <text
                  x={p.x}
                  y={p.y - 8}
                  textAnchor="middle"
                  className="fill-stone-600"
                  fontSize="10"
                >
                  {Math.round(p.t)}°
                </text>
                <text
                  x={p.x}
                  y={height - 1}
                  textAnchor="middle"
                  className="fill-stone-400"
                  fontSize="9"
                >
                  {hours[i]?.slice(11, 16)}
                </text>
              </>
            )}
          </g>
        ))}
      </svg>
      <p className="mt-1 text-xs text-stone-400">
        柱状为逐小时降水量（mm）；数值为温度（°C）。
      </p >
    </div>
  );
}