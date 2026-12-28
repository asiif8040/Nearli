import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { LoveMeter, type LoveMeterSummary } from "../../src/components/love-meter/LoveMeter";

const mockSession = {
  session: {
    code: "AB12CD",
    inviteToken: "tok",
    memberId: "m1",
    memberName: "Aarav",
    mode: "couple" as const,
    memberCount: 2,
  },
  hydrated: true,
};

vi.mock("@/components/room/RoomSessionContext", () => ({
  useRoomSession: () => mockSession,
}));

vi.mock("@/lib/socketClient", () => ({
  getRoomSocket: () => ({
    on: vi.fn(),
    off: vi.fn(),
  }),
}));

vi.mock("@/lib/apiClient", () => ({
  apiFetch: vi.fn(async () => ({
    ok: true,
    json: async () => ({}),
  })),
  parseApiJson: vi.fn(async () => ({ data: {} })),
}));

const SAMPLE_METER: LoveMeterSummary = {
  coupleId: "room:AB12CD",
  totalPoints: 1450,
  currentLevel: 2,
  levelTitle: "Lovebirds",
  levelPercentage: 45,
  pointsIntoLevel: 450,
  pointsToNextLevel: 550,
  nextLevelTitle: "Inseparable",
  isMaxLevel: false,
  lifetimeBonusPoints: 0,
  unlockedBadges: [
    {
      id: "level-1-sweethearts",
      title: "Sweethearts",
      description: "Started together",
      unlockedAt: "2026-12-27T00:00:00.000Z",
    },
    {
      id: "level-2-lovebirds",
      title: "Lovebirds",
      description: "Reached 1,000 pts",
      unlockedAt: "2026-12-27T01:00:00.000Z",
    },
  ],
  recentEvents: [
    {
      id: "ev1",
      eventType: "game_completed",
      sourceActivity: "tic-tac-toe",
      label: "Completed Tic-Tac-Toe round",
      pointsAwarded: 20,
      createdAt: "2026-12-27T01:05:00.000Z",
    },
  ],
};

describe("LoveMeter UI", () => {
  it("renders compact meter and expands to show level, badges, activity history, and disclaimer", () => {
    const { container } = render(<LoveMeter initialMeter={SAMPLE_METER} forceVisible />);
    expect(container.firstElementChild).toHaveClass("fixed", "bottom-4", "left-4");

    expect(screen.getByText("Lv.2 Lovebirds")).toBeInTheDocument();
    expect(screen.getByText("45% · 1450 pts")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Toggle shared Love Meter/i }));

    expect(screen.getByText("Level 2 · Lovebirds")).toBeInTheDocument();
    expect(screen.getByText("550 pts to Inseparable")).toBeInTheDocument();
    expect(screen.getByText("Completed Tic-Tac-Toe round")).toBeInTheDocument();
    expect(screen.getByText("+20")).toBeInTheDocument();
    expect(
      screen.getByText(/not a measurement of how much two people love each other/i)
    ).toBeInTheDocument();
  });

  it("displays ongoing lifetime progress at Level 5 (Forever Together)", () => {
    render(
      <LoveMeter
        initialMeter={{
          ...SAMPLE_METER,
          totalPoints: 4250,
          currentLevel: 5,
          levelTitle: "Forever Together",
          levelPercentage: 100,
          pointsToNextLevel: null,
          nextLevelTitle: null,
          isMaxLevel: true,
          lifetimeBonusPoints: 250,
        }}
        forceVisible
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Toggle shared Love Meter/i }));
    expect(screen.getByText(/Forever Together unlocked \(\+250 ongoing lifetime pts\)/i)).toBeInTheDocument();
  });

  it("renders heart liquid fill for 0%, intermediate, and 100%, and updates on increase/decrease", () => {
    const { rerender } = render(
      <LoveMeter
        initialMeter={{ ...SAMPLE_METER, levelPercentage: 0, totalPoints: 0, currentLevel: 1, levelTitle: "Sweethearts" }}
        forceVisible
      />
    );
    expect(screen.getByTestId("love-meter-liquid-fill")).toHaveAttribute("data-percentage", "0");

    rerender(
      <LoveMeter
        initialMeter={{ ...SAMPLE_METER, levelPercentage: 65, totalPoints: 1650 }}
        forceVisible
      />
    );
    expect(screen.getByTestId("love-meter-liquid-fill")).toHaveAttribute("data-percentage", "65");
    expect(screen.getByText("65% · 1650 pts")).toBeInTheDocument();

    rerender(
      <LoveMeter
        initialMeter={{ ...SAMPLE_METER, levelPercentage: 30, totalPoints: 1300 }}
        forceVisible
      />
    );
    expect(screen.getByTestId("love-meter-liquid-fill")).toHaveAttribute("data-percentage", "30");

    rerender(
      <LoveMeter
        initialMeter={{ ...SAMPLE_METER, levelPercentage: 100, totalPoints: 4000, isMaxLevel: true }}
        forceVisible
      />
    );
    expect(screen.getByTestId("love-meter-liquid-fill")).toHaveAttribute("data-percentage", "100");
  });
});
