export type GameModeId = "classic" | "quick" | "strategic" | "sudden-death";

export type AttackChoiceId = "archer" | "knight" | "catapult" | "heart";
export type DefenceChoiceId = "wall" | "tower" | "shield" | "gates";
export type RepairChoiceId = "light" | "major";

export interface ResourceCost {
  wood: number;
  stone: number;
  gold: number;
}

export interface CastleLevelDef {
  level: number;
  name: string;
  maxHp: number;
  upgradeCost: ResourceCost;
  perk: string;
}

export const CASTLE_LEVELS: CastleLevelDef[] = [
  { level: 1, name: "Little Cottage Castle", maxHp: 100, upgradeCost: { wood: 0, stone: 0, gold: 0 }, perk: "Starting keep" },
  { level: 2, name: "Stone Castle", maxHp: 125, upgradeCost: { wood: 35, stone: 30, gold: 25 }, perk: "+25 Max HP · Stronger walls" },
  { level: 3, name: "Royal Castle", maxHp: 150, upgradeCost: { wood: 50, stone: 45, gold: 45 }, perk: "+25 Max HP · Unlocks Catapult" },
  { level: 4, name: "Grand Castle", maxHp: 175, upgradeCost: { wood: 65, stone: 60, gold: 65 }, perk: "+25 Max HP · +10% income" },
  { level: 5, name: "Heart Kingdom", maxHp: 210, upgradeCost: { wood: 85, stone: 80, gold: 90 }, perk: "+35 Max HP · Heart Aura" },
];

export interface AttackOptionDef {
  id: AttackChoiceId;
  name: string;
  desc: string;
  damage: number;
  cost: ResourceCost;
  cooldown?: number;
  requiresLevel?: number;
}

export const ATTACK_OPTIONS: Record<AttackChoiceId, AttackOptionDef> = {
  archer: {
    id: "archer",
    name: "Archer Attack",
    desc: "Quick volley of arrows over the river. Affordable & reliable.",
    damage: 16,
    cost: { wood: 10, stone: 0, gold: 10 },
  },
  knight: {
    id: "knight",
    name: "Knight Attack",
    desc: "Armoured charge across the bridge for medium damage.",
    damage: 26,
    cost: { wood: 12, stone: 6, gold: 22 },
  },
  catapult: {
    id: "catapult",
    name: "Catapult Attack",
    desc: "Heavy stone boulder hurled at the rival castle walls.",
    damage: 38,
    cost: { wood: 24, stone: 20, gold: 32 },
  },
  heart: {
    id: "heart",
    name: "Special Heart Attack",
    desc: "A dazzling barrage of raspberry hearts! 3-turn cooldown.",
    damage: 46,
    cost: { wood: 15, stone: 10, gold: 36 },
    cooldown: 3,
  },
};

export interface DefenceOptionDef {
  id: DefenceChoiceId;
  name: string;
  desc: string;
  defenseBonus: number;
  shieldTurns?: number;
  cost: ResourceCost;
}

export const DEFENCE_OPTIONS: Record<DefenceChoiceId, DefenceOptionDef> = {
  wall: {
    id: "wall",
    name: "Build Wall",
    desc: "Raises sturdy stone battlements (+10 permanent defence).",
    defenseBonus: 10,
    cost: { wood: 16, stone: 20, gold: 8 },
  },
  tower: {
    id: "tower",
    name: "Archer Tower",
    desc: "Adds a lookout tower (+8 defence & 6 counter-damage).",
    defenseBonus: 8,
    cost: { wood: 20, stone: 14, gold: 18 },
  },
  shield: {
    id: "shield",
    name: "Deploy Shield",
    desc: "Romantic aura cuts incoming damage by 45% for 2 turns.",
    defenseBonus: 0,
    shieldTurns: 2,
    cost: { wood: 8, stone: 8, gold: 22 },
  },
  gates: {
    id: "gates",
    name: "Strengthen Gates",
    desc: "Reinforces the main gate (+6 permanent defence).",
    defenseBonus: 6,
    cost: { wood: 18, stone: 12, gold: 10 },
  },
};

export interface RepairOptionDef {
  id: RepairChoiceId;
  name: string;
  desc: string;
  healAmount: number;
  cost: ResourceCost;
}

export const REPAIR_OPTIONS: Record<RepairChoiceId, RepairOptionDef> = {
  light: {
    id: "light",
    name: "Repair Castle",
    desc: "Patch walls and cracks to restore +20 HP.",
    healAmount: 20,
    cost: { wood: 28, stone: 12, gold: 16 },
  },
  major: {
    id: "major",
    name: "Major Repair",
    desc: "Full restoration rebuilds bricks for +40 HP.",
    healAmount: 40,
    cost: { wood: 50, stone: 24, gold: 34 },
  },
};

