import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Scale, Sparkles } from "lucide-react";

export default function HomePage() {
  return (
    <>
      <section className="relative min-h-[100svh] overflow-hidden hero-sky text-white">
        <div className="grain absolute inset-0" aria-hidden />
        <div
          className="pointer-events-none absolute -right-20 top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl animate-drift"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute bottom-16 left-10 h-56 w-56 rounded-full bg-teal/30 blur-3xl animate-drift"
          style={{ animationDelay: "1.5s" }}
          aria-hidden
        />

        <div className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-5 pb-16 pt-28 md:justify-center md:px-8 md:pb-24 md:pt-24">
          <p className="animate-rise font-display text-5xl font-bold leading-none tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">
            AeroChoice
          </p>
          <h1 className="animate-rise-delay mt-5 max-w-2xl text-2xl font-medium leading-snug text-white/95 sm:text-3xl md:text-4xl">
            Decide where to go — and what to do when the budget says no.
          </h1>
          <p className="animate-rise-delay-2 mt-4 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
            An AI travel decision assistant that estimates trip costs, checks seasonal fit,
            and automatically suggests cheaper destinations with a similar experience.
          </p>
          <div className="animate-rise-delay-2 mt-8 flex flex-wrap items-center gap-3">
            <Link href="/plan" className="btn-primary">
              Start planning <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#how" className="btn-secondary">
              See how it works
            </a>
          </div>
        </div>
      </section>

      <section id="how" className="bg-mist px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-deep">
            Decision engine
          </p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-bold text-ink md:text-4xl">
            From natural language to a clear travel call.
          </h2>
          <p className="mt-4 max-w-2xl text-muted">
            Built as a working decision system — not just a pretty form. Costs, seasons, and
            destination similarity are scored together so you can defend the recommendation in
            an interview.
          </p>

          <div className="mt-12 grid gap-10 md:grid-cols-3">
            <Feature
              icon={<Sparkles className="h-5 w-5" />}
              title="Understand the ask"
              body="Parse destination, budget, season, purpose, and preferences from a guided form or a natural-language prompt."
            />
            <Feature
              icon={<Scale className="h-5 w-5" />}
              title="Score the trip"
              body="Estimate flights, hotels, food, transport, and activities. Flag budget fit and seasonal suitability."
            />
            <Feature
              icon={<Compass className="h-5 w-5" />}
              title="Suggest smarter swaps"
              body="If the plan overshoots budget, rank similar destinations and explain savings in plain language."
            />
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-white px-5 py-20 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-3xl font-bold text-ink md:text-4xl">
              Ready to pressure-test a trip idea?
            </h2>
            <p className="mt-3 max-w-lg text-muted">
              Try something like “Beach trip to Bali in December for 7 days under $1800.”
            </p>
          </div>
          <Link href="/plan" className="btn-primary !rounded-full">
            Open the planner <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="bg-navy px-5 py-8 text-sm text-white/55 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-display font-semibold text-white/80">AeroChoice</span>
          <span>AI travel decision assistant · resume project demo</span>
        </div>
      </footer>
    </>
  );
}

function Feature({
  icon,
  title,
  body,
}: {
  icon: ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div>
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-teal/15 text-teal-deep">
        {icon}
      </div>
      <h3 className="font-display text-xl font-bold text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
    </div>
  );
}
