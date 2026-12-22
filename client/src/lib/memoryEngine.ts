export type MemoryDifficulty = "easy" | "medium" | "hard" | "expert";
export type MemoryMode = "turns" | "race" | "head2head";
export type MemoryThemeId = "keepsakes" | "cosmic" | "botanical" | "travel";
export type PowerUpId = "peek" | "shield" | "time" | "lucky" | "double" | "undo";
export type SpecialKind = "none" | "golden" | "heart" | "time";

export interface DifficultyConfig {
  id: MemoryDifficulty;
  label: string;
  subtitle: string;
  cols: number;
  rows: number;
  pairs: number;
  timeLimitSec: number | null;
  moveLimit: number | null;
  mistakeLimit: number | null;
  defaultSpecial: boolean;
}

export const DIFFICULTY_CONFIGS: Record<MemoryDifficulty, DifficultyConfig> = {
  easy: {
    id: "easy",
    label: "Easy",
    subtitle: "4×4 · 8 pairs · Relaxed",
    cols: 4,
    rows: 4,
    pairs: 8,
    timeLimitSec: null,
    moveLimit: null,
    mistakeLimit: null,
    defaultSpecial: false,
  },
  medium: {
    id: "medium",
    label: "Medium",
    subtitle: "5×4 · 10 pairs · 120s",
    cols: 5,
    rows: 4,
    pairs: 10,
    timeLimitSec: 120,
    moveLimit: null,
    mistakeLimit: null,
    defaultSpecial: false,
  },
  hard: {
    id: "hard",
    label: "Hard",
    subtitle: "6×4 · 12 pairs · 110s",
    cols: 6,
    rows: 4,
    pairs: 12,
    timeLimitSec: 110,
    moveLimit: null,
    mistakeLimit: 14,
    defaultSpecial: true,
  },
  expert: {
    id: "expert",
    label: "Expert",
    subtitle: "6×5 · 15 pairs · 120s",
    cols: 6,
    rows: 5,
    pairs: 15,
    timeLimitSec: 120,
    moveLimit: 40,
    mistakeLimit: null,
    defaultSpecial: true,
  },
};

export const MEMORY_THEMES: Record<MemoryThemeId, { label: string; icons: string[] }> = {
  keepsakes: {
    label: "Keepsakes",
    icons: ["💌", "☕", "🌙", "🎧", "🌸", "📸", "🕯️", "🎀", "🗝️", "📖", "🧸", "🎶", "🍫", "🕰️", "💎"],
  },
  cosmic: {
    label: "Cosmic",
    icons: ["🌙", "⭐", "🪐", "☄️", "🌌", "✨", "🔭", "🌞", "🌟", "🛸", "💫", "🌠", "🌙", "⚡", "🔮"],
  },
  botanical: {
    label: "Botanical",
    icons: ["🌸", "🌿", "🌷", "🌻", "🌺", "🍃", "🌼", "🌵", "🌹", "🍀", "🌾", "🪻", "🪴", "🍁", "🪷"],
  },
  travel: {
    label: "Travel",
    icons: ["✈️", "🧳", "🗺️", "Compass", "🗼", "🏖️", "🏔️", "🚆", "⛵", "🎡", "🏛️", "🌅", "📷", "🎟️", "🌍"].map((x) =>
      x === "Compass" ? "🧭" : x
    ),
  },
};

export interface ChallengeDef {
  id: string;
  title: string;
  objective: string;
  rewardXp: number;
}

export const CHALLENGES: ChallengeDef[] = [
  { id: "none", title: "Free Play", objective: "No mission constraint — play freely.", rewardXp: 0 },
  { id: "perfect4", title: "Perfect Memory", objective: "Find 4 matching pairs with 0 mistakes.", rewardXp: 80 },
  { id: "speed5", title: "Speed Memory", objective: "Find 5 pairs within 30 seconds.", rewardXp: 90 },
  { id: "streak3", title: "Memory Streak", objective: "Find 3 consecutive matching pairs.", rewardXp: 75 },
  { id: "moves20", title: "Limited Moves", objective: "Clear the board within 20 moves.", rewardXp: 110 },
  { id: "reflex5", title: "Quick Reflex", objective: "Match a pair within 5s of flipping first card.", rewardXp: 70 },
];

