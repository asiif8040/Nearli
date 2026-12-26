export type OurFutureChapterId =
  | "dream-home"
  | "dream-city"
  | "travel-together"
  | "everyday-life"
  | "little-adventures"
  | "future-goals"
  | "future-letter";

export type ChapterMachineState =
  | "not_started"
  | "both_choosing"
  | "waiting_for_partner"
  | "both_submitted"
  | "reveal_animation"
  | "discussion"
  | "completed";

export type VisionBoardTemplate = "editorial" | "polaroid" | "minimal";

export interface ChapterSubmission {
  answers: Record<string, unknown>;
  customNote?: string;
  submittedAt: number;
}

export interface SharedGoalItem {
  id: string;
  text: string;
  addedBySlot: 0 | 1;
}

export interface VisionBoardConfig {
  template: VisionBoardTemplate;
  customTitle: string;
  customLoveNote: string;
  cardOrder: string[];
  hiddenCardIds: string[];
  customPhotos: Array<{ id: string; url: string; caption: string }>;
}

export interface ProjectedOurFutureChapter {
  id: OurFutureChapterId;
  title: string;
  machineState: ChapterMachineState;
  submissions: [ChapterSubmission | null, ChapterSubmission | null];
  submittedBy: [boolean, boolean];
  revealed: boolean;
  matchPercentage: number | null;
  sharedHighlights: string[];
  sharedCustomNotes: string[];
  discussionPrompt: string;
  skipped?: boolean;
}

export interface ProjectedOurFutureState {
  started: boolean;
  completed: boolean;
  currentChapterIndex: number;
  viewerSlot: 0 | 1;
  players: [{ name: string }, { name: string }];
  chapters: ProjectedOurFutureChapter[];
  sharedGoals: SharedGoalItem[];
  sharedDailyRoutine: string[];
  visionBoard: VisionBoardConfig;
  completedAt?: number;
  updatedAt: number;
}

export interface VisualChoiceOption {
  id: string;
  label: string;
  subtitle?: string;
  image?: string;
  coords?: [number, number]; // SVG percentage coordinates [x, y] on 100x52 map
}

export const HOME_TYPES: VisualChoiceOption[] = [
  {
    id: "Modern apartment",
    label: "Modern apartment",
    subtitle: "High ceilings & city light",
    image:
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "Luxury villa",
    label: "Luxury villa",
    subtitle: "Sunlit courtyard & open living",
    image:
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "Cozy cottage",
    label: "Cozy cottage",
    subtitle: "Warm timber & quiet mornings",
    image:
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "Penthouse",
    label: "Penthouse",
    subtitle: "Skyline terrace & starry nights",
    image:
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "Beach house",
    label: "Beach house",
    subtitle: "Salt air & ocean horizon",
    image:
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "Custom choice",
    label: "Custom choice",
    subtitle: "Describe your own dream home",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=700&q=80",
  },
];

export const INTERIOR_STYLES = [
  "Minimal",
  "Modern luxury",
  "Vintage",
  "Warm and cozy",
  "Scandinavian",
];

export const SPECIAL_SPACES = [
  "Reading corner",
  "Gaming room",
  "Balcony",
  "Garden",
  "Home cinema",
  "Walk-in wardrobe",
];

export const HOME_DETAIL_OPTIONS = {
  bedroom: ["Sunlit linen sanctuary", "Loft with city windows", "Canopy & warm lamps", "Minimalist retreat"],
  kitchen: ["Open island for cooking together", "Warm European bistro kitchen", "Sleek marble & espresso bar", "Rustic wooden farmhouse"],
  lighting: ["Golden-hour warm lamps", "Floor-to-ceiling natural light", "Soft fairy lights & candles", "Architectural dimmable glow"],
  exterior: ["Stone & ivy facade", "Glass & timber modern", "Whitewashed coastal", "Classic brick townhouse"],
  view: ["Ocean waves", "Mountain peaks", "City lights", "Quiet forest & garden"],
};

