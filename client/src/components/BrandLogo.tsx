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
      <span className="relative flex h-6 w-6 items-center justify-center">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="transition-transform duration-500 ease-out group-hover:scale-105"
        >
          <path
            d="M4 15C7.5 6.5 16.5 6.5 20 15"
            stroke={isLight ? "#D8C5B3" : "#AA9788"}
            strokeWidth="1.4"
            strokeLinecap="round"
            className={isLight ? "transition-colors duration-300 group-hover:stroke-[#D8AAA5]" : "transition-colors duration-300 group-hover:stroke-[#C91670]"}
          />
          <circle
            cx="4"
            cy="15"
            r="2.8"
            fill={isLight ? "#F7F3ED" : "#29C8D6"}
            className="transition-transform duration-300 origin-[4px_15px] group-hover:scale-110"
          />
          <circle
            cx="20"
            cy="15"
            r="2.8"
            fill={isLight ? "#D8AAA5" : "#C91670"}
            className="transition-transform duration-300 origin-[20px_15px] group-hover:scale-110"
          />
        </svg>
      </span>
      <span className="flex items-baseline gap-2 leading-none">
        <span
          className={cn(
            "font-display text-[17px] font-semibold tracking-[0.14em] uppercase",
            isLight ? "text-warm-ivory" : "text-espresso"
          )}
        >
          NEARLI
        </span>
        {showTagline && (
          <span
            className={cn(
              "text-[10px] font-medium tracking-[0.14em] uppercase",
              isLight ? "text-warm-ivory/50" : "text-muted-brown"
            )}
          >
            For Two
          </span>
        )}
      </span>
    </span>
  );
}
