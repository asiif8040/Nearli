"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Camera, Calendar, BookOpen, Mail, Heart } from "lucide-react";

const COUNTDOWN_KEY = "nearli_countdown_v1";

function useLiveCountdown() {
  const [left, setLeft] = useState({ days: 14, hours: 6, mins: 22, label: "Next reunion" });

  useEffect(() => {
    let targetDate = "";
    let label = "Next reunion";
    try {
      const raw = localStorage.getItem(COUNTDOWN_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.targetDate) targetDate = parsed.targetDate;
        if (parsed?.label) label = parsed.label;
      }
    } catch {
      // ignore storage errors
    }

    const compute = () => {
      if (!targetDate) return;
      const diff = Math.max(0, new Date(`${targetDate}T18:00:00`).getTime() - Date.now());
      setLeft({
        days: Math.floor(diff / 86_400_000),
        hours: Math.floor((diff % 86_400_000) / 3_600_000),
        mins: Math.floor((diff % 3_600_000) / 60_000),
        label,
      });
    };

    compute();
    const id = window.setInterval(compute, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return left;
}

export function MemoriesShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const countdown = useLiveCountdown();
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Gentle reversible parallax between the two asymmetric columns
  const colAY = useTransform(scrollYProgress, [0, 1], [24, -22]);
  const colBY = useTransform(scrollYProgress, [0, 1], [-14, 24]);

  return (
    <section
      ref={sectionRef}
      className="py-20 sm:py-28 lg:py-32 border-b border-sand/60 bg-warm-ivory overflow-hidden"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 items-center">
          {/* LEFT: Editorial Intro */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
              <span className="font-mono font-semibold text-[#C91670]">04</span>
              <span className="h-[1px] w-6 bg-[#C91670]/45" />
              <span>Memories</span>
            </div>

            <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.6rem] font-semibold tracking-[-0.035em] leading-[1.02] text-espresso">
              <span className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={{ y: "100%", opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: false, amount: 0.3 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  Keep what
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  className="block text-muted-brown font-normal italic"
                  initial={{ y: "100%", opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: false, amount: 0.3 }}
                  transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                >
                  matters.
                </motion.span>
              </span>
            </h2>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="text-base text-muted-brown max-w-sm leading-relaxed"
            >
              Little moments, saved forever. Every photo, note and memory becomes part of your shared story.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.5, delay: 0.22 }}
              className="pt-1"
            >
              <Link
                href="/memories"
                className="group inline-flex items-center gap-2 rounded-full bg-[#C91670] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-pure-white shadow-[0_12px_28px_-12px_rgba(201,22,112,0.65)] transition hover:-translate-y-0.5 hover:bg-[#A6115B]"
              >
                <span>Open your memory studio</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </motion.div>

            {/* Small decorative mini polaroid duo + floating heart */}
            <div className="hidden sm:flex items-center gap-4 pt-6">
              <div className="relative h-16 w-24">
                <div className="absolute left-0 top-1 h-14 w-12 -rotate-12 rounded-md border border-sand bg-pure-white p-1 shadow-sm">
                  <div className="h-9 w-full rounded-sm bg-gradient-to-br from-[#F5D5E5] to-[#E9DED2]" />
                </div>
                <div className="absolute left-8 top-0 h-14 w-12 rotate-6 rounded-md border border-sand bg-pure-white p-1 shadow-md">
                  <div className="h-9 w-full rounded-sm bg-gradient-to-br from-[#D8D0DF] to-[#F5D5E5]" />
                </div>
                <motion.span
                  animate={reducedMotion ? undefined : { y: [0, -5, 0] }}
                  transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -right-1 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#C91670] text-pure-white shadow-sm"
                >
                  <Heart className="h-3 w-3 fill-current" />
                </motion.span>
              </div>
              <p className="text-[11px] leading-snug text-muted-brown max-w-[180px]">
                Even when you&apos;re apart, your memories stay together.
              </p>
            </div>
          </div>

          {/* RIGHT: Asymmetric 2-Column Interactive Memory Gallery */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 items-start">
            {/* Column A (Photobooth + Our Scrapbook) */}
            <motion.div
              style={{ y: reducedMotion ? 0 : colAY }}
              className="space-y-5 sm:space-y-6 sm:pt-8"
            >
              {/* CARD 1: Photobooth */}
              <Link
                href="/memories#photobooth"
                className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-sand bg-gradient-to-br from-[#FFFDF9] via-[#F7F3ED] to-[#F5D5E5]/65 p-6 shadow-[0_18px_40px_-28px_rgba(48,40,35,0.22)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C91670]/45 hover:shadow-[0_24px_50px_-24px_rgba(201,22,112,0.25)] min-h-[275px]"
              >
                {/* Subtle camera flash overlay on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-pure-white opacity-0 transition-opacity duration-300 group-hover:opacity-20"
                />

                {/* Visual Illustration: Overlapping Polaroids */}
                <div className="relative h-36 w-full flex items-center justify-center">
                  <div className="absolute left-[18%] top-3 h-28 w-24 -rotate-10 rounded-lg border border-sand bg-pure-white p-2 pb-5 shadow-md transition-transform duration-500 ease-out group-hover:-rotate-16 group-hover:-translate-x-3">
                    <div className="h-full w-full rounded bg-gradient-to-br from-[#F5D5E5] via-[#E98AB8]/45 to-[#E9DED2] flex items-center justify-center">
                      <span className="h-7 w-7 rounded-full bg-[#C91670]/20 border border-pure-white/80" />
                    </div>
                  </div>
                  <div className="absolute right-[18%] top-1 h-28 w-24 rotate-8 rounded-lg border border-sand bg-pure-white p-2 pb-5 shadow-lg transition-transform duration-500 ease-out group-hover:rotate-14 group-hover:translate-x-3">
                    <div className="h-full w-full rounded bg-gradient-to-br from-[#E9DED2] via-[#D8D0DF] to-[#F5D5E5] flex items-center justify-center">
                      <Camera className="h-5 w-5 text-espresso/65" />
                    </div>
                  </div>
                  <span className="absolute top-0 right-[12%] flex h-7 w-7 items-center justify-center rounded-full bg-[#C91670] text-pure-white shadow-sm transition-transform duration-300 group-hover:scale-110">
                    <Heart className="h-3.5 w-3.5 fill-current" />
                  </span>
                </div>

                <div className="relative z-10 flex items-end justify-between gap-2 pt-4">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-espresso">
                      Photobooth
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-brown">
                      Capture little moments together.
                    </p>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-espresso/15 text-espresso transition-colors group-hover:border-[#C91670] group-hover:bg-[#C91670] group-hover:text-pure-white">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>

              {/* CARD 3: Our Scrapbook */}
              <Link
                href="/memories#scrapbook"
                className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-sand bg-gradient-to-br from-[#E9DED2] via-[#F7F3ED] to-[#D8C5B3]/65 p-6 shadow-[0_18px_40px_-28px_rgba(48,40,35,0.22)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C91670]/45 hover:shadow-[0_24px_50px_-24px_rgba(48,40,35,0.3)] min-h-[250px]"
              >
                {/* Visual Illustration: Open Miniature Scrapbook */}
                <div className="relative h-32 w-full flex items-center justify-center">
                  <div className="relative flex h-24 w-44 rounded-xl border border-sand bg-[#FFFDF9] shadow-md transition-transform duration-500 group-hover:-translate-y-1">
                    {/* Spine */}
                    <span className="absolute left-1/2 top-0 bottom-0 w-[1.5px] -translate-x-1/2 bg-sand/80" />
                    {/* Left page photo */}
                    <div className="w-1/2 p-2.5 flex items-center justify-center relative">
                      <span className="absolute top-1.5 left-1/2 -translate-x-1/2 h-2 w-8 rotate-[-4deg] bg-[#E98AB8]/45 rounded-xs" />
                      <div className="h-14 w-14 -rotate-3 rounded border border-sand bg-gradient-to-br from-[#F5D5E5] to-[#D8C5B3] shadow-xs transition-transform duration-500 group-hover:-rotate-6" />
                    </div>
                    {/* Right page handwritten lines */}
                    <div className="w-1/2 p-3 flex flex-col justify-center gap-1.5">
                      <span className="h-1.5 w-full rounded-full bg-espresso/20" />
                      <span className="h-1.5 w-4/5 rounded-full bg-espresso/15" />
                      <span className="h-1.5 w-3/5 rounded-full bg-[#C91670]/35" />
                      <span className="mt-1 flex items-center gap-1 text-[9px] text-[#C91670]">
                        <Heart className="h-2.5 w-2.5 fill-current" /> Sunday note
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-end justify-between gap-2 pt-4">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-espresso">
                      Our Scrapbook
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-brown">
                      Collect the moments worth remembering.
                    </p>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-espresso/15 text-espresso transition-colors group-hover:border-[#C91670] group-hover:bg-[#C91670] group-hover:text-pure-white">
                    <BookOpen className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </motion.div>

            {/* Column B (Countdown + Open When Letters) */}
            <motion.div
              style={{ y: reducedMotion ? 0 : colBY }}
              className="space-y-5 sm:space-y-6"
            >
              {/* CARD 2: Reunion Countdown */}
              <Link
                href="/memories#countdown"
                className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-sand bg-gradient-to-br from-[#D8D0DF]/70 via-[#F7F3ED] to-[#E9DED2]/70 p-6 shadow-[0_18px_40px_-28px_rgba(48,40,35,0.22)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C91670]/45 hover:shadow-[0_24px_50px_-24px_rgba(48,40,35,0.28)] min-h-[250px]"
              >
                {/* Live Countdown Display */}
                <div className="relative h-32 w-full flex flex-col items-center justify-center gap-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-brown">
                    <Calendar className="h-3 w-3 text-[#C91670]" />
                    <span>{countdown.label}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { v: countdown.days, u: "Days" },
                      { v: countdown.hours, u: "Hrs" },
                      { v: countdown.mins, u: "Min" },
                    ].map((b) => (
                      <div
                        key={b.u}
                        className="flex min-w-[54px] flex-col items-center rounded-xl border border-sand/80 bg-pure-white/95 px-2.5 py-2 shadow-xs transition-transform duration-300 group-hover:-translate-y-0.5"
                      >
                        <span className="font-display text-2xl font-semibold text-espresso tabular-nums leading-none">
                          {String(b.v).padStart(2, "0")}
                        </span>
                        <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-brown">
                          {b.u}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-end justify-between gap-2 pt-4">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-espresso">
                      Countdown
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-brown">
                      Every second closer to you.
                    </p>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-espresso/15 text-espresso transition-colors group-hover:border-[#C91670] group-hover:bg-[#C91670] group-hover:text-pure-white">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>

              {/* CARD 4: Open When Letters */}
              <Link
                href="/memories#letters"
                className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#E98AB8]/45 bg-gradient-to-br from-[#F5D5E5]/85 via-[#FBF2F6] to-[#E9DED2]/70 p-6 shadow-[0_18px_40px_-28px_rgba(201,22,112,0.22)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C91670] hover:shadow-[0_24px_50px_-24px_rgba(201,22,112,0.3)] min-h-[275px]"
              >
                {/* Visual Illustration: Sealed Envelope with Wax Heart */}
                <div className="relative h-36 w-full flex items-center justify-center pt-4">
                  <div className="relative h-24 w-40">
                    {/* Inner letter peeking up on hover */}
                    <div className="absolute left-4 right-4 -top-2 h-16 rounded-lg border border-sand bg-pure-white p-2.5 shadow-sm transition-transform duration-500 ease-out group-hover:-translate-y-5">
                      <span className="block h-1.5 w-3/4 rounded-full bg-espresso/15" />
                      <span className="mt-1.5 block h-1.5 w-1/2 rounded-full bg-[#C91670]/35" />
                    </div>
                    {/* Envelope body */}
                    <div className="relative z-10 h-full w-full overflow-hidden rounded-xl border border-sand bg-[#FFFDF9] shadow-md">
                      <svg
                        viewBox="0 0 160 96"
                        className="h-full w-full"
                        aria-hidden="true"
                      >
                        <path d="M0 0 L80 54 L160 0" fill="#F5D5E5" stroke="#E9DED2" strokeWidth="1.5" />
                        <path d="M0 96 L56 48" stroke="#E9DED2" strokeWidth="1.5" />
                        <path d="M160 96 L104 48" stroke="#E9DED2" strokeWidth="1.5" />
                      </svg>
                    </div>
                    {/* Wax heart seal */}
                    <span className="absolute left-1/2 top-[48%] z-20 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#C91670] text-pure-white shadow-[0_6px_16px_rgba(201,22,112,0.5)] transition-transform duration-300 group-hover:scale-110">
                      <Heart className="h-4 w-4 fill-current" />
                    </span>
                  </div>
                </div>

                <div className="flex items-end justify-between gap-2 pt-4">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-espresso">
                      Open When Letters
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-brown">
                      Little messages for the moments you need them.
                    </p>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-espresso/15 text-espresso transition-colors group-hover:border-[#C91670] group-hover:bg-[#C91670] group-hover:text-pure-white">
                    <Mail className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
