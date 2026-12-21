"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlignCenter,
  ArrowDown,
  ArrowUp,
  Copy,
  Download,
  Eraser,
  Grid,
  Image as ImageIcon,
  LayoutTemplate,
  Lock,
  MousePointer2,
  Paintbrush,
  Palette,
  Redo2,
  Save,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Upload,
  Users,
  ZoomIn,
  ZoomOut,
  Square,
} from "lucide-react";
import { STUDIO_PALETTE } from "@/data/artStudioData";
import {
  DOODLE_BACKGROUNDS,
  DOODLE_STICKER_LIBRARY,
  DOODLE_TEMPLATES,
  FONT_STYLES,
  QUICK_MESSAGES,
  STICKER_CATEGORIES,
  renderDoodleSticker,
  type DoodleBgId,
  type DoodleFontId,
  type DoodleItem,
  type PhotoFilterId,
  type StickerCategory,
} from "./doodleLibrary";
import {
  downloadDataUrl,
  saveArtworkToGallery,
  svgElementToPngDataUrl,
} from "./storage";

interface Stroke {
  id: string;
  d: string;
  color: string;
  width: number;
  opacity: number;
  tool: "pen" | "pencil" | "marker" | "highlighter" | "eraser";
}

interface EditorState {
  bgId: DoodleBgId;
  showBorder: boolean;
  items: DoodleItem[];
  strokes: Stroke[];
}

type LeftTab = "stickers" | "text" | "draw" | "photos" | "backgrounds" | "templates";
type DrawTool = "pen" | "pencil" | "marker" | "highlighter" | "eraser";

const DRAFT_KEY = "nearli_little_doodles_draft_v1";
const CANVAS_W = 800;
const CANVAS_H = 540;

const PHOTO_FILTERS: Array<{ id: PhotoFilterId; label: string; css: string }> = [
  { id: "none", label: "Original", css: "none" },
  { id: "warm", label: "Warm", css: "sepia(0.22) saturate(1.12) brightness(1.03)" },
  { id: "vintage", label: "Vintage", css: "sepia(0.45) contrast(0.95) brightness(0.98)" },
  { id: "bw", label: "B&W", css: "grayscale(1) contrast(1.08)" },
  { id: "blush", label: "Blush", css: "saturate(1.18) hue-rotate(-8deg) brightness(1.04)" },
];

const INITIAL_STATE: EditorState = {
  bgId: DOODLE_TEMPLATES[0].bgId,
  showBorder: DOODLE_TEMPLATES[0].showBorder,
  items: DOODLE_TEMPLATES[0].items,
  strokes: [],
};

function snapVal(v: number, enabled: boolean, step = 20) {
  return enabled ? Math.round(v / step) * step : v;
}

