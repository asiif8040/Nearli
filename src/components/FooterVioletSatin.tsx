"use client";

import React, { useEffect, useRef, useState } from "react";

const VERT_SRC = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  precision highp float;
  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uRes;
  uniform vec2 uLight; // x in [-0.9, 0.9], y in [-0.75, 0.75]

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float clothHeight(vec2 p, float t) {
    // Low-frequency domain warp moving at ~0.04 units/sec
    vec2 warp = vec2(
      vnoise(p * 0.48 + vec2(t * 0.04, -t * 0.028)),
      vnoise(p * 0.48 + vec2(-t * 0.032 + 5.2, t * 0.04 + 1.3))
    );
    vec2 w = p + (warp - 0.5) * 0.92;

    // Two broad crossing sines + gentle third ripple (no foil crinkle)
    float h = 0.0;
    h += 0.54 * sin(w.x * 2.1 + w.y * 0.65 + t * 0.18);
    h += 0.36 * sin(w.y * 1.15 - w.x * 0.55 - t * 0.13);
    h += 0.14 * sin((w.x + w.y) * 1.65 + t * 0.24);

    // One deep diagonal trough swaying gently over time
    float sway = sin(t * 0.16) * 0.22;
    float dLine = (p.x * 0.68 - p.y * 0.73 + sway);
    h -= 1.05 * exp(-(dLine * dLine) / 0.24);

    return h;
  }

  void main() {
    float aspect = uRes.x / max(1.0, uRes.y);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0) * 1.5;

    float e = 0.03;
    float h  = clothHeight(p, uTime);
    float hx = clothHeight(p + vec2(e, 0.0), uTime);
    float hy = clothHeight(p + vec2(0.0, e), uTime);

    vec3 n = normalize(vec3((h - hx) / e * 0.75, (h - hy) / e * 0.75, 1.0));
    vec3 l = normalize(vec3(uLight.x, uLight.y, 0.85));
    vec3 v = vec3(0.0, 0.0, 1.0);
    vec3 r = reflect(-l, n);

    float ndl = max(dot(n, l), 0.0);
    float rdv = max(dot(r, v), 0.0);

    // Cavity darkening inside deep folds
    float cavity = smoothstep(-1.55, 0.85, h);

    // Satin shading layers
    float body = pow(ndl, 1.7);
    float lit = pow(ndl, 7.0);
    float sheen = pow(rdv, 14.0);
    float rim = pow(1.0 - max(n.z, 0.0), 2.2);

    // Raspberry pink satin palette (matching NEARLI primary #C91670)
    vec3 deepFold  = vec3(0.078, 0.016, 0.047); // #14040c
    vec3 shadowCol = vec3(0.306, 0.039, 0.173); // #4e0a2c
    vec3 clothCol  = vec3(0.788, 0.086, 0.439); // #c91670
    vec3 highlight = vec3(0.914, 0.541, 0.722); // #e98ab8
    vec3 peakCol   = vec3(0.984, 0.894, 0.937); // #fbe4ef

    vec3 col = mix(deepFold, shadowCol, cavity * 0.92);
    col = mix(col, clothCol, body * (0.45 + 0.55 * cavity));
    col = mix(col, highlight, lit * 0.78 + rim * 0.16);
    col = mix(col, peakCol, sheen * 0.85);

    // Faint bloom where the light points
    vec2 lightUv = uLight * vec2(0.46, 0.44) + 0.5;
    float dLight = length((vUv - lightUv) * vec2(aspect, 1.0));
    col += highlight * exp(-dLight * dLight * 3.8) * 0.12;

    // Darken lower-left calm corner subtly
    float calm = smoothstep(0.0, 0.72, length((vUv - vec2(0.10, 0.18)) * vec2(aspect, 1.0)));
    col *= mix(0.62, 1.0, calm);

    // Quiet top quarter by up to 48% so links stay crisp
    float topQuiet = smoothstep(0.76, 1.0, vUv.y);
    col *= mix(1.0, 0.52, topQuiet);

    // Gentle vignette
    float vig = 1.0 - smoothstep(0.42, 1.18, length((vUv - 0.5) * vec2(1.05, 1.0)));
    col *= mix(0.72, 1.0, vig);

    // Animated photographic film grain (~4%)
    float grain = hash(gl_FragCoord.xy + fract(uTime * 17.3) * 100.0) - 0.5;
    col += grain * 0.04;

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

