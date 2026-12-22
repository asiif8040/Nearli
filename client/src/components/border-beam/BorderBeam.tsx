"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { registerBeam, unregisterBeam, updateBeam } from "./beamEngine";

export type BeamState =
  | "default"
  | "hover"
  | "focus"
  | "busy"
  | "done"
  | "failed"
  | "disabled";

const STROKE = 1.5;

function parseRadiusPx(raw: string, width: number, height: number): number {
  const token = raw.trim().split(" ")[0] || "0px";
  if (token.endsWith("%")) {
    const pct = parseFloat(token) || 0;
    return Math.min(width, height) * (pct / 100);
  }
  const px = parseFloat(token) || 0;
  return Math.min(px, width / 2, height / 2);
}

interface BeamGeometry {
  w: number;
  h: number;
  rx: number;
}

export function useBorderBeamRef(
  opts: {
    dual?: boolean;
    speedFactor?: number;
    state?: BeamState;
    active?: boolean;
  } = {}
) {
  const hostRef = useRef<HTMLElement | null>(null);
  const [geom, setGeom] = useState<BeamGeometry>({ w: 0, h: 0, rx: 12 });
  const hoveredRef = useRef(false);

  const measure = useCallback(() => {
    const el = hostRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const computed = window.getComputedStyle(el);
    const rx = parseRadiusPx(computed.borderTopLeftRadius, rect.width, rect.height);
    setGeom((prev) =>
      Math.abs(prev.w - rect.width) < 0.5 &&
      Math.abs(prev.h - rect.height) < 0.5 &&
      Math.abs(prev.rx - rx) < 0.5
        ? prev
        : { w: rect.width, h: rect.height, rx }
    );
  }, []);

  const computeTargetSpeed = useCallback(
    (hovered: boolean) => {
      const s = opts.state ?? "default";
      if (s === "disabled" || opts.active === false) return 0;
      if (s === "busy") return 3.6;
      if (s === "hover" || hovered) return 2.4;
      if (s === "done" || s === "failed") return 0;
      return 1;
    },
    [opts.state, opts.active]
  );

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    measure();

    const ro = new ResizeObserver(() => measure());
    ro.observe(el);

    const onEnter = () => {
      hoveredRef.current = true;
      updateBeam(el, { targetSpeed: computeTargetSpeed(true) });
    };
    const onLeave = () => {
      hoveredRef.current = false;
      updateBeam(el, { targetSpeed: computeTargetSpeed(false) });
    };

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);

    registerBeam(el, {
      speedFactor: opts.speedFactor ?? 1,
      targetSpeed: computeTargetSpeed(false),
      frozen: opts.state === "disabled" || opts.active === false,
      refit: measure,
    });

    return () => {
      ro.disconnect();
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      unregisterBeam(el);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    updateBeam(el, {
      speedFactor: opts.speedFactor ?? 1,
      targetSpeed: computeTargetSpeed(hoveredRef.current),
      frozen: opts.state === "disabled" || opts.active === false,
    });
  }, [opts.speedFactor, opts.state, opts.active, computeTargetSpeed]);

  return { hostRef, geom, measure };
}

