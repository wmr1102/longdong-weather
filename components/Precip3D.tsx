"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html, Box } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

type PrecipData = {
  id: string;
  name: string;
  precipitation: number;
  probability: number;
};

// 带动态雨滴的立柱组件
function RegionColumn({ data, position }: { data: PrecipData, position: [number, number, number] }) {
  const isRaining = data.precipitation > 0;
  // 保证即使0mm也有一个基础矮柱，代表陆地
  const height = Math.max(data.precipitation * 0.8 + 0.5, 0.5);

  return (
    <group position={position}>
      {/* 1. 基础地形基座（永远存在） */}
      <Box args={[3, 0.5, 3]} position={[0, -0.25, 0]}>
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </Box>
      
      {/* 2. 代表降水量的发光水柱 */}
      <Box args={[1.5, height, 1.5]} position={[0, height / 2, 0]}>
        <meshStandardMaterial 
          color={isRaining ? "#0ea5e9" : "#334155"} 
          emissive={isRaining ? "#0ea5e9" : "#000000"}
          emissiveIntensity={0.6}
          transparent 
          opacity={0.85} 
        />
      </Box>

      {/* 3. 悬浮标签（绝对清晰，不飘走） */}
      <Html position={[0, height + 1, 0]} center>
        <div className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap shadow-xl border backdrop-blur-md flex flex-col items-center
          ${isRaining ? 'bg-sky-900/80 border-sky-500 text-sky-100' : 'bg-slate-800/80 border-slate-600 text-slate-300'}`}>
          <span>{data.name.split('·')[1]?.trim() || data.name}</span>
          <span className="text-xl mt-1">{isRaining ? `${data.precipitation} mm` : "无降水"}</span>
        </div>
      </Html>
    </group>
  );
}

export function Precip3D({ data }: { data: PrecipData[] }) {
  // 拉开距离，2x2 矩阵排列，绝不重叠
  const positions: Record<string, [number, number, number]> = {
    huanxian: [-4, 0, -4],   // 环县（左后）
    huachi: [4, 0, -4],      // 华池（右后）
    kongtong: [-4, 0, 4],    // 崆峒（左前）
    xifeng: [4, 0, 4],       // 西峰（右前）
  };

  return (
    <div className="rounded-3xl bg-[#0b1120] p-2 shadow-sm ring-1 ring-slate-800 relative h-[500px] overflow-hidden">
      {/* 顶部说明 */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none bg-slate-900/80 p-4 rounded-xl backdrop-blur-md border border-slate-700/50">
        <h2 className="text-base font-bold tracking-wider text-slate-100">平庆降水数据沙盘</h2>
        <p className="text-xs text-slate-400 mt-1">鼠标左键拖拽旋转 · 滚轮缩放</p >
        <div className="flex items-center gap-2 mt-2 text-[11px] text-slate-400">
          <div className="w-3 h-3 bg-sky-500 rounded"></div> 蓝色发光柱代表当前降水量
        </div>
      </div>
      
      <Canvas camera={{ position: [10, 12, 12], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 20, 10]} intensity={1.5} />
        <fog attach="fog" args={["#0b1120", 15, 30]} />

        {/* 底部大面积网格线，提升科技感 */}
        <gridHelper args={[30, 30, "#1e293b", "#0f172a"]} position={[0, -0.5, 0]} />

        {/* 渲染四个数据柱 */}
        {data.map((loc) => {
          const pos = positions[loc.id] || [0, 0, 0];
          return <RegionColumn key={loc.id} data={loc} position={pos} />;
        })}

        <OrbitControls enablePan={true} maxPolarAngle={Math.PI / 2.1} minDistance={8} maxDistance={30} />
      </Canvas>
    </div>
  );
}