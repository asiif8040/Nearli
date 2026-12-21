"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Eraser,
  Heart,
  Paintbrush,
  Palette,
  PenTool,
  RotateCcw,
  Sparkles,
  Undo2,
} from "lucide-react";

const PALETTE_SWATCHES = [
  { id: "raspberry", label: "Raspberry", hex: "#C91670" },
  { id: "aqua", label: "Aqua", hex: "#29C8D6" },
  { id: "espresso", label: "Espresso", hex: "#302823" },
  { id: "pink", label: "Soft Pink", hex: "#E98AB8" },
  { id: "lavender", label: "Lavender", hex: "#9E8FB2" },
  { id: "taupe", label: "Warm Taupe", hex: "#AA9788" },
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function DrawTogetherShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [activeColor, setActiveColor] = useState("#C91670");
  const [replayKey, setReplayKey] = useState(0);
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  // Reversible subtle scroll-linked depth
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const canvasY = useTransform(scrollYProgress, [0, 1], [22, -18]);
  const floatAY = useTransform(scrollYProgress, [0, 1], [-16, 18]);
  const floatBY = useTransform(scrollYProgress, [0, 1], [18, -14]);

  // Periodically replay the autonomous stroke demonstration when visible
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || prefersReducedMotion) return;
    const id = window.setInterval(() => {
      setReplayKey((k) => k + 1);
    }, 9500);
    return () => window.clearInterval(id);
  }, [inView, prefersReducedMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPointerOffset({ x: nx * 16, y: ny * 12 });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setPointerOffset({ x: 0, y: 0 });
  };

  const strokeAnim = (delay: number, duration: number) =>
    prefersReducedMotion
      ? {
          initial: { pathLength: 1, opacity: 1 },
          animate: { pathLength: 1, opacity: 1 },
        }
      : {
          initial: { pathLength: 0, opacity: 0 },
          animate: inView
            ? { pathLength: 1, opacity: 1 }
            : { pathLength: 0, opacity: 0 },
          transition: {
            pathLength: { duration, delay, ease: "easeInOut" as const },
            opacity: { duration: 0.25, delay },
          },
        };

  return (
    <section
      ref={sectionRef}
      id="draw-together"
      className="relative py-20 sm:py-28 lg:py-32 border-b border-sand/60 bg-pure-white overflow-x-clip"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
          {/* =====================================================
              LEFT SIDE — Interactive Collaborative Drawing Canvas
              ===================================================== */}
          <div className="lg:col-span-7 order-2 lg:order-1 relative">
            {/* Floating Decorative Elements (subtle, desktop-first) */}
            <motion.div
              style={prefersReducedMotion ? undefined : { y: floatAY }}
              animate={
                prefersReducedMotion
                  ? undefined
                  : { rotate: [-8, -3, -8] }
              }
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="hidden sm:flex absolute -top-5 -left-4 z-20 h-11 w-11 items-center justify-center rounded-2xl border border-sand bg-[#FFFDF9] shadow-[0_10px_25px_-10px_rgba(48,40,35,0.22)]"
              aria-hidden="true"
            >
              <Paintbrush className="h-4.5 w-4.5 text-[#C91670]" />
            </motion.div>

            <motion.div
              style={prefersReducedMotion ? undefined : { y: floatBY }}
              animate={
                prefersReducedMotion
                  ? undefined
                  : { y: [0, -6, 0], rotate: [8, 12, 8] }
              }
              transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
              className="hidden sm:flex absolute -top-4 right-8 z-20 items-center gap-1.5 rounded-full border border-sand bg-[#FFFDF9] px-3 py-1.5 shadow-[0_10px_24px_-12px_rgba(48,40,35,0.2)]"
              aria-hidden="true"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[#C91670]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#29C8D6]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#E98AB8]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#D8D0DF]" />
            </motion.div>

            <motion.div
              style={prefersReducedMotion ? undefined : { y: floatBY }}
              animate={
                prefersReducedMotion
                  ? undefined
                  : { scale: [1, 1.08, 1], rotate: [-6, 4, -6] }
              }
              transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
              className="hidden sm:flex absolute -bottom-5 right-10 z-20 h-10 w-10 items-center justify-center rounded-full bg-[#F5D5E5] border border-[#E98AB8]/60 text-[#C91670] shadow-sm"
              aria-hidden="true"
            >
              <Heart className="h-4 w-4 fill-current" />
            </motion.div>

            <motion.div
              animate={
                prefersReducedMotion
                  ? undefined
                  : { opacity: [0.45, 1, 0.45], scale: [0.9, 1.15, 0.9] }
              }
              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
              className="hidden md:block absolute top-1/3 -right-5 z-20 text-[#C91670]"
              aria-hidden="true"
            >
              <Sparkles className="h-5 w-5" />
            </motion.div>

            {/* Main Studio Canvas Frame */}
            <motion.div
              style={prefersReducedMotion ? undefined : { y: canvasY }}
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.7, ease: EASE_OUT }}
              onMouseEnter={() => setIsHovered(true)}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="relative rounded-[26px] border border-sand bg-[#FFFBF5] shadow-[0_26px_60px_-28px_rgba(48,40,35,0.22)] overflow-hidden transition-transform duration-500 hover:-translate-y-1"
            >
              {/* Top Studio Chrome Bar */}
              <div className="flex items-center justify-between border-b border-sand/70 bg-[#F7F3ED]/90 px-4 sm:px-5 py-3 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#E98AB8]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#D8C5B3]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#29C8D6]/80" />
                  </div>
                  <span className="text-[11px] font-medium tracking-[0.06em] text-espresso/80">
                    sketchbook-preview.nrl
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5D5E5]/80 border border-[#E98AB8]/40 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C91670]">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C91670] opacity-70" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#C91670]" />
                    </span>
                    Auto demo
                  </span>
                  <button
                    type="button"
                    onClick={() => setReplayKey((k) => k + 1)}
                    aria-label="Replay drawing animation"
                    title="Replay animation"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-sand bg-pure-white text-muted-brown transition hover:border-[#C91670] hover:text-[#C91670]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Drawing Canvas Surface with Subtle Dot Grid */}
              <div
                className="relative aspect-[16/10.5] w-full overflow-hidden"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(170, 151, 136, 0.28) 1px, transparent 1px)",
                  backgroundSize: "22px 22px",
                }}
              >
                {/* Soft ambient watercolor washes */}
                <div
                  className="pointer-events-none absolute -top-12 -left-10 h-48 w-48 rounded-full bg-[#F5D5E5]/45 blur-3xl"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute -bottom-16 -right-8 h-52 w-52 rounded-full bg-[#D8D0DF]/45 blur-3xl"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute top-1/2 left-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#29C8D6]/10 blur-2xl"
                  aria-hidden="true"
                />

                {/* Corner small note inside canvas */}
                <div className="pointer-events-none absolute top-3.5 left-4 sm:top-4 sm:left-5 flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.14em] text-muted-brown/80">
                  <span>Two cities</span>
                  <span className="h-1 w-1 rounded-full bg-[#C91670]" />
                  <span>One canvas</span>
                </div>

                {/* Main Animated Hand-Drawn Illustration SVG */}
                <svg
                  key={replayKey}
                  viewBox="0 0 640 400"
                  fill="none"
                  className="relative z-10 h-full w-full select-none"
                  role="img"
                  aria-label="Animated preview of two people collaboratively drawing two cozy characters connected by a curved line, flowers, stars, and a heart"
                >
                  {/* ---- Subtle ground hills / horizon doodles ---- */}
                  <motion.path
                    d="M 42 318 Q 130 292, 224 316"
                    stroke="#D8C5B3"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    {...strokeAnim(0.05, 0.8)}
                  />
                  <motion.path
                    d="M 418 318 Q 506 292, 598 316"
                    stroke="#D8C5B3"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    {...strokeAnim(0.15, 0.8)}
                  />

                  {/* ---- LEFT SCENE: Cozy window + Person 1 sitting ---- */}
                  {/* Window frame */}
                  <motion.path
                    d="M 68 104 Q 68 88, 86 88 L 154 88 Q 170 88, 170 104 L 170 176 Q 170 190, 154 190 L 84 190 Q 68 190, 68 174 Z"
                    stroke="#AA9788"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    {...strokeAnim(0.2, 0.9)}
                  />
                  <motion.path
                    d="M 119 90 L 119 188 M 70 139 L 168 139"
                    stroke="#D8C5B3"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    {...strokeAnim(0.55, 0.5)}
                  />
                  {/* Crescent moon in left window */}
                  <motion.path
                    d="M 148 110 C 138 110, 134 123, 145 129 C 134 131, 128 118, 138 108 C 142 104, 146 106, 148 110 Z"
                    stroke="#C91670"
                    strokeWidth="1.6"
                    fill="#F5D5E5"
                    fillOpacity="0.65"
                    strokeLinecap="round"
                    {...strokeAnim(0.85, 0.6)}
                  />

                  {/* Left tiny character (head + hair + sweater + arm sketching) */}
                  <motion.path
                    d="M 128 228 C 128 210, 156 210, 156 228 C 156 244, 128 244, 128 228 Z"
                    stroke="#302823"
                    strokeWidth="2.4"
                    fill="#FFFDF9"
                    strokeLinecap="round"
                    {...strokeAnim(0.35, 0.65)}
                  />
                  {/* Cute bun/hair swoosh */}
                  <motion.path
                    d="M 126 223 C 126 208, 146 203, 156 214"
                    stroke="#302823"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    {...strokeAnim(0.65, 0.4)}
                  />
                  {/* Smile */}
                  <motion.path
                    d="M 138 232 Q 144 236, 149 231"
                    stroke="#302823"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    {...strokeAnim(0.85, 0.35)}
                  />
                  {/* Sweater body */}
                  <motion.path
                    d="M 124 252 C 124 242, 160 242, 162 260 L 166 298 L 118 298 Z"
                    stroke="#302823"
                    strokeWidth="2.3"
                    fill="#F5D5E5"
                    fillOpacity="0.7"
                    strokeLinejoin="round"
                    {...strokeAnim(0.75, 0.75)}
                  />
                  {/* Waving / drawing arm reaching right */}
                  <motion.path
                    d="M 160 262 C 176 254, 186 242, 198 228"
                    stroke="#302823"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    {...strokeAnim(1.1, 0.55)}
                  />
                  {/* Tiny mug */}
                  <motion.path
                    d="M 86 286 L 106 286 L 104 306 L 88 306 Z M 106 290 C 113 290, 113 300, 105 301"
                    stroke="#AA9788"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    {...strokeAnim(1.15, 0.55)}
                  />
                  {/* Steam curls */}
                  <motion.path
                    d="M 93 278 C 90 272, 96 268, 93 262 M 100 278 C 97 272, 103 268, 100 262"
                    stroke="#E98AB8"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    {...strokeAnim(1.45, 0.55)}
                  />

                  {/* ---- RIGHT SCENE: Window + Person 2 sitting ---- */}
                  {/* Window frame */}
                  <motion.path
                    d="M 470 104 Q 470 88, 488 88 L 556 88 Q 572 88, 572 104 L 572 174 Q 572 190, 556 190 L 486 190 Q 470 190, 470 174 Z"
                    stroke="#AA9788"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    {...strokeAnim(0.3, 0.9)}
                  />
                  {/* Sun doodle inside right window */}
                  <motion.circle
                    cx="506"
                    cy="122"
                    r="13"
                    stroke="#29C8D6"
                    strokeWidth="2"
                    fill="#E9F9FB"
                    {...strokeAnim(0.75, 0.6)}
                  />
                  <motion.path
                    d="M 506 101 L 506 96 M 506 143 L 506 148 M 485 122 L 480 122 M 527 122 L 532 122"
                    stroke="#29C8D6"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    {...strokeAnim(1.05, 0.45)}
                  />
                  {/* Small plant silhouette on windowsill */}
                  <motion.path
                    d="M 544 190 L 542 174 L 558 174 L 556 190 Z"
                    stroke="#AA9788"
                    strokeWidth="1.7"
                    fill="#E9DED2"
                    {...strokeAnim(1.0, 0.4)}
                  />
                  <motion.path
                    d="M 550 174 C 546 164, 538 164, 538 156 C 546 156, 550 164, 550 174 Z M 550 174 C 554 164, 562 162, 563 154 C 555 155, 551 163, 550 174 Z"
                    stroke="#302823"
                    strokeWidth="1.6"
                    fill="#D8D0DF"
                    fillOpacity="0.65"
                    {...strokeAnim(1.2, 0.55)}
                  />

                  {/* Right tiny character */}
                  <motion.path
                    d="M 484 228 C 484 210, 512 210, 512 228 C 512 244, 484 244, 484 228 Z"
                    stroke="#302823"
                    strokeWidth="2.4"
                    fill="#FFFDF9"
                    strokeLinecap="round"
                    {...strokeAnim(0.45, 0.65)}
                  />
                  {/* Hair */}
                  <motion.path
                    d="M 484 222 C 489 208, 510 207, 514 222"
                    stroke="#302823"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    {...strokeAnim(0.8, 0.4)}
                  />
                  {/* Smile */}
                  <motion.path
                    d="M 491 232 Q 496 236, 502 231"
                    stroke="#302823"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    {...strokeAnim(0.95, 0.35)}
                  />
                  {/* Sweater body */}
                  <motion.path
                    d="M 478 260 C 480 242, 516 242, 516 252 L 522 298 L 474 298 Z"
                    stroke="#302823"
                    strokeWidth="2.3"
                    fill="#E9F9FB"
                    strokeLinejoin="round"
                    {...strokeAnim(0.85, 0.75)}
                  />
                  {/* Arm reaching left */}
                  <motion.path
                    d="M 480 262 C 464 254, 454 242, 442 228"
                    stroke="#302823"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    {...strokeAnim(1.15, 0.55)}
                  />

                  {/* ---- TWO COLORED CONNECTING BRUSH STROKES ---- */}
                  {/* Primary user brush stroke (dynamic selected swatch color) */}
                  <motion.path
                    d="M 198 228 C 238 168, 282 142, 320 182"
                    stroke={activeColor}
                    strokeWidth="4"
                    strokeLinecap="round"
                    {...strokeAnim(1.45, 1.35)}
                  />
                  {/* Soft layered ribbon underneath */}
                  <motion.path
                    d="M 204 236 C 244 184, 286 164, 318 194"
                    stroke="#E98AB8"
                    strokeWidth="2"
                    strokeDasharray="4 6"
                    strokeLinecap="round"
                    {...strokeAnim(1.75, 1.1)}
                  />

                  {/* Partner brush stroke (Aqua #29C8D6) */}
                  <motion.path
                    d="M 442 228 C 402 168, 358 142, 320 182"
                    stroke="#29C8D6"
                    strokeWidth="4"
                    strokeLinecap="round"
                    {...strokeAnim(1.55, 1.35)}
                  />
                  {/* Secondary gentle loop connecting the bottom */}
                  <motion.path
                    d="M 222 292 C 268 338, 372 338, 418 292"
                    stroke="#9E8FB2"
                    strokeWidth="2"
                    strokeDasharray="5 6"
                    strokeLinecap="round"
                    {...strokeAnim(2.1, 1.15)}
                  />

                  {/* ---- PLAYFUL HAND-DRAWN FLOWERS & DOODLES ---- */}
                  {/* Left flower */}
                  <motion.path
                    d="M 226 306 L 226 276"
                    stroke="#AA9788"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    {...strokeAnim(2.2, 0.45)}
                  />
                  <motion.path
                    d="M 226 266 C 221 258, 212 266, 220 272 C 212 276, 220 284, 226 277 C 232 284, 240 276, 232 272 C 240 266, 231 258, 226 266 Z"
                    stroke="#C91670"
                    strokeWidth="1.6"
                    fill="#F5D5E5"
                    {...strokeAnim(2.4, 0.7)}
                  />
                  {/* Right flower */}
                  <motion.path
                    d="M 414 306 L 414 278"
                    stroke="#AA9788"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    {...strokeAnim(2.35, 0.45)}
                  />
                  <motion.path
                    d="M 414 268 C 409 261, 401 268, 409 274 C 401 278, 409 285, 414 279 C 419 285, 427 278, 419 274 C 427 268, 419 261, 414 268 Z"
                    stroke="#29C8D6"
                    strokeWidth="1.6"
                    fill="#E9F9FB"
                    {...strokeAnim(2.55, 0.7)}
                  />

                  {/* Stars / Sparkles */}
                  <motion.path
                    d="M 250 116 L 253 125 L 262 128 L 253 131 L 250 140 L 247 131 L 238 128 L 247 125 Z"
                    stroke="#C91670"
                    strokeWidth="1.6"
                    fill="#F5D5E5"
                    {...strokeAnim(2.0, 0.55)}
                  />
                  <motion.path
                    d="M 392 106 L 395 114 L 403 117 L 395 120 L 392 128 L 389 120 L 381 117 L 389 114 Z"
                    stroke="#29C8D6"
                    strokeWidth="1.6"
                    fill="#E9F9FB"
                    {...strokeAnim(2.2, 0.55)}
                  />
                  <motion.path
                    d="M 320 96 L 322 102 L 328 104 L 322 106 L 320 112 L 318 106 L 312 104 L 318 102 Z"
                    stroke="#AA9788"
                    strokeWidth="1.4"
                    fill="#FFFDF9"
                    {...strokeAnim(2.6, 0.45)}
                  />

                  {/* Little swirl doodle */}
                  <motion.path
                    d="M 282 260 C 276 252, 286 244, 294 252 C 300 258, 292 268, 284 264"
                    stroke="#E98AB8"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    {...strokeAnim(2.65, 0.5)}
                  />
                  <motion.path
                    d="M 358 262 C 364 254, 354 246, 346 254 C 340 260, 348 270, 356 266"
                    stroke="#29C8D6"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    {...strokeAnim(2.75, 0.5)}
                  />

                  {/* ---- FINISHING DETAIL: Hand-drawn Heart in the Center ---- */}
                  <motion.circle
                    cx="320"
                    cy="182"
                    r="38"
                    fill="#F5D5E5"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={
                      prefersReducedMotion || inView
                        ? { scale: 1, opacity: 0.45 }
                        : { scale: 0, opacity: 0 }
                    }
                    transition={{ delay: prefersReducedMotion ? 0 : 3.25, duration: 0.7, ease: EASE_OUT }}
                    style={{ transformOrigin: "320px 182px" }}
                  />
                  <motion.path
                    d="M 320 206 C 296 188, 286 173, 292 160 C 297 149, 312 149, 320 162 C 328 149, 343 149, 348 160 C 354 173, 344 188, 320 206 Z"
                    stroke="#C91670"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="#F5D5E5"
                    fillOpacity="0.65"
                    {...strokeAnim(2.9, 1.1)}
                  />
                  {/* Tiny hand-drawn inner shine on heart */}
                  <motion.path
                    d="M 303 163 C 304 159, 308 157, 312 158"
                    stroke="#FFFFFF"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    {...strokeAnim(3.75, 0.35)}
                  />

                  {/* ---- AUTONOMOUS ANIMATED CURSORS ---- */}
                  {!prefersReducedMotion && inView && (
                    <>
                      {/* Cursor 1: You (actively drawing arc & heart) */}
                      <motion.g
                        initial={{ opacity: 0, x: 198, y: 228 }}
                        animate={{
                          opacity: [0, 1, 1, 1, 1, 1, 0.95],
                          x: [
                            198,
                            245,
                            295,
                            320,
                            296,
                            320,
                            348 + pointerOffset.x * 0.4,
                          ],
                          y: [
                            228,
                            172,
                            155,
                            182,
                            158,
                            204,
                            170 + pointerOffset.y * 0.4,
                          ],
                        }}
                        transition={{
                          duration: 5.4,
                          delay: 1.2,
                          ease: "easeInOut",
                          times: [0, 0.18, 0.36, 0.52, 0.7, 0.85, 1],
                        }}
                      >
                        <path
                          d="M 0 0 L 4 17 L 8.5 11.5 L 15 10 Z"
                          fill={activeColor}
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                        <rect
                          x="11"
                          y="14"
                          width="38"
                          height="18"
                          rx="9"
                          fill={activeColor}
                        />
                        <text
                          x="30"
                          y="26.5"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="9.5"
                          fontWeight="600"
                          fontFamily="system-ui, sans-serif"
                        >
                          You
                        </text>
                      </motion.g>

                      {/* Cursor 2: Partner (drawing right side & sparkles) */}
                      <motion.g
                        initial={{ opacity: 0, x: 442, y: 228 }}
                        animate={{
                          opacity: [0, 1, 1, 1, 1, 0.95],
                          x: [
                            442,
                            392,
                            344,
                            392,
                            416,
                            426 - pointerOffset.x * 0.35,
                          ],
                          y: [
                            228,
                            172,
                            164,
                            116,
                            268,
                            240 - pointerOffset.y * 0.35,
                          ],
                        }}
                        transition={{
                          duration: 5.2,
                          delay: 1.35,
                          ease: "easeInOut",
                          times: [0, 0.22, 0.44, 0.66, 0.86, 1],
                        }}
                      >
                        <path
                          d="M 0 0 L 4 17 L 8.5 11.5 L 15 10 Z"
                          fill="#29C8D6"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                        <rect
                          x="11"
                          y="14"
                          width="52"
                          height="18"
                          rx="9"
                          fill="#29C8D6"
                        />
                        <text
                          x="37"
                          y="26.5"
                          textAnchor="middle"
                          fill="#162224"
                          fontSize="9.5"
                          fontWeight="700"
                          fontFamily="system-ui, sans-serif"
                        >
                          Partner
                        </text>
                      </motion.g>
                    </>
                  )}
                </svg>

                {/* Subtle status caption on hover */}
                <div
                  className={`pointer-events-none absolute bottom-3.5 right-4 z-20 hidden sm:flex items-center gap-1.5 rounded-full border border-sand/80 bg-[#FFFDF9]/90 px-3 py-1 text-[10px] font-medium text-muted-brown backdrop-blur-sm transition-opacity duration-300 ${
                    isHovered ? "opacity-100" : "opacity-75"
                  }`}
                >
                  <Sparkles className="h-3 w-3 text-[#C91670]" />
                  <span>Try picking a brush colour below</span>
                </div>
              </div>

              {/* Bottom Interactive Color Palette Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand/70 bg-[#F7F3ED]/90 px-4 sm:px-5 py-3">
                <div className="flex items-center gap-2">
                  <Palette className="h-3.5 w-3.5 text-muted-brown mr-0.5 hidden sm:inline-block" />
                  <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Preview brush colour">
                    {PALETTE_SWATCHES.map((swatch) => {
                      const isSelected = activeColor === swatch.hex;
                      return (
                        <button
                          key={swatch.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          aria-label={swatch.label}
                          title={swatch.label}
                          onClick={() => setActiveColor(swatch.hex)}
                          className={`relative h-6 w-6 rounded-full transition-transform duration-200 hover:scale-110 focus:outline-none ${
                            isSelected ? "scale-110 ring-2 ring-offset-2 ring-offset-[#F7F3ED] ring-[#302823]" : "border border-sand/90"
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-muted-brown">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-sand/80 bg-pure-white text-[#C91670]" aria-hidden="true">
                    <PenTool className="h-3.5 w-3.5" />
                  </span>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-sand/80 bg-pure-white/70" aria-hidden="true">
                    <Eraser className="h-3.5 w-3.5" />
                  </span>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-sand/80 bg-pure-white/70" aria-hidden="true">
                    <Undo2 className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* =====================================================
              RIGHT SIDE — Editorial Content
              ===================================================== */}
          <div className="lg:col-span-5 order-1 lg:order-2 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown"
            >
              <span className="font-mono font-semibold text-[#C91670]">05</span>
              <span className="h-[1px] w-6 bg-[#C91670]/45" />
              <span>Draw Together</span>
            </motion.div>

            <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.035em] leading-[1.02] text-espresso">
              <span className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={{ y: "100%", opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: false, amount: 0.25 }}
                  transition={{ duration: 0.6, ease: EASE_OUT }}
                >
                  Make something
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  className="block text-[#C91670] font-normal italic"
                  initial={{ y: "100%", opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: false, amount: 0.25 }}
                  transition={{ duration: 0.6, delay: 0.1, ease: EASE_OUT }}
                >
                  together.
                </motion.span>
              </span>
            </h2>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.55, delay: 0.15, ease: EASE_OUT }}
              className="text-base text-muted-brown max-w-md leading-relaxed"
            >
              From little doodles to colourful masterpieces, turn your imagination into something you can share.
            </motion.p>

            {/* Editorial Studio Motto */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.55, delay: 0.2, ease: EASE_OUT }}
              className="border-l-2 border-[#C91670]/60 pl-4 py-0.5"
            >
              <p className="text-sm font-medium text-espresso/90">
                Two minds. Two places. One little masterpiece.
              </p>
            </motion.div>

            {/* Compact Studio Modes Strip */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.55, delay: 0.25, ease: EASE_OUT }}
              className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-espresso/85"
            >
              {[
                "Free Draw",
                "Colouring Book",
                "Draw Challenges",
                "Paint by Numbers",
                "Little Doodles",
                "Colour Together",
              ].map((mode) => (
                <span
                  key={mode}
                  className="rounded-full border border-sand bg-warm-ivory px-3 py-1"
                >
                  {mode}
                </span>
              ))}
            </motion.div>

            {/* CTA + Secondary Caption */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.55, delay: 0.3, ease: EASE_OUT }}
              className="pt-2 space-y-3"
            >
              <Link
                href="/art-studio"
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#C91670] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-pure-white shadow-[0_14px_30px_-14px_rgba(201,22,112,0.7)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#A6115B]"
              >
                <PenTool className="h-3.5 w-3.5" />
                <span>Explore Art Studio</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <p className="text-[11px] uppercase tracking-[0.16em] text-taupe">
                6 creative modes · detailed B&amp;W colouring book · gallery included
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
