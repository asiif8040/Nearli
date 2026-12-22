"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Plus, Minus } from "lucide-react";
import { FAQ_ITEMS } from "@/data/catalog";
import { PlayTogetherWheel } from "./PlayTogetherWheel";
import { TwoCitiesMerge } from "./TwoCitiesMerge";
import { MemoriesShowcase } from "./MemoriesShowcase";
import { VirtualDatesShowcase } from "./VirtualDatesShowcase";
import { DrawTogetherShowcase as DrawTogetherSection } from "./DrawTogetherShowcase";
import { TwoModesShowcase } from "./TwoModesShowcase";
import { HowItWorksShowcase } from "./HowItWorksShowcase";
import { PrivateByHeartShowcase } from "./PrivateByHeartShowcase";
import { FaqShowcase } from "./FaqShowcase";
import { FinalCtaShowcase } from "./FinalCtaShowcase";

function Eyebrow({ num, label }: { num: string; label: string }) {
  return (
    <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
      <span className="font-mono font-semibold text-[#C91670]">{num}</span>
      <span className="h-[1px] w-6 bg-[#C91670]/45" />
      <span>{label}</span>
    </div>
  );
}

/* ---------------------------------------------------
 * 01 — TWO CITIES, ONE CONNECTION (Scroll-Driven Merge)
 * --------------------------------------------------- */
export function ConnectionStorySection() {
  return <TwoCitiesMerge />;
}

/* ---------------------------------------------------
 * 02 — PLAY TOGETHER (Scroll-Driven 3D Wheel Slider)
 * --------------------------------------------------- */
export function PopularGamesSection() {
  return <PlayTogetherWheel />;
}

/* ---------------------------------------------------
 * 03 — VIRTUAL DATES (Signature Spinning Wheel + Illustrated Cards)
 * --------------------------------------------------- */
export function VirtualDatesSection() {
  return <VirtualDatesShowcase />;
}

/* ---------------------------------------------------
 * 04 — SHARED MEMORIES (Interactive Illustrated Showcase)
 * --------------------------------------------------- */
export function SharedMemoriesSection() {
  return <MemoriesShowcase />;
}

/* ---------------------------------------------------
 * 05 — DRAW TOGETHER (Interactive Shared Sketchbook)
 * --------------------------------------------------- */
export function DrawTogetherShowcase() {
  return <DrawTogetherSection />;
}

/* ---------------------------------------------------
 * 06 — COUPLE MODE VS FRIENDS MODE
 * --------------------------------------------------- */
export function ModesComparisonSection() {
  return <TwoModesShowcase />;
}

/* ---------------------------------------------------
 * 07 — HOW IT WORKS (Progressive Drawing Timeline)
 * --------------------------------------------------- */
export function HowItWorksSection() {
  return <HowItWorksShowcase />;
}

/* ---------------------------------------------------
 * 08 — PRIVACY PROMISE (Between 07 & FAQ)
 * --------------------------------------------------- */
export function PrivacyPromiseSection() {
  return <PrivateByHeartShowcase />;
}

/* ---------------------------------------------------
 * 09 — MINIMAL SWISS FAQ
 * --------------------------------------------------- */
export function FaqSection() {
  return <FaqShowcase />;
}

/* ---------------------------------------------------
 * 09 — FINAL CTA (Converging Floating Labels)
 * --------------------------------------------------- */
export function FinalCtaSection() {
  return <FinalCtaShowcase />;
}
