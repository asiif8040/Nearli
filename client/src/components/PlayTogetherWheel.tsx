"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { GAMES_CATALOG } from "@/data/catalog";
import { GameThumbnail } from "./GameThumbnail";
import { cn } from "@/lib/utils";

const TONE_BG = [
  "bg-pure-white",
  "bg-soft-nude",
  "bg-dusty-rose/35",
  "bg-espresso text-warm-ivory",
  "bg-soft-lavender/75",
  "bg-pure-white",
  "bg-soft-nude/90",
  "bg-dusty-rose/30",
  "bg-sand/55",
  "bg-pure-white",
];

function padTwo(n: number) {
  return String(n).padStart(2, "0");
}

function Eyebrow({ num, label }: { num: string; label: string }) {
  return (
    <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
      <span className="font-mono font-semibold text-[#C91670]">{num}</span>
      <span className="h-[1px] w-6 bg-[#C91670]/45" />
      <span>{label}</span>
    </div>
  );
}

export function PlayTogetherWheel() {
  const playable = GAMES_CATALOG.filter((g) => g.playable);
  const count = playable.length;
  const stepDeg = 360 / count;

  const sectionRef = useRef<HTMLElement | null>(null);
  const [rotation, setRotation] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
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
    offset: ["start start", "end end"],
  });

  // Smooth reversible scrub without independent autoplay or snapping jumps
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    const maxDeg = (count - 1) * stepDeg;
    const clamped = Math.max(0, Math.min(1, latest));
    const currentDeg = clamped * maxDeg;
    setRotation(currentDeg);
    const nearest = Math.round(currentDeg / stepDeg);
    setActiveIndex(Math.max(0, Math.min(count - 1, nearest)));
  });

  const scrollToSlide = (targetIdx: number) => {
    const el = sectionRef.current;
    if (!el || count <= 1) return;
    const clampedIdx = Math.max(0, Math.min(count - 1, targetIdx));
    const rect = el.getBoundingClientRect();
    const sectionTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetScrollY = sectionTop + scrollable * (clampedIdx / (count - 1));
    window.scrollTo({ top: targetScrollY, behavior: "smooth" });
  };

  return (
    <section
      id="games"
      ref={sectionRef}
      className={cn(
        "relative border-b border-sand/60 bg-warm-ivory",
        !reducedMotion && "lg:h-[360vh]"
      )}
    >
      <div
        className={cn(
          "mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-20 lg:py-0",
          !reducedMotion && "lg:sticky lg:top-0 lg:flex lg:min-h-screen lg:flex-col lg:justify-center"
        )}
      >
        {/* Header row (preserved from Section 2) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-end mb-10 lg:mb-12">
          <div className="lg:col-span-7 space-y-4">
            <Eyebrow num="02" label="Play Together" />
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6 }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.035em] leading-[1.02] text-espresso"
            >
              Ten experiences. Zero lobbies.
            </motion.h2>
          </div>
          <div className="lg:col-span-5 flex flex-wrap items-center gap-5 lg:justify-end">
            {!reducedMotion && (
              <div className="hidden lg:inline-flex items-center gap-3 font-mono text-xs text-muted-brown">
                <button
                  type="button"
                  onClick={() => scrollToSlide(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  aria-label="Previous activity"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-sand bg-pure-white/80 text-espresso transition hover:border-[#C91670] hover:text-[#C91670] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <span className="inline-flex items-center gap-1.5">
                  <span className="font-semibold text-[#C91670]">
                    {padTwo(activeIndex + 1)}
                  </span>
                  <span>/</span>
                  <span>{padTwo(count)}</span>
                </span>
                <button
                  type="button"
                  onClick={() => scrollToSlide(activeIndex + 1)}
                  disabled={activeIndex === count - 1}
                  aria-label="Next activity"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-sand bg-pure-white/80 text-espresso transition hover:border-[#C91670] hover:text-[#C91670] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <span className="ml-1 text-[10px] uppercase tracking-[0.16em]">
                  Scroll to rotate
                </span>
              </div>
            )}
            <Link
              href="/explore"
              className="group inline-flex items-center gap-2 border-b border-espresso pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-espresso transition hover:text-[#C91670] hover:border-[#C91670]"
            >
              <span>All 10 titles</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* DESKTOP: Scroll-driven 3D vertical rotating wheel (full-width spacious stage) */}
        {!reducedMotion ? (
          <div className="hidden lg:block">
            <div
              className="relative left-1/2 -translate-x-1/2 flex h-[440px] w-screen items-center justify-center overflow-hidden"
              style={{ perspective: "1600px" }}
            >
              <div
                className="relative h-[372px] w-[328px]"
                style={{ transformStyle: "preserve-3d" }}
              >
                {playable.map((game, idx) => {
                  const isDark = idx === 3;
                  const angleDeg = idx * stepDeg - rotation;
                  const normAngle = ((angleDeg + 540) % 360) - 180; // [-180, 180]
                  const rad = (normAngle * Math.PI) / 180;
                  const depth = Math.cos(rad); // 1 front, -1 back
                  const absNorm = Math.abs(normAngle);

                  // Keep wide side visibility without washing out adjacent cards
                  const opacity =
                    absNorm > 130
                      ? 0
                      : Math.max(0.42, Math.pow((depth + 1) / 2, 0.85));
                  const scale = 0.83 + 0.21 * Math.max(0, (depth + 1) / 2);
                  const radius = 800;
                  const translateX = Math.sin(rad) * radius * 0.96;
                  const translateZ = (Math.cos(rad) - 1) * 300;
                  const isFront = idx === activeIndex;

                  return (
                    <div
                      key={game.slug}
                      style={{
                        position: "absolute",
                        inset: 0,
                        transform: `translate3d(${translateX.toFixed(1)}px, 0px, ${translateZ.toFixed(1)}px) rotateY(${(normAngle * 0.48).toFixed(1)}deg) scale(${scale.toFixed(3)})`,
                        opacity,
                        zIndex: Math.round((depth + 1) * 50),
                        pointerEvents: absNorm < 65 ? "auto" : "none",
                        willChange: "transform, opacity",
                      }}
                    >
                      <Link
                        href={`/games/${game.slug}`}
                        className={cn(
                          "group flex h-full w-full flex-col justify-between rounded-[24px] border p-6 transition-all duration-300",
                          isFront
                            ? "border-[#C91670]/55 shadow-[0_32px_72px_-24px_rgba(201,22,112,0.22),0_20px_50px_-24px_rgba(48,40,35,0.28)]"
                            : "border-sand/90 shadow-[0_18px_40px_-26px_rgba(48,40,35,0.22)]",
                          TONE_BG[idx % TONE_BG.length]
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              "font-mono text-[11px] tracking-[0.14em]",
                              isFront
                                ? "font-semibold text-[#C91670]"
                                : isDark
                                  ? "text-warm-ivory/65"
                                  : "text-muted-brown"
                            )}
                          >
                            {padTwo(idx + 1)}
                          </span>
                          <span
                            className={cn(
                              "rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em]",
                              isFront
                                ? isDark
                                  ? "border-[#E98AB8]/40 bg-[#C91670]/20 text-warm-ivory"
                                  : "border-[#C91670]/25 bg-[#FBF2F6] text-[#C91670]"
                                : isDark
                                  ? "border-warm-ivory/15 text-warm-ivory/65"
                                  : "border-sand/90 text-muted-brown"
                            )}
                          >
                            {game.duration}
                          </span>
                        </div>

                        <div className="my-3 h-40 w-full overflow-hidden rounded-2xl border border-current/10">
                          <GameThumbnail slug={game.slug} />
                        </div>

                        <div className="flex items-end justify-between gap-3 pt-4 border-t border-current/12">
                          <div className="min-w-0">
                            <h3
                              className={cn(
                                "font-display text-2xl font-semibold tracking-[-0.02em] truncate",
                                isDark ? "text-warm-ivory" : "text-espresso"
                              )}
                            >
                              {game.title}
                            </h3>
                            <p
                              className={cn(
                                "mt-0.5 text-[11px] uppercase tracking-[0.14em] truncate",
                                isDark ? "text-warm-ivory/60" : "text-muted-brown"
                              )}
                            >
                              {game.category}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
                              isFront
                                ? "border-[#C91670] bg-[#C91670] text-pure-white shadow-[0_8px_18px_-6px_rgba(201,22,112,0.55)]"
                                : isDark
                                  ? "border-warm-ivory/30 text-warm-ivory group-hover:border-[#E98AB8]"
                                  : "border-espresso/20 text-espresso group-hover:border-[#C91670] group-hover:text-[#C91670]"
                            )}
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </span>
                        </div>
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interactive Wheel Progress Indicators */}
            <div className="mt-6 flex items-center justify-center gap-2">
              {playable.map((game, idx) => (
                <button
                  key={game.slug}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`Jump to ${game.title}`}
                  aria-current={idx === activeIndex ? "true" : undefined}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300 cursor-pointer",
                    idx === activeIndex
                      ? "w-8 bg-[#C91670]"
                      : "w-2 bg-sand hover:bg-muted-brown/50"
                  )}
                />
              ))}
            </div>
          </div>
        ) : (
          /* Reduced-motion fallback: static crisp grid */
          <div className="hidden lg:grid grid-cols-5 gap-4">
            {playable.map((game, idx) => {
              const isDark = idx === 3;
              return (
                <Link
                  key={game.slug}
                  href={`/games/${game.slug}`}
                  className={cn(
                    "group flex h-[270px] flex-col justify-between rounded-[24px] border border-sand/80 p-5 shadow-sm transition hover:border-[#C91670]/45",
                    TONE_BG[idx % TONE_BG.length]
                  )}
                >
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="font-semibold text-[#C91670]">{padTwo(idx + 1)}</span>
                    <span className={isDark ? "text-warm-ivory/65" : "text-muted-brown"}>{game.duration}</span>
                  </div>
                  <div className="my-2 h-28 w-full overflow-hidden rounded-2xl border border-current/10">
                    <GameThumbnail slug={game.slug} />
                  </div>
                  <div className="pt-3 border-t border-current/12 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className={cn("font-display text-base font-semibold truncate", isDark ? "text-warm-ivory" : "text-espresso")}>
                        {game.title}
                      </h3>
                      <p className={cn("text-[10px] uppercase tracking-[0.12em] truncate", isDark ? "text-warm-ivory/60" : "text-muted-brown")}>
                        {game.category}
                      </p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* MOBILE & TABLET: Smooth horizontal snap carousel */}
        <div
          className="lg:hidden flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory -mx-5 px-5 sm:-mx-8 sm:px-8"
          style={{ perspective: "900px" }}
        >
          {playable.map((game, idx) => {
            const isDark = idx === 3;
            return (
              <Link
                key={game.slug}
                href={`/games/${game.slug}`}
                className={cn(
                  "group snap-center shrink-0 w-[80vw] sm:w-[320px] min-h-[296px] flex flex-col justify-between rounded-[24px] border border-sand/85 p-6 shadow-[0_18px_40px_-28px_rgba(48,40,35,0.22)]",
                  TONE_BG[idx % TONE_BG.length]
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold text-[#C91670]">
                    {padTwo(idx + 1)}
                  </span>
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em]",
                      isDark ? "border-warm-ivory/15 text-warm-ivory/65" : "border-sand/90 text-muted-brown"
                    )}
                  >
                    {game.duration}
                  </span>
                </div>
                <div className="my-3 h-36 w-full overflow-hidden rounded-2xl border border-current/10">
                  <GameThumbnail slug={game.slug} />
                </div>
                <div className="flex items-end justify-between gap-3 pt-4 border-t border-current/12">
                  <div className="min-w-0">
                    <h3
                      className={cn(
                        "font-display text-xl font-semibold truncate",
                        isDark ? "text-warm-ivory" : "text-espresso"
                      )}
                    >
                      {game.title}
                    </h3>
                    <p
                      className={cn(
                        "text-[11px] uppercase tracking-[0.14em] truncate",
                        isDark ? "text-warm-ivory/60" : "text-muted-brown"
                      )}
                    >
                      {game.category}
                    </p>
                  </div>
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C91670] text-pure-white">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
