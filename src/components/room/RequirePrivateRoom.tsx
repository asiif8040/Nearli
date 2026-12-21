"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Heart, Lock, Users } from "lucide-react";
import { useRoomSession } from "./RoomSessionContext";

interface RequirePrivateRoomProps {
  activityName: string;
  description?: string;
  children: React.ReactNode;
}

/**
 * Centralized mandatory room guard for every interactive experience.
 * Browsing remains free; interacting requires a valid 2-person private room.
 */
export function RequirePrivateRoom({
  activityName,
  description,
  children,
}: RequirePrivateRoomProps) {
  const { session, hydrated, isRoomReady, getRoomHref } = useRoomSession();

  if (!hydrated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-warm-ivory pt-28 pb-20">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#C91670] border-t-transparent" />
      </div>
    );
  }

  if (isRoomReady) {
    return <>{children}</>;
  }

  const waitingForPartner = Boolean(session && session.memberCount < 2);

  return (
    <section className="min-h-[78vh] flex items-center justify-center bg-warm-ivory px-5 pt-28 pb-20">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-xl rounded-[32px] border border-sand bg-pure-white p-8 sm:p-11 shadow-[0_24px_60px_-30px_rgba(48,40,35,0.2)] text-center space-y-6"
      >
        <motion.div
          animate={{ scale: [1, 1.09, 1] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5D5E5] text-[#C91670]"
        >
          {waitingForPartner ? (
            <Users className="h-7 w-7" />
          ) : (
            <Heart className="h-7 w-7 fill-current" />
          )}
        </motion.div>

        <div className="space-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-warm-ivory px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C91670]">
            <Lock className="h-3 w-3" />
            {waitingForPartner ? `Room ${session?.code} · Waiting for 2nd person` : `Locked · ${activityName}`}
          </span>

          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.035em] leading-[1.06] text-espresso">
            {waitingForPartner
              ? "Waiting for your favourite person."
              : "Good things are better together."}
          </h1>

          <p className="text-sm sm:text-base text-muted-brown max-w-md mx-auto leading-relaxed">
            {waitingForPartner
              ? `Your private room (${session?.code}) is ready. Share the invitation link — once both of you join, every game, date wheel, art tool, and memory studio unlocks automatically.`
              : description ||
                "Create your private room and invite your favourite person to unlock this experience. Once you're inside together, you can enjoy everything without creating another room."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          {waitingForPartner ? (
            <Link
              href={getRoomHref()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#C91670] px-7 py-3.5 text-sm font-semibold text-pure-white shadow-[0_12px_28px_-12px_rgba(201,22,112,0.75)] transition hover:bg-[#A6115B]"
            >
              <span>Return to Room &amp; Share Link</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                href="/start"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#C91670] px-7 py-3.5 text-sm font-semibold text-pure-white shadow-[0_12px_28px_-12px_rgba(201,22,112,0.75)] transition hover:bg-[#A6115B]"
              >
                <span>Create Private Room</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/start?tab=join"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-espresso/25 bg-pure-white px-7 py-3.5 text-sm font-semibold text-espresso transition hover:border-espresso"
              >
                <Users className="h-4 w-4 text-[#C91670]" />
                <span>Join Existing Room</span>
              </Link>
            </>
          )}
        </div>

        <p className="text-[11px] uppercase tracking-[0.16em] text-taupe pt-2">
          Explore alone · Experience NEARLI together
        </p>
      </motion.div>
    </section>
  );
}
