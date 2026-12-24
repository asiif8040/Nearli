"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  CameraOff,
  Check,
  Copy,
  Heart,
  Loader2,
  Lock,
  MapPin,
  Mic,
  MicOff,
  Share2,
  Sparkles,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ExperienceMode } from "@/data/catalog";
import { useRoomSession } from "./RoomSessionContext";
import {
  apiFetch,
  createRequestId,
  describeApiError,
  ensureBackendReady,
  parseApiJson,
} from "@/lib/apiClient";
import { buildInviteUrl, parseInviteInput } from "@/lib/inviteUrl";

interface EmailInviteStatus {
  attempted: boolean;
  delivered: boolean;
  sandboxed: boolean;
  recipient?: string;
  error?: string;
}

interface CreatedRoomInfo {
  code: string;
  inviteToken: string;
  inviteUrl: string;
  memberId: string;
  mode: ExperienceMode;
  emailInvite?: EmailInviteStatus;
}

export function StartRoomClient({
  defaultMode = "couple",
}: {
  defaultMode?: ExperienceMode;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const { saveSession } = useRoomSession();

  const [tab, setTab] = useState<"create" | "join">(
    searchParams.get("tab") === "join" ? "join" : "create"
  );
  const [mode, setMode] = useState<ExperienceMode>(defaultMode);
  const [displayName, setDisplayName] = useState("");
  const [city, setCity] = useState("");
  const [email, setEmail] = useState("");

  // Optional camera & mic preview (never required)
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [camOn, setCamOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [mediaNotice, setMediaNotice] = useState<string | null>(null);

  // Join existing room fields
  const [joinCode, setJoinCode] = useState("");
  const [joinToken, setJoinToken] = useState("");

  // Post-creation invitation screen (shown ONLY after backend confirms creation)
  const [createdRoom, setCreatedRoom] = useState<CreatedRoomInfo | null>(null);
  const [copied, setCopied] = useState(false);

  const [loading, setLoading] = useState(false);
  const [retryingEmail, setRetryingEmail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stopPreview = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  useEffect(() => {
    return () => stopPreview();
  }, []);

  const toggleCamera = async () => {
    setMediaNotice(null);
    if (camOn) {
      stopPreview();
      setCamOn(false);
      setMicOn(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: micOn,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCamOn(true);
    } catch {
      setMediaNotice(
        "Camera permission unavailable — you can still create and enjoy your room with cameras off."
      );
      setCamOn(false);
    }
  };

  const toggleMic = () => {
    setMicOn((prev) => {
      const next = !prev;
      if (streamRef.current) {
        streamRef.current.getAudioTracks().forEach((t) => {
          t.enabled = next;
        });
      }
      return next;
    });
  };

  const [backendState, setBackendState] = useState<"waking" | "ready" | "degraded">("waking");
  const [loadingStage, setLoadingStage] = useState<"waking" | "creating" | null>(null);
  const createInFlightRef = useRef(false);

  // Warm up the Render backend while the user is on /start so cold-start latency doesn't block room creation
  useEffect(() => {
    const controller = new AbortController();
    void ensureBackendReady({ signal: controller.signal, maxWaitMs: 55000 }).then((res) => {
      if (controller.signal.aborted) return;
      setBackendState(res.ready ? "ready" : "degraded");
    });
    return () => controller.abort();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || createInFlightRef.current) return;
    const cleanPartnerEmail = email.trim();
    if (cleanPartnerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanPartnerEmail)) {
      setError("Please enter a valid partner email address (or leave it blank).");
      return;
    }
    createInFlightRef.current = true;
    setLoading(true);
    setError(null);
    const requestId = createRequestId();

    try {
      if (backendState !== "ready") {
        setLoadingStage("waking");
        const wake = await ensureBackendReady({ maxWaitMs: 55000 });
        if (!wake.ready) {
          setBackendState("degraded");
          if (wake.reason === "offline") {
            setError(`You appear to be offline. Please check your internet connection and try again. (${requestId})`);
          } else if (wake.reason === "db_unavailable") {
            setError(`The NEARLI database is temporarily unavailable. Please try again in a moment. (${requestId})`);
          } else {
            setError(
              `The NEARLI server is taking longer than usual to wake up. Please click Create again in a few seconds. (${requestId})`
            );
          }
          return;
        }
        setBackendState("ready");
      }

      setLoadingStage("creating");
      const res = await apiFetch("/api/rooms", {
        method: "POST",
        timeoutMs: 25000,
        body: JSON.stringify({
          mode,
          displayName,
          city,
          ...(cleanPartnerEmail ? { partnerEmail: cleanPartnerEmail } : {}),
        }),
      });

      const { data } = await parseApiJson<{
        error?: string;
        room?: { code?: string };
        inviteToken?: string;
        memberId?: string;
        emailInvite?: EmailInviteStatus;
      }>(res);

      if (!res.ok) {
        if (res.status === 502 || res.status === 503 || res.status === 504) {
          setBackendState("degraded");
        }
        console.error("[NEARLI] Room creation failed", {
          requestId,
          status: res.status,
          error: data?.error,
        });
        setError(describeApiError(res.status, data?.error, requestId));
        return;
      }

      if (!data?.room?.code || !data.inviteToken || !data.memberId) {
        console.error("[NEARLI] Invalid room creation response", { requestId, status: res.status });
        setError(`Invalid server response while creating your room. (${requestId})`);
        return;
      }

      const code: string = data.room.code;
      const inviteToken: string = data.inviteToken;
      const memberId: string = data.memberId;
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const inviteUrl = buildInviteUrl(origin, code, inviteToken);

      saveSession({
        code,
        inviteToken,
        memberId,
        memberName: displayName.trim() || "Host",
        city: city.trim() || undefined,
        mode,
        memberCount: 1,
      });

      stopPreview();
      setCreatedRoom({
        code,
        inviteToken,
        inviteUrl,
        memberId,
        mode,
        emailInvite: data.emailInvite,
      });
    } catch (err) {
      setBackendState("degraded");
      const isOffline = typeof navigator !== "undefined" && navigator.onLine === false;
      console.error("[NEARLI] Room creation network failure", {
        requestId,
        message: err instanceof Error ? err.message : "unknown",
      });
      setError(
        isOffline
          ? `You appear to be offline. Please check your connection and try again. (${requestId})`
          : `Could not reach the NEARLI server. It may still be waking up — please wait a moment and click Create again. (${requestId})`
      );
    } finally {
      createInFlightRef.current = false;
      setLoadingStage(null);
      setLoading(false);
    }
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInviteInput(joinCode, joinToken);
    if (parsed.code.length < 4 || /^HTTPS?$/i.test(parsed.code)) {
      setError("Please enter a valid 6-character room code or paste the full invite link.");
      return;
    }
    if (!parsed.token) {
      setError("Please include the invite token or paste the full invitation link.");
      return;
    }
    setError(null);
    router.push(`/room/${parsed.code}?token=${encodeURIComponent(parsed.token)}`);
  };

  const handleRetryInviteEmail = async () => {
    if (!createdRoom?.emailInvite?.recipient || retryingEmail) return;
    setRetryingEmail(true);
    try {
      const res = await apiFetch(`/api/rooms/${encodeURIComponent(createdRoom.code)}/invite-email`, {
        method: "POST",
        body: JSON.stringify({
          token: createdRoom.inviteToken,
          memberId: createdRoom.memberId,
          recipientEmail: createdRoom.emailInvite.recipient,
        }),
      });
      const { data } = await parseApiJson<{
        delivered?: boolean;
        sandboxed?: boolean;
        recipient?: string;
        error?: string;
      }>(res);
      setCreatedRoom((prev) =>
        prev
          ? {
              ...prev,
              emailInvite: {
                attempted: true,
                delivered: Boolean(res.ok && data?.delivered),
                sandboxed: Boolean(res.ok && data?.sandboxed),
                recipient: prev.emailInvite?.recipient,
                error: res.ok
                  ? undefined
                  : data?.error || "Could not deliver invitation email. Share the link below.",
              },
            }
          : prev
      );
    } catch {
      setCreatedRoom((prev) =>
        prev
          ? {
              ...prev,
              emailInvite: {
                attempted: true,
                delivered: false,
                sandboxed: false,
                recipient: prev.emailInvite?.recipient,
                error: "Network error while retrying invitation email.",
              },
            }
          : prev
      );
    } finally {
      setRetryingEmail(false);
    }
  };

  const handleCopyInvite = async () => {
    if (!createdRoom) return;
    try {
      await navigator.clipboard.writeText(createdRoom.inviteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleShareInvite = async () => {
    if (!createdRoom) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join my private NEARLI room",
          text: "Come join our private space on NEARLI so we can play, draw, and hang out together.",
          url: createdRoom.inviteUrl,
        });
        return;
      } catch {
        // fallback to copy
      }
    }
    void handleCopyInvite();
  };

  const initials = (displayName.trim() || "Y")
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
      {/* =================================================
          LEFT SIDE — PORTRAIT TWO-FRAME LIVE ROOM PREVIEW
          ================================================= */}
      <motion.div
        initial={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="lg:col-span-6 relative rounded-[32px] border border-sand bg-[#EFE7DC]/70 p-6 sm:p-8 flex flex-col justify-between gap-6 overflow-hidden"
      >
        {/* Top Labels */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#756356]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C91670] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#C91670]" />
            </span>
            <span>Private Room Preview</span>
          </div>
          <span className="rounded-full border border-sand bg-pure-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#302823]">
            Just 2 people
          </span>
        </div>

        {/* Two Tall Portrait Frames + Animated Connector */}
        <div className="relative grid grid-cols-2 gap-4 sm:gap-5 items-stretch flex-1">
          {/* Connecting heart pulse centered between the two portrait frames */}
          <div
            className="pointer-events-none hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex-col items-center gap-1"
            aria-hidden="true"
          >
            <motion.div
              animate={prefersReducedMotion ? undefined : { scale: [1, 1.12, 1] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E98AB8]/60 bg-pure-white text-[#C91670] shadow-md"
            >
              <Heart className="h-4 w-4 fill-current" />
            </motion.div>
          </div>

          {/* Frame 1 — You */}
          <div className="relative aspect-[3/4] rounded-[24px] border border-sand bg-gradient-to-b from-[#FFFDF9] to-[#F5E7EC] overflow-hidden flex flex-col justify-between p-3.5 sm:p-4 shadow-xs">
            {camOn ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="absolute inset-0 h-full w-full object-cover scale-x-[-1]"
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center gap-3">
                <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-[#C91670]/12 border border-[#C91670]/25 text-[#C91670] font-display text-2xl sm:text-3xl font-semibold">
                  {initials}
                </div>
                <span className="text-[11px] text-[#756356]">Camera off</span>
              </div>
            )}

            <div className="relative z-10 flex items-end justify-between gap-2">
              <div
                className={cn(
                  "rounded-xl px-2.5 py-1.5 backdrop-blur-sm max-w-[65%]",
                  camOn ? "bg-[#302823]/65 text-white" : "bg-pure-white/90 text-[#302823] border border-sand/70"
                )}
              >
                <p className="text-xs font-semibold truncate">{displayName.trim() || "You"}</p>
                {city.trim() && (
                  <p
                    className={cn(
                      "text-[10px] flex items-center gap-0.5 truncate",
                      camOn ? "text-white/80" : "text-[#756356]"
                    )}
                  >
                    <MapPin className="h-2.5 w-2.5 shrink-0" />
                    {city.trim()}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={toggleMic}
                  aria-label={micOn ? "Mute microphone" : "Enable microphone"}
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-full border transition",
                    micOn
                      ? "bg-[#C91670] text-white border-[#C91670]"
                      : "bg-pure-white text-[#302823] border-sand hover:border-[#C91670]"
                  )}
                >
                  {micOn ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={toggleCamera}
                  aria-label={camOn ? "Turn off camera" : "Turn on camera"}
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-full border transition",
                    camOn
                      ? "bg-[#C91670] text-white border-[#C91670]"
                      : "bg-pure-white text-[#302823] border-sand hover:border-[#C91670]"
                  )}
                >
                  {camOn ? <Camera className="h-3.5 w-3.5" /> : <CameraOff className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Frame 2 — Partner / Friend */}
          <div className="relative aspect-[3/4] rounded-[24px] border border-dashed border-[#E98AB8] bg-gradient-to-b from-[#FAF7F2] to-[#EFE8F4] flex flex-col items-center justify-center p-4 text-center gap-3">
            <motion.div
              animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-pure-white border border-sand text-[#C91670] shadow-xs"
            >
              {mode === "couple" ? (
                <Heart className="h-6 w-6 fill-current opacity-85" />
              ) : (
                <Users className="h-6 w-6" />
              )}
            </motion.div>
            <div className="space-y-1">
              <p className="font-display text-sm sm:text-base font-semibold text-[#302823]">
                {mode === "couple" ? "Your partner" : "Your friend"}
              </p>
              <p className="text-[11px] text-[#756356] leading-snug max-w-[140px]">
                Joins here with your invite link
              </p>
            </div>
          </div>
        </div>

        {/* Footer note */}
        {mediaNotice ? (
          <p className="rounded-xl bg-pure-white/90 border border-sand px-3.5 py-2 text-[11px] text-[#756356]">
            {mediaNotice}
          </p>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#756356]">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-[#C91670]" />
              Camera &amp; mic are optional
            </span>
            <span>Private · Encrypted link · 24h expiry</span>
          </div>
        )}
      </motion.div>

      {/* =================================================
          RIGHT SIDE — SETUP FORM OR INVITE-READY VIEW
          ================================================= */}
      <motion.div
        initial={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="lg:col-span-6 rounded-[32px] border border-sand bg-pure-white p-6 sm:p-10 shadow-[0_24px_60px_-32px_rgba(48,40,35,0.2)] flex flex-col justify-center"
      >
        <AnimatePresence mode="wait">
          {createdRoom ? (
            <motion.div
              key="created"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-[#F5D5E5]/75 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C91670]">
                <Sparkles className="h-3.5 w-3.5" />
                Room Created · Waiting for Partner
              </div>

              <div className="space-y-2">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#302823]">
                  Invite your favourite person.
                </h2>
                <p className="text-sm text-[#756356] leading-relaxed">
                  Share this private invitation link. Once they join, every game, date wheel, art tool, and memory studio unlocks automatically.
                </p>
              </div>

              <div className="rounded-2xl border border-sand bg-[#F7F3ED] p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#756356]">
                    Room Code
                  </p>
                  <p className="font-mono text-2xl font-bold tracking-[0.22em] text-[#302823]">
                    {createdRoom.code}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyInvite}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-pure-white px-4 py-2 text-xs font-semibold text-[#302823] hover:border-[#C91670]"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-[#C91670]" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy Link"}
                  </button>
                  <button
                    type="button"
                    onClick={handleShareInvite}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-sand bg-pure-white text-[#302823] hover:border-[#C91670]"
                    aria-label="Share invite link"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {createdRoom.emailInvite?.attempted && (
                <div
                  role="status"
                  className={cn(
                    "rounded-2xl border px-4 py-3 text-xs leading-relaxed flex flex-wrap items-center justify-between gap-2",
                    createdRoom.emailInvite.delivered
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : createdRoom.emailInvite.sandboxed
                        ? "border-amber-200 bg-amber-50 text-amber-900"
                        : "border-[#C91670]/35 bg-[#F5D5E5]/55 text-[#302823]"
                  )}
                >
                  <span>
                    {createdRoom.emailInvite.delivered
                      ? `Invitation email sent to ${createdRoom.emailInvite.recipient}.`
                      : createdRoom.emailInvite.sandboxed
                        ? `Sandbox mode: invitation email validated for ${createdRoom.emailInvite.recipient} (not delivered in sandbox mode).`
                        : createdRoom.emailInvite.error ||
                          "Invitation email could not be delivered. You can share the invite link directly."}
                  </span>
                  {!createdRoom.emailInvite.delivered && !createdRoom.emailInvite.sandboxed && (
                    <button
                      type="button"
                      disabled={retryingEmail}
                      onClick={() => void handleRetryInviteEmail()}
                      className="rounded-full border border-[#302823]/20 bg-pure-white px-3 py-1 text-[11px] font-semibold text-[#302823] hover:border-[#C91670] disabled:opacity-50"
                    >
                      {retryingEmail ? "Retrying…" : "Retry Email"}
                    </button>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  router.push(
                    `/room/${createdRoom.code}?token=${encodeURIComponent(
                      createdRoom.inviteToken
                    )}`
                  )
                }
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#C91670] px-8 py-4 text-sm font-semibold text-pure-white shadow-[0_14px_30px_-14px_rgba(201,22,112,0.75)] transition hover:-translate-y-0.5 hover:bg-[#A6115B]"
              >
                <span>Enter Our Private Room</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              {/* Create / Join Pill Switcher */}
              <div className="inline-flex rounded-full border border-sand bg-[#F7F3ED] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setTab("create");
                    setError(null);
                  }}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-semibold transition",
                    tab === "create"
                      ? "bg-[#C91670] text-pure-white shadow-xs"
                      : "text-[#756356] hover:text-[#302823]"
                  )}
                >
                  Create Private Room
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab("join");
                    setError(null);
                  }}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-semibold transition",
                    tab === "join"
                      ? "bg-[#C91670] text-pure-white shadow-xs"
                      : "text-[#756356] hover:text-[#302823]"
                  )}
                >
                  Join Existing Room
                </button>
              </div>

              {tab === "create" ? (
                <form onSubmit={handleCreate} className="space-y-5">
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#302823]">
                    Who are we making this space for?
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setMode("couple")}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border p-4 text-left transition-all",
                        mode === "couple"
                          ? "border-[#C91670] bg-[#F5D5E5]/45 ring-1 ring-[#C91670] shadow-xs"
                          : "border-sand bg-[#F7F3ED]/60 hover:bg-[#F7F3ED]"
                      )}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5D5E5] text-[#C91670]">
                        <Heart className="h-5 w-5 fill-current" />
                      </span>
                      <span>
                        <span className="block font-display text-base font-semibold text-[#302823]">
                          My Partner
                        </span>
                        <span className="block text-[11px] text-[#756356]">Couple Mode</span>
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMode("friends")}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border p-4 text-left transition-all",
                        mode === "friends"
                          ? "border-[#29C8D6] bg-[#E9F9FB] ring-1 ring-[#29C8D6] shadow-xs"
                          : "border-sand bg-[#F7F3ED]/60 hover:bg-[#F7F3ED]"
                      )}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E9F9FB] text-[#1A97A3]">
                        <Users className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="block font-display text-base font-semibold text-[#302823]">
                          A Friend
                        </span>
                        <span className="block text-[11px] text-[#756356]">Friends Mode</span>
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label htmlFor="start-name" className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#756356]">
                        Your name
                      </label>
                      <input
                        id="start-name"
                        type="text"
                        maxLength={28}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder={mode === "couple" ? "e.g., Maya" : "e.g., Sam"}
                        className="w-full rounded-2xl border border-sand bg-[#F7F3ED]/60 px-4 py-3 text-sm text-[#302823] transition focus:outline-none focus:border-[#C91670] focus:bg-pure-white"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="start-city" className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#756356]">
                        City (optional)
                      </label>
                      <input
                        id="start-city"
                        type="text"
                        maxLength={32}
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g., Mumbai"
                        className="w-full rounded-2xl border border-sand bg-[#F7F3ED]/60 px-4 py-3 text-sm text-[#302823] transition focus:outline-none focus:border-[#C91670] focus:bg-pure-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="start-email" className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#756356]">
                      Email (optional)
                    </label>
                    <input
                      id="start-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-2xl border border-sand bg-[#F7F3ED]/60 px-4 py-3 text-sm text-[#302823] transition focus:outline-none focus:border-[#C91670] focus:bg-pure-white"
                    />
                  </div>

                  {error && (
                    <div className="rounded-2xl border border-[#C91670]/40 bg-[#F5D5E5]/60 px-4 py-3 text-xs font-medium text-[#302823]">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#C91670] px-8 py-4 text-sm font-semibold text-pure-white shadow-[0_14px_30px_-14px_rgba(201,22,112,0.75)] transition hover:-translate-y-0.5 hover:bg-[#A6115B] active:scale-[0.99] disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>
                          {loadingStage === "waking"
                            ? "Waking up server…"
                            : "Creating Private Room…"}
                        </span>
                      </>
                    ) : (
                      <>
                        <span>Create Our Private Room</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleJoin} className="space-y-5">
                  <div className="space-y-1.5">
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#302823]">
                      Join your person.
                    </h2>
                    <p className="text-sm text-[#756356]">
                      Enter the 6-character room code shared with you to step right inside.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <input
                      type="text"
                      value={joinCode}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val.includes("/room/") || /^https?:/i.test(val.trim())) {
                          const parsed = parseInviteInput(val, joinToken);
                          if (parsed.code) setJoinCode(parsed.code);
                          if (parsed.token) setJoinToken(parsed.token);
                        } else {
                          setJoinCode(val.toUpperCase());
                        }
                      }}
                      placeholder="Room Code (e.g., AB12CD) or paste full invite link"
                      maxLength={300}
                      className="w-full rounded-2xl border border-sand bg-[#F7F3ED]/60 px-4 py-3 text-sm tracking-[0.08em] text-[#302823] focus:outline-none focus:border-[#C91670] focus:bg-pure-white"
                    />
                    <input
                      type="text"
                      value={joinToken}
                      onChange={(e) => setJoinToken(e.target.value)}
                      placeholder="Invite token"
                      className="w-full rounded-2xl border border-sand bg-[#F7F3ED]/60 px-4 py-3 text-xs text-[#302823] focus:outline-none focus:border-[#C91670] focus:bg-pure-white"
                    />
                  </div>

                  {error && (
                    <div className="rounded-2xl border border-[#C91670]/40 bg-[#F5D5E5]/60 px-4 py-3 text-xs font-medium text-[#302823]">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#C91670] px-8 py-4 text-sm font-semibold text-pure-white shadow-[0_14px_30px_-14px_rgba(201,22,112,0.75)] transition hover:-translate-y-0.5 hover:bg-[#A6115B]"
                  >
                    <span>Join Private Room</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