export const LEVEL_TITLES = [
  "Beginner Memory",
  "Quick Thinker",
  "Pattern Master",
  "Memory Expert",
  "Ultimate Memory Duo",
];

export function getLevelFromXp(xp: number): { level: number; title: string; pct: number } {
  const perLevel = 150;
  const raw = Math.floor(xp / perLevel);
  const level = Math.min(5, raw + 1);
  const pct = level >= 5 ? 100 : Math.round(((xp % perLevel) / perLevel) * 100);
  return { level, title: LEVEL_TITLES[level - 1], pct };
}

export interface MemoryCard {
  id: number;
  pairId: number;
  icon: string;
  special: SpecialKind;
  matched: boolean;
  matchedBy: 0 | 1 | null;
}

export interface MemoryPlayerStats {
  slot: 0 | 1;
  name: string;
  score: number;
  pairs: number;
  moves: number;
  mistakes: number;
  streak: number;
  bestStreak: number;
  shieldActive: boolean;
  doubleActive: boolean;
  powerUps: Record<PowerUpId, number>;
}

export interface MemoryState {
  phase: "setup" | "playing" | "finished";
  mode: MemoryMode;
  difficulty: MemoryDifficulty;
  theme: MemoryThemeId;
  challengeId: string;
  specialCards: boolean;
  cards: MemoryCard[];
  flipped: number[]; // max 2
  pendingMismatch: boolean;
  activeSlot: 0 | 1;
  players: [MemoryPlayerStats, MemoryPlayerStats];
  timeLeftSec: number | null;
  elapsedSec: number;
  startedAt: number | null;
  firstFlipAt: number | null;
  peekUntil: number | null;
  luckyCardId: number | null;
  lastMatchCards: number[];
  lastPointsPop: { cards: number[]; points: number; seq: number } | null;
  challengeStatus: "none" | "active" | "completed" | "failed";
  winnerSlot: 0 | 1 | "draw" | null;
  failReason: string | null;
  message: string;
  seq: number;
}

export function cryptoShuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    let j = i;
    if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
      const buf = new Uint32Array(1);
      crypto.getRandomValues(buf);
      j = buf[0] % (i + 1);
    } else {
      j = Math.floor(((Date.now() + i * 97) % 1000) / 1000 * (i + 1));
    }
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function defaultPowerUps(): Record<PowerUpId, number> {
  return { peek: 1, shield: 1, time: 1, lucky: 1, double: 1, undo: 1 };
}

export function buildDeck(
  difficulty: MemoryDifficulty,
  theme: MemoryThemeId,
  specialCards: boolean
): MemoryCard[] {
  const cfg = DIFFICULTY_CONFIGS[difficulty];
  const icons = MEMORY_THEMES[theme].icons.slice(0, cfg.pairs);
  const raw: Omit<MemoryCard, "id">[] = [];

  icons.forEach((icon, pairId) => {
    let special: SpecialKind = "none";
    if (specialCards) {
      if (pairId === 0) special = "golden";
      else if (pairId === 1) special = "heart";
      else if (pairId === 2 && cfg.timeLimitSec !== null) special = "time";
    }
    raw.push({ pairId, icon, special, matched: false, matchedBy: null });
    raw.push({ pairId, icon, special, matched: false, matchedBy: null });
  });

  return cryptoShuffle(raw).map((card, id) => ({ ...card, id }));
}

