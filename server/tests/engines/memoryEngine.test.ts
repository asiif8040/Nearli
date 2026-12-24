import { describe, it, expect } from "vitest";
import {
  applyMemoryFlip,
  applyMemoryPowerUp,
  applyMemoryResolveMismatch,
  applyMemoryStart,
  createInitialMemoryState,
} from "../../src/engines/memoryEngine.js";

describe("memoryEngine", () => {
  it("generates expected pairs for easy (4x4 = 16 cards) and starts in playing phase", () => {
    let state = createInitialMemoryState("Aarav", "Maya");
    state = { ...state, difficulty: "easy" };
    state = applyMemoryStart(state);
    expect(state.phase).toBe("playing");
    expect(state.cards).toHaveLength(16);
    expect(state.activeSlot).toBe(0);
  });

  it("scores matching pairs, increments streak, and completes game when all pairs matched", () => {
    let state = applyMemoryStart({ ...createInitialMemoryState("Aarav", "Maya"), difficulty: "easy" });
    // Match all 8 pairs deterministically by pairId
    const byPair = new Map<number, number[]>();
    for (const c of state.cards) {
      const list = byPair.get(c.pairId) ?? [];
      list.push(c.id);
      byPair.set(c.pairId, list);
    }

    for (const [id1, id2] of byPair.values()) {
      // Active player keeps turn on match
      const slot = state.activeSlot;
      state = applyMemoryFlip(state, slot, id1, 1000);
      state = applyMemoryFlip(state, slot, id2, 2000);
    }

    expect(state.phase).toBe("finished");
    expect(state.players[0].pairs).toBe(8);
    expect(state.players[0].score).toBeGreaterThan(0);
    expect(state.winnerSlot).toBe(0);
  });

  it("handles mismatches, rejects duplicate/out-of-turn flips, and switches turns on resolve", () => {
    let state = applyMemoryStart({ ...createInitialMemoryState("Aarav", "Maya"), difficulty: "easy" });
    const first = state.cards[0];
    const nonMatch = state.cards.find((c) => c.pairId !== first.pairId)!;

    // Out-of-turn rejected in turns mode
    expect(applyMemoryFlip(state, 1, first.id)).toBe(state);

    state = applyMemoryFlip(state, 0, first.id);
    // Duplicate same card rejected
    expect(applyMemoryFlip(state, 0, first.id)).toBe(state);

    state = applyMemoryFlip(state, 0, nonMatch.id);
    expect(state.pendingMismatch).toBe(true);
    expect(state.players[0].mistakes).toBe(1);
    // Cannot flip while pendingMismatch is true
    expect(applyMemoryFlip(state, 0, state.cards[2].id)).toBe(state);

    state = applyMemoryResolveMismatch(state);
    expect(state.pendingMismatch).toBe(false);
    expect(state.activeSlot).toBe(1);
  });

  it("supports power-ups (peek) and decrements inventory", () => {
    let state = applyMemoryStart({ ...createInitialMemoryState("Aarav", "Maya"), difficulty: "easy" });
    const beforePeek = state.players[0].powerUps.peek;
    state = applyMemoryPowerUp(state, 0, "peek", 5000);
    expect(state.players[0].powerUps.peek).toBe(beforePeek - 1);
    expect(state.peekUntil).toBe(7000);
  });
});
