import { translateSoilVerdict } from "@/lib/soil";

export function SoilCard({
  percent,
  region,
  note,
}: {
  percent: number;
  region: "north" | "south";
  note: string;
}) {
  const verdict = translateSoilVerdict(percent, region);
  const toneClass = {
    good: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    watch: "bg-amber-50 text-amber-800 ring-amber-200",
    dry: "bg-rose-50 text-rose-800 ring-rose-200",
  }[verdict.tone];

  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-stone-200">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-medium text-stone-500">土壤含水量 · 0–30cm</h2>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${toneClass}`}
        >
          {verdict.label}
        </span>
      </div>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-stone-900">
        {percent}%
      </p >
      <p className="mt-1 text-xs leading-relaxed text-stone-500">{note}</p >
      <p className="mt-2 text-xs leading-relaxed text-stone-600">
        {verdict.hint}
      </p >
    </div>
  );
}