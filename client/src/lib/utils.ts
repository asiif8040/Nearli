import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTimeInZone(timezone: string, date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(date);
  } catch {
    return "--:--";
  }
}

export function getDayPeriodInZone(timezone: string, date: Date = new Date()): string {
  try {
    const hour = Number(
      new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        hour: "numeric",
        hour12: false,
      }).format(date)
    );
    if (hour >= 5 && hour < 12) return "Morning";
    if (hour >= 12 && hour < 17) return "Afternoon";
    if (hour >= 17 && hour < 21) return "Evening";
    return "Late night";
  } catch {
    return "Now";
  }
}

const PRODUCTION_SITE_URL = "https://nearli-web.vercel.app";

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");

  if (!configured) {
    return PRODUCTION_SITE_URL;
  }

  try {
    const parsed = new URL(configured);
    const host = parsed.hostname.toLowerCase();
    // Never allow a backend Render/API host to be used as the frontend SEO/canonical URL
    if (host.endsWith(".onrender.com") || (apiUrl && configured === apiUrl)) {
      return PRODUCTION_SITE_URL;
    }
    if (
      process.env.NODE_ENV === "production" &&
      (host === "localhost" || host === "127.0.0.1")
    ) {
      return PRODUCTION_SITE_URL;
    }
    return configured;
  } catch {
    return PRODUCTION_SITE_URL;
  }
}
