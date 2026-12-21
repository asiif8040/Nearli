import React from "react";

export type DoodleBgId = "ivory" | "blush" | "lavender" | "white" | "dots" | "grid";

export interface DoodleBackground {
  id: DoodleBgId;
  label: string;
  baseColor: string;
  swatch: string;
  pattern?: "dots" | "grid";
}

export const DOODLE_BACKGROUNDS: DoodleBackground[] = [
  { id: "ivory", label: "Warm Ivory", baseColor: "#F7F3ED", swatch: "#F7F3ED" },
  { id: "blush", label: "Pale Blush", baseColor: "#FBF0F5", swatch: "#F5D5E5" },
  { id: "lavender", label: "Soft Lavender", baseColor: "#F4F1F8", swatch: "#D8D0DF" },
  { id: "white", label: "Pure White", baseColor: "#FFFFFF", swatch: "#FFFFFF" },
  { id: "dots", label: "Dot Journal", baseColor: "#FFFBF5", swatch: "#EFE6D8", pattern: "dots" },
  { id: "grid", label: "Scrapbook Grid", baseColor: "#FFFDF9", swatch: "#EAE2D7", pattern: "grid" },
];

export type StickerCategory =
  | "Love & Romance"
  | "Cute & Playful"
  | "Memories"
  | "Decorative";

export interface StickerDef {
  id: string;
  label: string;
  category: StickerCategory;
  defaultColor: string;
}

export const STICKER_CATEGORIES: StickerCategory[] = [
  "Love & Romance",
  "Cute & Playful",
  "Memories",
  "Decorative",
];

export const DOODLE_STICKER_LIBRARY: StickerDef[] = [
  // Love & Romance
  { id: "heart", label: "Heart", category: "Love & Romance", defaultColor: "#C91670" },
  { id: "double-heart", label: "Two Hearts", category: "Love & Romance", defaultColor: "#E98AB8" },
  { id: "heart-arrow", label: "Cupid Arrow", category: "Love & Romance", defaultColor: "#C91670" },
  { id: "love-letter", label: "Love Letter", category: "Love & Romance", defaultColor: "#F5D5E5" },
  { id: "bow", label: "Ribbon Bow", category: "Love & Romance", defaultColor: "#E98AB8" },
  { id: "rose", label: "Rose", category: "Love & Romance", defaultColor: "#C91670" },
  { id: "ring", label: "Promise Ring", category: "Love & Romance", defaultColor: "#F6DF8D" },
  { id: "gift", label: "Gift Box", category: "Love & Romance", defaultColor: "#F5D5E5" },

  // Cute & Playful
  { id: "teddy", label: "Teddy Bear", category: "Cute & Playful", defaultColor: "#D8C5B3" },
  { id: "cat", label: "Cute Cat", category: "Cute & Playful", defaultColor: "#E9DED2" },
  { id: "smile", label: "Smiley", category: "Cute & Playful", defaultColor: "#F6DF8D" },
  { id: "cloud", label: "Cloud", category: "Cute & Playful", defaultColor: "#A9E8EE" },
  { id: "rainbow", label: "Rainbow", category: "Cute & Playful", defaultColor: "#E98AB8" },
  { id: "butterfly", label: "Butterfly", category: "Cute & Playful", defaultColor: "#29C8D6" },
  { id: "strawberry", label: "Strawberry", category: "Cute & Playful", defaultColor: "#F28B82" },
  { id: "star", label: "Star", category: "Cute & Playful", defaultColor: "#F6DF8D" },

  // Memories
  { id: "camera", label: "Camera", category: "Memories", defaultColor: "#D8D0DF" },
  { id: "ticket", label: "Date Ticket", category: "Memories", defaultColor: "#F7C59F" },
  { id: "pin", label: "Location Pin", category: "Memories", defaultColor: "#C91670" },
  { id: "calendar", label: "Calendar", category: "Memories", defaultColor: "#F5D5E5" },
  { id: "film", label: "Film Strip", category: "Memories", defaultColor: "#302823" },
  { id: "tag", label: "Memory Tag", category: "Memories", defaultColor: "#E9DED2" },

  // Decorative
  { id: "sparkle", label: "Sparkle", category: "Decorative", defaultColor: "#29C8D6" },
  { id: "flower", label: "Flower", category: "Decorative", defaultColor: "#E98AB8" },
  { id: "washi", label: "Washi Tape", category: "Decorative", defaultColor: "#F5D5E5" },
  { id: "arrow", label: "Arrow", category: "Decorative", defaultColor: "#302823" },
  { id: "wave", label: "Doodle Line", category: "Decorative", defaultColor: "#C91670" },
  { id: "moon", label: "Moon", category: "Decorative", defaultColor: "#9E8FB2" },
  { id: "badge-circle", label: "Circle Frame", category: "Decorative", defaultColor: "#D8C5B3" },
  { id: "badge-oval", label: "Pill Label", category: "Decorative", defaultColor: "#E9F9FB" },
];

