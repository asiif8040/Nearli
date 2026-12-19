"use client";

import React, { useMemo, useState } from "react";
import { RotateCcw, Dices } from "lucide-react";
import { cn } from "@/lib/utils";

/* ---------- 1. TIC-TAC-TOE ---------- */
const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function TicTacToeGame() {
  const [board, setBoard] = useState<(null | 1 | 2)[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<1 | 2>(1);
  const [scores, setScores] = useState({ 1: 0, 2: 0, draws: 0 });

  const winnerInfo = useMemo(() => {
    for (const line of WIN_LINES) {
      const [a, b, c] = line;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { winner: board[a] as 1 | 2, line };
      }
    }
    return null;
  }, [board]);

  const isDraw = !winnerInfo && board.every(Boolean);

  const playCell = (idx: number) => {
    if (board[idx] || winnerInfo) return;
    const next = [...board];
    next[idx] = turn;
    setBoard(next);

    let foundWinner: 1 | 2 | null = null;
    for (const [a, b, c] of WIN_LINES) {
      if (next[a] && next[a] === next[b] && next[a] === next[c]) {
        foundWinner = next[a] as 1 | 2;
        break;
      }
    }

    if (foundWinner) {
      setScores((s) => ({ ...s, [foundWinner!]: s[foundWinner!] + 1 }));
    } else if (next.every(Boolean)) {
      setScores((s) => ({ ...s, draws: s.draws + 1 }));
    } else {
      setTurn((t) => (t === 1 ? 2 : 1));
    }
  };

  const resetRound = () => {
    setBoard(Array(9).fill(null));
    setTurn(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className={cn("rounded-full px-3 py-1", turn === 1 && !winnerInfo ? "bg-coral text-midnight" : "bg-blush text-plum")}>
            P1 (◯): {scores[1]}
          </span>
          <span className={cn("rounded-full px-3 py-1", turn === 2 && !winnerInfo ? "bg-plum text-ivory" : "bg-lavender/45 text-plum")}>
            P2 (✦): {scores[2]}
          </span>
          <span className="rounded-full bg-ivory-deep px-3 py-1 text-muted">
            Draws: {scores.draws}
          </span>
        </div>
        <button
          type="button"
          onClick={resetRound}
          className="inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-white px-3.5 py-1.5 text-xs font-semibold text-plum hover:bg-blush/40"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          New Round
        </button>
      </div>

      <p className="text-center font-display text-xl text-plum">
        {winnerInfo
          ? `Player ${winnerInfo.winner} wins!`
          : isDraw
            ? "Draw — rematch?"
            : `Player ${turn}'s turn (${turn === 1 ? "◯" : "✦"})`}
      </p>

      <div className="mx-auto grid max-w-[320px] grid-cols-3 gap-3">
        {board.map((cell, idx) => {
          const highlight = winnerInfo?.line.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => playCell(idx)}
              aria-label={`Tile ${idx + 1}`}
              className={cn(
                "flex aspect-square items-center justify-center rounded-2xl border text-4xl font-semibold transition-all",
                highlight
                  ? "border-coral bg-coral/25 scale-[1.03]"
                  : "border-border-warm bg-white hover:bg-ivory hover:border-plum/30"
              )}
            >
              {cell === 1 && <span className="text-coral-deep">◯</span>}
              {cell === 2 && <span className="text-plum">✦</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- 2. DOTS AND BOXES (3x3 boxes) ---------- */
const BOX_SIZE = 3; // 3x3 boxes -> 4x4 dots

export function DotsAndBoxesGame() {
  const [hLines, setHLines] = useState<Record<string, 1 | 2>>({});
  const [vLines, setVLines] = useState<Record<string, 1 | 2>>({});
  const [boxes, setBoxes] = useState<Record<string, 1 | 2>>({});
  const [turn, setTurn] = useState<1 | 2>(1);

  const p1Score = Object.values(boxes).filter((v) => v === 1).length;
  const p2Score = Object.values(boxes).filter((v) => v === 2).length;
  const finished = p1Score + p2Score === BOX_SIZE * BOX_SIZE;

  const reset = () => {
    setHLines({});
    setVLines({});
    setBoxes({});
    setTurn(1);
  };

  const claimEdge = (type: "h" | "v", r: number, c: number) => {
    const key = `${r}-${c}`;
    if (type === "h" && hLines[key]) return;
    if (type === "v" && vLines[key]) return;

    const nextH = type === "h" ? { ...hLines, [key]: turn } : hLines;
    const nextV = type === "v" ? { ...vLines, [key]: turn } : vLines;
    const nextBoxes = { ...boxes };
    let scored = false;

    for (let br = 0; br < BOX_SIZE; br++) {
      for (let bc = 0; bc < BOX_SIZE; bc++) {
        const bKey = `${br}-${bc}`;
        if (nextBoxes[bKey]) continue;
        if (
          nextH[`${br}-${bc}`] &&
          nextH[`${br + 1}-${bc}`] &&
          nextV[`${br}-${bc}`] &&
          nextV[`${br}-${bc + 1}`]
        ) {
          nextBoxes[bKey] = turn;
          scored = true;
        }
      }
    }

    setHLines(nextH);
    setVLines(nextV);
    setBoxes(nextBoxes);
    if (!scored) {
      setTurn((t) => (t === 1 ? 2 : 1));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className={cn("rounded-full px-3 py-1", turn === 1 && !finished ? "bg-coral text-midnight" : "bg-blush text-plum")}>
            P1: {p1Score}
          </span>
          <span className={cn("rounded-full px-3 py-1", turn === 2 && !finished ? "bg-plum text-ivory" : "bg-lavender/45 text-plum")}>
            P2: {p2Score}
          </span>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-white px-3.5 py-1.5 text-xs font-semibold text-plum hover:bg-blush/40"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restart
        </button>
      </div>

      <p className="text-center font-display text-xl text-plum">
        {finished
          ? p1Score === p2Score
            ? "It's a tie!"
            : p1Score > p2Score
              ? "Player 1 wins!"
              : "Player 2 wins!"
          : `Player ${turn}'s turn — tap a dashed edge`}
      </p>

      <div className="mx-auto w-fit rounded-3xl border border-border-warm bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col">
          {Array.from({ length: BOX_SIZE + 1 }).map((_, r) => (
            <React.Fragment key={`row-${r}`}>
              {/* Dots + Horizontal edges */}
              <div className="flex items-center">
                {Array.from({ length: BOX_SIZE + 1 }).map((_, c) => (
                  <React.Fragment key={`dot-${r}-${c}`}>
                    <span className="h-3.5 w-3.5 rounded-full bg-plum shrink-0" />
                    {c < BOX_SIZE && (
                      <button
                        type="button"
                        aria-label={`Horizontal edge ${r}-${c}`}
                        onClick={() => claimEdge("h", r, c)}
                        className="group flex h-6 w-16 sm:w-20 items-center justify-center focus:outline-none"
                      >
                        <span
                          className={cn(
                            "block h-2 w-full rounded-full transition-colors",
                            hLines[`${r}-${c}`] === 1
                              ? "bg-coral"
                              : hLines[`${r}-${c}`] === 2
                                ? "bg-plum"
                                : "border-b-2 border-dashed border-plum/25 group-hover:border-coral/80"
                          )}
                        />
                      </button>
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* Vertical edges + Boxes */}
              {r < BOX_SIZE && (
                <div className="flex items-center">
                  {Array.from({ length: BOX_SIZE + 1 }).map((_, c) => (
                    <React.Fragment key={`v-${r}-${c}`}>
                      <button
                        type="button"
                        aria-label={`Vertical edge ${r}-${c}`}
                        onClick={() => claimEdge("v", r, c)}
                        className="group flex h-16 sm:h-20 w-3.5 items-center justify-center focus:outline-none"
                      >
                        <span
                          className={cn(
                            "block h-full w-2 rounded-full transition-colors",
                            vLines[`${r}-${c}`] === 1
                              ? "bg-coral"
                              : vLines[`${r}-${c}`] === 2
                                ? "bg-plum"
                                : "border-r-2 border-dashed border-plum/25 group-hover:border-coral/80"
                          )}
                        />
                      </button>
                      {c < BOX_SIZE && (
                        <div
                          className={cn(
                            "flex h-16 sm:h-20 w-16 sm:w-20 items-center justify-center rounded-xl text-sm font-bold transition-colors",
                            boxes[`${r}-${c}`] === 1
                              ? "bg-coral/25 text-coral-deep"
                              : boxes[`${r}-${c}`] === 2
                                ? "bg-lavender/55 text-plum"
                                : "bg-ivory/40"
                          )}
                        >
                          {boxes[`${r}-${c}`] ? `P${boxes[`${r}-${c}`]}` : ""}
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- 3. SIMPLIFIED 2-PLAYER LUDO RACE ---------- */
const TRACK_LEN = 20; // finish at 20

interface LudoTokens {
  1: [number, number]; // -1 = base, 0..19 = track, 20 = home
  2: [number, number];
}

export function LudoGame() {
  const [tokens, setTokens] = useState<LudoTokens>({ 1: [-1, -1], 2: [-1, -1] });
  const [turn, setTurn] = useState<1 | 2>(1);
  const [dice, setDice] = useState<number | null>(null);
  const [message, setMessage] = useState("Player 1: Roll the die to start!");
  const [winner, setWinner] = useState<1 | 2 | null>(null);

  const canMoveToken = (pos: number, roll: number) => {
    if (pos === TRACK_LEN) return false;
    if (pos === -1) return roll === 6;
    return pos + roll <= TRACK_LEN;
  };

  const reset = () => {
    setTokens({ 1: [-1, -1], 2: [-1, -1] });
    setTurn(1);
    setDice(null);
    setMessage("Player 1: Roll the die to start!");
    setWinner(null);
  };

  const rollDie = () => {
    if (winner || dice !== null) return;
    const roll = Math.floor(Math.random() * 6) + 1;
    const myTokens = tokens[turn];
    const hasValidMove = myTokens.some((pos) => canMoveToken(pos, roll));

    if (!hasValidMove) {
      setMessage(
        `Player ${turn} rolled a ${roll} — no valid moves. Passing turn!`
      );
      setDice(null);
      setTurn((t) => (t === 1 ? 2 : 1));
      return;
    }

    setDice(roll);
    setMessage(`Player ${turn} rolled a ${roll} — pick a highlighted token to move.`);
  };

  const moveToken = (tokenIdx: 0 | 1) => {
    if (dice === null || winner) return;
    const pos = tokens[turn][tokenIdx];
    if (!canMoveToken(pos, dice)) return;

    const nextPos = pos === -1 ? 0 : pos + dice;
    const opp: 1 | 2 = turn === 1 ? 2 : 1;

    const nextMine: [number, number] = [...tokens[turn]] as [number, number];
    nextMine[tokenIdx] = nextPos;

    const nextOpp: [number, number] = [...tokens[opp]] as [number, number];
    let captured = false;

    if (nextPos > 0 && nextPos < TRACK_LEN) {
      // offset visual shared track check (simple relative match for fun tension)
      nextOpp.forEach((opPos, i) => {
        if (opPos === nextPos && opPos > 0 && opPos < TRACK_LEN) {
          nextOpp[i] = -1;
          captured = true;
        }
      });
    }

    const updated: LudoTokens = {
      ...tokens,
      [turn]: nextMine,
      [opp]: nextOpp,
    };
    setTokens(updated);

    if (nextMine[0] === TRACK_LEN && nextMine[1] === TRACK_LEN) {
      setWinner(turn);
      setDice(null);
      setMessage(`Player ${turn} brought both tokens home and wins!`);
      return;
    }

    const extraTurn = dice === 6 || captured;
    setDice(null);
    if (extraTurn) {
      setMessage(
        captured
          ? `Player ${turn} captured a token! Roll again!`
          : `Player ${turn} rolled a 6 — bonus turn!`
      );
    } else {
      setTurn(opp);
      setMessage(`Player ${opp}'s turn — roll the die.`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="rounded-full bg-blush px-3.5 py-1.5 text-xs font-semibold text-plum">
          {message}
        </span>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-white px-3.5 py-1.5 text-xs font-semibold text-plum hover:bg-blush/40"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restart
        </button>
      </div>

      {/* Linear visual race lanes */}
      <div className="space-y-4 rounded-[24px] border border-border-warm bg-ivory/75 p-5 sm:p-6">
        {([1, 2] as const).map((player) => (
          <div key={player} className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className={player === 1 ? "text-coral-deep" : "text-plum"}>
                Player {player} {turn === player && !winner ? "· Active" : ""}
              </span>
              <span className="text-muted">
                Home: {tokens[player].filter((p) => p === TRACK_LEN).length}/2
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {([0, 1] as const).map((idx) => {
                const pos = tokens[player][idx];
                const selectable =
                  turn === player && dice !== null && canMoveToken(pos, dice);
                const pct = pos === -1 ? 0 : (pos / TRACK_LEN) * 100;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => moveToken(idx)}
                    disabled={!selectable}
                    className={cn(
                      "rounded-2xl border bg-white p-3.5 text-left transition-all",
                      selectable
                        ? "border-coral ring-2 ring-coral/40 shadow-sm hover:-translate-y-0.5 cursor-pointer"
                        : "border-border-warm opacity-90 cursor-default"
                    )}
                  >
                    <div className="flex items-center justify-between text-[11px] font-semibold mb-2">
                      <span className="text-plum">Token {idx + 1}</span>
                      <span className="text-muted">
                        {pos === -1
                          ? "In Base (need 6)"
                          : pos === TRACK_LEN
                            ? "Home ✓"
                            : `Step ${pos}/${TRACK_LEN}`}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-ivory-deep">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-300",
                          player === 1 ? "bg-coral" : "bg-plum"
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Dice control */}
      <div className="flex flex-col items-center justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={rollDie}
          disabled={dice !== null || Boolean(winner)}
          className={cn(
            "inline-flex items-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-semibold shadow-md transition",
            dice !== null || winner
              ? "bg-ivory-deep text-muted cursor-not-allowed"
              : turn === 1
                ? "bg-coral text-midnight hover:bg-coral-deep hover:text-ivory"
                : "bg-plum text-ivory hover:bg-midnight"
          )}
        >
          <Dices className="h-5 w-5" />
          <span>{dice !== null ? `Rolled ${dice}` : `Player ${turn}: Roll Die`}</span>
        </button>
        <p className="text-[11px] text-muted text-center max-w-sm">
          Roll a 6 to release a token from base or earn a bonus turn. Landing on your partner&apos;s exact step sends them back to base!
        </p>
      </div>
    </div>
  );
}
