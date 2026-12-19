"use client";

import React, { useState } from "react";
import { RotateCcw, Sparkles, ArrowRight, Eye, Heart, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ExperienceMode } from "@/data/catalog";

const WYR_DECK: Record<ExperienceMode, [string, string][]> = {
  couple: [
    ["Spend a whole Sunday in bed reading & talking", "Take a spontaneous road trip with no destination"],
    ["Always know when I'm thinking about you", "Always get a handwritten letter on Sundays"],
    ["Live in a cozy cabin in the mountains", "Live in a sunlit apartment near the ocean"],
    ["Relive our favorite memory together once", "Skip ahead to our next reunion right now"],
    ["Cook a 3-course dinner together on call", "Order takeout and watch a childhood movie"],
    ["Be able to teleport for 10 minutes a day", "Get one guaranteed weekend together every month"],
    ["Travel slowly through three countries", "Own a dreamy home filled with books and plants"],
    ["Hear one brutal honest thought from me", "Always know what makes me smile first"],
  ],
  friends: [
    ["Never lose a board game again", "Always win every trivia question"],
    ["Move to the same city for a year", "Get free flights to visit each other 4x a year"],
    ["Relive our funniest trip together", "Take a mystery vacation neither of us picks"],
    ["Be stuck in an airport with me for 12 hours", "Road trip for 24 hours with only one playlist"],
    ["Always pick the best restaurant", "Always get the best concert seats"],
    ["Only communicate in voice notes for a week", "Only communicate in movie quotes for a week"],
    ["Host a chaotic game night", "Do a calm coffee catch-up with zero interruptions"],
    ["Forget your favorite movie so you can rewatch it", "Forget our best inside joke so we can rediscover it"],
  ],
};

