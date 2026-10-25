import { CheckCircle2, CircleAlert, Compass, PiggyBank } from "lucide-react";
import { CostBars } from "@/components/CostBars";
import { decisionLabel, formatMoney } from "@/lib/format";
import type { RecommendationResult } from "@/lib/types";

export function ResultsPanel({ result }: { result: RecommendationResult }) {
  const { primary, alternatives, decision, summary, parsedFromNL } = result;

  return (
    <div className="space-y-6 animate-rise">
      <div className="soft-panel rounded-3xl p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <DecisionBadge decision={decision} />
          {parsedFromNL && Object.keys(parsedFromNL).length > 1 && (
            <span className="rounded-full bg-sky px-3 py-1 text-xs font-semibold text-navy-mid">
              Parsed from natural language
            </span>
          )}
        </div>
        <p className="mt-4 text-lg leading-relaxed text-ink md:text-xl">{summary}</p>
      </div>

      {primary && (
        <div className="soft-panel rounded-3xl p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">
                Primary destination
              </p>
              <h2 className="font-display mt-1 text-3xl font-bold text-ink">
                {primary.destination.name}
              </h2>
              <p className="mt-1 text-muted">
                {primary.destination.country} · {primary.destination.vibe}
              </p>
            </div>
            <BudgetPill within={primary.withinBudget} delta={primary.budgetDelta} />
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
            {primary.destination.description}
          </p>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <CostBars costs={primary.costs} />
            <div className="space-y-4">
              <Metric
                label="Season fit"
                value={primary.season.label}
                note={primary.season.note}
              />
              <Metric
                label="Overall fit score"
                value={`${Math.round(primary.fitScore * 100)}%`}
                note="Combines budget headroom, season quality, and preference match."
              />
              <Metric
                label="Preference match"
                value={`${Math.round(primary.preferenceMatch * 100)}%`}
                note={
                  primary.destination.categories.slice(0, 4).join(" · ") ||
                  "No preferences selected"
                }
              />
            </div>
          </div>
        </div>
      )}

      {alternatives.length > 0 && (
        <div>
          <div className="mb-4 flex items-center gap-2">
            <Compass className="h-5 w-5 text-teal-deep" />
            <h3 className="font-display text-2xl font-bold text-ink">
              {decision === "switch" || decision === "stretch"
                ? "Smarter alternatives"
                : "Also worth comparing"}
            </h3>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {alternatives.map((alt) => (
              <article
                key={alt.evaluation.destination.id}
                className="soft-panel rounded-3xl p-5 transition hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-display text-xl font-bold text-ink">
                      {alt.evaluation.destination.name}
                    </h4>
                    <p className="text-sm text-muted">
                      {alt.evaluation.destination.country}
                    </p>
                  </div>
                  {alt.savings > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-teal/15 px-2.5 py-1 text-xs font-bold text-teal-deep">
                      <PiggyBank className="h-3.5 w-3.5" />
                      Save {formatMoney(alt.savings)}
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm text-muted">
                  {alt.evaluation.destination.vibe}
                </p>
                <p className="mt-3 font-display text-lg font-bold text-ink">
                  {formatMoney(alt.evaluation.costs.total)}
                </p>
                <p className="text-xs text-muted">
                  Season: {alt.evaluation.season.label} · Similarity{" "}
                  {Math.round(alt.similarityScore * 100)}%
                </p>
                <ul className="mt-4 space-y-2">
                  {alt.reasons.map((reason) => (
                    <li key={reason} className="flex gap-2 text-sm text-ink/90">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function DecisionBadge({ decision }: { decision: string }) {
  const styles: Record<string, string> = {
    go: "bg-success/15 text-success",
    stretch: "bg-warn/15 text-warn",
    switch: "bg-danger/10 text-danger",
    explore: "bg-sky text-navy-mid",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${styles[decision] ?? styles.explore}`}
    >
      {decisionLabel(decision)}
    </span>
  );
}

function BudgetPill({ within, delta }: { within: boolean; delta: number }) {
  if (within) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-3 py-1.5 text-sm font-semibold text-success">
        <CheckCircle2 className="h-4 w-4" />
        Under budget by {formatMoney(delta)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-danger/10 px-3 py-1.5 text-sm font-semibold text-danger">
      <CircleAlert className="h-4 w-4" />
      Over by {formatMoney(Math.abs(delta))}
    </span>
  );
}

function Metric({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note: string;
}) {
  return (
    <div className="rounded-2xl bg-white/70 p-4 ring-1 ring-line">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
        {label}
      </p>
      <p className="font-display mt-1 text-2xl font-bold capitalize text-ink">{value}</p>
      <p className="mt-1 text-sm text-muted">{note}</p>
    </div>
  );
}
