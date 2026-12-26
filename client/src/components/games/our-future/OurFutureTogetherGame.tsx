"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Clock,
  Compass,
  Heart,
  Home,
  Loader2,
  Lock,
  MapPin,
  Plus,
  SkipForward,
  Sparkles,
} from "lucide-react";
import { apiFetch, parseApiJson } from "@/lib/apiClient";
import { getRoomSocket } from "@/lib/socketClient";
import { cn } from "@/lib/utils";
import {
  DREAM_CITIES,
  EVERYDAY_SCENARIOS,
  FUTURE_GOAL_PROMPTS,
  HOME_DETAIL_OPTIONS,
  HOME_TYPES,
  INTERIOR_STYLES,
  LETTER_PROMPTS,
  LITTLE_ADVENTURES,
  SPECIAL_SPACES,
  TRAVEL_PLACES,
  type ProjectedOurFutureChapter,
  type ProjectedOurFutureState,
} from "@/data/ourFutureData";
import { VisionBoardBuilder } from "./VisionBoardBuilder";

export interface OurFutureMultiplayerProps {
  roomCode: string;
  token: string;
  memberId: string;
}

interface OurFutureTogetherGameProps {
  multiplayer?: OurFutureMultiplayerProps;
  onReturnToRoom?: () => void;
}

function EditorialPhoto({
  src,
  alt,
  className,
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-gradient-to-br from-[#F5D5E5]/60 via-[#F7F3ED] to-[#EBDED1] text-[#C91670]/70",
          className
        )}
      >
        <Heart className="h-5 w-5" />
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn("object-cover", className)}
    />
  );
}

