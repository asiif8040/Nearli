import { describe, it, expect } from "vitest";
import {
  applyTTTChangeMode,
  applyTTTMove,
  applyTTTNextRound,
  applyTTTResetMatch,
  createInitialTTTState,
} from "../../src/engines/ticTacToeEngine.js";

describe("ticTacToeEngine", () => {
  it("creates initial 3x3 board with player 0 (X) active", () => {
    const state = createInitialTTTState("Aarav", "Maya", "classic");
    expect(state.board).toHaveLength(9);
    expect(state.board.every((c) => c === null)).toBe(true);
    expect(state.activeSlot).toBe(0);
    expect(state.players[0].symbol).toBe("X");
    expect(state.players[1].symbol).toBe("O");
    expect(state.status).toBe("playing");
  });

  it("switches turns on valid moves and rejects out-of-turn, out-of-bounds, and occupied cells", () => {
    let state = createInitialTTTState("Aarav", "Maya");
    expect(applyTTTMove(state, 1, 0)).toBe(state); // out of turn
    expect(applyTTTMove(state, 0, -1)).toBe(state); // out of bounds
    expect(applyTTTMove(state, 0, 9)).toBe(state); // out of bounds

    state = applyTTTMove(state, 0, 4);
    expect(state.board[4]).toBe(0);
    expect(state.activeSlot).toBe(1);
    expect(applyTTTMove(state, 1, 4)).toBe(state); // occupied cell
  });

  it("detects horizontal, vertical, and diagonal wins and blocks moves after completion", () => {
    // Horizontal win (0, 1, 2)
    let h = createInitialTTTState("Aarav", "Maya");
    h = applyTTTMove(h, 0, 0);
    h = applyTTTMove(h, 1, 3);
    h = applyTTTMove(h, 0, 1);
    h = applyTTTMove(h, 1, 4);
    h = applyTTTMove(h, 0, 2);
    expect(h.status).toBe("won");
    expect(h.winnerSlot).toBe(0);
    expect(h.winningLine).toEqual([0, 1, 2]);
    expect(applyTTTMove(h, 1, 5)).toBe(h); // blocked after win

    // Vertical win (1, 4, 7)
    let v = createInitialTTTState("Aarav", "Maya");
    v = applyTTTMove(v, 0, 0);
    v = applyTTTMove(v, 1, 1);
    v = applyTTTMove(v, 0, 2);
    v = applyTTTMove(v, 1, 4);
    v = applyTTTMove(v, 0, 6);
    v = applyTTTMove(v, 1, 7);
    expect(v.status).toBe("won");
    expect(v.winnerSlot).toBe(1);
    expect(v.winningLine).toEqual([1, 4, 7]);

    // Diagonal win (0, 4, 8)
    let d = createInitialTTTState("Aarav", "Maya");
    d = applyTTTMove(d, 0, 0);
    d = applyTTTMove(d, 1, 1);
    d = applyTTTMove(d, 0, 4);
    d = applyTTTMove(d, 1, 2);
    d = applyTTTMove(d, 0, 8);
    expect(d.status).toBe("won");
    expect(d.winningLine).toEqual([0, 4, 8]);
  });

  it("detects draws and handles best-of-3 match progression", () => {
    // Draw sequence: X O X / X O O / O X X
    let draw = createInitialTTTState("Aarav", "Maya");
    for (const [slot, idx] of [
      [0, 0], [1, 1], [0, 2], [1, 4], [0, 3], [1, 5], [0, 7], [1, 6], [0, 8],
    ] as [0 | 1, number][]) {
      draw = applyTTTMove(draw, slot, idx);
    }
    expect(draw.status).toBe("draw");
    expect(draw.scores.draws).toBe(1);

    // Best of 3 match win after 2 round wins
    let bo3 = applyTTTChangeMode(createInitialTTTState("Aarav", "Maya"), "bo3");
    bo3 = applyTTTMove(bo3, 0, 0);
    bo3 = applyTTTMove(bo3, 1, 3);
    bo3 = applyTTTMove(bo3, 0, 1);
    bo3 = applyTTTMove(bo3, 1, 4);
    bo3 = applyTTTMove(bo3, 0, 2);
    expect(bo3.status).toBe("won");

    bo3 = applyTTTNextRound(bo3);
    expect(bo3.activeSlot).toBe(1); // alternating starter
    bo3 = applyTTTMove(bo3, 1, 3);
    bo3 = applyTTTMove(bo3, 0, 0);
    bo3 = applyTTTMove(bo3, 1, 4);
    bo3 = applyTTTMove(bo3, 0, 1);
    bo3 = applyTTTMove(bo3, 1, 6);
    bo3 = applyTTTMove(bo3, 0, 2);
    expect(bo3.status).toBe("match_won");
    expect(bo3.matchWinnerSlot).toBe(0);

    const reset = applyTTTResetMatch(bo3);
    expect(reset.scores).toEqual({ 0: 0, 1: 0, draws: 0 });
  });
});
