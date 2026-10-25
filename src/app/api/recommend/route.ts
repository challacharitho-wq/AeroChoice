import { NextResponse } from "next/server";
import { mergeRequest, parseTravelIntent } from "@/lib/ai/parseIntent";
import { generateRecommendation } from "@/lib/engine/recommend";
import type { DestinationCategory, Season, TravelPurpose, TravelRequest } from "@/lib/types";

const SEASONS: Season[] = ["spring", "summer", "fall", "winter"];
const PURPOSES: TravelPurpose[] = ["leisure", "business", "budget"];

function asNumber(v: unknown, fallback: number): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    let request: TravelRequest = {
      destinationId: body.destinationId || undefined,
      destinationQuery: body.destinationQuery || undefined,
      budget: asNumber(body.budget, 2000),
      days: Math.min(Math.max(asNumber(body.days, 7), 2), 30),
      season: SEASONS.includes(body.season) ? body.season : "spring",
      purpose: PURPOSES.includes(body.purpose) ? body.purpose : "leisure",
      travelers: Math.min(Math.max(asNumber(body.travelers, 1), 1), 8),
      preferences: Array.isArray(body.preferences)
        ? (body.preferences as DestinationCategory[])
        : [],
      origin: body.origin || undefined,
      naturalLanguage: body.naturalLanguage || undefined,
    };

    let parsedFromNL: Partial<TravelRequest> | undefined;
    if (typeof body.naturalLanguage === "string" && body.naturalLanguage.trim()) {
      parsedFromNL = parseTravelIntent(body.naturalLanguage);
      request = mergeRequest(request, parsedFromNL);
    }

    if (request.budget < 100) {
      return NextResponse.json(
        { error: "Budget must be at least $100." },
        { status: 400 },
      );
    }

    const result = generateRecommendation(request);
    return NextResponse.json({ ...result, parsedFromNL });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate recommendation." },
      { status: 500 },
    );
  }
}
