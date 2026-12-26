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

export interface VisionBoardCard {
  id: string;
  chapterId: OurFutureChapterId;
  category: string;
  title: string;
  subtitle: string;
  accent: string;
  optional?: boolean;
  hidden?: boolean;
}

export interface VisionBoardConfig {
  template: VisionBoardTemplate;
  customTitle: string;
  customLoveNote: string;
  cardOrder: string[];
  hiddenCardIds: string[];
  customPhotos: Array<{ id: string; url: string; caption: string }>;
}

export interface OurFutureChapterState {
  id: OurFutureChapterId;
  title: string;
  machineState: ChapterMachineState;
  submissions: [ChapterSubmission | null, ChapterSubmission | null];
  submittedBy: [boolean, boolean];
  matchPercentage: number | null;
  sharedHighlights: string[];
  sharedCustomNotes: string[];
  discussionPrompt: string;
  skipped?: boolean;
}

export interface OurFutureState {
  started: boolean;
  completed: boolean;
  currentChapterIndex: number;
  players: [{ name: string }, { name: string }];
  chapters: OurFutureChapterState[];
  sharedGoals: SharedGoalItem[];
  sharedDailyRoutine: string[];
  visionBoard: VisionBoardConfig;
  completedAt?: number;
  updatedAt: number;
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

export interface ProjectedOurFutureState extends Omit<OurFutureState, "chapters"> {
  viewerSlot: 0 | 1;
  chapters: ProjectedOurFutureChapter[];
}

export const CHAPTER_DEFINITIONS: Array<{
  id: OurFutureChapterId;
  title: string;
  discussionPrompt: string;
}> = [
  {
    id: "dream-home",
    title: "Our Dream Home",
    discussionPrompt: "Which corner of this home would become your favourite morning spot together?",
  },
  {
    id: "dream-city",
    title: "Our Dream City",
    discussionPrompt: "If we woke up in this city tomorrow, what would we do first?",
  },
  {
    id: "travel-together",
    title: "Let's Travel Together",
    discussionPrompt: "Which trip on this list feels most like our signature adventure?",
  },
  {
    id: "everyday-life",
    title: "Our Everyday Life",
    discussionPrompt: "Which small daily ritual would make ordinary Tuesdays feel special?",
  },
  {
    id: "little-adventures",
    title: "Our Little Adventures",
    discussionPrompt: "Which overlapping adventure should we promise to do within the next year?",
  },
  {
    id: "future-goals",
    title: "Our Future Goals",
    discussionPrompt: "What one shared goal feels worth writing at the top of our vision board?",
  },
  {
    id: "future-letter",
    title: "A Letter to Our Future Selves",
    discussionPrompt: "How did it feel reading each other's hopes for the years ahead?",
  },
];

function createEmptyChapter(def: (typeof CHAPTER_DEFINITIONS)[number]): OurFutureChapterState {
  return {
    id: def.id,
    title: def.title,
    machineState: "not_started",
    submissions: [null, null],
    submittedBy: [false, false],
    matchPercentage: null,
    sharedHighlights: [],
    sharedCustomNotes: [],
    discussionPrompt: def.discussionPrompt,
  };
}

export function createInitialOurFutureState(
  p1Name = "Partner 1",
  p2Name = "Partner 2"
): OurFutureState {
  return {
    started: false,
    completed: false,
    currentChapterIndex: 0,
    players: [{ name: p1Name }, { name: p2Name }],
    chapters: CHAPTER_DEFINITIONS.map(createEmptyChapter),
    sharedGoals: [],
    sharedDailyRoutine: [
      "Slow morning coffee together",
      "Walk without checking phones",
      "Cook dinner with music on",
      "Evening wind-down & movie",
    ],
    visionBoard: {
      template: "editorial",
      customTitle: "Our Future Together",
      customLoveNote: "",
      cardOrder: CHAPTER_DEFINITIONS.map((c) => c.id),
      hiddenCardIds: [],
      customPhotos: [],
    },
    updatedAt: Date.now(),
  };
}

function normalizeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((v): v is string => typeof v === "string")
    .map((v) => v.trim())
    .filter(Boolean)
    .slice(0, 12);
}

