import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Link2, ShieldCheck, Sparkles, Home as HomeIcon } from "lucide-react";

export const metadata: Metadata = {
  title: "How NEARLI Works",
  description:
    "Create a private two-person room in seconds, share your secure invite link, and start playing games or capturing memories together.",
  alternates: { canonical: "/how-it-works" },
};

export default function HowItWorksPage() {
  const steps = [
    {
      num: "01",
      icon: HomeIcon,
      title: "Create your private room",
      body: "Choose Couple Mode or Friends Mode, optionally add your display name, and NEARLI generates a random room code plus a signed invitation token. No account setup required.",
    },
    {
      num: "02",
      icon: Link2,
      title: "Share the invite link",
      body: "Copy the link with one tap or use your phone's native share sheet. Send it to the one person you want inside — room capacity is strictly limited to two participants.",
    },
    {
      num: "03",
      icon: Sparkles,
      title: "Play, talk & keep memories",
      body: "Launch quick turn-based games, spin the Date Wheel, sketch together, swap notes, or save snapshots in the browser Photobooth whenever you're ready.",
    },
  ];

  return (
    <div className="pt-28 pb-20 sm:pt-36">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
            How It Works
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.025em] text-plum">
            Two people. Three simple steps.
          </h1>
          <p className="text-base text-muted leading-relaxed">
            No downloads, no noisy social feeds, no complicated setup. Just a calm shared corner built around the two of you.
          </p>
        </div>

        <div className="space-y-5">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="flex flex-col sm:flex-row items-start gap-5 rounded-[28px] border border-border-warm bg-white p-6 sm:p-8 shadow-xs"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-plum text-ivory">
                  <Icon className="h-6 w-6 text-coral" />
                </div>
                <div className="space-y-1.5">
                  <span className="font-mono text-xs font-semibold tracking-[0.18em] text-coral-deep">
                    STEP {step.num}
                  </span>
                  <h2 className="font-display text-2xl font-medium text-plum">
                    {step.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-muted max-w-2xl">
                    {step.body}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-[28px] border border-border-warm bg-ivory-deep/80 p-7 sm:p-9 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-plum">
            <ShieldCheck className="h-4 w-4 text-coral-deep" />
            <span>Room access &amp; architecture</span>
          </div>
          <p className="text-sm leading-relaxed text-muted max-w-3xl">
            Every private room uses a cryptographically random invite token and enforces a strict 2-participant limit server-side (any third visitor receives an automatic 403 rejection). Rooms expire automatically after 24 hours of inactivity. In this starter deployment, room state is held in memory on the server — connecting Supabase Postgres &amp; Realtime upgrades persistence and instant cross-region sync without changing the UI architecture.
          </p>
          <div className="pt-2">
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
    </div>
  );
}