export function createInitialMemoryState(
  p0Name = "Player 1",
  p1Name = "Player 2"
): MemoryState {
  return {
    phase: "setup",
    mode: "turns",
    difficulty: "medium",
    theme: "keepsakes",
    challengeId: "none",
    specialCards: false,
    cards: [],
    flipped: [],
    pendingMismatch: false,
    activeSlot: 0,
    players: [
      {
        slot: 0,
        name: p0Name,
        score: 0,
        pairs: 0,
        moves: 0,
        mistakes: 0,
        streak: 0,
        bestStreak: 0,
        shieldActive: false,
        doubleActive: false,
        powerUps: defaultPowerUps(),
      },
      {
        slot: 1,
        name: p1Name,
        score: 0,
        pairs: 0,
        moves: 0,
        mistakes: 0,
        streak: 0,
        bestStreak: 0,
        shieldActive: false,
        doubleActive: false,
        powerUps: defaultPowerUps(),
      },
    ],
    timeLeftSec: DIFFICULTY_CONFIGS.medium.timeLimitSec,
    elapsedSec: 0,
    startedAt: null,
    firstFlipAt: null,
    peekUntil: null,
    luckyCardId: null,
    lastMatchCards: [],
    lastPointsPop: null,
    challengeStatus: "none",
    winnerSlot: null,
    failReason: null,
    message: "Choose difficulty, mode, and start!",
    seq: 0,
  };
}

export function applyMemoryStart(state: MemoryState): MemoryState {
  const cfg = DIFFICULTY_CONFIGS[state.difficulty];
  const cards = buildDeck(state.difficulty, state.theme, state.specialCards);
  return {
    ...state,
    phase: "playing",
    cards,
    flipped: [],
    pendingMismatch: false,
    activeSlot: 0,
    players: [
      {
        ...state.players[0],
        score: 0,
        pairs: 0,
        moves: 0,
        mistakes: 0,
        streak: 0,
        bestStreak: 0,
        shieldActive: false,
        doubleActive: false,
        powerUps: defaultPowerUps(),
      },
      {
        ...state.players[1],
        score: 0,
        pairs: 0,
        moves: 0,
        mistakes: 0,
        streak: 0,
        bestStreak: 0,
        shieldActive: false,
        doubleActive: false,
        powerUps: defaultPowerUps(),
      },
    ],
    timeLeftSec: cfg.timeLimitSec,
    elapsedSec: 0,
    startedAt: Date.now(),
    firstFlipAt: null,
    peekUntil: null,
    luckyCardId: null,
    lastMatchCards: [],
    lastPointsPop: null,
    challengeStatus: state.challengeId === "none" ? "none" : "active",
    winnerSlot: null,
    failReason: null,
    message:
      state.mode === "turns"
        ? `${state.players[0].name}'s turn — flip two cards.`
        : "Flip cards and find matching pairs!",
    seq: state.seq + 1,
  };
}

