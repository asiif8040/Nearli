"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { FAQ_ITEMS } from "@/data/catalog";
import { cn } from "@/lib/utils";

function Eyebrow({ num, label }: { num: string; label: string }) {
  return (
    <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
      <span className="font-mono font-semibold text-[#C91670]">{num}</span>
      <span className="h-[1px] w-6 bg-[#C91670]/45" />
      <span>{label}</span>
    </div>
  );
}

function FaqMotif({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <motion.div
      aria-hidden="true"
      animate={reducedMotion ? undefined : { y: [0, -4, 0] }}
      transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
      className="hidden lg:block pt-4"
    >
      <svg viewBox="0 0 120 76" fill="none" className="w-28 h-auto overflow-visible">
        <rect
          x="4"
          y="10"
          width="68"
          height="42"
          rx="14"
          fill="#FFFFFF"
          stroke="#D8C5B3"
          strokeWidth="1.2"
        />
        <circle cx="24" cy="31" r="2.5" fill="#C91670" />
        <circle cx="38" cy="31" r="2.5" fill="#E98AB8" />
        <circle cx="52" cy="31" r="2.5" fill="#D8C5B3" />

        <rect
          x="52"
          y="28"
          width="60"
          height="38"
          rx="14"
          fill="#FBF4F0"
          stroke="#E6C9D4"
          strokeWidth="1.2"
        />
        <text
          x="82"
          y="53"
          textAnchor="middle"
          fill="#C91670"
          fontSize="18"
          fontWeight="600"
          fontFamily="serif"
        >
          ?
        </text>
      </svg>
    </motion.div>
  );
}

export function FaqShowcase() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const compactFaqs = FAQ_ITEMS.slice(0, 6);

  return (
    <section
      id="faq"
      className="py-20 sm:py-28 border-b border-sand/60 bg-warm-ivory"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
          {/* Left Column — FAQ Introduction */}
          <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-28">
            <Eyebrow num="09" label="FAQ" />
            <h2 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.035em] leading-[1.04] text-espresso">
              Clear answers.
            </h2>
            <p className="text-sm sm:text-base text-taupe leading-relaxed max-w-xs">
              Everything you need to know before getting closer.
            </p>
            <div className="pt-1">
              <Link
                href="/privacy"
                className="group relative inline-flex items-center gap-1.5 pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-brown transition-colors hover:text-[#C91670]"
              >
                <span>Privacy Policy</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#C91670] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                <span className="absolute bottom-0 left-0 right-0 h-[1px] bg-sand transition-colors group-hover:bg-[#C91670]" />
              </Link>
            </div>
            <FaqMotif reducedMotion={prefersReducedMotion} />
          </div>

          {/* Right Column — Editorial Accordion */}
          <div className="lg:col-span-8 border-t border-sand/80">
            {compactFaqs.map((item, idx) => {
              const isOpen = openIdx === idx;
              const numLabel = `0${idx + 1}`;
              const triggerId = `faq-trigger-${idx}`;
              const panelId = `faq-panel-${idx}`;

              return (
                <div
                  key={item.question}
                  className={cn(
                    "border-b transition-colors duration-300",
                    isOpen
                      ? "border-[#C91670]/35 bg-[#F5D5E5]/15"
                      : "border-sand/80 hover:bg-soft-nude/35"
                  )}
                >
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="group flex w-full items-start justify-between gap-4 px-3 sm:px-5 py-6 text-left cursor-pointer"
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                      <span
                        className={cn(
                          "font-mono text-xs font-semibold tracking-[0.16em] shrink-0 transition-colors duration-200",
                          isOpen
                            ? "text-[#C91670]"
                            : "text-taupe group-hover:text-espresso"
                        )}
                      >
                        {numLabel}
                      </span>
                      <span
                        className={cn(
                          "font-display text-lg sm:text-[1.35rem] font-medium leading-snug transition-all duration-200",
                          isOpen
                            ? "text-[#C91670]"
                            : "text-espresso group-hover:text-[#C91670]/85 group-hover:translate-x-0.5"
                        )}
                      >
                        {item.question}
                      </span>
                    </div>

                    {/* Smooth rotating Plus -> Minus indicator */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "relative mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-200",
                        isOpen
                          ? "border-[#C91670] bg-[#C91670] text-pure-white"
                          : "border-sand text-espresso group-hover:border-[#C91670]/50"
                      )}
                    >
                      <span className="h-[1.5px] w-2.5 bg-current rounded-full" />
                      <span
                        className={cn(
                          "absolute h-2.5 w-[1.5px] bg-current rounded-full transition-transform duration-300",
                          isOpen ? "rotate-90 scale-y-0" : "rotate-0 scale-y-100"
                        )}
                      />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.28,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="overflow-hidden"
                      >
                        <p className="pl-11 sm:pl-14 pr-6 sm:pr-12 pb-6 text-sm sm:text-[15px] leading-relaxed text-taupe max-w-2xl">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
