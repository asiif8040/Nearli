"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Copy, Heart, MessageCircle, Share2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LobbyMember {
  id: string;
  name: string;
  city?: string;
  joinedAt: number;
  lastSeenAt: number;
  presence?: "online" | "reconnecting" | "offline";
}

interface RoomWaitingHeroProps {
  roomCode: string;
  members: LobbyMember[];
  copied: boolean;
  whatsappHref: string;
  onCopyInvite: () => void;
  onShareInvite: () => void;
}

function getInitial(name?: string) {
  const clean = (name || "").trim();
  return clean ? clean.slice(0, 1).toUpperCase() : "?";
}

function presenceLabel(presence?: LobbyMember["presence"]) {
  if (presence === "reconnecting") return "Reconnecting…";
  if (presence === "offline") return "Offline";
  return "Online";
}

function presenceDotClass(presence?: LobbyMember["presence"]) {
  if (presence === "reconnecting") return "bg-amber-500";
  if (presence === "offline") return "bg-stone-400";
  return "bg-emerald-500";
}

export function RoomWaitingHero({
  roomCode,
  members,
  copied,
  whatsappHref,
  onCopyInvite,
  onShareInvite,
}: RoomWaitingHeroProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const creator = members[0];
  const partner = members[1];
  const isConnected = members.length >= 2 && Boolean(partner);

  return (
    <section
      aria-label="Room presence and invitation"
      className={cn(
        "relative overflow-hidden rounded-[28px] border p-5 sm:p-7 transition-colors",
        isConnected
          ? "border-[#E98AB8]/55 bg-[#FFFDF9] shadow-editorial"
          : "border-[#E98AB8]/70 bg-gradient-to-br from-[#FFFDF9] via-[#FDF5F8] to-[#F7F3ED] shadow-editorial"
      )}
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Two-Person Avatar Connection + Status Copy */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          {/* Avatars + Connecting Line */}
          <div className="flex items-center gap-3 self-start sm:self-center">
            {/* Creator Avatar */}
            <div className="relative flex flex-col items-center">
              <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C91670] text-pure-white font-display text-xl font-semibold shadow-[0_10px_24px_-12px_rgba(201,22,112,0.65)]">
                {getInitial(creator?.name)}
                <span
                  title={presenceLabel(creator?.presence)}
                  className={cn(
                    "absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-[#FFFDF9]",
                    presenceDotClass(creator?.presence)
                  )}
                />
              </div>
              <span className="mt-1.5 max-w-[76px] truncate text-[11px] font-medium text-espresso">
                {creator?.name || "You"}
              </span>
            </div>

            {/* Connecting Line + Heart Pulse */}
            <div className="relative flex items-center justify-center w-14 sm:w-16 -mt-4">
              <div
                className={cn(
                  "h-[2px] w-full",
                  isConnected
                    ? "bg-[#C91670]/55"
                    : "border-t-2 border-dashed border-[#C91670]/45"
                )}
              />
              <motion.span
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : isConnected
                      ? { scale: [1, 1.12, 1] }
                      : { scale: [1, 1.16, 1], opacity: [0.75, 1, 0.75] }
                }
                transition={{
                  duration: isConnected ? 2.8 : 2.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className={cn(
                  "absolute flex h-7 w-7 items-center justify-center rounded-full border",
                  isConnected
                    ? "border-[#C91670]/30 bg-[#F5D5E5] text-[#C91670]"
                    : "border-[#E98AB8] bg-pure-white text-[#C91670]"
                )}
              >
                <Heart className={cn("h-3.5 w-3.5", isConnected && "fill-current")} />
              </motion.span>
            </div>

            {/* Partner Avatar (Waiting vs Joined) */}
            <AnimatePresence mode="wait" initial={false}>
              {isConnected && partner ? (
                <motion.div
                  key={`partner-${partner.id}`}
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="relative flex flex-col items-center"
                >
                  <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E98AB8]/70 bg-[#F5D5E5] text-[#C91670] font-display text-xl font-semibold shadow-xs">
                    {getInitial(partner.name)}
                    <span
                      title={presenceLabel(partner.presence)}
                      className={cn(
                        "absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-[#FFFDF9]",
                        presenceDotClass(partner.presence),
                        partner.presence === "reconnecting" && !prefersReducedMotion && "animate-pulse"
                      )}
                    />
                  </div>
                  <span className="mt-1.5 max-w-[76px] truncate text-[11px] font-medium text-espresso">
                    {partner.name}
                  </span>
                </motion.div>
              ) : (
                <motion.div
                  key="partner-waiting"
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.25 }}
                  className="relative flex flex-col items-center"
                >
                  <motion.div
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { opacity: [0.65, 1, 0.65] }
                    }
                    transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                    className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-dashed border-[#E98AB8] bg-pure-white/90 text-[#C91670]"
                  >
                    <Sparkles className="h-5 w-5" />
                  </motion.div>
                  <span className="mt-1.5 text-[11px] font-medium text-muted-brown">
                    Your person
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Editorial Status Copy */}
          <div className="space-y-1.5">
            <AnimatePresence mode="wait" initial={false}>
              {isConnected && partner ? (
                <motion.div
                  key="connected-copy"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-1"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C91670]">
                    Connected · Room {roomCode}
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.02em] text-espresso">
                    You&apos;re together now. Let the fun begin.
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-brown">
                    {creator?.name} ({presenceLabel(creator?.presence)}) and {partner.name} ({presenceLabel(partner.presence)}) are in your shared space.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="waiting-copy"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-1"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C91670]">
                    Your little world is ready · Room {roomCode}
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.02em] text-espresso">
                    Waiting for your person...
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-brown">
                    Share your private invite link to bring them here.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Prominent Invitation Actions (when waiting) or Subtle Re-share (when connected) */}
        <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
          <button
            type="button"
            onClick={onCopyInvite}
            className={cn(
              "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C91670] focus-visible:ring-offset-2",
              copied
                ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                : isConnected
                  ? "border border-sand bg-warm-ivory text-espresso hover:border-[#C91670]"
                  : "bg-[#C91670] text-pure-white hover:bg-[#A6115B] shadow-[0_10px_24px_-12px_rgba(201,22,112,0.7)]"
            )}
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-700" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            <span>{copied ? "Invite link copied!" : "Copy Invite Link"}</span>
          </button>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-5 py-2.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Share via WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={onShareInvite}
            aria-label="Share invite link"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-sand bg-pure-white px-4 py-2.5 text-xs font-semibold text-espresso transition hover:border-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C91670] focus-visible:ring-offset-2"
          >
            <Share2 className="h-3.5 w-3.5 text-[#C91670]" />
            <span>Share</span>
          </button>
        </div>
      </div>
    </section>
  );
}
