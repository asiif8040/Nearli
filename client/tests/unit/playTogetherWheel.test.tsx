import React from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { PlayTogetherWheel } from "../../src/components/PlayTogetherWheel";
import { GAMES_CATALOG } from "../../src/data/catalog";

beforeAll(() => {
  if (!window.matchMedia) {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  }
  if (!globalThis.IntersectionObserver) {
    globalThis.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    } as unknown as typeof IntersectionObserver;
  }
});

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
  } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

describe("PlayTogetherWheel (Section 02)", () => {
  it("renders all 10 playable activities with thumbnails, zero-padded counter, and pagination", () => {
    const playable = GAMES_CATALOG.filter((g) => g.playable);
    expect(playable).toHaveLength(10);

    const { container } = render(<PlayTogetherWheel />);

    expect(screen.getByText(/Ten experiences\. Zero lobbies\./i)).toBeInTheDocument();
    expect(screen.getAllByText("01").length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("10").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole("button", { name: /Previous activity/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Next activity/i })).toBeEnabled();

    for (const game of playable) {
      expect(screen.getByRole("button", { name: `Jump to ${game.title}` })).toBeInTheDocument();
      const links = screen
        .getAllByRole("link")
        .filter((el) => el.getAttribute("href") === `/games/${game.slug}`);
      expect(links.length).toBeGreaterThanOrEqual(1);
    }

    // Verify Our Future Together card is no longer empty — it renders its SVG illustration
    const futureLinks = container.querySelectorAll('a[href="/games/our-future-together"]');
    expect(futureLinks.length).toBeGreaterThanOrEqual(1);
    expect(futureLinks[0].querySelector("svg")).not.toBeNull();
  });
});