export const SUGGESTED_LOVE_MESSAGES = [
  "You may have lost the castle, but you'll always have my heart. ❤️",
  "Good game, my love! Rematch tonight? 💕",
  "Even in battle, you're still my favourite person.",
  "Two castles, one kingdom — always us.",
];

export const PLAYFUL_LINES = [
  "Your partner is planning something!",
  "A little repair, a lot of love.",
  "Your castle needs some love!",
  "Your favourite opponent is attacking!",
];

export interface CastlePlayerState {
  name: string;
  hp: number;
  maxHp: number;
  level: number;
  defense: number;
  archerTowers: number;
  walls: number;
  gates: number;
  shieldTurns: number;
  heartCooldown: number;
  resources: ResourceCost;
  hasActedThisTurn: boolean;
}

export interface BattleLogEntry {
  id: string;
  turn: number;
  actor: 0 | 1 | "system";
  text: string;
  createdAt: number;
}

export interface ActionAnimationEvent {
  id: string;
  kind: "attack" | "repair" | "defence" | "upgrade";
  actor: 0 | 1;
  attackChoice?: AttackChoiceId;
  amount?: number;
  timestamp: number;
}

export interface TwoCastlesState {
  turn: number;
  activeSlot: 0 | 1;
  winner: 0 | 1 | null;
  victoryMessage: string | null;
  players: [CastlePlayerState, CastlePlayerState];
  logs: BattleLogEntry[];
  lastEvent: ActionAnimationEvent | null;
  playfulHint: string;
  updatedAt: number;
}

export function canAfford(res: ResourceCost, cost: ResourceCost): boolean {
  return res.wood >= cost.wood && res.stone >= cost.stone && res.gold >= cost.gold;
}

export function getMissingText(res: ResourceCost, cost: ResourceCost): string | null {
  const parts: string[] = [];
  if (res.wood < cost.wood) parts.push(`${cost.wood - res.wood}W`);
  if (res.stone < cost.stone) parts.push(`${cost.stone - res.stone}S`);
  if (res.gold < cost.gold) parts.push(`${cost.gold - res.gold}G`);
  return parts.length ? `Need ${parts.join(" · ")}` : null;
}

export function getRoundIncome(player: CastlePlayerState): ResourceCost {
  const bonus = player.level >= 4 ? 1.15 : 1;
  return {
    wood: Math.round(22 * bonus),
    stone: Math.round(16 * bonus),
    gold: Math.round(24 * bonus),
  };
}

function createPlayer(name: string): CastlePlayerState {
  return {
    name,
    hp: 100,
    maxHp: 100,
    level: 1,
    defense: 4,
    archerTowers: 0,
    walls: 0,
    gates: 0,
    shieldTurns: 0,
    heartCooldown: 0,
    resources: { wood: 48, stone: 36, gold: 56 },
    hasActedThisTurn: false,
  };
}

