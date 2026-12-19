"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowUp } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { FooterVioletSatin } from "./FooterVioletSatin";

const EXPLORE_LINKS = [
  { label: "Games", href: "/explore" },
  { label: "Virtual Dates", href: "/virtual-dates" },
  { label: "Photobooth", href: "/memories#photobooth" },
  { label: "Memories", href: "/memories" },
  { label: "For Friends", href: "/for-friends" },
];

const RESOURCE_LINKS = [
  { label: "How It Works", href: "/how-it-works" },
  { label: "About", href: "/about" },
  { label: "FAQs", href: "/#faq" },
  { label: "Contact", href: "/contact" },
];

const GUIDE_LINKS = [
  { label: "Online Games for Couples", href: "/online-games-for-couples" },
  { label: "Long Distance Games", href: "/long-distance-relationship-games" },
  { label: "Virtual Date Ideas", href: "/virtual-date-ideas" },
  { label: "Games on FaceTime", href: "/games-to-play-on-facetime" },
  { label: "Games for Friends", href: "/games-for-long-distance-friends" },
  { label: "Questions for Couples", href: "/questions-for-couples" },
];

const LEGAL_LINKS = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Cookies", href: "/cookies" },
];

export function Footer() {
  const pathname = usePathname();
  const year = new Date().getFullYear();

  if (pathname === "/border-beam") return null;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative overflow-hidden bg-espresso text-warm-ivory border-t border-espresso">
      <FooterVioletSatin />
      <div className="relative z-10 mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 pt-16 pb-10">
        {/* Top Swiss Row */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 pb-16 border-b border-warm-ivory/15">
          <div className="lg:col-span-4 space-y-5">
            <BrandLogo tone="light" showTagline />
            <p className="text-sm text-warm-ivory/65 max-w-xs leading-relaxed">
              Two people. One quiet digital space to play, talk, and keep moments close.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                href="/start?mode=couple"
                className="inline-flex items-center gap-1 rounded-full border border-warm-ivory/25 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.12em] text-warm-ivory/85 transition hover:bg-warm-ivory hover:text-espresso"
              >
                Couple Mode
                <ArrowUpRight className="h-3 w-3" />
              </Link>
              <Link
                href="/start?mode=friends"
                className="inline-flex items-center gap-1 rounded-full border border-warm-ivory/25 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.12em] text-warm-ivory/85 transition hover:bg-soft-lavender hover:border-soft-lavender hover:text-espresso"
              >
                Friends Mode
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-warm-ivory/45">
              Explore
            </p>
            <ul className="mt-4 space-y-2.5">
              {EXPLORE_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-warm-ivory/80 transition-colors hover:text-dusty-rose"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-warm-ivory/45">
              Info
            </p>
            <ul className="mt-4 space-y-2.5">
              {RESOURCE_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-warm-ivory/80 transition-colors hover:text-dusty-rose"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-warm-ivory/45">
              Guides
            </p>
            <ul className="mt-4 space-y-2.5">
              {GUIDE_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-warm-ivory/80 transition-colors hover:text-soft-lavender"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-warm-ivory/45">
              Legal
            </p>
            <ul className="mt-4 space-y-2.5">
              {LEGAL_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-warm-ivory/80 transition-colors hover:text-warm-ivory"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Monumental Swiss Wordmark + Animated Connection Line */}
        <div className="py-12 sm:py-16 relative">
          <svg
            viewBox="0 0 1200 72"
            fill="none"
            aria-hidden="true"
            className="mb-6 w-full h-12 opacity-40"
          >
            <motion.path
              d="M 10 56 C 320 4, 880 4, 1190 56"
              stroke="#D8C5B3"
              strokeWidth="1.2"
              strokeDasharray="4 8"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
            />
            <circle cx="10" cy="56" r="4" fill="#D8AAA5" />
            <circle cx="1190" cy="56" r="4" fill="#D8D0DF" />
          </svg>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="font-display text-[19vw] sm:text-[15vw] lg:text-[12.5rem] leading-[0.82] font-semibold tracking-[-0.04em] text-warm-ivory/95 select-none"
          >
            NEARLI
          </motion.p>
        </div>

        {/* Bottom line */}
        <div className="flex flex-col gap-4 pt-6 border-t border-warm-ivory/15 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-warm-ivory/55">
            © {year} NEARLI — Wherever you are, make it feel closer.
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex w-fit items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-warm-ivory/75 transition hover:text-dusty-rose"
          >
            <span>Top</span>
            <ArrowUp className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
