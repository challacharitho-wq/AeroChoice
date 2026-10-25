export type Season = "spring" | "summer" | "fall" | "winter";
export type TravelPurpose = "leisure" | "business" | "budget";
export type DestinationCategory =
  | "beach"
  | "mountain"
  | "city"
  | "culture"
  | "adventure"
  | "nature"
  | "nightlife"
  | "wellness"
  | "food"
  | "history";

export interface Destination {
  id: string;
  name: string;
  country: string;
  region: string;
  categories: DestinationCategory[];
  activities: string[];
  bestSeasons: Season[];
  avoidSeasons?: Season[];
  costTier: 1 | 2 | 3 | 4 | 5;
  baseCosts: {
    flight: number;
    hotelPerNight: number;
    foodPerDay: number;
    transportPerDay: number;
    activitiesPerDay: number;
  };
  similarTo: string[];
  description: string;
  vibe: string;
  imageHint: string;
}

export interface TravelRequest {
  destinationId?: string;
  destinationQuery?: string;
  budget: number;
  days: number;
  season: Season;
  purpose: TravelPurpose;
  travelers: number;
  preferences: DestinationCategory[];
  origin?: string;
  naturalLanguage?: string;
  currency?: string;
}

export interface CostBreakdown {
  flights: number;
  hotels: number;
  food: number;
  transport: number;
  activities: number;
  total: number;
}

export interface SeasonAssessment {
  score: number;
  label: "excellent" | "good" | "fair" | "poor";
  note: string;
}

export interface DestinationEvaluation {
  destination: Destination;
  costs: CostBreakdown;
  withinBudget: boolean;
  budgetDelta: number;
  season: SeasonAssessment;
  fitScore: number;
  preferenceMatch: number;
}

export interface AlternativeSuggestion {
  evaluation: DestinationEvaluation;
  savings: number;
  similarityScore: number;
  reasons: string[];
}

export interface RecommendationResult {
  request: TravelRequest;
  primary: DestinationEvaluation | null;
  primaryResolvedName: string | null;
  alternatives: AlternativeSuggestion[];
  summary: string;
  decision: "go" | "stretch" | "switch" | "explore";
  parsedFromNL?: Partial<TravelRequest>;
}