function sanitizeAnswers(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const key = k.trim().slice(0, 48);
    if (!key) continue;
    if (typeof v === "string") {
      out[key] = v.trim().slice(0, 600);
    } else if (Array.isArray(v)) {
      out[key] = normalizeStringArray(v);
    } else if (typeof v === "boolean" || typeof v === "number") {
      out[key] = v;
    }
  }
  return out;
}

function computeChapterMatch(
  a: Record<string, unknown>,
  b: Record<string, unknown>
): { matchPercentage: number; sharedHighlights: string[] } {
  const keys = Array.from(new Set([...Object.keys(a), ...Object.keys(b)])).filter(
    (k) => k !== "customNote" && k !== "revealPreference"
  );
  if (keys.length === 0) return { matchPercentage: 100, sharedHighlights: [] };

  let totalScore = 0;
  let compared = 0;
  const highlights: string[] = [];

  for (const key of keys) {
    const va = a[key];
    const vb = b[key];
    if (va === undefined || vb === undefined) continue;

    if (Array.isArray(va) && Array.isArray(vb)) {
      const setA = new Set(va.map((x) => String(x).toLowerCase()));
      const setB = new Set(vb.map((x) => String(x).toLowerCase()));
      const union = new Set([...setA, ...setB]);
      const overlap = [...setA].filter((x) => setB.has(x));
      if (union.size > 0) {
        compared += 1;
        totalScore += overlap.length / union.size;
        for (const item of va) {
          if (setB.has(String(item).toLowerCase())) {
            highlights.push(String(item));
          }
        }
      }
    } else if (typeof va === "string" && typeof vb === "string") {
      const sa = va.trim();
      const sb = vb.trim();
      if (!sa || !sb) continue;
      compared += 1;
      if (sa.toLowerCase() === sb.toLowerCase()) {
        totalScore += 1;
        highlights.push(sa);
      } else {
        // Warm compatibility floor for thoughtful personal text answers
        totalScore += sa.length > 25 && sb.length > 25 ? 0.65 : 0.25;
      }
    }
  }

  const pct =
    compared === 0
      ? 85
      : Math.min(100, Math.max(55, Math.round((totalScore / compared) * 100)));

  return {
    matchPercentage: pct,
    sharedHighlights: Array.from(new Set(highlights)).slice(0, 6),
  };
}

export function isChapterRevealed(chapter: OurFutureChapterState): boolean {
  const bothSubmitted = chapter.submittedBy[0] && chapter.submittedBy[1];
  if (!bothSubmitted) return false;

  if (chapter.id === "future-letter") {
    const pref0 = chapter.submissions[0]?.answers?.revealPreference;
    const pref1 = chapter.submissions[1]?.answers?.revealPreference;
    if (pref0 === "save_privately" || pref1 === "save_privately") {
      return false;
    }
  }

  return (
    chapter.machineState === "both_submitted" ||
    chapter.machineState === "reveal_animation" ||
    chapter.machineState === "discussion" ||
    chapter.machineState === "completed"
  );
}

/**
 * Strips unrevealed partner submissions so one participant can never see the
 * other's private draft or unrevealed answers before both submit (and consent).
 */
export function projectOurFutureForViewer(
  state: OurFutureState,
  viewerSlot: 0 | 1
): ProjectedOurFutureState {
  const otherSlot: 0 | 1 = viewerSlot === 0 ? 1 : 0;

  return {
    ...state,
    viewerSlot,
    chapters: state.chapters.map((ch) => {
      const revealed = isChapterRevealed(ch);
      const projectedSubmissions: [ChapterSubmission | null, ChapterSubmission | null] = [
        null,
        null,
      ];
      projectedSubmissions[viewerSlot] = ch.submissions[viewerSlot];
      projectedSubmissions[otherSlot] = revealed ? ch.submissions[otherSlot] : null;

      return {
        ...ch,
        revealed,
        submissions: projectedSubmissions,
      };
    }),
  };
}

export function startOurFutureExperience(state: OurFutureState): OurFutureState {
  const nextChapters = state.chapters.map((ch, idx) =>
    idx === 0 && ch.machineState === "not_started"
      ? { ...ch, machineState: "both_choosing" as const }
      : ch
  );
  return {
    ...state,
    started: true,
    chapters: nextChapters,
    updatedAt: Date.now(),
  };
}

