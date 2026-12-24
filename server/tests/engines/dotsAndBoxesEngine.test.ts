import { describe, it, expect } from "vitest";
import {
  applyDotsClaimEdge,
  applyDotsColor,
  applyDotsRematch,
  applyDotsSize,
  applyDotsStart,
  createInitialDotsState,
} from "../../src/engines/dotsAndBoxesEngine.js";

describe("dotsAndBoxesEngine", () => {
  it("initializes setup phase with 6x6 default and allows valid size/color changes", () => {
    let state = createInitialDotsState("Aarav", "Maya");
    expect(state.phase).toBe("setup");
    expect(state.dots).toBe(6);

    state = applyDotsSize(state, 4);
    expect(state.dots).toBe(4);
    // Prevent duplicate color
    expect(applyDotsColor(state, 1, "raspberry").players[1].colorId).toBe("blue");
    state = applyDotsStart(state);
    expect(state.phase).toBe("playing");
    // Size locked after start
    expect(applyDotsSize(state, 6).dots).toBe(4);
  });

  it("rejects out-of-turn, out-of-bounds, and duplicate edge claims", () => {
    let state = applyDotsStart(applyDotsSize(createInitialDotsState("Aarav", "Maya"), 4));
    expect(applyDotsClaimEdge(state, 1, "h", 0, 0)).toBe(state); // out of turn
    expect(applyDotsClaimEdge(state, 0, "h", 4, 0)).toBe(state); // col out of bounds (boxCount=3)
    expect(applyDotsClaimEdge(state, 0, "v", 0, 4)).toBe(state); // row out of bounds (boxCount=3)

    state = applyDotsClaimEdge(state, 0, "h", 0, 0);
    expect(state.hEdges["0-0"]).toBe(0);
    expect(state.activeSlot).toBe(1); // switches turn when no box completed
    expect(applyDotsClaimEdge(state, 1, "h", 0, 0)).toBe(state); // duplicate edge
  });

  it("awards box, grants extra turn on box capture, and determines winner at completion", () => {
    // Use 4x4 dots = 9 boxes; set up 8 boxes claimed and 1 box missing bottom edge h 2-2
    let state = applyDotsStart(applyDotsSize(createInitialDotsState("Aarav", "Maya"), 4));
    state = applyDotsClaimEdge(state, 0, "h", 0, 0);
    state = applyDotsClaimEdge(state, 1, "h", 1, 0);
    state = applyDotsClaimEdge(state, 0, "v", 0, 0);
    // Slot 1 completes box (0,0) by claiming v 0-1 -> keeps turn!
    state = applyDotsClaimEdge(state, 1, "v", 0, 1);
    expect(state.boxes["0-0"]).toBe(1);
    expect(state.lastCapturedBoxes).toEqual(["0-0"]);
    expect(state.activeSlot).toBe(1); // extra turn!

    // Now test full 4x4 completion & winner calculation
    let endState = applyDotsStart(applyDotsSize(createInitialDotsState("Aarav", "Maya"), 4));
    // Pre-fill all edges except h 2-2 and 8 boxes (5 for p0, 3 for p1)
    const hEdges: Record<string, 0 | 1> = {};
    const vEdges: Record<string, 0 | 1> = {};
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        if (!(r === 3 && c === 2)) hEdges[`${r}-${c}`] = 0;
      }
    }
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        vEdges[`${r}-${c}`] = 0;
      }
    }
    const boxes: Record<string, 0 | 1> = {
      "0-0": 0, "0-1": 0, "0-2": 0,
      "1-0": 0, "1-1": 0, "1-2": 1,
      "2-0": 1, "2-1": 1,
    };
    endState = { ...endState, hEdges, vEdges, boxes, activeSlot: 0 };
    endState = applyDotsClaimEdge(endState, 0, "h", 3, 2);
    expect(endState.phase).toBe("finished");
    expect(endState.winnerSlot).toBe(0); // 6 to 3
    expect(endState.matchWins[0]).toBe(1);

    const rematch = applyDotsRematch(endState);
    expect(rematch.phase).toBe("playing");
    expect(rematch.round).toBe(2);
  });
});
