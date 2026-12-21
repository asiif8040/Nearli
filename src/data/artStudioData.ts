export interface ColoringRegion {
  id: string;
  label: string;
  d: string;
  defaultFill?: string;
  number?: number;
  cx?: number;
  cy?: number;
}

export interface ColoringPageDef {
  id: string;
  title: string;
  subtitle: string;
  viewBox: string;
  accent: string;
  regions: ColoringRegion[];
}

export interface PaintByNumbersPaletteItem {
  number: number;
  label: string;
  hex: string;
}

export interface PaintByNumbersPageDef extends ColoringPageDef {
  palette: PaintByNumbersPaletteItem[];
  correctMap: Record<string, number>;
}

export const STUDIO_PALETTE = [
  "#C91670", // Raspberry Pink (Primary)
  "#E98AB8", // Soft Pink
  "#F5D5E5", // Pale Blush
  "#29C8D6", // Aqua (Secondary)
  "#A9E8EE", // Soft Aqua
  "#302823", // Deep Espresso
  "#756356", // Muted Brown
  "#AA9788", // Warm Taupe
  "#D8C5B3", // Sand Beige
  "#E9DED2", // Soft Nude
  "#F7F3ED", // Warm Ivory
  "#D8D0DF", // Soft Lavender
  "#9E8FB2", // Dusty Violet
  "#F28B82", // Warm Coral
  "#F7C59F", // Peach
  "#F6DF8D", // Butter Yellow
  "#8BC39B", // Sage Green
  "#5D866C", // Forest Sage
  "#6B9AC4", // Sky Blue
  "#FFFFFF", // Pure White
];

export const DRAW_CHALLENGES = [
  { id: "c1", title: "Draw each other in 30 seconds", seconds: 30, tip: "No erasing allowed — giggles encouraged." },
  { id: "c2", title: "Draw your dream home together", seconds: 90, tip: "Don't forget a cosy window and a garden." },
  { id: "c3", title: "Draw a memory you both love", seconds: 90, tip: "Capture the place, the weather, or a tiny detail." },
  { id: "c4", title: "One draws a shape, the other completes it", seconds: 60, tip: "Switch colours halfway when the timer hits 30s!" },
  { id: "c5", title: "Draw a heart without lifting your finger", seconds: 20, tip: "One continuous swooping line." },
  { id: "c6", title: "Create a picture together without speaking", seconds: 120, tip: "Communicate only through doodles and colour." },
  { id: "c7", title: "Draw your ideal Sunday morning", seconds: 75, tip: "Coffee mugs, pancakes, or sleepy clouds." },
  { id: "c8", title: "Draw a cute mascot for your room", seconds: 60, tip: "Give it a tiny hat or a heart." },
];

export type ColoringCategory =
  | "Romantic Moments"
  | "Cozy Couple Life"
  | "Baking Date"
  | "Cute Anime Romance"
  | "Love & Everyday Memories";

export interface ColoringBookPage {
  id: string;
  title: string;
  category: ColoringCategory;
  difficulty: "Easy" | "Medium" | "Detailed";
  estimatedTime: string;
  imageSrc: string;
  description: string;
  featured?: boolean;
}

export const COLORING_CATEGORIES: Array<"All" | ColoringCategory> = [
  "All",
  "Baking Date",
  "Cute Anime Romance",
  "Romantic Moments",
  "Cozy Couple Life",
  "Love & Everyday Memories",
];

/* =====================================================================
   NEW ROMANTIC ADULT COLOURING BOOK (Pure B&W Line Art — No Old Clipart)
   ===================================================================== */
