import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About NEARLI",
  description:
    "Why we built NEARLI — a calmer digital togetherness platform for couples and friends across physical distance.",
};

export default function AboutPage() {
  return (
    <div className="pt-28 pb-20 sm:pt-36">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
          About NEARLI
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.025em] text-plum">
          Two people. One little world.
        </h1>
        <p className="text-base leading-relaxed text-muted">
          NEARLI (pronounced <em>Near-lee</em>) was created for a simple truth: staying close across cities and time zones shouldn&apos;t feel like repeating the same small talk over a glitchy call or wading through noisy gaming portals.
        </p>
        <p className="text-base leading-relaxed text-muted">
          Whether you&apos;re in a long-distance relationship, married in different cities, or best friends living in separate countries, NEARLI gives you one warm, private corner to play, talk, draw, and save memories together.
        </p>
        <div className="pt-4">
          <Link
            href="/start"
            className="inline-flex items-center gap-2 rounded-full bg-plum px-7 py-3.5 text-sm font-semibold text-ivory hover:bg-midnight"
          >
            <span>Create Your Private Room</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
