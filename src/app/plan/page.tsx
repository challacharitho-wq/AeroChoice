import { TripPlanner } from "@/components/TripPlanner";

export const metadata = {
  title: "Plan a trip · AeroChoice",
  description: "Estimate costs, check seasons, and get cheaper destination alternatives.",
};

export default function PlanPage() {
  return (
    <div className="min-h-screen bg-mist">
      <div className="hero-sky relative overflow-hidden pb-16 pt-28 md:pb-20 md:pt-32">
        <div className="grain absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-5 md:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber">
            Trip planner
          </p>
          <h1 className="font-display mt-3 max-w-3xl text-4xl font-bold text-white md:text-5xl">
            Tell AeroChoice what you want. Get a decision, not just a list.
          </h1>
          <p className="mt-4 max-w-2xl text-white/75">
            Compare estimated expenses against your budget, validate the travel season, and
            receive similar destinations that cost less — with reasons and savings.
          </p>
        </div>
      </div>

      <div className="relative z-10 mx-auto -mt-8 max-w-6xl px-5 pb-20 md:-mt-10 md:px-8">
        <TripPlanner />
      </div>
    </div>
  );
}
