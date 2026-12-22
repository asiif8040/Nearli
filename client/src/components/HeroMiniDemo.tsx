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
          "relative overflow-hidden rounded-3xl border border-border-warm bg-midnight shadow-float aspect-[16/10]",
          className
        )}
      >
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
    );
  }

  const currentScene = SCENES[sceneIndex];

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[28px] border border-white/80 bg-midnight text-ivory shadow-float",
        className
      )}
      aria-label="Interactive product walkthrough of NEARLI"
    >
      {/* Top browser-like bar */}
      <div className="flex items-center justify-between border-b border-ivory/10 bg-midnight-soft/90 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-coral/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-lavender/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-ivory/25" />
          <span className="ml-2 text-[11px] font-medium text-ivory/60">
            nearli.app · Product preview
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-ivory/10 px-2 py-0.5 text-[10px] text-ivory/75">
            <VolumeX className="h-2.5 w-2.5" />
            Muted
          </span>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? "Pause product preview" : "Play product preview"}
            className="flex h-6 w-6 items-center justify-center rounded-full bg-ivory/12 text-ivory transition hover:bg-ivory/25"
          >
            {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 ml-0.5" />}
          </button>
        </div>
      </div>

      {/* Stage */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[radial-gradient(circle_at_20%_20%,rgba(242,139,130,0.22),transparent_48%),radial-gradient(circle_at_85%_80%,rgba(201,184,242,0.24),transparent_52%),#202033]">
        <AnimatePresence mode="wait">
          <motion.div
            key={sceneIndex}
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.985 }}
            transition={{ duration: 0.38, ease: "easeOut" }}
            className="absolute inset-0 flex flex-col items-center justify-center p-5 sm:p-7"
          >
            {sceneIndex === 0 && (
              <div className="w-full max-w-md space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 rounded-2xl border border-ivory/15 bg-ivory/10 p-3.5 backdrop-blur-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-coral text-sm font-semibold text-midnight">
                        A
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-ivory">Aarav</p>
                        <p className="text-[11px] text-ivory/65">Mumbai</p>
                      </div>
                    </div>
                  </div>

                  <div className="relative flex w-16 items-center justify-center">
                    <svg width="64" height="24" viewBox="0 0 64 24" fill="none">
                      <path
                        d="M2 12 C 18 2, 46 2, 62 12"
                        stroke="#C9B8F2"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                        className="animate-dash-flow"
                      />
                      <circle cx="32" cy="5" r="3" fill="#F28B82" className="animate-soft-pulse" />
                    </svg>
                  </div>

                  <div className="flex-1 rounded-2xl border border-ivory/15 bg-ivory/10 p-3.5 backdrop-blur-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-lavender text-sm font-semibold text-midnight">
                        M
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-ivory">Maya</p>
                        <p className="text-[11px] text-ivory/65">London</p>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-center font-display text-lg sm:text-xl text-ivory/95">
                  Two cities. Opening one little world.
                </p>
              </div>
            )}

            {sceneIndex === 1 && (
              <div className="w-full max-w-sm rounded-2xl border border-ivory/18 bg-ivory text-plum p-5 shadow-xl">
                <div className="flex items-center gap-2 text-xs font-semibold text-coral-deep">
                  <Lock className="h-3.5 w-3.5" />
                  <span>Private room ready · 2 seats max</span>
                </div>
                <p className="mt-2 font-display text-lg font-medium">
                  Couple Mode Room
                </p>
                <div className="mt-3 flex items-center justify-between rounded-xl border border-border-warm bg-ivory-deep px-3 py-2 text-xs">
                  <span className="truncate font-mono text-plum/85">
                    nearli.app/room/NV7K2Q
                  </span>
                  <span className="ml-2 inline-flex shrink-0 items-center gap-1 rounded-lg bg-plum px-2.5 py-1 text-[10px] font-semibold text-ivory">
                    <Copy className="h-2.5 w-2.5" />
                    Copy
                  </span>
                </div>
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.55 }}
                  className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-emerald-700"
                >
                  <Check className="h-3.5 w-3.5" />
                  Invite link copied — waiting for your person
                </motion.div>
              </div>
            )}

            {sceneIndex === 2 && (
              <div className="w-full max-w-md space-y-3">
                <div className="flex items-center justify-center gap-2 text-[11px] font-medium text-lavender">
                  <Video className="h-3.5 w-3.5" />
                  <span>Room connected · 2 of 2 here</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative overflow-hidden rounded-2xl border border-ivory/20 bg-gradient-to-br from-coral/40 via-plum-soft to-midnight aspect-[4/3] flex flex-col items-center justify-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-coral/90 text-base font-semibold text-midnight shadow-lg">
                      A
                    </div>
                    <span className="mt-2 text-xs font-medium text-ivory">Aarav</span>
                    <span className="absolute bottom-2 left-2 rounded-full bg-midnight/65 px-2 py-0.5 text-[10px] text-emerald-300">
                      ● Connected
                    </span>
                  </div>
                  <div className="relative overflow-hidden rounded-2xl border border-ivory/20 bg-gradient-to-br from-lavender/40 via-plum-soft to-midnight aspect-[4/3] flex flex-col items-center justify-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-lavender/90 text-base font-semibold text-midnight shadow-lg">
                      M
                    </div>
                    <span className="mt-2 text-xs font-medium text-ivory">Maya</span>
                    <span className="absolute bottom-2 left-2 rounded-full bg-midnight/65 px-2 py-0.5 text-[10px] text-emerald-300">
                      ● Connected
                    </span>
                  </div>
                </div>
              </div>
            )}

            {sceneIndex === 3 && (
              <div className="w-full max-w-sm rounded-2xl border border-ivory/15 bg-ivory p-4 text-plum shadow-xl">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <Gamepad2 className="h-3.5 w-3.5 text-coral-deep" />
                    Tic-Tac-Toe
                  </span>
                  <span className="rounded-full bg-blush px-2.5 py-0.5 text-[10px] text-plum">
                    Maya&apos;s turn
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {["O", "✦", "O", "", "O", "✦", "✦", "", "O"].map((cell, i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: i * 0.08 }}
                      className={cn(
                        "flex aspect-square items-center justify-center rounded-xl border text-lg font-bold",
                        cell === "O"
                          ? "border-coral/40 bg-coral/15 text-coral-deep"
                          : cell === "✦"
                            ? "border-lavender/60 bg-lavender/20 text-plum"
                            : "border-border-warm bg-ivory-deep/60"
                      )}
                    >
                      {cell}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {sceneIndex === 4 && (
              <div className="w-full max-w-xs rotate-[-2deg] rounded-2xl bg-ivory p-3.5 pb-5 text-plum shadow-2xl">
                <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-blush via-lavender/40 to-coral/30 aspect-[4/3] flex flex-col items-center justify-center">
                  <div className="flex -space-x-3">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-coral text-lg font-semibold text-midnight shadow-md">
                      A
                    </div>
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-lavender text-lg font-semibold text-midnight shadow-md">
                      M
                    </div>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-0.5 text-[10px] font-semibold text-plum">
                    <Camera className="h-3 w-3 text-coral-deep" />
                    Photobooth snapshot saved
                  </span>
                </div>
                <p className="mt-3 text-center font-display text-sm text-plum">
                  &ldquo;Sunday night across 4,470 miles&rdquo;
                </p>
              </div>
            )}

            {sceneIndex === 5 && (
              <div className="flex flex-col items-center text-center space-y-3">
                <Sparkles className="h-5 w-5 text-coral" />
                <BrandLogo tone="light" className="scale-110" />
                <p className="font-display text-xl sm:text-2xl text-ivory">
                  Feel closer, wherever life takes you.
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Bottom caption */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 rounded-full bg-midnight/65 px-3.5 py-1.5 backdrop-blur-md border border-ivory/10">
          <span className="truncate text-[11px] font-medium text-ivory/90">
            {currentScene.caption}
          </span>
          <span className="shrink-0 text-[10px] font-mono text-ivory/60">
            0{sceneIndex + 1}/0{SCENES.length}
          </span>
        </div>
      </div>

      {/* Scene progress pills */}
      <div className="grid grid-cols-6 gap-1.5 bg-midnight-soft/90 px-3 py-2.5 border-t border-ivory/10">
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
              <span className="relative h-1 w-full overflow-hidden rounded-full bg-ivory/15">
                {active ? (
                  <motion.span
                    key={`${sceneIndex}-${isPlaying}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: isPlaying ? 1 : 0.4 }}
                    transition={{
                      duration: isPlaying ? scene.durationMs / 1000 : 0.2,
                      ease: "linear",
                    }}
                    className="absolute inset-0 origin-left bg-coral"
                  />
                ) : (
                  <span
                    className={cn(
                      "absolute inset-0 bg-ivory/40",
                      idx < sceneIndex ? "opacity-100" : "opacity-0"
                    )}
                  />
                )}
              </span>
              <span
                className={cn(
                  "hidden sm:block truncate text-[10px] transition-colors",
                  active ? "text-ivory font-medium" : "text-ivory/45 group-hover:text-ivory/75"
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