export function applyMemoryFlip(
  state: MemoryState,
  slot: 0 | 1,
  cardId: number,
  now = Date.now()
): MemoryState {
  if (state.phase !== "playing" || state.pendingMismatch) return state;
  if (state.mode === "turns" && state.activeSlot !== slot) return state;
  if (state.flipped.length >= 2 || state.flipped.includes(cardId)) return state;

  const card = state.cards.find((c) => c.id === cardId);
  if (!card || card.matched) return state;

  const nextFlipped = [...state.flipped, cardId];

  // First card of the turn
  if (nextFlipped.length === 1) {
    return {
      ...state,
      flipped: nextFlipped,
      firstFlipAt: now,
      luckyCardId: state.luckyCardId === cardId ? null : state.luckyCardId,
      seq: state.seq + 1,
    };
  }

  // Second card flipped — evaluate match!
  const first = state.cards.find((c) => c.id === nextFlipped[0])!;
  const second = card;
  const players: [MemoryPlayerStats, MemoryPlayerStats] = [
    { ...state.players[0], powerUps: { ...state.players[0].powerUps } },
    { ...state.players[1], powerUps: { ...state.players[1].powerUps } },
  ];
  const me = players[slot];
  me.moves += 1;

  const isMatch = first.pairId === second.pairId;
  const cfg = DIFFICULTY_CONFIGS[state.difficulty];
  const cards = state.cards.map((c) =>
    isMatch && (c.id === first.id || c.id === second.id)
      ? { ...c, matched: true, matchedBy: slot }
      : c
  );

  let challengeStatus = state.challengeStatus;
  let timeLeftSec = state.timeLeftSec;
  let lastPointsPop = state.lastPointsPop;
  let lastMatchCards = state.lastMatchCards;

  if (isMatch) {
    me.pairs += 1;
    me.streak += 1;
    me.bestStreak = Math.max(me.bestStreak, me.streak);

    let pts = 100 + (me.streak - 1) * 25;
    if (first.special === "golden") pts *= 2;
    if (first.special === "heart") pts += 80;
    if (first.special === "time" && timeLeftSec !== null) {
      timeLeftSec += 8;
    }
    if (me.doubleActive) {
      pts *= 2;
      me.doubleActive = false;
    }
    me.score += pts;
    lastMatchCards = [first.id, second.id];
    lastPointsPop = { cards: lastMatchCards, points: pts, seq: state.seq + 1 };

    // Challenge tracking
    const totalPairs = players[0].pairs + players[1].pairs;
    const totalMistakes = players[0].mistakes + players[1].mistakes;
    const elapsed = state.startedAt ? (now - state.startedAt) / 1000 : 0;

    if (challengeStatus === "active") {
      if (state.challengeId === "perfect4" && totalPairs >= 4 && totalMistakes === 0) {
        challengeStatus = "completed";
      } else if (state.challengeId === "speed5" && totalPairs >= 5 && elapsed <= 30) {
        challengeStatus = "completed";
      } else if (state.challengeId === "streak3" && me.streak >= 3) {
        challengeStatus = "completed";
      } else if (
        state.challengeId === "reflex5" &&
        state.firstFlipAt !== null &&
        now - state.firstFlipAt <= 5000
      ) {
        challengeStatus = "completed";
      }
    }

    const allMatched = cards.every((c) => c.matched);
    if (allMatched) {
      if (
        challengeStatus === "active" &&
        state.challengeId === "moves20" &&
        players[0].moves + players[1].moves <= 20
      ) {
        challengeStatus = "completed";
      }
      const winnerSlot: 0 | 1 | "draw" =
        players[0].score === players[1].score
          ? "draw"
          : players[0].score > players[1].score
            ? 0
            : 1;
      return {
        ...state,
        phase: "finished",
        cards,
        flipped: [],
        players,
        timeLeftSec,
        elapsedSec: state.startedAt ? Math.round((now - state.startedAt) / 1000) : state.elapsedSec,
        challengeStatus,
        lastMatchCards,
        lastPointsPop,
        winnerSlot,
        message:
          winnerSlot === "draw"
            ? "Equally brilliant — it's a tie!"
            : `${players[winnerSlot].name} wins!`,
        seq: state.seq + 1,
      };
    }

    return {
      ...state,
      cards,
      flipped: [],
      players,
      timeLeftSec,
      firstFlipAt: null,
      challengeStatus,
      lastMatchCards,
      lastPointsPop,
      message: `${me.name} matched a pair! +${pts} pts`,
      seq: state.seq + 1,
    };
  }

  // Mismatch
  if (me.shieldActive) {
    me.shieldActive = false;
  } else {
    me.mistakes += 1;
    me.streak = 0;
  }

  if (state.challengeId === "perfect4" && challengeStatus === "active" && me.mistakes > 0) {
    challengeStatus = "failed";
  }

  const totalMoves = players[0].moves + players[1].moves;
  const totalMistakes = players[0].mistakes + players[1].mistakes;

  if (cfg.mistakeLimit !== null && totalMistakes >= cfg.mistakeLimit) {
    return {
      ...state,
      phase: "finished",
      cards,
      flipped: nextFlipped,
      pendingMismatch: false,
      players,
      failReason: "Mistake limit reached!",
      winnerSlot: players[0].score >= players[1].score ? 0 : 1,
      message: "Mistake limit reached — game over!",
      seq: state.seq + 1,
    };
  }

  if (cfg.moveLimit !== null && totalMoves >= cfg.moveLimit) {
    return {
      ...state,
      phase: "finished",
      cards,
      flipped: nextFlipped,
      pendingMismatch: false,
      players,
      failReason: "Move limit reached!",
      winnerSlot: players[0].score >= players[1].score ? 0 : 1,
      message: "Move limit reached — game over!",
      seq: state.seq + 1,
    };
  }

  return {
    ...state,
    flipped: nextFlipped,
    pendingMismatch: true,
    players,
    firstFlipAt: null,
    challengeStatus,
    message: "No match — flipping back…",
    seq: state.seq + 1,
  };
}

