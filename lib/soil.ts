export function volumetricToRelativePercent(
  vwc: number,
  fieldCapacity = 0.3
): number {
  return Math.round((vwc / fieldCapacity) * 100);
}

export function estimateSoil0to30(
  m0_1: number,
  m1_3: number,
  m3_9: number,
  m9_27: number
): number {
  const layers = [
    { value: m0_1, thickness: 1 },
    { value: m1_3, thickness: 2 },
    { value: m3_9, thickness: 6 },
    { value: m9_27, thickness: 18 },
  ];
  const total = layers.reduce((s, l) => s + l.thickness, 0);
  const weighted = layers.reduce((s, l) => s + l.value * l.thickness, 0);
  return weighted / total;
}

export type SoilVerdict = {
  label: string;
  tone: "good" | "watch" | "dry";
  hint: string;
};

export function translateSoilVerdict(
  relativePercent: number,
  region: "north" | "south"
): SoilVerdict {
  const dryThreshold = region === "north" ? 63 : 60;
  const goodThreshold = region === "north" ? 68 : 65;

  if (relativePercent >= goodThreshold) {
    return {
      label: "墒情适宜",
      tone: "good",
      hint: "0–30cm 水分条件对当前农事节奏基本无压力。",
    };
  }
  if (relativePercent >= dryThreshold) {
    return {
      label: "基本适宜 · 需关注",
      tone: "watch",
      hint:
        region === "north"
          ? "北部县区偏干风险偏高，返青/播种期建议关注补灌或耙耱保墒。"
          : "返青期或播种期建议关注后续降水，暂不需紧急补水。",
    };
  }
  return {
    label: "偏干",
    tone: "dry",
    hint: "0–30cm 墒情低于陇东常规适宜下限，建议结合农事安排评估补灌/保墒。",
  };
}