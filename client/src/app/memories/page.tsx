import React from "react";
import type { Metadata } from "next";
import { PhotoboothTool } from "@/components/experiences/PhotoboothTool";
import { SharedDrawingCanvas } from "@/components/experiences/SharedDrawingCanvas";
import { ScrapbookTool } from "@/components/experiences/ScrapbookTool";
import {
  MeetingCountdownTool,
  OpenWhenLettersTool,
} from "@/components/experiences/CountdownAndLetters";
import { RequirePrivateRoom } from "@/components/room/RequirePrivateRoom";
import { RequireAuth } from "@/components/auth/RequireAuth";

export const metadata: Metadata = {
  title: "Shared Memories Studio",
  description:
    "Capture snapshots in the browser Photobooth, sketch together on the canvas, keep a digital scrapbook, track your countdown, and seal Open When letters.",
  alternates: { canonical: "/memories" },
};

export default function MemoriesPage() {
  return (
    <RequireAuth>
      <RequirePrivateRoom
        activityName="Shared Memories Studio"
        description="Your Photobooth, shared scrapbook, countdowns, and Open When letters unlock inside your private two-person room."
      >
    <div className="pt-28 pb-20 sm:pt-36">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
            Shared Memories
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.025em] text-plum">
            A quiet studio for the moments you want to keep.
          </h1>
          <p className="text-base text-muted leading-relaxed">
            Every tool below runs directly in your browser. Photobooth frames download directly to your device, and scrapbook notes, countdowns, and letters persist locally without requiring an account.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            {[
              { label: "Photobooth", href: "#photobooth" },
              { label: "Draw Together", href: "#draw" },
              { label: "Scrapbook", href: "#scrapbook" },
              { label: "Countdown", href: "#countdown" },
              { label: "Open When Letters", href: "#letters" },
            ].map((pill) => (
              <a
                key={pill.label}
                href={pill.href}
                className="rounded-full border border-border-warm bg-white px-4 py-1.5 text-xs font-semibold text-plum hover:bg-blush/50"
              >
                {pill.label}
              </a>
            ))}
          </div>
        </div>

        <PhotoboothTool />
        <SharedDrawingCanvas />
        <ScrapbookTool />
        <MeetingCountdownTool />
        <OpenWhenLettersTool />
      </div>
    </div>
      </RequirePrivateRoom>
    </RequireAuth>
  );
}
