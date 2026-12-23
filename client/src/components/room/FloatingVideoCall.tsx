"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Minimize2,
  Maximize2,
  SwitchCamera,
  GripHorizontal,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/apiClient";
import { getRoomSocket } from "@/lib/socketClient";

type CallStatus =
  | "requesting"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected"
  | "error";

interface FloatingVideoCallProps {
  roomCode: string;
  inviteToken: string;
  memberId: string;
  partnerName?: string;
  myName?: string;
  isInitiator: boolean;
  onEnd: () => void;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

function clampPos(x: number, y: number, w: number, h: number) {
  const pad = 12;
  const maxX = Math.max(pad, window.innerWidth - w - pad);
  const maxY = Math.max(pad, window.innerHeight - h - pad);
  return {
    x: Math.max(pad, Math.min(maxX, x)),
    y: Math.max(pad, Math.min(maxY, y)),
  };
}

export function FloatingVideoCall({
  roomCode,
  inviteToken,
  memberId,
  partnerName = "Your partner",
  myName = "You",
  isInitiator,
  onEnd,
}: FloatingVideoCallProps) {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const winRef = useRef<HTMLDivElement | null>(null);

  const [status, setStatus] = useState<CallStatus>("requesting");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [partnerCamOn, setPartnerCamOn] = useState(true);
  const [facing, setFacing] = useState<"user" | "environment">("user");
  const [minimised, setMinimised] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [hasRemoteTrack, setHasRemoteTrack] = useState(false);

  // Draggable position (independent per device)
  const [pos, setPos] = useState<{ x: number; y: number }>(() => {
    if (typeof window === "undefined") return { x: 24, y: 96 };
    const w = window.innerWidth < 640 ? 220 : 288;
    return {
      x: Math.max(12, window.innerWidth - w - 20),
      y: 88,
    };
  });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ px: 0, py: 0, ox: 0, oy: 0 });

  const sendSignal = useCallback(
    async (kind: string, payload: unknown) => {
      try {
        await apiFetch(`/api/rooms/${encodeURIComponent(roomCode)}/signal`, {
          method: "POST",
          body: JSON.stringify({
            token: inviteToken,
            senderId: memberId,
            kind,
            payload,
          }),
        });
      } catch {
        // Ignore transient network hiccup; ICE/polling recovers
      }
    },
    [roomCode, inviteToken, memberId]
  );

  const cleanupMedia = useCallback(() => {
    if (pcRef.current) {
      pcRef.current.onicecandidate = null;
      pcRef.current.ontrack = null;
      pcRef.current.onconnectionstatechange = null;
      pcRef.current.close();
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    remoteStreamRef.current = null;
  }, []);

  const handleEndCall = useCallback(() => {
    sendSignal("hangup", null);
    cleanupMedia();
    onEnd();
  }, [sendSignal, cleanupMedia, onEnd]);

  // Initialize WebRTC + local media once for the lifetime of the call
  useEffect(() => {
    let active = true;
    let pollTimer: number | null = null;
    const pendingCandidates: RTCIceCandidateInit[] = [];

    const createPeer = (stream: MediaStream, iceServers?: RTCIceServer[]) => {
      const pc = new RTCPeerConnection(
        iceServers && iceServers.length > 0 ? { iceServers } : RTC_CONFIG
      );
      pcRef.current = pc;

      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      const rStream = new MediaStream();
      remoteStreamRef.current = rStream;

      pc.ontrack = (event) => {
        event.streams[0]?.getTracks().forEach((t) => rStream.addTrack(t));
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = rStream;
        }
        setHasRemoteTrack(true);
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          sendSignal("candidate", event.candidate.toJSON());
        }
      };

      pc.onconnectionstatechange = () => {
        if (!active) return;
        const st = pc.connectionState;
        if (st === "connected") setStatus("connected");
        else if (st === "connecting") setStatus("connecting");
        else if (st === "disconnected") setStatus("reconnecting");
        else if (st === "failed" || st === "closed") setStatus("disconnected");
      };

      return pc;
    };

    const makeOffer = async (pc: RTCPeerConnection) => {
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        await sendSignal("offer", offer);
      } catch {
        // ignore if closed
      }
    };

    const flushCandidates = async (pc: RTCPeerConnection) => {
      while (pendingCandidates.length > 0) {
        const cand = pendingCandidates.shift();
        if (cand) {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(cand));
          } catch {
            // ignore stale candidate
          }
        }
      }
    };

    let attachedSocket: ReturnType<typeof getRoomSocket> | null = null;
    let onSocketSignal:
      | ((sig: { senderId?: string; kind?: string; payload?: unknown }) => void)
      | null = null;

    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus("error");
        setErrorMsg("Camera and microphone are not supported in this browser.");
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
          audio: true,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        localStreamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        setStatus("connecting");

        let iceServers: RTCIceServer[] | undefined;
        try {
          const iceRes = await apiFetch("/api/webrtc/ice-servers", {
            method: "POST",
            body: JSON.stringify({ roomCode, token: inviteToken }),
          });
          if (iceRes.ok) {
            const iceData = await iceRes.json();
            if (Array.isArray(iceData.iceServers)) {
              iceServers = iceData.iceServers;
            }
          }
        } catch {
          // fallback to default STUN config
        }

        const pc = createPeer(stream, iceServers);
        await sendSignal("ready", null);
        if (isInitiator) {
          await makeOffer(pc);
        }

        const handleIncomingSignal = async (sig: {
          senderId?: string;
          kind?: string;
          payload?: unknown;
        }) => {
          if (!active || !pcRef.current) return;
          if (sig.senderId && sig.senderId === memberId) return;
          const currentPc = pcRef.current;

          if (sig.kind === "ready" && isInitiator) {
            await makeOffer(currentPc);
          } else if (sig.kind === "offer" && sig.payload) {
            await currentPc.setRemoteDescription(
              new RTCSessionDescription(sig.payload as RTCSessionDescriptionInit)
            );
            await flushCandidates(currentPc);
            const answer = await currentPc.createAnswer();
            await currentPc.setLocalDescription(answer);
            await sendSignal("answer", answer);
          } else if (sig.kind === "answer" && sig.payload) {
            if (currentPc.signalingState !== "stable") {
              await currentPc.setRemoteDescription(
                new RTCSessionDescription(sig.payload as RTCSessionDescriptionInit)
              );
              await flushCandidates(currentPc);
            }
          } else if (sig.kind === "candidate" && sig.payload) {
            if (currentPc.remoteDescription) {
              try {
                await currentPc.addIceCandidate(
                  new RTCIceCandidate(sig.payload as RTCIceCandidateInit)
                );
              } catch {
                // ignore
              }
            } else {
              pendingCandidates.push(sig.payload as RTCIceCandidateInit);
            }
          } else if (sig.kind === "camera-state") {
            setPartnerCamOn(Boolean((sig.payload as { on?: boolean })?.on));
          } else if (sig.kind === "hangup") {
            setHasRemoteTrack(false);
            setStatus("disconnected");
          }
        };

        const socket = getRoomSocket({ roomCode, token: inviteToken, memberId });
        attachedSocket = socket;
        onSocketSignal = (sig: { senderId?: string; kind?: string; payload?: unknown }) => {
          void handleIncomingSignal(sig);
        };
        socket.on("webrtc:signal", onSocketSignal);

        // Fallback signal queue poll every 2.5s only when Socket.IO is disconnected
        const poll = async () => {
          if (!active || socket.connected) return;
          try {
            const res = await apiFetch(
              `/api/rooms/${encodeURIComponent(roomCode)}/signal?token=${encodeURIComponent(inviteToken)}&memberId=${encodeURIComponent(memberId)}`,
              { cache: "no-store" }
            );
            if (!res.ok) return;
            const data = await res.json();
            const signals = Array.isArray(data.signals) ? data.signals : [];

            for (const sig of signals) {
              await handleIncomingSignal(sig);
            }
          } catch {
            // Transient fetch failure
          }
        };

        pollTimer = window.setInterval(poll, 2500);
        poll();
      } catch {
        if (!active) return;
        setStatus("error");
        setErrorMsg("Camera or microphone permission was denied. Check browser settings and try again.");
      }
    };

    start();

    return () => {
      active = false;
      if (pollTimer !== null) window.clearInterval(pollTimer);
      if (attachedSocket && onSocketSignal) {
        attachedSocket.off("webrtc:signal", onSocketSignal);
      }
      cleanupMedia();
    };
  }, [roomCode, inviteToken, memberId, isInitiator, sendSignal, cleanupMedia]);

  // Keep inside viewport on window resize / mobile orientation change
  useEffect(() => {
    const onResize = () => {
      const rect = winRef.current?.getBoundingClientRect();
      const w = rect?.width ?? 288;
      const h = rect?.height ?? 210;
      setPos((p) => clampPos(p.x, p.y, w, h));
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
    };
  }, []);

  const toggleMic = () => {
    const tracks = localStreamRef.current?.getAudioTracks() ?? [];
    const next = !micOn;
    tracks.forEach((t) => (t.enabled = next));
    setMicOn(next);
  };

  const toggleCam = () => {
    const tracks = localStreamRef.current?.getVideoTracks() ?? [];
    const next = !camOn;
    tracks.forEach((t) => (t.enabled = next));
    setCamOn(next);
    sendSignal("camera-state", { on: next });
  };

  const switchCamera = async () => {
    const nextFacing = facing === "user" ? "environment" : "user";
    try {
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: nextFacing, width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      const newTrack = newStream.getVideoTracks()[0];
      if (!newTrack || !localStreamRef.current) return;

      const oldTrack = localStreamRef.current.getVideoTracks()[0];
      if (oldTrack) {
        localStreamRef.current.removeTrack(oldTrack);
        oldTrack.stop();
      }
      localStreamRef.current.addTrack(newTrack);
      newTrack.enabled = camOn;

      const sender = pcRef.current?.getSenders().find((s) => s.track?.kind === "video");
      if (sender) await sender.replaceTrack(newTrack);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = localStreamRef.current;
      }
      setFacing(nextFacing);
    } catch {
      // Device may only have one camera
    }
  };

  // Drag handlers (pointer events work on desktop mouse & mobile touch)
  const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      px: e.clientX,
      py: e.clientY,
      ox: pos.x,
      oy: pos.y,
    };
  };

  const onDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartRef.current.px;
    const dy = e.clientY - dragStartRef.current.py;
    const rect = winRef.current?.getBoundingClientRect();
    const w = rect?.width ?? 288;
    const h = rect?.height ?? 210;
    setPos(clampPos(dragStartRef.current.ox + dx, dragStartRef.current.oy + dy, w, h));
  };

  const onDragEnd = () => {
    if (!dragging) return;
    setDragging(false);

    // Optional gentle corner snap when dropped within 28px of a screen edge
    const rect = winRef.current?.getBoundingClientRect();
    const w = rect?.width ?? 288;
    const h = rect?.height ?? 210;
    const snap = 28;
    const pad = 12;
    setPos((p) => {
      let nx = p.x;
      let ny = p.y;
      if (p.x < pad + snap) nx = pad;
      else if (window.innerWidth - (p.x + w) < pad + snap) nx = window.innerWidth - w - pad;
      if (p.y < pad + snap) ny = pad;
      else if (window.innerHeight - (p.y + h) < pad + snap) ny = window.innerHeight - h - pad;
      return clampPos(nx, ny, w, h);
    });
  };

  const statusLabel =
    status === "connected"
      ? "Connected"
      : status === "reconnecting"
        ? "Reconnecting"
        : status === "disconnected"
          ? "Partner left"
          : status === "error"
            ? "Permission needed"
            : "Connecting";

  const statusDot =
    status === "connected"
      ? "bg-emerald-500"
      : status === "error" || status === "disconnected"
        ? "bg-[#C91670]"
        : "bg-amber-400 animate-pulse";

  // Minimised Floating Bubble
  if (minimised) {
    return (
      <div
        ref={winRef}
        onPointerDown={onDragStart}
        onPointerMove={onDragMove}
        onPointerUp={onDragEnd}
        onPointerCancel={onDragEnd}
        style={{ left: pos.x, top: pos.y }}
        className={cn(
          "fixed z-50 flex items-center gap-2 rounded-full border-2 border-[#C91670] bg-warm-ivory/95 px-3 py-2 shadow-[0_18px_40px_-14px_rgba(201,22,112,0.5)] backdrop-blur-md touch-none select-none cursor-grab active:cursor-grabbing transition-transform",
          dragging && "scale-105"
        )}
      >
        <span className={cn("h-2.5 w-2.5 rounded-full", statusDot)} />
        <span className="text-xs font-semibold text-espresso">{partnerName}</span>
        <button
          type="button"
          aria-label="Expand video call window"
          onClick={() => setMinimised(false)}
          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C91670] text-pure-white hover:bg-[#A6115B]"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="End video call"
          onClick={handleEndCall}
          className="flex h-7 w-7 items-center justify-center rounded-full bg-espresso text-warm-ivory hover:bg-espresso/85"
        >
          <PhoneOff className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div
      ref={winRef}
      role="region"
      aria-label="Floating video call window"
      style={{ left: pos.x, top: pos.y }}
      className={cn(
        "fixed z-50 overflow-hidden rounded-[22px] border border-[#C91670]/35 bg-espresso text-warm-ivory shadow-[0_24px_60px_-16px_rgba(48,40,35,0.55),0_0_24px_-6px_rgba(201,22,112,0.28)] transition-[width,transform] duration-200 select-none",
        expanded ? "w-[min(92vw,440px)]" : "w-[240px] sm:w-[296px]",
        dragging && "scale-[1.03] shadow-[0_32px_70px_-16px_rgba(48,40,35,0.65)]"
      )}
    >
      {/* Drag Handle Header */}
      <div
        onPointerDown={onDragStart}
        onPointerMove={onDragMove}
        onPointerUp={onDragEnd}
        onPointerCancel={onDragEnd}
        className="flex items-center justify-between gap-2 bg-espresso/95 px-3 py-2 cursor-grab active:cursor-grabbing touch-none border-b border-warm-ivory/10"
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripHorizontal className="h-3.5 w-3.5 text-warm-ivory/50 shrink-0" />
          <span className={cn("h-2 w-2 rounded-full shrink-0", statusDot)} />
          <span className="truncate text-[11px] font-medium text-warm-ivory/90">
            {partnerName} · {statusLabel}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={expanded ? "Shrink video window" : "Expand video window"}
            onClick={() => setExpanded((e) => !e)}
            className="flex h-6 w-6 items-center justify-center rounded-full text-warm-ivory/75 hover:bg-warm-ivory/12 hover:text-warm-ivory"
          >
            <Maximize2 className="h-3 w-3" />
          </button>
          <button
            type="button"
            aria-label="Minimise video window"
            onClick={() => setMinimised(true)}
            className="flex h-6 w-6 items-center justify-center rounded-full text-warm-ivory/75 hover:bg-warm-ivory/12 hover:text-warm-ivory"
          >
            <Minimize2 className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Video Stage */}
      <div
        onPointerDown={onDragStart}
        onPointerMove={onDragMove}
        onPointerUp={onDragEnd}
        onPointerCancel={onDragEnd}
        className="relative aspect-[4/3] w-full bg-[#211B18] touch-none cursor-grab active:cursor-grabbing"
      >
        {/* Remote Partner Video */}
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className={cn(
            "h-full w-full object-cover",
            (!hasRemoteTrack || !partnerCamOn) && "hidden"
          )}
        />

        {/* Partner Avatar / Waiting / Error Placeholder */}
        {(!hasRemoteTrack || !partnerCamOn || status === "error") && (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center bg-gradient-to-br from-soft-nude/15 via-espresso to-espresso">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C91670]/40 bg-warm-ivory/10 text-warm-ivory">
              <User className="h-5 w-5" />
            </span>
            <p className="text-xs font-medium text-warm-ivory/90">
              {status === "error"
                ? errorMsg
                : !partnerCamOn
                  ? `${partnerName}'s camera is off`
                  : `Waiting for ${partnerName}…`}
            </p>
          </div>
        )}

        {/* Local Self PiP Corner */}
        <div className="absolute bottom-2 right-2 h-16 w-20 overflow-hidden rounded-xl border border-warm-ivory/25 bg-espresso shadow-md">
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className={cn(
              "h-full w-full object-cover",
              facing === "user" && "scale-x-[-1]",
              !camOn && "hidden"
            )}
          />
          {!camOn && (
            <div className="flex h-full w-full items-center justify-center text-[10px] font-medium text-warm-ivory/75">
              {myName.slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex items-center justify-center gap-2 bg-espresso/95 px-3 py-2.5 border-t border-warm-ivory/10">
        <button
          type="button"
          onClick={toggleMic}
          aria-label={micOn ? "Mute microphone" : "Unmute microphone"}
          aria-pressed={!micOn}
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-full transition",
            micOn
              ? "bg-warm-ivory/12 text-warm-ivory hover:bg-warm-ivory/22"
              : "bg-[#C91670] text-pure-white"
          )}
        >
          {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={toggleCam}
          aria-label={camOn ? "Turn camera off" : "Turn camera on"}
          aria-pressed={!camOn}
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-full transition",
            camOn
              ? "bg-warm-ivory/12 text-warm-ivory hover:bg-warm-ivory/22"
              : "bg-[#C91670] text-pure-white"
          )}
        >
          {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={switchCamera}
          aria-label="Switch camera"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-warm-ivory/12 text-warm-ivory transition hover:bg-warm-ivory/22"
        >
          <SwitchCamera className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={handleEndCall}
          aria-label="End video call"
          className="flex h-9 px-3.5 items-center justify-center gap-1.5 rounded-full bg-[#C91670] text-xs font-semibold text-pure-white transition hover:bg-[#A6115B]"
        >
          <PhoneOff className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">End</span>
        </button>
      </div>
    </div>
  );
}
