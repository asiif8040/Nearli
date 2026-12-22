"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch } from "@/lib/apiClient";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Heart, Lock, X, Users } from "lucide-react";
import type { ExperienceMode } from "@/data/catalog";

export interface ActiveRoomSession {
  code: string;
  inviteToken: string;
  memberId: string;
  memberName: string;
  city?: string;
  mode: ExperienceMode;
  memberCount: number;
}

interface RoomSessionContextValue {
  session: ActiveRoomSession | null;
  hydrated: boolean;
  isRoomReady: boolean;
  saveSession: (next: ActiveRoomSession) => void;
  clearSession: () => void;
  refreshSession: () => Promise<void>;
  openGateModal: (activityName?: string) => void;
  closeGateModal: () => void;
  getRoomHref: () => string;
}

const SESSION_KEY = "nearli_active_room_v1";

const RoomSessionContext = createContext<RoomSessionContextValue>({
  session: null,
  hydrated: false,
  isRoomReady: false,
  saveSession: () => {},
  clearSession: () => {},
  refreshSession: async () => {},
  openGateModal: () => {},
  closeGateModal: () => {},
  getRoomHref: () => "/start",
});

export function RoomSessionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [session, setSession] = useState<ActiveRoomSession | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Global Gate Modal state
  const [gateOpen, setGateOpen] = useState(false);
  const [gateActivity, setGateActivity] = useState<string | null>(null);
  const [joinMode, setJoinMode] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [joinToken, setJoinToken] = useState("");
  const [joinError, setJoinError] = useState<string | null>(null);

  const clearSession = useCallback(() => {
    setSession(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  const saveSession = useCallback((next: ActiveRoomSession) => {
    setSession(next);
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(next));
      sessionStorage.setItem(`nearli_member_${next.code}`, next.memberId);
    } catch {
      // ignore
    }
  }, []);

  const verifyWithServer = useCallback(
    async (current: ActiveRoomSession) => {
      try {
        const res = await apiFetch(
          `/api/rooms/${encodeURIComponent(current.code)}?token=${encodeURIComponent(
            current.inviteToken
          )}&memberId=${encodeURIComponent(current.memberId)}`,
          { cache: "no-store" }
        );
        if (res.status === 404 || res.status === 403 || res.status === 410) {
          clearSession();
          return;
        }
        if (!res.ok) return;
        const data = await res.json();
        const count = Array.isArray(data.room?.members) ? data.room.members.length : current.memberCount;
        const updated: ActiveRoomSession = {
          ...current,
          mode: data.room?.mode || current.mode,
          memberCount: count,
        };
        setSession(updated);
        try {
          localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
        } catch {
          // ignore
        }
      } catch {
        // transient network error: keep local session
      }
    },
    [clearSession]
  );

  // Hydrate from localStorage and verify server-side on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ActiveRoomSession;
        if (parsed?.code && parsed?.inviteToken && parsed?.memberId) {
          setSession(parsed);
          void verifyWithServer(parsed);
        }
      }
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, [verifyWithServer]);

  const refreshSession = useCallback(async () => {
    if (!session) return;
    await verifyWithServer(session);
  }, [session, verifyWithServer]);

  const openGateModal = useCallback((activityName?: string) => {
    setGateActivity(activityName || null);
    setJoinMode(false);
    setJoinError(null);
    setGateOpen(true);
  }, []);

  const closeGateModal = useCallback(() => {
    setGateOpen(false);
  }, []);

  const getRoomHref = useCallback(() => {
    if (!session) return "/start";
    return `/room/${session.code}?token=${encodeURIComponent(session.inviteToken)}`;
  }, [session]);

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = joinCode.trim().toUpperCase();
    const cleanToken = joinToken.trim();
    if (cleanCode.length < 4) {
      setJoinError("Enter the 6-character room code.");
      return;
    }
    setGateOpen(false);
    if (cleanToken) {
      router.push(`/room/${cleanCode}?token=${encodeURIComponent(cleanToken)}`);
    } else {
      router.push(`/room/${cleanCode}`);
    }
  };

  return (
    <RoomSessionContext.Provider
      value={{
        session,
        hydrated,
        isRoomReady: Boolean(session && session.memberCount >= 2),
        saveSession,
        clearSession,
        refreshSession,
        openGateModal,
        closeGateModal,
        getRoomHref,
      }}
    >
      {children}

      {/* Global "Good things are better together" Gate Modal */}
      <AnimatePresence>
        {gateOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-espresso/45 p-4 backdrop-blur-sm"
            onClick={closeGateModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-[28px] border border-sand bg-warm-ivory p-7 sm:p-8 shadow-2xl text-center space-y-5"
            >
              <button
                type="button"
                onClick={closeGateModal}
                aria-label="Close modal"
                className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-sand bg-pure-white text-muted-brown hover:text-espresso"
              >
                <X className="h-4 w-4" />
              </button>

              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5D5E5] text-[#C91670]"
              >
                <Heart className="h-7 w-7 fill-current" />
              </motion.div>

              <div className="space-y-2">
                {gateActivity && (
                  <p className="inline-flex items-center gap-1 rounded-full bg-pure-white border border-sand px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C91670]">
                    <Lock className="h-3 w-3" />
                    {gateActivity}
                  </p>
                )}
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-espresso">
                  Good things are better together.
                </h2>
                <p className="text-sm text-muted-brown leading-relaxed">
                  Create your private room and invite your favourite person to unlock this experience.
                </p>
              </div>

              {!joinMode ? (
                <div className="flex flex-col gap-2.5 pt-1">
                  <Link
                    href="/start"
                    onClick={closeGateModal}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C91670] px-6 py-3.5 text-sm font-semibold text-pure-white shadow-[0_12px_28px_-12px_rgba(201,22,112,0.75)] transition hover:bg-[#A6115B]"
                  >
                    <span>Create Private Room</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setJoinMode(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-espresso/25 bg-pure-white px-6 py-3 text-sm font-semibold text-espresso transition hover:border-espresso"
                  >
                    <Users className="h-4 w-4 text-[#C91670]" />
                    <span>Join Existing Room</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleJoinSubmit} className="space-y-2.5 text-left pt-1">
                  <input
                    type="text"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    placeholder="Room Code (e.g., AB12CD)"
                    maxLength={8}
                    className="w-full rounded-xl border border-sand bg-pure-white px-4 py-2.5 text-sm uppercase tracking-widest text-espresso focus:outline-none focus:border-[#C91670]"
                  />
                  <input
                    type="text"
                    value={joinToken}
                    onChange={(e) => setJoinToken(e.target.value)}
                    placeholder="Invite Token (optional if in link)"
                    className="w-full rounded-xl border border-sand bg-pure-white px-4 py-2.5 text-xs text-espresso focus:outline-none focus:border-[#C91670]"
                  />
                  {joinError && <p className="text-xs text-[#C91670]">{joinError}</p>}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setJoinMode(false)}
                      className="flex-1 rounded-full border border-sand bg-pure-white py-2.5 text-xs font-semibold text-espresso"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex-1 rounded-full bg-[#C91670] py-2.5 text-xs font-semibold text-pure-white hover:bg-[#A6115B]"
                    >
                      Join Room
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </RoomSessionContext.Provider>
  );
}

export function useRoomSession() {
  return useContext(RoomSessionContext);
}
