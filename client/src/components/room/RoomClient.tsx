"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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
  MoreVertical,
  LogOut,
  Power,
  Palette,
  BookOpen,
  Compass,
  MessageCircle,
} from "lucide-react";
import { GAMES_CATALOG, type ExperienceMode } from "@/data/catalog";
import { cn } from "@/lib/utils";
import { GamePlayerClient } from "@/components/games/GamePlayerClient";
import { FloatingVideoCall } from "./FloatingVideoCall";
import { useRoomSession } from "./RoomSessionContext";
import { apiBeacon, apiFetch } from "@/lib/apiClient";
import { getRoomSocket } from "@/lib/socketClient";

interface Member {
  id: string;
  name: string;
  city?: string;
  joinedAt: number;
  lastSeenAt: number;
  presence?: "online" | "reconnecting" | "offline";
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
  status?: "waiting" | "active" | "ended";
  ownerId?: string | null;
  ended?: boolean;
  members: Member[];
  messages: Message[];
  activeActivity: string;
  capacity: number;
}

export function RoomClient({
  code,
  token: initialToken,
}: {
  code: string;
  token: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = initialToken || searchParams?.get("token") || "";
  const { saveSession, clearSession } = useRoomSession();
  const [room, setRoom] = useState<RoomState | null>(null);
  const [memberId, setMemberId] = useState<string | null>(null);
  const [joinName, setJoinName] = useState("");
  const [needsJoin, setNeedsJoin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [disconnected, setDisconnected] = useState(false);
  const [rejoining, setRejoining] = useState(false);
  const [roomEnded, setRoomEnded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);
  const [ending, setEnding] = useState(false);
  const [copied, setCopied] = useState(false);
  const [chatText, setChatText] = useState("");
  const [sending, setSending] = useState(false);
  const [inCall, setInCall] = useState(false);

  const storageKey = `nearli_member_${code.toUpperCase()}`;

  const roomRef = useRef<RoomState | null>(null);
  const memberIdRef = useRef<string | null>(null);
  roomRef.current = room;
  memberIdRef.current = memberId;

  const fetchRoom = useCallback(async () => {
    let storedMember: string | null = memberIdRef.current;
    if (!storedMember) {
      try {
        storedMember = sessionStorage.getItem(storageKey) || localStorage.getItem(storageKey);
      } catch {
        // ignore
      }
    }

    try {
      const qs = new URLSearchParams({ token });
      if (storedMember) qs.set("memberId", storedMember);
      const res = await apiFetch(
        `/api/rooms/${encodeURIComponent(code)}?${qs.toString()}`,
        { cache: "no-store" }
      );
      const rawText = await res.text();
      let data: { error?: string; ended?: boolean; room?: RoomState } = {};
      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = {};
        }
      }
      if (res.status === 410 || data.ended || data.room?.ended) {
        setInCall(false);
        clearSession();
        setRoomEnded(true);
        setDisconnected(false);
        setLoading(false);
        return;
      }
      if (res.status === 429 || res.status >= 500) {
        if (roomRef.current) {
          setDisconnected(true);
        } else {
          setError(
            res.status === 429
              ? "Server is busy right now. Please wait a moment and try again."
              : data.error || "Temporary server issue while opening this room."
          );
        }
        setLoading(false);
        return;
      }
      if (!res.ok) {
        setError(data.error || "Unable to open this room.");
        setLoading(false);
        return;
      }
      if (!data.room) {
        if (roomRef.current) {
          setDisconnected(true);
        } else {
          setError("Invalid room response from server.");
        }
        setLoading(false);
        return;
      }
      setRoom(data.room);
      setError(null);
      setDisconnected(false);

      if (storedMember && data.room.members.some((m: Member) => m.id === storedMember)) {
        const me = data.room.members.find((m: Member) => m.id === storedMember);
        try {
          sessionStorage.setItem(storageKey, storedMember);
          localStorage.setItem(storageKey, storedMember);
        } catch {
          // ignore
        }
        setMemberId(storedMember);
        setNeedsJoin(false);
        saveSession({
          code: data.room.code,
          inviteToken: token,
          memberId: storedMember,
          memberName: me?.name || "Member",
          city: me?.city,
          mode: data.room.mode,
          memberCount: data.room.members.length,
        });
      } else {
        setNeedsJoin(true);
      }
      setLoading(false);
    } catch {
      if (roomRef.current) {
        setDisconnected(true);
      } else {
        setError("Connection error while checking this room.");
      }
      setLoading(false);
    }
  }, [code, token, storageKey, saveSession, clearSession]);

  // Send immediate offline beacon when tab closes so partner sees Offline right away
  useEffect(() => {
    if (!memberId) return;
    const onPageHide = () => {
      apiBeacon(`/api/rooms/${encodeURIComponent(code)}/heartbeat`, {
        token,
        memberId,
        offline: true,
      });
    };
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, [code, token, memberId]);

  const isOwner = Boolean(room && memberId && (room.ownerId ? room.ownerId === memberId : room.members[0]?.id === memberId));

  const handleLeaveRoom = async () => {
    setMenuOpen(false);
    setInCall(false);
    if (memberId) {
      await apiFetch(`/api/rooms/${encodeURIComponent(code)}/heartbeat`, {
        method: "POST",
        body: JSON.stringify({ token, memberId, offline: true }),
      }).catch(() => {});
    }
    router.push("/");
  };

  const handleRejoin = async () => {
    setRejoining(true);
    await fetchRoom();
    setRejoining(false);
  };

  const handleConfirmEndRoom = async () => {
    if (!room || !memberId || ending) return;
    setEnding(true);
    try {
      const res = await apiFetch(`/api/rooms/${encodeURIComponent(room.code)}/end`, {
        method: "POST",
        body: JSON.stringify({ token, memberId }),
      });
      if (res.ok || res.status === 410) {
        setConfirmEndOpen(false);
        setMenuOpen(false);
        setInCall(false);
        clearSession();
        setRoomEnded(true);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Only the room creator can end this room.");
      }
    } catch {
      setError("Network error while ending the room.");
    } finally {
      setEnding(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setError("Missing invitation token. Please open the full invite link.");
      setLoading(false);
      return;
    }
    fetchRoom();
  }, [fetchRoom, token]);

  // Real-time Socket.IO sync + gentle heartbeat poll
  useEffect(() => {
    if (!memberId || error || roomEnded) return;
    const socket = getRoomSocket({ roomCode: code, token, memberId });

    const onUpdated = (payload: { room?: RoomState }) => {
      if (payload?.room) {
        setRoom(payload.room);
        setDisconnected(false);
      }
    };

    const onEnded = () => {
      setInCall(false);
      clearSession();
      setRoomEnded(true);
    };

    socket.on("room:updated", onUpdated);
    socket.on("room:ended", onEnded);

    const id = window.setInterval(fetchRoom, 8000);
    return () => {
      socket.off("room:updated", onUpdated);
      socket.off("room:ended", onEnded);
      window.clearInterval(id);
    };
  }, [code, token, memberId, error, roomEnded, fetchRoom, clearSession]);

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
      const res = await apiFetch(`/api/rooms/${encodeURIComponent(code)}/join`, {
        method: "POST",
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
        localStorage.setItem(storageKey, data.memberId);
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
      const res = await apiFetch(`/api/rooms/${encodeURIComponent(code)}/state`, {
        method: "POST",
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
    const res = await apiFetch(`/api/rooms/${encodeURIComponent(code)}/state`, {
      method: "POST",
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

  if (roomEnded) {
    return (
      <div className="mx-auto max-w-lg rounded-[32px] border border-sand bg-pure-white p-8 sm:p-10 text-center shadow-editorial space-y-5">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5D5E5] text-[#C91670]">
          <Heart className="h-7 w-7 fill-current" />
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-espresso">
          Your room has closed, but your memories stay with you. ❤️
        </h2>
        <p className="text-sm text-muted-brown leading-relaxed">
          This little world has come to an end for now. Your saved artwork, photos, and scrapbook entries remain safely stored on your device.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
          <Link
            href="/start"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#C91670] px-6 py-3 text-sm font-semibold text-pure-white hover:bg-[#A6115B]"
          >
            <span>Create New Room</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-sand bg-warm-ivory px-6 py-3 text-sm font-semibold text-espresso hover:border-espresso"
          >
            Return Home
          </Link>
        </div>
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
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
            {room.members.map((m) => {
              const p = m.presence || "online";
              return (
                <span key={m.id} className="inline-flex items-center gap-1.5">
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      p === "online" && "bg-emerald-500",
                      p === "reconnecting" && "bg-amber-500 animate-pulse",
                      p === "offline" && "bg-stone-400"
                    )}
                  />
                  <span className="font-medium text-espresso">{m.name}</span>
                  <span className="text-[10px] capitalize text-muted-brown">
                    ({p === "reconnecting" ? "Reconnecting..." : p})
                  </span>
                </span>
              );
            })}
          </div>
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
            <span>{copied ? "Invite link copied!" : "Copy Invite Link"}</span>
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(
              `Join our private NEARLI room: ${getInviteUrl()}`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={shareInvite}
            className="inline-flex items-center gap-1.5 rounded-full bg-plum px-4 py-2 text-xs font-semibold text-ivory hover:bg-midnight"
          >
            <Share2 className="h-3.5 w-3.5 text-coral" />
            <span>Share</span>
          </button>

          {/* Room Settings Menu (Leave vs End Room) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Room settings"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-sand bg-warm-ivory text-espresso hover:border-[#C91670]"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-11 z-40 w-48 rounded-2xl border border-sand bg-pure-white p-1.5 shadow-xl space-y-1">
                <button
                  type="button"
                  onClick={handleLeaveRoom}
                  className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-espresso hover:bg-warm-ivory"
                >
                  <LogOut className="h-3.5 w-3.5 text-muted-brown" />
                  <span>Leave Room</span>
                </button>
                {isOwner && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setConfirmEndOpen(true);
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Power className="h-3.5 w-3.5" />
                    <span>End Room</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* End Private Room Confirmation Modal */}
      {confirmEndOpen && (
        <div
          onClick={() => setConfirmEndOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-espresso/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-sand bg-warm-ivory p-7 text-center space-y-4 shadow-2xl"
          >
            <h3 className="font-display text-2xl font-semibold text-espresso">
              End your little world?
            </h3>
            <p className="text-sm text-muted-brown leading-relaxed">
              Are you sure you want to end this private room? Both participants will be disconnected and ongoing activities will stop.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmEndOpen(false)}
                className="flex-1 rounded-full border border-sand bg-pure-white py-2.5 text-xs font-semibold text-espresso hover:border-espresso"
              >
                Keep Room Open
              </button>
              <button
                type="button"
                disabled={ending}
                onClick={() => void handleConfirmEndRoom()}
                className="flex-1 rounded-full bg-red-600 py-2.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {ending ? "Ending…" : "End Room"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Disconnection / Rejoin Recovery Overlay */}
      {disconnected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-espresso/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-sand bg-warm-ivory p-7 text-center space-y-4 shadow-2xl">
            <h3 className="font-display text-2xl font-semibold text-espresso">
              Looks like the connection slipped away.
            </h3>
            <p className="text-sm text-muted-brown">
              Don&apos;t worry, your little world is still here.
            </p>
            <button
              type="button"
              disabled={rejoining}
              onClick={() => void handleRejoin()}
              className="w-full rounded-full bg-[#C91670] py-3 text-sm font-semibold text-pure-white hover:bg-[#A6115B] disabled:opacity-60"
            >
              {rejoining ? "Reconnecting..." : "Rejoin Room"}
            </button>
          </div>
        </div>
      )}

      {/* Room Lobby Banner: Waiting vs Together */}
      {room.members.length < 2 ? (
        <div className="rounded-[28px] border border-[#E98AB8]/70 bg-gradient-to-r from-[#FFFDF9] via-[#FBF0F5] to-[#F7F3ED] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C91670] text-pure-white font-display text-lg font-bold">
              {room.members[0]?.name.slice(0, 1).toUpperCase()}
            </div>
            <div className="h-[1px] w-8 border-t-2 border-dashed border-[#C91670]/50" />
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-dashed border-[#E98AB8] bg-pure-white text-[#C91670] animate-pulse">
              <Heart className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-base font-semibold text-espresso">
                Waiting for your person...
              </p>
              <p className="text-xs text-muted-brown">
                Share the invite link or send via WhatsApp so they can join your slot.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/75 px-5 py-3 flex items-center justify-between text-xs font-semibold text-emerald-900">
          <span>You&apos;re together now. Let the fun begin! ❤️</span>
          <span className="font-mono text-[11px] text-emerald-700">Room {room.code} Active</span>
        </div>
      )}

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
              {/* Studio & Experience Shortcuts (Same Room, Zero Re-creation) */}
              <div className="pt-3 border-t border-sand/70 space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-brown">
                  Studios &amp; Experiences (Same Room)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <Link
                    href="/art-studio"
                    className="flex items-center gap-2.5 rounded-2xl border border-sand bg-warm-ivory/70 p-3.5 hover:border-[#C91670] transition"
                  >
                    <Palette className="h-4 w-4 text-[#C91670]" />
                    <div>
                      <p className="text-xs font-semibold text-espresso">Art Studio</p>
                      <p className="text-[10px] text-muted-brown">Colour &amp; doodle</p>
                    </div>
                  </Link>
                  <Link
                    href="/memories"
                    className="flex items-center gap-2.5 rounded-2xl border border-sand bg-warm-ivory/70 p-3.5 hover:border-[#C91670] transition"
                  >
                    <BookOpen className="h-4 w-4 text-[#C91670]" />
                    <div>
                      <p className="text-xs font-semibold text-espresso">Memories</p>
                      <p className="text-[10px] text-muted-brown">Scrapbook &amp; booth</p>
                    </div>
                  </Link>
                  <Link
                    href="/virtual-dates"
                    className="flex items-center gap-2.5 rounded-2xl border border-sand bg-warm-ivory/70 p-3.5 hover:border-[#C91670] transition"
                  >
                    <Compass className="h-4 w-4 text-[#C91670]" />
                    <div>
                      <p className="text-xs font-semibold text-espresso">Virtual Dates</p>
                      <p className="text-[10px] text-muted-brown">Date ideas &amp; wheel</p>
                    </div>
                  </Link>
                </div>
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