export function applyMemoryResolveMismatch(state: MemoryState): MemoryState {
  if (!state.pendingMismatch) return state;
  const nextSlot: 0 | 1 =
    state.mode === "turns" ? (state.activeSlot === 0 ? 1 : 0) : state.activeSlot;
  return {
    ...state,
    flipped: [],
    pendingMismatch: false,
    activeSlot: nextSlot,
    message:
      state.mode === "turns"
        ? `${state.players[nextSlot].name}'s turn — flip two cards.`
        : "Keep racing!",
    seq: state.seq + 1,
  };
}

export function applyMemoryPowerUp(
  state: MemoryState,
  slot: 0 | 1,
  powerUp: PowerUpId,
  now = Date.now()
): MemoryState {
  if (state.phase !== "playing") return state;
  if (state.mode === "turns" && state.activeSlot !== slot) return state;

  const players: [MemoryPlayerStats, MemoryPlayerStats] = [
    { ...state.players[0], powerUps: { ...state.players[0].powerUps } },
    { ...state.players[1], powerUps: { ...state.players[1].powerUps } },
  ];
  const me = players[slot];
  if (me.powerUps[powerUp] <= 0) return state;

  if (powerUp === "peek") {
    me.powerUps.peek -= 1;
    return {
      ...state,
      players,
      peekUntil: now + 2000,
      message: `${me.name} used Memory Peek! (2s)`,
      seq: state.seq + 1,
    };
  }
  if (powerUp === "shield") {
    me.powerUps.shield -= 1;
    me.shieldActive = true;
    return {
      ...state,
      players,
      message: `${me.name} activated Memory Shield!`,
      seq: state.seq + 1,
    };
  }
  if (powerUp === "time") {
    me.powerUps.time -= 1;
    return {
      ...state,
      players,
      timeLeftSec: state.timeLeftSec !== null ? state.timeLeftSec + 10 : null,
      message: `${me.name} added +10s Time Boost!`,
      seq: state.seq + 1,
    };
  }
  if (powerUp === "double") {
    me.powerUps.double -= 1;
    me.doubleActive = true;
    return {
      ...state,
      players,
      message: `${me.name} activated Double Points!`,
      seq: state.seq + 1,
    };
  }
  if (powerUp === "lucky") {
    const unmatched = state.cards.filter(
      (c) => !c.matched && !state.flipped.includes(c.id)
    );
    if (unmatched.length === 0) return state;
    me.powerUps.lucky -= 1;
    const chosen = unmatched[0];
    return {
      ...state,
      players,
      luckyCardId: chosen.id,
      message: `${me.name} used Lucky Reveal!`,
      seq: state.seq + 1,
    };
  }
  if (powerUp === "undo") {
    if (!state.pendingMismatch) return state;
    me.powerUps.undo -= 1;
    if (me.mistakes > 0) me.mistakes -= 1;
    return {
      ...state,
      players,
      flipped: [],
      pendingMismatch: false,
      message: `${me.name} used Second Chance!`,
      seq: state.seq + 1,
    };
  }

  return state;
}
