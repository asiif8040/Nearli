import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { RoomWaitingHero } from "../../src/components/room/RoomWaitingHero";
import { RoomActivityGallery } from "../../src/components/room/RoomActivityGallery";
import { RoomNotesPanel } from "../../src/components/room/RoomNotesPanel";

describe("Room Lobby Redesigned Components", () => {
  it("renders waiting state and invite actions, then connected state when partner joins", async () => {
    const onCopy = vi.fn();
    const onShare = vi.fn();
    const baseMember = {
      id: "m1",
      name: "Aarav",
      joinedAt: 1,
      lastSeenAt: 1,
      presence: "online" as const,
    };

    const { rerender } = render(
      <RoomWaitingHero
        roomCode="AB12CD"
        members={[baseMember]}
        copied={false}
        whatsappHref="https://wa.me/?text=invite"
        onCopyInvite={onCopy}
        onShareInvite={onShare}
      />
    );

    expect(screen.getByText("Waiting for your person...")).toBeInTheDocument();
    expect(screen.getByText("Share your private invite link to bring them here.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Copy Invite Link/i }));
    expect(onCopy).toHaveBeenCalledTimes(1);

    const waLink = screen.getByRole("link", { name: /Share via WhatsApp/i });
    expect(waLink).toHaveAttribute("href", "https://wa.me/?text=invite");

    rerender(
      <RoomWaitingHero
        roomCode="AB12CD"
        members={[
          baseMember,
          { id: "m2", name: "Maya", joinedAt: 2, lastSeenAt: 2, presence: "online" },
        ]}
        copied={true}
        whatsappHref="https://wa.me/?text=invite"
        onCopyInvite={onCopy}
        onShareInvite={onShare}
      />
    );

    expect(screen.getByText("Invite link copied!")).toBeInTheDocument();
    expect(screen.getByText("You're together now. Let the fun begin.")).toBeInTheDocument();
    expect(await screen.findByText("Maya")).toBeInTheDocument();
  });

  it("renders categorized activities and triggers selection", () => {
    const onSelect = vi.fn();
    render(<RoomActivityGallery activeActivity="ludo" onSelectActivity={onSelect} />);

    expect(screen.getByText("What shall we do together?")).toBeInTheDocument();
    expect(screen.getByText("Connect")).toBeInTheDocument();
    expect(screen.getByText("Play")).toBeInTheDocument();
    expect(screen.getByText("Create Memories")).toBeInTheDocument();

    const ludoBtn = screen.getByRole("button", { name: /Ludo/i });
    expect(ludoBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Active")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Two Castles/i }));
    expect(onSelect).toHaveBeenCalledWith("two-castles");
  });

  it("renders empty state, note history, error alert, and submit in RoomNotesPanel", () => {
    const onChange = vi.fn();
    const onSend = vi.fn((e: React.FormEvent) => e.preventDefault());

    const { rerender } = render(
      <RoomNotesPanel
        messages={[]}
        memberId="m1"
        chatText=""
        sending={false}
        noteError={null}
        onChatTextChange={onChange}
        onSendMessage={onSend}
      />
    );

    expect(screen.getByText("Little notes, big feelings.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Collapse room notes/i }));
    expect(screen.getByRole("button", { name: /Expand room notes/i })).toHaveAttribute(
      "aria-expanded",
      "false"
    );

    rerender(
      <RoomNotesPanel
        messages={[
          { id: "n1", senderId: "m2", senderName: "Maya", text: "Ready!", createdAt: 10 },
        ]}
        memberId="m1"
        chatText="Let's play"
        sending={false}
        noteError="Failed to sync"
        onChatTextChange={onChange}
        onSendMessage={onSend}
      />
    );

    expect(screen.getByText("Ready!")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Failed to sync");

    fireEvent.click(screen.getByRole("button", { name: "Send note" }));
    expect(onSend).toHaveBeenCalledTimes(1);
  });
});
