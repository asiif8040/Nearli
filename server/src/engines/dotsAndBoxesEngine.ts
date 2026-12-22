export type DotsSize = 4 | 5 | 6; // number of dots per side (3x3, 4x4, 5x5 boxes)

export const DOTS_SIZE_META: Record<DotsSize, { label: string; boxes: number }> = {
  4: { label: "Small · 4×4", boxes: 9 },
  5: { label: "Medium · 5×5", boxes: 16 },
  6: { label: "Large · 6×6", boxes: 25 },
};

export interface DotsColorOption {
  id: string;
  label: string;
  stroke: string;
  fill: string;
  text: string;
}

export const DOTS_COLORS: DotsColorOption[] = [
  { id: "raspberry", label: "Raspberry", stroke: "#C91670", fill: "rgba(201,22,112,0.18)", text: "#9E1057" },
  { id: "blue", label: "Deep Blue", stroke: "#5577B8", fill: "rgba(85,119,184,0.20)", text: "#35538E" },
  { id: "aqua", label: "Aqua", stroke: "#29C8D6", fill: "rgba(41,200,214,0.20)", text: "#147E88" },
  { id: "espresso", label: "Espresso", stroke: "#756356", fill: "rgba(117,99,86,0.20)", text: "#302823" },
];

export interface DotsPlayer {
  slot: 0 | 1;
  name: string;
  colorId: string;
}

export interface DotsState {
  phase: "setup" | "playing" | "finished";
  dots: DotsSize; // default 6 (25 boxes)
  players: [DotsPlayer, DotsPlayer];
  hEdges: Record<string, 0 | 1>; // key: `${r}-${c}`, r:0..dots-1, c:0..dots-2
  vEdges: Record<string, 0 | 1>; // key: `${r}-${c}`, r:0..dots-2, c:0..dots-1
  boxes: Record<string, 0 | 1>;  // key: `${r}-${c}`, r:0..dots-2, c:0..dots-2
  activeSlot: 0 | 1;
  round: number;
  matchWins: { 0: number; 1: number; draws: number };
  winnerSlot: 0 | 1 | "draw" | null;
  lastCapturedBoxes: string[];
  lastEdgeKey: string | null;
  message: string;
  seq: number;
}

export function getColorMeta(id: string): DotsColorOption {
  return DOTS_COLORS.find((c) => c.id === id) ?? DOTS_COLORS[0];
}

export function createInitialDotsState(
  p0Name = "Player 1",
  p1Name = "Player 2",
  dots: DotsSize = 6
): DotsState {
  return {
    phase: "setup",
    dots,
    players: [
      { slot: 0, name: p0Name, colorId: "raspberry" },
      { slot: 1, name: p1Name, colorId: "blue" },
    ],
    hEdges: {},
    vEdges: {},
    boxes: {},
    activeSlot: 0,
    round: 1,
    matchWins: { 0: 0, 1: 0, draws: 0 },
    winnerSlot: null,
    lastCapturedBoxes: [],
    lastEdgeKey: null,
    message: "Choose board size and player colours to start.",
    seq: 0,
  };
}

export function applyDotsSize(state: DotsState, dots: DotsSize): DotsState {
  if (state.phase !== "setup") return state;
  return { ...state, dots, seq: state.seq + 1 };
}

export function applyDotsColor(
  state: DotsState,
  slot: 0 | 1,
  colorId: string
): DotsState {
  if (state.phase !== "setup") return state;
  const other = slot === 0 ? 1 : 0;
  if (state.players[other].colorId === colorId) return state;
  if (!DOTS_COLORS.some((c) => c.id === colorId)) return state;

  const players: [DotsPlayer, DotsPlayer] = [
    { ...state.players[0] },
    { ...state.players[1] },
  ];
  players[slot].colorId = colorId;
  return { ...state, players, seq: state.seq + 1 };
}

export function applyDotsStart(state: DotsState): DotsState {
  return {
    ...state,
    phase: "playing",
    hEdges: {},
    vEdges: {},
    boxes: {},
    activeSlot: 0,
    winnerSlot: null,
    lastCapturedBoxes: [],
    lastEdgeKey: null,
    message: `${state.players[0].name}'s turn — claim an edge.`,
    seq: state.seq + 1,
  };
}

