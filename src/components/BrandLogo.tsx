"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  tone?: "dark" | "light";
  className?: string;
  showTagline?: boolean;
}

export function BrandLogo({
  tone = "dark",
  className,
  showTagline = false,
}: BrandLogoProps) {
  const isLight = tone === "light";

  return (
    <span className={cn("group inline-flex items-center gap-2.5 select-none", className)}>
      <span className="relative flex h-8 w-8 items-center justify-center">
        {/* Two connected dots symbolizing two people bridged by NEARLI */}
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="transition-transform duration-500 ease-out group-hover:scale-105"
        >
          <rect
            x="1"
            y="1"
            width="30"
            height="30"
            rx="10"
            fill={isLight ? "rgba(255,255,255,0.1)" : "#35233F"}
            stroke={isLight ? "rgba(255,255,255,0.22)" : "rgba(53,35,63,0.15)"}
          />
          <path
            d="M9.5 20C11.5 11.5 20.5 11.5 22.5 20"
            stroke={isLight ? "#C9B8F2" : "#F4DFE2"}
            strokeWidth="1.75"
            strokeLinecap="round"
            className="transition-all duration-500 group-hover:stroke-[#F28B82]"
          />
          <circle
            cx="9.5"
            cy="20"
            r="3.2"
            fill="#F28B82"
            className="transition-transform duration-500 origin-[9.5px_20px] group-hover:scale-110"
          />
          <circle
            cx="22.5"
            cy="20"
            r="3.2"
            fill="#C9B8F2"
            className="transition-transform duration-500 origin-[22.5px_20px] group-hover:scale-110"
          />
          <circle
            cx="16"
            cy="12.5"
            r="1.4"
            fill="#FAF7F2"
            className="opacity-85 transition-opacity duration-500 group-hover:opacity-100"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-xl font-semibold tracking-[0.06em]",
            isLight ? "text-ivory" : "text-plum"
          )}
        >
          NEARLI
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-0.5 text-[10px] font-medium tracking-[0.14em] uppercase",
              isLight ? "text-ivory/60" : "text-muted"
            )}
          >
            Near · lee
          </span>
        )}
      </span>
    </span>
  );
}
