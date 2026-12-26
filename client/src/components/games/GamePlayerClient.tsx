"use client";

import React from "react";
import { WouldYouRatherGame, TruthOrDareGame } from "./CardPromptGames";
import { SecretWordGame } from "./WordAndMemoryGames";
import { DateWheelGame } from "./DateWheelGame";
import { LudoGameSuite, type LudoMultiplayerProps } from "../ludo/LudoGameSuite";
import { TicTacToeSuite, type TTTMultiplayerProps } from "../tictactoe/TicTacToeSuite";
import { DotsAndBoxesSuite, type DotsMultiplayerProps } from "../dots/DotsAndBoxesSuite";
import { MemoryChallengeSuite, type MemoryMultiplayerProps } from "../memory/MemoryChallengeSuite";
import { TwoCastlesSuite, type TwoCastlesMultiplayerProps } from "../castles/TwoCastlesSuite";
import {
  OurFutureTogetherGame,
  type OurFutureMultiplayerProps,
} from "./our-future/OurFutureTogetherGame";
import { RequirePrivateRoom } from "@/components/room/RequirePrivateRoom";

export function GamePlayerClient({
  slug,
  ludoMultiplayer,
  tttMultiplayer,
  dotsMultiplayer,
  memoryMultiplayer,
  castlesMultiplayer,
  ourFutureMultiplayer,
  onReturnToRoom,
}: {
  slug: string;
  ludoMultiplayer?: LudoMultiplayerProps;
  tttMultiplayer?: TTTMultiplayerProps;
  dotsMultiplayer?: DotsMultiplayerProps;
  memoryMultiplayer?: MemoryMultiplayerProps;
  castlesMultiplayer?: TwoCastlesMultiplayerProps;
  ourFutureMultiplayer?: OurFutureMultiplayerProps;
  onReturnToRoom?: () => void;
}) {
  const insideRoom = Boolean(
    ludoMultiplayer ||
      tttMultiplayer ||
      dotsMultiplayer ||
      memoryMultiplayer ||
      castlesMultiplayer ||
      ourFutureMultiplayer
  );

  const renderGame = () => {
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
        return <MemoryChallengeSuite multiplayer={memoryMultiplayer} />;
      case "two-castles":
        return <TwoCastlesSuite multiplayer={castlesMultiplayer} />;
      case "our-future-together":
        return (
          <OurFutureTogetherGame
            multiplayer={ourFutureMultiplayer}
            onReturnToRoom={onReturnToRoom}
          />
        );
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
  };

  if (insideRoom) {
    return renderGame();
  }

  return (
    <RequirePrivateRoom
      activityName={slug.replace(/-/g, " ")}
      description="Games are always better together. Create your private two-person room and invite your favourite person to unlock this game."
    >
      {renderGame()}
    </RequirePrivateRoom>
  );
}
