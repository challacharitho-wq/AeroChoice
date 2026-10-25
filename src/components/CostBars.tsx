import { formatMoney } from "@/lib/format";
import type { CostBreakdown } from "@/lib/types";

const LABELS: { key: keyof Omit<CostBreakdown, "total">; label: string }[] = [
  { key: "flights", label: "Flights" },
  { key: "hotels", label: "Hotels" },
  { key: "food", label: "Food" },
  { key: "transport", label: "Transport" },
  { key: "activities", label: "Activities" },
];

export function CostBars({ costs }: { costs: CostBreakdown }) {
  const max = Math.max(...LABELS.map((l) => costs[l.key]), 1);

  return (
    <div className="space-y-3">
      {LABELS.map(({ key, label }) => {
        const value = costs[key];
        const width = Math.max(6, (value / max) * 100);
        return (
          <div key={key}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-muted">{label}</span>
              <span className="font-semibold text-ink">{formatMoney(value)}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-sky/70">
              <div
                className="h-full rounded-full bg-teal transition-all duration-500"
                style={{ width: `${width}%` }}
              />
            </div>
          </div>
        );
      })}
      <div className="flex items-center justify-between border-t border-line pt-3">
        <span className="font-display font-bold text-ink">Estimated total</span>
        <span className="font-display text-xl font-bold text-teal-deep">
          {formatMoney(costs.total)}
        </span>
      </div>
    </div>
  );
}
