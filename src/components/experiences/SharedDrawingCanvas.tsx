"use client";

import React, { useEffect, useRef, useState } from "react";
import { Download, Eraser, Trash2, Palette } from "lucide-react";
import { cn } from "@/lib/utils";

const COLORS = ["#35233F", "#F28B82", "#9F87DF", "#202033", "#E06E64", "#4E9A81", "#E9B44C"];
const BRUSH_SIZES = [3, 6, 12, 20];

export function SharedDrawingCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [color, setColor] = useState(COLORS[0]);
  const [size, setSize] = useState(6);
  const [eraser, setEraser] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = eraser ? "#FFFFFF" : color;
    ctx.lineWidth = eraser ? size * 2.2 : size;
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
    setDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `nearli-sketch-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div id="draw" className="rounded-[32px] border border-border-warm bg-white p-5 sm:p-8 shadow-editorial space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-coral-deep">
            <Palette className="h-3.5 w-3.5" />
            Draw Together
          </span>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-medium text-plum">
            Shared Sketch Canvas
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEraser((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
              eraser
                ? "bg-plum text-ivory border-plum"
                : "bg-white text-plum border-border-warm hover:bg-ivory"
            )}
          >
            <Eraser className="h-3.5 w-3.5" />
            Eraser
          </button>
          <button
            type="button"
            onClick={clearCanvas}
            className="inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-white px-3.5 py-1.5 text-xs font-semibold text-muted hover:text-plum"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
          <button
            type="button"
            onClick={downloadPng}
            className="inline-flex items-center gap-1.5 rounded-full bg-coral px-4 py-1.5 text-xs font-semibold text-midnight hover:bg-coral-deep hover:text-ivory"
          >
            <Download className="h-3.5 w-3.5" />
            Save PNG
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-warm bg-ivory/75 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          {COLORS.map((swatch) => (
            <button
              key={swatch}
              type="button"
              aria-label={`Select color ${swatch}`}
              onClick={() => {
                setColor(swatch);
                setEraser(false);
              }}
              className={cn(
                "h-7 w-7 rounded-full border-2 transition-transform",
                color === swatch && !eraser
                  ? "border-plum scale-110"
                  : "border-white shadow-xs"
              )}
              style={{ backgroundColor: swatch }}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-muted mr-1">Brush</span>
          {BRUSH_SIZES.map((bs) => (
            <button
              key={bs}
              type="button"
              onClick={() => setSize(bs)}
              aria-label={`Brush size ${bs}`}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full border transition",
                size === bs
                  ? "border-plum bg-blush/70"
                  : "border-border-warm bg-white hover:bg-ivory"
              )}
            >
              <span
                className="rounded-full bg-plum"
                style={{ width: Math.max(4, bs * 0.75), height: Math.max(4, bs * 0.75) }}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Canvas */}
      <div className="overflow-hidden rounded-2xl border border-border-warm bg-white touch-none">
        <canvas
          ref={canvasRef}
          width={960}
          height={480}
          onPointerDown={startDraw}
          onPointerMove={moveDraw}
          onPointerUp={endDraw}
          onPointerCancel={endDraw}
          className="block w-full h-auto cursor-crosshair"
        />
      </div>
      <p className="text-xs text-muted">
        Works seamlessly with mouse, trackpad, or touch. Save your finished doodle as a PNG or drop it into your Digital Scrapbook below.
      </p>
    </div>
  );
}
