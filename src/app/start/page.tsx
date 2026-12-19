import React from "react";
import type { Metadata } from "next";
import { StartRoomClient } from "@/components/room/StartRoomClient";

export const metadata: Metadata = {
  title: "Start Together — Create a Private Room",
  description:
    "Create a private two-person NEARLI room in Couple Mode or Friends Mode and share a secure invite link.",
};

export default async function StartPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const params = await searchParams;
  const defaultMode = params.mode === "friends" ? "friends" : "couple";

  return (
    <div className="pt-28 pb-20 sm:pt-36">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
            Private Room
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.025em] text-plum">
            Your own little world, ready in seconds.
          </h1>
          <p className="text-base text-muted leading-relaxed max-w-xl mx-auto">
            No sign-up required. Create a private room capped at two participants and send the invite link to your favourite person.
          </p>
        </div>

        <StartRoomClient defaultMode={defaultMode} />
      </div>
    </div>
  );
}
