import { Suspense } from "react";
import { LOCATIONS } from "../lib/locations";
import { fetchForecast, fetchAirQuality, fetchAllPrecipitation } from "../lib/openmeteo";
import { estimateSoil0to30, volumetricToRelativePercent, translateSoilVerdict } from "../lib/soil";
import { getClothingAdvice } from "../lib/clothing";

// 引入所有组件
import { Verdict } from "../components/Verdict";
import { AirQualityCard } from "../components/AirQualityCard";
import { SoilCard } from "../components/SoilCard";
import { HourlyStrip } from "../components/HourlyStrip";
import { WeeklyForecast } from "../components/WeeklyForecast";
import { SearchBar } from "../components/SearchBar";
import { ClientMapWrapper } from "../components/ClientMapWrapper";

export default async function Home(props: any) {
  const searchParams = await props.searchParams;
  
  // 从 URL 里获取当前应该显示的县
  const currentId = searchParams?.id || "xifeng";
  
  // 如果是在默认的 4 个县里，就找配置；如果是地图/搜索点击的新县，就手动拼装配置
  let loc = LOCATIONS.find((l) => l.id === currentId);
  
  if (!loc) {
    const lat = parseFloat(searchParams?.lat || "35.73");
    const lon = parseFloat(searchParams?.lon || "107.64");
    loc = {
      id: currentId,
      name: searchParams?.name || "自定义区域",
      lat: lat,
      lon: lon,
      region: "south", // 默认给个区域，用于计算墒情阈值
    };
  }

  return (
    <main className="min-h-screen bg-stone-50 pb-12">
      <div className="mx-auto max-w-3xl px-4 pt-8 space-y-5">
        
        {/* 顶部 Header 和 搜索框 */}
        <header className="flex flex-col md:flex-row items-center justify-between pb-4 gap-4 border-b border-stone-200">
          <div className="text-center md:text-left">
            <h1 className="text-2xl font-bold text-stone-800 tracking-tight">甘肃水情与天气</h1>
            <p className="text-xs text-stone-500 mt-1">全省农业气象决策台</p >
          </div>
          
          {/* 搜索组件 */}
          <SearchBar />
        </header>

        {/* 核心数据加载区 */}
        <Suspense fallback={<div className="p-8 text-center text-stone-400 animate-pulse">正在拉取实时气象数据…</div>}>
          <Dashboard loc={loc} />
        </Suspense>
        
      </div>
    </main>
  );
}

async function Dashboard({ loc }: { loc: any }) {
  // 并发请求天气、空气质量和用于地图展示的降水数据
  const [forecast, air, precipData] = await Promise.all([
    fetchForecast(loc.lat, loc.lon),
    fetchAirQuality(loc.lat, loc.lon),
    fetchAllPrecipitation(LOCATIONS), 
  ]);

  const h = forecast.hourly;
  const d = forecast.daily;
  const nowIdx = findNowIndex(h.time);

  // 计算土壤墒情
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
    <div className="space-y-4">
      
      {/* 当前区域标识 */}
      <div className="bg-stone-800 text-white p-4 rounded-3xl shadow-md flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold">{loc.name}</h2>
          <p className="text-stone-300 text-xs mt-1">
            经度: {loc.lon.toFixed(2)} | 纬度: {loc.lat.toFixed(2)}
          </p >
        </div>
        <div className="text-3xl opacity-80">📍</div>
      </div>

      {/* 顶部一句话结论 */}
      <Verdict
        locationName={loc.name}
        current={{ ...current, us_aqi: airCurrent.us_aqi }}
        soilPercent={soilPercent}
        soilLabel={verdict.label}
        soilHint={verdict.hint}
      />

      {/* 实时天气 & 空气质量 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-100 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-sm font-semibold text-stone-400 tracking-wider">实时天气</h2>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-5xl font-black text-stone-800 tracking-tighter">
                  {Math.round(current.temperature_2m)}°
                </span>
                <span className="text-sm text-stone-500 font-medium">
                  体感 {Math.round(current.apparent_temperature)}°
                </span>
              </div>
            </div>
            <div className="text-4xl">
              {current.weather_code >= 51 ? "🌧️" : current.weather_code === 0 ? "☀️" : "⛅"}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-6 pt-4 border-t border-stone-100">
            <div className="text-center">
              <p className="text-xs text-stone-400 mb-1">露点</p >
              <p className="text-sm font-semibold text-stone-700">{Math.round(current.dew_point_2m)}°</p >
            </div>
            <div className="text-center">
              <p className="text-xs text-stone-400 mb-1">湿度</p >
              <p className="text-sm font-semibold text-stone-700">{Math.round(current.relative_humidity_2m)}%</p >
            </div>
            <div className="text-center">
              <p className="text-xs text-stone-400 mb-1">风速</p >
              <p className="text-sm font-semibold text-stone-700">{Math.round(current.wind_speed_10m)} km/h</p >
            </div>
          </div>
        </div>
        
        <AirQualityCard air={airCurrent} />
      </div>

      {/* 穿衣推荐 */}
      <div className="rounded-3xl bg-indigo-50 p-5 ring-1 ring-indigo-100 flex items-center gap-4">
        <div className="text-3xl bg-white w-14 h-14 flex items-center justify-center rounded-2xl shadow-sm">
          {clothing.icon}
        </div>
        <div>
          <h2 className="text-sm font-bold text-indigo-900">今日穿衣推荐</h2>
          <p className="text-sm text-indigo-700 mt-1 leading-relaxed">{clothing.text}</p >
        </div>
      </div>

      {/* 土壤墒情 */}
      <SoilCard 
        percent={soilPercent} 
        region={loc.region} 
        note="0-30cm 模型估算值，非田间实测；以 Open-Meteo 分层土壤水分为基础加权近似。" 
      />

      {/* 全省降水地图（带搜索/点击交互） */}
      <ClientMapWrapper precipData={precipData} />

      {/* 未来 7 天预报 */}
      <WeeklyForecast daily={d} />

      {/* 未来 24 小时趋势 */}
      <HourlyStrip 
        hours={h.time.slice(nowIdx, nowIdx + 24)} 
        temps={h.temperature_2m.slice(nowIdx, nowIdx + 24)} 
        precipitation={h.precipitation.slice(nowIdx, nowIdx + 24)} 
      />
      
    </div>
  );
}

// 辅助函数：找到当前时间对应的索引
function findNowIndex(times: string[]): number {
  const nowHour = new Intl.DateTimeFormat("sv-SE", { 
    timeZone: "Asia/Shanghai", 
    year: "numeric", 
    month: "2-digit", 
    day: "2-digit", 
    hour: "2-digit" 
  })
    .format(new Date())
    .replace(" ", "T")
    .slice(0, 13);
    
  const idx = times.findIndex((t) => t.startsWith(nowHour));
  return idx >= 0 ? idx : 0;
}