"use client";

import React, { useMemo, useState } from "react";
import { RotateCcw, Sparkles, Lock, Unlock } from "lucide-react";
import { cn } from "@/lib/utils";

const SECRET_WORDS = [
  "SUNSET",
  "LANTERN",
  "POSTCARD",
  "COZY",
  "STARLIGHT",
  "PASSPORT",
  "HARBOR",
  "MELODY",
  "POLAROID",
  "COMPASS",
  "DAYDREAM",
  "BALCONY",
];

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export function SecretWordGame() {
  const [word, setWord] = useState<string>(() => SECRET_WORDS[0]);
  const [customInput, setCustomInput] = useState("");
  const [guessed, setGuessed] = useState<string[]>([]);
  const maxMisses = 6;

  const misses = useMemo(
    () => guessed.filter((letter) => !word.includes(letter)),
    [guessed, word]
  );

  const isWon = useMemo(
    () => word.split("").every((ch) => ch === " " || guessed.includes(ch)),
    [word, guessed]
  );
  const isLost = misses.length >= maxMisses;

  const handleGuess = (letter: string) => {
    if (isWon || isLost || guessed.includes(letter)) return;
    setGuessed((prev) => [...prev, letter]);
  };

  const newRandomWord = () => {
    const others = SECRET_WORDS.filter((w) => w !== word);
    const next = others[Math.floor(Math.random() * others.length)];
    setWord(next);
    setGuessed([]);
  };

  const setCustomWord = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customInput.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 12);
    if (cleaned.length >= 3) {
      setWord(cleaned);
      setGuessed([]);
      setCustomInput("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender/40 px-3 py-1 text-xs font-semibold text-plum">
            {isWon ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            Tries left: {Math.max(0, maxMisses - misses.length)}/{maxMisses}
          </span>
        </div>

        <button
          type="button"
          onClick={newRandomWord}
          className="inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-white px-3.5 py-1.5 text-xs font-semibold text-plum hover:bg-blush/40"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          New Random Word
        </button>
      </div>

      {/* Lantern progress dots */}
      <div className="flex justify-center gap-2">
        {Array.from({ length: maxMisses }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-2.5 w-8 rounded-full transition-colors",
              i < maxMisses - misses.length ? "bg-coral" : "bg-border-warm"
            )}
          />
        ))}
      </div>

      {/* Word Display */}
      <div className="rounded-[28px] border border-border-warm bg-ivory/70 py-8 px-4 text-center">
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
          {word.split("").map((char, idx) => {
            const show = guessed.includes(char) || isLost;
            return (
              <span
                key={`${char}-${idx}`}
                className={cn(
                  "flex h-12 w-10 sm:h-14 sm:w-12 items-center justify-center rounded-xl border-b-2 font-display text-2xl sm:text-3xl font-semibold transition-colors",
                  show
                    ? isLost && !guessed.includes(char)
                      ? "bg-white border-coral text-coral-deep"
                      : "bg-white border-plum text-plum"
                    : "bg-white/60 border-plum/30 text-transparent"
                )}
              >
                {show ? char : "_"}
              </span>
            );
          })}
        </div>

        {(isWon || isLost) && (
          <div className="mt-6 space-y-2">
            <p className="font-display text-2xl text-plum">
              {isWon ? "You unlocked the secret word!" : `Out of tries — it was ${word}`}
            </p>
            <button
              type="button"
              onClick={newRandomWord}
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-plum px-6 py-2.5 text-sm font-semibold text-ivory hover:bg-midnight"
            >
              <Sparkles className="h-4 w-4 text-coral" />
              Play Again
            </button>
          </div>
        )}
      </div>

      {/* Letter Keyboard */}
      <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
        {ALPHABET.map((letter) => {
          const used = guessed.includes(letter);
          const hit = used && word.includes(letter);
          return (
            <button
              key={letter}
              type="button"
              onClick={() => handleGuess(letter)}
              disabled={used || isWon || isLost}
              className={cn(
                "flex h-10 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl border text-xs sm:text-sm font-semibold transition",
                !used && "border-border-warm bg-white text-plum hover:bg-blush/50 hover:border-plum/30",
                hit && "border-emerald-300 bg-emerald-50 text-emerald-700",
                used && !hit && "border-border-warm bg-ivory-deep text-muted/60 line-through"
              )}
            >
              {letter}
            </button>
          );
        })}
      </div>

      {/* Optional custom word */}
      <form
        onSubmit={setCustomWord}
        className="flex flex-col sm:flex-row gap-2.5 pt-4 border-t border-border-warm"
      >
        <input
          type="password"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          placeholder="Partner: type a secret word (letters only, hidden)..."
          className="flex-1 rounded-full border border-border-warm bg-white px-4 py-2.5 text-sm text-plum placeholder:text-muted/70 focus:outline-none focus:border-plum"
        />
        <button
          type="submit"
          className="rounded-full bg-midnight px-5 py-2.5 text-xs font-semibold text-ivory hover:bg-plum"
        >
          Set Secret Word
        </button>
      </form>
    </div>
  );
}

