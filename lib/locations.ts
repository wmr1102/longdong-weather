export const LOCATIONS = [
  { id: "xifeng", name: "庆阳 · 西峰区", lat: 35.73, lon: 107.64, region: "south" },
  { id: "kongtong", name: "平凉 · 崆峒区", lat: 35.54, lon: 106.68, region: "south" },
  { id: "huanxian", name: "庆阳 · 环县", lat: 36.57, lon: 107.31, region: "north" },
  { id: "huachi", name: "庆阳 · 华池", lat: 36.46, lon: 108.0, region: "north" },
] as const;

export type Location = (typeof LOCATIONS)[number];
export type Region = Location["region"];