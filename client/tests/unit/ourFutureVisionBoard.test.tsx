import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { VisionBoardBuilder } from "../../src/components/games/our-future/VisionBoardBuilder";
import type { ProjectedOurFutureState } from "../../src/data/ourFutureData";

vi.mock("@/components/auth/AuthContext", () => ({
  useAuth: () => ({ user: null, loading: false }),
}));

const SAMPLE_STATE: ProjectedOurFutureState = {
  started: true,
  completed: true,
  currentChapterIndex: 6,
  viewerSlot: 0,
  players: [{ name: "Aarav" }, { name: "Maya" }],
  chapters: [
    {
      id: "dream-home",
      title: "Our Dream Home",
      machineState: "completed",
      submissions: [
        { answers: { homeType: "Cozy cottage", interior: "Warm and cozy" }, submittedAt: 1 },
        { answers: { homeType: "Cozy cottage", interior: "Scandinavian" }, submittedAt: 2 },
      ],
      submittedBy: [true, true],
      revealed: true,
      matchPercentage: 88,
      sharedHighlights: ["Cozy cottage"],
      sharedCustomNotes: [],
      discussionPrompt: "Which corner?",
    },
  ],
  sharedGoals: [{ id: "g1", text: "Learn pottery together", addedBySlot: 0 }],
  sharedDailyRoutine: ["Morning coffee", "Evening walk"],
  visionBoard: {
    template: "editorial",
    customTitle: "Our Future Together",
    customLoveNote: "Two hearts, one home.",
    cardOrder: ["dream-home"],
    hiddenCardIds: [],
    customPhotos: [],
  },
  updatedAt: 10,
};

describe("VisionBoardBuilder", () => {
  it("renders completion heading, cards, template switcher, and guest Memories sign-in prompt", () => {
    const onUpdate = vi.fn(async () => {});
    const onReplay = vi.fn(async () => {});
    const onReturn = vi.fn();
    const onBack = vi.fn();

    render(
      <VisionBoardBuilder
        state={SAMPLE_STATE}
        roomCode="AB12CD"
        onUpdateBoard={onUpdate}
        onReplay={onReplay}
        onReturnToRoom={onReturn}
        onBackToChapters={onBack}
      />
    );

    expect(screen.getByText("Our future, captured in one little memory.")).toBeInTheDocument();
    expect(screen.getByText("Home Sanctuary")).toBeInTheDocument();
    expect(screen.getByText("Two hearts, one home.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Polaroid Scrapbook" }));
    expect(onUpdate).toHaveBeenCalledWith({ template: "polaroid" });

    fireEvent.click(screen.getByRole("button", { name: /Save to NEARLI Memories/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/Sign in/i);

    fireEvent.click(screen.getByRole("button", { name: "Return to Room" }));
    expect(onReturn).toHaveBeenCalledTimes(1);
  });
});
