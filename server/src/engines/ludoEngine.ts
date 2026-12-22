export type LudoColor = "red" | "green" | "yellow" | "blue";

export interface LudoColorMeta {
  id: LudoColor;
  label: string;
  fill: string;
  dark: string;
  light: string;
  ring: string;
  startIndex: number; // Index on 52-cell outer loop
  homeCoords: [number, number][]; // [col, row] x 5
  baseSlots: [number, number][]; // [col, row] x 4 inside 6x6 yard
  yardRect: { col: number; row: number }; // top-left of 6x6 yard
}

// Clockwise 52-square outer cross track: [col, row] in 0..14 grid
export const TRACK_COORDS: [number, number][] = [
  // 0..4 (Red start = 0 at (1,6), moving right)
  [1, 6], [2, 6], [3, 6], [4, 6], [5, 6],
  // 5..10 (moving up)
  [6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0],
  // 11..12 (top edge)
  [7, 0], [8, 0],
  // 13..17 (Green start = 13 at (8,1), moving down)
  [8, 1], [8, 2], [8, 3], [8, 4], [8, 5],
  // 18..23 (moving right)
  [9, 6], [10, 6], [11, 6], [12, 6], [13, 6], [14, 6],
  // 24..25 (right edge)
  [14, 7], [14, 8],
  // 26..30 (Yellow start = 26 at (13,8), moving left)
  [13, 8], [12, 8], [11, 8], [10, 8], [9, 8],
  // 31..36 (moving down)
  [8, 9], [8, 10], [8, 11], [8, 12], [8, 13], [8, 14],
  // 37..38 (bottom edge)
  [7, 14], [6, 14],
  // 39..43 (Blue start = 39 at (6,13), moving up)
  [6, 13], [6, 12], [6, 11], [6, 10], [6, 9],
  // 44..49 (moving left)
  [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  // 50..51 (left edge, turns into Red home lane)
  [0, 7], [0, 6],
];

// All 4 starting squares + 4 star safe squares
export const SAFE_INDICES = new Set<number>([0, 8, 13, 21, 26, 34, 39, 47]);
export const STAR_INDICES = new Set<number>([8, 21, 34, 47]);

export const LUDO_COLORS: Record<LudoColor, LudoColorMeta> = {
  red: {
    id: "red",
    label: "Red",
    fill: "#DC3545",
    dark: "#9F1D2B",
    light: "#FCE8EA",
    ring: "#F28B94",
    startIndex: 0,
    homeCoords: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],
    baseSlots: [[1.5, 1.5], [3.5, 1.5], [1.5, 3.5], [3.5, 3.5]],
    yardRect: { col: 0, row: 0 },
  },
  green: {
    id: "green",
    label: "Green",
    fill: "#219653",
    dark: "#146336",
    light: "#E6F6EC",
    ring: "#7ED3A1",
    startIndex: 13,
    homeCoords: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],
    baseSlots: [[10.5, 1.5], [12.5, 1.5], [10.5, 3.5], [12.5, 3.5]],
    yardRect: { col: 9, row: 0 },
  },
  yellow: {
    id: "yellow",
    label: "Yellow",
    fill: "#E5A50A",
    dark: "#A97600",
    light: "#FDF5DD",
    ring: "#F6D16B",
    startIndex: 26,
    homeCoords: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]],
    baseSlots: [[10.5, 10.5], [12.5, 10.5], [10.5, 12.5], [12.5, 12.5]],
    yardRect: { col: 9, row: 9 },
  },
  blue: {
    id: "blue",
    label: "Blue",
    fill: "#2563EB",
    dark: "#1A429E",
    light: "#E8F0FE",
    ring: "#93B8F9",
    startIndex: 39,
    homeCoords: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]],
    baseSlots: [[1.5, 10.5], [3.5, 10.5], [1.5, 12.5], [3.5, 12.5]],
    yardRect: { col: 0, row: 9 },
  },
};

export const COLOR_ORDER: LudoColor[] = ["red", "green", "yellow", "blue"];
export const HOME_STEP = 56; // -1 = base, 0..50 = outer track, 51..55 = home lane, 56 = finished

export interface LudoPlayerState {
  slot: 0 | 1;
  name: string;
  color: LudoColor | null;
  confirmed: boolean;
  tokens: [number, number, number, number]; // -1..56
}

export interface LudoMoveRecord {
  seq: number;
  slot: 0 | 1;
  tokenIndex: number;
  fromStep: number;
  toStep: number;
  path: number[];
  captured: { slot: 0 | 1; tokenIndex: number } | null;
  reachedHome: boolean;
}

export interface LudoGameState {
  phase: "setup" | "playing" | "finished";
  players: [LudoPlayerState, LudoPlayerState];
  activeSlot: 0 | 1;
  dice: number | null;
  hasRolled: boolean;
  consecutiveSixes: number;
  legalTokens: number[];
  winnerSlot: 0 | 1 | null;
  message: string;
  lastCapture: { slot: 0 | 1; tokenIndex: number; at: number } | null;
  lastHome: { slot: 0 | 1; tokenIndex: number; at: number } | null;
  lastMove: LudoMoveRecord | null;
  rollCount: number;
}

