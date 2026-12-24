import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

const mockNotFound = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});

vi.mock("next/navigation", () => ({
  notFound: () => mockNotFound(),
}));

vi.mock("@/components/border-beam/PatternLibraryClient", () => ({
  PatternLibraryClient: () => <div data-testid="pattern-library-client">Pattern Library</div>,
}));

import BorderBeamPage, { metadata } from "../../src/app/border-beam/page";

describe("/border-beam route environment gating", () => {
  const originalNodeEnv = process.env.NODE_ENV;

  afterEach(() => {
    vi.clearAllMocks();
    (process.env as Record<string, string | undefined>).NODE_ENV = originalNodeEnv;
  });

  it("sets noindex, nofollow robots metadata", () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });

  it("renders PatternLibraryClient in development mode", () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "development";
    render(<BorderBeamPage />);
    expect(screen.getByTestId("pattern-library-client")).toBeInTheDocument();
    expect(mockNotFound).not.toHaveBeenCalled();
  });

  it("calls notFound() in production mode", () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    expect(() => BorderBeamPage()).toThrow("NEXT_NOT_FOUND");
    expect(mockNotFound).toHaveBeenCalledTimes(1);
  });
});