export const COLORING_BOOK_PAGES: ColoringBookPage[] = [
  {
    id: "baking-cookies-date",
    title: "Cookies & Little Hearts",
    category: "Baking Date",
    difficulty: "Detailed",
    estimatedTime: "25–35 min",
    imageSrc: "/coloring-book/baking-cookies-date.jpg",
    description: "Couple baking cookies together with shelves, jars, rolling pin, and flowers.",
    featured: true,
  },
  {
    id: "baking-cake-together",
    title: "Celebrating with Cake",
    category: "Baking Date",
    difficulty: "Detailed",
    estimatedTime: "30–40 min",
    imageSrc: "/coloring-book/baking-cake-together.jpg",
    description: "Decorating a layered cake surrounded by strawberries, herbs, and garlands.",
    featured: true,
  },
  {
    id: "anime-bench-romance",
    title: "Quiet Bench Together",
    category: "Cute Anime Romance",
    difficulty: "Detailed",
    estimatedTime: "30–45 min",
    imageSrc: "/coloring-book/anime-bench-romance.jpg",
    description: "Anime-inspired couple sitting close among blooming flowers and falling petals.",
    featured: true,
  },
  {
    id: "anime-blossom-walk",
    title: "Blossom Garden Walk",
    category: "Cute Anime Romance",
    difficulty: "Detailed",
    estimatedTime: "25–40 min",
    imageSrc: "/coloring-book/anime-blossom-walk.jpg",
    description: "Holding hands along a cherry blossom path with garden lanterns.",
  },
  {
    id: "rainy-umbrella-walk",
    title: "Rainy Street Umbrella",
    category: "Romantic Moments",
    difficulty: "Medium",
    estimatedTime: "20–30 min",
    imageSrc: "/coloring-book/rainy-umbrella-walk.jpg",
    description: "Sharing an umbrella past vintage street lamps, shop windows, and flower boxes.",
  },
  {
    id: "romantic-picnic",
    title: "Hilltop Sunset Picnic",
    category: "Romantic Moments",
    difficulty: "Medium",
    estimatedTime: "20–30 min",
    imageSrc: "/coloring-book/romantic-picnic.jpg",
    description: "Patterned blanket under a blooming tree with pastries, fruit, and butterflies.",
  },
  {
    id: "cozy-coffee-morning",
    title: "Rainy Morning Coffee",
    category: "Cozy Couple Life",
    difficulty: "Medium",
    estimatedTime: "20–30 min",
    imageSrc: "/coloring-book/cozy-coffee-morning.jpg",
    description: "Warm mugs by an arched window with a sleepy cat, books, and hanging plants.",
  },
  {
    id: "dream-house-pets",
    title: "Dream Cottage & Pets",
    category: "Love & Everyday Memories",
    difficulty: "Detailed",
    estimatedTime: "25–40 min",
    imageSrc: "/coloring-book/dream-house-pets.jpg",
    description: "A flower-filled cottage with climbing ivy, a bicycle, dog, and cat.",
  },
];

/* =====================================================================
   5 PAINT BY NUMBERS ILLUSTRATIONS (Unlocks progressively)
   ===================================================================== */
