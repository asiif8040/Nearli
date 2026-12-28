import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

let activeSession: {
  code: string;
  inviteToken: string;
  memberId: string;
  memberName: string;
  mode: "couple";
  memberCount: number;
} | null = null;

const mockApiFetch = vi.fn();

vi.mock("@/components/room/RoomSessionContext", () => ({
  useRoomSession: () => ({ session: activeSession }),
}));

vi.mock("@/lib/apiClient", () => ({
  apiFetch: (...args: unknown[]) => mockApiFetch(...args),
  uploadMediaToCloudinary: vi.fn(async () => null),
}));

import { ScrapbookTool } from "../../src/components/experiences/ScrapbookTool";
import { OpenWhenLettersTool } from "../../src/components/experiences/CountdownAndLetters";
import { saveArtworkToGallery } from "../../src/components/art-studio/storage";

describe("Memories & Art Studio Love Meter Wiring", () => {
  beforeEach(() => {
    localStorage.clear();
    mockApiFetch.mockReset();
  });

  afterEach(() => {
    activeSession = null;
  });

  it("passes room context and dispatches nearli:love-meter-refresh on successful Scrapbook save", async () => {
    activeSession = {
      code: "ROOM99",
      inviteToken: "tok-99",
      memberId: "mem-1",
      memberName: "Aarav",
      mode: "couple",
      memberCount: 2,
    };

    mockApiFetch.mockImplementation(async (_url: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        return {
          ok: true,
          json: async () => ({
            memory: {
              _id: "507f1f77bcf86cd799439011",
              title: "Coffee date",
              note: "Rainy morning",
              meta: { date: "2026-12-28" },
            },
          }),
        };
      }
      return { ok: true, json: async () => ({ memories: [] }) };
    });

    const refreshSpy = vi.fn();
    window.addEventListener("nearli:love-meter-refresh", refreshSpy);

    render(<ScrapbookTool />);
    fireEvent.change(screen.getByPlaceholderText(/Title/i), { target: { value: "Coffee date" } });
    fireEvent.change(screen.getByPlaceholderText(/Write a short memory or inside joke/i), {
      target: { value: "Rainy morning" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Save to Scrapbook/i }));

    await waitFor(() => expect(refreshSpy).toHaveBeenCalledTimes(1));

    const postCall = mockApiFetch.mock.calls.find(
      (c) => (c[1] as RequestInit | undefined)?.method === "POST"
    );
    expect(postCall).toBeTruthy();
    const sentBody = JSON.parse(String((postCall![1] as RequestInit).body));
    expect(sentBody).toMatchObject({
      roomCode: "ROOM99",
      token: "tok-99",
      memberId: "mem-1",
    });

    window.removeEventListener("nearli:love-meter-refresh", refreshSpy);
  });

  it("does NOT dispatch refresh on failed Scrapbook save or when no active room exists", async () => {
    activeSession = {
      code: "ROOM99",
      inviteToken: "tok-99",
      memberId: "mem-1",
      memberName: "Aarav",
      mode: "couple",
      memberCount: 2,
    };

    mockApiFetch.mockImplementation(async (_url: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        return { ok: false, status: 500, json: async () => ({ error: "Server error" }) };
      }
      return { ok: true, json: async () => ({ memories: [] }) };
    });

    const refreshSpy = vi.fn();
    window.addEventListener("nearli:love-meter-refresh", refreshSpy);

    const { unmount } = render(<ScrapbookTool />);
    fireEvent.change(screen.getByPlaceholderText(/Title/i), { target: { value: "Failed note" } });
    fireEvent.click(screen.getByRole("button", { name: /Save to Scrapbook/i }));

    await waitFor(() =>
      expect(mockApiFetch.mock.calls.some((c) => (c[1] as RequestInit)?.method === "POST")).toBe(true)
    );
    expect(refreshSpy).not.toHaveBeenCalled();
    unmount();

    // Now test personal Memories without active room
    activeSession = null;
    mockApiFetch.mockClear();
    mockApiFetch.mockImplementation(async (_url: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        return {
          ok: true,
          json: async () => ({
            memory: { _id: "507f1f77bcf86cd799439012", title: "Personal", note: "" },
          }),
        };
      }
      return { ok: true, json: async () => ({ memories: [] }) };
    });

    render(<ScrapbookTool />);
    fireEvent.change(screen.getByPlaceholderText(/Title/i), { target: { value: "Personal" } });
    fireEvent.click(screen.getByRole("button", { name: /Save to Scrapbook/i }));

    await waitFor(() =>
      expect(mockApiFetch.mock.calls.some((c) => (c[1] as RequestInit)?.method === "POST")).toBe(true)
    );
    expect(refreshSpy).not.toHaveBeenCalled();

    window.removeEventListener("nearli:love-meter-refresh", refreshSpy);
  });

  it("dispatches nearli:love-meter-refresh on Open When Letter save and Art Studio save", async () => {
    activeSession = {
      code: "ROOM77",
      inviteToken: "tok-77",
      memberId: "mem-2",
      memberName: "Maya",
      mode: "couple",
      memberCount: 2,
    };
    localStorage.setItem("nearli_active_room_v1", JSON.stringify(activeSession));

    mockApiFetch.mockImplementation(async (_url: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        return {
          ok: true,
          json: async () => ({
            memory: {
              _id: "507f1f77bcf86cd799439013",
              title: "Open when you miss me",
              note: "Look at the stars",
              meta: {},
            },
          }),
        };
      }
      return { ok: true, json: async () => ({ memories: [] }) };
    });

    const refreshSpy = vi.fn();
    window.addEventListener("nearli:love-meter-refresh", refreshSpy);

    render(<OpenWhenLettersTool />);
    fireEvent.change(screen.getByPlaceholderText(/Open when\.\.\./i), {
      target: { value: "Open when you miss me" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Write the letter you want them to read/i), {
      target: { value: "Look at the stars" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Seal Letter/i }));

    await waitFor(() => expect(refreshSpy).toHaveBeenCalledTimes(1));

    saveArtworkToGallery({
      title: "Sunset Sketch",
      mode: "Free Draw",
      creator: "Maya",
      dataUrl: "",
    });

    await waitFor(() => expect(refreshSpy).toHaveBeenCalledTimes(2));

    window.removeEventListener("nearli:love-meter-refresh", refreshSpy);
  });
});