/**
 * Cryptographically secure, unbiased integer in [1, 6] using rejection sampling.
 * Eliminates modulo bias completely. Never uses Math.random().
 */
export function rollUnbiasedDie(): number {
  const maxValid = 4294967292; // floor(2^32 / 6) * 6
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const buf = new Uint32Array(1);
    while (true) {
      crypto.getRandomValues(buf);
      if (buf[0] < maxValid) {
        return (buf[0] % 6) + 1;
      }
    }
  }
  return 1;
}

/** Returns the exact ordered sequence of board steps for block-by-block hopping. */
export function getStepSequence(fromStep: number, toStep: number): number[] {
  if (fromStep < 0) return [toStep];
  const steps: number[] = [];
  for (let s = fromStep + 1; s <= toStep; s++) {
    steps.push(s);
  }
  return steps;
}

export function createInitialLudoState(
  p0Name = "Player 1",
  p1Name = "Player 2"
): LudoGameState {
  return {
    phase: "setup",
    players: [
      { slot: 0, name: p0Name, color: null, confirmed: false, tokens: [-1, -1, -1, -1] },
      { slot: 1, name: p1Name, color: null, confirmed: false, tokens: [-1, -1, -1, -1] },
    ],
    activeSlot: 0,
    dice: null,
    hasRolled: false,
    consecutiveSixes: 0,
    legalTokens: [],
    winnerSlot: null,
    message: "Choose your token colours to begin.",
    lastCapture: null,
    lastHome: null,
    lastMove: null,
    rollCount: 0,
  };
}

/** Converts a player's token progress (-1..56) into board [col, row] coordinates. */
export function getTokenCoord(
  color: LudoColor,
  step: number,
  tokenIndex: number
): [number, number] {
  const meta = LUDO_COLORS[color];
  if (step < 0) {
    return meta.baseSlots[tokenIndex];
  }
  if (step <= 50) {
    const trackIdx = (meta.startIndex + step) % 52;
    return TRACK_COORDS[trackIdx];
  }
  if (step <= 55) {
    return meta.homeCoords[step - 51];
  }
  // Finished inside central home triangle
  const centerOffsets: Record<LudoColor, [number, number]> = {
    red: [6.4, 7],
    green: [7, 6.4],
    yellow: [7.6, 7],
    blue: [7, 7.6],
  };
  const [cx, cy] = centerOffsets[color];
  const spread = (tokenIndex - 1.5) * 0.22;
  return color === "red" || color === "yellow" ? [cx, cy + spread] : [cx + spread, cy];
}

export function getTrackIndex(color: LudoColor, step: number): number | null {
  if (step < 0 || step > 50) return null;
  return (LUDO_COLORS[color].startIndex + step) % 52;
}

export function getLegalTokens(tokens: number[], dice: number): number[] {
  const legal: number[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const step = tokens[i];
    if (step === HOME_STEP) continue;
    if (step === -1) {
      if (dice === 6) legal.push(i);
    } else if (step + dice <= HOME_STEP) {
      legal.push(i);
    }
  }
  return legal;
}

export function applySelectColor(
  state: LudoGameState,
  slot: 0 | 1,
  color: LudoColor
): LudoGameState {
  if (state.phase !== "setup") return state;
  const other = slot === 0 ? 1 : 0;
  if (state.players[other].color === color) return state;

  const players: [LudoPlayerState, LudoPlayerState] = [
    { ...state.players[0] },
    { ...state.players[1] },
  ];
  players[slot].color = color;
  players[slot].confirmed = false;
  return { ...state, players };
}

export function applyConfirmPlayer(
  state: LudoGameState,
  slot: 0 | 1
): LudoGameState {
  if (state.phase !== "setup") return state;
  if (!state.players[slot].color) return state;

  const players: [LudoPlayerState, LudoPlayerState] = [
    { ...state.players[0] },
    { ...state.players[1] },
  ];
  players[slot].confirmed = true;

  const bothReady = players[0].confirmed && players[1].confirmed && players[0].color && players[1].color;
  if (bothReady) {
    return {
      ...state,
      players,
      phase: "playing",
      activeSlot: 0,
      dice: null,
      hasRolled: false,
      consecutiveSixes: 0,
      legalTokens: [],
      message: `${players[0].name}'s turn — tap the dice to roll!`,
    };
  }

  return {
    ...state,
    players,
    message: `${players[slot].name} is ready. Waiting for ${players[slot === 0 ? 1 : 0].name}.`,
  };
}