export function DoodleDecorateCanvas({ onSaved }: { onSaved?: (msg: string) => void }) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const [state, setState] = useState<EditorState>(INITIAL_STATE);
  const [history, setHistory] = useState<EditorState[]>([INITIAL_STATE]);
  const [historyIdx, setHistoryIdx] = useState(0);

  const [leftTab, setLeftTab] = useState<LeftTab>("stickers");
  const [stickerCat, setStickerCat] = useState<StickerCategory>("Love & Romance");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [interactionMode, setInteractionMode] = useState<"select" | "draw">("select");

  // Draw controls
  const [drawTool, setDrawTool] = useState<DrawTool>("pen");
  const [drawColor, setDrawColor] = useState("#C91670");
  const [drawSize, setDrawSize] = useState(5);
  const [drawOpacity, setDrawOpacity] = useState(0.95);
  const [activeStroke, setActiveStroke] = useState<Stroke | null>(null);

  // Text input
  const [newText, setNewText] = useState("Miss you!");
  const [newFont, setNewFont] = useState<DoodleFontId>("cursive");

  // Canvas view
  const [zoom, setZoom] = useState(1);
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  // Pointer drag / resize / rotate state
  const dragOpRef = useRef<{
    type: "move" | "resize" | "rotate";
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origScale: number;
    origRot: number;
  } | null>(null);

  // Load saved draft on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as EditorState;
        if (parsed && Array.isArray(parsed.items)) {
          setState(parsed);
          setHistory([parsed]);
          setHistoryIdx(0);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Auto-save draft quietly
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
      } catch {
        // ignore quota errors
      }
    }, 600);
    return () => window.clearTimeout(id);
  }, [state]);

  const commitState = (next: EditorState) => {
    setState(next);
    setHistory((prev) => {
      const sliced = prev.slice(0, historyIdx + 1);
      sliced.push(next);
      return sliced.slice(-28);
    });
    setHistoryIdx((prev) => Math.min(prev + 1, 27));
  };

  const handleUndo = () => {
    if (historyIdx <= 0) return;
    const idx = historyIdx - 1;
    setHistoryIdx(idx);
    setState(history[idx]);
  };

  const handleRedo = () => {
    if (historyIdx >= history.length - 1) return;
    const idx = historyIdx + 1;
    setHistoryIdx(idx);
    setState(history[idx]);
  };

  const bgDef = DOODLE_BACKGROUNDS.find((b) => b.id === state.bgId) || DOODLE_BACKGROUNDS[0];
  const selectedItem = state.items.find((it) => it.id === selectedId) || null;

  const getSvgPoint = (e: React.PointerEvent<SVGSVGElement | Element>) => {
    const svg = svgRef.current!;
    const rect = svg.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  // Smart staggered spot so new elements don't pile directly over the center
  const getSmartPosition = () => {
    const offsetIdx = state.items.length % 7;
    const offsets = [
      [0, 0],
      [-140, -65],
      [145, -55],
      [-120, 75],
      [130, 80],
      [-55, -110],
      [60, 115],
    ];
    const [dx, dy] = offsets[offsetIdx];
    return {
      x: Math.max(85, Math.min(CANVAS_W - 85, CANVAS_W / 2 + dx)),
      y: Math.max(80, Math.min(CANVAS_H - 80, CANVAS_H / 2 + dy)),
    };
  };

  const addSticker = (stickerId: string, defaultColor: string) => {
    const pos = getSmartPosition();
    const item: DoodleItem = {
      id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      kind: "sticker",
      stickerId,
      x: pos.x,
      y: pos.y,
      scale: 1.15,
      rotation: Math.round(Math.random() * 14 - 7),
      color: defaultColor,
      opacity: 1,
    };
    commitState({ ...state, items: [...state.items, item] });
    setSelectedId(item.id);
    setInteractionMode("select");
  };

  const addTextNote = (textOverride?: string) => {
    const clean = (textOverride ?? newText).trim();
    if (!clean) return;
    const pos = getSmartPosition();
    const item: DoodleItem = {
      id: `txt-${Date.now()}`,
      kind: "text",
      x: pos.x,
      y: pos.y,
      scale: 1,
      rotation: 0,
      color: drawColor,
      opacity: 1,
      text: clean,
      font: newFont,
      fontSize: 38,
      letterSpacing: 0,
      textAlign: "middle",
    };
    commitState({ ...state, items: [...state.items, item] });
    setSelectedId(item.id);
    setInteractionMode("select");
    if (!textOverride) setNewText("");
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const pos = getSmartPosition();
      const item: DoodleItem = {
        id: `ph-${Date.now()}`,
        kind: "photo",
        x: pos.x,
        y: pos.y,
        scale: 1,
        rotation: Math.round(Math.random() * 10 - 5),
        color: "#FFFFFF",
        opacity: 1,
        imageUrl: String(reader.result || ""),
        caption: "Our memory ♥",
        filter: "none",
      };
      commitState({ ...state, items: [...state.items, item] });
      setSelectedId(item.id);
      setInteractionMode("select");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const updateSelected = (patch: Partial<DoodleItem>, commit = true) => {
    if (!selectedId) return;
    const nextItems = state.items.map((it) =>
      it.id === selectedId ? { ...it, ...patch } : it
    );
    if (commit) commitState({ ...state, items: nextItems });
    else setState({ ...state, items: nextItems });
  };

  const duplicateSelected = () => {
    if (!selectedItem) return;
    const copy: DoodleItem = {
      ...selectedItem,
      id: `dup-${Date.now()}`,
      x: Math.min(CANVAS_W - 70, selectedItem.x + 28),
      y: Math.min(CANVAS_H - 70, selectedItem.y + 24),
      locked: false,
    };
    commitState({ ...state, items: [...state.items, copy] });
    setSelectedId(copy.id);
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    commitState({
      ...state,
      items: state.items.filter((it) => it.id !== selectedId),
    });
    setSelectedId(null);
  };

  const moveLayer = (dir: "forward" | "backward") => {
    if (!selectedId) return;
    const idx = state.items.findIndex((i) => i.id === selectedId);
    if (idx < 0) return;
    const next = [...state.items];
    if (dir === "forward" && idx < next.length - 1) {
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      commitState({ ...state, items: next });
    } else if (dir === "backward" && idx > 0) {
      [next[idx], next[idx - 1]] = [next[idx - 1], next[idx]];
      commitState({ ...state, items: next });
    }
  };

  const applyTemplate = (tplId: string) => {
    const tpl = DOODLE_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    commitState({
      bgId: tpl.bgId,
      showBorder: tpl.showBorder,
      items: tpl.items.map((it) => ({ ...it, id: `${it.id}-${Date.now().toString(36).slice(-3)}` })),
      strokes: [],
    });
    setSelectedId(null);
  };

  // Pointer handlers on SVG canvas
  const handleCanvasPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const pt = getSvgPoint(e);
    if (interactionMode === "draw") {
      e.currentTarget.setPointerCapture(e.pointerId);
      const effectiveWidth =
        drawTool === "pencil"
          ? Math.max(1.8, drawSize * 0.65)
          : drawTool === "marker"
            ? drawSize * 1.9
            : drawTool === "highlighter"
              ? drawSize * 2.8
              : drawTool === "eraser"
                ? drawSize * 2.4
                : drawSize;
      const effectiveOpacity =
        drawTool === "highlighter"
          ? 0.34
          : drawTool === "marker"
            ? Math.min(drawOpacity, 0.72)
            : drawTool === "eraser"
              ? 1
              : drawOpacity;
      setActiveStroke({
        id: `str-${Date.now()}`,
        d: `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`,
        color: drawTool === "eraser" ? bgDef.baseColor : drawColor,
        width: effectiveWidth,
        opacity: effectiveOpacity,
        tool: drawTool,
      });
      return;
    }
    if (e.target === svgRef.current || (e.target as Element).getAttribute("data-bg") === "true") {
      setSelectedId(null);
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const pt = getSvgPoint(e);

    if (activeStroke) {
      setActiveStroke((prev) =>
        prev ? { ...prev, d: `${prev.d} L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}` } : null
      );
      return;
    }

    const op = dragOpRef.current;
    if (!op) return;
    if (op.type === "move") {
      const nx = snapVal(op.origX + (pt.x - op.startX), snapToGrid);
      const ny = snapVal(op.origY + (pt.y - op.startY), snapToGrid);
      setState((prev) => ({
        ...prev,
        items: prev.items.map((it) => (it.id === op.id ? { ...it, x: nx, y: ny } : it)),
      }));
    } else if (op.type === "resize") {
      const distStart = Math.hypot(op.startX - op.origX, op.startY - op.origY) || 1;
      const distNow = Math.hypot(pt.x - op.origX, pt.y - op.origY) || 1;
      const nextScale = Math.max(0.4, Math.min(3.5, op.origScale * (distNow / distStart)));
      setState((prev) => ({
        ...prev,
        items: prev.items.map((it) =>
          it.id === op.id ? { ...it, scale: Number(nextScale.toFixed(2)) } : it
        ),
      }));
    } else if (op.type === "rotate") {
      const angle = (Math.atan2(pt.y - op.origY, pt.x - op.origX) * 180) / Math.PI + 90;
      setState((prev) => ({
        ...prev,
        items: prev.items.map((it) =>
          it.id === op.id ? { ...it, rotation: Math.round(angle) } : it
        ),
      }));
    }
  };

  const handleCanvasPointerUp = () => {
    if (activeStroke) {
      const done = activeStroke;
      setActiveStroke(null);
      commitState({ ...state, strokes: [...state.strokes, done] });
      return;
    }
    if (dragOpRef.current) {
      dragOpRef.current = null;
      commitState(state);
    }
  };

  const handleSave = async () => {
    if (!svgRef.current) return;
    const prevSel = selectedId;
    setSelectedId(null);
    await new Promise((r) => setTimeout(r, 30));
    const dataUrl = await svgElementToPngDataUrl(svgRef.current, 1600, 1080, bgDef.baseColor);
    setSelectedId(prevSel);
    saveArtworkToGallery({
      title: "Little Doodles Scrapbook",
      mode: "Little Doodles",
      creator: "You",
      dataUrl,
    });
    onSaved?.("Saved to Our Little Masterpieces!");
  };

  const handleDownload = async () => {
    if (!svgRef.current) return;
    const prevSel = selectedId;
    setSelectedId(null);
    await new Promise((r) => setTimeout(r, 30));
    const dataUrl = await svgElementToPngDataUrl(svgRef.current, 1600, 1080, bgDef.baseColor);
    setSelectedId(prevSel);
    downloadDataUrl(dataUrl, `nearli-scrapbook-${Date.now()}.png`);
  };

  const handleClear = () => {
    commitState({ ...state, items: [], strokes: [] });
    setSelectedId(null);
    setConfirmClear(false);
  };

  const LEFT_TABS: Array<{ id: LeftTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "stickers", label: "Stickers", icon: Sparkles },
    { id: "text", label: "Text", icon: Type },
    { id: "draw", label: "Draw", icon: Paintbrush },
    { id: "photos", label: "Photos", icon: ImageIcon },
    { id: "backgrounds", label: "Paper", icon: Palette },
    { id: "templates", label: "Templates", icon: LayoutTemplate },
  ];

  const getSelectionBox = (item: DoodleItem) => {
    if (item.kind === "photo") return { w: 176, h: 210 };
    if (item.kind === "text") {
      const len = (item.text || "").length;
      const fs = item.fontSize || 38;
      return { w: Math.max(100, len * fs * 0.56), h: fs * 1.4 };
    }
    return { w: 72, h: 72 };
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sand bg-warm-ivory/80 px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setInteractionMode("select")}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              interactionMode === "select"
                ? "bg-espresso text-pure-white"
                : "bg-pure-white border border-sand text-espresso"
            }`}
          >
            <MousePointer2 className="h-3.5 w-3.5" /> Select
          </button>
          <button
            type="button"
            onClick={() => {
              setInteractionMode("draw");
              setLeftTab("draw");
            }}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              interactionMode === "draw"
                ? "bg-[#C91670] text-pure-white"
                : "bg-pure-white border border-sand text-espresso"
            }`}
          >
            <Paintbrush className="h-3.5 w-3.5" /> Draw
          </button>
          <span className="h-5 w-[1px] bg-sand mx-0.5 hidden sm:inline-block" />
          <button
            type="button"
            onClick={handleUndo}
            disabled={historyIdx <= 0}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-sand bg-pure-white text-espresso disabled:opacity-40"
            title="Undo"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={historyIdx >= history.length - 1}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-sand bg-pure-white text-espresso disabled:opacity-40"
            title="Redo"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setSnapToGrid((v) => !v)}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
              snapToGrid
                ? "bg-[#F5D5E5] border-[#C91670] text-[#C91670]"
                : "bg-pure-white border-sand text-muted-brown"
            }`}
            title="Toggle Snap to Grid"
          >
            <Grid className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => commitState({ ...state, showBorder: !state.showBorder })}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
              state.showBorder
                ? "bg-[#F5D5E5] border-[#C91670] text-[#C91670]"
                : "bg-pure-white border-sand text-muted-brown"
            }`}
            title="Toggle Decorative Border"
          >
            <Square className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.1).toFixed(2))))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-sand bg-pure-white text-espresso"
            title="Zoom Out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="font-mono text-[11px] text-muted-brown">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.1).toFixed(2))))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-sand bg-pure-white text-espresso"
            title="Zoom In"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {confirmClear ? (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F5D5E5] px-3 py-1 text-xs">
              <span className="text-espresso font-medium">Clear?</span>
              <button type="button" onClick={handleClear} className="font-bold text-[#C91670]">
                Yes
              </button>
              <button type="button" onClick={() => setConfirmClear(false)} className="text-muted-brown">
                No
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1 rounded-full border border-sand bg-pure-white px-3 py-1.5 text-xs font-medium text-muted-brown hover:text-espresso"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C91670]/40 bg-[#F5D5E5]/70 px-3.5 py-1.5 text-xs font-semibold text-[#C91670] hover:bg-[#F5D5E5]"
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

      {/* 3-Column Editor Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT SIDEBAR: Tabs + Content */}
        <aside className="xl:col-span-3 rounded-2xl border border-sand bg-warm-ivory/70 overflow-hidden">
          <div className="grid grid-cols-6 xl:grid-cols-3 border-b border-sand bg-pure-white/70">
            {LEFT_TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setLeftTab(id);
                  if (id === "draw") setInteractionMode("draw");
                  else setInteractionMode("select");
                }}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-semibold transition border-b-2 ${
                  leftTab === id
                    ? "border-[#C91670] text-[#C91670] bg-[#F5D5E5]/30"
                    : "border-transparent text-muted-brown hover:text-espresso"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="p-3.5 max-h-[470px] overflow-y-auto space-y-3">
            {/* STICKERS TAB */}
            {leftTab === "stickers" && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {STICKER_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setStickerCat(cat)}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold border transition ${
                        stickerCat === cat
                          ? "bg-[#C91670] text-pure-white border-[#C91670]"
                          : "bg-pure-white text-espresso border-sand"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {DOODLE_STICKER_LIBRARY.filter((s) => s.category === stickerCat).map((stk) => (
                    <button
                      key={stk.id}
                      type="button"
                      onClick={() => addSticker(stk.id, stk.defaultColor)}
                      className="group flex flex-col items-center gap-1.5 rounded-xl border border-sand bg-pure-white p-2.5 hover:border-[#C91670] transition"
                    >
                      <svg viewBox="-34 -30 68 60" className="h-10 w-12 transition-transform group-hover:scale-110">
                        {renderDoodleSticker(stk.id, stk.defaultColor)}
                      </svg>
                      <span className="text-[10px] font-medium text-espresso">{stk.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TEXT TAB */}
            {leftTab === "text" && (
              <div className="space-y-3">
                <textarea
                  rows={2}
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  placeholder="Write a sweet note…"
                  className="w-full rounded-xl border border-sand bg-pure-white px-3 py-2 text-xs text-espresso focus:outline-none focus:border-[#C91670]"
                />
                <div className="grid grid-cols-3 gap-1.5">
                  {FONT_STYLES.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setNewFont(f.id)}
                      className={`rounded-xl border py-1.5 text-xs transition ${
                        newFont === f.id
                          ? "bg-[#C91670] text-pure-white border-[#C91670]"
                          : "bg-pure-white text-espresso border-sand"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => addTextNote()}
                  className="w-full rounded-xl bg-[#C91670] py-2 text-xs font-semibold text-pure-white hover:bg-[#A6115B]"
                >
                  + Add Text Note
                </button>
                <div className="space-y-1.5 pt-2 border-t border-sand/60">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-brown">
                    Quick Messages
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_MESSAGES.map((msg) => (
                      <button
                        key={msg}
                        type="button"
                        onClick={() => addTextNote(msg)}
                        className="rounded-full border border-sand bg-pure-white px-2.5 py-1 text-[11px] text-espresso hover:border-[#C91670]"
                      >
                        {msg}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* DRAW TAB */}
            {leftTab === "draw" && (
              <div className="space-y-3">
                <p className="text-[11px] text-muted-brown">
                  Draw mode is active — drag freely without moving stickers.
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: "pen", label: "Brush Pen" },
                      { id: "pencil", label: "Pencil" },
                      { id: "marker", label: "Marker" },
                      { id: "highlighter", label: "Highlighter" },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setDrawTool(t.id)}
                      className={`rounded-xl border px-2.5 py-2 text-xs font-medium ${
                        drawTool === t.id
                          ? "bg-[#C91670] text-pure-white border-[#C91670]"
                          : "bg-pure-white text-espresso border-sand"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setDrawTool("eraser")}
                  className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold ${
                    drawTool === "eraser"
                      ? "bg-espresso text-pure-white border-espresso"
                      : "bg-pure-white text-espresso border-sand"
                  }`}
                >
                  <Eraser className="h-3.5 w-3.5" /> Eraser
                </button>
                <div>
                  <div className="flex justify-between text-[11px] text-muted-brown mb-1">
                    <span>Size</span>
                    <span className="font-mono">{drawSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={28}
                    value={drawSize}
                    onChange={(e) => setDrawSize(Number(e.target.value))}
                    className="w-full accent-[#C91670]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-muted-brown mb-1">
                    <span>Opacity</span>
                    <span className="font-mono">{Math.round(drawOpacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={1}
                    step={0.05}
                    value={drawOpacity}
                    onChange={(e) => setDrawOpacity(Number(e.target.value))}
                    className="w-full accent-[#C91670]"
                  />
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {STUDIO_PALETTE.slice(0, 15).map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => {
                        setDrawColor(hex);
                        if (drawTool === "eraser") setDrawTool("pen");
                      }}
                      className={`h-6 w-6 rounded-full border ${
                        drawColor === hex && drawTool !== "eraser"
                          ? "ring-2 ring-[#302823] ring-offset-1"
                          : "border-sand"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* PHOTOS TAB */}
            {leftTab === "photos" && (
              <div className="space-y-3 text-center">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="w-full flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#E98AB8] bg-[#F5D5E5]/30 py-8 px-4 hover:bg-[#F5D5E5]/50 transition"
                >
                  <Upload className="h-6 w-6 text-[#C91670]" />
                  <span className="text-xs font-semibold text-espresso">
                    Upload a Photo Polaroid
                  </span>
                  <span className="text-[11px] text-muted-brown">
                    Add captions, filters &amp; tape stickers
                  </span>
                </button>
              </div>
            )}

            {/* BACKGROUNDS TAB */}
            {leftTab === "backgrounds" && (
              <div className="grid grid-cols-2 gap-2">
                {DOODLE_BACKGROUNDS.map((bg) => (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => commitState({ ...state, bgId: bg.id })}
                    className={`rounded-xl border p-2 text-left transition ${
                      state.bgId === bg.id
                        ? "border-[#C91670] bg-pure-white ring-1 ring-[#C91670]"
                        : "border-sand bg-pure-white/80 hover:border-espresso/40"
                    }`}
                  >
                    <div
                      className="h-12 w-full rounded-lg border border-sand/70 mb-1.5"
                      style={{
                        backgroundColor: bg.baseColor,
                        backgroundImage:
                          bg.pattern === "dots"
                            ? "radial-gradient(#AA9788 1px, transparent 1px)"
                            : bg.pattern === "grid"
                              ? "linear-gradient(#D8C5B366 1px, transparent 1px), linear-gradient(90deg, #D8C5B366 1px, transparent 1px)"
                              : undefined,
                        backgroundSize: bg.pattern ? "12px 12px" : undefined,
                      }}
                    />
                    <span className="block text-[11px] font-medium text-espresso">{bg.label}</span>
                  </button>
                ))}
              </div>
            )}

            {/* TEMPLATES TAB */}
            {leftTab === "templates" && (
              <div className="space-y-2">
                {DOODLE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => applyTemplate(tpl.id)}
                    className="w-full rounded-xl border border-sand bg-pure-white p-2.5 text-left hover:border-[#C91670] transition"
                  >
                    <span className="block text-xs font-semibold text-espresso">{tpl.name}</span>
                    <span className="block text-[10px] text-muted-brown mt-0.5">{tpl.subtitle}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* CENTER SCRAPBOOK CANVAS */}
        <div className="xl:col-span-6 rounded-2xl border border-sand bg-soft-nude/40 p-3 sm:p-4 overflow-auto flex items-center justify-center min-h-[380px]">
          <div
            className="w-full transition-transform duration-200 origin-center"
            style={{ transform: `scale(${zoom})` }}
          >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
              className={`block w-full h-auto rounded-2xl shadow-[0_18px_40px_-24px_rgba(48,40,35,0.3)] select-none touch-none ${
                interactionMode === "draw" ? "cursor-crosshair" : "cursor-default"
              }`}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={handleCanvasPointerUp}
              onPointerCancel={handleCanvasPointerUp}
            >
              <defs>
                <pattern id="doodleDots" width="22" height="22" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1.2" fill="#AA9788" opacity="0.4" />
                </pattern>
                <pattern id="doodleGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#D8C5B3" strokeWidth="0.9" opacity="0.55" />
                </pattern>
              </defs>

              {/* Paper Background */}
              <rect data-bg="true" x="0" y="0" width={CANVAS_W} height={CANVAS_H} fill={bgDef.baseColor} />
              {bgDef.pattern === "dots" && (
                <rect data-bg="true" x="0" y="0" width={CANVAS_W} height={CANVAS_H} fill="url(#doodleDots)" />
              )}
              {bgDef.pattern === "grid" && (
                <rect data-bg="true" x="0" y="0" width={CANVAS_W} height={CANVAS_H} fill="url(#doodleGrid)" />
              )}

              {/* Optional Decorative Scrapbook Border */}
              {state.showBorder && (
                <rect
                  data-bg="true"
                  x="18"
                  y="18"
                  width={CANVAS_W - 36}
                  height={CANVAS_H - 36}
                  rx="16"
                  fill="none"
                  stroke="#C91670"
                  strokeOpacity="0.32"
                  strokeWidth="1.8"
                  strokeDasharray="6 6"
                />
              )}

              {/* Freehand Strokes Layer */}
              <g pointerEvents="none">
                {state.strokes.map((st) => (
                  <path
                    key={st.id}
                    d={st.d}
                    fill="none"
                    stroke={st.color}
                    strokeWidth={st.width}
                    strokeOpacity={st.opacity}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
                {activeStroke && (
                  <path
                    d={activeStroke.d}
                    fill="none"
                    stroke={activeStroke.color}
                    strokeWidth={activeStroke.width}
                    strokeOpacity={activeStroke.opacity}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </g>

              {/* Placed Items Layer */}
              {state.items.map((item) => {
                const isSel = item.id === selectedId && interactionMode === "select";
                const box = getSelectionBox(item);
                const fontDef = FONT_STYLES.find((f) => f.id === item.font) || FONT_STYLES[1];
                const filterDef = PHOTO_FILTERS.find((f) => f.id === item.filter)?.css || "none";

                return (
                  <g
                    key={item.id}
                    transform={`translate(${item.x}, ${item.y}) rotate(${item.rotation}) scale(${item.scale})`}
                    opacity={item.opacity}
                    className={interactionMode === "select" ? (item.locked ? "cursor-not-allowed" : "cursor-move") : ""}
                    style={{ pointerEvents: interactionMode === "draw" ? "none" : "auto" }}
                    onPointerDown={(e) => {
                      if (interactionMode !== "select") return;
                      e.stopPropagation();
                      setSelectedId(item.id);
                      if (item.locked) return;
                      const pt = getSvgPoint(e);
                      dragOpRef.current = {
                        type: "move",
                        id: item.id,
                        startX: pt.x,
                        startY: pt.y,
                        origX: item.x,
                        origY: item.y,
                        origScale: item.scale,
                        origRot: item.rotation,
                      };
                    }}
                  >
                    {item.kind === "sticker" && renderDoodleSticker(item.stickerId || "heart", item.color)}

                    {item.kind === "text" && (
                      <text
                        textAnchor={item.textAlign || "middle"}
                        dominantBaseline="central"
                        fontSize={item.fontSize || 38}
                        letterSpacing={item.letterSpacing || 0}
                        fontFamily={fontDef.family}
                        fontStyle={fontDef.italic ? "italic" : "normal"}
                        fontWeight="600"
                        fill={item.color}
                      >
                        {item.text}
                      </text>
                    )}

                    {item.kind === "photo" && item.imageUrl && (
                      <g>
                        <rect
                          x="-82"
                          y="-98"
                          width="164"
                          height="198"
                          rx="6"
                          fill="#FFFFFF"
                          stroke="#D8C5B3"
                          strokeWidth="1.5"
                        />
                        <image
                          href={item.imageUrl}
                          x="-70"
                          y="-86"
                          width="140"
                          height="142"
                          preserveAspectRatio="xMidYMid slice"
                          style={{ filter: filterDef }}
                        />
                        <text
                          x="0"
                          y="78"
                          textAnchor="middle"
                          fontSize="14"
                          fontStyle="italic"
                          fontFamily="Georgia, serif"
                          fill="#302823"
                        >
                          {item.caption || ""}
                        </text>
                      </g>
                    )}

                    {/* Selection Bounding Box + Resize & Rotate Handles */}
                    {isSel && (
                      <g>
                        <rect
                          x={-box.w / 2}
                          y={-box.h / 2}
                          width={box.w}
                          height={box.h}
                          rx="8"
                          fill="none"
                          stroke="#C91670"
                          strokeWidth={1.6 / item.scale}
                          strokeDasharray={`${5 / item.scale} ${4 / item.scale}`}
                        />
                        {!item.locked && (
                          <>
                            {/* Top Rotate Handle */}
                            <line
                              x1="0"
                              y1={-box.h / 2}
                              x2="0"
                              y2={-box.h / 2 - 22 / item.scale}
                              stroke="#C91670"
                              strokeWidth={1.4 / item.scale}
                            />
                            <circle
                              cx="0"
                              cy={-box.h / 2 - 22 / item.scale}
                              r={7 / item.scale}
                              fill="#FFFFFF"
                              stroke="#C91670"
                              strokeWidth={2 / item.scale}
                              className="cursor-grab"
                              onPointerDown={(e) => {
                                e.stopPropagation();
                                const pt = getSvgPoint(e);
                                dragOpRef.current = {
                                  type: "rotate",
                                  id: item.id,
                                  startX: pt.x,
                                  startY: pt.y,
                                  origX: item.x,
                                  origY: item.y,
                                  origScale: item.scale,
                                  origRot: item.rotation,
                                };
                              }}
                            />
                            {/* Bottom-Right Resize Handle */}
                            <circle
                              cx={box.w / 2}
                              cy={box.h / 2}
                              r={7 / item.scale}
                              fill="#C91670"
                              stroke="#FFFFFF"
                              strokeWidth={2 / item.scale}
                              className="cursor-nwse-resize"
                              onPointerDown={(e) => {
                                e.stopPropagation();
                                const pt = getSvgPoint(e);
                                dragOpRef.current = {
                                  type: "resize",
                                  id: item.id,
                                  startX: pt.x,
                                  startY: pt.y,
                                  origX: item.x,
                                  origY: item.y,
                                  origScale: item.scale,
                                  origRot: item.rotation,
                                };
                              }}
                            />
                          </>
                        )}
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* RIGHT SIDEBAR: Contextual Element Inspector */}
        <aside className="xl:col-span-3 rounded-2xl border border-sand bg-warm-ivory/70 p-4 space-y-4">
          {selectedItem ? (
            <>
              <div className="flex items-center justify-between border-b border-sand/70 pb-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C91670]">
                  Edit {selectedItem.kind}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateSelected({ locked: !selectedItem.locked })}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-sand bg-pure-white text-espresso"
                    title={selectedItem.locked ? "Unlock" : "Lock"}
                  >
                    {selectedItem.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={duplicateSelected}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-sand bg-pure-white text-espresso"
                    title="Duplicate"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={deleteSelected}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-sand bg-pure-white text-[#C91670]"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Text Editor */}
              {selectedItem.kind === "text" && (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={selectedItem.text || ""}
                    onChange={(e) => updateSelected({ text: e.target.value }, false)}
                    className="w-full rounded-xl border border-sand bg-pure-white px-2.5 py-1.5 text-xs text-espresso"
                  />
                  <div className="grid grid-cols-3 gap-1">
                    {FONT_STYLES.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => updateSelected({ font: f.id })}
                        className={`rounded-lg border py-1 text-[11px] ${
                          selectedItem.font === f.id
                            ? "bg-[#C91670] text-pure-white border-[#C91670]"
                            : "bg-pure-white text-espresso border-sand"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Photo Caption & Filter */}
              {selectedItem.kind === "photo" && (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={selectedItem.caption || ""}
                    onChange={(e) => updateSelected({ caption: e.target.value }, false)}
                    placeholder="Polaroid caption…"
                    className="w-full rounded-xl border border-sand bg-pure-white px-2.5 py-1.5 text-xs text-espresso"
                  />
                  <div className="flex flex-wrap gap-1">
                    {PHOTO_FILTERS.map((fl) => (
                      <button
                        key={fl.id}
                        type="button"
                        onClick={() => updateSelected({ filter: fl.id })}
                        className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${
                          selectedItem.filter === fl.id
                            ? "bg-[#C91670] text-pure-white border-[#C91670]"
                            : "bg-pure-white text-espresso border-sand"
                        }`}
                      >
                        {fl.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sliders */}
              <div className="space-y-2.5">
                <div>
                  <div className="flex justify-between text-[11px] text-muted-brown mb-1">
                    <span>Size</span>
                    <span className="font-mono">{selectedItem.scale.toFixed(1)}×</span>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={3.2}
                    step={0.05}
                    value={selectedItem.scale}
                    onChange={(e) => updateSelected({ scale: Number(e.target.value) }, false)}
                    className="w-full accent-[#C91670]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-muted-brown mb-1">
                    <span>Rotate</span>
                    <span className="font-mono">{selectedItem.rotation}°</span>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    value={selectedItem.rotation}
                    onChange={(e) => updateSelected({ rotation: Number(e.target.value) }, false)}
                    className="w-full accent-[#C91670]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-muted-brown mb-1">
                    <span>Opacity</span>
                    <span className="font-mono">{Math.round(selectedItem.opacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={1}
                    step={0.05}
                    value={selectedItem.opacity}
                    onChange={(e) => updateSelected({ opacity: Number(e.target.value) }, false)}
                    className="w-full accent-[#C91670]"
                  />
                </div>
              </div>

              {/* Colour */}
              {selectedItem.kind !== "photo" && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-brown">
                    Colour
                  </p>
                  <div className="grid grid-cols-5 gap-1.5">
                    {STUDIO_PALETTE.slice(0, 10).map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => updateSelected({ color: hex })}
                        className={`h-6 w-6 rounded-full border ${
                          selectedItem.color === hex
                            ? "ring-2 ring-[#302823] ring-offset-1"
                            : "border-sand"
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Layer Order & Center Align */}
              <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-sand/60">
                <button
                  type="button"
                  onClick={() => moveLayer("forward")}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-sand bg-pure-white py-1.5 text-[11px] font-medium text-espresso"
                >
                  <ArrowUp className="h-3 w-3" /> Front
                </button>
                <button
                  type="button"
                  onClick={() => moveLayer("backward")}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-sand bg-pure-white py-1.5 text-[11px] font-medium text-espresso"
                >
                  <ArrowDown className="h-3 w-3" /> Back
                </button>
                <button
                  type="button"
                  onClick={() => updateSelected({ x: CANVAS_W / 2 })}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-sand bg-pure-white py-1.5 text-[11px] font-medium text-espresso"
                >
                  <AlignCenter className="h-3 w-3" /> Center
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-3 text-xs text-muted-brown">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-espresso">
                Scrapbook Studio
              </p>
              <p className="leading-relaxed">
                Tap any sticker, text note, or Polaroid photo to drag, resize from the corner handle, or spin using the top handle.
              </p>
              <div className="rounded-xl border border-[#29C8D6]/40 bg-[#E9F9FB]/70 p-3 space-y-2 text-[11px] text-espresso">
                <div className="flex items-center gap-1.5 font-semibold text-[#1A97A3]">
                  <Users className="h-3.5 w-3.5" />
                  Solo Scrapbook Mode
                </div>
                <p>Progress auto-saves in your browser. Start a private room to create together.</p>
                <Link
                  href="/start"
                  className="inline-block rounded-full bg-[#29C8D6] px-3 py-1 font-semibold text-[#162224]"
                >
                  Start Private Room
                </Link>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
