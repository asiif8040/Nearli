"use client";

import React, { useState } from "react";
import { Eye, EyeOff, RefreshCw, Heart, Users, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ExperienceMode } from "@/data/catalog";

const QUESTIONS: Record<ExperienceMode, string[]> = {
  couple: [
    "What tiny moment from this week made you wish I was right beside you?",
    "If we could wake up in any city together tomorrow morning, where are we?",
    "What's one song that instantly brings back a memory of us?",
    "What's a simple daily ritual you want us to build when we live in the same place?",
    "When did you feel most proud of us recently?",
  ],
  friends: [
    "What's a story from our friendship that still makes you laugh out loud?",
    "What's one goal you're quietly chasing this year that I can cheer you on for?",
    "If we hosted a weekend hangout with zero budget limit, what's step one?",
    "What's the best advice someone gave you recently?",
    "What's one trend or movie you're surprised I haven't tried yet?",
  ],
};

export function QuestionOfTheDay({ defaultMode = "couple" }: { defaultMode?: ExperienceMode }) {
  const [mode, setMode] = useState<ExperienceMode>(defaultMode);
  const [index, setIndex] = useState(0);
  const [ans1, setAns1] = useState("");
  const [ans2, setAns2] = useState("");
  const [saved1, setSaved1] = useState(false);
  const [saved2, setSaved2] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const question = QUESTIONS[mode][index % QUESTIONS[mode].length];

  const resetAnswers = () => {
    setAns1("");
    setAns2("");
    setSaved1(false);
    setSaved2(false);
    setRevealed(false);
  };

  const shuffle = () => {
    setIndex((i) => (i + 1) % QUESTIONS[mode].length);
    resetAnswers();
  };

  return (
    <div id="question-of-the-day" className="rounded-[32px] border border-border-warm bg-white p-6 sm:p-9 shadow-editorial space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-border-warm bg-ivory p-1">
          <button
            type="button"
            onClick={() => {
              setMode("couple");
              setIndex(0);
              resetAnswers();
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
              mode === "couple" ? "bg-plum text-ivory" : "text-muted hover:text-plum"
            )}
          >
            <Heart className="h-3.5 w-3.5" />
            Couple
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("friends");
              setIndex(0);
              resetAnswers();
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
              mode === "friends" ? "bg-plum text-ivory" : "text-muted hover:text-plum"
            )}
          >
            <Users className="h-3.5 w-3.5" />
            Friends
          </button>
        </div>

        <button
          type="button"
          onClick={shuffle}
          className="inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-white px-3.5 py-1.5 text-xs font-semibold text-plum hover:bg-blush/40"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          New Question
        </button>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-blush/65 to-lavender/25 p-6 text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-coral-deep">
          <Sparkles className="h-3.5 w-3.5" />
          Question of the Day
        </span>
        <h3 className="font-display text-2xl sm:text-3xl font-medium text-plum leading-snug">
          &ldquo;{question}&rdquo;
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Person 1 */}
        <div className="rounded-2xl border border-border-warm bg-ivory/60 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-plum">
            <span>Person 1</span>
            {saved1 && !revealed && (
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <EyeOff className="h-3 w-3" /> Hidden &amp; locked
              </span>
            )}
          </div>
          {revealed ? (
            <p className="min-h-[84px] rounded-xl bg-white p-3.5 text-sm text-plum leading-relaxed border border-border-warm">
              {ans1 || "—"}
            </p>
          ) : saved1 ? (
            <div className="flex min-h-[84px] items-center justify-center rounded-xl border border-dashed border-coral/50 bg-blush/40 text-xs font-medium text-plum">
              Answer sealed until you reveal both ✨
            </div>
          ) : (
            <textarea
              value={ans1}
              onChange={(e) => setAns1(e.target.value)}
              rows={3}
              placeholder="Write your answer here..."
              className="w-full rounded-xl border border-border-warm bg-white p-3 text-sm text-plum placeholder:text-muted/60 focus:outline-none focus:border-plum"
            />
          )}
          {!saved1 && !revealed && (
            <button
              type="button"
              onClick={() => ans1.trim() && setSaved1(true)}
              className="rounded-full bg-coral px-4 py-1.5 text-xs font-semibold text-midnight hover:bg-coral-deep hover:text-ivory"
            >
              Lock Answer
            </button>
          )}
        </div>

        {/* Person 2 */}
        <div className="rounded-2xl border border-border-warm bg-ivory/60 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-plum">
            <span>Person 2</span>
            {saved2 && !revealed && (
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <EyeOff className="h-3 w-3" /> Hidden &amp; locked
              </span>
            )}
          </div>
          {revealed ? (
            <p className="min-h-[84px] rounded-xl bg-white p-3.5 text-sm text-plum leading-relaxed border border-border-warm">
              {ans2 || "—"}
            </p>
          ) : saved2 ? (
            <div className="flex min-h-[84px] items-center justify-center rounded-xl border border-dashed border-lavender/70 bg-lavender/20 text-xs font-medium text-plum">
              Answer sealed until you reveal both ✨
            </div>
          ) : (
            <textarea
              value={ans2}
              onChange={(e) => setAns2(e.target.value)}
              rows={3}
              placeholder="Write your answer here..."
              className="w-full rounded-xl border border-border-warm bg-white p-3 text-sm text-plum placeholder:text-muted/60 focus:outline-none focus:border-plum"
            />
          )}
          {!saved2 && !revealed && (
            <button
              type="button"
              onClick={() => ans2.trim() && setSaved2(true)}
              className="rounded-full bg-plum px-4 py-1.5 text-xs font-semibold text-ivory hover:bg-midnight"
            >
              Lock Answer
            </button>
          )}
        </div>
      </div>

      <div className="flex justify-center">
        {!revealed ? (
          <button
            type="button"
            disabled={!saved1 && !saved2}
            onClick={() => setRevealed(true)}
            className="inline-flex items-center gap-2 rounded-full bg-plum px-7 py-3 text-sm font-semibold text-ivory transition hover:bg-midnight disabled:opacity-45"
          >
            <Eye className="h-4 w-4 text-coral" />
            <span>Reveal Answers Together</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={shuffle}
            className="inline-flex items-center gap-2 rounded-full bg-coral px-7 py-3 text-sm font-semibold text-midnight transition hover:bg-coral-deep hover:text-ivory"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Answer Another</span>
          </button>
        )}
      </div>
    </div>
  );
}