const MEMORY_ICONS = ["🌙", "☕", "💌", "🎧", "🌸", "✈️", "📸", "🕯️"];

interface CardTile {
  id: number;
  icon: string;
  flipped: boolean;
  matched: boolean;
}

function createShuffledDeck(): CardTile[] {
  return [...MEMORY_ICONS, ...MEMORY_ICONS]
    .sort(() => Math.random() - 0.5)
    .map((icon, idx) => ({ id: idx, icon, flipped: false, matched: false }));
}

export function MemoryChallengeGame() {
  const [cards, setCards] = useState<CardTile[]>(() => createShuffledDeck());
  const [selected, setSelected] = useState<number[]>([]);
  const [turn, setTurn] = useState<1 | 2>(1);
  const [scores, setScores] = useState<{ 1: number; 2: number }>({ 1: 0, 2: 0 });
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const allMatched = cards.every((c) => c.matched);

  const reset = () => {
    setCards(createShuffledDeck());
    setSelected([]);
    setTurn(1);
    setScores({ 1: 0, 2: 0 });
    setMoves(0);
    setLocked(false);
  };

  const flipCard = (id: number) => {
    if (locked || selected.length >= 2) return;
    const target = cards.find((c) => c.id === id);
    if (!target || target.flipped || target.matched) return;

    const updated = cards.map((c) => (c.id === id ? { ...c, flipped: true } : c));
    setCards(updated);
    const nextSelected = [...selected, id];
    setSelected(nextSelected);

    if (nextSelected.length === 2) {
      setMoves((m) => m + 1);
      const [firstId, secondId] = nextSelected;
      const first = updated.find((c) => c.id === firstId)!;
      const second = updated.find((c) => c.id === secondId)!;

      if (first.icon === second.icon) {
        setCards((prev) =>
          prev.map((c) =>
            c.id === firstId || c.id === secondId ? { ...c, matched: true } : c
          )
        );
        setScores((prev) => ({ ...prev, [turn]: prev[turn] + 1 }));
        setSelected([]);
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === firstId || c.id === secondId ? { ...c, flipped: false } : c
            )
          );
          setSelected([]);
          setTurn((t) => (t === 1 ? 2 : 1));
          setLocked(false);
        }, 700);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span
            className={cn(
              "rounded-full px-3 py-1 transition",
              turn === 1 && !allMatched
                ? "bg-coral text-midnight"
                : "bg-blush text-plum"
            )}
          >
            P1: {scores[1]}
          </span>
          <span
            className={cn(
              "rounded-full px-3 py-1 transition",
              turn === 2 && !allMatched
                ? "bg-plum text-ivory"
                : "bg-lavender/45 text-plum"
            )}
          >
            P2: {scores[2]}
          </span>
          <span className="rounded-full bg-ivory-deep px-3 py-1 text-muted">
            Moves: {moves}
          </span>
        </div>

        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-white px-3.5 py-1.5 text-xs font-semibold text-plum hover:bg-blush/40"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restart
        </button>
      </div>

      <div className="mx-auto grid max-w-md grid-cols-4 gap-2.5 sm:gap-3">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => flipCard(card.id)}
            aria-label={card.flipped || card.matched ? `Card ${card.icon}` : "Hidden card"}
            className={cn(
              "flex aspect-square items-center justify-center rounded-2xl border text-2xl sm:text-3xl transition-all duration-200",
              card.matched
                ? "border-emerald-200 bg-emerald-50/70 scale-[0.97]"
                : card.flipped
                  ? "border-coral bg-white shadow-sm"
                  : "border-border-warm bg-plum text-ivory/30 hover:bg-plum-soft hover:-translate-y-0.5"
            )}
          >
            {card.flipped || card.matched ? card.icon : "✦"}
          </button>
        ))}
      </div>

      {allMatched && (
        <div className="rounded-2xl bg-blush/60 border border-coral/30 p-5 text-center space-y-2">
          <p className="font-display text-2xl text-plum">
            {scores[1] === scores[2]
              ? "It's a tie — perfect harmony!"
              : scores[1] > scores[2]
                ? "Player 1 wins this round!"
                : "Player 2 wins this round!"}
          </p>
          <p className="text-xs text-muted">Cleared in {moves} moves total.</p>
          <button
            type="button"
            onClick={reset}
            className="mt-2 inline-flex items-center gap-2 rounded-full bg-plum px-5 py-2 text-xs font-semibold text-ivory"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}