export function applyDotsRematch(state: DotsState): DotsState {
  const nextStarter: 0 | 1 = state.round % 2 === 1 ? 1 : 0;
  return {
    ...state,
    phase: "playing",
    hEdges: {},
    vEdges: {},
    boxes: {},
    activeSlot: nextStarter,
    round: state.round + 1,
    winnerSlot: null,
    lastCapturedBoxes: [],
    lastEdgeKey: null,
    message: `${state.players[nextStarter].name}'s turn — claim an edge.`,
    seq: state.seq + 1,
  };
}

export function applyDotsClaimEdge(
  state: DotsState,
  slot: 0 | 1,
  type: "h" | "v",
  r: number,
  c: number
): DotsState {
  if (state.phase !== "playing" || state.activeSlot !== slot) return state;
  const boxCount = state.dots - 1;

  if (type === "h") {
    if (!Number.isInteger(r) || !Number.isInteger(c) || r < 0 || r >= state.dots || c < 0 || c >= boxCount) {
      return state;
    }
    if (state.hEdges[`${r}-${c}`] !== undefined) return state;
  } else {
    if (!Number.isInteger(r) || !Number.isInteger(c) || r < 0 || r >= boxCount || c < 0 || c >= state.dots) {
      return state;
    }
    if (state.vEdges[`${r}-${c}`] !== undefined) return state;
  }

  const key = `${r}-${c}`;
  const hEdges = type === "h" ? { ...state.hEdges, [key]: slot } : state.hEdges;
  const vEdges = type === "v" ? { ...state.vEdges, [key]: slot } : state.vEdges;
  const boxes = { ...state.boxes };
  const capturedNow: string[] = [];

  // Check all boxes surrounding the claimed edge (supports double-box & chain captures)
  for (let br = 0; br < boxCount; br++) {
    for (let bc = 0; bc < boxCount; bc++) {
      const bKey = `${br}-${bc}`;
      if (boxes[bKey] !== undefined) continue;
      if (
        hEdges[`${br}-${bc}`] !== undefined &&
        hEdges[`${br + 1}-${bc}`] !== undefined &&
        vEdges[`${br}-${bc}`] !== undefined &&
        vEdges[`${br}-${bc + 1}`] !== undefined
      ) {
        boxes[bKey] = slot;
        capturedNow.push(bKey);
      }
    }
  }

  const totalBoxes = boxCount * boxCount;
  const claimedCount = Object.keys(boxes).length;
  const p0Score = Object.values(boxes).filter((v) => v === 0).length;
  const p1Score = Object.values(boxes).filter((v) => v === 1).length;

  if (claimedCount >= totalBoxes) {
    let winnerSlot: 0 | 1 | "draw" = "draw";
    const matchWins = { ...state.matchWins };
    let msg = "It's a tie — equally sharp!";
    if (p0Score > p1Score) {
      winnerSlot = 0;
      matchWins[0] += 1;
      msg = `${state.players[0].name} wins ${p0Score}–${p1Score}!`;
    } else if (p1Score > p0Score) {
      winnerSlot = 1;
      matchWins[1] += 1;
      msg = `${state.players[1].name} wins ${p1Score}–${p0Score}!`;
    } else {
      matchWins.draws += 1;
    }

    return {
      ...state,
      hEdges,
      vEdges,
      boxes,
      phase: "finished",
      winnerSlot,
      matchWins,
      lastCapturedBoxes: capturedNow,
      lastEdgeKey: `${type}-${key}`,
      message: msg,
      seq: state.seq + 1,
    };
  }

  const gotBox = capturedNow.length > 0;
  const nextSlot: 0 | 1 = gotBox ? slot : slot === 0 ? 1 : 0;
  const msg = gotBox
    ? `${state.players[slot].name} captured ${capturedNow.length === 2 ? "2 boxes!" : "a box!"} Go again!`
    : `${state.players[nextSlot].name}'s turn — claim an edge.`;

  return {
    ...state,
    hEdges,
    vEdges,
    boxes,
    activeSlot: nextSlot,
    lastCapturedBoxes: capturedNow,
    lastEdgeKey: `${type}-${key}`,
    message: msg,
    seq: state.seq + 1,
  };
}
