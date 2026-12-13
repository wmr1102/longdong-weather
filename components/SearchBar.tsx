"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { GANSU_CITIES } from "../lib/gansu_cities"; // 引入本地数据

export function SearchBar() {
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  // 匹配逻辑：名字包含输入词，或者所属市包含输入词
  const filtered = GANSU_CITIES.filter((c) => 
    c.name.includes(search) || c.parent.includes(search)
  ).slice(0, 15);

  const handleSelect = (loc: any) => {
    setSearch("");
    setIsOpen(false);
    const query = new URLSearchParams({
      id: loc.name,
      name: loc.name,
      lat: loc.lat.toString(),
      lon: loc.lng.toString(),
    });
    router.push(`/?${query.toString()}`);
  };

  return (
    <div className="relative w-full max-w-xs z-50">
      <div className="relative">
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setIsOpen(true); }}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setTimeout(() => setIsOpen(false), 200)}
          placeholder="搜索甘肃省任意市/区县..."
          className="w-full px-4 py-2 text-sm bg-white border border-stone-200 rounded-full outline-none focus:ring-2 focus:ring-stone-800 shadow-sm transition-all"
        />
        <span className="absolute right-3 top-2.5 text-stone-400">🔍</span>
      </div>

      {isOpen && search && filtered.length > 0 && (
        <div className="absolute top-full mt-2 w-full bg-white border border-stone-200 rounded-xl shadow-xl max-h-60 overflow-y-auto">
          {filtered.map((c, idx) => (
            <div
              key={`${c.name}-${idx}`}
              onClick={() => handleSelect(c)}
              className="px-4 py-2.5 text-sm hover:bg-stone-100 cursor-pointer transition-colors flex justify-between items-center"
            >
              <span className="text-stone-700 font-medium">{c.name}</span>
              {c.parent !== "甘肃省" && c.parent !== c.name && (
                <span className="text-[10px] text-stone-400 bg-stone-50 px-2 py-0.5 rounded-full border border-stone-100">
                  {c.parent}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
      
      {isOpen && search && filtered.length === 0 && (
        <div className="absolute top-full mt-2 w-full bg-white border border-stone-200 rounded-xl shadow-xl p-4 text-center text-sm text-stone-400">
          未找到相关地点
        </div>
      )}
    </div>
  );
}