function pushLog(
  logs: BattleLogEntry[],
  turn: number,
  actor: 0 | 1 | "system",
  text: string
): BattleLogEntry[] {
  return [
    {
      id: `l-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      turn,
      actor,
      text,
      createdAt: Date.now(),
    },
    ...logs,
  ].slice(0, 20);
}

export function createInitialCastlesState(
  p1Name = "Player 1",
  p2Name = "Player 2"
): TwoCastlesState {
  return {
    turn: 1,
    activeSlot: 0,
    winner: null,
    victoryMessage: null,
    players: [createPlayer(p1Name), createPlayer(p2Name)],
    logs: [
      {
        id: "init",
        turn: 1,
        actor: "system",
        text: "Two Castles has begun! Pick 1 main action each turn, then press End Turn.",
        createdAt: Date.now(),
      },
    ],
    lastEvent: null,
    playfulHint: "Your partner is planning something!",
    updatedAt: Date.now(),
  };
}

export function estimateDamage(
  attacker: CastlePlayerState,
  defender: CastlePlayerState,
  choice: AttackChoiceId
): number {
  const base = ATTACK_OPTIONS[choice].damage + (attacker.level - 1) * 3;
  const mitigated = Math.max(8, base - Math.floor(defender.defense * 0.45));
  return defender.shieldTurns > 0 ? Math.max(5, Math.round(mitigated * 0.55)) : mitigated;
}

export function performAttackAction(
  state: TwoCastlesState,
  slot: 0 | 1,
  choice: AttackChoiceId
): { state: TwoCastlesState; error?: string } {
  if (state.winner !== null) return { state, error: "Match already ended." };
  if (state.activeSlot !== slot) return { state, error: "It is not your turn." };
  const attacker = state.players[slot];
  if (attacker.hasActedThisTurn) return { state, error: "Action already used — press End Turn." };

  const def = ATTACK_OPTIONS[choice];
  if (!def) return { state, error: "Invalid attack." };
  if (choice === "heart" && attacker.heartCooldown > 0) {
    return { state, error: `Heart Attack cools down for ${attacker.heartCooldown} more turn(s).` };
  }
  if (!canAfford(attacker.resources, def.cost)) {
    return { state, error: getMissingText(attacker.resources, def.cost) || "Not enough resources." };
  }

  const oppSlot: 0 | 1 = slot === 0 ? 1 : 0;
  const defender = state.players[oppSlot];
  const damage = estimateDamage(attacker, defender, choice);
  const counterDmg = defender.archerTowers > 0 ? defender.archerTowers * 5 : 0;

  const nextAttacker: CastlePlayerState = {
    ...attacker,
    hp: Math.max(0, attacker.hp - counterDmg),
    heartCooldown: choice === "heart" ? def.cooldown || 3 : attacker.heartCooldown,
    hasActedThisTurn: true,
    resources: {
      wood: attacker.resources.wood - def.cost.wood,
      stone: attacker.resources.stone - def.cost.stone,
      gold: attacker.resources.gold - def.cost.gold,
    },
  };
  const nextDefender: CastlePlayerState = {
    ...defender,
    hp: Math.max(0, defender.hp - damage),
  };

  let winner: 0 | 1 | null = null;
  if (nextDefender.hp <= 0) winner = slot;
  else if (nextAttacker.hp <= 0) winner = oppSlot;

  const players: [CastlePlayerState, CastlePlayerState] =
    slot === 0 ? [nextAttacker, nextDefender] : [nextDefender, nextAttacker];

  const msg =
    choice === "heart"
      ? `${attacker.name} unleashed a Special Heart Attack for ${damage} dmg!`
      : `${attacker.name} launched ${def.name} for ${damage} dmg${counterDmg ? ` (${defender.name}'s tower returned ${counterDmg})` : ""}.`;

  return {
    state: {
      ...state,
      winner,
      players,
      lastEvent: {
        id: `ev-${Date.now()}`,
        kind: "attack",
        actor: slot,
        attackChoice: choice,
        amount: damage,
        timestamp: Date.now(),
      },
      playfulHint: "Your favourite opponent is attacking!",
      logs: pushLog(state.logs, state.turn, slot, msg),
      updatedAt: Date.now(),
    },
  };
}

export function performDefenceAction(
  state: TwoCastlesState,
  slot: 0 | 1,
  choice: DefenceChoiceId
): { state: TwoCastlesState; error?: string } {
  if (state.winner !== null) return { state, error: "Match already ended." };
  if (state.activeSlot !== slot) return { state, error: "It is not your turn." };
  const player = state.players[slot];
  if (player.hasActedThisTurn) return { state, error: "Action already used — press End Turn." };

  const def = DEFENCE_OPTIONS[choice];
  if (!def) return { state, error: "Invalid defence." };
  if (!canAfford(player.resources, def.cost)) {
    return { state, error: getMissingText(player.resources, def.cost) || "Not enough resources." };
  }

  const updated: CastlePlayerState = {
    ...player,
    defense: player.defense + def.defenseBonus,
    walls: choice === "wall" ? player.walls + 1 : player.walls,
    archerTowers: choice === "tower" ? player.archerTowers + 1 : player.archerTowers,
    gates: choice === "gates" ? player.gates + 1 : player.gates,
    shieldTurns: choice === "shield" ? def.shieldTurns || 2 : player.shieldTurns,
    hasActedThisTurn: true,
    resources: {
      wood: player.resources.wood - def.cost.wood,
      stone: player.resources.stone - def.cost.stone,
      gold: player.resources.gold - def.cost.gold,
    },
  };

  const players: [CastlePlayerState, CastlePlayerState] =
    slot === 0 ? [updated, state.players[1]] : [state.players[0], updated];

  return {
    state: {
      ...state,
      players,
      lastEvent: { id: `ev-${Date.now()}`, kind: "defence", actor: slot, timestamp: Date.now() },
      playfulHint: "Your partner is planning something!",
      logs: pushLog(state.logs, state.turn, slot, `${player.name} chose ${def.name}.`),
      updatedAt: Date.now(),
    },
  };
}

export function performRepairAction(
  state: TwoCastlesState,
  slot: 0 | 1,
  choice: RepairChoiceId
): { state: TwoCastlesState; error?: string } {
  if (state.winner !== null) return { state, error: "Match already ended." };
  if (state.activeSlot !== slot) return { state, error: "It is not your turn." };
  const player = state.players[slot];
  if (player.hasActedThisTurn) return { state, error: "Action already used — press End Turn." };
  if (player.hp >= player.maxHp) return { state, error: "Your castle is already at full HP!" };

  const def = REPAIR_OPTIONS[choice];
  if (!def) return { state, error: "Invalid repair." };
  if (!canAfford(player.resources, def.cost)) {
    return { state, error: getMissingText(player.resources, def.cost) || "Not enough resources." };
  }

  const healed = Math.min(def.healAmount, player.maxHp - player.hp);
  const updated: CastlePlayerState = {
    ...player,
    hp: player.hp + healed,
    hasActedThisTurn: true,
    resources: {
      wood: player.resources.wood - def.cost.wood,
      stone: player.resources.stone - def.cost.stone,
      gold: player.resources.gold - def.cost.gold,
    },
  };

  const players: [CastlePlayerState, CastlePlayerState] =
    slot === 0 ? [updated, state.players[1]] : [state.players[0], updated];

  return {
    state: {
      ...state,
      players,
      lastEvent: {
        id: `ev-${Date.now()}`,
        kind: "repair",
        actor: slot,
        amount: healed,
        timestamp: Date.now(),
      },
      playfulHint: "A little repair, a lot of love.",
      logs: pushLog(state.logs, state.turn, slot, `${player.name} repaired +${healed} HP!`),
      updatedAt: Date.now(),
    },
  };
}

export function performUpgradeCastle(
  state: TwoCastlesState,
  slot: 0 | 1
): { state: TwoCastlesState; error?: string } {
  if (state.winner !== null) return { state, error: "Match already ended." };
  if (state.activeSlot !== slot) return { state, error: "It is not your turn." };
  const player = state.players[slot];
  if (player.hasActedThisTurn) return { state, error: "Action already used — press End Turn." };
  if (player.level >= CASTLE_LEVELS.length) return { state, error: "Already Heart Kingdom (Max Level)!" };

  const nextDef = CASTLE_LEVELS[player.level]; // index = next level - 1
  if (!canAfford(player.resources, nextDef.upgradeCost)) {
    return { state, error: getMissingText(player.resources, nextDef.upgradeCost) || "Not enough resources." };
  }

  const hpGain = nextDef.maxHp - player.maxHp;
  const updated: CastlePlayerState = {
    ...player,
    level: nextDef.level,
    maxHp: nextDef.maxHp,
    hp: Math.min(nextDef.maxHp, player.hp + hpGain),
    hasActedThisTurn: true,
    resources: {
      wood: player.resources.wood - nextDef.upgradeCost.wood,
      stone: player.resources.stone - nextDef.upgradeCost.stone,
      gold: player.resources.gold - nextDef.upgradeCost.gold,
    },
  };

  const players: [CastlePlayerState, CastlePlayerState] =
    slot === 0 ? [updated, state.players[1]] : [state.players[0], updated];

  return {
    state: {
      ...state,
      players,
      lastEvent: { id: `ev-${Date.now()}`, kind: "upgrade", actor: slot, timestamp: Date.now() },
      playfulHint: "Your castle just levelled up!",
      logs: pushLog(state.logs, state.turn, slot, `${player.name} upgraded to ${nextDef.name}!`),
      updatedAt: Date.now(),
    },
  };
}

export function performEndTurn(
  state: TwoCastlesState,
  slot: 0 | 1
): { state: TwoCastlesState; error?: string } {
  if (state.winner !== null) return { state, error: "Match has ended." };
  if (state.activeSlot !== slot) return { state, error: "It is not your turn." };

  const nextSlot: 0 | 1 = slot === 0 ? 1 : 0;
  const nextTurn = nextSlot === 0 ? state.turn + 1 : state.turn;

  const curr = state.players[slot];
  const nextP = state.players[nextSlot];
  const inc = getRoundIncome(nextP);

  const resetCurr: CastlePlayerState = {
    ...curr,
    hasActedThisTurn: false,
    shieldTurns: Math.max(0, curr.shieldTurns - 1),
    heartCooldown: Math.max(0, curr.heartCooldown - 1),
  };
  const refreshedNext: CastlePlayerState = {
    ...nextP,
    hasActedThisTurn: false,
    resources: {
      wood: nextP.resources.wood + inc.wood,
      stone: nextP.resources.stone + inc.stone,
      gold: nextP.resources.gold + inc.gold,
    },
  };

  const players: [CastlePlayerState, CastlePlayerState] =
    slot === 0 ? [resetCurr, refreshedNext] : [refreshedNext, resetCurr];

  return {
    state: {
      ...state,
      turn: nextTurn,
      activeSlot: nextSlot,
      players,
      playfulHint:
        refreshedNext.hp < refreshedNext.maxHp * 0.45
          ? "Your castle needs some love!"
          : PLAYFUL_LINES[nextTurn % PLAYFUL_LINES.length],
      logs: pushLog(
        state.logs,
        nextTurn,
        "system",
        `${refreshedNext.name}'s turn (+${inc.wood}W, +${inc.stone}S, +${inc.gold}G).`
      ),
      updatedAt: Date.now(),
    },
  };
}