export const QUICK_MESSAGES = [
  "Miss you!",
  "You & Me",
  "My favourite person",
  "Our little world",
  "Forever together",
  "See you soon",
];

export const FONT_STYLES = [
  { id: "serif", label: "Serif", family: "Georgia, 'Times New Roman', serif", italic: false },
  { id: "cursive", label: "Script", family: "Georgia, 'Times New Roman', serif", italic: true },
  { id: "sans", label: "Modern", family: "system-ui, -apple-system, sans-serif", italic: false },
] as const;

export type DoodleFontId = (typeof FONT_STYLES)[number]["id"];
export type PhotoFilterId = "none" | "warm" | "vintage" | "bw" | "blush";

export interface DoodleItem {
  id: string;
  kind: "sticker" | "text" | "photo";
  stickerId?: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  color: string;
  opacity: number;
  locked?: boolean;
  // text props
  text?: string;
  font?: DoodleFontId;
  fontSize?: number;
  letterSpacing?: number;
  textAlign?: "start" | "middle" | "end";
  // photo props
  imageUrl?: string;
  caption?: string;
  filter?: PhotoFilterId;
}

export interface DoodleTemplate {
  id: string;
  name: string;
  subtitle: string;
  bgId: DoodleBgId;
  showBorder: boolean;
  items: DoodleItem[];
}