export function OurFutureTogetherGame({
  multiplayer,
  onReturnToRoom,
}: OurFutureTogetherGameProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [state, setState] = useState<ProjectedOurFutureState | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Per-chapter local draft answers before submission
  const [draftAnswers, setDraftAnswers] = useState<Record<string, unknown>>({});
  const [draftNote, setDraftNote] = useState("");
  const [sharedGoalInput, setSharedGoalInput] = useState("");
  const [discussionNoteInput, setDiscussionNoteInput] = useState("");
  const [showVisionBoard, setShowVisionBoard] = useState(false);

  const fetchState = useCallback(async () => {
    if (!multiplayer) {
      setLoading(false);
      return;
    }
    try {
      const qs = new URLSearchParams({
        token: multiplayer.token,
        memberId: multiplayer.memberId,
      });
      const res = await apiFetch(
        `/api/rooms/${encodeURIComponent(multiplayer.roomCode)}/our-future?${qs.toString()}`,
        { cache: "no-store" }
      );
      const { data } = await parseApiJson<{
        ourFutureState?: ProjectedOurFutureState;
        error?: string;
      }>(res);
      if (res.ok && data?.ourFutureState) {
        setState(data.ourFutureState);
        setError(null);
      } else if (!res.ok) {
        setError(data?.error || "Unable to load Our Future Together.");
      }
    } catch {
      setError("Connection issue while loading Our Future Together.");
    } finally {
      setLoading(false);
    }
  }, [multiplayer]);

  useEffect(() => {
    void fetchState();
  }, [fetchState]);

  useEffect(() => {
    if (!multiplayer) return;
    const socket = getRoomSocket({
      roomCode: multiplayer.roomCode,
      token: multiplayer.token,
      memberId: multiplayer.memberId,
    });

    const onUpdate = (payload: { ourFutureState?: ProjectedOurFutureState }) => {
      if (payload?.ourFutureState) {
        setState(payload.ourFutureState);
        setError(null);
      }
    };

    socket.on("game:our-future", onUpdate);
    const interval = window.setInterval(() => {
      void fetchState();
    }, 6000);

    return () => {
      socket.off("game:our-future", onUpdate);
      window.clearInterval(interval);
    };
  }, [multiplayer, fetchState]);

  const mutate = useCallback(
    async (action: string, payload: Record<string, unknown> = {}) => {
      if (!multiplayer) return;
      setBusy(true);
      setError(null);
      try {
        const res = await apiFetch(
          `/api/rooms/${encodeURIComponent(multiplayer.roomCode)}/our-future`,
          {
            method: "POST",
            body: JSON.stringify({
              token: multiplayer.token,
              memberId: multiplayer.memberId,
              action,
              ...payload,
            }),
          }
        );
        const { data } = await parseApiJson<{
          ourFutureState?: ProjectedOurFutureState;
          error?: string;
        }>(res);
        if (res.ok && data?.ourFutureState) {
          setState(data.ourFutureState);
        } else {
          setError(data?.error || "Could not update chapter.");
        }
      } catch {
        setError("Connection error while saving your dream.");
      } finally {
        setBusy(false);
      }
    },
    [multiplayer]
  );

  // Sync local draft when switching chapters
  const currentChapter: ProjectedOurFutureChapter | undefined =
    state?.chapters[state.currentChapterIndex];

  useEffect(() => {
    if (!state || !currentChapter) return;
    const existing = currentChapter.submissions[state.viewerSlot];
    setDraftAnswers(existing?.answers ? { ...existing.answers } : {});
    setDraftNote(existing?.customNote || "");
  }, [state?.currentChapterIndex, state?.viewerSlot, currentChapter?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (state?.completed) {
      setShowVisionBoard(true);
    }
  }, [state?.completed]);

  if (loading) {
    return (
      <div className="flex min-h-[340px] flex-col items-center justify-center gap-3 text-muted-brown">
        <Loader2 className="h-6 w-6 animate-spin text-[#C91670]" />
        <p className="text-xs">Preparing your chapters together...</p>
      </div>
    );
  }

  if (!state) {
    return (
      <div className="rounded-3xl border border-sand bg-warm-ivory p-8 text-center space-y-3">
        <p className="font-display text-xl text-espresso">
          {error || "Open this experience inside a private NEARLI room."}
        </p>
      </div>
    );
  }

  // Opening Screen
  if (!state.started) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-center rounded-[28px] border border-[#E98AB8]/55 bg-gradient-to-br from-[#FFFDF9] via-[#FDF5F8] to-[#F7F3ED] p-6 sm:p-8">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5D5E5] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C91670]">
              <Sparkles className="h-3.5 w-3.5" />
              Interactive Couples Date
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.06] text-espresso">
              OUR FUTURE TOGETHER
            </h2>
            <p className="font-display text-lg italic text-[#C91670]">
              &ldquo;Two hearts. One future. A thousand little dreams.&rdquo;
            </p>
            <p className="text-sm leading-relaxed text-muted-brown max-w-xl">
              Move through seven guided chapters together — from your dream home and favourite cities to everyday rituals and a letter to your future selves — and turn your answers into a keepsake Vision Board.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={() => void mutate("start")}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#C91670] px-6 py-3 text-sm font-semibold text-pure-white shadow-[0_12px_26px_-12px_rgba(201,22,112,0.75)] hover:bg-[#A6115B] disabled:opacity-60"
              >
                <span>Start Dreaming Together</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-brown">
                <Clock className="h-3.5 w-3.5 text-[#C91670]" />
                Estimated time: 15–25 minutes
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <EditorialPhoto
              src={HOME_TYPES[1].image}
              alt="Dream villa"
              className="h-36 sm:h-44 w-full rounded-2xl border border-sand"
            />
            <EditorialPhoto
              src={DREAM_CITIES[0].image}
              alt="Paris sunset"
              className="h-36 sm:h-44 w-full rounded-2xl border border-sand mt-4"
            />
            <EditorialPhoto
              src={TRAVEL_PLACES[0].image}
              alt="Amalfi coast"
              className="h-32 sm:h-36 w-full rounded-2xl border border-sand -mt-2"
            />
            <EditorialPhoto
              src={DREAM_CITIES[2].image}
              alt="Switzerland mountains"
              className="h-32 sm:h-36 w-full rounded-2xl border border-sand mt-2"
            />
          </div>
        </div>
      </div>
    );
  }

  // Vision Board View
  if (showVisionBoard) {
    return (
      <VisionBoardBuilder
        state={state}
        roomCode={multiplayer?.roomCode}
        onUpdateBoard={async (patch) => {
          await mutate("update_board", { patch });
        }}
        onReplay={async () => {
          setShowVisionBoard(false);
          await mutate("replay");
        }}
        onReturnToRoom={onReturnToRoom}
        onBackToChapters={() => setShowVisionBoard(false)}
      />
    );
  }

  if (!currentChapter) return null;

  const mySlot = state.viewerSlot;
  const partnerSlot: 0 | 1 = mySlot === 0 ? 1 : 0;
  const mySubmitted = currentChapter.submittedBy[mySlot];
  const partnerSubmitted = currentChapter.submittedBy[partnerSlot];
  const isWaitingForPartner = mySubmitted && !partnerSubmitted;
  const isRevealed = currentChapter.revealed;
  const isPrivatelySavedLetter =
    currentChapter.id === "future-letter" &&
    mySubmitted &&
    partnerSubmitted &&
    !isRevealed;

  const setAnswer = (key: string, val: unknown) => {
    setDraftAnswers((prev) => ({ ...prev, [key]: val }));
  };

  const toggleArrayAnswer = (key: string, item: string, max = 6) => {
    setDraftAnswers((prev) => {
      const current = Array.isArray(prev[key]) ? (prev[key] as string[]) : [];
      if (current.includes(item)) {
        return { ...prev, [key]: current.filter((x) => x !== item) };
      }
      if (current.length >= max) return prev;
      return { ...prev, [key]: [...current, item] };
    });
  };

  const moveRoutineItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= state.sharedDailyRoutine.length) return;
    const next = [...state.sharedDailyRoutine];
    [next[idx], next[target]] = [next[target], next[idx]];
    void mutate("add_shared_item", { kind: "routine", routine: next });
  };

  const completedCount = state.chapters.filter((c) => c.machineState === "completed").length;

  return (
    <div className="space-y-6">
      {/* Progress & Chapter Stepper */}
      <div className="rounded-3xl border border-sand bg-warm-ivory/75 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C91670]">
              Chapter {state.currentChapterIndex + 1} of {state.chapters.length}
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-medium text-espresso">
              {currentChapter.title}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-sand bg-pure-white px-3 py-1 text-[11px] font-semibold text-espresso">
              {completedCount}/{state.chapters.length} Completed
            </span>
            <button
              type="button"
              onClick={() => setShowVisionBoard(true)}
              className="rounded-full border border-[#E98AB8] bg-[#FDF5F8] px-3.5 py-1.5 text-xs font-semibold text-[#C91670] hover:bg-[#F5D5E5]/60"
            >
              View Vision Board
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {state.chapters.map((ch, idx) => {
            const active = idx === state.currentChapterIndex;
            const done = ch.machineState === "completed";
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => void mutate("navigate_chapter", { targetIndex: idx })}
                aria-label={`Go to chapter ${idx + 1}: ${ch.title}`}
                className={cn(
                  "h-2 rounded-full transition-all",
                  active
                    ? "bg-[#C91670]"
                    : done
                      ? "bg-[#E98AB8]"
                      : "bg-sand hover:bg-muted-brown/40"
                )}
              />
            );
          })}
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Main Chapter Body */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${currentChapter.id}-${isWaitingForPartner ? "wait" : isRevealed ? "rev" : "edit"}`}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.24 }}
          className="space-y-6"
        >
          {/* WAITING FOR PARTNER STATE */}
          {isWaitingForPartner && (
            <div className="rounded-[28px] border border-[#E98AB8]/70 bg-gradient-to-br from-[#FFFDF9] via-[#FDF5F8] to-[#F7F3ED] p-8 text-center space-y-4">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5D5E5] text-[#C91670]">
                <Lock className="h-6 w-6" />
              </span>
              <h4 className="font-display text-2xl font-medium text-espresso">
                Your dream is sealed. Waiting for {state.players[partnerSlot].name}...
              </h4>
              <p className="mx-auto max-w-md text-xs sm:text-sm text-muted-brown leading-relaxed">
                Both of your answers will reveal together as soon as {state.players[partnerSlot].name} submits this chapter. Neither of you can peek beforehand.
              </p>
            </div>
          )}

          {/* PRIVATE LETTER STATE (Saved privately by at least one partner) */}
          {isPrivatelySavedLetter && (
            <div className="rounded-[28px] border border-sand bg-warm-ivory p-8 text-center space-y-4">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5D5E5] text-[#C91670]">
                <Heart className="h-5 w-5" />
              </span>
              <h4 className="font-display text-2xl font-medium text-espresso">
                Letters Sealed Privately
              </h4>
              <p className="mx-auto max-w-md text-xs sm:text-sm text-muted-brown">
                One or both of you chose to keep this letter private for now. Your own words remain safely preserved.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  await mutate("complete_chapter", { chapterIndex: state.currentChapterIndex, advance: true });
                  setShowVisionBoard(true);
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#C91670] px-6 py-2.5 text-xs font-semibold text-pure-white hover:bg-[#A6115B]"
              >
                <span>Open Combined Vision Board</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* REVEAL & DISCUSSION STATE */}
          {isRevealed && (
            <div className="space-y-5">
              <div className="rounded-[28px] border border-[#E98AB8]/65 bg-gradient-to-br from-[#FFFDF9] via-[#FDF5F8] to-[#F7F3ED] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C91670]">
                      Chapter Reveal
                    </p>
                    <h4 className="font-display text-2xl font-medium text-espresso">
                      Here&apos;s what you both imagined
                    </h4>
                  </div>
                  {typeof currentChapter.matchPercentage === "number" && (
                    <div className="rounded-2xl border border-[#E98AB8] bg-pure-white px-4 py-2 text-center">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-brown">
                        In Sync
                      </p>
                      <p className="font-display text-2xl font-semibold text-[#C91670]">
                        {currentChapter.matchPercentage}%
                      </p>
                    </div>
                  )}
                </div>

                {currentChapter.sharedHighlights.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-espresso">Shared matches:</span>
                    {currentChapter.sharedHighlights.map((hl) => (
                      <span
                        key={hl}
                        className="inline-flex items-center gap-1 rounded-full bg-[#C91670] px-3 py-1 text-xs font-semibold text-pure-white"
                      >
                        <Check className="h-3 w-3" />
                        {hl}
                      </span>
                    ))}
                  </div>
                )}

                {/* Side-by-side comparison */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {[0, 1].map((slotIdx) => {
                    const sub = currentChapter.submissions[slotIdx];
                    const entries = sub
                      ? Object.entries(sub.answers).filter(([, v]) =>
                          Array.isArray(v) ? v.length > 0 : Boolean(String(v || "").trim())
                        )
                      : [];
                    return (
                      <div
                        key={slotIdx}
                        className="rounded-2xl border border-sand bg-pure-white p-4 space-y-2.5"
                      >
                        <p className="font-display text-base font-semibold text-[#C91670]">
                          {state.players[slotIdx].name}
                        </p>
                        <dl className="space-y-2 text-xs">
                          {entries.map(([k, v]) => (
                            <div key={k}>
                              <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-brown">
                                {k.replace(/([A-Z])/g, " $1")}
                              </dt>
                              <dd className="text-espresso">
                                {Array.isArray(v) ? v.join(", ") : String(v)}
                              </dd>
                            </div>
                          ))}
                          {sub?.customNote && (
                            <div className="pt-1 border-t border-sand/60">
                              <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-brown">
                                Note
                              </dt>
                              <dd className="italic text-espresso">&ldquo;{sub.customNote}&rdquo;</dd>
                            </div>
                          )}
                        </dl>
                      </div>
                    );
                  })}
                </div>

                {/* Discussion Prompt & Add to Board */}
                <div className="rounded-2xl border border-sand bg-pure-white p-4 space-y-3">
                  <p className="text-xs font-semibold text-espresso">
                    Talk about it: <span className="font-normal text-muted-brown">{currentChapter.discussionPrompt}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={discussionNoteInput}
                      onChange={(e) => setDiscussionNoteInput(e.target.value)}
                      placeholder="Add a shared dream or takeaway to your board..."
                      className="min-h-[40px] flex-1 rounded-full border border-sand bg-warm-ivory/60 px-4 py-2 text-xs text-espresso focus:outline-none focus:border-[#C91670]"
                    />
                    <button
                      type="button"
                      disabled={!discussionNoteInput.trim() || busy}
                      onClick={async () => {
                        const txt = discussionNoteInput.trim();
                        if (!txt) return;
                        setDiscussionNoteInput("");
                        await mutate("add_shared_item", {
                          kind: "chapter_note",
                          chapterIndex: state.currentChapterIndex,
                          text: txt,
                        });
                      }}
                      className="rounded-full border border-[#C91670] bg-[#FDF5F8] px-4 py-2 text-xs font-semibold text-[#C91670] hover:bg-[#F5D5E5]/60 disabled:opacity-50"
                    >
                      Add to Shared Board
                    </button>
                  </div>
                  {currentChapter.sharedCustomNotes.length > 0 && (
                    <ul className="space-y-1 text-xs text-espresso">
                      {currentChapter.sharedCustomNotes.map((n, i) => (
                        <li key={i} className="flex items-center gap-1.5">
                          <Heart className="h-3 w-3 text-[#C91670] fill-current" />
                          <span>{n}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      const isLast = state.currentChapterIndex === state.chapters.length - 1;
                      await mutate("complete_chapter", {
                        chapterIndex: state.currentChapterIndex,
                        advance: true,
                      });
                      if (isLast) setShowVisionBoard(true);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#C91670] px-6 py-2.5 text-xs font-semibold text-pure-white hover:bg-[#A6115B]"
                  >
                    <span>
                      {state.currentChapterIndex === state.chapters.length - 1
                        ? "Build Our Vision Board"
                        : "Complete Chapter & Continue"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* CHOOSING STATE (Chapter Forms) */}
          {!isWaitingForPartner && !isRevealed && !isPrivatelySavedLetter && (
            <div className="space-y-6">
              {/* CHAPTER 1: OUR DREAM HOME */}
              {currentChapter.id === "dream-home" && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-espresso">
                      Home Type
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {HOME_TYPES.map((opt) => {
                        const selected = draftAnswers.homeType === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setAnswer("homeType", opt.id)}
                            className={cn(
                              "group overflow-hidden rounded-2xl border text-left transition",
                              selected
                                ? "border-[#C91670] ring-2 ring-[#C91670]/25 bg-[#FDF5F8]"
                                : "border-sand bg-pure-white hover:border-[#E98AB8]"
                            )}
                          >
                            <EditorialPhoto src={opt.image} alt={opt.label} className="h-28 w-full" />
                            <div className="p-3">
                              <p className="font-display text-sm font-semibold text-espresso flex items-center justify-between">
                                <span>{opt.label}</span>
                                {selected && <Home className="h-3.5 w-3.5 text-[#C91670]" />}
                              </p>
                              <p className="text-[11px] text-muted-brown">{opt.subtitle}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-espresso">
                      Interior Style
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {INTERIOR_STYLES.map((style) => (
                        <button
                          key={style}
                          type="button"
                          onClick={() => setAnswer("interior", style)}
                          className={cn(
                            "rounded-full px-4 py-2 text-xs font-semibold transition",
                            draftAnswers.interior === style
                              ? "bg-[#C91670] text-pure-white"
                              : "border border-sand bg-warm-ivory/60 text-espresso hover:border-[#C91670]"
                          )}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-espresso">
                      Special Spaces (Pick any)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {SPECIAL_SPACES.map((space) => {
                        const active =
                          Array.isArray(draftAnswers.specialSpaces) &&
                          (draftAnswers.specialSpaces as string[]).includes(space);
                        return (
                          <button
                            key={space}
                            type="button"
                            onClick={() => toggleArrayAnswer("specialSpaces", space, 6)}
                            className={cn(
                              "rounded-full px-4 py-2 text-xs font-semibold transition",
                              active
                                ? "bg-espresso text-warm-ivory"
                                : "border border-sand bg-pure-white text-espresso hover:border-[#C91670]"
                            )}
                          >
                            {space}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {(Object.keys(HOME_DETAIL_OPTIONS) as Array<keyof typeof HOME_DETAIL_OPTIONS>).map(
                      (field) => (
                        <div key={field} className="space-y-1.5">
                          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-brown capitalize">
                            {field === "bedroom" ? "Dream bedroom" : `${field} style`}
                          </label>
                          <select
                            value={String(draftAnswers[field] || "")}
                            onChange={(e) => setAnswer(field, e.target.value)}
                            className="w-full rounded-2xl border border-sand bg-pure-white px-3.5 py-2.5 text-xs text-espresso focus:outline-none focus:border-[#C91670]"
                          >
                            <option value="">Choose...</option>
                            {HOME_DETAIL_OPTIONS[field].map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* CHAPTER 2: OUR DREAM CITY */}
              {currentChapter.id === "dream-city" && (
                <div className="space-y-5">
                  {/* Interactive Lightweight SVG Pin Map */}
                  <div className="rounded-3xl border border-sand bg-[#FFFDF9] p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-espresso inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#C91670]" />
                        Dream Destination Map
                      </span>
                      <span className="text-[11px] text-muted-brown">
                        Click pins or cards below
                      </span>
                    </div>
                    <svg
                      viewBox="0 0 100 52"
                      role="img"
                      aria-label="Interactive dream destinations map"
                      className="w-full h-36 sm:h-44 rounded-2xl border border-sand/60 bg-gradient-to-b from-[#F7F3ED] to-[#F3ECE3]"
                    >
                      <path
                        d="M8,18 Q18,10 30,16 T44,24 Q35,36 22,38 T10,28 Z M44,14 Q58,10 74,16 T90,26 Q84,42 66,40 T48,30 Z"
                        fill="#EAE0D5"
                        stroke="#D8C9BA"
                        strokeWidth="0.4"
                      />
                      {DREAM_CITIES.map((city) => {
                        const [cx, cy] = city.coords || [50, 26];
                        const selected =
                          Array.isArray(draftAnswers.destinations) &&
                          (draftAnswers.destinations as string[]).includes(city.id);
                        return (
                          <g
                            key={city.id}
                            className="cursor-pointer"
                            onClick={() => toggleArrayAnswer("destinations", city.id, 5)}
                          >
                            <circle
                              cx={cx}
                              cy={cy}
                              r={selected ? 2.6 : 1.7}
                              fill={selected ? "#C91670" : "#7D6A5E"}
                            />
                            <text
                              x={cx}
                              y={cy - 3}
                              textAnchor="middle"
                              fontSize="2.7"
                              fill={selected ? "#C91670" : "#5C4D45"}
                              fontWeight={selected ? "700" : "500"}
                            >
                              {city.label === "A peaceful countryside" ? "Countryside" : city.label}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {DREAM_CITIES.map((city) => {
                      const selected =
                        Array.isArray(draftAnswers.destinations) &&
                        (draftAnswers.destinations as string[]).includes(city.id);
                      return (
                        <button
                          key={city.id}
                          type="button"
                          onClick={() => toggleArrayAnswer("destinations", city.id, 5)}
                          className={cn(
                            "overflow-hidden rounded-2xl border text-left transition",
                            selected
                              ? "border-[#C91670] ring-2 ring-[#C91670]/25 bg-[#FDF5F8]"
                              : "border-sand bg-pure-white hover:border-[#E98AB8]"
                          )}
                        >
                          <EditorialPhoto src={city.image} alt={city.label} className="h-28 w-full" />
                          <div className="p-3">
                            <p className="font-display text-sm font-semibold text-espresso">
                              {city.label}
                            </p>
                            <p className="text-[11px] text-muted-brown">{city.subtitle}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={String(draftAnswers.customDestination || "")}
                      onChange={(e) => setAnswer("customDestination", e.target.value)}
                      placeholder="Custom destination (e.g. Kyoto, Lisbon, Udaipur)..."
                      className="rounded-2xl border border-sand bg-pure-white px-4 py-2.5 text-xs text-espresso focus:outline-none focus:border-[#C91670]"
                    />
                    <input
                      type="text"
                      value={String(draftAnswers.personalNote || "")}
                      onChange={(e) => setAnswer("personalNote", e.target.value)}
                      placeholder="Why does this city call to you?"
                      className="rounded-2xl border border-sand bg-pure-white px-4 py-2.5 text-xs text-espresso focus:outline-none focus:border-[#C91670]"
                    />
                  </div>
                </div>
              )}

              {/* CHAPTER 3: LET'S TRAVEL TOGETHER */}
              {currentChapter.id === "travel-together" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                      { key: "vibe", label: "Beach or Mountains?", opts: ["Beach", "Mountains", "Both equally"] },
                      { key: "style", label: "Luxury Resort or Backpacking?", opts: ["Luxury resort", "Backpacking", "Boutique stays"] },
                      { key: "transport", label: "Road Trip or Flight?", opts: ["Road trip", "Flight", "Scenic train"] },
                    ].map((q) => (
                      <div key={q.key} className="rounded-2xl border border-sand bg-warm-ivory/60 p-4 space-y-2">
                        <p className="text-xs font-semibold text-espresso">{q.label}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {q.opts.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setAnswer(q.key, opt)}
                              className={cn(
                                "rounded-full px-3 py-1.5 text-[11px] font-semibold transition",
                                draftAnswers[q.key] === opt
                                  ? "bg-[#C91670] text-pure-white"
                                  : "border border-sand bg-pure-white text-espresso"
                              )}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={String(draftAnswers.firstTrip || "")}
                      onChange={(e) => setAnswer("firstTrip", e.target.value)}
                      placeholder="Our first international trip together..."
                      className="rounded-2xl border border-sand bg-pure-white px-4 py-2.5 text-xs text-espresso focus:outline-none focus:border-[#C91670]"
                    />
                    <input
                      type="text"
                      value={String(draftAnswers.dreamCountries || "")}
                      onChange={(e) => setAnswer("dreamCountries", e.target.value)}
                      placeholder="Dream countries (e.g. Italy, Japan, Norway)..."
                      className="rounded-2xl border border-sand bg-pure-white px-4 py-2.5 text-xs text-espresso focus:outline-none focus:border-[#C91670]"
                    />
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-espresso">
                      Pick up to 5 Places to Visit Together
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {TRAVEL_PLACES.map((place) => {
                        const selected =
                          Array.isArray(draftAnswers.fivePlaces) &&
                          (draftAnswers.fivePlaces as string[]).includes(place.id);
                        return (
                          <button
                            key={place.id}
                            type="button"
                            onClick={() => toggleArrayAnswer("fivePlaces", place.id, 5)}
                            className={cn(
                              "overflow-hidden rounded-2xl border text-left transition",
                              selected
                                ? "border-[#C91670] ring-2 ring-[#C91670]/25 bg-[#FDF5F8]"
                                : "border-sand bg-pure-white hover:border-[#E98AB8]"
                            )}
                          >
                            <EditorialPhoto src={place.image} alt={place.label} className="h-24 w-full" />
                            <div className="p-3">
                              <p className="font-display text-sm font-semibold text-espresso flex items-center justify-between">
                                <span>{place.label}</span>
                                {selected && <Compass className="h-3.5 w-3.5 text-[#C91670]" />}
                              </p>
                              <p className="text-[11px] text-muted-brown">{place.subtitle}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <input
                    type="text"
                    value={String(draftAnswers.customDestination || "")}
                    onChange={(e) => setAnswer("customDestination", e.target.value)}
                    placeholder="Add a custom bucket-list destination..."
                    className="w-full rounded-2xl border border-sand bg-pure-white px-4 py-2.5 text-xs text-espresso focus:outline-none focus:border-[#C91670]"
                  />
                </div>
              )}

              {/* CHAPTER 4: OUR EVERYDAY LIFE */}
              {currentChapter.id === "everyday-life" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {EVERYDAY_SCENARIOS.map((sc) => (
                      <div key={sc.key} className="rounded-2xl border border-sand bg-warm-ivory/60 p-4 space-y-2.5">
                        <p className="font-display text-base font-medium text-espresso">
                          {sc.question}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {sc.options.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setAnswer(sc.key, opt)}
                              className={cn(
                                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                                draftAnswers[sc.key] === opt
                                  ? "bg-[#C91670] text-pure-white"
                                  : "border border-sand bg-pure-white text-espresso hover:border-[#C91670]"
                              )}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Shared Daily Routine Builder */}
                  <div className="rounded-3xl border border-sand bg-pure-white p-4 sm:p-5 space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#C91670]">
                      Shared Daily Routine Order
                    </p>
                    <div className="space-y-2">
                      {state.sharedDailyRoutine.map((item, idx) => (
                        <div
                          key={`${item}-${idx}`}
                          className="flex items-center justify-between gap-2 rounded-2xl border border-sand bg-warm-ivory/50 px-4 py-2.5 text-xs text-espresso"
                        >
                          <span>
                            <strong className="text-[#C91670] mr-2">0{idx + 1}</strong>
                            {item}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveRoutineItem(idx, -1)}
                              aria-label={`Move ${item} earlier`}
                              className="rounded-md p-1 text-muted-brown hover:bg-pure-white hover:text-espresso"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveRoutineItem(idx, 1)}
                              aria-label={`Move ${item} later`}
                              className="rounded-md p-1 text-muted-brown hover:bg-pure-white hover:text-espresso"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* CHAPTER 5: OUR LITTLE ADVENTURES */}
              {currentChapter.id === "little-adventures" && (
                <div className="space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-espresso">
                    Select up to 5 favourite adventures ({Array.isArray(draftAnswers.favorites) ? (draftAnswers.favorites as string[]).length : 0}/5)
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {LITTLE_ADVENTURES.map((adv) => {
                      const active =
                        Array.isArray(draftAnswers.favorites) &&
                        (draftAnswers.favorites as string[]).includes(adv);
                      return (
                        <button
                          key={adv}
                          type="button"
                          onClick={() => toggleArrayAnswer("favorites", adv, 5)}
                          className={cn(
                            "flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-xs font-semibold transition",
                            active
                              ? "border-[#C91670] bg-[#FDF5F8] text-[#C91670]"
                              : "border-sand bg-pure-white text-espresso hover:border-[#E98AB8]"
                          )}
                        >
                          <span>{adv}</span>
                          {active && <Check className="h-4 w-4 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={String(draftAnswers.customAdventure || "")}
                    onChange={(e) => setAnswer("customAdventure", e.target.value)}
                    placeholder="Add one custom little adventure of your own..."
                    className="w-full rounded-2xl border border-sand bg-pure-white px-4 py-2.5 text-xs text-espresso focus:outline-none focus:border-[#C91670]"
                  />
                </div>
              )}

              {/* CHAPTER 6: OUR FUTURE GOALS */}
              {currentChapter.id === "future-goals" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {FUTURE_GOAL_PROMPTS.map((p) => (
                      <div key={p.key} className="space-y-1.5">
                        <label className="text-xs font-semibold text-espresso">{p.label}</label>
                        <textarea
                          rows={2}
                          value={String(draftAnswers[p.key] || "")}
                          onChange={(e) => setAnswer(p.key, e.target.value)}
                          placeholder={p.placeholder}
                          className="w-full rounded-2xl border border-sand bg-pure-white px-3.5 py-2.5 text-xs text-espresso focus:outline-none focus:border-[#C91670]"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Shared Goals Section */}
                  <div className="rounded-3xl border border-[#E98AB8]/55 bg-[#FDF5F8]/60 p-4 sm:p-5 space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#C91670]">
                      Shared Goals List (Visible to Both)
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={sharedGoalInput}
                        onChange={(e) => setSharedGoalInput(e.target.value)}
                        placeholder="Add a shared goal together..."
                        className="flex-1 rounded-full border border-sand bg-pure-white px-4 py-2 text-xs text-espresso focus:outline-none focus:border-[#C91670]"
                      />
                      <button
                        type="button"
                        disabled={!sharedGoalInput.trim() || busy}
                        onClick={async () => {
                          const txt = sharedGoalInput.trim();
                          if (!txt) return;
                          setSharedGoalInput("");
                          await mutate("add_shared_item", { kind: "goal", text: txt });
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-[#C91670] px-4 py-2 text-xs font-semibold text-pure-white disabled:opacity-50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                    {state.sharedGoals.length > 0 && (
                      <ul className="space-y-1.5 text-xs text-espresso">
                        {state.sharedGoals.map((g) => (
                          <li key={g.id} className="flex items-center gap-2">
                            <Heart className="h-3 w-3 text-[#C91670] fill-current" />
                            <span>{g.text}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {/* CHAPTER 7: A LETTER TO OUR FUTURE SELVES */}
              {currentChapter.id === "future-letter" && (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-sand bg-warm-ivory/75 p-4 text-xs text-muted-brown">
                    Write privately in your own heart. Your letter stays completely hidden until both of you submit and consent to reveal.
                  </div>

                  <div className="space-y-3">
                    {LETTER_PROMPTS.map((p) => (
                      <div key={p.key} className="space-y-1.5">
                        <label className="font-display text-sm font-medium text-espresso">
                          {p.label}
                        </label>
                        <textarea
                          rows={2}
                          value={String(draftAnswers[p.key] || "")}
                          onChange={(e) => setAnswer(p.key, e.target.value)}
                          placeholder={p.placeholder}
                          className="w-full rounded-2xl border border-sand bg-pure-white px-4 py-2.5 text-xs text-espresso focus:outline-none focus:border-[#C91670]"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-espresso">
                      After both of us write:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: "reveal_now", label: "Reveal now" },
                        { id: "save_privately", label: "Save privately" },
                        { id: "save_shared_memory", label: "Save a shared copy to Memories" },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setAnswer("revealPreference", opt.id)}
                          className={cn(
                            "rounded-full px-4 py-2 text-xs font-semibold transition",
                            (draftAnswers.revealPreference || "reveal_now") === opt.id
                              ? "bg-[#C91670] text-pure-white"
                              : "border border-sand bg-pure-white text-espresso hover:border-[#C91670]"
                          )}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Custom Chapter Note + Submit */}
              <div className="rounded-3xl border border-sand bg-warm-ivory/60 p-4 sm:p-5 space-y-3">
                <input
                  type="text"
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder="Optional personal note for this chapter..."
                  className="w-full rounded-2xl border border-sand bg-pure-white px-4 py-2.5 text-xs text-espresso focus:outline-none focus:border-[#C91670]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={state.currentChapterIndex === 0 || busy}
                      onClick={() =>
                        void mutate("navigate_chapter", {
                          targetIndex: Math.max(0, state.currentChapterIndex - 1),
                        })
                      }
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-sand bg-pure-white px-4 py-2 text-xs font-semibold text-espresso disabled:opacity-45"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Previous</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        if (state.currentChapterIndex < state.chapters.length - 1) {
                          void mutate("navigate_chapter", {
                            targetIndex: state.currentChapterIndex + 1,
                            skipCurrent: true,
                          });
                        } else {
                          void mutate("finish").then(() => setShowVisionBoard(true));
                        }
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-sand bg-pure-white px-4 py-2 text-xs font-semibold text-muted-brown hover:text-espresso"
                    >
                      <SkipForward className="h-3.5 w-3.5" />
                      <span>Skip Chapter</span>
                    </button>

                    {onReturnToRoom && (
                      <button
                        type="button"
                        onClick={onReturnToRoom}
                        className="inline-flex min-h-[40px] items-center rounded-full border border-sand bg-pure-white px-4 py-2 text-xs font-semibold text-muted-brown hover:text-espresso"
                      >
                        Resume Later
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void mutate("submit_chapter", {
                        chapterIndex: state.currentChapterIndex,
                        answers: draftAnswers,
                        customNote: draftNote,
                      })
                    }
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#C91670] px-6 py-2.5 text-xs font-semibold text-pure-white hover:bg-[#A6115B] disabled:opacity-60"
                  >
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Heart className="h-4 w-4 fill-current" />
                    )}
                    <span>Lock In My Choices</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
