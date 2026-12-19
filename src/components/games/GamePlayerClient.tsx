"use client";

import React from "react";
import { WouldYouRatherGame, TruthOrDareGame } from "./CardPromptGames";
import { SecretWordGame, MemoryChallengeGame } from "./WordAndMemoryGames";
import { TicTacToeGame, DotsAndBoxesGame, LudoGame } from "./BoardGames";
import { DateWheelGame } from "./DateWheelGame";

export function GamePlayerClient({ slug }: { slug: string }) {
  switch (slug) {
    case "would-you-rather":
      return <WouldYouRatherGame />;
    case "truth-or-dare":
      return <TruthOrDareGame />;
    case "secret-word":
      return <SecretWordGame />;
    case "tic-tac-toe":
      return <TicTacToeGame />;
    case "ludo":
      return <LudoGame />;
    case "dots-and-boxes":
      return <DotsAndBoxesGame />;
    case "memory-challenge":
      return <MemoryChallengeGame />;
    case "date-wheel":
      return <DateWheelGame />;
    default:
      return (
        <div className="rounded-3xl border border-border-warm bg-ivory p-10 text-center space-y-2">
          <p className="font-display text-2xl text-plum">Coming in our next expansion</p>
          <p className="text-sm text-muted">
            This multiplayer title is on the NEARLI roadmap. Explore our 8 live games in the meantime!
          </p>
        </div>
      );
  }
}
