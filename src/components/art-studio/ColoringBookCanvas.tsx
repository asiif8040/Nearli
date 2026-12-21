"use client";

import React, { useCallback, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Download,
  Eraser,
  Hand,
  PaintBucket,
  Paintbrush,
  Pipette,
  Redo2,
  RotateCcw,
  Save,
  ShieldCheck,
  Undo2,
  Upload,
  Users,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  COLORING_BOOK_PAGES,
  COLORING_CATEGORIES,
  STUDIO_PALETTE,
  type ColoringBookPage,
  type ColoringCategory,
} from "@/data/artStudioData";
import { FloodFillColoringEngine, type FillTool } from "./FloodFillColoringEngine";
import { downloadDataUrl, saveArtworkToGallery } from "./storage";

interface ColoringBookCanvasProps {
  sharedMode?: boolean;
  onSaved?: (msg: string) => void;
}

export function ColoringBookCanvas({ sharedMode = false, onSaved }: ColoringBookCanvasProps) {
  const [selectedCategory, setSelectedCategory] = useState<"All" | ColoringCategory>("All");
  const [customPages, setCustomPages] = useState<ColoringBookPage[]>([]);
  const [activePage, setActivePage] = useState<ColoringBookPage | null>(null);

  const [tool, setTool] = useState<FillTool>("fill");
  const [color, setColor] = useState("#C91670");
  const [brushSize, setBrushSize] = useState(14);
  const [zoom, setZoom] = useState(1);
  const [lineThreshold, setLineThreshold] = useState(185);
  const [sealGaps, setSealGaps] = useState(true);
  const [regionCount, setRegionCount] = useState<number | null>(null);
  const [filledCount, setFilledCount] = useState(0);

  const [undoToken, setUndoToken] = useState(0);
  const [redoToken, setRedoToken] = useState(0);
  const [resetToken, setResetToken] = useState(0);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const exportRef = useRef<(() => string | null) | null>(null);
  const uploadRef = useRef<HTMLInputElement | null>(null);

  const allPages = [...customPages, ...COLORING_BOOK_PAGES];
  const filteredPages =
    selectedCategory === "All"
      ? allPages
      : allPages.filter((p) => p.category === selectedCategory);

  const handleHistoryChange = useCallback((u: boolean, r: boolean) => {
    setCanUndo(u);
    setCanRedo(r);
  }, []);

  const handleUploadTemplate = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result || "");
      const newPage: ColoringBookPage = {
        id: `custom-${Date.now()}`,
        title: file.name.replace(/\.[^/.]+$/, "").slice(0, 32) || "Uploaded Line Art",
        category: "Romantic Moments",
        difficulty: "Detailed",
        estimatedTime: "Your pace",
        imageSrc: src,
        description: "Custom black-and-white template uploaded from your device.",
        featured: true,
      };
      setCustomPages((prev) => [newPage, ...prev]);
      setActivePage(newPage);
      setZoom(1);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSave = () => {
    if (!activePage || !exportRef.current) return;
    const dataUrl = exportRef.current();
    if (!dataUrl) return;
    saveArtworkToGallery({
      title: activePage.title,
      mode: sharedMode ? "Colour Together" : "Romantic Colouring Book",
      creator: "You",
      dataUrl,
      pageId: activePage.id,
    });
    onSaved?.(`"${activePage.title}" saved to Our Little Masterpieces!`);
  };

  const handleDownload = () => {
    if (!activePage || !exportRef.current) return;
    const dataUrl = exportRef.current();
    if (!dataUrl) return;
    downloadDataUrl(dataUrl, `nearli-${activePage.id}-${Date.now()}.png`);
  };

  /* ---------------------------------------------------
     VIEW 1: CATEGORIZED COLOURING BOOK GALLERY
     --------------------------------------------------- */
  if (!activePage) {
    return (
      <div className="space-y-5">
        {sharedMode && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#29C8D6]/40 bg-[#E9F9FB]/75 px-4 py-3 text-xs text-espresso">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#1A97A3] shrink-0" />
              <span>
                <strong>Standalone mode:</strong> Open a private room to colour the same page together live.
              </span>
            </div>
            <Link
              href="/start"
              className="shrink-0 rounded-full bg-[#29C8D6] px-3.5 py-1.5 font-semibold text-[#162224] hover:bg-[#1FB2BF]"
            >
              Start Private Room
            </Link>
          </div>
        )}

        {/* Category Filter Tabs + Upload Your Own B&W Page */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {COLORING_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedCategory === cat
                    ? "bg-[#C91670] text-pure-white border-[#C91670]"
                    : "bg-warm-ivory text-espresso border-sand hover:border-[#C91670]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="shrink-0">
            <input
              ref={uploadRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleUploadTemplate}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => uploadRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C91670]/40 bg-[#F5D5E5]/60 px-4 py-1.5 text-xs font-semibold text-[#C91670] hover:bg-[#F5D5E5]"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload B&amp;W Page
            </button>
          </div>
        </div>

        {/* Detailed Line-Art Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPages.map((page) => (
            <article
              key={page.id}
              className="group rounded-2xl border border-sand bg-pure-white overflow-hidden shadow-xs transition duration-300 hover:-translate-y-1 hover:shadow-md flex flex-col"
            >
              <button
                type="button"
                onClick={() => {
                  setActivePage(page);
                  setZoom(1);
                }}
                className="relative aspect-[3/4] w-full bg-white border-b border-sand/60 overflow-hidden p-3"
              >
                {page.featured && (
                  <span className="absolute top-3 left-3 z-10 rounded-full bg-[#C91670] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-pure-white shadow-xs">
                    Featured
                  </span>
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={page.imageSrc}
                  alt={page.title}
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </button>

              <div className="p-4 flex flex-col justify-between gap-3 flex-1">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.12em]">
                    <span className="text-[#C91670]">{page.category}</span>
                    <span className="rounded-full bg-soft-nude px-2 py-0.5 text-espresso">
                      {page.difficulty}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-espresso">
                    {page.title}
                  </h3>
                  <p className="text-xs text-muted-brown line-clamp-2">{page.description}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-sand/50">
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-brown">
                    <Clock className="h-3 w-3" />
                    {page.estimatedTime}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePage(page);
                      setZoom(1);
                    }}
                    className="rounded-full bg-[#C91670] px-3.5 py-1.5 text-[11px] font-semibold text-pure-white hover:bg-[#A6115B]"
                  >
                    Start Colouring
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------
     VIEW 2: INTERACTIVE FLOOD-FILL & BRUSH WORKSPACE
     --------------------------------------------------- */
  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActivePage(null)}
            className="inline-flex items-center gap-1 rounded-full border border-sand bg-pure-white px-3 py-1.5 text-xs font-semibold text-espresso hover:border-[#C91670]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Gallery
          </button>
          <button
            type="button"
            onClick={() => setUndoToken((t) => t + 1)}
            disabled={!canUndo}
            className="inline-flex items-center gap-1 rounded-full border border-sand bg-pure-white px-3 py-1.5 text-xs font-medium text-espresso disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" /> Undo
          </button>
          <button
            type="button"
            onClick={() => setRedoToken((t) => t + 1)}
            disabled={!canRedo}
            className="inline-flex items-center gap-1 rounded-full border border-sand bg-pure-white px-3 py-1.5 text-xs font-medium text-espresso disabled:opacity-40"
          >
            <Redo2 className="h-3.5 w-3.5" /> Redo
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
            aria-label="Zoom out"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-sand bg-pure-white text-espresso"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="font-mono text-xs text-muted-brown">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
            aria-label="Zoom in"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-sand bg-pure-white text-espresso"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setResetToken((t) => t + 1);
              setFilledCount(0);
            }}
            className="inline-flex items-center gap-1 rounded-full border border-sand bg-pure-white px-3 py-1.5 text-xs font-medium text-muted-brown hover:text-espresso"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C91670]/40 bg-[#F5D5E5]/60 px-3.5 py-1.5 text-xs font-semibold text-[#C91670] hover:bg-[#F5D5E5]"
          >
            <Save className="h-3.5 w-3.5" /> Save
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#C91670] px-4 py-1.5 text-xs font-semibold text-pure-white hover:bg-[#A6115B]"
          >
            <Download className="h-3.5 w-3.5" /> PNG
          </button>
        </div>
      </div>

      {/* Canvas + Right Tool Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-9 rounded-2xl border border-sand bg-warm-ivory/60 p-3 sm:p-5 overflow-hidden flex items-center justify-center">
          <FloodFillColoringEngine
            imageSrc={activePage.imageSrc}
            title={activePage.title}
            tool={tool}
            color={color}
            brushSize={brushSize}
            zoom={zoom}
            lineThreshold={lineThreshold}
            sealGaps={sealGaps}
            resetToken={resetToken}
            undoToken={undoToken}
            redoToken={redoToken}
            onHistoryChange={handleHistoryChange}
            onRegionCountChange={setRegionCount}
            onColorPicked={(hex) => {
              setColor(hex);
              setTool("fill");
            }}
            onRegionFill={() => setFilledCount((c) => c + 1)}
            exportRef={exportRef}
          />
        </div>

        <div className="xl:col-span-3 space-y-4 rounded-2xl border border-sand bg-warm-ivory/75 p-4">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C91670]">
              {activePage.category}
            </span>
            <h3 className="font-display text-lg font-semibold text-espresso mt-0.5">
              {activePage.title}
            </h3>
            <p className="text-xs text-muted-brown mt-0.5">
              {activePage.difficulty} · {activePage.estimatedTime}
            </p>
            {regionCount !== null && (
              <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#F5D5E5]/70 px-2.5 py-0.5 text-[10px] font-semibold text-[#C91670]">
                <ShieldCheck className="h-3 w-3" />
                {regionCount} isolated regions · {filledCount} filled
              </p>
            )}
          </div>

          {/* Tool Selector */}
          <div className="space-y-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-brown">
              Tool
            </p>
            <div className="grid grid-cols-5 gap-1">
              {(
                [
                  { id: "fill", label: "Fill", icon: PaintBucket },
                  { id: "brush", label: "Brush", icon: Paintbrush },
                  { id: "eraser", label: "Erase", icon: Eraser },
                  { id: "eyedropper", label: "Pick", icon: Pipette },
                  { id: "pan", label: "Pan", icon: Hand },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTool(id)}
                  className={`inline-flex flex-col items-center justify-center gap-1 rounded-xl border py-2 text-[10px] font-semibold transition ${
                    tool === id
                      ? "bg-[#C91670] text-pure-white border-[#C91670]"
                      : "bg-pure-white text-espresso border-sand hover:border-[#C91670]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Boundary & Gap Protection */}
          <div className="space-y-2 rounded-xl border border-sand bg-pure-white/80 p-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-espresso">
                Edge Protection
              </span>
              <button
                type="button"
                onClick={() => setSealGaps((v) => !v)}
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                  sealGaps
                    ? "bg-[#C91670] text-pure-white"
                    : "bg-soft-nude text-muted-brown"
                }`}
              >
                {sealGaps ? "Gap Seal ON" : "Gap Seal OFF"}
              </button>
            </div>
            <div>
              <div className="flex justify-between text-[10px] text-muted-brown mb-1">
                <span>Outline Sensitivity</span>
                <span className="font-mono text-espresso">{lineThreshold}</span>
              </div>
              <input
                type="range"
                min={140}
                max={225}
                step={5}
                value={lineThreshold}
                onChange={(e) => setLineThreshold(Number(e.target.value))}
                className="w-full accent-[#C91670]"
              />
            </div>
          </div>

          {/* Brush Size (when Brush or Eraser active) */}
          {tool !== "fill" && (
            <div>
              <div className="flex justify-between text-[11px] text-muted-brown mb-1">
                <span>{tool === "eraser" ? "Eraser Size" : "Brush Size"}</span>
                <span className="font-mono text-espresso">{brushSize}px</span>
              </div>
              <input
                type="range"
                min={3}
                max={42}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-full accent-[#C91670]"
              />
            </div>
          )}

          {/* Palette */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-brown">
                Colour Palette
              </p>
              <label className="text-[10px] font-medium text-[#C91670] cursor-pointer flex items-center gap-1">
                <span>Custom</span>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-4 w-4 border-0 bg-transparent cursor-pointer"
                />
              </label>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {STUDIO_PALETTE.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Select colour ${hex}`}
                  onClick={() => {
                    setColor(hex);
                    if (tool === "eraser") setTool("fill");
                  }}
                  className={`h-8 w-8 rounded-full border transition-transform hover:scale-110 ${
                    color === hex && tool !== "eraser"
                      ? "ring-2 ring-offset-2 ring-[#302823] scale-110"
                      : "border-sand"
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-muted-brown border-t border-sand/60 pt-3">
            Tip: Black outlines stay razor-sharp on top while Fill stops cleanly at every enclosed boundary. Zoom in for tiny details!
          </p>
        </div>
      </div>
    </div>
  );
}
