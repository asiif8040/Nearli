import { describe, it, expect } from "vitest";
import {
  applyConfirmPlayer,
  applyMoveToken,
  applyRollDice,
  applySelectColor,
  createInitialLudoState,
  getLegalTokens,
  getStepSequence,
  getTokenCoord,
  getTrackIndex,
  HOME_STEP,
  rollUnbiasedDie,
  SAFE_INDICES,
} from "../../src/engines/ludoEngine.js";

function setupPlayingLudo() {
  let state = createInitialLudoState("Aarav", "Maya");
  state = applySelectColor(state, 0, "red");
  state = applySelectColor(state, 1, "blue");
  state = applyConfirmPlayer(state, 0);
  state = applyConfirmPlayer(state, 1);
  return state;
}

describe("ludoEngine", () => {
  it("initializes in setup phase with 4 tokens in base (-1) per player", () => {
    const state = createInitialLudoState("Aarav", "Maya");
    expect(state.phase).toBe("setup");
    expect(state.activeSlot).toBe(0);
    expect(state.players[0].tokens).toEqual([-1, -1, -1, -1]);
    expect(state.players[1].tokens).toEqual([-1, -1, -1, -1]);
    expect(state.winnerSlot).toBeNull();
  });

  it("prevents selecting the same color as opponent and requires color before confirm", () => {
    let state = createInitialLudoState("Aarav", "Maya");
    // Cannot confirm without selecting a color
    const unconfirmed = applyConfirmPlayer(state, 0);
    expect(unconfirmed.players[0].confirmed).toBe(false);

    state = applySelectColor(state, 0, "red");
    const sameColor = applySelectColor(state, 1, "red");
    expect(sameColor.players[1].color).toBeNull();

    state = applySelectColor(state, 1, "blue");
    state = applyConfirmPlayer(state, 0);
    expect(state.phase).toBe("setup");
    state = applyConfirmPlayer(state, 1);
    expect(state.phase).toBe("playing");
  });

  it("rolls unbiased dice in range 1..6 and computes legal tokens", () => {
    for (let i = 0; i < 30; i++) {
      const r = rollUnbiasedDie();
      expect(r).toBeGreaterThanOrEqual(1);
      expect(r).toBeLessThanOrEqual(6);
    }
    expect(getLegalTokens([-1, -1, -1, -1], 5)).toEqual([]);
    expect(getLegalTokens([-1, -1, -1, -1], 6)).toEqual([0, 1, 2, 3]);
    expect(getLegalTokens([54, HOME_STEP, 0, -1], 2)).toEqual([0, 2]);
    expect(getLegalTokens([55, HOME_STEP, 54, -1], 3)).toEqual([]);
  });

  it("passes turn when no legal moves exist and prevents out-of-turn or duplicate rolls", () => {
    let state = setupPlayingLudo();
    // Out-of-turn roll ignored
    const wrongTurn = applyRollDice(state, 1, 6);
    expect(wrongTurn).toBe(state);

    // Roll 4 with all tokens in base -> passes turn to slot 1
    state = applyRollDice(state, 0, 4);
    expect(state.activeSlot).toBe(1);
    expect(state.hasRolled).toBe(false);

    // Roll 6 -> legal moves available, duplicate roll blocked
    state = applyRollDice(state, 1, 6);
    expect(state.hasRolled).toBe(true);
    expect(state.legalTokens).toEqual([0, 1, 2, 3]);
    const dupRoll = applyRollDice(state, 1, 3);
    expect(dupRoll).toBe(state);
  });

  it("forfeits turn on three consecutive 6s", () => {
    let state = setupPlayingLudo();
    state = applyRollDice(state, 0, 6);
    state = applyMoveToken(state, 0, 0); // bonus turn
    state = applyRollDice(state, 0, 6);
    state = applyMoveToken(state, 0, 0); // bonus turn
    expect(state.consecutiveSixes).toBe(2);
    state = applyRollDice(state, 0, 6); // 3rd 6 forfeits
    expect(state.activeSlot).toBe(1);
    expect(state.consecutiveSixes).toBe(0);
    expect(state.hasRolled).toBe(false);
  });

  it("moves token from base on 6 and rejects illegal token moves", () => {
    let state = setupPlayingLudo();
    state = applyRollDice(state, 0, 6);
    const badMove = applyMoveToken(state, 0, 99);
    expect(badMove).toBe(state);
    const wrongPlayerMove = applyMoveToken(state, 1, 0);
    expect(wrongPlayerMove).toBe(state);

    state = applyMoveToken(state, 0, 0);
    expect(state.players[0].tokens[0]).toBe(0);
    expect(state.activeSlot).toBe(0); // bonus turn for rolling 6
  });

  it("captures opponent token on non-safe track square and spares safe squares", () => {
    let state = setupPlayingLudo();
    // Red startIndex = 0, Blue startIndex = 39 -> Red step 40 = trackIdx 40 (not safe)
    // Blue step 1 = trackIdx (39 + 1) % 52 = 40
    expect(SAFE_INDICES.has(40)).toBe(false);
    state = {
      ...state,
      players: [
        { ...state.players[0], tokens: [35, -1, -1, -1] },
        { ...state.players[1], tokens: [1, -1, -1, -1] },
      ],
      activeSlot: 0,
    };
    state = applyRollDice(state, 0, 5);
    state = applyMoveToken(state, 0, 0);
    expect(state.players[0].tokens[0]).toBe(40);
    expect(state.players[1].tokens[0]).toBe(-1); // captured!
    expect(state.lastCapture?.slot).toBe(1);
    expect(state.activeSlot).toBe(0); // bonus turn on capture

    // Safe square check: trackIdx 0 is safe (Red step 0, Blue step 13 -> (39+13)%52=0)
    expect(SAFE_INDICES.has(0)).toBe(true);
    let safeState = setupPlayingLudo();
    safeState = {
      ...safeState,
      players: [
        { ...safeState.players[0], tokens: [0, -1, -1, -1] },
        { ...safeState.players[1], tokens: [10, -1, -1, -1] },
      ],
      activeSlot: 1,
    };
    safeState = applyRollDice(safeState, 1, 3);
    safeState = applyMoveToken(safeState, 1, 0);
    expect(safeState.players[0].tokens[0]).toBe(0); // NOT captured on safe square
  });

  it("declares winner when all 4 tokens reach HOME_STEP (56)", () => {
    let state = setupPlayingLudo();
    state = {
      ...state,
      players: [
        { ...state.players[0], tokens: [HOME_STEP, HOME_STEP, HOME_STEP, 54] },
        { ...state.players[1], tokens: [0, -1, -1, -1] },
      ],
      activeSlot: 0,
    };
    state = applyRollDice(state, 0, 2);
    state = applyMoveToken(state, 0, 3);
    expect(state.phase).toBe("finished");
    expect(state.winnerSlot).toBe(0);
    expect(getStepSequence(-1, 0)).toEqual([0]);
    expect(getTrackIndex("red", 52)).toBeNull();
    expect(getTokenCoord("red", -1, 0)).toEqual([1.5, 1.5]);
  });
});
