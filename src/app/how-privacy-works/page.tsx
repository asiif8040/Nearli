import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Lock, Video, Camera, ShieldCheck, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "How Privacy Works — Just Between You Two",
  description:
    "Read how NEARLI keeps your video calls, photos, messages, and private rooms safe, temporary, and free of tracking or unnecessary data storage.",
  alternates: { canonical: "/how-privacy-works" },
};

export default function HowPrivacyWorksPage() {
  const pillars = [
    {
      icon: Video,
      num: "01",
      title: "Peer-to-peer video calls, never recorded",
      body: "When you start a video call inside a private room, NEARLI uses WebRTC to connect both browsers directly whenever a direct path is available. We never record, watch, archive, or store your video or audio streams.",
    },
    {
      icon: Camera,
      num: "02",
      title: "Your photos stay on your own device",
      body: "Our Photobooth only asks for camera permission the moment you tap Enable Camera. Every frame is rendered locally inside your browser tab and downloaded straight to your device as a PNG — nothing is uploaded to a remote server.",
    },
    {
      icon: ShieldCheck,
      num: "03",
      title: "Scrapbook notes & letters live in your browser",
      body: "In the default setup, your Digital Scrapbook entries, Meeting Countdowns, and Open When Letters are stored exclusively inside your own browser's localStorage. Clear your browser data anytime and they are gone immediately.",
    },
    {
      icon: Lock,
      num: "04",
      title: "Private two-seat rooms with strict limits",
      body: "Every room is created with a random 6-character code and a cryptographically generated invite token checked via timing-safe comparison. Rooms are strictly capped at two participants — any third visitor is automatically rejected with a 403 error.",
    },
    {
      icon: Clock,
      num: "05",
      title: "Short-lived by design (24-hour auto-expiry)",
      body: "Private rooms exist only in temporary server memory for active sessions and automatically expire after 24 hours. Room notes, signals, and invites are wiped cleanly — we do not keep permanent chat histories or build user profiles.",
    },
  ];

  return (
    <article className="pt-28 pb-24 sm:pt-36 bg-warm-ivory">
      <div className="mx-auto max-w-3xl px-5 sm:px-8 space-y-12">
        {/* Back link */}
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-muted-brown hover:text-[#C91670] transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Article Header */}
        <header className="space-y-5 border-b border-sand/70 pb-10">
          <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
            <span className="font-mono font-semibold text-[#C91670]">Journal</span>
            <span className="h-[1px] w-6 bg-[#C91670]/45" />
            <span>How Privacy Works</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold tracking-[-0.035em] leading-[1.03] text-espresso">
            Some moments are meant to stay between two people.
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-muted-brown">
            When you share a laugh on a late-night call, take a silly snapshot, or write a note meant only for your favourite person, no platform should sit in the middle watching or storing it. Here is exactly how NEARLI protects your privacy by design.
          </p>
        </header>

        {/* Intro Story */}
        <section className="space-y-4 text-[15px] sm:text-base leading-relaxed text-espresso/85">
          <p>
            Most social apps are built to keep you scrolling, collect profiles, and turn private moments into engagement metrics. <strong>NEARLI was built for the opposite purpose:</strong> a calm, temporary corner for two people — with no accounts, no public feeds, no advertising cookies, and no tracking scripts.
          </p>
        </section>

        {/* 5 Pillars */}
        <section className="divide-y divide-sand/70 border-t border-b border-sand/70">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.num} className="py-8 flex flex-col sm:flex-row gap-5">
                <div className="flex items-center sm:flex-col sm:items-start gap-3 shrink-0 sm:w-16">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5D5E5] text-[#C91670]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-mono text-xs text-taupe">{pillar.num}</span>
                </div>
                <div className="space-y-2">
                  <h2 className="font-display text-2xl font-semibold text-espresso">
                    {pillar.title}
                  </h2>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-muted-brown">
                    {pillar.body}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {/* Honest Transparency Note */}
        <section className="border border-sand bg-soft-nude/45 p-6 sm:p-8 space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C91670]">
            Honest transparency
          </p>
          <p className="text-sm leading-relaxed text-espresso/85">
            In this default deployment, NEARLI uses <strong>zero tracking cookies, zero databases, and zero cloud photo storage</strong>. All transport traffic in production runs over HTTPS/TLS. We only claim security features that are genuinely built into the code — so if you ever deploy NEARLI with an optional cloud backend such as Supabase, that deployment&apos;s own retention rules will apply.
          </p>
        </section>

        {/* Closing CTA */}
        <footer className="pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <p className="font-display text-2xl font-semibold text-espresso">
              Just the two of you.
            </p>
            <p className="text-xs text-muted-brown">
              Ready whenever you want a quiet moment together.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/start"
              className="inline-flex items-center gap-2 rounded-full bg-[#C91670] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-pure-white hover:bg-[#A6115B]"
            >
              <span>Create Private Room</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/privacy"
              className="inline-flex items-center gap-1.5 rounded-full border border-espresso/25 px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-espresso hover:bg-soft-nude/60"
            >
              <span>Full Policy</span>
            </Link>
          </div>
        </footer>
      </div>
    </article>
  );
}
