"use client";

import React, { useEffect, useRef, useState } from "react";
import { Camera, Download, RefreshCw, ShieldCheck, VideoOff } from "lucide-react";
import { cn } from "@/lib/utils";

const FILTERS = [
  { id: "none", label: "Natural", css: "none" },
  { id: "warm", label: "Warm Glow", css: "sepia(0.22) saturate(1.15) brightness(1.03)" },
  { id: "film", label: "Soft Film", css: "contrast(1.05) brightness(1.02) saturate(0.85)" },
  { id: "bw", label: "Classic B&W", css: "grayscale(1) contrast(1.08)" },
];

const FRAMES = [
  { id: "ivory", label: "Ivory Polaroid", bg: "#FAF7F2", text: "#35233F" },
  { id: "plum", label: "Deep Plum", bg: "#35233F", text: "#FAF7F2" },
  { id: "blush", label: "Soft Blush", bg: "#F4DFE2", text: "#35233F" },
];

export function PhotoboothTool() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterId, setFilterId] = useState("warm");
  const [frameId, setFrameId] = useState("ivory");
  const [countdown, setCountdown] = useState<number | null>(null);
  const [snapshot, setSnapshot] = useState<string | null>(null);
  const [caption, setCaption] = useState("NEARLI · Made for two");

  const activeFilter = FILTERS.find((f) => f.id === filterId) ?? FILTERS[0];
  const activeFrame = FRAMES.find((f) => f.id === frameId) ?? FRAMES[0];

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setError(null);
    setSnapshot(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Your browser does not support camera access on this page.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setError(
        "Camera permission was denied or no camera was detected. You can allow access in your browser settings and try again."
      );
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video || !cameraActive) return;

    const canvas = document.createElement("canvas");
    const pad = 42;
    const footerH = 92;
    const imgW = 960;
    const imgH = Math.round((video.videoHeight / (video.videoWidth || 1)) * imgW) || 540;
    canvas.width = imgW + pad * 2;
    canvas.height = imgH + pad + footerH;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = activeFrame.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.filter = activeFilter.css;
    // Mirror horizontally like a selfie preview
    ctx.translate(pad + imgW, pad);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, imgW, imgH);
    ctx.restore();

    ctx.fillStyle = activeFrame.text;
    ctx.font = "600 26px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(caption || "NEARLI", canvas.width / 2, imgH + pad + 44);

    ctx.font = "500 14px sans-serif";
    ctx.globalAlpha = 0.65;
    ctx.fillText(
      new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      canvas.width / 2,
      imgH + pad + 70
    );

    setSnapshot(canvas.toDataURL("image/png"));
  };

  const startCountdownCapture = () => {
    if (!cameraActive || countdown !== null) return;
    setCountdown(3);
    let current = 3;
    const timer = window.setInterval(() => {
      current -= 1;
      if (current <= 0) {
        window.clearInterval(timer);
        setCountdown(null);
        capturePhoto();
      } else {
        setCountdown(current);
      }
    }, 850);
  };

  const downloadSnapshot = () => {
    if (!snapshot) return;
    const link = document.createElement("a");
    link.download = `nearli-photobooth-${Date.now()}.png`;
    link.href = snapshot;
    link.click();
  };

  return (
    <div id="photobooth" className="rounded-[32px] border border-border-warm bg-white p-5 sm:p-8 shadow-editorial space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-coral-deep">
            <Camera className="h-3.5 w-3.5" />
            Browser Photobooth
          </span>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-medium text-plum">
            Snap a keepsake frame
          </h2>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-ivory-deep px-3 py-1.5 text-[11px] font-medium text-plum">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
          Photos stay on your device
        </span>
      </div>

      {/* Stage */}
      <div
        className="mx-auto max-w-2xl rounded-[24px] p-4 sm:p-5 transition-colors border border-border-warm shadow-sm"
        style={{ backgroundColor: activeFrame.bg }}
      >
        <div className="relative overflow-hidden rounded-2xl bg-midnight aspect-video flex items-center justify-center">
          {snapshot ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={snapshot}
              alt="Captured photobooth snapshot"
              className="h-full w-full object-contain"
            />
          ) : (
            <>
              <video
                ref={videoRef}
                muted
                playsInline
                className={cn(
                  "h-full w-full object-cover scale-x-[-1]",
                  !cameraActive && "hidden"
                )}
                style={{ filter: activeFilter.css }}
              />
              {!cameraActive && (
                <div className="flex flex-col items-center justify-center p-6 text-center text-ivory space-y-3">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ivory/12">
                    {error ? (
                      <VideoOff className="h-6 w-6 text-coral" />
                    ) : (
                      <Camera className="h-6 w-6 text-coral" />
                    )}
                  </span>
                  <p className="font-display text-xl">
                    {error ? "Camera unavailable" : "Ready when you are"}
                  </p>
                  <p className="text-xs text-ivory/70 max-w-sm leading-relaxed">
                    {error ??
                      "NEARLI only requests camera access when you click Enable Camera. Nothing is uploaded or stored on a server."}
                  </p>
                  <button
                    type="button"
                    onClick={startCamera}
                    className="mt-1 rounded-full bg-coral px-6 py-2.5 text-xs font-semibold text-midnight transition hover:bg-ivory"
                  >
                    Enable Camera
                  </button>
                </div>
              )}
              {countdown !== null && (
                <div className="absolute inset-0 flex items-center justify-center bg-midnight/35 backdrop-blur-xs">
                  <span className="font-display text-7xl font-semibold text-ivory drop-shadow-lg">
                    {countdown}
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          maxLength={44}
          aria-label="Photo caption"
          className="mt-3 w-full bg-transparent text-center font-display text-base focus:outline-none"
          style={{ color: activeFrame.text }}
        />
      </div>

      {/* Filters & Frames */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            Filter
          </p>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterId(f.id)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                  filterId === f.id
                    ? "border-plum bg-plum text-ivory"
                    : "border-border-warm bg-white text-muted hover:text-plum"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            Frame
          </p>
          <div className="flex flex-wrap gap-2">
            {FRAMES.map((fr) => (
              <button
                key={fr.id}
                type="button"
                onClick={() => setFrameId(fr.id)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                  frameId === fr.id
                    ? "border-plum bg-plum text-ivory"
                    : "border-border-warm bg-white text-muted hover:text-plum"
                )}
              >
                {fr.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        {cameraActive && !snapshot && (
          <>
            <button
              type="button"
              onClick={startCountdownCapture}
              disabled={countdown !== null}
              className="inline-flex items-center gap-2 rounded-full bg-plum px-7 py-3 text-sm font-semibold text-ivory hover:bg-midnight"
            >
              <Camera className="h-4 w-4 text-coral" />
              <span>{countdown !== null ? `Smile (${countdown})...` : "Capture (3s timer)"}</span>
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="rounded-full border border-border-warm bg-white px-5 py-3 text-xs font-semibold text-muted hover:text-plum"
            >
              Turn Off Camera
            </button>
          </>
        )}
        {snapshot && (
          <>
            <button
              type="button"
              onClick={downloadSnapshot}
              className="inline-flex items-center gap-2 rounded-full bg-plum px-7 py-3 text-sm font-semibold text-ivory hover:bg-midnight"
            >
              <Download className="h-4 w-4 text-coral" />
              <span>Download Photo</span>
            </button>
            <button
              type="button"
              onClick={() => setSnapshot(null)}
              className="inline-flex items-center gap-2 rounded-full border border-border-warm bg-white px-5 py-3 text-xs font-semibold text-plum hover:bg-ivory"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retake</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
