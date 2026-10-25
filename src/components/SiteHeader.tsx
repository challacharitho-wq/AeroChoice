"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plane } from "lucide-react";

export function SiteHeader() {
  const pathname = usePathname();
  const onPlan = pathname?.startsWith("/plan");

  return (
    <header className="absolute inset-x-0 top-0 z-40">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
        <Link href="/" className="group flex items-center gap-2.5 text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber text-navy transition group-hover:scale-105">
            <Plane className="h-4 w-4" strokeWidth={2.5} />
          </span>
          <span className="font-display text-xl font-bold tracking-tight">AeroChoice</span>
        </Link>
        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/#how"
            className="hidden rounded-full px-3 py-2 text-sm font-medium text-white/80 transition hover:text-white sm:inline"
          >
            How it works
          </Link>
          <Link
            href="/plan"
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              onPlan
                ? "bg-white text-navy"
                : "bg-white/10 text-white ring-1 ring-white/25 hover:bg-white/15"
            }`}
          >
            Plan a trip
          </Link>
        </nav>
      </div>
    </header>
  );
}