export const DREAM_CITIES: VisualChoiceOption[] = [
  {
    id: "Paris",
    label: "Paris",
    subtitle: "Morning croissants & evening Seine walks",
    image:
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=700&q=80",
    coords: [49, 25],
  },
  {
    id: "Bali",
    label: "Bali",
    subtitle: "Tropical mornings & golden sunsets",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=700&q=80",
    coords: [81, 56],
  },
  {
    id: "Switzerland",
    label: "Switzerland",
    subtitle: "Alpine lakes, trains & snow-dusted peaks",
    image:
      "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=700&q=80",
    coords: [51, 26],
  },
  {
    id: "London",
    label: "London",
    subtitle: "Bookshops, rainy cafés & theatre nights",
    image:
      "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=700&q=80",
    coords: [47, 22],
  },
  {
    id: "New York",
    label: "New York",
    subtitle: "Late-night jazz, galleries & Central Park",
    image:
      "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=700&q=80",
    coords: [27, 29],
  },
  {
    id: "Tokyo",
    label: "Tokyo",
    subtitle: "Quiet shrines, neon alleys & ramen dates",
    image:
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=700&q=80",
    coords: [86, 31],
  },
  {
    id: "A peaceful countryside",
    label: "A peaceful countryside",
    subtitle: "Rolling hills, starry skies & slow Sundays",
    image:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=700&q=80",
    coords: [53, 29],
  },
];

export const TRAVEL_PLACES: VisualChoiceOption[] = [
  {
    id: "Amalfi Coast",
    label: "Amalfi Coast",
    subtitle: "Cliffside lemons & sea breeze",
    image:
      "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "Kyoto",
    label: "Kyoto",
    subtitle: "Cherry blossoms & tea houses",
    image:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "Santorini",
    label: "Santorini",
    subtitle: "White terraces & Aegean dusk",
    image:
      "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "Iceland",
    label: "Iceland",
    subtitle: "Northern lights & hot springs",
    image:
      "https://images.unsplash.com/photo-1504829857797-ddff29c27927?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "Maldives",
    label: "Maldives",
    subtitle: "Overwater mornings & quiet lagoons",
    image:
      "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "Scottish Highlands",
    label: "Scottish Highlands",
    subtitle: "Misty lochs & scenic road trips",
    image:
      "https://images.unsplash.com/photo-1506377295352-e3154d43ea9e?auto=format&fit=crop&w=700&q=80",
  },
];

export const EVERYDAY_SCENARIOS: Array<{
  key: string;
  question: string;
  options: string[];
}> = [
  { key: "breakfast", question: "Who makes breakfast?", options: ["Me", "You", "We cook together"] },
  { key: "movie", question: "Who chooses the movie?", options: ["Me", "You", "Take turns"] },
  { key: "morning", question: "Morning walk or sleeping late?", options: ["Morning walk", "Sleeping late", "Coffee in bed first"] },
  { key: "dinner", question: "Cooking together or ordering food?", options: ["Cooking together", "Ordering food", "50/50 split"] },
  { key: "pet", question: "Cat, dog or both?", options: ["Cat", "Dog", "Both", "No pets yet"] },
  { key: "night", question: "Movie night or date night?", options: ["Cozy movie night", "Dressed-up date night", "Alternate every week"] },
  { key: "surprises", question: "Who plans surprise dates?", options: ["Me", "You", "We surprise each other"] },
];

export const LITTLE_ADVENTURES: string[] = [
  "Watch a sunrise together",
  "Go on a spontaneous road trip",
  "Build a little garden",
  "Have a midnight picnic",
  "Learn a new language together",
  "Dance in the rain",
  "Take a photography trip",
  "Try a new hobby",
  "Visit an amusement park",
  "Go camping under the stars",
];

export const FUTURE_GOAL_PROMPTS: Array<{ key: string; label: string; placeholder: string }> = [
  { key: "achieve", label: "What should we achieve together?", placeholder: "A milestone we'll celebrate..." },
  { key: "learnSkill", label: "What skill should we learn?", placeholder: "Cooking, pottery, a new language..." },
  { key: "lifeWeBuild", label: "What kind of life do we want to build?", placeholder: "Peaceful, adventurous, creative..." },
  { key: "tradition", label: "What tradition should we start?", placeholder: "Sunday pancakes, handwritten notes..." },
  { key: "anniversary", label: "What should we do every anniversary?", placeholder: "Revisit our favourite photo or city..." },
  { key: "promise", label: "What is one promise we want to make?", placeholder: "A quiet promise to carry forward..." },
];

export const LETTER_PROMPTS: Array<{ key: string; label: string; placeholder: string }> = [
  { key: "dearFutureUs", label: "Dear future us...", placeholder: "Write what you hope we remember about today..." },
  { key: "neverStop", label: "I hope we never stop...", placeholder: "Laughing about small things, taking late walks..." },
  { key: "experience", label: "One thing I want us to experience...", placeholder: "A moment waiting for us..." },
  { key: "whenDifficult", label: "When life gets difficult, remember...", placeholder: "We are always on the same team..." },
  { key: "biggestDream", label: "My biggest dream for us is...", placeholder: "Your heartfelt wish for our future..." },
];
