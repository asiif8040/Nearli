"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface GameThumbnailProps {
  slug: string;
  className?: string;
}

export function GameThumbnail({ slug, className }: GameThumbnailProps) {
  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br select-none",
        slug === "our-future-together" && "from-[#FBF2F6] via-[#F7F3ED] to-[#E9DED2]/80",
        slug === "ludo" && "from-[#F7F3ED] via-[#E9DED2] to-[#F5D5E5]/65",
        slug === "tic-tac-toe" && "from-[#F7F3ED] via-[#FBF2F6] to-[#E9F9FB]",
        slug === "dots-and-boxes" && "from-[#F7F3ED] via-[#E9DED2]/70 to-[#E8F0FE]/80",
        slug === "memory-challenge" && "from-[#E9DED2]/70 via-[#F7F3ED] to-[#F5D5E5]/70",
        slug === "truth-or-dare" && "from-[#F5D5E5]/70 via-[#F7F3ED] to-[#E9DED2]/80",
        slug === "would-you-rather" && "from-[#FBF2F6] via-[#F7F3ED] to-[#E9F9FB]/80",
        slug === "secret-word" && "from-[#302823] via-[#3F342D] to-[#241D19]",
        slug === "date-wheel" && "from-[#F5D5E5]/65 via-[#E9DED2]/60 to-[#F7F3ED]",
        slug === "two-castles" && "from-[#E9DED2] via-[#F7F3ED] to-[#D8C5B3]/60",
        slug === "brain-duel" && "from-[#F7F3ED] via-[#E9F9FB]/75 to-[#E9DED2]/70",
        className
      )}
    >
      {slug === "our-future-together" && <OurFutureTogetherThumb />}
      {slug === "ludo" && <LudoThumb />}
      {slug === "tic-tac-toe" && <TicTacToeThumb />}
      {slug === "dots-and-boxes" && <DotsAndBoxesThumb />}
      {slug === "memory-challenge" && <MemoryThumb />}
      {slug === "truth-or-dare" && <TruthOrDareThumb />}
      {slug === "would-you-rather" && <WouldYouRatherThumb />}
      {slug === "secret-word" && <SecretWordThumb />}
      {slug === "date-wheel" && <DateWheelThumb />}
      {slug === "two-castles" && <TwoCastlesThumb />}
      {slug === "brain-duel" && <BrainDuelThumb />}
    </div>
  );
}

function OurFutureTogetherThumb() {
  return (
    <div className="relative flex h-full w-full items-center justify-center transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-translate-y-0.5">
      <svg
        viewBox="0 0 220 140"
        className="w-48 h-auto drop-shadow-[0_12px_20px_rgba(48,40,35,0.12)]"
        aria-hidden="true"
      >
        {/* Warm editorial vision-board frame */}
        <rect x="34" y="14" width="152" height="112" rx="16" fill="#FFFDF9" stroke="#D8C5B3" strokeWidth="1.5" />

        {/* Subtle horizon & sunlit sky arc */}
        <circle cx="154" cy="38" r="11" fill="#F5D5E5" opacity="0.85" />
        <path d="M46 102 H174" stroke="#E9DED2" strokeWidth="1.5" strokeLinecap="round" />

        {/* Minimalist dream home silhouette */}
        <path
          d="M78 102 V66 L110 44 L142 66 V102 Z"
          fill="#F7F3ED"
          stroke="#302823"
          strokeOpacity="0.72"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M72 68 L110 41 L148 68"
          fill="none"
          stroke="#C91670"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Warm arched doorway */}
        <path d="M101 102 V82 A9 9 0 0 1 119 82 V102 Z" fill="#F5D5E5" stroke="#C91670" strokeOpacity="0.5" strokeWidth="1.3" />

        {/* Floating left & right partner chapter chips */}
        <g transform="translate(20 34) rotate(-8)">
          <rect x="0" y="0" width="38" height="44" rx="8" fill="#FFFFFF" stroke="#D8C5B3" strokeWidth="1.2" />
          <rect x="5" y="5" width="28" height="22" rx="4" fill="#F5D5E5" opacity="0.75" />
          <line x1="6" y1="33" x2="26" y2="33" stroke="#AA9788" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="6" y1="38" x2="20" y2="38" stroke="#D8C5B3" strokeWidth="1.5" strokeLinecap="round" />
        </g>

        <g transform="translate(162 62) rotate(7)">
          <rect x="0" y="0" width="38" height="44" rx="8" fill="#FFFFFF" stroke="#D8C5B3" strokeWidth="1.2" />
          <circle cx="19" cy="17" r="7" fill="#E9DED2" />
          <path d="M15.5 17 C15.5 15 18 14.5 19 16.2 C20 14.5 22.5 15 22.5 17 C22.5 19.3 19 21.5 19 21.5 C19 21.5 15.5 19.3 15.5 17 Z" fill="#C91670" />
          <line x1="7" y1="32" x2="31" y2="32" stroke="#AA9788" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="7" y1="37" x2="23" y2="37" stroke="#D8C5B3" strokeWidth="1.5" strokeLinecap="round" />
        </g>

        {/* Heart apex sparkle */}
        <path
          d="M110 31.5 C110 31.5 104 27.5 104 24.3 C104 22.4 105.5 21 107.2 21 C108.4 21 109.5 21.7 110 22.8 C110.5 21.7 111.6 21 112.8 21 C114.5 21 116 22.4 116 24.3 C116 27.5 110 31.5 110 31.5 Z"
          fill="#C91670"
        />
      </svg>
    </div>
  );
}

