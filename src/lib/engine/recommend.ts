import { DESTINATIONS, getDestinationById, searchDestinations } from "@/lib/data/destinations";
import { estimateTripCost } from "@/lib/engine/costs";
import { assessSeason } from "@/lib/engine/season";
import { preferenceMatch, similarityScore } from "@/lib/engine/similarity";
import type {
  AlternativeSuggestion,
  Destination,
  DestinationEvaluation,
  RecommendationResult,
  TravelRequest,
} from "@/lib/types";

function evaluateDestination(
  destination: Destination,
  request: TravelRequest,
): DestinationEvaluation {
  const costs = estimateTripCost(
    destination,
    request.days,
    request.travelers,
    request.season,
    request.purpose,
  );
  const season = assessSeason(destination, request.season);
  const pref = preferenceMatch(destination, request.preferences);
  const withinBudget = costs.total <= request.budget;
  const budgetRatio = request.budget > 0 ? Math.min(request.budget / costs.total, 1.2) : 0;

  // Fit: budget health + season + preference alignment + purpose lean.
  const budgetScore = withinBudget
    ? 0.5 + 0.3 * Math.min((request.budget - costs.total) / request.budget, 0.4)
    : Math.max(0, 0.35 * budgetRatio);

  const purposeBoost =
    request.purpose === "budget" && destination.costTier <= 2
      ? 0.08
      : request.purpose === "business" && destination.categories.includes("city")
        ? 0.08
        : request.purpose === "leisure"
          ? 0.04
          : 0;

  const fitScore = Math.min(
    1,
    budgetScore + season.score * 0.25 + pref * 0.2 + purposeBoost,
  );

  return {
    destination,
    costs,
    withinBudget,
    budgetDelta: request.budget - costs.total,
    season,
    fitScore,
    preferenceMatch: pref,
  };
}

function resolvePrimary(request: TravelRequest): Destination | null {
  if (request.destinationId) {
    return getDestinationById(request.destinationId) ?? null;
  }
  if (request.destinationQuery) {
    const hits = searchDestinations(request.destinationQuery);
    return hits[0] ?? null;
  }
  return null;
}

function buildReasons(
  primary: DestinationEvaluation | null,
  alt: DestinationEvaluation,
  similarity: number,
  savings: number,
): string[] {
  const reasons: string[] = [];
  const dest = alt.destination;

  if (savings > 0) {
    reasons.push(
      `Estimated savings of about $${savings.toLocaleString()} versus your original plan.`,
    );
  }

  if (alt.withinBudget) {
    reasons.push(
      `Fits your budget at about $${alt.costs.total.toLocaleString()} total.`,
    );
  }

  if (primary) {
    const shared = dest.categories.filter((c) =>
      primary.destination.categories.includes(c),
    );
    if (shared.length) {
      reasons.push(
        `Similar experience profile: ${shared.slice(0, 3).join(", ")}.`,
      );
    }
  } else if (dest.categories.length) {
    reasons.push(`Strong match for ${dest.categories.slice(0, 3).join(", ")}.`);
  }

  if (alt.season.label === "excellent") {
    reasons.push(`${dest.name} is in a great season during your travel window.`);
  } else if (primary && primary.season.score < alt.season.score) {
    reasons.push(`Better seasonal timing than your original destination.`);
  }

  if (similarity >= 0.55) {
    reasons.push(`High similarity score (${Math.round(similarity * 100)}%) to your preferred vibe.`);
  }

  if (dest.costTier <= 2) {
    reasons.push(`Lower overall cost tier keeps daily spend more manageable.`);
  }

  return reasons.slice(0, 4);
}

