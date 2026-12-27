"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookmarkCheck,
  Check,
  Download,
  EyeOff,
  FileText,
  Heart,
  ImagePlus,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthContext";
import { useRoomSession } from "@/components/room/RoomSessionContext";
import { apiFetch, parseApiJson } from "@/lib/apiClient";
import { cn } from "@/lib/utils";
import type {
  OurFutureChapterId,
  ProjectedOurFutureState,
  VisionBoardTemplate,
} from "@/data/ourFutureData";

interface VisionBoardBuilderProps {
  state: ProjectedOurFutureState;
  roomCode?: string;
  onUpdateBoard: (patch: Partial<ProjectedOurFutureState["visionBoard"]>) => Promise<void>;
  onReplay: () => Promise<void>;
  onReturnToRoom?: () => void;
  onBackToChapters: () => void;
}

interface BoardCardData {
  id: OurFutureChapterId;
  category: string;
  title: string;
  lines: string[];
}

function str(val: unknown): string {
  return typeof val === "string" ? val.trim() : "";
}

function arr(val: unknown): string[] {
  return Array.isArray(val) ? val.map((v) => String(v)).filter(Boolean) : [];
}

function buildCardsFromState(state: ProjectedOurFutureState): BoardCardData[] {
  const byId = new Map(state.chapters.map((c) => [c.id, c]));

  const home = byId.get("dream-home");
  const homeA = home?.submissions[0]?.answers || {};
  const homeB = home?.submissions[1]?.answers || {};
  const homeLines = [
    [str(homeA.homeType), str(homeB.homeType)].filter(Boolean).join(" & ") || "A space built for two",
    [str(homeA.interior), str(homeB.interior)].filter(Boolean).join(" · "),
    Array.from(new Set([...arr(homeA.specialSpaces), ...arr(homeB.specialSpaces)])).slice(0, 4).join(", "),
    str(homeA.view) || str(homeB.view) ? `View: ${[str(homeA.view), str(homeB.view)].filter(Boolean).join(" / ")}` : "",
  ].filter(Boolean);

  const city = byId.get("dream-city");
  const cityA = city?.submissions[0]?.answers || {};
  const cityB = city?.submissions[1]?.answers || {};
  const cities = Array.from(new Set([...arr(cityA.destinations), ...arr(cityB.destinations), str(cityA.customDestination), str(cityB.customDestination)].filter(Boolean)));
  const cityLines = [
    cities.length ? cities.join(" · ") : "Our favourite corner of the world",
    str(cityA.personalNote) || str(cityB.personalNote),
  ].filter(Boolean);

  const travel = byId.get("travel-together");
  const trA = travel?.submissions[0]?.answers || {};
  const trB = travel?.submissions[1]?.answers || {};
  const places = Array.from(new Set([...arr(trA.fivePlaces), ...arr(trB.fivePlaces), str(trA.customDestination), str(trB.customDestination)].filter(Boolean)));
  const travelLines = [
    str(trA.firstTrip) || str(trB.firstTrip) ? `First trip: ${str(trA.firstTrip) || str(trB.firstTrip)}` : "",
    places.length ? places.slice(0, 5).join(" · ") : "Passports ready together",
    [str(trA.vibe), str(trB.vibe)].filter(Boolean).join(" & "),
  ].filter(Boolean);

  const life = byId.get("everyday-life");
  const lfA = life?.submissions[0]?.answers || {};
  const lfB = life?.submissions[1]?.answers || {};
  const lifeLines = [
    life?.sharedHighlights.length ? `In sync on: ${life.sharedHighlights.slice(0, 3).join(", ")}` : "",
    state.sharedDailyRoutine.length ? `Routine: ${state.sharedDailyRoutine.slice(0, 3).join(" → ")}` : "",
    [str(lfA.pet), str(lfB.pet)].filter(Boolean).length ? `Pets: ${Array.from(new Set([str(lfA.pet), str(lfB.pet)].filter(Boolean))).join(" / ")}` : "",
  ].filter(Boolean);

  const adv = byId.get("little-adventures");
  const avA = adv?.submissions[0]?.answers || {};
  const avB = adv?.submissions[1]?.answers || {};
  const adventures = Array.from(new Set([...arr(avA.favorites), ...arr(avB.favorites), str(avA.customAdventure), str(avB.customAdventure)].filter(Boolean)));
  const advLines = adventures.length ? adventures.slice(0, 5) : ["Sunrises, road trips & midnight picnics"];

  const goals = byId.get("future-goals");
  const glA = goals?.submissions[0]?.answers || {};
  const glB = goals?.submissions[1]?.answers || {};
  const goalLines = [
    ...state.sharedGoals.map((g) => `• ${g.text}`),
    str(glA.promise) ? `Promise: ${str(glA.promise)}` : "",
    str(glB.promise) ? `Promise: ${str(glB.promise)}` : "",
  ].filter(Boolean).slice(0, 5);

  const letter = byId.get("future-letter");
  const letterRevealed = Boolean(letter?.revealed);
  const ltA = letterRevealed ? letter?.submissions[0]?.answers || {} : {};
  const ltB = letterRevealed ? letter?.submissions[1]?.answers || {} : {};
  const letterLines = letterRevealed
    ? [
        str(ltA.biggestDream) ? `${state.players[0].name}: "${str(ltA.biggestDream)}"` : "",
        str(ltB.biggestDream) ? `${state.players[1].name}: "${str(ltB.biggestDream)}"` : "",
        str(ltA.neverStop) || str(ltB.neverStop) ? `Never stop: ${str(ltA.neverStop) || str(ltB.neverStop)}` : "",
      ].filter(Boolean)
    : ["Kept private in your hearts until both choose to reveal."];

  const all: BoardCardData[] = [
    { id: "dream-home", category: "01 · Our Dream Home", title: "Home Sanctuary", lines: homeLines },
    { id: "dream-city", category: "02 · Our Dream City", title: "Where We Wake Up", lines: cityLines },
    { id: "travel-together", category: "03 · Travel Bucket List", title: "Places to See", lines: travelLines },
    { id: "everyday-life", category: "04 · Everyday Life", title: "Daily Rituals", lines: lifeLines },
    { id: "little-adventures", category: "05 · Little Adventures", title: "Shared Bucket List", lines: advLines },
    { id: "future-goals", category: "06 · Future Goals", title: "Promises & Milestones", lines: goalLines.length ? goalLines : ["Growing side by side"] },
    { id: "future-letter", category: "07 · Future Letters", title: "To Our Future Selves", lines: letterLines },
  ];

  const orderMap = new Map(state.visionBoard.cardOrder.map((id, idx) => [id, idx]));
  return all.sort((a, b) => (orderMap.get(a.id) ?? 99) - (orderMap.get(b.id) ?? 99));
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function VisionBoardBuilder({
  state,
  roomCode,
  onUpdateBoard,
  onReplay,
  onReturnToRoom,
  onBackToChapters,
}: VisionBoardBuilderProps) {
  const { user } = useAuth();
  const { session: roomSession } = useRoomSession();
  const [titleDraft, setTitleDraft] = useState(state.visionBoard.customTitle || "Our Future Together");
  const [noteDraft, setNoteDraft] = useState(state.visionBoard.customLoveNote || "");
  const [savingMemory, setSavingMemory] = useState(false);
  const [memorySaved, setMemorySaved] = useState(false);
  const [memoryError, setMemoryError] = useState<string | null>(null);
  const [downloadingPng, setDownloadingPng] = useState(false);

  const orderedCards = useMemo(() => buildCardsFromState(state), [state]);
  const hiddenSet = useMemo(() => new Set(state.visionBoard.hiddenCardIds), [state.visionBoard.hiddenCardIds]);
  const visibleCards = useMemo(() => orderedCards.filter((c) => !hiddenSet.has(c.id)), [orderedCards, hiddenSet]);

  const moveCard = async (id: OurFutureChapterId, dir: -1 | 1) => {
    const order = orderedCards.map((c) => c.id);
    const idx = order.indexOf(id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= order.length) return;
    const next = [...order];
    [next[idx], next[target]] = [next[target], next[idx]];
    await onUpdateBoard({ cardOrder: next });
  };

  const toggleHideCard = async (id: OurFutureChapterId) => {
    const next = hiddenSet.has(id)
      ? state.visionBoard.hiddenCardIds.filter((x) => x !== id)
      : [...state.visionBoard.hiddenCardIds, id];
    await onUpdateBoard({ hiddenCardIds: next });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl.startsWith("data:image/")) return;
      const nextPhotos = [
        ...state.visionBoard.customPhotos.slice(0, 3),
        { id: `ph-${Date.now()}`, url: dataUrl, caption: file.name.replace(/\.[^.]+$/, "").slice(0, 40) },
      ];
      await onUpdateBoard({ customPhotos: nextPhotos });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleDownloadPng = async () => {
    setDownloadingPng(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1600;
      canvas.height = 1120;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Background
      ctx.fillStyle = state.visionBoard.template === "minimal" ? "#FFFFFF" : "#F7F3ED";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle border frame
      ctx.strokeStyle = "#E5D8CA";
      ctx.lineWidth = 3;
      ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

      // Header
      ctx.fillStyle = "#C91670";
      ctx.font = "600 18px sans-serif";
      ctx.fillText("NEARLI · OUR FUTURE TOGETHER", 76, 94);

      ctx.fillStyle = "#302823";
      ctx.font = "600 44px Georgia, serif";
      ctx.fillText(titleDraft || "Our Future Together", 76, 150);

      ctx.fillStyle = "#6F5F56";
      ctx.font = "400 22px sans-serif";
      ctx.fillText(
        `${state.players[0].name} & ${state.players[1].name} · ${new Date().toLocaleDateString()}`,
        76,
        190
      );

      // Cards grid (3 columns)
      const cols = 3;
      const gap = 24;
      const startX = 76;
      const startY = 230;
      const cardW = (canvas.width - 152 - gap * (cols - 1)) / cols;
      const cardH = 240;

      visibleCards.slice(0, 6).forEach((card, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = startX + col * (cardW + gap);
        const y = startY + row * (cardH + gap);

        ctx.fillStyle = "#FFFDF9";
        ctx.fillRect(x, y, cardW, cardH);
        ctx.strokeStyle = state.visionBoard.template === "polaroid" ? "#E98AB8" : "#E2D5C8";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, cardW, cardH);

        ctx.fillStyle = "#C91670";
        ctx.font = "600 14px sans-serif";
        ctx.fillText(card.category.toUpperCase(), x + 22, y + 36);

        ctx.fillStyle = "#302823";
        ctx.font = "600 24px Georgia, serif";
        ctx.fillText(card.title, x + 22, y + 70);

        ctx.fillStyle = "#5C4D45";
        ctx.font = "400 16px sans-serif";
        let ly = y + 105;
        for (const rawLine of card.lines.slice(0, 4)) {
          for (const wrapped of wrapText(ctx, rawLine, cardW - 44).slice(0, 2)) {
            if (ly < y + cardH - 20) {
              ctx.fillText(wrapped, x + 22, ly);
              ly += 22;
            }
          }
        }
      });

      // Bottom Love Note & 7th Card strip
      const bottomY = startY + 2 * (cardH + gap) + 14;
      ctx.fillStyle = "#FDF5F8";
      ctx.fillRect(76, bottomY, canvas.width - 152, 220);
      ctx.strokeStyle = "#E98AB8";
      ctx.strokeRect(76, bottomY, canvas.width - 152, 220);

      ctx.fillStyle = "#C91670";
      ctx.font = "600 15px sans-serif";
      ctx.fillText("SHARED LOVE NOTE & PROMISES", 102, bottomY + 40);

      ctx.fillStyle = "#302823";
      ctx.font = "italic 22px Georgia, serif";
      const noteText =
        noteDraft.trim() ||
        "Two hearts. One future. A thousand little dreams — saved together on NEARLI.";
      let ny = bottomY + 84;
      for (const line of wrapText(ctx, noteText, canvas.width - 204).slice(0, 3)) {
        ctx.fillText(line, 102, ny);
        ny += 32;
      }

      const link = document.createElement("a");
      link.download = "nearli-our-future-vision-board.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setDownloadingPng(false);
    }
  };

  const handleSaveToMemories = async () => {
    if (!user) {
      setMemoryError("Please sign in to save this Vision Board permanently to your NEARLI Memories.");
      return;
    }
    setSavingMemory(true);
    setMemoryError(null);
    try {
      const revealedChapters = state.chapters
        .filter((c) => c.revealed)
        .map((c) => ({
          id: c.id,
          title: c.title,
          matchPercentage: c.matchPercentage,
          sharedHighlights: c.sharedHighlights,
          sharedCustomNotes: c.sharedCustomNotes,
        }));

      const summaryNote = [
        noteDraft.trim(),
        state.sharedGoals.length
          ? `Shared Goals: ${state.sharedGoals.map((g) => g.text).join("; ")}`
          : "",
        `${state.players[0].name} & ${state.players[1].name} completed Our Future Together.`,
      ]
        .filter(Boolean)
        .join("\n\n");

      const res = await apiFetch("/api/memories", {
        method: "POST",
        body: JSON.stringify({
          type: "scrapbook",
          title: (titleDraft || "Our Future Together").slice(0, 120),
          note: summaryNote.slice(0, 4000),
          tags: ["our-future-together", "vision-board"],
          roomCode: roomCode || roomSession?.code,
          token: roomSession?.inviteToken,
          memberId: roomSession?.memberId,
          meta: {
            experience: "our-future-together",
            roomCode: roomCode || null,
            players: state.players.map((p) => p.name),
            template: state.visionBoard.template,
            sharedGoals: state.sharedGoals,
            sharedDailyRoutine: state.sharedDailyRoutine,
            chapters: revealedChapters,
            completedAt: state.completedAt || Date.now(),
          },
        }),
      });
      const { data } = await parseApiJson<{ error?: string }>(res);
      if (!res.ok) {
        setMemoryError(data?.error || "Could not save memory. Please try again.");
        return;
      }
      setMemorySaved(true);
      window.dispatchEvent(new CustomEvent("nearli:love-meter-refresh"));
    } catch {
      setMemoryError("Network issue while saving to Memories.");
    } finally {
      setSavingMemory(false);
    }
  };

  const template = state.visionBoard.template;

  return (
    <div className="space-y-6">
      {/* Completion Banner */}
      <div className="rounded-[28px] border border-[#E98AB8]/65 bg-gradient-to-br from-[#FFFDF9] via-[#FDF5F8] to-[#F7F3ED] p-6 sm:p-8 text-center space-y-3 print:hidden">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C91670] text-pure-white">
          <Sparkles className="h-5 w-5" />
        </span>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C91670]">
          Vision Board Complete
        </p>
        <h2 className="font-display text-2xl sm:text-4xl font-medium tracking-[-0.025em] text-espresso">
          Our future, captured in one little memory.
        </h2>
        <p className="mx-auto max-w-xl text-sm text-muted-brown">
          Customize your board template, rearrange cards, add a love note or photo, and keep it forever.
        </p>
      </div>

      {/* Board Customization Toolbar */}
      <div className="rounded-3xl border border-sand bg-warm-ivory/70 p-4 sm:p-5 space-y-4 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-espresso mr-1">Template:</span>
            {(
              [
                { id: "editorial", label: "Editorial Ivory" },
                { id: "polaroid", label: "Polaroid Scrapbook" },
                { id: "minimal", label: "Minimal Swiss" },
              ] as Array<{ id: VisionBoardTemplate; label: string }>
            ).map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => void onUpdateBoard({ template: tpl.id })}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                  template === tpl.id
                    ? "bg-[#C91670] text-pure-white"
                    : "border border-sand bg-pure-white text-espresso hover:border-[#C91670]"
                )}
              >
                {tpl.label}
              </button>
            ))}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-sand bg-pure-white px-4 py-1.5 text-xs font-semibold text-espresso hover:border-[#C91670]">
            <ImagePlus className="h-3.5 w-3.5 text-[#C91670]" />
            <span>Add Photo</span>
            <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={() => void onUpdateBoard({ customTitle: titleDraft })}
            placeholder="Board title..."
            aria-label="Vision board title"
            className="rounded-2xl border border-sand bg-pure-white px-4 py-2.5 text-xs text-espresso focus:outline-none focus:border-[#C91670]"
          />
          <input
            type="text"
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            onBlur={() => void onUpdateBoard({ customLoveNote: noteDraft })}
            placeholder="Add a custom love note to the bottom of your board..."
            aria-label="Custom love note"
            className="rounded-2xl border border-sand bg-pure-white px-4 py-2.5 text-xs text-espresso focus:outline-none focus:border-[#C91670]"
          />
        </div>

        {state.visionBoard.hiddenCardIds.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-brown">
            <span>Hidden cards:</span>
            {state.visionBoard.hiddenCardIds.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => void toggleHideCard(id as OurFutureChapterId)}
                className="rounded-full border border-sand bg-pure-white px-3 py-1 text-[11px] font-medium text-espresso hover:border-[#C91670]"
              >
                + Restore {id.replace(/-/g, " ")}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Rendered Editorial Vision Board */}
      <div
        className={cn(
          "rounded-[32px] border p-6 sm:p-8 space-y-6 transition-all",
          template === "minimal"
            ? "border-stone-200 bg-pure-white"
            : template === "polaroid"
              ? "border-[#E98AB8]/55 bg-[#FBF6F1]"
              : "border-sand bg-[#F7F3ED]"
        )}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-sand/80 pb-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C91670]">
              NEARLI · Our Future Together
            </p>
            <h3 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-espresso mt-1">
              {titleDraft || "Our Future Together"}
            </h3>
          </div>
          <p className="text-xs font-medium text-muted-brown">
            {state.players[0].name} &amp; {state.players[1].name}
          </p>
        </div>

        {/* Cards Collage */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCards.map((card, idx) => (
            <article
              key={card.id}
              className={cn(
                "group relative flex flex-col justify-between rounded-2xl border p-5 transition",
                template === "polaroid"
                  ? idx % 2 === 0
                    ? "border-[#E98AB8]/50 bg-pure-white shadow-sm sm:-rotate-[0.6deg]"
                    : "border-sand bg-pure-white shadow-sm sm:rotate-[0.6deg]"
                  : "border-sand bg-[#FFFDF9]"
              )}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C91670]">
                    {card.category}
                  </span>
                  <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 print:hidden">
                    <button
                      type="button"
                      onClick={() => void moveCard(card.id, -1)}
                      aria-label={`Move ${card.title} up`}
                      className="rounded-md p-1 text-muted-brown hover:bg-warm-ivory hover:text-espresso"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void moveCard(card.id, 1)}
                      aria-label={`Move ${card.title} down`}
                      className="rounded-md p-1 text-muted-brown hover:bg-warm-ivory hover:text-espresso"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleHideCard(card.id)}
                      aria-label={`Remove ${card.title}`}
                      className="rounded-md p-1 text-muted-brown hover:bg-red-50 hover:text-red-600"
                    >
                      <EyeOff className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <h4 className="font-display text-lg font-medium text-espresso">{card.title}</h4>
                <ul className="space-y-1.5 text-xs leading-relaxed text-muted-brown">
                  {card.lines.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        {/* User Uploaded Photos */}
        {state.visionBoard.customPhotos.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {state.visionBoard.customPhotos.map((ph) => (
              <figure
                key={ph.id}
                className="rounded-2xl border border-sand bg-pure-white p-2 shadow-xs space-y-1.5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ph.url}
                  alt={ph.caption || "Uploaded couple memory"}
                  className="h-28 w-full rounded-xl object-cover"
                />
                {ph.caption && (
                  <figcaption className="truncate text-[11px] text-center text-muted-brown">
                    {ph.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}

        {/* Love Note Footer */}
        <div className="rounded-2xl border border-[#E98AB8]/55 bg-[#FDF5F8]/80 p-5 flex items-start gap-3">
          <Heart className="h-4 w-4 shrink-0 mt-0.5 text-[#C91670] fill-current" />
          <p className="font-display text-base italic text-espresso">
            {noteDraft.trim() ||
              "Two hearts. One future. A thousand little dreams — built together on NEARLI."}
          </p>
        </div>
      </div>

      {memoryError && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2 print:hidden"
        >
          <span>{memoryError}</span>
          {!user && (
            <Link
              href={`/login?next=${encodeURIComponent(roomCode ? `/room/${roomCode}` : "/memories")}`}
              className="rounded-full bg-[#C91670] px-4 py-1.5 text-xs font-semibold text-pure-white"
            >
              Sign in to Save
            </Link>
          )}
        </div>
      )}

      {/* Completion Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 print:hidden">
        <button
          type="button"
          onClick={onBackToChapters}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-sand bg-pure-white px-5 py-2.5 text-xs font-semibold text-espresso hover:border-espresso"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Edit Chapters</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={savingMemory || memorySaved}
            onClick={() => void handleSaveToMemories()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#C91670] px-5 py-2.5 text-xs font-semibold text-pure-white hover:bg-[#A6115B] disabled:opacity-65"
          >
            {savingMemory ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : memorySaved ? (
              <Check className="h-4 w-4" />
            ) : (
              <BookmarkCheck className="h-4 w-4" />
            )}
            <span>{memorySaved ? "Saved to NEARLI Memories" : "Save to NEARLI Memories"}</span>
          </button>

          <button
            type="button"
            disabled={downloadingPng}
            onClick={() => void handleDownloadPng()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-sand bg-warm-ivory px-5 py-2.5 text-xs font-semibold text-espresso hover:border-[#C91670]"
          >
            <Download className="h-4 w-4 text-[#C91670]" />
            <span>Download PNG</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-sand bg-pure-white px-4 py-2.5 text-xs font-semibold text-espresso hover:border-espresso"
          >
            <FileText className="h-4 w-4" />
            <span>Save PDF</span>
          </button>

          <button
            type="button"
            onClick={() => void onReplay()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-sand bg-pure-white px-4 py-2.5 text-xs font-semibold text-espresso hover:border-[#C91670]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay</span>
          </button>

          {onReturnToRoom && (
            <button
              type="button"
              onClick={onReturnToRoom}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-espresso px-5 py-2.5 text-xs font-semibold text-warm-ivory hover:bg-espresso/85"
            >
              <span>Return to Room</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