export function submitChapterAnswers(
  state: OurFutureState,
  slot: 0 | 1,
  chapterIndex: number,
  rawAnswers: unknown,
  customNote?: string
): { nextState?: OurFutureState; error?: string } {
  if (chapterIndex < 0 || chapterIndex >= state.chapters.length) {
    return { error: "Invalid chapter index." };
  }
  const chapter = state.chapters[chapterIndex];

  // Prevent duplicate submission while waiting for partner or during reveal
  if (chapter.submittedBy[slot] && (chapter.machineState === "waiting_for_partner" || chapter.machineState === "both_submitted" || chapter.machineState === "reveal_animation")) {
    return { error: "You have already submitted your choices for this chapter." };
  }

  const cleanAnswers = sanitizeAnswers(rawAnswers);
  const cleanNote = typeof customNote === "string" ? customNote.trim().slice(0, 400) : undefined;

  const nextSubmissions: [ChapterSubmission | null, ChapterSubmission | null] = [
    chapter.submissions[0],
    chapter.submissions[1],
  ];
  nextSubmissions[slot] = {
    answers: cleanAnswers,
    customNote: cleanNote || undefined,
    submittedAt: Date.now(),
  };

  const nextSubmittedBy: [boolean, boolean] = [
    Boolean(nextSubmissions[0]),
    Boolean(nextSubmissions[1]),
  ];

  const bothSubmitted = nextSubmittedBy[0] && nextSubmittedBy[1];
  let nextMachineState: ChapterMachineState = "waiting_for_partner";
  let matchPercentage = chapter.matchPercentage;
  let sharedHighlights = chapter.sharedHighlights;

  if (bothSubmitted && nextSubmissions[0] && nextSubmissions[1]) {
    nextMachineState = "reveal_animation";
    const match = computeChapterMatch(nextSubmissions[0].answers, nextSubmissions[1].answers);
    matchPercentage = match.matchPercentage;
    sharedHighlights = match.sharedHighlights;
  }

  const nextChapters = state.chapters.map((ch, idx) =>
    idx === chapterIndex
      ? {
          ...ch,
          submissions: nextSubmissions,
          submittedBy: nextSubmittedBy,
          machineState: nextMachineState,
          matchPercentage,
          sharedHighlights,
          skipped: false,
        }
      : ch
  );

  return {
    nextState: {
      ...state,
      started: true,
      chapters: nextChapters,
      updatedAt: Date.now(),
    },
  };
}

export function advanceChapterReveal(
  state: OurFutureState,
  chapterIndex: number
): { nextState?: OurFutureState; error?: string } {
  if (chapterIndex < 0 || chapterIndex >= state.chapters.length) {
    return { error: "Invalid chapter index." };
  }
  const ch = state.chapters[chapterIndex];
  if (!ch.submittedBy[0] || !ch.submittedBy[1]) {
    return { error: "Both partners must submit before entering discussion." };
  }
  const nextChapters = state.chapters.map((item, idx) =>
    idx === chapterIndex ? { ...item, machineState: "discussion" as const } : item
  );
  return {
    nextState: { ...state, chapters: nextChapters, updatedAt: Date.now() },
  };
}

export function completeChapterAndAdvance(
  state: OurFutureState,
  chapterIndex: number,
  advance = true
): { nextState?: OurFutureState; error?: string } {
  if (chapterIndex < 0 || chapterIndex >= state.chapters.length) {
    return { error: "Invalid chapter index." };
  }
  const ch = state.chapters[chapterIndex];
  if (!ch.submittedBy[0] || !ch.submittedBy[1]) {
    return { error: "Both partners must submit before completing this chapter." };
  }

  const isLast = chapterIndex === state.chapters.length - 1;
  const nextIndex = advance && !isLast ? chapterIndex + 1 : state.currentChapterIndex;

  const nextChapters = state.chapters.map((item, idx) => {
    if (idx === chapterIndex) {
      return { ...item, machineState: "completed" as const };
    }
    if (advance && idx === nextIndex && item.machineState === "not_started") {
      return { ...item, machineState: "both_choosing" as const };
    }
    return item;
  });

  const finished = advance && isLast;
  return {
    nextState: {
      ...state,
      currentChapterIndex: nextIndex,
      completed: state.completed || finished,
      completedAt: finished ? state.completedAt || Date.now() : state.completedAt,
      chapters: nextChapters,
      updatedAt: Date.now(),
    },
  };
}

