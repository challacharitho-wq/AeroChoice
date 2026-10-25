import type { Destination, Season, SeasonAssessment } from "@/lib/types";

export function assessSeason(destination: Destination, season: Season): SeasonAssessment {
  if (destination.bestSeasons.includes(season)) {
    return {
      score: 1,
      label: "excellent",
      note: `${season} is one of the best times to visit ${destination.name}.`,
    };
  }

  if (destination.avoidSeasons?.includes(season)) {
    return {
      score: 0.25,
      label: "poor",
      note: `${season} is generally a weaker season for ${destination.name} (weather, crowds, or closures).`,
    };
  }

  return {
    score: 0.65,
    label: "fair",
    note: `${destination.name} is doable in ${season}, but not at its seasonal peak.`,
  };
}
