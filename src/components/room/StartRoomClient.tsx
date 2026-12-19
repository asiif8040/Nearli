"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Users, ArrowRight, Lock, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ExperienceMode } from "@/data/catalog";

export function StartRoomClient({
  defaultMode = "couple",
}: {
  defaultMode?: ExperienceMode;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<ExperienceMode>(defaultMode);
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, displayName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create room.");
        setLoading(false);
        return;
      }

      const code: string = data.room.code;
      const inviteToken: string = data.inviteToken;
      const memberId: string = data.memberId;

      try {
        sessionStorage.setItem(`nearli_member_${code}`, memberId);
      } catch {
        // ignore storage errors
      }

      router.push(`/room/${code}?token=${encodeURIComponent(inviteToken)}`);
    } catch {
      setError("Network error while creating your room. Please try again.");
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleCreate}
      className="rounded-[32px] border border-border-warm bg-white p-6 sm:p-10 shadow-editorial space-y-7"
    >
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-coral-deep">
          <Sparkles className="h-3.5 w-3.5" />
          Step 1 of 2
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-medium text-plum">
          Choose your room experience
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setMode("couple")}
          className={cn(
            "flex flex-col items-start rounded-2xl border p-5 text-left transition-all",
            mode === "couple"
              ? "border-coral bg-blush/65 ring-2 ring-coral/35 shadow-xs"
              : "border-border-warm bg-ivory/60 hover:bg-ivory"
          )}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-coral/25 text-coral-deep">
            <Heart className="h-5 w-5" />
          </span>
          <span className="mt-4 font-display text-xl font-medium text-plum">
            Couple Mode
          </span>
          <span className="mt-1 text-xs leading-relaxed text-muted">
            Romantic questions, Date Wheel, shared memories, countdown &amp; Open When letters.
          </span>
        </button>

        <button
          type="button"
          onClick={() => setMode("friends")}
          className={cn(
            "flex flex-col items-start rounded-2xl border p-5 text-left transition-all",
            mode === "friends"
              ? "border-lavender-deep bg-lavender/35 ring-2 ring-lavender/50 shadow-xs"
              : "border-border-warm bg-ivory/60 hover:bg-ivory"
          )}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lavender/55 text-plum">
            <Users className="h-5 w-5" />
          </span>
          <span className="mt-4 font-display text-xl font-medium text-plum">
            Friends Mode
          </span>
          <span className="mt-1 text-xs leading-relaxed text-muted">
            Competitive games, funny dares, friendship check-ins &amp; low-pressure hangouts.
          </span>
        </button>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="display-name"
          className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted"
        >
          Your display name (optional)
        </label>
        <input
          id="display-name"
          type="text"
          maxLength={28}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder={mode === "couple" ? "e.g., Maya" : "e.g., Sam"}
          className="w-full rounded-2xl border border-border-warm bg-ivory/60 px-4 py-3 text-sm text-plum placeholder:text-muted/65 focus:outline-none focus:border-plum"
        />
      </div>

      {error && (
        <div className="rounded-2xl border border-coral/40 bg-blush/60 px-4 py-3 text-xs font-medium text-plum">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-2">
        <span className="inline-flex items-center gap-1.5 text-xs text-muted">
          <Lock className="h-3.5 w-3.5 text-coral-deep" />
          Strictly 2 people · Random invite token · 24h expiry
        </span>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-plum px-8 py-3.5 text-sm font-semibold text-ivory shadow-md transition hover:bg-midnight disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Creating Room...</span>
            </>
          ) : (
            <>
              <span>Create Private Room</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
