"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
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

const INFO_LINKS = [
  { label: "How It Works", href: "/how-it-works" },
  { label: "About NEARLI", href: "/about" },
  { label: "FAQ", href: "/#faq" },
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

const FOOTER_LINK_CLASS =
  "relative inline-block text-sm text-warm-ivory/80 transition-colors duration-200 hover:text-[#F5D5E5] after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-full after:origin-left after:scale-x-0 after:bg-[#E98AB8] after:transition-transform after:duration-300 hover:after:scale-x-100";

export function Footer() {
  const pathname = usePathname();
  const prefersReducedMotion = Boolean(useReducedMotion());

  if (pathname === "/border-beam") return null;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  return (
    <footer className="relative overflow-hidden bg-[#1D1119] text-warm-ivory border-t border-[#C91670]/25">
      <FooterVioletSatin />

      {/* Subtle dusty-pink radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[640px] -translate-x-1/2 rounded-full opacity-35"
        style={{
          background:
            "radial-gradient(ellipse, rgba(201,22,112,0.35) 0%, rgba(233,138,184,0.12) 48%, transparent 75%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 pt-16 pb-10">
        {/* Top Row */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 pb-16 border-b border-warm-ivory/15">
          <div className="lg:col-span-4 space-y-5">
            <BrandLogo tone="light" showTagline />
            <p className="font-display text-lg text-warm-ivory/90 tracking-[-0.01em]">
              Feel closer, wherever life takes you.
            </p>
            <p className="text-sm text-warm-ivory/65 max-w-xs leading-relaxed">
              Two people. One quiet digital space to play, talk, and keep moments close.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                href="/start?mode=couple"
                className="inline-flex items-center gap-1 rounded-full border border-[#E98AB8]/45 bg-[#C91670]/20 px-4 py-1.5 text-[11px] uppercase tracking-[0.12em] text-warm-ivory transition hover:bg-[#C91670] hover:border-[#C91670]"
              >
                Couple Mode
                <ArrowUpRight className="h-3 w-3" />
              </Link>
              <Link
                href="/start?mode=friends"
                className="inline-flex items-center gap-1 rounded-full border border-warm-ivory/25 px-4 py-1.5 text-[11px] uppercase tracking-[0.12em] text-warm-ivory/85 transition hover:bg-warm-ivory hover:text-espresso"
              >
                Friends Mode
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-warm-ivory/45">
                Explore
              </p>
              <ul className="mt-4 space-y-2.5">
                {EXPLORE_LINKS.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className={FOOTER_LINK_CLASS}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-warm-ivory/45">
                Info
              </p>
              <ul className="mt-4 space-y-2.5">
                {INFO_LINKS.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className={FOOTER_LINK_CLASS}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-warm-ivory/45">
                Guides
              </p>
              <ul className="mt-4 space-y-2.5">
                {GUIDE_LINKS.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className={FOOTER_LINK_CLASS}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-warm-ivory/45">
                Legal
              </p>
              <ul className="mt-4 space-y-2.5">
                {LEGAL_LINKS.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className={FOOTER_LINK_CLASS}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Monumental Swiss Wordmark + Animated Two-Person Connection Motif */}
        <div className="py-12 sm:py-16 relative">
          <svg
            viewBox="0 0 1200 72"
            fill="none"
            aria-hidden="true"
            className="mb-6 w-full h-12 opacity-60"
          >
            <motion.path
              d="M 10 56 C 320 4, 880 4, 1190 56"
              stroke="#E98AB8"
              strokeWidth="1.2"
              strokeDasharray="4 8"
              initial={prefersReducedMotion ? false : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.4, ease: "easeInOut" }}
            />
            <circle cx="10" cy="56" r="4.5" fill="#C91670" />
            <circle cx="1190" cy="56" r="4.5" fill="#F5D5E5" />
          </svg>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="font-display text-[19vw] sm:text-[15vw] lg:text-[12.5rem] leading-[0.82] font-semibold tracking-[-0.04em] text-warm-ivory/95 select-none"
          >
            NEARLI
          </motion.p>
        </div>

        {/* Refined Bottom Bar */}
        <div className="flex flex-col gap-4 pt-6 border-t border-warm-ivory/15 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-warm-ivory/60">
            © 2026 NEARLI. Made for two.
          </p>

          <div className="flex flex-wrap items-center gap-6">
            <Link
              href="/privacy"
              className="text-xs text-warm-ivory/70 transition hover:text-[#F5D5E5]"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="text-xs text-warm-ivory/70 transition hover:text-[#F5D5E5]"
            >
              Terms
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-warm-ivory/80 transition hover:text-[#F5D5E5] cursor-pointer"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
