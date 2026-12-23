"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Play,
  Pause,
  VolumeX,
  Lock,
  Video,
  Gamepad2,
  Camera,
  Sparkles,
  Check,
  Copy,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandLogo } from "./BrandLogo";

interface HeroMiniDemoProps {
  /** Optional future MP4/WebM recording or YouTube URL. Falls back to the interactive 6-scene product demo. */
  videoSrc?: string;
  posterSrc?: string;
  className?: string;
}

function getYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      return parsed.pathname.slice(1).split("/")[0] || null;
    }
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      if (parsed.pathname === "/watch") {
        return parsed.searchParams.get("v");
      }
      const match = parsed.pathname.match(/^\/(embed|shorts)\/([^/?#]+)/);
      if (match) return match[2];
    }
  } catch {
    return null;
  }
  return null;
}

const SCENES = [
  {
    id: 0,
    label: "Two cities",
    caption: "Two people, two time zones — opening NEARLI",
    durationMs: 2800,
  },
  {
    id: 1,
    label: "Private room",
    caption: "Creating a private room made strictly for two",
    durationMs: 2800,
  },
  {
    id: 2,
    label: "Say hi",
    caption: "Joining your shared space together",
    durationMs: 2800,
  },
  {
    id: 3,
    label: "Play",
    caption: "Starting a quick game right in the room",
    durationMs: 3000,
  },
  {
    id: 4,
    label: "Memories",
    caption: "Capturing a shared frame in the Photobooth",
    durationMs: 2800,
  },
  {
    id: 5,
    label: "NEARLI",
    caption: "Two people. One little world.",
    durationMs: 2600,
  },
];

function isPlayableDirectVideo(url: string): boolean {
  try {
    const parsed = new URL(url, "http://localhost");
    const host = parsed.hostname.replace(/^www\./, "");
    // Ignore non-embeddable social webpage redirects like Pinterest
    if (host === "pin.it" || host.endsWith("pinterest.com")) return false;
    return (
      /\.(mp4|webm|ogg|mov)(\?|$)/i.test(parsed.pathname) ||
      url.startsWith("/")
    );
  } catch {
    return false;
  }
}

