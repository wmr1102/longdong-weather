"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { GANSU_CITIES } from "../lib/gansu_cities";

export function SearchBar() {
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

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
    <div style={{ position: "relative", width: "100%", maxWidth: "280px", zIndex: 50 }}>
      <div style={{ position: "relative" }}>
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setIsOpen(true); }}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setTimeout(() => setIsOpen(false), 200)}
          placeholder="搜索甘肃省任意市/区县..."
          style={{
            width: "100%", padding: "8px 32px 8px 16px", fontSize: "14px",
            backgroundColor: "white", border: "1px solid #e5e5e5", borderRadius: "999px",
            outline: "none", boxShadow: "0 1px 2px rgba(0,0,0,0.05)"
          }}
        />
        <span style={{ position: "absolute", right: "12px", top: "9px", color: "#a8a29e", fontSize: "14px" }}>🔍</span>
      </div>

      {isOpen && search && filtered.length > 0 && (
        <div style={{ position: "absolute", top: "100%", marginTop: "8px", width: "100%", backgroundColor: "white", border: "1px solid #e5e5e5", borderRadius: "12px", boxShadow: "0 4px 6px rgba(0,0,0,0.1)", maxHeight: "240px", overflowY: "auto" }}>
          {filtered.map((c, idx) => (
            <div
              key={`${c.name}-${idx}`}
              onClick={() => handleSelect(c)}
              style={{ padding: "10px 16px", fontSize: "14px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #f5f5f4" }}
            >
              <span style={{ color: "#44403c", fontWeight: 500 }}>{c.name}</span>
              {c.parent !== "甘肃省" && c.parent !== c.name && (
                <span style={{ fontSize: "10px", color: "#a8a29e", backgroundColor: "#f5f5f4", padding: "2px 8px", borderRadius: "999px" }}>{c.parent}</span>
              )}
            </div>
          ))}
        </div>
      )}
      
      {isOpen && search && filtered.length === 0 && (
        <div style={{ position: "absolute", top: "100%", marginTop: "8px", width: "100%", backgroundColor: "white", border: "1px solid #e5e5e5", borderRadius: "12px", padding: "16px", textAlign: "center", fontSize: "14px", color: "#a8a29e" }}>
          未找到相关地点
        </div>
      )}
    </div>
  );
}