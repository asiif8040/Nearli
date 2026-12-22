import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Heart, Link2, Sparkles } from "lucide-react";
import { StartRoomClient } from "@/components/room/StartRoomClient";

export const metadata: Metadata = {
  title: "Private Room — Your Little World Starts Here | NEARLI",
  description:
    "One private space. Just the two of you. Create a private NEARLI room and unlock every game, virtual date, art studio, and shared memory together.",
};

const STEPS = [
  {
    num: "01",
    title: "Create your room",
    desc: "Choose Couple or Friends Mode in one tap. No account needed.",
    icon: Sparkles,
  },
  {
    num: "02",
    title: "Invite your person",
    desc: "Send your secure, single-use link to bring them inside.",
    icon: Link2,
  },
  {
    num: "03",
    title: "Explore everything together",
    desc: "Play games, spin dates, draw, and save memories in one space.",
    icon: Heart,
  },
];

export default async function StartPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const params = await searchParams;
  const defaultMode = params.mode === "friends" ? "friends" : "couple";

  return (
    <div className="bg-[#F7F3ED] pt-28 pb-24 sm:pt-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 space-y-12 sm:space-y-16">
        {/* Editorial Intro + Subtle Two-City Connecting Arc */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#756356]">
              <span className="h-[1px] w-7 bg-[#C91670]" />
              <span>Private Room</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.7rem] font-semibold tracking-[-0.035em] leading-[1.03] text-[#302823]">
              Your{" "}
              <span
                className="text-[#C91670] font-normal italic"
                style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
              >
                little world
              </span>{" "}
              starts here.
            </h1>
            <p className="text-sm sm:text-base text-[#756356] leading-relaxed max-w-xl">
              One private space. Just the two of you. Every game, date and memory begins here.
            </p>
          </div>

          {/* Subtle Connected City Dots Illustration */}
          <div className="hidden md:flex items-center gap-3 pb-2 shrink-0" aria-hidden="true">
            <svg viewBox="0 0 180 48" className="w-44 h-12 overflow-visible">
              <path
                d="M 16 34 Q 90 -4 164 34"
                fill="none"
                stroke="#C91670"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                opacity="0.6"
              />
              <circle cx="16" cy="34" r="5" fill="#C91670" />
              <circle cx="16" cy="34" r="10" fill="#C91670" opacity="0.16" />
              <circle cx="90" cy="15" r="3.5" fill="#E98AB8" />
              <circle cx="164" cy="34" r="5" fill="#302823" />
              <circle cx="164" cy="34" r="10" fill="#302823" opacity="0.1" />
            </svg>
          </div>
        </div>

        {/* Two-Column Room Onboarding */}
        <Suspense
          fallback={
            <div className="h-[460px] rounded-[32px] border border-sand bg-pure-white flex items-center justify-center">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#C91670] border-t-transparent" />
            </div>
          }
        >
          <StartRoomClient defaultMode={defaultMode} />
        </Suspense>

        {/* Minimal 3-Step Horizontal Journey */}
        <section className="border-t border-sand/80 pt-10 sm:pt-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.num} className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold tracking-[0.16em] text-[#C91670]">
                      {step.num}
                    </span>
                    <span className="h-[1px] flex-1 bg-sand/80" />
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-sand bg-pure-white text-[#C91670]">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-semibold text-[#302823]">
                    {step.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#756356] leading-relaxed max-w-xs">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