export function HeroMiniDemo({ videoSrc, posterSrc, className }: HeroMiniDemoProps) {
  const prefersReducedMotion = useReducedMotion();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const youtubeId = videoSrc ? getYouTubeId(videoSrc) : null;
  const directVideo = videoSrc && !youtubeId && isPlayableDirectVideo(videoSrc) ? videoSrc : null;
  const hasRealMedia = Boolean(youtubeId || directVideo);

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsPlaying(false);
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (hasRealMedia || !isPlaying) return;
    const duration = SCENES[sceneIndex].durationMs;
    const timer = window.setTimeout(() => {
      setSceneIndex((prev) => (prev + 1) % SCENES.length);
    }, duration);
    return () => window.clearTimeout(timer);
  }, [sceneIndex, isPlaying, hasRealMedia]);

  if (hasRealMedia && videoSrc) {
    const youtubeId = getYouTubeId(videoSrc);

    if (youtubeId) {
      const autoplayParam = prefersReducedMotion ? "0" : "1";
      const embedUrl = `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=${autoplayParam}&mute=1&loop=1&playlist=${youtubeId}&rel=0&modestbranding=1&playsinline=1`;

      return (
        <div
          className={cn(
            "relative overflow-hidden border border-sand bg-espresso shadow-float",
            className
          )}
        >
          <div className="flex items-center justify-between border-b border-warm-ivory/15 bg-espresso px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-dusty-rose" />
              <span className="h-2 w-2 rounded-full bg-soft-lavender" />
              <span className="ml-1 text-[10px] font-medium uppercase tracking-[0.14em] text-warm-ivory/65">
                nearli.app — Preview
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-warm-ivory/60">
              <VolumeX className="h-2.5 w-2.5" />
              Muted
            </span>
          </div>
          <div className="relative aspect-video w-full bg-espresso">
            <iframe
              src={embedUrl}
              title="NEARLI product preview video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        </div>
      );
    }

    return (
      <div
        className={cn(
          "relative overflow-hidden rounded-[28px] border border-white/90 bg-[#FCF9F5] text-espresso shadow-[0_24px_64px_-16px_rgba(48,40,35,0.16),0_4px_16px_-2px_rgba(201,22,112,0.08)] ring-1 ring-espresso/[0.06]",
          className
        )}
        aria-label="NEARLI product preview video"
      >
        <div className="flex items-center justify-between border-b border-espresso/[0.08] bg-[#F7F3ED]/95 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#C91670]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#D8D0DF]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#9CD5DD]" />
            <span className="ml-2 text-[11px] font-medium tracking-[0.02em] text-espresso/70">
              nearli.app · Product preview
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-espresso/[0.08] bg-espresso/[0.04] px-2.5 py-0.5 text-[10px] font-medium text-espresso/70">
            <VolumeX className="h-2.5 w-2.5" />
            Muted
          </span>
        </div>
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F7F3ED]">
          <video
            src={videoSrc}
            poster={posterSrc}
            autoPlay={!prefersReducedMotion}
            muted
            loop
            playsInline
            controls={Boolean(prefersReducedMotion)}
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    );
  }

  const currentScene = SCENES[sceneIndex];

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[28px] border border-white/90 bg-[#FCF9F5] text-espresso shadow-[0_24px_64px_-16px_rgba(48,40,35,0.16),0_4px_16px_-2px_rgba(201,22,112,0.08)] ring-1 ring-espresso/[0.06]",
        className
      )}
      aria-label="Interactive product walkthrough of NEARLI"
    >
      {/* Top browser-like bar */}
      <div className="flex items-center justify-between border-b border-espresso/[0.08] bg-[#F7F3ED]/95 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#C91670]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#D8D0DF]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#9CD5DD]" />
          <span className="ml-2 text-[11px] font-medium tracking-[0.02em] text-espresso/70">
            nearli.app · Product preview
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-espresso/[0.08] bg-espresso/[0.04] px-2.5 py-0.5 text-[10px] font-medium text-espresso/70">
            <VolumeX className="h-2.5 w-2.5" />
            Muted
          </span>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? "Pause product preview" : "Play product preview"}
            className="flex h-6 w-6 items-center justify-center rounded-full border border-espresso/[0.08] bg-white text-espresso shadow-2xs transition hover:border-[#C91670]/30 hover:bg-[#C91670] hover:text-white"
          >
            {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 ml-0.5" />}
          </button>
        </div>
      </div>

      {/* Stage */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[radial-gradient(circle_at_16%_18%,rgba(201,22,112,0.08),transparent_48%),radial-gradient(circle_at_85%_20%,rgba(156,213,221,0.28),transparent_50%),radial-gradient(circle_at_78%_84%,rgba(216,208,223,0.28),transparent_52%),#FBF8F4]">
        <AnimatePresence mode="wait">
          <motion.div
            key={sceneIndex}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="absolute inset-0 flex flex-col items-center justify-center px-4 pt-4 pb-14 sm:px-6 sm:pt-5 sm:pb-14"
          >
            {sceneIndex === 0 && (
              <div className="flex h-full w-full flex-col justify-center gap-4">
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
                  <div className="rounded-2xl border border-espresso/[0.08] bg-white/95 p-3.5 sm:p-4 shadow-sm">
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C91670] text-sm font-semibold text-white shadow-xs">
                        A
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs sm:text-sm font-semibold text-espresso">Aarav</p>
                        <p className="truncate text-[11px] text-espresso/60">Mumbai · 5:30 PM</p>
                      </div>
                    </div>
                  </div>

                  <div className="relative flex w-12 sm:w-16 items-center justify-center">
                    <svg width="64" height="24" viewBox="0 0 64 24" fill="none" className="w-full">
                      <path
                        d="M2 12 C 18 2, 46 2, 62 12"
                        stroke="#C91670"
                        strokeOpacity="0.45"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                        className="animate-dash-flow"
                      />
                      <circle cx="32" cy="5" r="3.5" fill="#C91670" className="animate-soft-pulse" />
                    </svg>
                  </div>

                  <div className="rounded-2xl border border-espresso/[0.08] bg-white/95 p-3.5 sm:p-4 shadow-sm">
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2E9AA6] text-sm font-semibold text-white shadow-xs">
                        M
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs sm:text-sm font-semibold text-espresso">Maya</p>
                        <p className="truncate text-[11px] text-espresso/60">London · 12:00 PM</p>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-center font-display text-lg sm:text-2xl font-medium text-espresso">
                  Two cities. Opening one little world.
                </p>
              </div>
            )}

            {sceneIndex === 1 && (
              <div className="w-full max-w-lg rounded-2xl border border-espresso/[0.09] bg-white p-4 sm:p-5 text-espresso shadow-[0_14px_34px_-12px_rgba(48,40,35,0.12)]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#C91670]">
                    <Lock className="h-3.5 w-3.5" />
                    <span>Private room ready · 2 seats max</span>
                  </div>
                  <span className="rounded-full bg-[#F7F3ED] px-2.5 py-0.5 text-[10px] font-medium text-espresso/70">
                    Couple Mode
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between rounded-xl border border-espresso/[0.09] bg-[#FAF6F0] px-3 py-2 text-xs">
                  <span className="truncate font-mono text-espresso/85">
                    nearli.app/room/NV7K2Q
                  </span>
                  <span className="ml-2 inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#302823] px-2.5 py-1 text-[10px] font-semibold text-white">
                    <Copy className="h-2.5 w-2.5" />
                    Copy
                  </span>
                </div>
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 }}
                  className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-emerald-700"
                >
                  <Check className="h-3.5 w-3.5" />
                  Invite link copied — waiting for your person
                </motion.div>
              </div>
            )}

            {sceneIndex === 2 && (
              <div className="flex h-full w-full flex-col justify-center gap-2.5">
                <div className="flex items-center justify-center gap-2 text-[11px] font-semibold text-[#C91670]">
                  <Video className="h-3.5 w-3.5" />
                  <span>Room connected · 2 of 2 here</span>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div className="relative overflow-hidden rounded-2xl border border-espresso/[0.08] bg-gradient-to-br from-[#FDE8F1] via-[#FBF5F0] to-[#F4E3EB] aspect-[16/11] flex flex-col items-center justify-center shadow-sm">
                    <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#C91670] text-base sm:text-lg font-semibold text-white shadow-md">
                      A
                    </div>
                    <span className="mt-2 text-xs sm:text-sm font-semibold text-espresso">Aarav</span>
                    <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-emerald-700 shadow-2xs">
                      ● Connected
                    </span>
                  </div>
                  <div className="relative overflow-hidden rounded-2xl border border-espresso/[0.08] bg-gradient-to-br from-[#E4F4F6] via-[#F7FAF9] to-[#E6E2EE] aspect-[16/11] flex flex-col items-center justify-center shadow-sm">
                    <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#2E9AA6] text-base sm:text-lg font-semibold text-white shadow-md">
                      M
                    </div>
                    <span className="mt-2 text-xs sm:text-sm font-semibold text-espresso">Maya</span>
                    <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-emerald-700 shadow-2xs">
                      ● Connected
                    </span>
                  </div>
                </div>
              </div>
            )}

            {sceneIndex === 3 && (
              <div className="grid w-full max-w-lg grid-cols-[1.15fr_0.85fr] items-center gap-3 sm:gap-4 rounded-2xl border border-espresso/[0.09] bg-white p-3.5 sm:p-4 text-espresso shadow-[0_14px_34px_-12px_rgba(48,40,35,0.12)]">
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  {["O", "✦", "O", "", "O", "✦", "✦", "", "O"].map((cell, i) => (
                    <motion.div
                      key={i}
                      initial={prefersReducedMotion ? { scale: 1, opacity: 1 } : { scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: i * 0.06 }}
                      className={cn(
                        "flex aspect-square items-center justify-center rounded-xl border text-base sm:text-lg font-bold",
                        cell === "O"
                          ? "border-[#C91670]/30 bg-[#C91670]/10 text-[#C91670]"
                          : cell === "✦"
                            ? "border-[#2E9AA6]/30 bg-[#2E9AA6]/10 text-[#2E9AA6]"
                            : "border-espresso/[0.08] bg-[#FAF6F0]"
                      )}
                    >
                      {cell}
                    </motion.div>
                  ))}
                </div>
                <div className="flex flex-col justify-between gap-2.5 rounded-xl bg-[#FAF6F0] p-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-espresso">
                    <Gamepad2 className="h-3.5 w-3.5 text-[#C91670]" />
                    <span>Tic-Tac-Toe</span>
                  </div>
                  <div className="space-y-1 text-[11px] text-espresso/75">
                    <div className="flex justify-between">
                      <span>Aarav (O)</span>
                      <span className="font-semibold text-espresso">2</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Maya (✦)</span>
                      <span className="font-semibold text-espresso">1</span>
                    </div>
                  </div>
                  <span className="inline-flex w-fit rounded-full bg-[#C91670]/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#C91670]">
                    Maya&apos;s turn
                  </span>
                </div>
              </div>
            )}

            {sceneIndex === 4 && (
              <div className="w-full max-w-sm rotate-[-1.5deg] rounded-2xl border border-espresso/[0.08] bg-white p-3 sm:p-3.5 pb-4 text-espresso shadow-[0_18px_38px_-14px_rgba(48,40,35,0.18)]">
                <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#FCE9F1] via-[#EEE9F4] to-[#E3F3F5] aspect-[16/10] flex flex-col items-center justify-center">
                  <div className="flex -space-x-3">
                    <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 border-white bg-[#C91670] text-base sm:text-lg font-semibold text-white shadow-md">
                      A
                    </div>
                    <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 border-white bg-[#2E9AA6] text-base sm:text-lg font-semibold text-white shadow-md">
                      M
                    </div>
                  </div>
                  <span className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-espresso shadow-2xs">
                    <Camera className="h-3 w-3 text-[#C91670]" />
                    Photobooth snapshot saved
                  </span>
                </div>
                <p className="mt-2.5 text-center font-display text-sm sm:text-base text-espresso">
                  &ldquo;Sunday night across 4,470 miles&rdquo;
                </p>
              </div>
            )}

            {sceneIndex === 5 && (
              <div className="flex flex-col items-center text-center space-y-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#C91670]/10 text-[#C91670]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <BrandLogo tone="dark" className="scale-110" />
                <p className="font-display text-xl sm:text-2xl font-medium text-espresso">
                  Feel closer, wherever life takes you.
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Bottom caption */}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 rounded-full border border-espresso/[0.08] bg-white/92 px-3.5 py-1.5 backdrop-blur-md shadow-xs">
          <span className="truncate text-[11px] font-medium text-espresso/85">
            {currentScene.caption}
          </span>
          <span className="shrink-0 text-[10px] font-mono font-semibold text-[#C91670]">
            0{sceneIndex + 1}/0{SCENES.length}
          </span>
        </div>
      </div>

      {/* Scene progress pills */}
      <div className="grid grid-cols-6 gap-1.5 sm:gap-2 border-t border-espresso/[0.08] bg-[#F7F3ED]/95 px-3.5 sm:px-4 py-2.5 sm:py-3">
        {SCENES.map((scene, idx) => {
          const active = idx === sceneIndex;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => setSceneIndex(idx)}
              className="group flex flex-col gap-1 text-left focus:outline-none"
              aria-label={`Preview scene: ${scene.label}`}
            >
              <span className="relative h-1.5 w-full overflow-hidden rounded-full bg-espresso/10">
                {active ? (
                  <motion.span
                    key={`${sceneIndex}-${isPlaying}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: isPlaying ? 1 : 0.4 }}
                    transition={{
                      duration: isPlaying ? scene.durationMs / 1000 : 0.2,
                      ease: "linear",
                    }}
                    className="absolute inset-0 origin-left bg-[#C91670]"
                  />
                ) : (
                  <span
                    className={cn(
                      "absolute inset-0 bg-[#C91670]/40",
                      idx < sceneIndex ? "opacity-100" : "opacity-0"
                    )}
                  />
                )}
              </span>
              <span
                className={cn(
                  "hidden sm:block truncate text-[10px] transition-colors",
                  active ? "text-espresso font-semibold" : "text-espresso/50 group-hover:text-espresso/80"
                )}
              >
                {scene.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
