"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Plus, Search, Sparkles, Check, Loader2 } from "lucide-react";
import "./beam.css";
import {
  BorderBeamButton,
  BeamSvgLayers,
  useBorderBeamRef,
  type BeamState,
} from "./BorderBeam";

function BeamSurface({
  className = "",
  speedFactor = 1,
  hoverOnly = false,
  dual = false,
  state = "default",
  children,
}: {
  className?: string;
  speedFactor?: number;
  hoverOnly?: boolean;
  dual?: boolean;
  state?: BeamState;
  children: React.ReactNode;
}) {
  const { hostRef, geom } = useBorderBeamRef({ speedFactor, state, dual });

  return (
    <div
      ref={hostRef as React.RefObject<HTMLDivElement>}
      data-hover-only={hoverOnly || undefined}
      data-pinned={state !== "default" ? state : undefined}
      className={`bb-host ${className}`}
    >
      <BeamSvgLayers geom={geom} dual={dual} />
      {children}
    </div>
  );
}

function Cell({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.015] py-7 px-4 min-h-[128px]">
      {children}
      <span className="text-[12px] text-[#85858f] text-center">{caption}</span>
    </div>
  );
}

function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "busy" | "done">("idle");
  const [note, setNote] = useState("");
  const btnRef = useRef<HTMLDivElement | null>(null);
  const [lockedWidth, setLockedWidth] = useState<number | undefined>(undefined);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "busy" || status === "done") return;
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!valid) {
      setStatus("error");
      setNote("Enter an email address like name@example.com.");
      return;
    }

    if (btnRef.current) {
      setLockedWidth(btnRef.current.getBoundingClientRect().width);
    }
    setStatus("busy");
    setNote("Saving your spot…");

    window.setTimeout(() => {
      setStatus("done");
      setNote(`Confirmed for ${email.trim()}. We'll be in touch.`);
      window.setTimeout(() => {
        setStatus("idle");
        setEmail("");
        setNote("");
        setLockedWidth(undefined);
      }, 2600);
    }, 1500);
  };

  return (
    <div className="w-full max-w-md space-y-2.5">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex items-center gap-2 rounded-full border border-white/12 bg-[#0c0c0f] p-1.5 pl-4"
      >
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") {
              setStatus("idle");
              setNote("");
            }
          }}
          aria-label="Email address"
          placeholder="you@company.com"
          className="min-w-0 flex-1 bg-transparent text-[13.5px] text-[#ededf0] placeholder:text-[#666670] focus:outline-none bb-plain-focus rounded-full"
        />
        <div ref={btnRef} className="shrink-0">
          <BorderBeamButton
            type="submit"
            pill
            size={34}
            beamState={status === "busy" ? "busy" : status === "done" ? "done" : "default"}
            style={lockedWidth ? { width: `${lockedWidth}px` } : undefined}
          >
            {status === "busy"
              ? "Joining…"
              : status === "done"
                ? "You're in"
                : "Join the waitlist"}
          </BorderBeamButton>
        </div>
      </form>
      <p
        role="status"
        aria-live="polite"
        className="min-h-[18px] px-4 text-[12px]"
        style={{
          color:
            status === "error"
              ? "#f87171"
              : status === "done"
                ? "#4ade80"
                : "#85858f",
        }}
      >
        {note}
      </p>
    </div>
  );
}

function SegmentedBilling() {
  const [value, setValue] = useState<"monthly" | "yearly">("yearly");

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      setValue("monthly");
    } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      setValue("yearly");
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label="Billing interval"
      onKeyDown={onKeyDown}
      className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#0c0c0f] p-1"
    >
      <BorderBeamButton
        role="radio"
        aria-checked={value === "monthly"}
        tabIndex={value === "monthly" ? 0 : -1}
        onClick={() => setValue("monthly")}
        pill
        size={34}
        beamHidden={value !== "monthly"}
        ghost={value !== "monthly"}
      >
        Monthly
      </BorderBeamButton>
      <BorderBeamButton
        role="radio"
        aria-checked={value === "yearly"}
        tabIndex={value === "yearly" ? 0 : -1}
        onClick={() => setValue("yearly")}
        pill
        size={34}
        beamHidden={value !== "yearly"}
        ghost={value !== "yearly"}
      >
        <span>Yearly</span>
        <span className="text-[11px] font-medium text-[#6ee7b7]">2 months free</span>
      </BorderBeamButton>
    </div>
  );
}

function SearchSurface() {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <BeamSurface
      hoverOnly
      className="w-full max-w-md rounded-xl bg-[#0a0a0b] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]"
    >
      <div className="relative z-[3] flex items-center gap-2.5 px-3.5 h-11">
        <Search className="h-4 w-4 text-[#85858f] shrink-0" />
        <input
          ref={inputRef}
          type="search"
          aria-label="Search documentation"
          placeholder="Search commands or patterns…"
          className="flex-1 bg-transparent text-[13.5px] text-[#ededf0] placeholder:text-[#666670] focus:outline-none"
        />
        <kbd className="rounded border border-white/12 bg-white/[0.04] px-1.5 py-0.5 text-[11px] font-mono text-[#85858f]">
          /
        </kbd>
      </div>
    </BeamSurface>
  );
}

