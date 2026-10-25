import type { Destination, DestinationCategory } from "@/lib/types";

function jaccard(a: string[], b: string[]): number {
  if (!a.length && !b.length) return 1;
  const setA = new Set(a);
  const setB = new Set(b);
  let inter = 0;
  for (const x of setA) if (setB.has(x)) inter += 1;
  const union = new Set([...a, ...b]).size;
  return union === 0 ? 0 : inter / union;
}

export function categoryOverlap(
  a: DestinationCategory[],
  b: DestinationCategory[],
): number {
  return jaccard(a, b);
}

export function preferenceMatch(
  destination: Destination,
  preferences: DestinationCategory[],
): number {
  if (!preferences.length) return 0.7;
  const hits = preferences.filter((p) => destination.categories.includes(p)).length;
  return hits / preferences.length;
}

export function similarityScore(a: Destination, b: Destination): number {
  if (a.id === b.id) return 1;

  const linked =
    a.similarTo.includes(b.id) || b.similarTo.includes(a.id) ? 0.25 : 0;

  const cats = categoryOverlap(a.categories, b.categories) * 0.45;
  const acts = jaccard(a.activities, b.activities) * 0.2;
  const region = a.region === b.region ? 0.1 : 0;
  const costProximity =
    1 - Math.min(Math.abs(a.costTier - b.costTier) / 4, 1);

  return Math.min(1, linked + cats + acts + region + costProximity * 0.1);
}