export const DOODLE_TEMPLATES: DoodleTemplate[] = [
  {
    id: "our-love-story",
    name: "Our Love Story",
    subtitle: "Classic scrapbook header with hearts & floral accents.",
    bgId: "ivory",
    showBorder: true,
    items: [
      { id: "t1-w", kind: "sticker", stickerId: "washi", x: 165, y: 84, scale: 1.35, rotation: -12, color: "#F5D5E5", opacity: 0.9 },
      { id: "t1-h", kind: "sticker", stickerId: "heart", x: 400, y: 150, scale: 1.5, rotation: -5, color: "#C91670", opacity: 1 },
      { id: "t1-tx", kind: "text", x: 400, y: 265, scale: 1, rotation: -1, color: "#302823", opacity: 1, text: "Our Love Story", font: "cursive", fontSize: 54, letterSpacing: 0, textAlign: "middle" },
      { id: "t1-sub", kind: "text", x: 400, y: 318, scale: 1, rotation: 0, color: "#756356", opacity: 0.95, text: "Every little moment with you", font: "sans", fontSize: 18, letterSpacing: 2, textAlign: "middle" },
      { id: "t1-f1", kind: "sticker", stickerId: "flower", x: 195, y: 355, scale: 1.05, rotation: 8, color: "#E98AB8", opacity: 1 },
      { id: "t1-s1", kind: "sticker", stickerId: "sparkle", x: 610, y: 175, scale: 0.95, rotation: 10, color: "#29C8D6", opacity: 1 },
      { id: "t1-ll", kind: "sticker", stickerId: "love-letter", x: 610, y: 370, scale: 1.15, rotation: 9, color: "#F5D5E5", opacity: 1 },
    ],
  },
  {
    id: "long-distance",
    name: "Long Distance Love",
    subtitle: "Two pins connected by a romantic arc.",
    bgId: "dots",
    showBorder: true,
    items: [
      { id: "t2-p1", kind: "sticker", stickerId: "pin", x: 205, y: 255, scale: 1.35, rotation: -6, color: "#C91670", opacity: 1 },
      { id: "t2-p2", kind: "sticker", stickerId: "pin", x: 595, y: 255, scale: 1.35, rotation: 6, color: "#29C8D6", opacity: 1 },
      { id: "t2-wv", kind: "sticker", stickerId: "wave", x: 400, y: 235, scale: 2.3, rotation: 0, color: "#E98AB8", opacity: 0.9 },
      { id: "t2-h", kind: "sticker", stickerId: "double-heart", x: 400, y: 145, scale: 1.35, rotation: 0, color: "#C91670", opacity: 1 },
      { id: "t2-tx", kind: "text", x: 400, y: 340, scale: 1, rotation: 0, color: "#302823", opacity: 1, text: "Miles apart, close at heart", font: "cursive", fontSize: 38, letterSpacing: 0, textAlign: "middle" },
      { id: "t2-cl", kind: "sticker", stickerId: "cloud", x: 165, y: 120, scale: 1.1, rotation: 0, color: "#A9E8EE", opacity: 0.9 },
    ],
  },
  {
    id: "miss-you",
    name: "Miss You Today",
    subtitle: "Soft blush note with teddy & sparkles.",
    bgId: "blush",
    showBorder: true,
    items: [
      { id: "t3-td", kind: "sticker", stickerId: "teddy", x: 265, y: 270, scale: 1.85, rotation: -5, color: "#D8C5B3", opacity: 1 },
      { id: "t3-tx", kind: "text", x: 510, y: 235, scale: 1, rotation: -3, color: "#C91670", opacity: 1, text: "Miss you!", font: "cursive", fontSize: 52, letterSpacing: 0, textAlign: "middle" },
      { id: "t3-s", kind: "text", x: 510, y: 288, scale: 1, rotation: 0, color: "#756356", opacity: 1, text: "Counting down the days", font: "sans", fontSize: 17, letterSpacing: 1, textAlign: "middle" },
      { id: "t3-h", kind: "sticker", stickerId: "heart", x: 510, y: 150, scale: 0.95, rotation: 10, color: "#C91670", opacity: 1 },
      { id: "t3-sp", kind: "sticker", stickerId: "sparkle", x: 165, y: 165, scale: 0.95, rotation: 0, color: "#29C8D6", opacity: 1 },
    ],
  },
  {
    id: "first-date",
    name: "Our First Date",
    subtitle: "Date ticket, camera & playful stars.",
    bgId: "grid",
    showBorder: true,
    items: [
      { id: "t4-tk", kind: "sticker", stickerId: "ticket", x: 270, y: 175, scale: 1.65, rotation: -8, color: "#F7C59F", opacity: 1 },
      { id: "t4-cm", kind: "sticker", stickerId: "camera", x: 545, y: 345, scale: 1.5, rotation: 7, color: "#D8D0DF", opacity: 1 },
      { id: "t4-tx", kind: "text", x: 420, y: 265, scale: 1, rotation: 0, color: "#302823", opacity: 1, text: "Our First Date", font: "serif", fontSize: 48, letterSpacing: 1, textAlign: "middle" },
      { id: "t4-st", kind: "sticker", stickerId: "star", x: 590, y: 145, scale: 1.1, rotation: 12, color: "#F6DF8D", opacity: 1 },
      { id: "t4-fl", kind: "sticker", stickerId: "flower", x: 180, y: 375, scale: 1.2, rotation: -6, color: "#E98AB8", opacity: 1 },
    ],
  },
  {
    id: "birthday-surprise",
    name: "Birthday Surprise",
    subtitle: "Gift box, rainbow & celebratory sparkles.",
    bgId: "white",
    showBorder: true,
    items: [
      { id: "t5-rb", kind: "sticker", stickerId: "rainbow", x: 400, y: 145, scale: 1.65, rotation: 0, color: "#E98AB8", opacity: 1 },
      { id: "t5-gf", kind: "sticker", stickerId: "gift", x: 400, y: 365, scale: 1.55, rotation: -4, color: "#F5D5E5", opacity: 1 },
      { id: "t5-tx", kind: "text", x: 400, y: 258, scale: 1, rotation: 0, color: "#C91670", opacity: 1, text: "Happy Birthday!", font: "cursive", fontSize: 50, letterSpacing: 0, textAlign: "middle" },
      { id: "t5-sp1", kind: "sticker", stickerId: "sparkle", x: 175, y: 235, scale: 1.15, rotation: 0, color: "#29C8D6", opacity: 1 },
      { id: "t5-sp2", kind: "sticker", stickerId: "star", x: 625, y: 235, scale: 1.15, rotation: 10, color: "#F6DF8D", opacity: 1 },
    ],
  },
  {
    id: "anniversary",
    name: "Anniversary Memories",
    subtitle: "Promise ring, rose & timeless typography.",
    bgId: "lavender",
    showBorder: true,
    items: [
      { id: "t6-rg", kind: "sticker", stickerId: "ring", x: 400, y: 155, scale: 1.5, rotation: -5, color: "#F6DF8D", opacity: 1 },
      { id: "t6-tx", kind: "text", x: 400, y: 270, scale: 1, rotation: 0, color: "#302823", opacity: 1, text: "Happy Anniversary", font: "serif", fontSize: 44, letterSpacing: 1, textAlign: "middle" },
      { id: "t6-sub", kind: "text", x: 400, y: 318, scale: 1, rotation: 0, color: "#C91670", opacity: 1, text: "Another chapter of us", font: "cursive", fontSize: 28, letterSpacing: 0, textAlign: "middle" },
      { id: "t6-rs1", kind: "sticker", stickerId: "rose", x: 185, y: 365, scale: 1.25, rotation: -12, color: "#C91670", opacity: 1 },
      { id: "t6-rs2", kind: "sticker", stickerId: "bow", x: 610, y: 365, scale: 1.25, rotation: 8, color: "#E98AB8", opacity: 1 },
    ],
  },
  {
    id: "just-you-me",
    name: "Just You & Me",
    subtitle: "Minimal modern badge layout.",
    bgId: "ivory",
    showBorder: false,
    items: [
      { id: "t7-bg", kind: "sticker", stickerId: "badge-circle", x: 400, y: 270, scale: 3.1, rotation: 0, color: "#F5D5E5", opacity: 0.55 },
      { id: "t7-tx", kind: "text", x: 400, y: 265, scale: 1, rotation: -2, color: "#302823", opacity: 1, text: "You & Me", font: "cursive", fontSize: 64, letterSpacing: 0, textAlign: "middle" },
      { id: "t7-h", kind: "sticker", stickerId: "heart-arrow", x: 400, y: 360, scale: 1.35, rotation: 0, color: "#C91670", opacity: 1 },
      { id: "t7-bf", kind: "sticker", stickerId: "butterfly", x: 585, y: 155, scale: 1.15, rotation: 15, color: "#29C8D6", opacity: 1 },
    ],
  },
  {
    id: "love-note",
    name: "A Little Love Note",
    subtitle: "Handwritten postcard taped to paper.",
    bgId: "dots",
    showBorder: true,
    items: [
      { id: "t8-wt", kind: "sticker", stickerId: "washi", x: 400, y: 95, scale: 1.65, rotation: -2, color: "#29C8D6", opacity: 0.7 },
      { id: "t8-tx", kind: "text", x: 400, y: 225, scale: 1, rotation: 0, color: "#302823", opacity: 1, text: "My favourite person", font: "cursive", fontSize: 48, letterSpacing: 0, textAlign: "middle" },
      { id: "t8-sub", kind: "text", x: 400, y: 285, scale: 1, rotation: 0, color: "#756356", opacity: 1, text: "Thank you for making ordinary days feel warm.", font: "sans", fontSize: 18, letterSpacing: 0.5, textAlign: "middle" },
      { id: "t8-dh", kind: "sticker", stickerId: "double-heart", x: 400, y: 375, scale: 1.3, rotation: 0, color: "#C91670", opacity: 1 },
    ],
  },
  {
    id: "favourite-moments",
    name: "Our Favourite Moments",
    subtitle: "Film strip aesthetic for photo memories.",
    bgId: "ivory",
    showBorder: true,
    items: [
      { id: "t9-fm", kind: "sticker", stickerId: "film", x: 205, y: 265, scale: 1.8, rotation: -8, color: "#302823", opacity: 1 },
      { id: "t9-tg", kind: "sticker", stickerId: "tag", x: 590, y: 365, scale: 1.35, rotation: 7, color: "#E9DED2", opacity: 1 },
      { id: "t9-tx", kind: "text", x: 505, y: 225, scale: 1, rotation: 0, color: "#302823", opacity: 1, text: "Favourite Moments", font: "serif", fontSize: 38, letterSpacing: 0.5, textAlign: "middle" },
      { id: "t9-sm", kind: "sticker", stickerId: "smile", x: 545, y: 135, scale: 1.1, rotation: 8, color: "#F6DF8D", opacity: 1 },
    ],
  },
  {
    id: "dream-together",
    name: "Dream Together",
    subtitle: "Starry moon & clouds for future plans.",
    bgId: "lavender",
    showBorder: true,
    items: [
      { id: "t10-mn", kind: "sticker", stickerId: "moon", x: 260, y: 165, scale: 1.5, rotation: -12, color: "#9E8FB2", opacity: 1 },
      { id: "t10-cl", kind: "sticker", stickerId: "cloud", x: 550, y: 170, scale: 1.35, rotation: 0, color: "#FFFFFF", opacity: 0.95 },
      { id: "t10-tx", kind: "text", x: 400, y: 285, scale: 1, rotation: 0, color: "#302823", opacity: 1, text: "Dream Together", font: "cursive", fontSize: 52, letterSpacing: 0, textAlign: "middle" },
      { id: "t10-st1", kind: "sticker", stickerId: "star", x: 205, y: 365, scale: 1.0, rotation: 8, color: "#F6DF8D", opacity: 1 },
      { id: "t10-st2", kind: "sticker", stickerId: "sparkle", x: 590, y: 365, scale: 1.15, rotation: 0, color: "#29C8D6", opacity: 1 },
    ],
  },
];

