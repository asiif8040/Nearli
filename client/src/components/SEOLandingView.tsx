import React from "react";
import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import {
  GAMES_CATALOG,
  type SEOLandingPage,
} from "@/data/catalog";

export function SEOLandingView({ page }: { page: SEOLandingPage }) {
  const recommended = GAMES_CATALOG.filter((g) =>
    page.recommendedGames.includes(g.slug)
  );

  return (
    <div className="pt-28 pb-20 sm:pt-36">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-muted flex items-center gap-2">
          <Link href="/" className="hover:text-plum">Home</Link>
          <span>/</span>
          <span className="text-plum font-medium">{page.title}</span>
        </nav>

        {/* Hero */}
        <header className="space-y-5 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blush px-3.5 py-1 text-xs font-semibold text-plum">
            <Sparkles className="h-3.5 w-3.5 text-coral-deep" />
            {page.eyebrow}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.025em] text-plum leading-[1.08]">
            {page.headline}
          </h1>
          <p className="text-base sm:text-lg text-muted leading-relaxed">
            {page.intro}
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href={page.ctaHref}
              className="inline-flex items-center gap-2 rounded-full bg-plum px-7 py-3.5 text-sm font-semibold text-ivory hover:bg-midnight"
            >
              <span>{page.ctaLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/explore"
              className="inline-flex items-center gap-2 rounded-full border border-border-warm bg-white px-6 py-3.5 text-sm font-semibold text-plum hover:bg-blush/40"
            >
              Explore All Activities
            </Link>
          </div>
        </header>

        {/* Highlights */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {page.highlights.map((h) => (
            <div
              key={h.title}
              className="rounded-3xl border border-border-warm bg-white p-6 space-y-2 shadow-xs"
            >
              <h2 className="font-display text-xl font-medium text-plum">
                {h.title}
              </h2>
              <p className="text-sm leading-relaxed text-muted">{h.body}</p>
            </div>
          ))}
        </section>

        {/* Recommended Playable Games */}
        <section className="space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-plum">
            Recommended on NEARLI
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {recommended.map((game) => (
              <Link
                key={game.slug}
                href={`/games/${game.slug}`}
                className="group flex items-start gap-4 rounded-2xl border border-border-warm bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-editorial"
              >
                <span className="text-3xl">{game.emoji}</span>
                <div className="space-y-1 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-medium text-plum group-hover:text-coral-deep transition">
                      {game.title}
                    </h3>
                    <span className="text-[11px] font-medium text-muted">
                      {game.duration}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-muted">
                    {game.shortDescription}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Practical Tips */}
        <section className="rounded-[28px] border border-border-warm bg-ivory-deep/75 p-7 sm:p-9 space-y-4">
          <h2 className="font-display text-2xl font-medium text-plum">
            Ideas to make tonight even better
          </h2>
          <ul className="space-y-3">
            {page.tips.map((tip) => (
              <li key={tip} className="flex items-start gap-3 text-sm text-plum/85">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-coral/25 text-coral-deep">
                  <Check className="h-3 w-3" />
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