export function applyRollDice(
  state: LudoGameState,
  slot: 0 | 1,
  roll: number
): LudoGameState {
  if (state.phase !== "playing" || state.activeSlot !== slot || state.hasRolled) {
    return state;
  }

  const activePlayer = state.players[slot];
  const oppSlot: 0 | 1 = slot === 0 ? 1 : 0;
  const oppPlayer = state.players[oppSlot];
  const nextSixes = roll === 6 ? state.consecutiveSixes + 1 : 0;

  // Classic rule: three consecutive 6s forfeits turn
  if (nextSixes >= 3) {
    return {
      ...state,
      dice: roll,
      hasRolled: false,
      consecutiveSixes: 0,
      legalTokens: [],
      activeSlot: oppSlot,
      rollCount: state.rollCount + 1,
      message: `${activePlayer.name} rolled three 6s — turn passed to ${oppPlayer.name}!`,
    };
  }

  const legal = getLegalTokens(activePlayer.tokens, roll);

  if (legal.length === 0) {
    return {
      ...state,
      dice: roll,
      hasRolled: false,
      consecutiveSixes: 0,
      legalTokens: [],
      activeSlot: oppSlot,
      rollCount: state.rollCount + 1,
      message: `${activePlayer.name} rolled a ${roll} — no legal moves. ${oppPlayer.name}'s turn!`,
    };
  }

  return {
    ...state,
    dice: roll,
    hasRolled: true,
    consecutiveSixes: nextSixes,
    legalTokens: legal,
    rollCount: state.rollCount + 1,
    message:
      legal.length === 1
        ? `${activePlayer.name} rolled ${roll} — tap your highlighted token to move.`
        : `${activePlayer.name} rolled ${roll} — choose which of ${legal.length} tokens to move.`,
  };
}

export function applyMoveToken(
  state: LudoGameState,
  slot: 0 | 1,
  tokenIndex: number
): LudoGameState {
  if (
    state.phase !== "playing" ||
    state.activeSlot !== slot ||
    !state.hasRolled ||
    state.dice === null ||
    !state.legalTokens.includes(tokenIndex)
  ) {
    return state;
  }

  const roll = state.dice;
  const oppSlot: 0 | 1 = slot === 0 ? 1 : 0;
  const players: [LudoPlayerState, LudoPlayerState] = [
    { ...state.players[0], tokens: [...state.players[0].tokens] as [number, number, number, number] },
    { ...state.players[1], tokens: [...state.players[1].tokens] as [number, number, number, number] },
  ];

  const me = players[slot];
  const opp = players[oppSlot];
  if (!me.color || !opp.color) return state;

  const prevStep = me.tokens[tokenIndex];
  const nextStep = prevStep === -1 ? 0 : prevStep + roll;
  const path = getStepSequence(prevStep, nextStep);
  me.tokens[tokenIndex] = nextStep;

  let capturedTokenIndex: number | null = null;
  let reachedHome = false;

  if (nextStep === HOME_STEP) {
    reachedHome = true;
  } else {
    const myTrackIdx = getTrackIndex(me.color, nextStep);
    if (myTrackIdx !== null && !SAFE_INDICES.has(myTrackIdx)) {
      for (let j = 0; j < opp.tokens.length; j++) {
        const oppTrackIdx = getTrackIndex(opp.color, opp.tokens[j]);
        if (oppTrackIdx === myTrackIdx) {
          opp.tokens[j] = -1;
          capturedTokenIndex = j;
        }
      }
    }
  }

  const moveRecord: LudoMoveRecord = {
    seq: (state.lastMove?.seq ?? 0) + 1,
    slot,
    tokenIndex,
    fromStep: prevStep,
    toStep: nextStep,
    path,
    captured:
      capturedTokenIndex !== null
        ? { slot: oppSlot, tokenIndex: capturedTokenIndex }
        : null,
    reachedHome,
  };

  const allHome = me.tokens.every((t) => t === HOME_STEP);
  if (allHome) {
    return {
      ...state,
      players,
      phase: "finished",
      winnerSlot: slot,
      hasRolled: false,
      legalTokens: [],
      lastHome: reachedHome ? { slot, tokenIndex, at: Date.now() } : state.lastHome,
      lastMove: moveRecord,
      message: `${me.name} brought all four tokens home and wins!`,
    };
  }

  const bonusTurn = roll === 6 || capturedTokenIndex !== null || reachedHome;
  const nextActive: 0 | 1 = bonusTurn ? slot : oppSlot;
  let nextMsg = `${players[nextActive].name}'s turn — tap the dice to roll!`;
  if (capturedTokenIndex !== null) {
    nextMsg = `${me.name} captured ${opp.name}'s token! Roll again!`;
  } else if (reachedHome) {
    nextMsg = `${me.name} brought a token home! Bonus roll!`;
  } else if (roll === 6) {
    nextMsg = `${me.name} rolled a 6 — roll again!`;
  }

  return {
    ...state,
    players,
    activeSlot: nextActive,
    hasRolled: false,
    legalTokens: [],
    consecutiveSixes: bonusTurn && roll === 6 ? state.consecutiveSixes : 0,
    lastCapture:
      capturedTokenIndex !== null
        ? { slot: oppSlot, tokenIndex: capturedTokenIndex, at: Date.now() }
        : state.lastCapture,
    lastHome: reachedHome ? { slot, tokenIndex, at: Date.now() } : state.lastHome,
    lastMove: moveRecord,
    message: nextMsg,
  };
}
