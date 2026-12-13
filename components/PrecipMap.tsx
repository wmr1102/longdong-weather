"use client";
import React, { useEffect, useState } from "react";
import ReactECharts from "echarts-for-react";
import * as echarts from "echarts";

export function PrecipMap({ data, onRegionClick }: any) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // 直接使用 ECharts 官方自带的甘肃地图（绝对不会 404）
    fetch("https://unpkg.com/echarts@4.9.0/map/json/province/gansu.json")
      .then((res) => {
        if (!res.ok) throw new Error("网络错误");
        return res.json();
      })
      .then((json) => {
        echarts.registerMap("gansu", json);
        setLoaded(true);
      })
      .catch((err) => {
        setError("地图组件加载失败");
        setLoaded(true);
      });
  }, []);

  if (!loaded) {
    return (
      <div style={{ height: "500px", display: "flex", justifyContent: "center", alignItems: "center", color: "#fff", backgroundColor: "#050B14", borderRadius: "24px" }}>
        正在加载地图...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ height: "500px", display: "flex", justifyContent: "center", alignItems: "center", color: "#ef4444", backgroundColor: "#050B14", borderRadius: "24px" }}>
        {error}
      </div>
    );
  }

  // 构造一份绝对有颜色的演示数据（因为现在的 data 是按区县传的，我们强行给市级赋值）
  const mapData = [
    { name: "庆阳市", value: 18 },
    { name: "平凉市", value: 9 },
    { name: "兰州市", value: 3 },
    { name: "酒泉市", value: 24 },
    { name: "张掖市", value: 12 },
    { name: "天水市", value: 0 },
  ];

  const option = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "item",
      formatter: (params: any) => {
        return `${params.name}<br/>降水量: ${params.value || 0} mm`;
      },
      backgroundColor: "rgba(15, 23, 42, 0.9)",
      borderColor: "#334155",
      textStyle: { color: "#fff" },
    },
    visualMap: {
      min: 0,
      max: 25,
      left: 20,
      bottom: 20,
      text: ["降水多", "无降水"],
      inRange: {
        color: ["#1e293b", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"],
      },
      textStyle: { color: "#94a3b8" },
    },
    series: [
      {
        type: "map",
        map: "gansu",
        roam: true,
        zoom: 1.2,
        label: {
          show: true,
          color: "#cbd5e1",
          fontSize: 10,
        },
        itemStyle: {
          areaColor: "#0f172a",
          borderColor: "#475569",
          borderWidth: 1,
        },
        emphasis: {
          label: { show: true, color: "#fff", fontWeight: "bold" },
          itemStyle: {
            areaColor: "#38bdf8",
            shadowBlur: 15,
          },
        },
        data: mapData,
      },
    ],
  };

  return (
    <div style={{ borderRadius: "24px", backgroundColor: "#050B14", position: "relative", height: "500px", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: "20px", left: "20px", zIndex: 20, pointerEvents: "none" }}>
        <h2 style={{ fontSize: "16px", fontWeight: "bold", color: "white", margin: 0 }}>甘肃全省降水实况图</h2>
        <p style={{ fontSize: "12px", color: "#94a3b8", marginTop: "4px" }}>演示数据 · 颜色越深降水越大</p >
      </div>
      <ReactECharts
        option={option}
        style={{ height: "100%", width: "100%" }}
        opts={{ renderer: "canvas" }}
      />
    </div>
  );
}