function pickAlternatives(
  request: TravelRequest,
  primary: DestinationEvaluation | null,
): AlternativeSuggestion[] {
  const candidates = DESTINATIONS.filter((d) => d.id !== primary?.destination.id);

  const ranked = candidates
    .map((d) => {
      const evaluation = evaluateDestination(d, request);
      const similarity = primary
        ? similarityScore(primary.destination, d)
        : preferenceMatch(d, request.preferences);

      const savings = primary
        ? Math.max(0, primary.costs.total - evaluation.costs.total)
        : Math.max(0, request.budget - evaluation.costs.total);

      // Prefer cheaper, in-budget, similar, good-season options.
      const overBudgetPenalty = evaluation.withinBudget ? 0 : 0.25;
      const savingsBoost = primary
        ? Math.min(savings / Math.max(primary.costs.total, 1), 0.35)
        : 0;
      const underBudgetBoost = evaluation.withinBudget ? 0.2 : 0;

      const rankScore =
        evaluation.fitScore * 0.35 +
        similarity * 0.4 +
        savingsBoost +
        underBudgetBoost +
        evaluation.season.score * 0.1 -
        overBudgetPenalty;

      return { evaluation, similarity, savings, rankScore };
    })
    .filter((x) => {
      if (!primary) {
        return (
          (x.evaluation.withinBudget || x.evaluation.fitScore > 0.45) &&
          x.similarity >= 0.25
        );
      }
      // Keep alternatives experience-similar; when over budget, require meaningful savings.
      if (!primary.withinBudget) {
        return (
          x.evaluation.costs.total < primary.costs.total * 0.92 &&
          x.similarity >= 0.4
        );
      }
      return x.similarity >= 0.4 && x.evaluation.withinBudget;
    })
    .sort((a, b) => b.rankScore - a.rankScore)
    .slice(0, 3);

  return ranked.map((r) => ({
    evaluation: r.evaluation,
    savings: Math.round(r.savings),
    similarityScore: r.similarity,
    reasons: buildReasons(primary, r.evaluation, r.similarity, Math.round(r.savings)),
  }));
}

function buildSummary(result: Omit<RecommendationResult, "summary">): string {
  const { primary, alternatives, decision, request } = result;

  if (!primary) {
    if (alternatives.length) {
      const top = alternatives[0].evaluation.destination;
      return `Based on your ${request.purpose} trip preferences, season, and $${request.budget.toLocaleString()} budget for ${request.days} days, AeroChoice recommends starting with ${top.name}.`;
    }
    return `We couldn't match a destination in our knowledge base. Try adjusting budget, season, or preferences.`;
  }

  const name = primary.destination.name;
  const total = primary.costs.total;

  if (decision === "go") {
    return `${name} looks like a strong fit: estimated $${total.toLocaleString()} for ${request.travelers} traveler(s) over ${request.days} days, within your $${request.budget.toLocaleString()} budget, with ${primary.season.label} seasonal suitability.`;
  }

  if (decision === "stretch") {
    const over = Math.abs(primary.budgetDelta);
    return `${name} is close but about $${over.toLocaleString()} over budget. You could trim activities/hotels, or consider the alternatives below that preserve a similar experience for less.`;
  }

  if (decision === "switch" && alternatives.length) {
    const alt = alternatives[0].evaluation.destination;
    const save = alternatives[0].savings;
    return `${name} is estimated at $${total.toLocaleString()}, which exceeds your $${request.budget.toLocaleString()} budget. ${alt.name} offers a similar ${primary.destination.categories.slice(0, 2).join("/")} experience and could save about $${save.toLocaleString()}.`;
  }

  return `Here's how AeroChoice scored ${name} against your budget, season, and preferences.`;
}

export function generateRecommendation(request: TravelRequest): RecommendationResult {
  const resolved = resolvePrimary(request);
  const primary = resolved ? evaluateDestination(resolved, request) : null;
  const alternatives = pickAlternatives(request, primary);

  let decision: RecommendationResult["decision"];
  if (!primary) {
    decision = "explore";
  } else if (primary.withinBudget && primary.season.score >= 0.6) {
    decision = "go";
  } else if (!primary.withinBudget && primary.costs.total <= request.budget * 1.15) {
    decision = "stretch";
  } else if (!primary.withinBudget) {
    decision = "switch";
  } else {
    decision = "go";
  }

  const partial: Omit<RecommendationResult, "summary"> = {
    request,
    primary,
    primaryResolvedName: primary?.destination.name ?? null,
    alternatives,
    decision,
  };

  return {
    ...partial,
    summary: buildSummary(partial),
  };
}
