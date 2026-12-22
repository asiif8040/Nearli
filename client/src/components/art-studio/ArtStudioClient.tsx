"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Brush,
  Heart,
  Image as ImageIcon,
  Palette,
  PenTool,
  Sparkles,
  Users,
  Wand2,
} from "lucide-react";
import { FreeDrawCanvas } from "./FreeDrawCanvas";
import { ColoringBookCanvas } from "./ColoringBookCanvas";
import { PaintByNumbersCanvas } from "./PaintByNumbersCanvas";
import { DoodleDecorateCanvas } from "./DoodleDecorateCanvas";
import { ArtworkGallery } from "./ArtworkGallery";
import { loadGallery, type SavedArtwork } from "./storage";
import { RequirePrivateRoom } from "@/components/room/RequirePrivateRoom";

type StudioMode =
  | "free-draw"
  | "coloring-book"
  | "challenge"
  | "paint-by-numbers"
  | "doodles"
  | "colour-together"
  | "gallery";

const MODES: Array<{
  id: StudioMode;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "free-draw", title: "Draw Anything", subtitle: "Blank canvas & brushes", icon: Palette },
  { id: "coloring-book", title: "Colour Our Story", subtitle: "8 detailed B&W pages", icon: Heart },
  { id: "challenge", title: "One Canvas, Two Artists", subtitle: "Timed prompts", icon: PenTool },
  { id: "paint-by-numbers", title: "Paint by Numbers", subtitle: "Numbered scenes", icon: Brush },
  { id: "doodles", title: "Little Doodles", subtitle: "Stickers & notes", icon: Sparkles },
  { id: "colour-together", title: "Colour the Same Picture", subtitle: "Shared room mode", icon: Users },
  { id: "gallery", title: "Our Little Masterpieces", subtitle: "Saved artwork", icon: ImageIcon },
];

export function ArtStudioClient() {
  const [mode, setMode] = useState<StudioMode>("coloring-book");
  const [artworks, setArtworks] = useState<SavedArtwork[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setArtworks(loadGallery());
  }, []);

  const notify = (msg: string) => {
    setArtworks(loadGallery());
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const activeMeta = MODES.find((m) => m.id === mode) || MODES[0];

  return (
    <RequirePrivateRoom
      activityName="Art Studio"
      description="Create your private two-person room and invite your partner or friend to unlock all six creative modes, colouring pages, and your shared gallery."
    >
      <div className="min-h-screen bg-warm-ivory pt-24 pb-20 sm:pt-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 space-y-6">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-sand/80 pb-5">
          <div className="space-y-2">
            <Link
              href="/#draw-together"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-brown hover:text-[#C91670]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </Link>
            <div className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
              <span className="font-mono font-semibold text-[#C91670]">05</span>
              <span className="h-[1px] w-6 bg-[#C91670]/45" />
              <span>Nearli Creative Art Studio</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.035em] text-espresso">
              Make something{" "}
              <span className="text-[#C91670] font-normal italic">together.</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-pure-white px-3.5 py-1.5 text-xs text-muted-brown">
              <Wand2 className="h-3.5 w-3.5 text-[#C91670]" />
              Local Studio · Private Room ready
            </span>
            <Link
              href="/start"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#29C8D6] px-4 py-1.5 text-xs font-semibold text-[#162224] hover:bg-[#1FB2BF]"
            >
              <Users className="h-3.5 w-3.5" />
              Invite Partner
            </Link>
          </div>
        </div>

        {/* Studio Shell: Left Sidebar + Main Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Mode Sidebar */}
          <aside className="lg:col-span-3 space-y-2 lg:sticky lg:top-24">
            <p className="hidden lg:block px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-brown">
              Creative Modes
            </p>
            <div className="flex lg:flex-col gap-2 overflow-x-auto pb-1 lg:pb-0">
              {MODES.map((item) => {
                const Icon = item.icon;
                const active = mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMode(item.id)}
                    className={`shrink-0 lg:w-full flex items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition ${
                      active
                        ? "bg-[#C91670] text-pure-white border-[#C91670] shadow-[0_12px_24px_-14px_rgba(201,22,112,0.8)]"
                        : "bg-pure-white text-espresso border-sand hover:border-[#C91670]/50"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        active ? "bg-pure-white/20 text-pure-white" : "bg-warm-ivory text-[#C91670]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold truncate">{item.title}</span>
                      <span
                        className={`block text-[10px] truncate ${
                          active ? "text-pure-white/80" : "text-muted-brown"
                        }`}
                      >
                        {item.id === "gallery" ? `${artworks.length} saved` : item.subtitle}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Creative Workspace */}
          <main className="lg:col-span-9 rounded-[28px] border border-sand bg-pure-white p-4 sm:p-6 shadow-[0_20px_50px_-30px_rgba(48,40,35,0.2)] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand/60 pb-3.5">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-espresso">
                  {activeMeta.title}
                </h2>
                <p className="text-xs text-muted-brown">{activeMeta.subtitle}</p>
              </div>
              {toast && (
                <span className="rounded-full bg-[#C91670] px-3.5 py-1 text-xs font-semibold text-pure-white">
                  {toast}
                </span>
              )}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
              >
                {mode === "free-draw" && <FreeDrawCanvas onSaved={notify} />}
                {mode === "challenge" && <FreeDrawCanvas isChallengeMode onSaved={notify} />}
                {mode === "coloring-book" && <ColoringBookCanvas onSaved={notify} />}
                {mode === "colour-together" && (
                  <ColoringBookCanvas sharedMode onSaved={notify} />
                )}
                {mode === "paint-by-numbers" && <PaintByNumbersCanvas onSaved={notify} />}
                {mode === "doodles" && <DoodleDecorateCanvas onSaved={notify} />}
                {mode === "gallery" && (
                  <ArtworkGallery
                    artworks={artworks}
                    onChange={setArtworks}
                    onNotice={notify}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* Bottom Honest Collaboration Status Bar */}
        <footer className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl border border-sand bg-pure-white/80 px-5 py-3 text-xs text-muted-brown">
          <span>
            Everything works directly in your browser. Saved artwork stays in your local gallery on this device until you download or add it to Memories.
          </span>
          <Link href="/memories#scrapbook" className="font-semibold text-[#C91670] hover:underline shrink-0">
            Open Memories Scrapbook ↗
          </Link>
        </footer>
      </div>
    </div>
    </RequirePrivateRoom>
  );
}
