"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { GAMES_CATALOG } from "@/data/catalog";
import { GameThumbnail } from "./GameThumbnail";
import { cn } from "@/lib/utils";

const TONE_BG = [
  "bg-soft-nude",
  "bg-pure-white",
  "bg-soft-lavender/75",
  "bg-dusty-rose/45",
  "bg-espresso text-warm-ivory",
  "bg-pure-white",
  "bg-soft-nude/85",
  "bg-sand/70",
];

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
              Eight games. Zero lobbies.
            </motion.h2>
          </div>
          <div className="lg:col-span-5 flex flex-wrap items-center gap-5 lg:justify-end">
            {!reducedMotion && (
              <span className="hidden lg:inline-flex items-center gap-2 font-mono text-xs text-muted-brown">
                <span className="font-semibold text-[#C91670]">
                  0{activeIndex + 1}
                </span>
                <span>/</span>
                <span>0{count}</span>
                <span className="ml-2 text-[10px] uppercase tracking-[0.16em]">
                  Scroll to rotate
                </span>
              </span>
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
              className="relative left-1/2 -translate-x-1/2 flex h-[430px] w-screen items-center justify-center overflow-hidden"
              style={{ perspective: "1600px" }}
            >
              <div
                className="relative h-[360px] w-[320px]"
                style={{ transformStyle: "preserve-3d" }}
              >
                {playable.map((game, idx) => {
                  const isDark = idx === 4;
                  const angleDeg = idx * stepDeg - rotation;
                  const normAngle = ((angleDeg + 540) % 360) - 180; // [-180, 180]
                  const rad = (normAngle * Math.PI) / 180;
                  const depth = Math.cos(rad); // 1 front, -1 back
                  const absNorm = Math.abs(normAngle);

                  // Keep wide side visibility across the full screen width
                  const opacity = absNorm > 135 ? 0 : Math.max(0.16, Math.pow((depth + 1) / 2, 1.3));
                  const scale = 0.78 + 0.26 * Math.max(0, (depth + 1) / 2);
                  const radius = 780;
                  const translateX = Math.sin(rad) * radius * 0.98;
                  const translateZ = (Math.cos(rad) - 1) * 320;
                  const isFront = idx === activeIndex;

                  return (
                    <div
                      key={game.slug}
                      style={{
                        position: "absolute",
                        inset: 0,
                        transform: `translate3d(${translateX.toFixed(1)}px, 0px, ${translateZ.toFixed(1)}px) rotateY(${(normAngle * 0.62).toFixed(1)}deg) scale(${scale.toFixed(3)})`,
                        opacity,
                        zIndex: Math.round((depth + 1) * 50),
                        pointerEvents: absNorm < 65 ? "auto" : "none",
                        willChange: "transform, opacity",
                      }}
                    >
                      <Link
                        href={`/games/${game.slug}`}
                        className={cn(
                          "group flex h-full w-full flex-col justify-between border p-7 transition-shadow duration-300",
                          isFront
                            ? "border-[#C91670]/55 shadow-[0_30px_70px_-28px_rgba(48,40,35,0.38)]"
                            : "border-sand/75 shadow-[0_18px_40px_-28px_rgba(48,40,35,0.2)]",
                          TONE_BG[idx % TONE_BG.length]
                        )}
                      >
                        <div className="flex items-start justify-between">
                          <span
                            className={cn(
                              "font-mono text-[11px] tracking-[0.14em]",
                              isFront
                                ? "font-semibold text-[#C91670]"
                                : isDark
                                  ? "text-warm-ivory/50"
                                  : "text-muted-brown"
                            )}
                          >
                            0{idx + 1}
                          </span>
                          <span
                            className={cn(
                              "text-[10px] font-medium uppercase tracking-[0.16em]",
                              isDark ? "text-warm-ivory/60" : "text-muted-brown"
                            )}
                          >
                            {game.duration}
                          </span>
                        </div>

                        <div className="my-3 h-40 w-full overflow-hidden rounded-xl border border-current/10">
                          <GameThumbnail slug={game.slug} />
                        </div>

                        <div className="flex items-end justify-between gap-3 pt-4 border-t border-current/12">
                          <div>
                            <h3
                              className={cn(
                                "font-display text-2xl font-semibold tracking-[-0.02em]",
                                isDark ? "text-warm-ivory" : "text-espresso"
                              )}
                            >
                              {game.title}
                            </h3>
                            <p
                              className={cn(
                                "mt-0.5 text-[11px] uppercase tracking-[0.14em]",
                                isDark ? "text-warm-ivory/55" : "text-muted-brown"
                              )}
                            >
                              {game.category}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
                              isFront
                                ? "border-[#C91670] bg-[#C91670] text-pure-white"
                                : isDark
                                  ? "border-warm-ivory/25 text-warm-ivory"
                                  : "border-espresso/20 text-espresso"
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

            {/* Minimal Wheel Progress Bar */}
            <div className="mt-6 flex items-center justify-center gap-2">
              {playable.map((game, idx) => (
                <span
                  key={game.slug}
                  aria-hidden="true"
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    idx === activeIndex ? "w-8 bg-[#C91670]" : "w-1.5 bg-sand"
                  )}
                />
              ))}
            </div>
          </div>
        ) : (
          /* Reduced-motion fallback: static crisp grid */
          <div className="hidden lg:grid grid-cols-4 gap-5">
            {playable.map((game, idx) => {
              const isDark = idx === 4;
              return (
                <Link
                  key={game.slug}
                  href={`/games/${game.slug}`}
                  className={cn(
                    "flex h-[240px] flex-col justify-between border border-sand/70 p-6",
                    TONE_BG[idx % TONE_BG.length]
                  )}
                >
                  <div className="flex justify-between text-[11px] font-mono">
                    <span>0{idx + 1}</span>
                    <span>{game.duration}</span>
                  </div>
                  <div className="my-2 h-28 w-full overflow-hidden rounded-xl border border-current/10">
                    <GameThumbnail slug={game.slug} />
                  </div>
                  <div className="pt-3 border-t border-current/12 flex items-end justify-between">
                    <div>
                      <h3 className={cn("font-display text-lg font-semibold", isDark ? "text-warm-ivory" : "text-espresso")}>
                        {game.title}
                      </h3>
                      <p className={cn("text-[10px] uppercase tracking-[0.14em]", isDark ? "text-warm-ivory/60" : "text-muted-brown")}>
                        {game.category}
                      </p>
                    </div>
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* MOBILE & TABLET: Smooth horizontal snap carousel with light perspective */}
        <div
          className="lg:hidden flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory -mx-5 px-5 sm:-mx-8 sm:px-8"
          style={{ perspective: "900px" }}
        >
          {playable.map((game, idx) => {
            const isDark = idx === 4;
            return (
              <Link
                key={game.slug}
                href={`/games/${game.slug}`}
                className={cn(
                  "snap-center shrink-0 w-[82vw] max-w-[320px] min-h-[260px] flex flex-col justify-between border border-sand/80 p-6 shadow-sm",
                  TONE_BG[idx % TONE_BG.length]
                )}
              >
                <div className="flex items-start justify-between">
                  <span className="font-mono text-[11px] font-semibold text-[#C91670]">
                    0{idx + 1}
                  </span>
                  <span
                    className={cn(
                      "text-[10px] font-medium uppercase tracking-[0.16em]",
                      isDark ? "text-warm-ivory/60" : "text-muted-brown"
                    )}
                  >
                    {game.duration}
                  </span>
                </div>
                <div className="my-3 h-36 w-full overflow-hidden rounded-xl border border-current/10">
                  <GameThumbnail slug={game.slug} />
                </div>
                <div className="flex items-end justify-between pt-4 border-t border-current/12">
                  <div>
                    <h3
                      className={cn(
                        "font-display text-xl font-semibold",
                        isDark ? "text-warm-ivory" : "text-espresso"
                      )}
                    >
                      {game.title}
                    </h3>
                    <p
                      className={cn(
                        "text-[11px] uppercase tracking-[0.14em]",
                        isDark ? "text-warm-ivory/55" : "text-muted-brown"
                      )}
                    >
                      {game.category}
                    </p>
                  </div>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#C91670] text-pure-white">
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
