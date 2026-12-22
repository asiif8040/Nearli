"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Download,
  Eraser,
  Pause,
  PenTool,
  Play,
  RotateCcw,
  Save,
  Shuffle,
  Trash2,
  Undo2,
  Redo2,
  Timer,
} from "lucide-react";
import { DRAW_CHALLENGES, STUDIO_PALETTE } from "@/data/artStudioData";
import { downloadDataUrl, saveArtworkToGallery } from "./storage";

type BrushStyle = "round" | "marker" | "calligraphy" | "soft";

interface FreeDrawCanvasProps {
  isChallengeMode?: boolean;
  onSaved?: (msg: string) => void;
}

export function FreeDrawCanvas({ isChallengeMode = false, onSaved }: FreeDrawCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [color, setColor] = useState("#C91670");
  const [brushStyle, setBrushStyle] = useState<BrushStyle>("round");
  const [size, setSize] = useState(6);
  const [opacity, setOpacity] = useState(1);
  const [eraser, setEraser] = useState(false);
  const [activeArtist, setActiveArtist] = useState<"you" | "partner">("you");
  const [confirmClear, setConfirmClear] = useState(false);

  // Undo / Redo snapshots
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);

  // Challenge state
  const [challengeIdx, setChallengeIdx] = useState(0);
  const challenge = DRAW_CHALLENGES[challengeIdx];
  const [timeLeft, setTimeLeft] = useState(challenge.seconds);
  const [timerRunning, setTimerRunning] = useState(false);

  const pushSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const snap = canvas.toDataURL("image/png");
    setHistory((prev) => {
      const next = prev.slice(0, historyIdx + 1);
      next.push(snap);
      return next.slice(-24);
    });
    setHistoryIdx((prev) => Math.min(prev + 1, 23));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFFDF9";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const initial = canvas.toDataURL("image/png");
    setHistory([initial]);
    setHistoryIdx(0);
  }, [isChallengeMode]);

  useEffect(() => {
    if (!isChallengeMode || !timerRunning) return;
    if (timeLeft <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [isChallengeMode, timerRunning, timeLeft]);

  const restoreSnapshot = (idx: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const snap = history[idx];
    if (!canvas || !ctx || !snap) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = snap;
  };

  const handleUndo = () => {
    if (historyIdx <= 0) return;
    const nextIdx = historyIdx - 1;
    setHistoryIdx(nextIdx);
    restoreSnapshot(nextIdx);
  };

  const handleRedo = () => {
    if (historyIdx >= history.length - 1) return;
    const nextIdx = historyIdx + 1;
    setHistoryIdx(nextIdx);
    restoreSnapshot(nextIdx);
  };

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getCoords(e);
    const strokeColor = eraser ? "#FFFDF9" : color;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = brushStyle === "calligraphy" ? "square" : "round";
    ctx.lineJoin = "round";
    ctx.globalAlpha = eraser ? 1 : brushStyle === "marker" ? Math.min(opacity, 0.55) : opacity;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = eraser
      ? size * 2.4
      : brushStyle === "marker"
        ? size * 1.9
        : brushStyle === "soft"
          ? size * 1.6
          : size;
    if (!eraser && brushStyle === "soft") {
      ctx.shadowColor = strokeColor;
      ctx.shadowBlur = size * 1.3;
    } else {
      ctx.shadowBlur = 0;
    }
    setDrawing(true);
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    if (!drawing) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx) {
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    }
    setDrawing(false);
    pushSnapshot();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.fillStyle = "#FFFDF9";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setConfirmClear(false);
    pushSnapshot();
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    saveArtworkToGallery({
      title: isChallengeMode ? challenge.title : "Freehand Masterpiece",
      mode: isChallengeMode ? "Draw Challenge" : "Draw Anything",
      creator: isChallengeMode ? "You & Partner" : "You",
      dataUrl,
    });
    onSaved?.("Saved to Our Little Masterpieces!");
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    downloadDataUrl(
      canvas.toDataURL("image/png"),
      `nearli-${isChallengeMode ? "challenge" : "drawing"}-${Date.now()}.png`
    );
  };

  const pickRandomChallenge = () => {
    const next = (challengeIdx + 1 + Math.floor(Math.random() * (DRAW_CHALLENGES.length - 1))) % DRAW_CHALLENGES.length;
    setChallengeIdx(next);
    setTimeLeft(DRAW_CHALLENGES[next].seconds);
    setTimerRunning(false);
  };

  return (
    <div className="space-y-4">
      {/* Challenge Prompt Banner */}
      {isChallengeMode && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#E98AB8]/50 bg-[#F5D5E5]/45 px-5 py-4">
          <div className="space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C91670]">
              One Canvas · Two Artists
            </span>
            <h3 className="font-display text-lg sm:text-xl font-semibold text-espresso">
              {challenge.title}
            </h3>
            <p className="text-xs text-muted-brown">{challenge.tip}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-pure-white border border-sand px-3.5 py-1.5 font-mono text-sm font-semibold text-espresso">
              <Timer className="h-3.5 w-3.5 text-[#C91670]" />
              {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
            </div>
            <button
              type="button"
              onClick={() => setTimerRunning((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C91670] px-3.5 py-1.5 text-xs font-semibold text-pure-white hover:bg-[#A6115B]"
            >
              {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {timerRunning ? "Pause" : "Start"}
            </button>
            <button
              type="button"
              onClick={pickRandomChallenge}
              className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-pure-white px-3.5 py-1.5 text-xs font-semibold text-espresso hover:border-[#C91670]"
            >
              <Shuffle className="h-3.5 w-3.5" />
              New
            </button>
          </div>
        </div>
      )}

      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={historyIdx <= 0}
            className="inline-flex items-center gap-1 rounded-full border border-sand bg-pure-white px-3 py-1.5 text-xs font-medium text-espresso disabled:opacity-40 hover:border-espresso"
          >
            <Undo2 className="h-3.5 w-3.5" /> Undo
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={historyIdx >= history.length - 1}
            className="inline-flex items-center gap-1 rounded-full border border-sand bg-pure-white px-3 py-1.5 text-xs font-medium text-espresso disabled:opacity-40 hover:border-espresso"
          >
            <Redo2 className="h-3.5 w-3.5" /> Redo
          </button>
          {confirmClear ? (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F5D5E5] px-3 py-1 text-xs">
              <span className="font-medium text-espresso">Clear canvas?</span>
              <button
                type="button"
                onClick={clearCanvas}
                className="font-semibold text-[#C91670] hover:underline"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="text-muted-brown hover:underline"
              >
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

      {/* Main Canvas + Right Tool Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-9 rounded-2xl border border-sand bg-[#FFFDF9] overflow-hidden shadow-inner touch-none">
          <canvas
            ref={canvasRef}
            width={1000}
            height={600}
            onPointerDown={startDraw}
            onPointerMove={moveDraw}
            onPointerUp={endDraw}
            onPointerCancel={endDraw}
            className="block w-full h-auto cursor-crosshair"
          />
        </div>

        {/* Right Controls */}
        <div className="xl:col-span-3 space-y-4 rounded-2xl border border-sand bg-warm-ivory/70 p-4">
          {isChallengeMode && (
            <div className="space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-brown">
                Active Artist Colour
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveArtist("you");
                    setColor("#C91670");
                    setEraser(false);
                  }}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold border transition ${
                    activeArtist === "you"
                      ? "bg-[#C91670] text-pure-white border-[#C91670]"
                      : "bg-pure-white text-espresso border-sand"
                  }`}
                >
                  You
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveArtist("partner");
                    setColor("#29C8D6");
                    setEraser(false);
                  }}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold border transition ${
                    activeArtist === "partner"
                      ? "bg-[#29C8D6] text-[#162224] border-[#29C8D6]"
                      : "bg-pure-white text-espresso border-sand"
                  }`}
                >
                  Partner
                </button>
              </div>
            </div>
          )}

          {/* Brush Styles */}
          <div className="space-y-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-brown">
              Brush Style
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: "round", label: "Pen" },
                  { id: "marker", label: "Marker" },
                  { id: "calligraphy", label: "Calligraphy" },
                  { id: "soft", label: "Soft Glow" },
                ] as const
              ).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setBrushStyle(b.id);
                    setEraser(false);
                  }}
                  className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-medium transition ${
                    brushStyle === b.id && !eraser
                      ? "bg-[#C91670] text-pure-white border-[#C91670]"
                      : "bg-pure-white text-espresso border-sand hover:border-espresso/40"
                  }`}
                >
                  <PenTool className="h-3 w-3" />
                  {b.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setEraser((v) => !v)}
              className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                eraser
                  ? "bg-espresso text-pure-white border-espresso"
                  : "bg-pure-white text-espresso border-sand hover:border-espresso"
              }`}
            >
              <Eraser className="h-3.5 w-3.5" /> Eraser
            </button>
          </div>

          {/* Size & Opacity */}
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-[11px] text-muted-brown mb-1">
                <span>Brush Size</span>
                <span className="font-mono text-espresso">{size}px</span>
              </div>
              <input
                type="range"
                min={2}
                max={36}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="w-full accent-[#C91670]"
              />
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-muted-brown mb-1">
                <span>Opacity</span>
                <span className="font-mono text-espresso">{Math.round(opacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.15}
                max={1}
                step={0.05}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="w-full accent-[#C91670]"
              />
            </div>
          </div>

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
                  onChange={(e) => {
                    setColor(e.target.value);
                    setEraser(false);
                  }}
                  className="h-4 w-4 rounded cursor-pointer border-0 bg-transparent p-0"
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
                    setEraser(false);
                  }}
                  className={`h-7 w-7 rounded-full border transition-transform hover:scale-110 ${
                    color === hex && !eraser
                      ? "ring-2 ring-offset-2 ring-[#302823] scale-110"
                      : "border-sand"
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setTimeLeft(challenge.seconds);
              setTimerRunning(false);
              clearCanvas();
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-sand bg-pure-white px-3 py-2 text-xs font-medium text-muted-brown hover:text-espresso"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Canvas
          </button>
        </div>
      </div>
    </div>
  );
}
