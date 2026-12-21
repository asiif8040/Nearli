"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Copy,
  Check,
  Share2,
  Lock,
  Send,
  Heart,
  Users,
  Sparkles,
  ArrowRight,
  AlertCircle,
  Loader2,
  Video,
} from "lucide-react";
import { GAMES_CATALOG, type ExperienceMode } from "@/data/catalog";
import { cn } from "@/lib/utils";
import { GamePlayerClient } from "@/components/games/GamePlayerClient";
import { FloatingVideoCall } from "./FloatingVideoCall";
import { useRoomSession } from "./RoomSessionContext";

interface Member {
  id: string;
  name: string;
  joinedAt: number;
  lastSeenAt: number;
}

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: number;
}

interface RoomState {
  code: string;
  mode: ExperienceMode;
  members: Member[];
  messages: Message[];
  activeActivity: string;
  capacity: number;
}

export function RoomClient({
  code,
  token,
}: {
  code: string;
  token: string;
}) {
  const { saveSession } = useRoomSession();
  const [room, setRoom] = useState<RoomState | null>(null);
  const [memberId, setMemberId] = useState<string | null>(null);
  const [joinName, setJoinName] = useState("");
  const [needsJoin, setNeedsJoin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [chatText, setChatText] = useState("");
  const [sending, setSending] = useState(false);
  const [inCall, setInCall] = useState(false);

  const storageKey = `nearli_member_${code.toUpperCase()}`;

  const fetchRoom = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/rooms/${encodeURIComponent(code)}?token=${encodeURIComponent(token)}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to open this room.");
        setLoading(false);
        return;
      }
      setRoom(data.room);
      setError(null);

      let storedMember: string | null = null;
      try {
        storedMember = sessionStorage.getItem(storageKey);
      } catch {
        // ignore
      }
      if (storedMember && data.room.members.some((m: Member) => m.id === storedMember)) {
        const me = data.room.members.find((m: Member) => m.id === storedMember);
        setMemberId(storedMember);
        setNeedsJoin(false);
        saveSession({
          code: data.room.code,
          inviteToken: token,
          memberId: storedMember,
          memberName: me?.name || "Member",
          mode: data.room.mode,
          memberCount: data.room.members.length,
        });
      } else {
        setNeedsJoin(true);
      }
      setLoading(false);
    } catch {
      setError("Connection error while checking this room.");
      setLoading(false);
    }
  }, [code, token, storageKey, saveSession]);

  useEffect(() => {
    if (!token) {
      setError("Missing invitation token. Please open the full invite link.");
      setLoading(false);
      return;
    }
    fetchRoom();
  }, [fetchRoom, token]);

  // Poll every 3 seconds when joined for near-real-time messages & activity sync
  useEffect(() => {
    if (!memberId || error) return;
    const id = window.setInterval(fetchRoom, 3000);
    return () => window.clearInterval(id);
  }, [memberId, error, fetchRoom]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    let storedMember: string | undefined;
    try {
      storedMember = sessionStorage.getItem(storageKey) || undefined;
    } catch {
      // ignore
    }

    try {
      const res = await fetch(`/api/rooms/${encodeURIComponent(code)}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          displayName: joinName,
          memberId: storedMember,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to join room.");
        setLoading(false);
        return;
      }
      try {
        sessionStorage.setItem(storageKey, data.memberId);
      } catch {
        // ignore
      }
      setMemberId(data.memberId);
      setRoom(data.room);
      setNeedsJoin(false);
      setLoading(false);
    } catch {
      setError("Network error while joining.");
      setLoading(false);
    }
  };

  const getInviteUrl = () => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/room/${code}?token=${encodeURIComponent(token)}`;
  };

  const copyInvite = async () => {
    const url = getInviteUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback prompt
      window.prompt("Copy your private invite link:", url);
    }
  };

  const shareInvite = async () => {
    const url = getInviteUrl();
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join my private NEARLI room",
          text: "Come play, talk, and spend time together in our private NEARLI room.",
          url,
        });
        return;
      } catch {
        // fallback to copy
      }
    }
    copyInvite();
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim() || !memberId || sending) return;
    setSending(true);
    try {
      const res = await fetch(`/api/rooms/${encodeURIComponent(code)}/state`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, memberId, message: chatText }),
      });
      const data = await res.json();
      if (res.ok && data.room) {
        setRoom(data.room);
        setChatText("");
      }
    } finally {
      setSending(false);
    }
  };

  const selectActivity = async (activitySlug: string) => {
    if (!memberId) return;
    const res = await fetch(`/api/rooms/${encodeURIComponent(code)}/state`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, memberId, activeActivity: activitySlug }),
    });
    const data = await res.json();
    if (res.ok && data.room) {
      setRoom(data.room);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 text-muted">
        <Loader2 className="h-7 w-7 animate-spin text-coral-deep" />
        <p className="text-sm">Opening your private room...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-lg rounded-[32px] border border-border-warm bg-white p-8 text-center shadow-editorial space-y-4">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blush text-coral-deep">
          <AlertCircle className="h-6 w-6" />
        </span>
        <h2 className="font-display text-2xl font-medium text-plum">
          Room unavailable
        </h2>
        <p className="text-sm text-muted leading-relaxed">{error}</p>
        <Link
          href="/start"
          className="inline-flex items-center gap-2 rounded-full bg-plum px-6 py-3 text-sm font-semibold text-ivory hover:bg-midnight"
        >
          Create a New Room
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  if (needsJoin && room) {
    return (
      <form
        onSubmit={handleJoin}
        className="mx-auto max-w-lg rounded-[32px] border border-border-warm bg-white p-8 text-center shadow-editorial space-y-5"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blush px-3 py-1 text-xs font-semibold text-plum">
          {room.mode === "couple" ? (
            <Heart className="h-3.5 w-3.5 text-coral-deep" />
          ) : (
            <Users className="h-3.5 w-3.5" />
          )}
          {room.mode === "couple" ? "Couple Mode" : "Friends Mode"} · {room.members.length}/2 inside
        </span>
        <h2 className="font-display text-3xl font-medium text-plum">
          Join room {room.code}
        </h2>
        <p className="text-sm text-muted">
          Enter a display name so your partner knows you&apos;ve arrived.
        </p>
        <input
          type="text"
          maxLength={28}
          value={joinName}
          onChange={(e) => setJoinName(e.target.value)}
          placeholder="Your display name"
          className="w-full rounded-2xl border border-border-warm bg-ivory px-4 py-3 text-sm text-plum focus:outline-none focus:border-plum"
        />
        <button
          type="submit"
          className="w-full rounded-full bg-plum py-3.5 text-sm font-semibold text-ivory hover:bg-midnight"
        >
          Enter Private Room
        </button>
      </form>
    );
  }

  if (!room) return null;

  const playableGames = GAMES_CATALOG.filter((g) => g.playable);
  const activeGame = playableGames.find((g) => g.slug === room.activeActivity);

  return (
    <div className="space-y-6">
      {/* Top Room Header Bar */}
      <div className="rounded-[28px] border border-border-warm bg-white p-5 sm:p-6 shadow-editorial flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blush px-3 py-1 text-xs font-semibold text-plum">
              <Lock className="h-3 w-3 text-coral-deep" />
              Room {room.code}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-lavender/40 px-3 py-1 text-xs font-semibold text-plum capitalize">
              {room.mode} mode
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold",
                room.members.length === 2
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              )}
            >
              ● {room.members.length}/{room.capacity}{" "}
              {room.members.length === 2 ? "Connected" : "Waiting for partner"}
            </span>
          </div>
          <p className="text-xs text-muted">
            Inside: {room.members.map((m) => m.name).join(" & ")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setInCall((prev) => !prev)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition",
              inCall
                ? "bg-espresso text-warm-ivory hover:bg-espresso/85"
                : "bg-[#C91670] text-pure-white hover:bg-[#A6115B] shadow-[0_8px_20px_-10px_rgba(201,22,112,0.7)]"
            )}
          >
            <Video className="h-3.5 w-3.5" />
            <span>{inCall ? "End Video Call" : "Start Video Call"}</span>
          </button>
          <button
            type="button"
            onClick={copyInvite}
            className="inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-ivory px-4 py-2 text-xs font-semibold text-plum hover:bg-blush/50"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? "Copied!" : "Copy Invite Link"}</span>
          </button>
          <button
            type="button"
            onClick={shareInvite}
            className="inline-flex items-center gap-1.5 rounded-full bg-plum px-4 py-2 text-xs font-semibold text-ivory hover:bg-midnight"
          >
            <Share2 className="h-3.5 w-3.5 text-coral" />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* Main Split: Activity Stage + Room Notes/Chat */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-5">
          {activeGame ? (
            <div className="rounded-[28px] border border-border-warm bg-white p-5 sm:p-7 shadow-xs space-y-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-border-warm">
                <h2 className="font-display text-2xl font-medium text-plum">
                  {activeGame.emoji} {activeGame.title}
                </h2>
                <button
                  type="button"
                  onClick={() => selectActivity("lobby")}
                  className="rounded-full border border-border-warm bg-ivory px-3.5 py-1.5 text-xs font-semibold text-plum hover:bg-blush/40"
                >
                  All Activities
                </button>
              </div>
              <GamePlayerClient
                slug={activeGame.slug}
                ludoMultiplayer={
                  activeGame.slug === "ludo" && memberId
                    ? {
                        roomCode: room.code,
                        inviteToken: token,
                        memberId,
                        mySlot: room.members[0]?.id === memberId ? 0 : 1,
                      }
                    : undefined
                }
                tttMultiplayer={
                  activeGame.slug === "tic-tac-toe" && memberId
                    ? {
                        roomCode: room.code,
                        inviteToken: token,
                        memberId,
                        mySlot: room.members[0]?.id === memberId ? 0 : 1,
                      }
                    : undefined
                }
                dotsMultiplayer={
                  activeGame.slug === "dots-and-boxes" && memberId
                    ? {
                        roomCode: room.code,
                        inviteToken: token,
                        memberId,
                        mySlot: room.members[0]?.id === memberId ? 0 : 1,
                      }
                    : undefined
                }
                memoryMultiplayer={
                  activeGame.slug === "memory-challenge" && memberId
                    ? {
                        roomCode: room.code,
                        inviteToken: token,
                        memberId,
                        mySlot: room.members[0]?.id === memberId ? 0 : 1,
                      }
                    : undefined
                }
                castlesMultiplayer={
                  activeGame.slug === "two-castles" && memberId
                    ? {
                        roomCode: room.code,
                        token,
                        memberId,
                        mySlot: room.members[0]?.id === memberId ? 0 : 1,
                      }
                    : undefined
                }
              />
            </div>
          ) : (
            <div className="rounded-[28px] border border-border-warm bg-white p-5 sm:p-7 shadow-xs space-y-5">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-coral-deep">
                  <Sparkles className="h-3.5 w-3.5" />
                  Room Lobby
                </span>
                <h2 className="font-display text-2xl font-medium text-plum">
                  Choose what to do together
                </h2>
                <p className="text-xs text-muted">
                  Picking an activity notifies the room so both of you see it on screen.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {playableGames.map((g) => (
                  <button
                    key={g.slug}
                    type="button"
                    onClick={() => selectActivity(g.slug)}
                    className="group flex items-start gap-3 rounded-2xl border border-border-warm bg-ivory/50 p-4 text-left transition hover:border-coral hover:bg-blush/35"
                  >
                    <span className="text-2xl">{g.emoji}</span>
                    <div>
                      <p className="font-display text-lg font-medium text-plum group-hover:text-coral-deep transition">
                        {g.title}
                      </p>
                      <p className="text-xs text-muted line-clamp-2">
                        {g.shortDescription}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="pt-3 border-t border-border-warm flex flex-wrap gap-2">
                <Link
                  href="/memories#photobooth"
                  className="rounded-full border border-border-warm bg-white px-4 py-2 text-xs font-semibold text-plum hover:bg-blush/40"
                >
                  Open Photobooth →
                </Link>
                <Link
                  href="/memories#draw"
                  className="rounded-full border border-border-warm bg-white px-4 py-2 text-xs font-semibold text-plum hover:bg-blush/40"
                >
                  Shared Canvas →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Side Room Chat / Notes */}
        <aside className="lg:col-span-4 flex flex-col rounded-[28px] border border-border-warm bg-white shadow-xs overflow-hidden max-h-[560px]">
          <div className="border-b border-border-warm bg-ivory/70 px-5 py-3.5">
            <h3 className="font-sans text-sm font-semibold text-plum">
              Room Notes
            </h3>
            <p className="text-[11px] text-muted">
              Synced between both participants every 3s
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {room.messages.map((msg) => {
              const isMine = msg.senderId === memberId;
              const isSystem = msg.senderId === "system";
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed",
                    isSystem
                      ? "bg-ivory-deep text-muted text-center italic"
                      : isMine
                        ? "bg-plum text-ivory ml-6"
                        : "bg-blush/75 text-plum mr-6"
                  )}
                >
                  {!isSystem && (
                    <p
                      className={cn(
                        "text-[10px] font-semibold mb-0.5",
                        isMine ? "text-coral" : "text-plum/70"
                      )}
                    >
                      {msg.senderName}
                    </p>
                  )}
                  <p>{msg.text}</p>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={sendMessage}
            className="border-t border-border-warm bg-ivory/50 p-3 flex items-center gap-2"
          >
            <input
              type="text"
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="Write a note..."
              className="flex-1 rounded-full border border-border-warm bg-white px-4 py-2 text-xs text-plum focus:outline-none focus:border-plum"
            />
            <button
              type="submit"
              disabled={sending || !chatText.trim()}
              aria-label="Send note"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-plum text-ivory hover:bg-midnight disabled:opacity-45"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </aside>
      </div>

      {/* Persistent Floating Draggable WebRTC Video Call (survives activity switches) */}
      {inCall && memberId && (
        <FloatingVideoCall
          roomCode={room.code}
          inviteToken={token}
          memberId={memberId}
          myName={room.members.find((m) => m.id === memberId)?.name || "You"}
          partnerName={room.members.find((m) => m.id !== memberId)?.name || "Your partner"}
          isInitiator={room.members[0]?.id === memberId}
          onEnd={() => setInCall(false)}
        />
      )}
    </div>
  );
}
