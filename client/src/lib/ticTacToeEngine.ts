export type TTTMode = "classic" | "bo3" | "bo5";
export type TTTCell = null | 0 | 1;

export const WIN_LINES: [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export interface TTTPlayer {
  slot: 0 | 1;
  name: string;
  symbol: "X" | "O";
}

export interface TicTacToeState {
  board: TTTCell[];
  players: [TTTPlayer, TTTPlayer];
  activeSlot: 0 | 1;
  startingSlot: 0 | 1;
  status: "playing" | "won" | "draw" | "match_won";
  winnerSlot: 0 | 1 | null;
  matchWinnerSlot: 0 | 1 | null;
  winningLine: [number, number, number] | null;
  scores: { 0: number; 1: number; draws: number };
  round: number;
  mode: TTTMode;
  message: string;
  seq: number;
}

export function getTargetWins(mode: TTTMode): number | null {
  if (mode === "bo3") return 2;
  if (mode === "bo5") return 3;
  return null;
}

export function createInitialTTTState(
  p0Name = "Player 1",
  p1Name = "Player 2",
  mode: TTTMode = "classic"
): TicTacToeState {
  return {
    board: Array<TTTCell>(9).fill(null),
    players: [
      { slot: 0, name: p0Name, symbol: "X" },
      { slot: 1, name: p1Name, symbol: "O" },
    ],
    activeSlot: 0,
    startingSlot: 0,
    status: "playing",
    winnerSlot: null,
    matchWinnerSlot: null,
    winningLine: null,
    scores: { 0: 0, 1: 0, draws: 0 },
    round: 1,
    mode,
    message: `${p0Name}'s turn (X)`,
    seq: 0,
  };
}

export function detectWinner(board: TTTCell[]): {
  winner: 0 | 1;
  line: [number, number, number];
} | null {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] !== null && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a] as 0 | 1, line };
    }
  }
  return null;
}

export function applyTTTMove(
  state: TicTacToeState,
  slot: 0 | 1,
  index: number
): TicTacToeState {
  if (state.status !== "playing") return state;
  if (state.activeSlot !== slot) return state;
  if (!Number.isInteger(index) || index < 0 || index > 8) return state;
  if (state.board[index] !== null) return state;

  const board = [...state.board];
  board[index] = slot;

  const win = detectWinner(board);
  if (win) {
    const scores = { ...state.scores, [win.winner]: state.scores[win.winner] + 1 };
    const target = getTargetWins(state.mode);
    const matchWon = target !== null && scores[win.winner] >= target;
    const winnerName = state.players[win.winner].name;
    return {
      ...state,
      board,
      scores,
      status: matchWon ? "match_won" : "won",
      winnerSlot: win.winner,
      matchWinnerSlot: matchWon ? win.winner : null,
      winningLine: win.line,
      message: matchWon
        ? `${winnerName} wins the match!`
        : `Beautiful move! ${winnerName} wins!`,
      seq: state.seq + 1,
    };
  }

  if (board.every((cell) => cell !== null)) {
    return {
      ...state,
      board,
      scores: { ...state.scores, draws: state.scores.draws + 1 },
      status: "draw",
      winnerSlot: null,
      winningLine: null,
      message: "Looks like we're equally matched!",
      seq: state.seq + 1,
    };
  }

  const nextSlot: 0 | 1 = slot === 0 ? 1 : 0;
  return {
    ...state,
    board,
    activeSlot: nextSlot,
    message: `${state.players[nextSlot].name}'s turn (${state.players[nextSlot].symbol})`,
    seq: state.seq + 1,
  };
}

export function applyTTTNextRound(state: TicTacToeState): TicTacToeState {
  // If match was already won, start a fresh match keeping selected mode
  if (state.status === "match_won") {
    return createInitialTTTState(
      state.players[0].name,
      state.players[1].name,
      state.mode
    );
  }
  const nextStarter: 0 | 1 = state.startingSlot === 0 ? 1 : 0;
  return {
    ...state,
    board: Array<TTTCell>(9).fill(null),
    startingSlot: nextStarter,
    activeSlot: nextStarter,
    status: "playing",
    winnerSlot: null,
    matchWinnerSlot: null,
    winningLine: null,
    round: state.round + 1,
    message: `${state.players[nextStarter].name}'s turn (${state.players[nextStarter].symbol})`,
    seq: state.seq + 1,
  };
}

export function applyTTTChangeMode(
  state: TicTacToeState,
  mode: TTTMode
): TicTacToeState {
  return createInitialTTTState(state.players[0].name, state.players[1].name, mode);
}

export function applyTTTResetMatch(state: TicTacToeState): TicTacToeState {
  return createInitialTTTState(
    state.players[0].name,
    state.players[1].name,
    state.mode
  );
}
