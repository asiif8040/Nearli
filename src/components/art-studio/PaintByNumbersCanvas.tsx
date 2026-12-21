"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Download, Lock, RotateCcw, Save, Sparkles } from "lucide-react";
import { PAINT_BY_NUMBERS_PAGES } from "@/data/artStudioData";
import {
  downloadDataUrl,
  PBN_UNLOCK_KEY,
  saveArtworkToGallery,
  svgElementToPngDataUrl,
} from "./storage";

export function PaintByNumbersCanvas({ onSaved }: { onSaved?: (msg: string) => void }) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [unlockedCount, setUnlockedCount] = useState(1);
  const [pageIdx, setPageIdx] = useState(0);
  const [selectedNum, setSelectedNum] = useState(1);
  const [filledByPage, setFilledByPage] = useState<Record<string, Record<string, string>>>({});
  const [hintMsg, setHintMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(PBN_UNLOCK_KEY) || "1");
      if (saved >= 1 && saved <= PAINT_BY_NUMBERS_PAGES.length) {
        setUnlockedCount(saved);
      }
    } catch {
      // ignore
    }
  }, []);

  const page = PAINT_BY_NUMBERS_PAGES[pageIdx];
  const fills = filledByPage[page.id] || {};
  const filledTotal = Object.keys(fills).length;
  const totalRegions = page.regions.length;
  const completed = filledTotal >= totalRegions;
  const pct = Math.round((filledTotal / totalRegions) * 100);

  const handleRegionClick = (regionId: string, expectedNum?: number) => {
    if (!expectedNum) return;
    if (selectedNum !== expectedNum) {
      setHintMsg(`That region needs colour #${expectedNum}.`);
      window.setTimeout(() => setHintMsg(null), 1800);
      return;
    }
    const swatch = page.palette.find((p) => p.number === expectedNum);
    if (!swatch) return;

    const nextFills = { ...fills, [regionId]: swatch.hex };
    setFilledByPage((prev) => ({ ...prev, [page.id]: nextFills }));
    setHintMsg(null);

    if (Object.keys(nextFills).length >= totalRegions) {
      const nextUnlock = Math.min(PAINT_BY_NUMBERS_PAGES.length, Math.max(unlockedCount, pageIdx + 2));
      setUnlockedCount(nextUnlock);
      try {
        localStorage.setItem(PBN_UNLOCK_KEY, String(nextUnlock));
      } catch {
        // ignore
      }
    }
  };

  const handleReset = () => {
    setFilledByPage((prev) => ({ ...prev, [page.id]: {} }));
    setHintMsg(null);
  };

  const handleSave = async () => {
    if (!svgRef.current) return;
    const dataUrl = await svgElementToPngDataUrl(svgRef.current);
    saveArtworkToGallery({
      title: page.title,
      mode: "Paint by Numbers",
      creator: "You",
      dataUrl,
      pageId: page.id,
    });
    onSaved?.(`"${page.title}" saved to gallery!`);
  };

  const handleDownload = async () => {
    if (!svgRef.current) return;
    const dataUrl = await svgElementToPngDataUrl(svgRef.current);
    downloadDataUrl(dataUrl, `nearli-${page.id}.png`);
  };

  return (
    <div className="space-y-4">
      {/* Page Selector with Unlocks */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {PAINT_BY_NUMBERS_PAGES.map((p, idx) => {
          const locked = idx >= unlockedCount;
          return (
            <button
              key={p.id}
              type="button"
              disabled={locked}
              onClick={() => {
                setPageIdx(idx);
                setSelectedNum(1);
                setHintMsg(null);
              }}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                locked
                  ? "bg-soft-nude/50 text-muted-brown/60 border-sand cursor-not-allowed"
                  : idx === pageIdx
                    ? "bg-[#C91670] text-pure-white border-[#C91670]"
                    : "bg-pure-white text-espresso border-sand hover:border-[#C91670]"
              }`}
            >
              {locked && <Lock className="h-3 w-3" />}
              <span>{idx + 1}. {p.title}</span>
            </button>
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-muted-brown">
            {filledTotal}/{totalRegions} regions ({pct}%)
          </span>
          {hintMsg && (
            <span className="rounded-full bg-[#F5D5E5] px-3 py-1 text-[11px] font-medium text-[#C91670]">
              {hintMsg}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-full border border-sand bg-pure-white px-3 py-1.5 text-xs font-medium text-muted-brown hover:text-espresso"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C91670]/40 bg-[#F5D5E5]/60 px-3.5 py-1.5 text-xs font-semibold text-[#C91670]"
          >
            <Save className="h-3.5 w-3.5" /> Save
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#C91670] px-4 py-1.5 text-xs font-semibold text-pure-white"
          >
            <Download className="h-3.5 w-3.5" /> PNG
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-9 relative rounded-2xl border border-sand bg-[#FFFDF9] p-4 flex items-center justify-center">
          <svg
            ref={svgRef}
            viewBox={page.viewBox}
            className="w-full max-w-[660px] h-auto rounded-xl border border-sand/60 bg-white select-none"
          >
            {page.regions.map((region) => {
              const fill = fills[region.id];
              const isMatch = region.number === selectedNum && !fill;
              return (
                <g
                  key={region.id}
                  onClick={() => handleRegionClick(region.id, region.number)}
                  className="cursor-pointer"
                >
                  <path
                    d={region.d}
                    fill={fill || (isMatch ? "#F5D5E5" : "#FFFFFF")}
                    stroke="#302823"
                    strokeWidth={isMatch ? "3" : "2.2"}
                    strokeLinejoin="round"
                    className="transition-colors duration-200"
                  />
                  {!fill && region.number && region.cx !== undefined && region.cy !== undefined && (
                    <text
                      x={region.cx}
                      y={region.cy}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="20"
                      fontWeight="700"
                      fill={isMatch ? "#C91670" : "#756356"}
                      fontFamily="system-ui, sans-serif"
                      pointerEvents="none"
                    >
                      {region.number}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {completed && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 rounded-full bg-[#C91670] px-5 py-2 text-xs font-semibold text-pure-white shadow-lg">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Completed! {pageIdx + 1 < PAINT_BY_NUMBERS_PAGES.length ? "Next illustration unlocked." : "All scenes complete!"}</span>
            </div>
          )}
        </div>

        {/* Numbered Palette */}
        <div className="xl:col-span-3 space-y-3 rounded-2xl border border-sand bg-warm-ivory/70 p-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-espresso">{page.title}</h3>
            <p className="text-xs text-muted-brown mt-0.5">Match the number to fill each area.</p>
          </div>

          <div className="space-y-2">
            {page.palette.map((item) => {
              const allDone = page.regions
                .filter((r) => r.number === item.number)
                .every((r) => Boolean(fills[r.id]));
              return (
                <button
                  key={item.number}
                  type="button"
                  onClick={() => setSelectedNum(item.number)}
                  className={`w-full flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition ${
                    selectedNum === item.number
                      ? "border-[#C91670] bg-pure-white shadow-xs"
                      : "border-sand bg-pure-white/70 hover:bg-pure-white"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-espresso/20 text-xs font-bold"
                      style={{
                        backgroundColor: item.hex,
                        color: item.number === 1 ? "#302823" : item.hex === "#302823" || item.hex === "#756356" || item.hex === "#C91670" ? "#FFFFFF" : "#302823",
                      }}
                    >
                      {item.number}
                    </span>
                    <span className="text-xs font-medium text-espresso">{item.label}</span>
                  </div>
                  {allDone && <Check className="h-4 w-4 text-[#C91670]" />}
                </button>
              );
            })}
          </div>

          <div className="h-2 rounded-full bg-soft-nude overflow-hidden mt-2">
            <div
              className="h-full rounded-full bg-[#C91670] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
