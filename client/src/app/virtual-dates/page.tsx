import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { SwissDateWheel } from "@/components/SwissDateWheel";
import { QuestionOfTheDay } from "@/components/experiences/QuestionOfTheDay";

export const metadata: Metadata = {
  title: "Virtual Dates",
  description:
    "Make an ordinary night feel special with the spinning Date Wheel, dual-reveal Question of the Day, and curated long-distance date experiences.",
  alternates: { canonical: "/virtual-dates" },
};

export default function VirtualDatesPage() {
  return (
    <div className="pt-28 pb-20 sm:pt-36">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
              Virtual Dates
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.025em] text-plum">
              Make an ordinary night feel special.
            </h1>
            <p className="text-base text-muted leading-relaxed">
              Spin the Date Wheel for tonight&apos;s plan, then unlock a deeper conversation with the dual-reveal Question of the Day.
            </p>
          </div>
          <Link
            href="/start?mode=couple"
            className="inline-flex w-fit items-center gap-2 rounded-full bg-plum px-6 py-3 text-sm font-semibold text-ivory hover:bg-midnight"
          >
            <span>Start Couple Room</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Date Wheel */}
        <section
          id="date-wheel"
          className="border border-sand bg-soft-nude/35 p-6 sm:p-12 space-y-8"
        >
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
              <Sparkles className="h-3.5 w-3.5 text-espresso" />
              Interactive Wheel
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-espresso">
              Let chance plan tonight.
            </h2>
          </div>
          <SwissDateWheel />
        </section>

        {/* Question of the Day */}
        <QuestionOfTheDay defaultMode="couple" />

        {/* More quick date starters */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { title: "Truth or Dare", desc: "Cozy, playful, and deep video-call decks.", href: "/games/truth-or-dare" },
            { title: "Would You Rather", desc: "Compare answers silently and reveal together.", href: "/games/would-you-rather" },
            { title: "Photobooth Night", desc: "End tonight's date with a polaroid keepsake.", href: "/memories#photobooth" },
          ].map((card) => (
            <Link
              key={card.title}
              href={card.href}
              className="group rounded-2xl border border-border-warm bg-ivory/75 p-5 transition hover:bg-white hover:shadow-editorial"
            >
              <h3 className="font-display text-xl font-medium text-plum group-hover:text-coral-deep transition">
                {card.title}
              </h3>
              <p className="mt-1.5 text-xs text-muted">{card.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
