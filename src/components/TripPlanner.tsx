"use client";

import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Loader2, MessageSquareText, SlidersHorizontal } from "lucide-react";
import { ResultsPanel } from "@/components/ResultsPanel";
import type {
  DestinationCategory,
  RecommendationResult,
  Season,
  TravelPurpose,
} from "@/lib/types";

type DestOption = {
  id: string;
  name: string;
  country: string;
  categories: DestinationCategory[];
  costTier: number;
};

const PREFS: { id: DestinationCategory; label: string }[] = [
  { id: "beach", label: "Beach" },
  { id: "city", label: "City" },
  { id: "culture", label: "Culture" },
  { id: "adventure", label: "Adventure" },
  { id: "nature", label: "Nature" },
  { id: "food", label: "Food" },
  { id: "nightlife", label: "Nightlife" },
  { id: "wellness", label: "Wellness" },
  { id: "history", label: "History" },
  { id: "mountain", label: "Mountain" },
];

const EXAMPLES = [
  "Beach trip to Bali in December for 7 days under $1800 for 2 people",
  "Budget city break to Paris in spring, 5 days, $1200 solo",
  "Business trip to Dubai in winter for 4 days, budget $3500",
  "Adventure in Queenstown this summer for a week with $4000",
];

export function TripPlanner() {
  const [mode, setMode] = useState<"form" | "nl">("form");
  const [destinations, setDestinations] = useState<DestOption[]>([]);
  const [destinationId, setDestinationId] = useState("bali");
  const [budget, setBudget] = useState(2000);
  const [days, setDays] = useState(7);
  const [season, setSeason] = useState<Season>("winter");
  const [purpose, setPurpose] = useState<TravelPurpose>("leisure");
  const [travelers, setTravelers] = useState(2);
  const [preferences, setPreferences] = useState<DestinationCategory[]>([
    "beach",
    "culture",
  ]);
  const [naturalLanguage, setNaturalLanguage] = useState(EXAMPLES[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RecommendationResult | null>(null);

  useEffect(() => {
    fetch("/api/destinations")
      .then((r) => r.json())
      .then((data) => setDestinations(data.destinations ?? []))
      .catch(() => setDestinations([]));
  }, []);

  const selected = useMemo(
    () => destinations.find((d) => d.id === destinationId),
    [destinations, destinationId],
  );

  function togglePref(id: DestinationCategory) {
    setPreferences((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload =
      mode === "nl"
        ? {
            naturalLanguage,
            budget,
            days,
            season,
            purpose,
            travelers,
            preferences,
          }
        : {
            destinationId,
            budget,
            days,
            season,
            purpose,
            travelers,
            preferences,
          };

    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
      <form
        onSubmit={onSubmit}
        className="soft-panel h-fit rounded-3xl p-5 shadow-sm md:p-6"
      >
        <div className="mb-5 flex rounded-full bg-sky/60 p-1">
          <ModeButton
            active={mode === "form"}
            onClick={() => setMode("form")}
            icon={<SlidersHorizontal className="h-4 w-4" />}
            label="Guided"
          />
          <ModeButton
            active={mode === "nl"}
            onClick={() => setMode("nl")}
            icon={<MessageSquareText className="h-4 w-4" />}
            label="Natural language"
          />
        </div>

        {mode === "nl" ? (
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-ink">
              Describe your trip
            </label>
            <textarea
              className="input-field min-h-32 resize-y"
              value={naturalLanguage}
              onChange={(e) => setNaturalLanguage(e.target.value)}
              placeholder="I want a beach vacation to Bali..."
              required
            />
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setNaturalLanguage(ex)}
                  className="rounded-full bg-white px-3 py-1.5 text-left text-xs text-muted ring-1 ring-line transition hover:text-ink"
                >
                  {ex.length > 48 ? `${ex.slice(0, 48)}…` : ex}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted">
              Fallback fields below fill gaps the parser doesn&apos;t extract.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <Field label="Destination">
              <select
                className="input-field"
                value={destinationId}
                onChange={(e) => setDestinationId(e.target.value)}
              >
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}, {d.country}
                  </option>
                ))}
              </select>
              {selected && (
                <p className="mt-1.5 text-xs text-muted">
                  Cost tier {selected.costTier}/5 ·{" "}
                  {selected.categories.slice(0, 3).join(", ")}
                </p>
              )}
            </Field>
          </div>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Budget (USD)">
            <input
              type="number"
              min={100}
              className="input-field"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              required
            />
          </Field>
          <Field label="Days">
            <input
              type="number"
              min={2}
              max={30}
              className="input-field"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              required
            />
          </Field>
          <Field label="Season">
            <select
              className="input-field"
              value={season}
              onChange={(e) => setSeason(e.target.value as Season)}
            >
              <option value="spring">Spring</option>
              <option value="summer">Summer</option>
              <option value="fall">Fall</option>
              <option value="winter">Winter</option>
            </select>
          </Field>
          <Field label="Travelers">
            <input
              type="number"
              min={1}
              max={8}
              className="input-field"
              value={travelers}
              onChange={(e) => setTravelers(Number(e.target.value))}
              required
            />
          </Field>
        </div>

        <Field label="Trip purpose" className="mt-4">
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ["leisure", "Leisure"],
                ["business", "Business"],
                ["budget", "Budget"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setPurpose(id)}
                className={`rounded-xl px-2 py-2.5 text-sm font-semibold transition ${
                  purpose === id
                    ? "bg-navy text-white"
                    : "bg-white text-muted ring-1 ring-line hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Preferences" className="mt-4">
          <div className="flex flex-wrap gap-2">
            {PREFS.map((p) => {
              const on = preferences.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => togglePref(p.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    on
                      ? "bg-teal text-white"
                      : "bg-white text-muted ring-1 ring-line hover:text-ink"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </Field>

        {error && (
          <p className="mt-4 rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary mt-6 w-full !rounded-2xl disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Running decision engine…
            </>
          ) : (
            "Get recommendation"
          )}
        </button>
      </form>

      <div>
        {result ? (
          <ResultsPanel result={result} />
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  );
}

function ModeButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition ${
        active ? "bg-white text-navy shadow-sm" : "text-muted hover:text-ink"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-sm font-semibold text-ink">{label}</label>
      {children}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-full min-h-80 flex-col justify-center rounded-3xl border border-dashed border-line bg-white/50 p-8 text-center">
      <p className="font-display text-2xl font-bold text-ink">Your decision brief</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
        Submit a plan to see cost breakdowns, season scores, and automatic alternative
        destinations when the original idea is too expensive.
      </p>
      <p className="mt-6 text-xs uppercase tracking-[0.16em] text-teal-deep">
        Tip: try Bali in winter with a tight budget
      </p>
    </div>
  );
}