export function renderDoodleSticker(id: string, color: string) {
  const s = "#302823";
  switch (id) {
    case "heart":
      return <path d="M 0 20 C -26 4 -28 -14 -14 -21 C -6 -25 -1 -19 0 -10 C 1 -19 6 -25 14 -21 C 28 -14 26 4 0 20 Z" fill={color} stroke={s} strokeWidth="2.2" strokeLinejoin="round" />;
    case "double-heart":
      return (
        <g>
          <path d="M -8 12 C -24 2 -25 -11 -16 -15 C -10 -18 -8 -13 -8 -8 C -8 -13 -5 -18 0 -15 C 9 -11 8 2 -8 12 Z" fill={color} stroke={s} strokeWidth="2" />
          <path d="M 10 20 C -4 10 -5 -2 3 -6 C 8 -8 10 -4 10 1 C 10 -4 13 -8 18 -6 C 26 -2 24 10 10 20 Z" fill="#F5D5E5" stroke={s} strokeWidth="2" />
        </g>
      );
    case "heart-arrow":
      return (
        <g>
          <path d="M -30 14 L 26 -14" stroke={s} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M 18 -17 L 28 -15 L 22 -6" fill="none" stroke={s} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 0 16 C -18 4 -19 -10 -9 -14 C -4 -16 -1 -12 0 -6 C 1 -12 4 -16 9 -14 C 19 -10 18 4 0 16 Z" fill={color} stroke={s} strokeWidth="2" />
        </g>
      );
    case "love-letter":
      return (
        <g>
          <rect x="-26" y="-17" width="52" height="34" rx="5" fill="#FFFDF9" stroke={s} strokeWidth="2" />
          <path d="M -26 -15 L 0 4 L 26 -15" fill={color} stroke={s} strokeWidth="2" strokeLinejoin="round" />
          <path d="M 0 9 C -7 4 -7 -2 -3 -4 C -1 -5 0 -3 0 -1 C 0 -3 1 -5 3 -4 C 7 -2 7 4 0 9 Z" fill="#C91670" />
        </g>
      );
    case "bow":
      return (
        <g>
          <path d="M -2 -2 C -14 -16 -28 -12 -26 2 C -24 14 -10 12 -2 2 Z" fill={color} stroke={s} strokeWidth="2" />
          <path d="M 2 -2 C 14 -16 28 -12 26 2 C 24 14 10 12 2 2 Z" fill={color} stroke={s} strokeWidth="2" />
          <path d="M -4 4 L -12 22 L -2 17 Z M 4 4 L 12 22 L 2 17 Z" fill={color} stroke={s} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="0" cy="1" r="6" fill="#FFFDF9" stroke={s} strokeWidth="2" />
        </g>
      );
    case "rose":
      return (
        <g>
          <path d="M 0 6 V 26" stroke="#5D866C" strokeWidth="3" strokeLinecap="round" />
          <path d="M 0 18 C -10 12 -14 18 -6 22 Z M 0 16 C 10 10 14 16 6 20 Z" fill="#8BC39B" stroke={s} strokeWidth="1.6" />
          <circle cx="0" cy="-6" r="14" fill={color} stroke={s} strokeWidth="2" />
          <path d="M -6 -6 C -6 -12 6 -12 6 -6 C 6 0 -4 0 -4 -5" fill="none" stroke="#FFFDF9" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    case "ring":
      return (
        <g>
          <circle cx="0" cy="6" r="16" fill="none" stroke={color} strokeWidth="6" />
          <circle cx="0" cy="6" r="16" fill="none" stroke={s} strokeWidth="1.8" />
          <polygon points="0,-24 9,-12 0,-7 -9,-12" fill="#A9E8EE" stroke={s} strokeWidth="2" strokeLinejoin="round" />
        </g>
      );
    case "gift":
      return (
        <g>
          <rect x="-20" y="-8" width="40" height="28" rx="4" fill={color} stroke={s} strokeWidth="2" />
          <rect x="-23" y="-15" width="46" height="9" rx="3" fill="#FFFDF9" stroke={s} strokeWidth="2" />
          <rect x="-4" y="-15" width="8" height="35" fill="#C91670" />
          <ellipse cx="-8" cy="-20" rx="8" ry="4.5" transform="rotate(-18 -8 -20)" fill="none" stroke="#C91670" strokeWidth="3" />
          <ellipse cx="8" cy="-20" rx="8" ry="4.5" transform="rotate(18 8 -20)" fill="none" stroke="#C91670" strokeWidth="3" />
        </g>
      );
    case "teddy":
      return (
        <g>
          <circle cx="-15" cy="-16" r="7" fill={color} stroke={s} strokeWidth="2" />
          <circle cx="15" cy="-16" r="7" fill={color} stroke={s} strokeWidth="2" />
          <circle cx="0" cy="-2" r="19" fill={color} stroke={s} strokeWidth="2" />
          <ellipse cx="0" cy="5" rx="8" ry="6" fill="#FFFDF9" />
          <circle cx="-7" cy="-5" r="2.2" fill={s} />
          <circle cx="7" cy="-5" r="2.2" fill={s} />
          <circle cx="0" cy="2" r="2.8" fill={s} />
          <path d="M -4 7 Q 0 11 4 7" fill="none" stroke={s} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case "cat":
      return (
        <g>
          <polygon points="-18,-8 -14,-24 -4,-14" fill={color} stroke={s} strokeWidth="2" strokeLinejoin="round" />
          <polygon points="18,-8 14,-24 4,-14" fill={color} stroke={s} strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="0" cy="2" rx="20" ry="17" fill={color} stroke={s} strokeWidth="2" />
          <circle cx="-7" cy="-1" r="2.2" fill={s} />
          <circle cx="7" cy="-1" r="2.2" fill={s} />
          <polygon points="0,3 -3,6 3,6" fill="#E98AB8" />
          <path d="M -22 3 H -12 M 12 3 H 22" stroke={s} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case "smile":
      return (
        <g>
          <circle cx="0" cy="0" r="22" fill={color} stroke={s} strokeWidth="2" />
          <circle cx="-8" cy="-5" r="2.5" fill={s} />
          <circle cx="8" cy="-5" r="2.5" fill={s} />
          <path d="M -9 6 Q 0 15 9 6" fill="none" stroke={s} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case "cloud":
      return <path d="M -28 10 C -30 -6 -12 -10 -6 -2 C 2 -18 24 -14 26 2 C 36 4 34 18 22 18 H -22 C -32 18 -32 12 -28 10 Z" fill={color} stroke={s} strokeWidth="2" strokeLinejoin="round" />;
    case "rainbow":
      return (
        <g fill="none" strokeLinecap="round">
          <path d="M -26 14 A 26 26 0 0 1 26 14" stroke={color} strokeWidth="6" />
          <path d="M -18 14 A 18 18 0 0 1 18 14" stroke="#F6DF8D" strokeWidth="6" />
          <path d="M -10 14 A 10 10 0 0 1 10 14" stroke="#29C8D6" strokeWidth="6" />
        </g>
      );
    case "butterfly":
      return (
        <g>
          <ellipse cx="-12" cy="-6" rx="11" ry="10" fill={color} stroke={s} strokeWidth="2" />
          <ellipse cx="12" cy="-6" rx="11" ry="10" fill={color} stroke={s} strokeWidth="2" />
          <ellipse cx="-10" cy="10" rx="8" ry="7" fill="#F5D5E5" stroke={s} strokeWidth="2" />
          <ellipse cx="10" cy="10" rx="8" ry="7" fill="#F5D5E5" stroke={s} strokeWidth="2" />
          <rect x="-2.5" y="-14" width="5" height="30" rx="2.5" fill={s} />
        </g>
      );
    case "strawberry":
      return (
        <g>
          <path d="M 0 -14 C 14 -14 20 -2 12 12 C 6 22 -6 22 -12 12 C -20 -2 -14 -14 0 -14 Z" fill={color} stroke={s} strokeWidth="2" />
          <path d="M -10 -12 L 0 -18 L 10 -12 L 0 -8 Z" fill="#8BC39B" stroke={s} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="-5" cy="0" r="1.4" fill="#FFFDF9" />
          <circle cx="5" cy="2" r="1.4" fill="#FFFDF9" />
          <circle cx="0" cy="9" r="1.4" fill="#FFFDF9" />
        </g>
      );
    case "star":
      return <path d="M 0 -24 L 6 -8 L 23 -8 L 9 3 L 14 20 L 0 10 L -14 20 L -9 3 L -23 -8 L -6 -8 Z" fill={color} stroke={s} strokeWidth="2" strokeLinejoin="round" />;
    case "camera":
      return (
        <g>
          <rect x="-24" y="-14" width="48" height="32" rx="6" fill={color} stroke={s} strokeWidth="2" />
          <rect x="-10" y="-20" width="20" height="8" rx="3" fill="#FFFDF9" stroke={s} strokeWidth="2" />
          <circle cx="0" cy="2" r="10" fill="#FFFDF9" stroke={s} strokeWidth="2" />
          <circle cx="0" cy="2" r="5" fill="#29C8D6" />
          <circle cx="15" cy="-7" r="2.2" fill="#C91670" />
        </g>
      );
    case "ticket":
      return (
        <g>
          <path d="M -28 -14 H 28 V -4 A 5 5 0 0 0 28 6 V 14 H -28 V 6 A 5 5 0 0 0 -28 -4 Z" fill={color} stroke={s} strokeWidth="2" strokeLinejoin="round" />
          <line x1="-12" y1="-12" x2="-12" y2="12" stroke={s} strokeWidth="1.6" strokeDasharray="3 3" />
          <path d="M 8 5 C 2 1 2 -4 5 -6 C 7 -7 8 -5 8 -3 C 8 -5 9 -7 11 -6 C 14 -4 14 1 8 5 Z" fill="#C91670" />
        </g>
      );
    case "pin":
      return (
        <g>
          <path d="M 0 24 C -14 10 -18 -2 -18 -8 A 18 18 0 1 1 18 -8 C 18 -2 14 10 0 24 Z" fill={color} stroke={s} strokeWidth="2" />
          <circle cx="0" cy="-8" r="7" fill="#FFFDF9" stroke={s} strokeWidth="2" />
        </g>
      );
    case "calendar":
      return (
        <g>
          <rect x="-22" y="-16" width="44" height="36" rx="5" fill="#FFFDF9" stroke={s} strokeWidth="2" />
          <rect x="-22" y="-16" width="44" height="12" rx="4" fill={color} stroke={s} strokeWidth="2" />
          <line x1="-10" y1="-22" x2="-10" y2="-13" stroke={s} strokeWidth="3" strokeLinecap="round" />
          <line x1="10" y1="-22" x2="10" y2="-13" stroke={s} strokeWidth="3" strokeLinecap="round" />
          <path d="M 0 13 C -6 8 -7 2 -3 0 C -1 -1 0 1 0 3 C 0 1 1 -1 3 0 C 7 2 6 8 0 13 Z" fill="#C91670" />
        </g>
      );
    case "film":
      return (
        <g>
          <rect x="-24" y="-30" width="48" height="60" rx="4" fill={color} stroke={s} strokeWidth="2" />
          <rect x="-15" y="-22" width="30" height="18" rx="2" fill="#F5D5E5" />
          <rect x="-15" y="4" width="30" height="18" rx="2" fill="#E9F9FB" />
        </g>
      );
    case "tag":
      return (
        <g>
          <path d="M -26 -12 H 14 L 28 0 L 14 12 H -26 Z" fill={color} stroke={s} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="16" cy="0" r="3" fill="#FFFDF9" stroke={s} strokeWidth="1.6" />
          <line x1="-18" y1="-3" x2="6" y2="-3" stroke="#C91670" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="-18" y1="4" x2="0" y2="4" stroke={s} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    case "sparkle":
      return <path d="M 0 -24 L 5 -5 L 24 0 L 5 5 L 0 24 L -5 5 L -24 0 L -5 -5 Z" fill={color} stroke={s} strokeWidth="1.8" strokeLinejoin="round" />;
    case "flower":
      return (
        <g>
          <path d="M 0 -20 C -14 -32 -30 -10 -14 0 C -30 10 -14 32 0 20 C 14 32 30 10 14 0 C 30 -10 14 -32 0 -20 Z" fill={color} stroke={s} strokeWidth="2" />
          <circle cx="0" cy="0" r="7" fill="#F6DF8D" stroke={s} strokeWidth="1.8" />
        </g>
      );
    case "washi":
      return (
        <g>
          <path d="M -36 -9 L -32 -11 L -28 -9 L 28 -9 L 32 -11 L 36 -9 L 34 0 L 36 9 L 32 11 L 28 9 L -28 9 L -32 11 L -36 9 L -34 0 Z" fill={color} stroke={s} strokeWidth="1.4" strokeOpacity="0.45" />
          <line x1="-22" y1="-4" x2="22" y2="-4" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.6" strokeDasharray="6 6" />
        </g>
      );
    case "arrow":
      return <path d="M -28 0 H 22 M 9 -12 L 24 0 L 9 12" fill="none" stroke={color} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />;
    case "wave":
      return <path d="M -42 6 Q -21 -14 0 6 T 42 6" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" />;
    case "moon":
      return <path d="M 8 -22 A 22 22 0 1 0 22 14 A 18 18 0 1 1 8 -22 Z" fill={color} stroke={s} strokeWidth="2" />;
    case "badge-circle":
      return <circle cx="0" cy="0" r="24" fill={color} stroke={s} strokeWidth="1.8" strokeDasharray="4 4" />;
    case "badge-oval":
      return <rect x="-32" y="-14" width="64" height="28" rx="14" fill={color} stroke={s} strokeWidth="1.8" />;
    default:
      return null;
  }
}
