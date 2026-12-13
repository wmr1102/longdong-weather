import { Suspense } from "react";
import { LOCATIONS } from "../lib/locations";
import { fetchForecast, fetchAirQuality, fetchAllPrecipitation } from "../lib/openmeteo";
import { estimateSoil0to30, volumetricToRelativePercent, translateSoilVerdict } from "../lib/soil";
import { getClothingAdvice } from "../lib/clothing";
import { ClientMapWrapper } from "../components/ClientMapWrapper";
import { WeeklyForecast } from "../components/WeeklyForecast";
import { HourlyStrip } from "../components/HourlyStrip";
import { SearchBar } from "../components/SearchBar"; // 搜索框引入

export default async function Home(props: any) {
  const searchParams = await props.searchParams;
  const currentId = searchParams?.id || "xifeng";
  let loc = LOCATIONS.find((l) => l.id === currentId);
  
  if (!loc) {
    loc = {
      id: currentId,
      name: searchParams?.name || "自定义区域",
      lat: parseFloat(searchParams?.lat || "35.73"),
      lon: parseFloat(searchParams?.lon || "107.64"),
      region: "south",
    };
  }

  return (
    <main style={{ minHeight: "100vh", backgroundColor: "#f5f5f4", paddingBottom: "48px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "768px", margin: "0 auto", padding: "32px 16px 0" }}>
        
        {/* 头部包含标题和搜索框 */}
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", borderBottom: "1px solid #e5e5e5", paddingBottom: "16px", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <h1 style={{ fontSize: "24px", fontWeight: "bold", color: "#292524", margin: 0 }}>甘肃水情与天气</h1>
            <p style={{ fontSize: "12px", color: "#78716c", marginTop: "4px" }}>全省农业气象决策台</p >
          </div>
          
          <SearchBar />
          
        </header>

        <Suspense fallback={<div style={{ padding: "32px", textAlign: "center", color: "#a8a29e" }}>正在加载数据…</div>}>
          <Dashboard loc={loc} />
        </Suspense>
      </div>
    </main>
  );
}

async function Dashboard({ loc }: { loc: any }) {
  const [forecast, air, precipData] = await Promise.all([
    fetchForecast(loc.lat, loc.lon),
    fetchAirQuality(loc.lat, loc.lon),
    fetchAllPrecipitation(LOCATIONS), 
  ]);

  const h = forecast.hourly;
  const d = forecast.daily;
  const nowIdx = findNowIndex(h.time);

  const vwc = estimateSoil0to30(
    (h.soil_moisture_0_to_1cm[nowIdx] as number) ?? 0,
    (h.soil_moisture_1_to_3cm[nowIdx] as number) ?? 0,
    (h.soil_moisture_3_to_9cm[nowIdx] as number) ?? 0,
    (h.soil_moisture_9_to_27cm[nowIdx] as number) ?? 0
  );
  const soilPercent = volumetricToRelativePercent(vwc);
  const verdict = translateSoilVerdict(soilPercent, loc.region);
  const current = forecast.current;
  const airCurrent = air.current ?? {};
  const clothing = getClothingAdvice(current.temperature_2m, current.weather_code);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div style={{ backgroundColor: "#292524", color: "white", padding: "16px", borderRadius: "24px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: "bold", margin: 0 }}>{loc.name}</h2>
        <p style={{ color: "#d6d3d1", fontSize: "12px", marginTop: "4px" }}>经度: {loc.lon.toFixed(2)} | 纬度: {loc.lat.toFixed(2)}</p >
      </div>

      <div style={{ backgroundColor: "white", padding: "24px", borderRadius: "24px", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div>
            <h2 style={{ fontSize: "14px", color: "#a8a29e", margin: 0 }}>实时天气</h2>
            <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "8px" }}>
              <span style={{ fontSize: "48px", fontWeight: "900", color: "#292524" }}>{Math.round(current.temperature_2m)}°</span>
              <span style={{ fontSize: "14px", color: "#78716c" }}>体感 {Math.round(current.apparent_temperature)}°</span>
            </div>
          </div>
          <div style={{ fontSize: "36px" }}>{current.weather_code >= 51 ? "🌧️" : current.weather_code === 0 ? "☀️" : "⛅"}</div>
        </div>
      </div>

      <div style={{ backgroundColor: "#e0e7ff", padding: "20px", borderRadius: "24px", display: "flex", gap: "16px", alignItems: "center" }}>
        <div style={{ fontSize: "24px", backgroundColor: "white", width: "56px", height: "56px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "16px" }}>{clothing.icon}</div>
        <div>
          <h2 style={{ fontSize: "14px", fontWeight: "bold", color: "#312e81", margin: 0 }}>今日穿衣推荐</h2>
          <p style={{ fontSize: "14px", color: "#4338ca", marginTop: "4px" }}>{clothing.text}</p >
        </div>
      </div>

      <div style={{ backgroundColor: "white", padding: "20px", borderRadius: "24px" }}>
        <h2 style={{ fontSize: "14px", color: "#a8a29e", margin: 0 }}>土壤含水量 · 0–30cm</h2>
        <p style={{ fontSize: "32px", fontWeight: "bold", color: "#292524", margin: "8px 0" }}>{soilPercent}%</p >
        <p style={{ fontSize: "12px", color: "#78716c", margin: 0 }}>{verdict.hint}</p >
      </div>

      <div style={{ height: "500px", width: "100%", borderRadius: "24px", overflow: "hidden" }}>
        <ClientMapWrapper precipData={precipData} />
      </div>

      <WeeklyForecast daily={d} />
      <HourlyStrip hours={h.time.slice(nowIdx, nowIdx + 24)} temps={h.temperature_2m.slice(nowIdx, nowIdx + 24)} precipitation={h.precipitation.slice(nowIdx, nowIdx + 24)} />
    </div>
  );
}

function findNowIndex(times: string[]): number {
  const nowHour = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit" }).format(new Date()).replace(" ", "T").slice(0, 13);
  const idx = times.findIndex((t) => t.startsWith(nowHour));
  return idx >= 0 ? idx : 0;
}