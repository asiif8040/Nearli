"use client";

import React from "react";
import { WouldYouRatherGame, TruthOrDareGame } from "./CardPromptGames";
import { SecretWordGame, MemoryChallengeGame } from "./WordAndMemoryGames";
import { DateWheelGame } from "./DateWheelGame";
import { LudoGameSuite, type LudoMultiplayerProps } from "../ludo/LudoGameSuite";
import { TicTacToeSuite, type TTTMultiplayerProps } from "../tictactoe/TicTacToeSuite";
import { DotsAndBoxesSuite, type DotsMultiplayerProps } from "../dots/DotsAndBoxesSuite";

export function GamePlayerClient({
  slug,
  ludoMultiplayer,
  tttMultiplayer,
  dotsMultiplayer,
}: {
  slug: string;
  ludoMultiplayer?: LudoMultiplayerProps;
  tttMultiplayer?: TTTMultiplayerProps;
  dotsMultiplayer?: DotsMultiplayerProps;
}) {
  switch (slug) {
    case "would-you-rather":
      return <WouldYouRatherGame />;
    case "truth-or-dare":
      return <TruthOrDareGame />;
    case "secret-word":
      return <SecretWordGame />;
    case "tic-tac-toe":
      return <TicTacToeSuite multiplayer={tttMultiplayer} />;
    case "ludo":
      return <LudoGameSuite multiplayer={ludoMultiplayer} />;
    case "dots-and-boxes":
      return <DotsAndBoxesSuite multiplayer={dotsMultiplayer} />;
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