function LudoThumb() {
  return (
    <div className="relative flex items-center justify-center transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-translate-y-0.5">
      <svg
        viewBox="0 0 220 140"
        className="w-48 h-auto drop-shadow-[0_14px_20px_rgba(48,40,35,0.18)]"
        aria-hidden="true"
      >
        <g transform="translate(110 72) rotate(-14) skewX(18) scale(0.88 0.72) translate(-50 -50)">
          <rect x="0" y="0" width="100" height="100" rx="10" fill="#FFFDF9" stroke="#302823" strokeWidth="3" />
          {/* 4 home yards */}
          <rect x="4" y="4" width="36" height="36" rx="5" fill="#DC3545" />
          <rect x="10" y="10" width="24" height="24" rx="4" fill="#FFFDF9" />
          <circle cx="17" cy="17" r="3.2" fill="#DC3545" />
          <circle cx="27" cy="27" r="3.2" fill="#DC3545" />

          <rect x="60" y="4" width="36" height="36" rx="5" fill="#219653" />
          <rect x="66" y="10" width="24" height="24" rx="4" fill="#FFFDF9" />
          <circle cx="73" cy="17" r="3.2" fill="#219653" />
          <circle cx="83" cy="27" r="3.2" fill="#219653" />

          <rect x="60" y="60" width="36" height="36" rx="5" fill="#E5A50A" />
          <rect x="66" y="66" width="24" height="24" rx="4" fill="#FFFDF9" />
          <circle cx="73" cy="73" r="3.2" fill="#E5A50A" />
          <circle cx="83" cy="83" r="3.2" fill="#E5A50A" />

          <rect x="4" y="60" width="36" height="36" rx="5" fill="#2563EB" />
          <rect x="10" y="66" width="24" height="24" rx="4" fill="#FFFDF9" />
          <circle cx="17" cy="73" r="3.2" fill="#2563EB" />
          <circle cx="27" cy="83" r="3.2" fill="#2563EB" />

          {/* Home lanes */}
          <rect x="10" y="46" width="30" height="8" fill="#DC3545" />
          <rect x="46" y="10" width="8" height="30" fill="#219653" />
          <rect x="60" y="46" width="30" height="8" fill="#E5A50A" />
          <rect x="46" y="60" width="8" height="30" fill="#2563EB" />

          {/* Center finish triangles */}
          <polygon points="40,40 50,50 40,60" fill="#DC3545" />
          <polygon points="40,40 60,40 50,50" fill="#219653" />
          <polygon points="60,40 60,60 50,50" fill="#E5A50A" />
          <polygon points="40,60 60,60 50,50" fill="#2563EB" />
        </g>

        {/* Floating mini die */}
        <g transform="translate(154 26) rotate(12)" className="transition-transform duration-500 group-hover:rotate-45">
          <rect x="0" y="0" width="28" height="28" rx="6" fill="#FFFFFF" stroke="#D8C5B3" strokeWidth="1.5" />
          <circle cx="8" cy="8" r="2.2" fill="#C91670" />
          <circle cx="14" cy="14" r="2.2" fill="#C91670" />
          <circle cx="20" cy="20" r="2.2" fill="#C91670" />
        </g>
      </svg>
    </div>
  );
}