export function WouldYouRatherGame({ defaultMode = "couple" }: { defaultMode?: ExperienceMode }) {
  const [mode, setMode] = useState<ExperienceMode>(defaultMode);
  const [index, setIndex] = useState(0);
  const [turn, setTurn] = useState<1 | 2>(1);
  const [p1Pick, setP1Pick] = useState<0 | 1 | null>(null);
  const [p2Pick, setP2Pick] = useState<0 | 1 | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [matches, setMatches] = useState(0);
  const [rounds, setRounds] = useState(0);

  const deck = WYR_DECK[mode];
  const [optA, optB] = deck[index % deck.length];

  const handlePick = (choice: 0 | 1) => {
    if (revealed) return;
    if (turn === 1) {
      setP1Pick(choice);
      setTurn(2);
    } else {
      setP2Pick(choice);
      setRevealed(true);
      setRounds((r) => r + 1);
      if (p1Pick === choice) {
        setMatches((m) => m + 1);
      }
    }
  };

  const nextQuestion = () => {
    setIndex((i) => (i + 1) % deck.length);
    setP1Pick(null);
    setP2Pick(null);
    setTurn(1);
    setRevealed(false);
  };

  const resetAll = () => {
    setIndex(0);
    setP1Pick(null);
    setP2Pick(null);
    setTurn(1);
    setRevealed(false);
    setMatches(0);
    setRounds(0);
  };

  const switchMode = (m: ExperienceMode) => {
    setMode(m);
    resetAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-border-warm bg-ivory p-1">
          <button
            type="button"
            onClick={() => switchMode("couple")}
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
            onClick={() => switchMode("friends")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
              mode === "friends" ? "bg-plum text-ivory" : "text-muted hover:text-plum"
            )}
          >
            <Users className="h-3.5 w-3.5" />
            Friends
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs font-semibold text-plum">
          <span className="rounded-full bg-blush px-3 py-1">
            Matches: {matches}/{rounds}
          </span>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 rounded-full border border-border-warm bg-white px-3 py-1 text-muted hover:text-plum"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      </div>

      <div className="text-center space-y-2 py-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender/35 px-3 py-1 text-xs font-semibold text-plum">
          <Sparkles className="h-3.5 w-3.5 text-plum" />
          {revealed
            ? p1Pick === p2Pick
              ? "You matched! Great minds."
              : "Different picks — debate time!"
            : `Player ${turn}'s turn to pick secretly`}
        </span>
        <h3 className="font-display text-2xl sm:text-3xl font-medium text-plum">
          Would you rather...
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[optA, optB].map((option, idx) => {
          const choice = idx as 0 | 1;
          const p1Chose = revealed && p1Pick === choice;
          const p2Chose = revealed && p2Pick === choice;
          return (
            <button
              key={option}
              type="button"
              onClick={() => handlePick(choice)}
              disabled={revealed}
              className={cn(
                "group relative flex min-h-[160px] flex-col items-center justify-center rounded-3xl border p-6 text-center transition-all",
                revealed
                  ? p1Chose || p2Chose
                    ? "border-coral bg-blush/55 shadow-sm"
                    : "border-border-warm bg-ivory/70 opacity-70"
                  : "border-border-warm bg-white hover:-translate-y-0.5 hover:border-plum/35 hover:shadow-editorial"
              )}
            >
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted mb-2">
                Option {idx === 0 ? "A" : "B"}
              </span>
              <span className="font-display text-lg sm:text-xl font-medium text-plum leading-snug">
                {option}
              </span>
              {revealed && (p1Chose || p2Chose) && (
                <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                  {p1Chose && (
                    <span className="rounded-full bg-coral px-2.5 py-0.5 text-[10px] font-bold text-midnight">
                      Player 1
                    </span>
                  )}
                  {p2Chose && (
                    <span className="rounded-full bg-plum px-2.5 py-0.5 text-[10px] font-bold text-ivory">
                      Player 2
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {revealed && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={nextQuestion}
            className="inline-flex items-center gap-2 rounded-full bg-plum px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-midnight"
          >
            <Eye className="h-4 w-4 text-coral" />
            <span>Next Dilemma</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

const TOD_DECK = {
  warm: {
    truth: [
      "What small habit of mine makes you feel most appreciated?",
      "What's the first thing you want to do the moment we meet next?",
      "Which memory of us still makes you smile on tough days?",
      "When did you realize our bond felt different from everyone else's?",
    ],
    dare: [
      "Give the other person a 20-second genuine compliment without repeating words.",
      "Show the last photo in your camera roll and tell its story.",
      "Change your next message into a tiny 2-line poem.",
      "Smile at the camera while holding the goofiest thumbs-up for 10 seconds.",
    ],
  },
  playful: {
    truth: [
      "What's the funniest misunderstanding we've ever had?",
      "Which song do you secretly belt out when nobody's listening?",
      "What's your most irrational pet peeve?",
      "If we competed on a reality show, what role would each of us play?",
    ],
    dare: [
      "Do your best movie trailer voice introducing tonight's call.",
      "Try to draw the other person in 30 seconds on paper and hold it up.",
      "Read your latest text conversation opener in a dramatic royal accent.",
      "Do three slow-motion claps like you just saw the greatest plot twist.",
    ],
  },
  deep: {
    truth: [
      "What's one fear you've quietly outgrown over the past year?",
      "How do you most like to be comforted when you're overwhelmed?",
      "What part of your future feels brightest right now?",
      "What's a question you've always wanted to ask me but hesitated to?",
    ],
    dare: [
      "Write down one promise or intention for our next month and read it aloud.",
      "Share one dream you haven't told most people yet.",
      "Name three values you never want us to lose sight of.",
      "Pause for 10 seconds of quiet eye contact (or looking at the screen) and share one word for how you feel.",
    ],
  },
};

type TodVibe = keyof typeof TOD_DECK;

export function TruthOrDareGame() {
  const [vibe, setVibe] = useState<TodVibe>("warm");
  const [turn, setTurn] = useState<1 | 2>(1);
  const [card, setCard] = useState<{ type: "truth" | "dare"; text: string } | null>(null);
  const [completed, setCompleted] = useState(0);

  const draw = (type: "truth" | "dare") => {
    const pool = TOD_DECK[vibe][type];
    const text = pool[Math.floor(Math.random() * pool.length)];
    setCard({ type, text });
  };

  const finishTurn = () => {
    setCompleted((c) => c + 1);
    setCard(null);
    setTurn((t) => (t === 1 ? 2 : 1));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-border-warm bg-ivory p-1">
          {(["warm", "playful", "deep"] as TodVibe[]).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => {
                setVibe(v);
                setCard(null);
              }}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition",
                vibe === v ? "bg-plum text-ivory" : "text-muted hover:text-plum"
              )}
            >
              {v}
            </button>
          ))}
        </div>

        <span className="rounded-full bg-lavender/40 px-3 py-1 text-xs font-semibold text-plum">
          Rounds played: {completed}
        </span>
      </div>

      <div className="rounded-[28px] border border-border-warm bg-gradient-to-br from-blush/50 via-white to-lavender/25 p-7 sm:p-10 text-center min-h-[230px] flex flex-col items-center justify-center">
        {!card ? (
          <div className="space-y-5">
            <span className="inline-block rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-plum border border-border-warm">
              Player {turn}&apos;s turn
            </span>
            <h3 className="font-display text-3xl sm:text-4xl font-medium text-plum">
              Truth or Dare?
            </h3>
            <p className="text-sm text-muted max-w-sm mx-auto">
              Choose your prompt below using the <span className="capitalize font-semibold text-plum">{vibe}</span> deck.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => draw("truth")}
                className="rounded-full bg-plum px-7 py-3 text-sm font-semibold text-ivory transition hover:bg-midnight"
              >
                Pick Truth
              </button>
              <button
                type="button"
                onClick={() => draw("dare")}
                className="rounded-full bg-coral px-7 py-3 text-sm font-semibold text-midnight transition hover:bg-coral-deep hover:text-ivory"
              >
                Pick Dare
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5 max-w-lg">
            <span
              className={cn(
                "inline-block rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-[0.14em]",
                card.type === "truth"
                  ? "bg-plum text-ivory"
                  : "bg-coral text-midnight"
              )}
            >
              {card.type} · Player {turn}
            </span>
            <p className="font-display text-2xl sm:text-3xl font-medium text-plum leading-snug">
              &ldquo;{card.text}&rdquo;
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={finishTurn}
                className="inline-flex items-center gap-2 rounded-full bg-plum px-6 py-2.5 text-sm font-semibold text-ivory transition hover:bg-midnight"
              >
                Done — Next Turn
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => draw(card.type)}
                className="rounded-full border border-border-warm bg-white px-5 py-2.5 text-sm font-semibold text-plum hover:bg-ivory"
              >
                Shuffle Another
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
