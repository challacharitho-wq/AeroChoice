import { NextResponse } from "next/server";
import { DESTINATIONS } from "@/lib/data/destinations";

export async function GET() {
  const list = DESTINATIONS.map((d) => ({
    id: d.id,
    name: d.name,
    country: d.country,
    region: d.region,
    categories: d.categories,
    costTier: d.costTier,
    bestSeasons: d.bestSeasons,
    vibe: d.vibe,
  })).sort((a, b) => a.name.localeCompare(b.name));

  return NextResponse.json({ destinations: list });
}