export function navigateChapter(
  state: OurFutureState,
  targetIndex: number,
  skipCurrent = false
): { nextState?: OurFutureState; error?: string } {
  if (targetIndex < 0 || targetIndex >= state.chapters.length) {
    return { error: "Invalid chapter index." };
  }

  const nextChapters = state.chapters.map((item, idx) => {
    if (skipCurrent && idx === state.currentChapterIndex && item.machineState !== "completed") {
      return { ...item, skipped: true, machineState: "completed" as const };
    }
    if (idx === targetIndex && item.machineState === "not_started") {
      return { ...item, machineState: "both_choosing" as const };
    }
    return item;
  });

  return {
    nextState: {
      ...state,
      started: true,
      currentChapterIndex: targetIndex,
      chapters: nextChapters,
      updatedAt: Date.now(),
    },
  };
}

export function finishExperience(state: OurFutureState): OurFutureState {
  return {
    ...state,
    started: true,
    completed: true,
    completedAt: state.completedAt || Date.now(),
    updatedAt: Date.now(),
  };
}

export function addSharedItem(
  state: OurFutureState,
  slot: 0 | 1,
  payload: {
    kind: "goal" | "chapter_note" | "routine";
    chapterIndex?: number;
    text?: string;
    routine?: string[];
  }
): { nextState?: OurFutureState; error?: string } {
  if (payload.kind === "goal") {
    const text = (payload.text || "").trim().slice(0, 140);
    if (!text) return { error: "Goal text is required." };
    const goal: SharedGoalItem = {
      id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text,
      addedBySlot: slot,
    };
    return {
      nextState: {
        ...state,
        sharedGoals: [...state.sharedGoals.slice(-19), goal],
        updatedAt: Date.now(),
      },
    };
  }

  if (payload.kind === "routine" && Array.isArray(payload.routine)) {
    const clean = normalizeStringArray(payload.routine).slice(0, 8);
    return {
      nextState: {
        ...state,
        sharedDailyRoutine: clean,
        updatedAt: Date.now(),
      },
    };
  }

  if (payload.kind === "chapter_note" && typeof payload.chapterIndex === "number") {
    const idx = payload.chapterIndex;
    if (idx < 0 || idx >= state.chapters.length) return { error: "Invalid chapter index." };
    const text = (payload.text || "").trim().slice(0, 220);
    if (!text) return { error: "Note text is required." };

    const nextChapters = state.chapters.map((ch, i) =>
      i === idx
        ? { ...ch, sharedCustomNotes: [...ch.sharedCustomNotes.slice(-9), text] }
        : ch
    );
    return {
      nextState: { ...state, chapters: nextChapters, updatedAt: Date.now() },
    };
  }

  return { error: "Invalid shared item payload." };
}

export function updateVisionBoard(
  state: OurFutureState,
  patch: Partial<VisionBoardConfig>
): OurFutureState {
  const current = state.visionBoard;
  const template: VisionBoardTemplate =
    patch.template === "editorial" || patch.template === "polaroid" || patch.template === "minimal"
      ? patch.template
      : current.template;

  return {
    ...state,
    visionBoard: {
      template,
      customTitle:
        typeof patch.customTitle === "string"
          ? patch.customTitle.trim().slice(0, 60) || "Our Future Together"
          : current.customTitle,
      customLoveNote:
        typeof patch.customLoveNote === "string"
          ? patch.customLoveNote.trim().slice(0, 400)
          : current.customLoveNote,
      cardOrder: Array.isArray(patch.cardOrder)
        ? normalizeStringArray(patch.cardOrder)
        : current.cardOrder,
      hiddenCardIds: Array.isArray(patch.hiddenCardIds)
        ? normalizeStringArray(patch.hiddenCardIds)
        : current.hiddenCardIds,
      customPhotos: Array.isArray(patch.customPhotos)
        ? patch.customPhotos
            .filter(
              (p) =>
                p &&
                typeof p.url === "string" &&
                (p.url.startsWith("https://") || p.url.startsWith("data:image/"))
            )
            .slice(0, 4)
            .map((p) => ({
              id: String(p.id || Date.now()).slice(0, 32),
              url: p.url,
              caption: String(p.caption || "").trim().slice(0, 60),
            }))
        : current.customPhotos,
    },
    updatedAt: Date.now(),
  };
}