function TicTacToeThumb() {
  return (
    <div className="transition-transform duration-500 ease-out group-hover:scale-105">
      <svg viewBox="0 0 180 140" className="w-40 h-auto drop-shadow-[0_12px_18px_rgba(48,40,35,0.12)]" aria-hidden="true">
        <rect x="30" y="10" width="120" height="120" rx="18" fill="#FFFFFF" stroke="#D8C5B3" strokeWidth="1.5" />
        {/* Grid */}
        <line x1="70" y1="22" x2="70" y2="118" stroke="#E9DED2" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="110" y1="22" x2="110" y2="118" stroke="#E9DED2" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="42" y1="50" x2="138" y2="50" stroke="#E9DED2" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="42" y1="90" x2="138" y2="90" stroke="#E9DED2" strokeWidth="2.5" strokeLinecap="round" />

        {/* Winning diagonal highlight */}
        <line x1="44" y1="24" x2="136" y2="116" stroke="#C91670" strokeWidth="6" strokeOpacity="0.2" strokeLinecap="round" />

        {/* X marks */}
        {[
          [50, 30],
          [90, 70],
          [130, 110],
        ].map(([cx, cy], i) => (
          <g key={i} stroke="#C91670" strokeWidth="4.2" strokeLinecap="round">
            <line x1={cx - 8} y1={cy - 8} x2={cx + 8} y2={cy + 8} />
            <line x1={cx + 8} y1={cy - 8} x2={cx - 8} y2={cy + 8} />
          </g>
        ))}

        {/* O marks */}
        <circle cx="90" cy="30" r="9" fill="none" stroke="#29C8D6" strokeWidth="4" />
        <circle cx="50" cy="110" r="9" fill="none" stroke="#29C8D6" strokeWidth="4" />
      </svg>
    </div>
  );
}

function DotsAndBoxesThumb() {
  const dots = [0, 1, 2, 3];
  const x0 = 42;
  const y0 = 22;
  const g = 32;
  return (
    <div className="transition-transform duration-500 ease-out group-hover:scale-105">
      <svg viewBox="0 0 180 140" className="w-40 h-auto drop-shadow-[0_12px_18px_rgba(48,40,35,0.12)]" aria-hidden="true">
        <rect x="24" y="6" width="132" height="128" rx="16" fill="#FFFFFF" stroke="#D8C5B3" strokeWidth="1.5" />
        {/* Filled boxes */}
        <rect x={x0 + 3} y={y0 + 3} width={g - 6} height={g - 6} rx="4" fill="rgba(201,22,112,0.18)" />
        <rect x={x0 + g + 3} y={y0 + g + 3} width={g - 6} height={g - 6} rx="4" fill="rgba(85,119,184,0.22)" />
        <rect x={x0 + 3} y={y0 + g + 3} width={g - 6} height={g - 6} rx="4" fill="rgba(201,22,112,0.18)" />

        {/* Edges */}
        <line x1={x0} y1={y0} x2={x0 + g} y2={y0} stroke="#C91670" strokeWidth="3.5" strokeLinecap="round" />
        <line x1={x0} y1={y0} x2={x0} y2={y0 + g * 2} stroke="#C91670" strokeWidth="3.5" strokeLinecap="round" />
        <line x1={x0 + g} y1={y0} x2={x0 + g} y2={y0 + g * 2} stroke="#C91670" strokeWidth="3.5" strokeLinecap="round" />
        <line x1={x0} y1={y0 + g} x2={x0 + g} y2={y0 + g} stroke="#C91670" strokeWidth="3.5" strokeLinecap="round" />
        <line x1={x0} y1={y0 + g * 2} x2={x0 + g} y2={y0 + g * 2} stroke="#C91670" strokeWidth="3.5" strokeLinecap="round" />

        <line x1={x0 + g} y1={y0 + g} x2={x0 + g * 2} y2={y0 + g} stroke="#5577B8" strokeWidth="3.5" strokeLinecap="round" />
        <line x1={x0 + g * 2} y1={y0 + g} x2={x0 + g * 2} y2={y0 + g * 2} stroke="#5577B8" strokeWidth="3.5" strokeLinecap="round" />
        <line x1={x0 + g} y1={y0 + g * 2} x2={x0 + g * 2} y2={y0 + g * 2} stroke="#5577B8" strokeWidth="3.5" strokeLinecap="round" />

        {/* Dots */}
        {dots.map((r) =>
          dots.map((c) => (
            <circle key={`${r}-${c}`} cx={x0 + c * g} cy={y0 + r * g} r="4.5" fill="#302823" />
          ))
        )}
      </svg>
    </div>
  );
}

