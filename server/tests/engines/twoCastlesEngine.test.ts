import { describe, it, expect } from "vitest";
import {
  ATTACK_OPTIONS,
  createInitialCastlesState,
  estimateDamage,
  performAttackAction,
  performDefenceAction,
  performEndTurn,
  performRepairAction,
  performUpgradeCastle,
} from "../../src/engines/twoCastlesEngine.js";

describe("twoCastlesEngine", () => {
  it("initializes with two players at 100 HP, turn 1, slot 0 active", () => {
    const state = createInitialCastlesState("Aarav", "Maya");
    expect(state.turn).toBe(1);
    expect(state.activeSlot).toBe(0);
    expect(state.winner).toBeNull();
    expect(state.players[0].hp).toBe(100);
    expect(state.players[1].hp).toBe(100);
    expect(state.players[0].hasActedThisTurn).toBe(false);
  });

  it("prevents out-of-turn actions and multiple actions in one turn", () => {
    const initial = createInitialCastlesState("Aarav", "Maya");
    const outOfTurn = performAttackAction(initial, 1, "archer");
    expect(outOfTurn.error).toMatch(/not your turn/i);

    const first = performAttackAction(initial, 0, "archer");
    expect(first.error).toBeUndefined();
    expect(first.state.players[0].hasActedThisTurn).toBe(true);
    // Active slot stays 0 until End Turn is pressed
    expect(first.state.activeSlot).toBe(0);

    const second = performAttackAction(first.state, 0, "archer");
    expect(second.error).toMatch(/Action already used/i);
  });

  it("calculates attack damage, deducts resources, and applies shield mitigation", () => {
    const initial = createInitialCastlesState("Aarav", "Maya");
    const expectedDmg = estimateDamage(initial.players[0], initial.players[1], "archer");
    expect(expectedDmg).toBeGreaterThan(0);
    expect(expectedDmg).toBeLessThanOrEqual(ATTACK_OPTIONS.archer.damage);

    const res = performAttackAction(initial, 0, "archer");
    expect(res.state.players[1].hp).toBe(100 - expectedDmg);
    expect(res.state.players[0].resources.gold).toBe(
      initial.players[0].resources.gold - ATTACK_OPTIONS.archer.cost.gold
    );

    // End turn -> slot 1 puts up shield -> slot 0 attacks with reduced damage
    const afterEnd0 = performEndTurn(res.state, 0).state;
    expect(afterEnd0.activeSlot).toBe(1);
    const shielded = performDefenceAction(afterEnd0, 1, "shield").state;
    const afterEnd1 = performEndTurn(shielded, 1).state;
    const mitigatedDmg = estimateDamage(afterEnd1.players[0], afterEnd1.players[1], "archer");
    expect(mitigatedDmg).toBeLessThan(expectedDmg);
  });

  it("supports repair, castle upgrade, and enforces resource & max-HP checks", () => {
    const initial = createInitialCastlesState("Aarav", "Maya");
    const fullHpRepair = performRepairAction(initial, 0, "light");
    expect(fullHpRepair.error).toMatch(/full HP/i);

    const damaged = performAttackAction(initial, 0, "knight").state;
    const p1Turn = performEndTurn(damaged, 0).state;
    const repaired = performRepairAction(p1Turn, 1, "light");
    expect(repaired.error).toBeUndefined();
    expect(repaired.state.players[1].hp).toBeGreaterThan(p1Turn.players[1].hp);

    const p0Turn = performEndTurn(repaired.state, 1).state;
    const upgraded = performUpgradeCastle(p0Turn, 0);
    expect(upgraded.error).toBeUndefined();
    expect(upgraded.state.players[0].level).toBe(2);
    expect(upgraded.state.players[0].maxHp).toBe(125);
  });

  it("declares winner only when defender HP reaches 0 and blocks further actions", () => {
    let state = createInitialCastlesState("Aarav", "Maya");
    state = {
      ...state,
      players: [
        { ...state.players[0], resources: { wood: 100, stone: 100, gold: 100 } },
        { ...state.players[1], hp: 10 },
      ],
    };
    const fatal = performAttackAction(state, 0, "archer");
    expect(fatal.error).toBeUndefined();
    expect(fatal.state.players[1].hp).toBe(0);
    expect(fatal.state.winner).toBe(0);

    const afterWin = performEndTurn(fatal.state, 0);
    expect(afterWin.error).toMatch(/ended/i);
  });
});