export function PatternLibraryClient() {
  return (
    <div className="bb-page">
      <div className="bb-grid-bg" aria-hidden="true" />

      <div className="relative mx-auto max-w-[1160px] px-5 sm:px-8 pt-20 pb-24 space-y-[22px]">
        {/* Header */}
        <header className="pb-6 space-y-4">
          <h1
            className="font-semibold text-[#ededf0] leading-[0.98]"
            style={{
              fontSize: "clamp(40px, 6vw, 76px)",
              fontWeight: 650,
              letterSpacing: "-0.05em",
            }}
          >
            Border beam buttons
          </h1>
          <p className="max-w-xl text-[15px] leading-relaxed text-[#85858f]">
            A constant-speed SVG light traveling around a rounded perimeter with a trailing glow — easing faster on hover, filling solid on focus, racing while busy, and settling green or red on completion.
          </p>
        </header>

        {/* Stage 1: Variants */}
        <section className="bb-stage space-y-6">
          <div className="space-y-1">
            <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-[#ededf0]">
              Variants
            </h2>
            <p className="text-[13px] text-[#85858f]">
              One SVG beam geometry driving sizes, pills, icons, transparent faces, light surfaces, dual beams, and hover-only reveals.
            </p>
          </div>
          <div
            className="grid gap-3.5"
            style={{ gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))" }}
          >
            <Cell caption="Default · 44px">
              <BorderBeamButton size={44}>Get started</BorderBeamButton>
            </Cell>
            <Cell caption="Small · 34px">
              <BorderBeamButton size={34}>Continue</BorderBeamButton>
            </Cell>
            <Cell caption="Large · 54px">
              <BorderBeamButton size={54}>Deploy app</BorderBeamButton>
            </Cell>
            <Cell caption="Pill radius">
              <BorderBeamButton size={44} pill>
                Start building
              </BorderBeamButton>
            </Cell>
            <Cell caption="Square icon">
              <BorderBeamButton size={44} icon="square" aria-label="Add item">
                <Plus className="h-4 w-4" />
              </BorderBeamButton>
            </Cell>
            <Cell caption="Round icon">
              <BorderBeamButton size={44} icon="round" aria-label="Spark action">
                <Sparkles className="h-4 w-4" />
              </BorderBeamButton>
            </Cell>
            <Cell caption="Ghost face">
              <BorderBeamButton size={44} ghost>
                View docs
              </BorderBeamButton>
            </Cell>
            <Cell caption="Light surface · Indigo/Pink">
              <BorderBeamButton size={44} light>
                Upgrade
              </BorderBeamButton>
            </Cell>
            <Cell caption="Dual beam · offset 50">
              <BorderBeamButton size={44} pill dual>
                Run workflow
              </BorderBeamButton>
            </Cell>
            <Cell caption="Hover or focus only">
              <BorderBeamButton size={44} hoverOnly>
                Hover me
              </BorderBeamButton>
            </Cell>
          </div>
        </section>

        {/* Stage 2: States */}
        <section className="bb-stage space-y-6">
          <div className="space-y-1">
            <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-[#ededf0]">
              States
            </h2>
            <p className="text-[13px] text-[#85858f]">
              Pinned side by side so speed easing, focus rings, busy acceleration, and completion feedback are readable at a glance.
            </p>
          </div>
          <div
            className="grid gap-3.5"
            style={{ gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))" }}
          >
            <Cell caption="Default · 3.5s lap">
              <BorderBeamButton size={44} beamState="default">
                Publish
              </BorderBeamButton>
            </Cell>
            <Cell caption="Hover · 2.4× speed, brighter glow">
              <BorderBeamButton size={44} beamState="hover">
                Publish
              </BorderBeamButton>
            </Cell>
            <Cell caption="Keyboard focus · full ring">
              <BorderBeamButton size={44} beamState="focus">
                Publish
              </BorderBeamButton>
            </Cell>
            <Cell caption="Busy · 3.6× speed, aria-busy">
              <BorderBeamButton size={44} beamState="busy">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Building…</span>
              </BorderBeamButton>
            </Cell>
            <Cell caption="Done · solid green ring">
              <BorderBeamButton size={44} beamState="done">
                <Check className="h-3.5 w-3.5 text-[#4ade80]" />
                <span>Deployed</span>
              </BorderBeamButton>
            </Cell>
            <Cell caption="Failed · solid red ring">
              <BorderBeamButton size={44} beamState="failed">
                Build failed
              </BorderBeamButton>
            </Cell>
            <Cell caption="Disabled · beam hidden">
              <BorderBeamButton size={44} beamState="disabled">
                Publish
              </BorderBeamButton>
            </Cell>
          </div>
        </section>

        {/* Stage 3: Groups and Forms */}
        <section className="bb-stage space-y-6">
          <div className="space-y-1">
            <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-[#ededf0]">
              Groups and forms
            </h2>
            <p className="text-[13px] text-[#85858f]">
              One moving beam per group highlights the primary action while surrounding controls stay quiet.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Primary + secondary */}
            <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.015] p-8 min-h-[150px]">
              <div className="flex flex-wrap items-center justify-center gap-3">
                <BorderBeamButton size={54} pill>
                  <span>Start building</span>
                  <ArrowRight className="h-4 w-4" />
                </BorderBeamButton>
                <button
                  type="button"
                  className="bb-plain-focus h-[54px] rounded-full border border-white/15 px-6 text-[15px] font-medium text-[#ededf0] transition hover:bg-white/[0.05]"
                >
                  Talk to sales
                </button>
              </div>
              <span className="text-[12px] text-[#85858f]">Primary CTA paired with plain outline</span>
            </div>

            {/* Waitlist form */}
            <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/[0.06] bg-white/[0.015] p-8 min-h-[150px]">
              <WaitlistForm />
              <span className="text-[12px] text-[#85858f]">Email form with validation &amp; width lock</span>
            </div>

            {/* Segmented billing radiogroup */}
            <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.015] p-8 min-h-[150px]">
              <SegmentedBilling />
              <span className="text-[12px] text-[#85858f]">Radiogroup · arrow keys move the beam</span>
            </div>

            {/* Live avatar ring */}
            <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.015] p-8 min-h-[150px]">
              <div className="flex items-center gap-3.5">
                <BeamSurface
                  speedFactor={0.85}
                  className="h-12 w-12 rounded-full bg-[#111114] flex items-center justify-center shrink-0"
                >
                  <span
                    aria-label="Mara Lind avatar"
                    className="relative z-[3] flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#38bdf8] to-[#818cf8] text-xs font-semibold text-[#050506]"
                  >
                    ML
                  </span>
                </BeamSurface>
                <div className="leading-tight">
                  <p className="text-[14px] font-medium text-[#ededf0]">Mara Lind is live</p>
                  <p className="text-[12px] text-[#85858f]">1,284 watching now</p>
                </div>
              </div>
              <span className="text-[12px] text-[#85858f]">Percentage radius live ring</span>
            </div>
          </div>
        </section>

        {/* Stage 4: Other Surfaces */}
        <section className="bb-stage space-y-6">
          <div className="space-y-1">
            <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-[#ededf0]">
              Other surfaces
            </h2>
            <p className="text-[13px] text-[#85858f]">
              The same SVG geometry adapts to inputs, announcement chips, and full cards with per-element speed factors.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            <div className="flex flex-col justify-center gap-7 rounded-2xl border border-white/[0.06] bg-white/[0.015] p-8">
              <div className="space-y-2.5 flex flex-col items-center">
                <SearchSurface />
                <span className="text-[12px] text-[#85858f]">
                  Search field · beam appears on focus (press /)
                </span>
              </div>

              <div className="space-y-2.5 flex flex-col items-center">
                <BeamSurface
                  speedFactor={0.7}
                  className="rounded-full bg-[#0a0a0b] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]"
                >
                  <a
                    href="#pro-card"
                    className="bb-plain-focus relative z-[3] inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12.5px] text-[#ededf0]"
                  >
                    <span className="font-semibold text-[#6ee7ff]">New</span>
                    <span className="text-[#c4c4cc]">
                      Preview environments for every branch
                    </span>
                  </a>
                </BeamSurface>
                <span className="text-[12px] text-[#85858f]">
                  Announcement chip · 0.7× speed
                </span>
              </div>
            </div>

            {/* Pro Pricing Card */}
            <div id="pro-card" className="flex flex-col justify-center">
              <BeamSurface
                speedFactor={0.6}
                className="rounded-[22px] bg-[#0a0a0b] p-7 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09)]"
              >
                <div className="relative z-[3] space-y-5">
                  <div className="flex items-baseline justify-between">
                    <h3 className="text-[18px] font-semibold text-[#ededf0]">Pro</h3>
                    <span className="text-[12px] text-[#85858f]">0.6× speed card</span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[40px] font-semibold tracking-[-0.04em] text-[#ededf0]">
                      $20
                    </span>
                    <span className="text-[13px] text-[#85858f]">
                      per member / month
                    </span>
                  </div>
                  <ul className="space-y-2 text-[13px] text-[#c4c4cc]">
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-[#6ee7ff]" />
                      Unlimited preview deployments
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-[#6ee7ff]" />
                      Shared team analytics &amp; logs
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-[#6ee7ff]" />
                      Priority build queue
                    </li>
                  </ul>
                  <BorderBeamButton size={44} pill className="w-full">
                    Upgrade to Pro
                  </BorderBeamButton>
                </div>
              </BeamSurface>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
