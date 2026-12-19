"use client";

import React from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

const EXPLORE_LINKS = [
  { label: "Games", href: "/explore" },
  { label: "Virtual Dates", href: "/virtual-dates" },
  { label: "Photobooth", href: "/memories#photobooth" },
  { label: "Shared Memories", href: "/memories" },
  { label: "Friends Activities", href: "/for-friends" },
];

const RESOURCE_LINKS = [
  { label: "How It Works", href: "/how-it-works" },
  { label: "About NEARLI", href: "/about" },
  { label: "FAQs", href: "/#faq" },
  { label: "Guides", href: "/online-games-for-couples" },
  { label: "Contact", href: "/contact" },
];

const LEGAL_LINKS = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Cookie Preferences", href: "/cookies" },
];

const GUIDE_LINKS = [
  { label: "Online Games for Couples", href: "/online-games-for-couples" },
  { label: "Long Distance Games", href: "/long-distance-relationship-games" },
  { label: "Virtual Date Ideas", href: "/virtual-date-ideas" },
  { label: "Games on FaceTime", href: "/games-to-play-on-facetime" },
  { label: "Games for Friends", href: "/games-for-long-distance-friends" },
  { label: "Questions for Couples", href: "/questions-for-couples" },
];

export function Footer() {
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative overflow-hidden bg-midnight text-ivory">
      {/* Subtle decorative connection arc */}
      <svg
        viewBox="0 0 1200 160"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 left-1/2 w-[1200px] -translate-x-1/2 opacity-25"
      >
        <path
          d="M 80 140 C 320 -20, 880 -20, 1120 140"
          stroke="#C9B8F2"
          strokeWidth="1.5"
          strokeDasharray="6 8"
        />
        <circle cx="80" cy="140" r="5" fill="#F28B82" />
        <circle cx="1120" cy="140" r="5" fill="#C9B8F2" />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-block">
              <BrandLogo tone="light" showTagline />
            </Link>
            <p className="font-display text-xl text-ivory/95 leading-snug max-w-xs">
              Feel closer, wherever life takes you.
            </p>
            <p className="text-sm leading-relaxed text-ivory/65 max-w-sm">
              A warm, private digital world designed for two people to play games, talk honestly, create memories, and make distance feel smaller.
            </p>
            <div className="pt-1 flex flex-wrap gap-2">
              <Link
                href="/start?mode=couple"
                className="rounded-full border border-ivory/15 bg-ivory/8 px-3.5 py-1.5 text-xs font-medium text-ivory/90 transition hover:bg-coral hover:border-coral hover:text-midnight"
              >
                Couple Mode
              </Link>
              <Link
                href="/start?mode=friends"
                className="rounded-full border border-ivory/15 bg-ivory/8 px-3.5 py-1.5 text-xs font-medium text-ivory/90 transition hover:bg-lavender hover:border-lavender hover:text-midnight"
              >
                Friends Mode
              </Link>
            </div>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-ivory/50">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-ivory/80 transition-colors hover:text-coral"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-ivory/50">
              Resources
            </h3>
            <ul className="mt-4 space-y-2.5">
              {RESOURCE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-ivory/80 transition-colors hover:text-lavender"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Guides */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-ivory/50">
              Ideas & Guides
            </h3>
            <ul className="mt-4 space-y-2.5">
              {GUIDE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-ivory/80 transition-colors hover:text-coral"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-ivory/50">
              Legal
            </h3>
            <ul className="mt-4 space-y-2.5">
              {LEGAL_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-ivory/80 transition-colors hover:text-ivory"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col gap-5 border-t border-ivory/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-ivory/75">
              Wherever you are, make it feel closer.
            </p>
            <p className="mt-1 text-xs text-ivory/45">
              © {year} NEARLI. Built for couples and friends everywhere.
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="group inline-flex w-fit items-center gap-2 rounded-full border border-ivory/15 bg-ivory/8 px-4 py-2 text-xs font-medium text-ivory/85 transition hover:border-ivory/35 hover:bg-ivory/15"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
