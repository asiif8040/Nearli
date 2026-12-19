"use client";

import React, { useEffect, useState } from "react";
import { CalendarHeart, Lock, Unlock, Mail, Plus, Trash2 } from "lucide-react";

const COUNTDOWN_KEY = "nearli_countdown_v1";
const LETTERS_KEY = "nearli_letters_v1";

export function MeetingCountdownTool() {
  const [targetDate, setTargetDate] = useState("");
  const [label, setLabel] = useState("Until we meet again");
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(COUNTDOWN_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setTargetDate(parsed.targetDate || "");
        setLabel(parsed.label || "Until we meet again");
      } else {
        const defaultFuture = new Date(Date.now() + 14 * 86400_000).toISOString().slice(0, 10);
        setTargetDate(defaultFuture);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!targetDate) return;
    try {
      localStorage.setItem(COUNTDOWN_KEY, JSON.stringify({ targetDate, label }));
    } catch {
      // ignore
    }
    const tick = () => {
      const diff = Math.max(0, new Date(`${targetDate}T18:00:00`).getTime() - Date.now());
      const days = Math.floor(diff / 86400_000);
      const hours = Math.floor((diff % 86400_000) / 3600_000);
      const minutes = Math.floor((diff % 3600_000) / 60_000);
      const seconds = Math.floor((diff % 60_000) / 1000);
      setTimeLeft({ days, hours, minutes, seconds });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetDate, label]);

  return (
    <div id="countdown" className="rounded-[32px] border border-border-warm bg-gradient-to-br from-blush/65 via-white to-lavender/25 p-6 sm:p-8 shadow-editorial space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-coral-deep">
            <CalendarHeart className="h-3.5 w-3.5" />
            Meeting Countdown
          </span>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-medium text-plum">
            {label || "Until we meet again"}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Event label"
            className="rounded-full border border-border-warm bg-white px-3.5 py-2 text-xs text-plum focus:outline-none focus:border-plum"
          />
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="rounded-full border border-border-warm bg-white px-3.5 py-2 text-xs text-plum focus:outline-none focus:border-plum"
          />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 sm:gap-4">
        {[
          { val: timeLeft.days, unit: "Days" },
          { val: timeLeft.hours, unit: "Hours" },
          { val: timeLeft.minutes, unit: "Mins" },
          { val: timeLeft.seconds, unit: "Secs" },
        ].map((block) => (
          <div
            key={block.unit}
            className="rounded-2xl border border-border-warm bg-white/95 p-4 text-center shadow-xs"
          >
            <p className="font-display text-3xl sm:text-4xl font-semibold text-plum tabular-nums">
              {String(block.val).padStart(2, "0")}
            </p>
            <p className="mt-1 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              {block.unit}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

interface LetterItem {
  id: string;
  trigger: string;
  body: string;
  unlockDate?: string;
  unlocked: boolean;
}

export function OpenWhenLettersTool() {
  const [letters, setLetters] = useState<LetterItem[]>([]);
  const [trigger, setTrigger] = useState("");
  const [body, setBody] = useState("");
  const [unlockDate, setUnlockDate] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LETTERS_KEY);
      if (raw) {
        setLetters(JSON.parse(raw));
      } else {
        setLetters([
          {
            id: "letter-sample",
            trigger: "Open when you miss me on a rainy evening",
            body: "Make something warm to drink, put on our playlist, and remember how close we already are in spirit. Text me 'raincheck' and I'll call you.",
            unlocked: false,
          },
        ]);
      }
    } catch {
      // ignore
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(LETTERS_KEY, JSON.stringify(letters));
    } catch {
      // ignore
    }
  }, [letters, loaded]);

  const addLetter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trigger.trim() || !body.trim()) return;
    setLetters((prev) => [
      {
        id: `${Date.now()}`,
        trigger: trigger.trim(),
        body: body.trim(),
        unlockDate: unlockDate || undefined,
        unlocked: false,
      },
      ...prev,
    ]);
    setTrigger("");
    setBody("");
    setUnlockDate("");
  };

  const toggleUnlock = (id: string) => {
    setLetters((prev) =>
      prev.map((l) => (l.id === id ? { ...l, unlocked: !l.unlocked } : l))
    );
  };

  const deleteLetter = (id: string) => {
    setLetters((prev) => prev.filter((l) => l.id !== id));
  };

  return (
    <div id="letters" className="rounded-[32px] border border-border-warm bg-white p-5 sm:p-8 shadow-editorial space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-coral-deep">
          <Mail className="h-3.5 w-3.5" />
          Open When Letters
        </span>
        <h2 className="mt-1 font-display text-2xl sm:text-3xl font-medium text-plum">
          Sealed notes for future moments
        </h2>
      </div>

      <form onSubmit={addLetter} className="rounded-2xl border border-border-warm bg-ivory/70 p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            value={trigger}
            onChange={(e) => setTrigger(e.target.value)}
            placeholder="Open when... (e.g., you had a long day)"
            className="sm:col-span-2 rounded-xl border border-border-warm bg-white px-3.5 py-2.5 text-sm text-plum placeholder:text-muted/65 focus:outline-none focus:border-plum"
          />
          <input
            type="date"
            value={unlockDate}
            onChange={(e) => setUnlockDate(e.target.value)}
            aria-label="Optional unlock date"
            className="rounded-xl border border-border-warm bg-white px-3.5 py-2.5 text-xs text-plum focus:outline-none focus:border-plum"
          />
        </div>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          placeholder="Write your private letter..."
          className="w-full rounded-xl border border-border-warm bg-white px-3.5 py-2.5 text-sm text-plum placeholder:text-muted/65 focus:outline-none focus:border-plum"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-full bg-plum px-5 py-2 text-xs font-semibold text-ivory hover:bg-midnight"
        >
          <Plus className="h-3.5 w-3.5" />
          Seal Letter
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {letters.map((letter) => (
          <div
            key={letter.id}
            className="rounded-2xl border border-border-warm bg-ivory/50 p-5 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blush text-plum">
                  {letter.unlocked ? (
                    <Unlock className="h-4 w-4 text-emerald-700" />
                  ) : (
                    <Lock className="h-4 w-4 text-coral-deep" />
                  )}
                </span>
                <div>
                  <h3 className="font-display text-lg font-medium text-plum">
                    {letter.trigger}
                  </h3>
                  {letter.unlockDate && (
                    <p className="text-[11px] text-muted">
                      Suggested date: {letter.unlockDate}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                aria-label="Delete letter"
                onClick={() => deleteLetter(letter.id)}
                className="text-muted/70 hover:text-coral-deep p-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {letter.unlocked ? (
              <p className="rounded-xl border border-border-warm bg-white p-3.5 text-sm leading-relaxed text-plum">
                {letter.body}
              </p>
            ) : (
              <p className="rounded-xl border border-dashed border-coral/40 bg-blush/35 p-3 text-xs text-muted">
                This envelope is sealed. Tap open when the moment is right.
              </p>
            )}

            <button
              type="button"
              onClick={() => toggleUnlock(letter.id)}
              className="rounded-full border border-border-warm bg-white px-4 py-1.5 text-xs font-semibold text-plum hover:bg-blush/40"
            >
              {letter.unlocked ? "Re-seal Envelope" : "Open Envelope"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