function MemoryThumb() {
  return (
    <div className="relative flex h-28 w-44 items-center justify-center">
      {/* Back Espresso Card */}
      <div className="absolute left-3 top-3 h-20 w-16 -rotate-12 rounded-xl border border-espresso/20 bg-espresso shadow-md flex items-center justify-center transition-transform duration-500 group-hover:-rotate-16 group-hover:-translate-x-1">
        <span className="text-[#E98AB8]/80 text-sm">✦</span>
      </div>
      {/* Matched Card 1 */}
      <div className="absolute left-14 top-5 h-20 w-16 rotate-3 rounded-xl border-2 border-[#C91670]/60 bg-white shadow-md flex items-center justify-center transition-transform duration-500 group-hover:-translate-y-2">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="#C91670" aria-hidden="true">
          <path d="M12 20.6l-1.3-1.2C5.2 14.5 2 11.6 2 8.1 2 5.3 4.2 3.2 7 3.2c1.6 0 3.2.8 4.1 2l.9 1.1.9-1.1c.9-1.2 2.5-2 4.1-2 2.8 0 5 2.1 5 4.9 0 3.5-3.2 6.4-8.7 11.3L12 20.6z" />
        </svg>
      </div>
      {/* Lifted Matching Card 2 */}
      <div className="absolute right-2 top-1 h-20 w-16 rotate-12 rounded-xl border-2 border-[#C91670] bg-[#FBF2F6] shadow-lg flex items-center justify-center transition-transform duration-500 group-hover:rotate-16 group-hover:-translate-y-2 group-hover:translate-x-1">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="#C91670" aria-hidden="true">
          <path d="M12 20.6l-1.3-1.2C5.2 14.5 2 11.6 2 8.1 2 5.3 4.2 3.2 7 3.2c1.6 0 3.2.8 4.1 2l.9 1.1.9-1.1c.9-1.2 2.5-2 4.1-2 2.8 0 5 2.1 5 4.9 0 3.5-3.2 6.4-8.7 11.3L12 20.6z" />
        </svg>
      </div>
    </div>
  );
}

function TruthOrDareThumb() {
  return (
    <div className="relative flex h-28 w-44 items-center justify-center">
      <div className="absolute left-5 h-24 w-20 -rotate-12 rounded-2xl border border-sand bg-espresso text-warm-ivory shadow-md flex flex-col items-center justify-center transition-transform duration-500 group-hover:-rotate-16 group-hover:-translate-x-1">
        <span className="font-display text-2xl font-semibold">?</span>
        <span className="mt-1 text-[9px] uppercase tracking-[0.16em] text-warm-ivory/65">Truth</span>
      </div>
      <div className="absolute right-5 h-24 w-20 rotate-10 rounded-2xl border-2 border-[#C91670]/50 bg-white text-[#C91670] shadow-lg flex flex-col items-center justify-center transition-transform duration-500 group-hover:rotate-16 group-hover:translate-x-1">
        <span className="text-2xl">✦</span>
        <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em]">Dare</span>
      </div>
    </div>
  );
}

function WouldYouRatherThumb() {
  return (
    <div className="flex items-center gap-2 transition-transform duration-500 group-hover:scale-105">
      <div className="flex h-20 w-18 flex-col items-center justify-center rounded-2xl border border-[#C91670]/40 bg-white px-3 shadow-sm">
        <span className="font-display text-xl font-semibold text-[#C91670]">A</span>
        <span className="mt-1 h-1.5 w-10 rounded-full bg-[#F5D5E5]" />
      </div>
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-espresso text-[9px] font-bold uppercase text-warm-ivory shadow-xs">
        or
      </span>
      <div className="flex h-20 w-18 flex-col items-center justify-center rounded-2xl border border-[#29C8D6]/50 bg-white px-3 shadow-sm">
        <span className="font-display text-xl font-semibold text-[#1A97A3]">B</span>
        <span className="mt-1 h-1.5 w-10 rounded-full bg-[#C8F2F6]" />
      </div>
    </div>
  );
}

