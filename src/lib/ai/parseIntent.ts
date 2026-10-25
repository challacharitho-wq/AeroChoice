import { DESTINATIONS } from "@/lib/data/destinations";
import type {
  DestinationCategory,
  Season,
  TravelPurpose,
  TravelRequest,
} from "@/lib/types";

const SEASON_WORDS: Record<Season, string[]> = {
  spring: ["spring", "march", "april", "may"],
  summer: ["summer", "june", "july", "august"],
  fall: ["fall", "autumn", "september", "october", "november"],
  winter: ["winter", "december", "january", "february"],
};

const PURPOSE_WORDS: Record<TravelPurpose, string[]> = {
  leisure: ["leisure", "vacation", "holiday", "honeymoon", "relax", "getaway"],
  business: ["business", "work", "conference", "meeting", "corporate"],
  budget: ["budget", "cheap", "affordable", "backpack", "low cost", "shoestring"],
};

const PREFERENCE_WORDS: Record<DestinationCategory, string[]> = {
  beach: ["beach", "beaches", "coast", "island", "sea", "ocean", "surfing"],
  mountain: ["mountain", "mountains", "hills", "alps", "hiking"],
  city: ["city", "urban", "skyline", "metropolis"],
  culture: ["culture", "cultural", "temples", "art", "museums"],
  adventure: ["adventure", "adrenaline", "trek", "trekking", "safari"],
  nature: ["nature", "outdoors", "wildlife", "national park", "scenic"],
  nightlife: ["nightlife", "clubs", "party", "bars"],
  wellness: ["wellness", "spa", "yoga", "relaxing", "retreat"],
  food: ["food", "foodie", "cuisine", "culinary", "street food"],
  history: ["history", "historic", "heritage", "ruins", "ancient"],
};

function detectSeason(text: string): Season | undefined {
  for (const [season, words] of Object.entries(SEASON_WORDS) as [Season, string[]][]) {
    if (words.some((w) => text.includes(w))) return season;
  }
  return undefined;
}

function detectPurpose(text: string): TravelPurpose | undefined {
  for (const [purpose, words] of Object.entries(PURPOSE_WORDS) as [
    TravelPurpose,
    string[],
  ][]) {
    if (words.some((w) => text.includes(w))) return purpose;
  }
  return undefined;
}

function detectPreferences(text: string): DestinationCategory[] {
  const found: DestinationCategory[] = [];
  for (const [cat, words] of Object.entries(PREFERENCE_WORDS) as [
    DestinationCategory,
    string[],
  ][]) {
    if (words.some((w) => text.includes(w))) found.push(cat);
  }
  return found;
}

function detectBudget(text: string): number | undefined {
  const patterns = [
    /\$\s*([\d,]+(?:\.\d+)?)\s*(k)?/i,
    /([\d,]+(?:\.\d+)?)\s*(k)?\s*(?:usd|dollars?|bucks)/i,
    /budget\s*(?:of|is|:)?\s*\$?\s*([\d,]+(?:\.\d+)?)\s*(k)?/i,
    /under\s*\$?\s*([\d,]+(?:\.\d+)?)\s*(k)?/i,
  ];

  for (const re of patterns) {
    const m = text.match(re);
    if (m) {
      let n = parseFloat(m[1].replace(/,/g, ""));
      if (m[2]?.toLowerCase() === "k") n *= 1000;
      if (!Number.isNaN(n) && n > 0) return Math.round(n);
    }
  }
  return undefined;
}

function detectDays(text: string): number | undefined {
  const patterns = [
    /(\d+)\s*-?\s*days?/,
    /(\d+)\s*-?\s*nights?/,
    /for\s+(\d+)\s+days?/,
    /week\b/,
    /fortnight/,
  ];

  if (/\bfortnight\b/.test(text)) return 14;
  if (/\bweek\b/.test(text) && !/\bweekend\b/.test(text)) return 7;
  if (/\bweekend\b/.test(text)) return 3;

  for (const re of patterns.slice(0, 3)) {
    const m = text.match(re);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > 0 && n <= 60) return n;
    }
  }
  return undefined;
}

function detectTravelers(text: string): number | undefined {
  const m =
    text.match(/(\d+)\s*(?:people|persons|travelers|travellers|pax|adults)/) ||
    text.match(/(?:for|with)\s+(\d+)\s*(?:of us|friends)/) ||
    text.match(/\bcouple\b/) ||
    text.match(/\bsolo\b/) ||
    text.match(/\bfamily\s+of\s+(\d+)/);

  if (!m) {
    if (/\bsolo\b/.test(text)) return 1;
    if (/\bcouple\b/.test(text)) return 2;
    return undefined;
  }
  if (m[0].includes("couple")) return 2;
  if (m[0].includes("solo")) return 1;
  const n = parseInt(m[1], 10);
  return n > 0 && n <= 12 ? n : undefined;
}

function detectDestination(text: string): { id?: string; query?: string } {
  // Prefer longest name matches to avoid partial collisions.
  const ranked = [...DESTINATIONS].sort((a, b) => b.name.length - a.name.length);
  for (const d of ranked) {
    const name = d.name.toLowerCase();
    const country = d.country.toLowerCase();
    if (text.includes(name) || text.includes(d.id.replace(/-/g, " "))) {
      return { id: d.id, query: d.name };
    }
    // Country-only is weaker — only if unique-ish phrasing.
    if (text.includes(country) && country.length > 4) {
      // pick first destination in that country
      return { id: d.id, query: d.name };
    }
  }

  const toMatch = text.match(
    /(?:to|in|visit(?:ing)?|for)\s+([a-z][a-z\s]{1,30}?)(?:\s+in\s+(?:spring|summer|fall|autumn|winter|\d)|,|\.|$|for|with|under|on)/i,
  );
  if (toMatch) {
    return { query: toMatch[1].trim() };
  }
  return {};
}

/**
 * Rule-based natural language understanding for travel requests.
 * Works offline without API keys — ideal for demos and resumes.
 */
export function parseTravelIntent(utterance: string): Partial<TravelRequest> {
  const text = utterance.toLowerCase().replace(/\s+/g, " ").trim();
  if (!text) return {};

  const dest = detectDestination(text);
  const budget = detectBudget(text);
  const days = detectDays(text);
  const season = detectSeason(text);
  const purpose = detectPurpose(text);
  const travelers = detectTravelers(text);
  const preferences = detectPreferences(text);

  const partial: Partial<TravelRequest> = {
    naturalLanguage: utterance.trim(),
  };

  if (dest.id) partial.destinationId = dest.id;
  if (dest.query) partial.destinationQuery = dest.query;
  if (budget) partial.budget = budget;
  if (days) partial.days = days;
  if (season) partial.season = season;
  if (purpose) partial.purpose = purpose;
  if (travelers) partial.travelers = travelers;
  if (preferences.length) partial.preferences = preferences;

  return partial;
}

export function mergeRequest(
  base: TravelRequest,
  parsed: Partial<TravelRequest>,
): TravelRequest {
  return {
    ...base,
    ...parsed,
    preferences: parsed.preferences?.length
      ? parsed.preferences
      : base.preferences,
    naturalLanguage: parsed.naturalLanguage ?? base.naturalLanguage,
  };
}