export function BeamSvgLayers({
  geom,
  dual = false,
}: {
  geom: BeamGeometry;
  dual?: boolean;
}) {
  if (geom.w <= 0 || geom.h <= 0) return null;

  const half = STROKE / 2;
  const rw = Math.max(0, geom.w - STROKE);
  const rh = Math.max(0, geom.h - STROKE);
  const rx = Math.max(0, Math.min(geom.rx - half, rw / 2, rh / 2));

  const renderDashes = (isGlow: boolean) => (
    <>
      <g className="bb-dash-group">
        <rect
          x={half}
          y={half}
          width={rw}
          height={rh}
          rx={rx}
          pathLength={100}
          fill="none"
          strokeLinecap="round"
          strokeWidth={isGlow ? STROKE * 6 : STROKE}
          className="bb-d1"
        />
        <rect
          x={half}
          y={half}
          width={rw}
          height={rh}
          rx={rx}
          pathLength={100}
          fill="none"
          strokeLinecap="round"
          strokeWidth={isGlow ? STROKE * 6 : STROKE}
          className="bb-d2"
        />
        <rect
          x={half}
          y={half}
          width={rw}
          height={rh}
          rx={rx}
          pathLength={100}
          fill="none"
          strokeLinecap="round"
          strokeWidth={isGlow ? STROKE * 6 : STROKE}
          className="bb-d3"
        />
        <rect
          x={half}
          y={half}
          width={rw}
          height={rh}
          rx={rx}
          pathLength={100}
          fill="none"
          strokeLinecap="round"
          strokeWidth={isGlow ? STROKE * 6 : STROKE + 0.6}
          className="bb-d4"
        />
        {dual && (
          <>
            <rect
              x={half}
              y={half}
              width={rw}
              height={rh}
              rx={rx}
              pathLength={100}
              fill="none"
              strokeLinecap="round"
              strokeWidth={isGlow ? STROKE * 6 : STROKE}
              className="bb-d1-alt"
            />
            <rect
              x={half}
              y={half}
              width={rw}
              height={rh}
              rx={rx}
              pathLength={100}
              fill="none"
              strokeLinecap="round"
              strokeWidth={isGlow ? STROKE * 6 : STROKE}
              className="bb-d2-alt"
            />
            <rect
              x={half}
              y={half}
              width={rw}
              height={rh}
              rx={rx}
              pathLength={100}
              fill="none"
              strokeLinecap="round"
              strokeWidth={isGlow ? STROKE * 6 : STROKE}
              className="bb-d3-alt"
            />
            <rect
              x={half}
              y={half}
              width={rw}
              height={rh}
              rx={rx}
              pathLength={100}
              fill="none"
              strokeLinecap="round"
              strokeWidth={isGlow ? STROKE * 6 : STROKE + 0.6}
              className="bb-d4-alt"
            />
          </>
        )}
      </g>
      {!isGlow && (
        <rect
          x={half}
          y={half}
          width={rw}
          height={rh}
          rx={rx}
          pathLength={100}
          fill="none"
          strokeWidth={STROKE}
          className="bb-ring-rect"
        />
      )}
    </>
  );

  return (
    <>
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${geom.w} ${geom.h}`}
        className="bb-svg bb-svg-glow"
      >
        {renderDashes(true)}
      </svg>
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${geom.w} ${geom.h}`}
        className="bb-svg bb-svg-beam"
      >
        {renderDashes(false)}
      </svg>
    </>
  );
}

export interface BorderBeamButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 34 | 44 | 54;
  pill?: boolean;
  icon?: "square" | "round";
  ghost?: boolean;
  light?: boolean;
  dual?: boolean;
  hoverOnly?: boolean;
  beamState?: BeamState;
  beamHidden?: boolean;
  speedFactor?: number;
}

export function BorderBeamButton({
  size = 44,
  pill = false,
  icon,
  ghost = false,
  light = false,
  dual = false,
  hoverOnly = false,
  beamState = "default",
  beamHidden = false,
  speedFactor = 1,
  className = "",
  style,
  children,
  disabled,
  ...rest
}: BorderBeamButtonProps) {
  const effectiveState: BeamState = disabled ? "disabled" : beamState;
  const { hostRef, geom } = useBorderBeamRef({
    dual,
    speedFactor,
    state: effectiveState,
    active: !beamHidden,
  });

  return (
    <button
      ref={hostRef as React.RefObject<HTMLButtonElement>}
      type={rest.type ?? "button"}
      disabled={disabled || effectiveState === "disabled"}
      aria-busy={effectiveState === "busy" ? true : undefined}
      data-pill={pill || undefined}
      data-icon={icon}
      data-ghost={ghost || undefined}
      data-light={light || undefined}
      data-hover-only={hoverOnly || undefined}
      data-beam-hidden={beamHidden || undefined}
      data-pinned={effectiveState !== "default" ? effectiveState : undefined}
      style={{ ["--h" as string]: `${size}px`, ...style }}
      className={`bb-host bb-btn ${className}`}
      {...rest}
    >
      <span className="bb-face" aria-hidden="true" />
      <BeamSvgLayers geom={geom} dual={dual} />
      <span className="bb-label">{children}</span>
    </button>
  );
}