function SecretWordThumb() {
  const tiles = [
    { ch: "N", open: true },
    { ch: "E", open: false },
    { ch: "A", open: true },
    { ch: "R", open: false },
  ];
  return (
    <div className="flex flex-col items-center gap-3 transition-transform duration-500 group-hover:scale-105">
      <div className="flex gap-2">
        {tiles.map((t, i) => (
          <span
            key={i}
            className={cn(
              "flex h-11 w-9 items-center justify-center rounded-lg font-display text-lg font-semibold border",
              t.open
                ? "bg-[#C91670] border-[#E98AB8]/60 text-pure-white shadow-[0_0_16px_-4px_rgba(201,22,112,0.8)]"
                : "bg-warm-ivory/10 border-warm-ivory/25 text-warm-ivory/40"
            )}
          >
            {t.open ? t.ch : "?"}
          </span>
        ))}
      </div>
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className={cn("h-1.5 w-5 rounded-full", i <= 3 ? "bg-[#E98AB8]" : "bg-warm-ivory/20")}
          />
        ))}
      </div>
    </div>
  );
}

function DateWheelThumb() {
  const colors = ["#302823", "#E9DED2", "#C91670", "#FFFFFF", "#29C8D6", "#D8C5B3"];
  const angle = 360 / colors.length;
  return (
    <div className="relative transition-transform duration-700 ease-out group-hover:rotate-45">
      <svg viewBox="0 0 120 120" className="h-24 w-24 drop-shadow-md" aria-hidden="true">
        {colors.map((fill, i) => {
          const a1 = ((i * angle - 90) * Math.PI) / 180;
          const a2 = (((i + 1) * angle - 90) * Math.PI) / 180;
          const x1 = 60 + 52 * Math.cos(a1);
          const y1 = 60 + 52 * Math.sin(a1);
          const x2 = 60 + 52 * Math.cos(a2);
          const y2 = 60 + 52 * Math.sin(a2);
          return (
            <path
              key={i}
              d={`M 60 60 L ${x1} ${y1} A 52 52 0 0 1 ${x2} ${y2} Z`}
              fill={fill}
              stroke="#F7F3ED"
              strokeWidth="1.5"
            />
          );
        })}
        <circle cx="60" cy="60" r="14" fill="#C91670" stroke="#F7F3ED" strokeWidth="2.5" />
      </svg>
    </div>
  );
}

function TwoCastlesThumb() {
  return (
    <svg viewBox="0 0 180 120" className="w-40 h-auto transition-transform duration-500 group-hover:scale-105" aria-hidden="true">
      <rect x="28" y="42" width="38" height="58" rx="3" fill="#D8C5B3" />
      <rect x="24" y="34" width="12" height="12" fill="#AA9788" />
      <rect x="42" y="34" width="10" height="12" fill="#AA9788" />
      <rect x="58" y="34" width="12" height="12" fill="#AA9788" />
      <path d="M40 100 V80 A7 7 0 0 1 54 80 V100 Z" fill="#302823" opacity="0.55" />

      <rect x="114" y="42" width="38" height="58" rx="3" fill="#D8C5B3" />
      <rect x="110" y="34" width="12" height="12" fill="#AA9788" />
      <rect x="128" y="34" width="10" height="12" fill="#AA9788" />
      <rect x="144" y="34" width="12" height="12" fill="#AA9788" />
      <path d="M126 100 V80 A7 7 0 0 1 140 80 V100 Z" fill="#302823" opacity="0.55" />

      <path d="M68 62 Q90 42 112 62" stroke="#C91670" strokeWidth="2.5" strokeDasharray="4 4" fill="none" />
      <rect x="10" y="100" width="160" height="4" rx="2" fill="#AA9788" />
    </svg>
  );
}

function BrainDuelThumb() {
  return (
    <div className="flex items-center gap-3 transition-transform duration-500 group-hover:scale-105">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C91670]/40 bg-white font-display text-lg font-bold text-[#C91670] shadow-xs">
        Q
      </span>
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-espresso text-[#29C8D6] shadow-sm">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z" />
        </svg>
      </span>
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#29C8D6]/50 bg-white font-display text-lg font-bold text-[#1A97A3] shadow-xs">
        A
      </span>
    </div>
  );
}