const COMPASS_LABELS = [
  "Right",
  "Upper right",
  "Top",
  "Upper left",
  "Left",
  "Lower left",
  "Bottom",
  "Lower right",
];

function formatLightReadout(x: number, y: number) {
  const dist = Math.hypot(x, y);
  const elevation = Math.round((Math.atan2(0.85, dist) * 180) / Math.PI);
  if (dist < 0.12) {
    return { direction: "Overhead", elevation, bearing: 0 };
  }
  const rad = Math.atan2(y, x);
  const deg = (rad * 180) / Math.PI;
  const bearing = ((Math.round(deg) % 360) + 360) % 360;
  const sector = Math.round(((deg + 360) % 360) / 45) % 8;
  return { direction: COMPASS_LABELS[sector], elevation, bearing };
}

const REST_X = 0.7;
const REST_Y = 0.45;
const MAX_X = 0.9;
const MAX_Y = 0.75;

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function FooterVioletSatin() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inspectorRef = useRef<HTMLDivElement | null>(null);
  const padRef = useRef<HTMLDivElement | null>(null);
  const [webglOk, setWebglOk] = useState(true);

  // Target light & UI readout
  const targetRef = useRef({ x: REST_X, y: REST_Y });
  const smoothRef = useRef({ x: REST_X, y: REST_Y });
  const draggingRef = useRef(false);
  const keyTightUntilRef = useRef(0);
  const redrawSingleRef = useRef<(() => void) | null>(null);

  const [uiLight, setUiLight] = useState({ x: REST_X, y: REST_Y });
  const [ariaState, setAriaState] = useState(() => {
    const r = formatLightReadout(REST_X, REST_Y);
    return {
      bearing: r.bearing,
      text: `${r.direction}, elevation ${r.elevation} degrees`,
    };
  });

  const syncAriaFromTarget = (tx: number, ty: number) => {
    const r = formatLightReadout(tx, ty);
    setAriaState({
      bearing: r.bearing,
      text: `${r.direction}, elevation ${r.elevation} degrees`,
    });
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mount = (host: HTMLElement): (() => void) => {
      const canvas = host.querySelector("canvas[data-sk-canvas]") as HTMLCanvasElement | null;
      if (!canvas) return () => {};

      const gl = canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        depth: false,
        powerPreference: "high-performance",
      });

      if (!gl) {
        setWebglOk(false);
        return () => {};
      }

      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) {
        setWebglOk(false);
        return () => {};
      }

      const program = gl.createProgram();
      if (!program) return () => {};
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        setWebglOk(false);
        return () => {};
      }

      gl.useProgram(program);

      // Full-screen triangle
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(program, "aPos");
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      const uTime = gl.getUniformLocation(program, "uTime");
      const uRes = gl.getUniformLocation(program, "uRes");
      const uLight = gl.getUniformLocation(program, "uLight");

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let width = 1;
      let height = 1;
      let visible = true;
      let running = true;
      let rafId: number | null = null;
      const startTime = performance.now();
      let lastFrame = startTime;
      let lastUiX = smoothRef.current.x;
      let lastUiY = smoothRef.current.y;

      const resize = () => {
        const rect = host.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const maxPx = 1_200_000;
        let w = Math.max(1, Math.round(rect.width * dpr));
        let h = Math.max(1, Math.round(rect.height * dpr));
        if (w * h > maxPx) {
          const s = Math.sqrt(maxPx / (w * h));
          w = Math.max(1, Math.round(w * s));
          h = Math.max(1, Math.round(h * s));
        }
        width = w;
        height = h;
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      };

      const render = (now: number, snapLight = false) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
        lastFrame = now;

        const tight = draggingRef.current || now < keyTightUntilRef.current;
        const tau = tight ? 0.1 : 0.6;
        const alpha = snapLight ? 1.0 : 1.0 - Math.exp(-dt / tau);

        smoothRef.current.x += (targetRef.current.x - smoothRef.current.x) * alpha;
        smoothRef.current.y += (targetRef.current.y - smoothRef.current.y) * alpha;

        if (
          Math.abs(smoothRef.current.x - lastUiX) > 0.002 ||
          Math.abs(smoothRef.current.y - lastUiY) > 0.002
        ) {
          lastUiX = smoothRef.current.x;
          lastUiY = smoothRef.current.y;
          setUiLight({ x: lastUiX, y: lastUiY });
        }

        const elapsed = reducedMotion ? 2.4 : (now - startTime) * 0.001;
        gl.uniform1f(uTime, elapsed);
        gl.uniform2f(uRes, width, height);
        gl.uniform2f(uLight, smoothRef.current.x, smoothRef.current.y);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      redrawSingleRef.current = () => render(performance.now(), true);

      const loop = (now: number) => {
        if (!running || !visible || document.hidden || reducedMotion) {
          rafId = null;
          return;
        }
        render(now);
        rafId = window.requestAnimationFrame(loop);
      };

      const wake = () => {
        if (rafId === null && running && visible && !document.hidden && !reducedMotion) {
          lastFrame = performance.now();
          rafId = window.requestAnimationFrame(loop);
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        if (reducedMotion || draggingRef.current) return;
        const insp = inspectorRef.current;
        if (insp && insp.contains(e.target as Node)) return;

        const rect = host.getBoundingClientRect();
        if (e.clientY < rect.top - 40 || e.clientY > rect.bottom + 40) return;

        const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
        targetRef.current.x = clamp(nx * MAX_X, -MAX_X, MAX_X);
        targetRef.current.y = clamp(ny * MAX_Y, -MAX_Y, MAX_Y);
        syncAriaFromTarget(targetRef.current.x, targetRef.current.y);
      };

      resize();
      render(performance.now(), true);
      if (!reducedMotion) wake();

      const io = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
          if (visible) wake();
        },
        { rootMargin: "100px" }
      );
      io.observe(host);

      const ro = new ResizeObserver(() => {
        resize();
        render(performance.now(), false);
      });
      ro.observe(host);

      const onVis = () => {
        if (!document.hidden) wake();
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("visibilitychange", onVis);

      return () => {
        running = false;
        redrawSingleRef.current = null;
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        io.disconnect();
        ro.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("visibilitychange", onVis);
        gl.deleteBuffer(buf);
        gl.deleteProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      };
    };

    (window as unknown as Record<string, unknown>).SilkHero = { mount };
    return mount(root);
  }, [FRAG_SRC]);

  const placeLightFromPadEvent = (e: React.PointerEvent<HTMLDivElement>) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
    const tx = clamp(nx * MAX_X, -MAX_X, MAX_X);
    const ty = clamp(ny * MAX_Y, -MAX_Y, MAX_Y);
    targetRef.current = { x: tx, y: ty };
    syncAriaFromTarget(tx, ty);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      redrawSingleRef.current?.();
    }
  };

  const handlePadPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    placeLightFromPadEvent(e);
  };

  const handlePadPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    placeLightFromPadEvent(e);
  };

  const handlePadPointerUp = () => {
    draggingRef.current = false;
  };

  const handlePadKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 0.2 : 0.05;
    let { x, y } = targetRef.current;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      x -= step;
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      x += step;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      y += step;
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      y -= step;
    } else if (e.key === "Home") {
      e.preventDefault();
      x = REST_X;
      y = REST_Y;
    } else {
      return;
    }
    x = clamp(x, -MAX_X, MAX_X);
    y = clamp(y, -MAX_Y, MAX_Y);
    targetRef.current = { x, y };
    keyTightUntilRef.current = performance.now() + 500;
    syncAriaFromTarget(x, y);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      redrawSingleRef.current?.();
    }
  };

  const readout = formatLightReadout(uiLight.x, uiLight.y);
  const bx = uiLight.x * 100;
  const by = -uiLight.y * 100;
  const bulbLeftPct = ((uiLight.x + MAX_X) / (2 * MAX_X)) * 100;
  const bulbTopPct = ((MAX_Y - uiLight.y) / (2 * MAX_Y)) * 100;

  return (
    <>
      <div ref={rootRef} data-sk="" className="sk pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* WebGL Fallback: 3 blurred radial gradients in the same raspberry-pink satin palette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            opacity: webglOk ? 0 : 1,
            background:
              "radial-gradient(ellipse at 72% 28%, rgba(233,138,184,0.45), transparent 55%), radial-gradient(ellipse at 28% 72%, rgba(201,22,112,0.38), transparent 55%), radial-gradient(ellipse at 50% 50%, #4e0a2c 0%, #14040c 100%)",
          }}
        />

        <canvas
          key="raspberry-c91670"
          data-sk-canvas=""
          aria-hidden="true"
          className="block h-full w-full"
        />
      </div>

      {/* Compact Key Light Inspector (hidden <= 1040px and if WebGL unavailable) */}
      {webglOk && (
        <div
          ref={inspectorRef}
          className="pointer-events-auto hidden min-[1041px]:block absolute right-8 bottom-24 z-20 w-[212px] rounded-[16px] p-3.5 text-[#fdf2f7]"
          style={{
            background: "rgba(38, 10, 24, 0.62)",
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            boxShadow:
              "inset 0 0 0 1px rgba(255,255,255,0.15), 0 24px 48px -18px rgba(20,4,12,0.75)",
          }}
        >
          <div className="mb-2.5 flex items-baseline justify-between text-[11px]">
            <span className="font-medium text-[#f6f2ff]">Key light</span>
            <span className="text-[#c9bfe0]/75">Drag to aim</span>
          </div>

          <div
            ref={padRef}
            role="slider"
            tabIndex={0}
            aria-label="Key light"
            aria-valuemin={0}
            aria-valuemax={359}
            aria-valuenow={ariaState.bearing}
            aria-valuetext={ariaState.text}
            onPointerDown={handlePadPointerDown}
            onPointerMove={handlePadPointerMove}
            onPointerUp={handlePadPointerUp}
            onPointerCancel={handlePadPointerUp}
            onKeyDown={handlePadKeyDown}
            className="relative aspect-[6/5] w-full overflow-hidden rounded-[10px] cursor-crosshair focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5d5e5] touch-none"
            style={{
              background: "rgba(20, 4, 12, 0.55)",
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)",
            }}
          >
            {/* 64px faint light pool */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                left: `${bulbLeftPct}%`,
                top: `${bulbTopPct}%`,
                background:
                  "radial-gradient(circle, rgba(233,138,184,0.38) 0%, transparent 72%)",
              }}
            />

            <svg
              aria-hidden="true"
              viewBox="-90 -75 180 150"
              className="absolute inset-0 h-full w-full"
            >
              {/* Dashed elevation rings: 75°, 60°, 45° */}
              <circle cx="0" cy="0" r="22.8" fill="none" stroke="rgba(246,242,255,0.18)" strokeDasharray="3 4" strokeWidth="0.8" />
              <circle cx="0" cy="0" r="49.1" fill="none" stroke="rgba(246,242,255,0.18)" strokeDasharray="3 4" strokeWidth="0.8" />
              <circle cx="0" cy="0" r="85" fill="none" stroke="rgba(246,242,255,0.16)" strokeDasharray="3 4" strokeWidth="0.8" />

              {/* Edge midpoint ticks */}
              <line x1="0" y1="-75" x2="0" y2="-69" stroke="rgba(246,242,255,0.28)" strokeWidth="1" />
              <line x1="0" y1="75" x2="0" y2="69" stroke="rgba(246,242,255,0.28)" strokeWidth="1" />
              <line x1="-90" y1="0" x2="-84" y2="0" stroke="rgba(246,242,255,0.28)" strokeWidth="1" />
              <line x1="90" y1="0" x2="84" y2="0" stroke="rgba(246,242,255,0.28)" strokeWidth="1" />

              {/* Center fabric plus */}
              <line x1="-5" y1="0" x2="5" y2="0" stroke="rgba(246,242,255,0.5)" strokeWidth="1" />
              <line x1="0" y1="-5" x2="0" y2="5" stroke="rgba(246,242,255,0.5)" strokeWidth="1" />

              {/* Beam line from center to light */}
              <line
                x1="0"
                y1="0"
                x2={bx}
                y2={by}
                stroke="rgba(233,138,184,0.65)"
                strokeWidth="1.2"
              />
            </svg>

            {/* 12px glowing bulb */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fbe4ef]"
              style={{
                left: `${bulbLeftPct}%`,
                top: `${bulbTopPct}%`,
                boxShadow: "0 0 12px 3px rgba(201,22,112,0.85)",
              }}
            />
          </div>

          <dl className="mt-2.5 grid grid-cols-2 gap-2 text-[11px]">
            <div>
              <dt className="text-[#c9bfe0]/65">From</dt>
              <dd className="font-medium text-[#f6f2ff]">{readout.direction}</dd>
            </div>
            <div className="text-right">
              <dt className="text-[#c9bfe0]/65">Elevation</dt>
              <dd className="font-medium tabular-nums text-[#f6f2ff]">
                {readout.elevation}°
              </dd>
            </div>
          </dl>
        </div>
      )}
    </>
  );
}
