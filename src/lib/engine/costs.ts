import type {
  CostBreakdown,
  Destination,
  Season,
  TravelPurpose,
} from "@/lib/types";

const PURPOSE_MULTIPLIERS: Record<
  TravelPurpose,
  { flight: number; hotel: number; food: number; transport: number; activities: number }
> = {
  leisure: { flight: 1, hotel: 1, food: 1, transport: 1, activities: 1 },
  business: { flight: 1.25, hotel: 1.45, food: 1.2, transport: 1.15, activities: 0.7 },
  budget: { flight: 0.85, hotel: 0.7, food: 0.75, transport: 0.8, activities: 0.7 },
};

/** Peak/off-peak cost pressure by season (generic global adjustment). */
const SEASON_COST: Record<Season, number> = {
  spring: 1.05,
  summer: 1.15,
  fall: 1.0,
  winter: 0.95,
};

function roundMoney(n: number): number {
  return Math.round(n);
}

export function estimateTripCost(
  destination: Destination,
  days: number,
  travelers: number,
  season: Season,
  purpose: TravelPurpose,
): CostBreakdown {
  const m = PURPOSE_MULTIPLIERS[purpose];
  const seasonMult = SEASON_COST[season];
  const nights = Math.max(days - 1, 1);
  const pax = Math.max(travelers, 1);

  // Flights scale per traveler; lodging assumes shared rooms for pairs when possible.
  const roomFactor = Math.ceil(pax / 2);
  const flights = destination.baseCosts.flight * m.flight * seasonMult * pax;
  const hotels =
    destination.baseCosts.hotelPerNight * m.hotel * seasonMult * nights * roomFactor;
  const food = destination.baseCosts.foodPerDay * m.food * days * pax;
  const transport = destination.baseCosts.transportPerDay * m.transport * days * pax;
  const activities =
    destination.baseCosts.activitiesPerDay * m.activities * days * pax;

  const total = flights + hotels + food + transport + activities;

  return {
    flights: roundMoney(flights),
    hotels: roundMoney(hotels),
    food: roundMoney(food),
    transport: roundMoney(transport),
    activities: roundMoney(activities),
    total: roundMoney(total),
  };
}