export const PAINT_BY_NUMBERS_PAGES: PaintByNumbersPageDef[] = [
  {
    id: "pbn-heart-sunset",
    title: "Heart at Dusk",
    subtitle: "Warm evening bands behind a raspberry heart.",
    viewBox: "0 0 560 380",
    accent: "#C91670",
    palette: [
      { number: 1, label: "Sky Blush", hex: "#F5D5E5" },
      { number: 2, label: "Sunset Peach", hex: "#F7C59F" },
      { number: 3, label: "Raspberry", hex: "#C91670" },
      { number: 4, label: "Sea Aqua", hex: "#29C8D6" },
      { number: 5, label: "Espresso Hill", hex: "#756356" },
    ],
    correctMap: {
      sky: 1,
      horizon: 2,
      heart: 3,
      water: 4,
      hill: 5,
    },
    regions: [
      { id: "sky", label: "Upper Sky", d: "M 0 0 H 560 V 140 H 0 Z", number: 1, cx: 90, cy: 65 },
      { id: "horizon", label: "Horizon", d: "M 0 140 H 560 V 250 H 0 Z", number: 2, cx: 90, cy: 195 },
      { id: "heart", label: "Heart", d: "M 280 232 C 216 184 202 146 220 116 C 234 94 264 98 280 128 C 296 98 326 94 340 116 C 358 146 344 184 280 232 Z", number: 3, cx: 280, cy: 162 },
      { id: "water", label: "Water", d: "M 0 250 H 560 V 325 H 0 Z", number: 4, cx: 280, cy: 290 },
      { id: "hill", label: "Shore", d: "M 0 325 Q 280 296 560 325 V 380 H 0 Z", number: 5, cx: 280, cy: 355 },
    ],
  },
  {
    id: "pbn-blossom-vase",
    title: "Studio Blossom",
    subtitle: "A minimal floral still life.",
    viewBox: "0 0 560 380",
    accent: "#E98AB8",
    palette: [
      { number: 1, label: "Warm Ivory", hex: "#F7F3ED" },
      { number: 2, label: "Raspberry Petal", hex: "#C91670" },
      { number: 3, label: "Soft Pink", hex: "#E98AB8" },
      { number: 4, label: "Sage Leaf", hex: "#8BC39B" },
      { number: 5, label: "Aqua Vase", hex: "#29C8D6" },
    ],
    correctMap: {
      bg: 1,
      petal1: 2,
      petal2: 3,
      leafL: 4,
      leafR: 4,
      vase: 5,
    },
    regions: [
      { id: "bg", label: "Wall", d: "M 0 0 H 560 V 380 H 0 Z", number: 1, cx: 80, cy: 65 },
      { id: "leafL", label: "Left Leaf", d: "M 278 214 C 216 208 184 166 198 134 C 234 142 266 176 278 214 Z", number: 4, cx: 228, cy: 170 },
      { id: "leafR", label: "Right Leaf", d: "M 282 214 C 344 208 376 166 362 134 C 326 142 294 176 282 214 Z", number: 4, cx: 332, cy: 170 },
      { id: "petal1", label: "Outer Bloom", d: "M 280 56 C 244 26 204 68 242 98 C 204 128 244 170 280 140 C 316 170 356 128 318 98 C 356 68 316 26 280 56 Z", number: 2, cx: 280, cy: 98 },
      { id: "petal2", label: "Flower Core", d: "M 256 98 A 24 24 0 1 1 304 98 A 24 24 0 1 1 256 98 Z", number: 3, cx: 280, cy: 98 },
      { id: "vase", label: "Vase", d: "M 232 218 H 328 L 352 336 H 208 Z", number: 5, cx: 280, cy: 280 },
    ],
  },
  {
    id: "pbn-cottage",
    title: "Pastel Cottage",
    subtitle: "A cheerful home in warm neutrals.",
    viewBox: "0 0 560 380",
    accent: "#C91670",
    palette: [
      { number: 1, label: "Sky Blue", hex: "#A9E8EE" },
      { number: 2, label: "Roof Berry", hex: "#C91670" },
      { number: 3, label: "Cream Wall", hex: "#E9DED2" },
      { number: 4, label: "Butter Door", hex: "#F6DF8D" },
      { number: 5, label: "Garden Sage", hex: "#8BC39B" },
    ],
    correctMap: {
      sky: 1,
      roof: 2,
      wall: 3,
      door: 4,
      lawn: 5,
    },
    regions: [
      { id: "sky", label: "Sky", d: "M 0 0 H 560 V 295 H 0 Z", number: 1, cx: 80, cy: 65 },
      { id: "lawn", label: "Lawn", d: "M 0 295 H 560 V 380 H 0 Z", number: 5, cx: 80, cy: 340 },
      { id: "roof", label: "Roof", d: "M 140 185 L 280 76 L 420 185 Z", number: 2, cx: 280, cy: 145 },
      { id: "wall", label: "Walls", d: "M 176 185 H 384 V 302 H 176 Z", number: 3, cx: 225, cy: 245 },
      { id: "door", label: "Door", d: "M 254 226 H 306 V 302 H 254 Z", number: 4, cx: 280, cy: 266 },
    ],
  },
  {
    id: "pbn-sweet-cat",
    title: "Sleepy Kitty",
    subtitle: "A soft portrait on lavender.",
    viewBox: "0 0 560 380",
    accent: "#9E8FB2",
    palette: [
      { number: 1, label: "Lavender", hex: "#D8D0DF" },
      { number: 2, label: "Warm Sand", hex: "#D8C5B3" },
      { number: 3, label: "Blush Ear", hex: "#E98AB8" },
      { number: 4, label: "Espresso Nose", hex: "#302823" },
      { number: 5, label: "Heart Collar", hex: "#C91670" },
    ],
    correctMap: {
      bg: 1,
      head: 2,
      earL: 3,
      earR: 3,
      nose: 4,
      collar: 5,
    },
    regions: [
      { id: "bg", label: "Background", d: "M 0 0 H 560 V 380 H 0 Z", number: 1, cx: 80, cy: 65 },
      { id: "earL", label: "Left Ear", d: "M 186 156 L 194 74 L 256 128 Z", number: 3, cx: 212, cy: 122 },
      { id: "earR", label: "Right Ear", d: "M 374 156 L 366 74 L 304 128 Z", number: 3, cx: 348, cy: 122 },
      { id: "head", label: "Face", d: "M 176 208 A 104 90 0 1 1 384 208 A 104 90 0 1 1 176 208 Z", number: 2, cx: 280, cy: 205 },
      { id: "nose", label: "Nose", d: "M 262 214 H 298 L 280 236 Z", number: 4, cx: 280, cy: 222 },
      { id: "collar", label: "Heart Tag", d: "M 280 340 C 248 316 240 298 250 284 C 258 274 274 276 280 290 C 286 276 302 274 310 284 C 320 298 312 316 280 340 Z", number: 5, cx: 280, cy: 306 },
    ],
  },
  {
    id: "pbn-mountain-lake",
    title: "Alpine Reflection",
    subtitle: "Two peaks above a tranquil lake.",
    viewBox: "0 0 560 380",
    accent: "#29C8D6",
    palette: [
      { number: 1, label: "Morning Sky", hex: "#F7F3ED" },
      { number: 2, label: "Sun Coral", hex: "#F28B82" },
      { number: 3, label: "Distant Peak", hex: "#D8D0DF" },
      { number: 4, label: "Front Peak", hex: "#5D866C" },
      { number: 5, label: "Alpine Lake", hex: "#29C8D6" },
    ],
    correctMap: {
      sky: 1,
      sun: 2,
      peakL: 3,
      peakR: 4,
      lake: 5,
    },
    regions: [
      { id: "sky", label: "Sky", d: "M 0 0 H 560 V 265 H 0 Z", number: 1, cx: 80, cy: 65 },
      { id: "sun", label: "Sun", d: "M 366 96 A 42 42 0 1 1 450 96 A 42 42 0 1 1 366 96 Z", number: 2, cx: 408, cy: 96 },
      { id: "peakL", label: "Left Mountain", d: "M 0 265 L 188 104 L 376 265 Z", number: 3, cx: 188, cy: 205 },
      { id: "peakR", label: "Right Mountain", d: "M 224 265 L 392 128 L 560 265 Z", number: 4, cx: 392, cy: 215 },
      { id: "lake", label: "Lake", d: "M 0 265 H 560 V 380 H 0 Z", number: 5, cx: 280, cy: 325 },
    ],
  },
];

export const STICKER_LIBRARY = [
  { id: "heart", label: "Heart", defaultColor: "#C91670" },
  { id: "star", label: "Star", defaultColor: "#F6DF8D" },
  { id: "sparkle", label: "Sparkle", defaultColor: "#29C8D6" },
  { id: "flower", label: "Flower", defaultColor: "#E98AB8" },
  { id: "cloud", label: "Cloud", defaultColor: "#A9E8EE" },
  { id: "smile", label: "Smile", defaultColor: "#F7C59F" },
  { id: "arrow", label: "Arrow", defaultColor: "#302823" },
  { id: "moon", label: "Moon", defaultColor: "#9E8FB2" },
];
