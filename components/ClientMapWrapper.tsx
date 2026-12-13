"use client";
import { useRouter } from "next/navigation";
import { PrecipMap } from "./PrecipMap";
import type { MapClickEvent } from "./PrecipMap";

export function ClientMapWrapper({ precipData }: { precipData: any[] }) {
  const router = useRouter();

  const handleRegionClick = (region: MapClickEvent) => {
    const query = new URLSearchParams({
      id: region.name,
      name: region.name,
      lat: region.lat.toString(),
      lon: region.lng.toString(),
    });
    router.push(`/?${query.toString()}`);
  };

  return <PrecipMap data={precipData} onRegionClick={handleRegionClick} />;
}