"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

export type FillTool = "fill" | "brush" | "eraser" | "eyedropper" | "pan";

export interface RegionFillEvent {
  regionId: number;
  color: string;
}

interface FloodFillColoringEngineProps {
  imageSrc: string;
  title: string;
  tool: FillTool;
  color: string;
  brushSize: number;
  zoom: number;
  lineThreshold: number;
  sealGaps: boolean;
  resetToken: number;
  undoToken: number;
  redoToken: number;
  onHistoryChange?: (canUndo: boolean, canRedo: boolean) => void;
  onRegionCountChange?: (count: number) => void;
  onColorPicked?: (hex: string) => void;
  onRegionFill?: (evt: RegionFillEvent) => void;
  exportRef?: React.MutableRefObject<(() => string | null) | null>;
}

const MAX_HISTORY = 24;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
      .join("")
  );
}

export function FloodFillColoringEngine({
  imageSrc,
  title,
  tool,
  color,
  brushSize,
  zoom,
  lineThreshold,
  sealGaps,
  resetToken,
  undoToken,
  redoToken,
  onHistoryChange,
  onRegionCountChange,
  onColorPicked,
  onRegionFill,
  exportRef,
}: FloodFillColoringEngineProps) {
  const colorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hoverCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lineCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Pre-segmented connected-component map: regionId per pixel (0 = ink boundary)
  const regionMapRef = useRef<Int32Array | null>(null);
  // Pre-indexed pixel list per regionId for instant O(|region|) fills & hover previews
  const regionPixelsRef = useRef<Map<number, number[]>>(new Map());
  const dimensionsRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const hoveredRegionRef = useRef<number>(0);

  // History snapshots
  const historyRef = useRef<ImageData[]>([]);
  const historyIdxRef = useRef<number>(-1);
  const isDrawingRef = useRef(false);
  const panRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });

  const lastUndoRef = useRef(undoToken);
  const lastRedoRef = useRef(redoToken);
  const lastResetRef = useRef(resetToken);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const notifyHistory = useCallback(() => {
    onHistoryChange?.(
      historyIdxRef.current > 0,
      historyIdxRef.current < historyRef.current.length - 1
    );
  }, [onHistoryChange]);

  const pushHistory = useCallback(() => {
    const canvas = colorCanvasRef.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx) return;
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const sliced = historyRef.current.slice(0, historyIdxRef.current + 1);
    sliced.push(snap);
    if (sliced.length > MAX_HISTORY) sliced.shift();
    historyRef.current = sliced;
    historyIdxRef.current = sliced.length - 1;
    notifyHistory();
  }, [notifyHistory]);

  // Clear hover overlay when switching image/tool
  const clearHover = useCallback(() => {
    const hc = hoverCanvasRef.current;
    const hctx = hc?.getContext("2d");
    if (hc && hctx) hctx.clearRect(0, 0, hc.width, hc.height);
    hoveredRegionRef.current = 0;
  }, []);

  // Build strict ink wall mask + optional 1px gap-seal + Connected-Component Region Map
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setPanOffset({ x: 0, y: 0 });

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      const colorCanvas = colorCanvasRef.current;
      const hoverCanvas = hoverCanvasRef.current;
      const lineCanvas = lineCanvasRef.current;
      if (!colorCanvas || !hoverCanvas || !lineCanvas) return;

      const maxDim = 920;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      dimensionsRef.current = { w, h };

      colorCanvas.width = w;
      colorCanvas.height = h;
      hoverCanvas.width = w;
      hoverCanvas.height = h;
      lineCanvas.width = w;
      lineCanvas.height = h;

      const colorCtx = colorCanvas.getContext("2d", { willReadFrequently: true });
      const lineCtx = lineCanvas.getContext("2d", { willReadFrequently: true });
      if (!colorCtx || !lineCtx) return;

      // Pure white base colour layer
      colorCtx.fillStyle = "#FFFFFF";
      colorCtx.fillRect(0, 0, w, h);

      // Draw crisp line art on top layer
      lineCtx.fillStyle = "#FFFFFF";
      lineCtx.fillRect(0, 0, w, h);
      lineCtx.drawImage(img, 0, 0, w, h);

      const lineData = lineCtx.getImageData(0, 0, w, h);
      const px = lineData.data;
      const rawWall = new Uint8Array(w * h);

      // Step 1: High-sensitivity boundary mask (captures anti-aliased thin strokes)
      for (let i = 0; i < w * h; i++) {
        const idx = i * 4;
        const lum = 0.299 * px[idx] + 0.587 * px[idx + 1] + 0.114 * px[idx + 2];
        if (lum < lineThreshold) {
          rawWall[i] = 1;
          // Crisp dark ink display pixel
          px[idx] = 24;
          px[idx + 1] = 20;
          px[idx + 2] = 18;
          px[idx + 3] = 255;
        } else {
          rawWall[i] = 0;
          px[idx] = 255;
          px[idx + 1] = 255;
          px[idx + 2] = 255;
          px[idx + 3] = 255;
        }
      }
      lineCtx.putImageData(lineData, 0, 0);

      // Step 2: Optional 1px morphological gap sealing for region segmentation ONLY
      // (Does not thicken the visible displayed line art!)
      let segWall = rawWall;
      if (sealGaps) {
        segWall = new Uint8Array(rawWall);
        for (let y = 1; y < h - 1; y++) {
          const row = y * w;
          for (let x = 1; x < w - 1; x++) {
            const pos = row + x;
            if (rawWall[pos] === 1) continue;
            // Seal a 1px pinhole if sandwiched between two opposite ink walls
            if (
              (rawWall[pos - 1] === 1 && rawWall[pos + 1] === 1) ||
              (rawWall[pos - w] === 1 && rawWall[pos + w] === 1) ||
              (rawWall[pos - w - 1] === 1 && rawWall[pos + w + 1] === 1) ||
              (rawWall[pos - w + 1] === 1 && rawWall[pos + w - 1] === 1)
            ) {
              segWall[pos] = 1;
            }
          }
        }
      }

      // Step 3: Connected-Component Labeling (every enclosed area gets a unique regionId)
      const regionMap = new Int32Array(w * h); // 0 = ink / unassigned
      const regionPixels = new Map<number, number[]>();
      let nextRegionId = 1;
      const stack: number[] = [];

      for (let i = 0; i < w * h; i++) {
        if (segWall[i] === 1 || regionMap[i] !== 0) continue;

        const id = nextRegionId++;
        const pixels: number[] = [];
        stack.push(i);
        regionMap[i] = id;

        while (stack.length > 0) {
          const pos = stack.pop()!;
          pixels.push(pos);
          const x = pos % w;
          const y = (pos - x) / w;

          if (x > 0) {
            const n = pos - 1;
            if (segWall[n] === 0 && regionMap[n] === 0) {
              regionMap[n] = id;
              stack.push(n);
            }
          }
          if (x < w - 1) {
            const n = pos + 1;
            if (segWall[n] === 0 && regionMap[n] === 0) {
              regionMap[n] = id;
              stack.push(n);
            }
          }
          if (y > 0) {
            const n = pos - w;
            if (segWall[n] === 0 && regionMap[n] === 0) {
              regionMap[n] = id;
              stack.push(n);
            }
          }
          if (y < h - 1) {
            const n = pos + w;
            if (segWall[n] === 0 && regionMap[n] === 0) {
              regionMap[n] = id;
              stack.push(n);
            }
          }
        }

        regionPixels.set(id, pixels);
      }

      regionMapRef.current = regionMap;
      regionPixelsRef.current = regionPixels;
      onRegionCountChange?.(regionPixels.size);

      // Initialize history
      const initial = colorCtx.getImageData(0, 0, w, h);
      historyRef.current = [initial];
      historyIdxRef.current = 0;
      notifyHistory();
      setLoading(false);
    };
    img.onerror = () => {
      if (cancelled) return;
      setError("Could not load this colouring page.");
      setLoading(false);
    };
    img.src = imageSrc;

    return () => {
      cancelled = true;
    };
  }, [imageSrc, lineThreshold, sealGaps, notifyHistory, onRegionCountChange]);

  // Composite PNG exporter (colour layer underneath + razor-sharp ink layer multiplied on top)
  useEffect(() => {
    if (!exportRef) return;
    exportRef.current = () => {
      const colorCanvas = colorCanvasRef.current;
      const lineCanvas = lineCanvasRef.current;
      if (!colorCanvas || !lineCanvas) return null;
      const out = document.createElement("canvas");
      out.width = colorCanvas.width;
      out.height = colorCanvas.height;
      const ctx = out.getContext("2d");
      if (!ctx) return null;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.drawImage(colorCanvas, 0, 0);
      ctx.globalCompositeOperation = "multiply";
      ctx.drawImage(lineCanvas, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      return out.toDataURL("image/png");
    };
    return () => {
      if (exportRef) exportRef.current = null;
    };
  }, [exportRef]);

  // Undo / Redo / Reset handlers
  useEffect(() => {
    if (undoToken === lastUndoRef.current) return;
    lastUndoRef.current = undoToken;
    if (historyIdxRef.current <= 0) return;
    historyIdxRef.current -= 1;
    const snap = historyRef.current[historyIdxRef.current];
    const ctx = colorCanvasRef.current?.getContext("2d", { willReadFrequently: true });
    if (ctx && snap) {
      ctx.putImageData(snap, 0, 0);
      notifyHistory();
    }
  }, [undoToken, notifyHistory]);

  useEffect(() => {
    if (redoToken === lastRedoRef.current) return;
    lastRedoRef.current = redoToken;
    if (historyIdxRef.current >= historyRef.current.length - 1) return;
    historyIdxRef.current += 1;
    const snap = historyRef.current[historyIdxRef.current];
    const ctx = colorCanvasRef.current?.getContext("2d", { willReadFrequently: true });
    if (ctx && snap) {
      ctx.putImageData(snap, 0, 0);
      notifyHistory();
    }
  }, [redoToken, notifyHistory]);

  useEffect(() => {
    if (resetToken === lastResetRef.current) return;
    lastResetRef.current = resetToken;
    const canvas = colorCanvasRef.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    pushHistory();
  }, [resetToken, pushHistory]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = colorCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(canvas.width - 1, Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width))),
      y: Math.max(0, Math.min(canvas.height - 1, Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height))),
    };
  };

  // Instant O(|region|) pre-segmented fill with 1px halo-free tucking
  const fillRegionById = (regionId: number, fillHex: string) => {
    const canvas = colorCanvasRef.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    const pixels = regionPixelsRef.current.get(regionId);
    if (!canvas || !ctx || !pixels || pixels.length === 0) return;

    const { w, h } = dimensionsRef.current;
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const [fr, fg, fb] = hexToRgb(fillHex);

    for (let k = 0; k < pixels.length; k++) {
      const pos = pixels[k];
      const idx = pos * 4;
      data[idx] = fr;
      data[idx + 1] = fg;
      data[idx + 2] = fb;
      data[idx + 3] = 255;

      // Subtle 1px halo tuck underneath the crisp multiply line art
      const x = pos % w;
      const y = (pos - x) / w;
      const rm = regionMapRef.current;
      if (rm) {
        if (x > 0 && rm[pos - 1] === 0) {
          const ni = (pos - 1) * 4;
          data[ni] = fr; data[ni + 1] = fg; data[ni + 2] = fb; data[ni + 3] = 255;
        }
        if (x < w - 1 && rm[pos + 1] === 0) {
          const ni = (pos + 1) * 4;
          data[ni] = fr; data[ni + 1] = fg; data[ni + 2] = fb; data[ni + 3] = 255;
        }
        if (y > 0 && rm[pos - w] === 0) {
          const ni = (pos - w) * 4;
          data[ni] = fr; data[ni + 1] = fg; data[ni + 2] = fb; data[ni + 3] = 255;
        }
        if (y < h - 1 && rm[pos + w] === 0) {
          const ni = (pos + w) * 4;
          data[ni] = fr; data[ni + 1] = fg; data[ni + 2] = fb; data[ni + 3] = 255;
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    pushHistory();
    onRegionFill?.({ regionId, color: fillHex });
  };

  // Draw subtle translucent hover preview for the exact enclosed region
  const drawHoverPreview = (regionId: number) => {
    const hc = hoverCanvasRef.current;
    const hctx = hc?.getContext("2d");
    if (!hc || !hctx) return;
    if (regionId === hoveredRegionRef.current) return;
    hoveredRegionRef.current = regionId;

    hctx.clearRect(0, 0, hc.width, hc.height);
    if (regionId === 0 || tool !== "fill") return;

    const pixels = regionPixelsRef.current.get(regionId);
    if (!pixels || pixels.length === 0) return;

    // Skip highlighting the massive outer background border unless zoomed in
    const { w, h } = dimensionsRef.current;
    const imgData = hctx.createImageData(w, h);
    const data = imgData.data;
    const [r, g, b] = hexToRgb(color);
    const alpha = pixels.length > w * h * 0.4 ? 28 : 58;

    for (let k = 0; k < pixels.length; k++) {
      const idx = pixels[k] * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = alpha;
    }
    hctx.putImageData(imgData, 0, 0);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = colorCanvasRef.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    const rm = regionMapRef.current;
    if (!canvas || !ctx || loading || error) return;

    if (tool === "pan") {
      canvas.setPointerCapture(e.pointerId);
      panRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        origX: panOffset.x,
        origY: panOffset.y,
      };
      return;
    }

    const { x, y } = getCoords(e);
    const pos = y * dimensionsRef.current.w + x;

    if (tool === "eyedropper") {
      const px = ctx.getImageData(x, y, 1, 1).data;
      onColorPicked?.(rgbToHex(px[0], px[1], px[2]));
      return;
    }

    if (tool === "fill") {
      if (!rm) return;
      const regionId = rm[pos];
      if (regionId > 0) fillRegionById(regionId, color);
      return;
    }

    // Brush or Eraser
    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = tool === "eraser" ? "#FFFFFF" : color;
    ctx.lineWidth = tool === "eraser" ? brushSize * 1.8 : brushSize;
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (panRef.current) {
      setPanOffset({
        x: panRef.current.origX + (e.clientX - panRef.current.startX),
        y: panRef.current.origY + (e.clientY - panRef.current.startY),
      });
      return;
    }

    if (tool === "fill" && !loading && !error) {
      const rm = regionMapRef.current;
      if (!rm) return;
      const { x, y } = getCoords(e);
      const pos = y * dimensionsRef.current.w + x;
      drawHoverPreview(rm[pos] || 0);
      return;
    }

    if (!isDrawingRef.current) return;
    const ctx = colorCanvasRef.current?.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (panRef.current) {
      panRef.current = null;
      return;
    }
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    pushHistory();
  };

  return (
    <div className="relative w-full flex items-center justify-center min-h-[380px] overflow-hidden">
      {loading && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-2 bg-[#FFFDF9]/92 rounded-xl">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#C91670] border-t-transparent" />
          <p className="text-xs font-medium text-muted-brown">Segmenting enclosed colouring regions…</p>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-sand bg-warm-ivory p-6 text-center text-xs text-muted-brown">
          {error}
        </div>
      )}

      <div
        className="relative max-w-[540px] w-full rounded-xl border border-sand bg-white shadow-sm overflow-hidden transition-transform duration-150 origin-center touch-none"
        style={{ transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})` }}
      >
        {/* Base Colour Layer */}
        <canvas
          ref={colorCanvasRef}
          aria-label={`Colouring canvas for ${title}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={clearHover}
          className={`block w-full h-auto ${
            tool === "pan"
              ? "cursor-grab active:cursor-grabbing"
              : tool === "eyedropper"
                ? "cursor-copy"
                : tool === "fill"
                  ? "cursor-crosshair"
                  : "cursor-cell"
          }`}
        />
        {/* Live Exact-Region Hover Highlight Overlay */}
        <canvas
          ref={hoverCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full"
        />
        {/* Razor-sharp B&W Ink Outline Layer ALWAYS on top */}
        <canvas
          ref={lineCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full mix-blend-multiply"
        />
      </div>
    </div>
  );
}
