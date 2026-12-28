"use client";

import React, { useEffect, useRef, useState } from "react";
import { CalendarHeart, Lock, Unlock, Mail, Plus, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/apiClient";
import { useRoomSession } from "@/components/room/RoomSessionContext";
import {
  dispatchLoveMeterRefreshIfEligible,
  getRoomRewardContext,
} from "@/lib/roomRewardContext";

const COUNTDOWN_KEY = "nearli_countdown_v1";
const LETTERS_KEY = "nearli_letters_v1";
const LETTERS_MIGRATED_KEY = "nearli_letters_migrated_v1";

interface ServerMemoryDoc {
  _id: string;
  title: string;
  note?: string;
  meta?: {
    targetDate?: string;
    unlockDate?: string;
    unlocked?: boolean;
  };
}

export function MeetingCountdownTool() {
  const { session } = useRoomSession();
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const [targetDate, setTargetDate] = useState("");
  const [label, setLabel] = useState("Until we meet again");
  const [serverId, setServerId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const hydratedRef = useRef(false);

  useEffect(() => {
    let active = true;
    const init = async () => {
      let localDate = "";
      let localLabel = "Until we meet again";
      try {
        const raw = localStorage.getItem(COUNTDOWN_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          localDate = parsed.targetDate || "";
          localLabel = parsed.label || "Until we meet again";
        }
      } catch {
        // ignore
      }

      try {
        const res = await apiFetch("/api/memories?type=countdown", { cache: "no-store" });
        if (res.ok && active) {
          const data = (await res.json()) as { memories?: ServerMemoryDoc[] };
          const existing = Array.isArray(data.memories) ? data.memories[0] : undefined;
          if (existing) {
            setServerId(existing._id);
            setLabel(existing.title || localLabel);
            setTargetDate(
              existing.meta?.targetDate ||
                localDate ||
                new Date(Date.now() + 14 * 86400_000).toISOString().slice(0, 10)
            );
            hydratedRef.current = true;
            return;
          }
        }
      } catch {
        // fallback to localStorage
      }

      if (active) {
        setLabel(localLabel);
        setTargetDate(
          localDate || new Date(Date.now() + 14 * 86400_000).toISOString().slice(0, 10)
        );
        hydratedRef.current = true;
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!targetDate) return;
    try {
      localStorage.setItem(COUNTDOWN_KEY, JSON.stringify({ targetDate, label }));
    } catch {
      // ignore
    }

    if (hydratedRef.current) {
      const saveTimer = window.setTimeout(async () => {
        try {
          if (serverId) {
            await apiFetch(`/api/memories/${encodeURIComponent(serverId)}`, {
              method: "PATCH",
              body: JSON.stringify({
                title: label.trim() || "Until we meet again",
                meta: { targetDate },
              }),
            });
          } else {
            const roomCtx = getRoomRewardContext(sessionRef.current);
            const res = await apiFetch("/api/memories", {
              method: "POST",
              body: JSON.stringify({
                type: "countdown",
                title: label.trim() || "Until we meet again",
                meta: { targetDate },
                ...(roomCtx || {}),
              }),
            });
            if (res.ok) {
              const data = (await res.json()) as { memory?: ServerMemoryDoc };
              if (data.memory?._id) setServerId(data.memory._id);
              dispatchLoveMeterRefreshIfEligible(res, roomCtx);
            }
          }
        } catch {
          // non-fatal
        }
      }, 500);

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
      return () => {
        window.clearTimeout(saveTimer);
        window.clearInterval(id);
      };
    }
  }, [targetDate, label, serverId]);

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

const SAMPLE_LETTERS: LetterItem[] = [
  {
    id: "letter-sample",
    trigger: "Open when you miss me on a rainy evening",
    body: "Make something warm to drink, put on our playlist, and remember how close we already are in spirit. Text me 'raincheck' and I'll call you.",
    unlocked: false,
  },
];

function mapServerLetter(m: ServerMemoryDoc): LetterItem {
  return {
    id: m._id,
    trigger: m.title,
    body: m.note || "",
    unlockDate: m.meta?.unlockDate,
    unlocked: Boolean(m.meta?.unlocked),
  };
}

export function OpenWhenLettersTool() {
  const { session } = useRoomSession();
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const [letters, setLetters] = useState<LetterItem[]>([]);
  const [trigger, setTrigger] = useState("");
  const [body, setBody] = useState("");
  const [unlockDate, setUnlockDate] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    const init = async () => {
      let localList: LetterItem[] = [];
      try {
        const raw = localStorage.getItem(LETTERS_KEY);
        if (raw) localList = JSON.parse(raw);
      } catch {
        // ignore
      }

      try {
        const migrated = localStorage.getItem(LETTERS_MIGRATED_KEY) === "1";
        if (!migrated && Array.isArray(localList) && localList.length > 0) {
          for (const item of localList) {
            if (item.id === "letter-sample" || /^[a-f0-9]{24}$/i.test(item.id)) continue;
            await apiFetch("/api/memories", {
              method: "POST",
              body: JSON.stringify({
                type: "letter",
                title: item.trigger,
                note: item.body,
                meta: { unlockDate: item.unlockDate, unlocked: item.unlocked },
              }),
            }).catch(() => {});
          }
          localStorage.setItem(LETTERS_MIGRATED_KEY, "1");
        }

        const res = await apiFetch("/api/memories?type=letter", { cache: "no-store" });
        if (res.ok && active) {
          const data = (await res.json()) as { memories?: ServerMemoryDoc[] };
          const serverLetters = Array.isArray(data.memories)
            ? data.memories.map(mapServerLetter)
            : [];
          setLetters(
            serverLetters.length > 0
              ? serverLetters
              : localList.length > 0
                ? localList
                : SAMPLE_LETTERS
          );
          setLoaded(true);
          return;
        }
      } catch {
        // fallback to localStorage
      }

      if (active) {
        setLetters(localList.length > 0 ? localList : SAMPLE_LETTERS);
        setLoaded(true);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(LETTERS_KEY, JSON.stringify(letters));
    } catch {
      // ignore
    }
  }, [letters, loaded]);

  const addLetter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trigger.trim() || !body.trim()) return;
    const cleanTrigger = trigger.trim();
    const cleanBody = body.trim();
    const cleanUnlockDate = unlockDate || undefined;

    setTrigger("");
    setBody("");
    setUnlockDate("");

    try {
      const roomCtx = getRoomRewardContext(session);
      const res = await apiFetch("/api/memories", {
        method: "POST",
        body: JSON.stringify({
          type: "letter",
          title: cleanTrigger,
          note: cleanBody,
          meta: { unlockDate: cleanUnlockDate, unlocked: false },
          ...(roomCtx || {}),
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { memory: ServerMemoryDoc };
        setLetters((prev) => [
          mapServerLetter(data.memory),
          ...prev.filter((l) => l.id !== "letter-sample"),
        ]);
        dispatchLoveMeterRefreshIfEligible(res, roomCtx);
        return;
      }
    } catch {
      // fallback below
    }

    setLetters((prev) => [
      {
        id: `${Date.now()}`,
        trigger: cleanTrigger,
        body: cleanBody,
        unlockDate: cleanUnlockDate,
        unlocked: false,
      },
      ...prev,
    ]);
  };

  const toggleUnlock = async (id: string) => {
    const target = letters.find((l) => l.id === id);
    const nextUnlocked = target ? !target.unlocked : true;
    setLetters((prev) =>
      prev.map((l) => (l.id === id ? { ...l, unlocked: nextUnlocked } : l))
    );
    if (/^[a-f0-9]{24}$/i.test(id)) {
      await apiFetch(`/api/memories/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ meta: { unlocked: nextUnlocked } }),
      }).catch(() => {});
    }
  };

  const deleteLetter = async (id: string) => {
    setLetters((prev) => prev.filter((l) => l.id !== id));
    if (/^[a-f0-9]{24}$/i.test(id)) {
      await apiFetch(`/api/memories/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }).catch(() => {});
    }
  };

  return (
    <div id="letters" className="rounded-[32px] border border-border-warm bg-white p-5 sm:p-8 shadow-editorial space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-coral-deep">
            <Mail className="h-3.5 w-3.5" />
            Open When Letters
          </span>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-medium text-plum">
            Sealed notes for future moments
          </h2>
        </div>
        <span className="text-xs text-muted">Tap an envelope to open</span>
      </div>

      <form onSubmit={addLetter} className="rounded-2xl border border-border-warm bg-warm-cream/60 p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            value={trigger}
            onChange={(e) => setTrigger(e.target.value)}
            placeholder="Open when... (e.g. you can't sleep)"
            className="sm:col-span-2 rounded-xl border border-border-warm bg-white px-4 py-2.5 text-sm text-plum placeholder:text-muted/70 focus:outline-none focus:border-plum"
          />
          <input
            type="date"
            value={unlockDate}
            onChange={(e) => setUnlockDate(e.target.value)}
            aria-label="Optional unlock date"
            className="rounded-xl border border-border-warm bg-white px-4 py-2.5 text-xs text-plum focus:outline-none focus:border-plum"
          />
        </div>
        <textarea
          rows={2}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write the letter you want them to read..."
          className="w-full rounded-xl border border-border-warm bg-white px-4 py-2.5 text-sm text-plum placeholder:text-muted/70 focus:outline-none focus:border-plum"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-plum px-5 py-2.5 text-xs font-semibold text-white hover:bg-plum-light cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Seal Letter</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {letters.map((letter) => (
          <div
            key={letter.id}
            className="rounded-2xl border border-border-warm bg-gradient-to-br from-soft-ivory to-blush/35 p-5 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-display text-lg font-medium text-plum">{letter.trigger}</p>
                {letter.unlockDate && (
                  <p className="text-[11px] text-muted">Suggested date: {letter.unlockDate}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => deleteLetter(letter.id)}
                aria-label="Delete letter"
                className="rounded-full p-1 text-muted hover:bg-white hover:text-plum cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {letter.unlocked ? (
              <div className="rounded-xl bg-white p-4 text-sm leading-relaxed text-plum shadow-xs">
                {letter.body}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-plum/25 bg-white/70 p-4 text-xs text-muted">
                Sealed envelope — waiting to be opened.
              </div>
            )}

            <button
              type="button"
              onClick={() => toggleUnlock(letter.id)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-plum border border-border-warm hover:bg-blush/50 cursor-pointer"
            >
              {letter.unlocked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              <span>{letter.unlocked ? "Seal Again" : "Open Letter"}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
