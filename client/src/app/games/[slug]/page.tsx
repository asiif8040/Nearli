import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Info, Users } from "lucide-react";
import { GAMES_CATALOG } from "@/data/catalog";
import { GamePlayerClient } from "@/components/games/GamePlayerClient";
import { getSiteUrl } from "@/lib/utils";

export function generateStaticParams() {
  return GAMES_CATALOG.map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const game = GAMES_CATALOG.find((g) => g.slug === slug);
  if (!game) return { title: "Game Not Found" };
  return {
    title: `${game.title} — Play for Two`,
    description: game.shortDescription,
    alternates: { canonical: `${getSiteUrl()}/games/${game.slug}` },
  };
}

export default async function GamePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const game = GAMES_CATALOG.find((g) => g.slug === slug);
  if (!game) notFound();

  const related = GAMES_CATALOG.filter((g) => g.slug !== game.slug && g.playable).slice(0, 3);

  return (
    <div className="pt-28 pb-20 sm:pt-36">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-plum transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Explore</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blush px-3 py-1 text-[11px] font-semibold text-plum">
            <Users className="h-3 w-3 text-coral-deep" />
            {game.players} · {game.duration}
          </span>
        </div>

        {/* Title */}
        <div className="space-y-3">
          <span className="inline-block rounded-full bg-lavender/40 px-3 py-1 text-xs font-semibold text-plum">
            {game.category}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.025em] text-plum">
            {game.emoji} {game.title}
          </h1>
          <p className="max-w-2xl text-base text-muted leading-relaxed">
            {game.shortDescription}
          </p>
        </div>

        {/* Playable Stage */}
        <div className="rounded-[32px] border border-border-warm bg-white p-5 sm:p-8 shadow-editorial">
          <GamePlayerClient slug={game.slug} />
        </div>

        {/* Notice about local vs synced room play */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-border-warm bg-ivory-deep/75 p-5">
          <div className="flex items-start gap-3">
            <Info className="h-4 w-4 shrink-0 text-coral-deep mt-0.5" />
            <p className="text-xs leading-relaxed text-muted">
              Playing in <strong className="text-plum">pass-and-play / video call mode</strong> on this screen. Want a private invitation link for two separate devices? Create a Private Room to share live state and messages.
            </p>
          </div>
          <Link
            href="/start"
            className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-plum px-4 py-2 text-xs font-semibold text-ivory hover:bg-midnight"
          >
            <span>Open Private Room</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Instructions */}
        <div className="rounded-3xl border border-border-warm bg-white p-6 sm:p-7">
          <h2 className="font-display text-xl font-medium text-plum">
            How to play
          </h2>
          <ol className="mt-4 space-y-2.5 text-sm text-muted">
            {game.instructions.map((step, i) => (
              <li key={step} className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blush text-xs font-bold text-plum">
                  {i + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Related games */}
        <div className="pt-4 space-y-4">
          <h2 className="font-display text-2xl font-medium text-plum">
            Play next
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/games/${item.slug}`}
                className="group rounded-2xl border border-border-warm bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-editorial"
              >
                <span className="text-2xl">{item.emoji}</span>
                <h3 className="mt-3 font-display text-lg font-medium text-plum group-hover:text-coral-deep transition">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-muted line-clamp-2">
                  {item.shortDescription}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
