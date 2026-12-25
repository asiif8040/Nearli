"use client";

import React, { useEffect, useRef } from "react";

const VERT_SRC = `
  precision highp float;
  attribute vec2 aGrid;

  uniform float uTime;
  uniform float uScroll;
  uniform float uAspect;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  uniform float uWakeStrength;
  uniform float uFocalDepth;

  varying float vAlpha;
  varying float vSoft;

  float surfaceHeight(vec2 p, float t) {
    // Long rolling swell + cross current + fine ripples
    float h = 0.0;
    h += 0.92 * sin(p.x * 0.28 + t * 0.48 + p.y * 0.08);
    h += 0.42 * sin(p.y * 0.42 - t * 0.34 + p.x * 0.14);
    h += 0.14 * sin((p.x * 0.85 - p.y * 0.72) + t * 0.92);

    // Slow drifting Gaussian fold
    float foldX = sin(t * 0.17) * 7.5;
    float foldY = cos(t * 0.13) * 5.0;
    vec2 d = p - vec2(foldX, foldY);
    h += 1.05 * exp(-dot(d, d) / 42.0);

    // Far edge rising like a wave about to break
    float far = smoothstep(-4.0, 18.0, p.y);
    h += far * far * 3.1;

    return h;
  }

  void main() {
    vec2 p = aGrid;
    float h = surfaceHeight(p, uTime);

    // Finite-difference normal
    float eps = 0.12;
    float hx = surfaceHeight(p + vec2(eps, 0.0), uTime);
    float hy = surfaceHeight(p + vec2(0.0, eps), uTime);
    vec3 normal = normalize(vec3(h - hx, eps, h - hy));

    // Camera transform with subtle scroll dolly
    vec3 camPos = vec3(0.0, 6.2 - uScroll * 1.1, 16.5 - uScroll * 3.2);
    vec3 world = vec3(p.x, h, -p.y);

    // Pitch camera slightly downward
    vec3 rel = world - camPos;
    float pitch = 0.36;
    float cp = cos(pitch);
    float sp = sin(pitch);
    vec3 view = vec3(
      rel.x,
      rel.y * cp - rel.z * sp,
      rel.y * sp + rel.z * cp
    );

    float depth = -view.z;
    if (depth < 1.2) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vAlpha = 0.0;
      vSoft = 0.5;
      return;
    }

    float fov = 1.65;
    vec2 ndc = vec2((view.x * fov) / (depth * uAspect), (view.y * fov) / depth);

    // Pointer wake in aspect-corrected screen space
    vec2 diff = (ndc - uPointer);
    diff.x *= uAspect;
    float wake = exp(-dot(diff, diff) / 0.095) * uWakeStrength;
    if (wake > 0.001) {
      ndc.y -= wake * 0.085;
      h -= wake * 1.4;
    }

    gl_Position = vec4(ndc, 0.0, 1.0);

    // Depth-of-field circle of confusion
    float aperture = 1.15;
    float coc = abs(depth - uFocalDepth) * aperture * 0.085;
    float ptSize = clamp((1.15 + coc * 16.0) * uPixelRatio, 1.0, 26.0 * uPixelRatio);
    gl_PointSize = ptSize;

    // Upper-left light source with fourth-power specular sheen + tiny floor
    vec3 lightDir = normalize(vec3(-0.62, 0.72, 0.32));
    float spec = pow(max(dot(normal, lightDir), 0.0), 4.0);
    float brightness = 0.065 + spec * 0.92;

    // Edge fade, near camera fade, far distance fade
    float edgeX = 1.0 - smoothstep(14.0, 22.0, abs(p.x));
    float edgeY = smoothstep(-14.0, -8.5, p.y) * (1.0 - smoothstep(13.5, 20.5, p.y));
    float nearFade = smoothstep(3.5, 7.2, depth);
    float farFade = 1.0 - smoothstep(26.0, 44.0, depth);
    float fade = edgeX * edgeY * nearFade * farFade;

    // Dim bokeh as it grows larger so dense overlaps never burn out
    float dofDim = 1.0 / (1.0 + 1.6 * coc * coc);
    vAlpha = clamp(brightness * fade * dofDim * 0.58, 0.0, 0.85);
    vSoft = clamp(0.16 + coc * 0.65, 0.16, 0.5);
  }
`;

const FRAG_SRC = `
  precision mediump float;
  varying float vAlpha;
  varying float vSoft;

  void main() {
    if (vAlpha <= 0.002) discard;
    vec2 c = gl_PointCoord - vec2(0.5);
    float r = length(c);
    if (r > 0.5) discard;
    float mask = smoothstep(0.5, 0.5 - vSoft, r);
    // Warm-neutral monochrome ink brightness (no color accent)
    float luma = vAlpha * mask;
    gl_FragColor = vec4(vec3(luma * 0.95, luma * 0.94, luma * 0.92), luma);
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

function buildGridPoints(cols: number, rows: number): Float32Array {
  const data = new Float32Array(cols * rows * 2);
  const spanX = 44.0;
  const spanY = 34.0;
  const stepX = spanX / cols;
  const stepY = spanY / rows;
  let k = 0;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 1 ? stepX * 0.5 : 0;
    const py = -14.0 + r * stepY;
    for (let c = 0; c < cols; c++) {
      const px = -spanX * 0.5 + c * stepX + offset;
      data[k++] = px;
      data[k++] = py;
    }
  }
  return data;
}

function mountMonochromeWave(root: HTMLElement): () => void {
  const canvas = root.querySelector("canvas[data-mw-canvas]") as HTMLCanvasElement | null;
  const fallback = root.querySelector("[data-mw-fallback]") as HTMLElement | null;
  if (!canvas) return () => {};

  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: "high-performance",
  });

  if (!gl) {
    if (fallback) fallback.style.opacity = "1";
    return () => {};
  }

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) {
    if (fallback) fallback.style.opacity = "1";
    return () => {};
  }

  const program = gl.createProgram();
  if (!program) return () => {};
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (fallback) fallback.style.opacity = "1";
    return () => {};
  }

  gl.useProgram(program);
  gl.enable(gl.BLEND);
  // Screen blending so dense overlaps glow smoothly without clipping to white
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);

  const aGrid = gl.getAttribLocation(program, "aGrid");
  const uTime = gl.getUniformLocation(program, "uTime");
  const uScroll = gl.getUniformLocation(program, "uScroll");
  const uAspect = gl.getUniformLocation(program, "uAspect");
  const uPixelRatio = gl.getUniformLocation(program, "uPixelRatio");
  const uPointer = gl.getUniformLocation(program, "uPointer");
  const uWakeStrength = gl.getUniformLocation(program, "uWakeStrength");
  const uFocalDepth = gl.getUniformLocation(program, "uFocalDepth");

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(aGrid);
  gl.vertexAttribPointer(aGrid, 2, gl.FLOAT, false, 0, 0);

  let pointCount = 0;
  let lastMobile: boolean | null = null;
  let pixelRatio = 1;
  let aspect = 1;
  let width = 1;
  let height = 1;

  const rebuildGrid = () => {
    const isMobile = window.innerWidth < 760;
    if (lastMobile === isMobile) return;
    lastMobile = isMobile;
    const cols = isMobile ? 230 : 460;
    const rows = isMobile ? 210 : 380;
    const points = buildGridPoints(cols, rows);
    pointCount = cols * rows;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  };

  const resize = () => {
    const rect = root.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const maxPixels = 2_200_000;
    let w = Math.max(1, Math.round(rect.width * dpr));
    let h = Math.max(1, Math.round(rect.height * dpr));
    if (w * h > maxPixels) {
      const s = Math.sqrt(maxPixels / (w * h));
      w = Math.max(1, Math.round(w * s));
      h = Math.max(1, Math.round(h * s));
    }
    width = w;
    height = h;
    aspect = Math.max(0.2, rect.width / Math.max(1, rect.height));
    pixelRatio = dpr;
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
    rebuildGrid();
  };

  resize();

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let rafId: number | null = null;
  let visible = true;
  let running = true;
  const startTime = performance.now();

  let targetPointerX = 0;
  let targetPointerY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let wakeStrength = 0;
  let lastMoveTime = 0;
  let scrollProgress = 0;

  const updateScroll = () => {
    const rect = root.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    // Progress from 0 when entering bottom of viewport to 1 at bottom of page
    scrollProgress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height * 0.5)));
  };

  const onPointerMove = (e: PointerEvent) => {
    const rect = root.getBoundingClientRect();
    if (e.clientY < rect.top - 40 || e.clientY > rect.bottom + 40) return;
    targetPointerX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    targetPointerY = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
    wakeStrength = 1.0;
    lastMoveTime = performance.now();
  };

  const renderFrame = (now: number) => {
    const elapsed = (now - startTime) * 0.001;
    pointerX += (targetPointerX - pointerX) * 0.08;
    pointerY += (targetPointerY - pointerY) * 0.08;

    // Wake decays smoothly over ~3 seconds after pointer stops
    const sinceMove = (now - lastMoveTime) * 0.001;
    if (sinceMove > 0.08) {
      wakeStrength *= Math.pow(0.28, 0.016);
      if (wakeStrength < 0.002) wakeStrength = 0;
    }

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uTime, elapsed);
    gl.uniform1f(uScroll, scrollProgress);
    gl.uniform1f(uAspect, aspect);
    gl.uniform1f(uPixelRatio, pixelRatio);
    gl.uniform2f(uPointer, pointerX, pointerY);
    gl.uniform1f(uWakeStrength, wakeStrength);
    gl.uniform1f(uFocalDepth, 21.0 - scrollProgress * 4.5);

    gl.drawArrays(gl.POINTS, 0, pointCount);
  };

  const loop = (now: number) => {
    if (!running || !visible || document.hidden || reducedMotion) {
      rafId = null;
      return;
    }
    renderFrame(now);
    rafId = window.requestAnimationFrame(loop);
  };

  const wake = () => {
    if (rafId === null && running && visible && !document.hidden && !reducedMotion) {
      rafId = window.requestAnimationFrame(loop);
    }
  };

  // Initial frame (and single still frame for reduced motion)
  updateScroll();
  renderFrame(performance.now());
  if (!reducedMotion) wake();

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible) wake();
    },
    { rootMargin: "120px" }
  );
  io.observe(root);

  const onVisibility = () => {
    if (!document.hidden) wake();
  };

  const ro = new ResizeObserver(() => {
    resize();
    if (reducedMotion) renderFrame(performance.now());
  });
  ro.observe(root);

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("scroll", updateScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);

  return () => {
    running = false;
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    io.disconnect();
    ro.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("scroll", updateScroll);
    document.removeEventListener("visibilitychange", onVisibility);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
  };
}

export function MonochromeSilkWave() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const api = { mount: mountMonochromeWave };
    (window as unknown as Record<string, unknown>).MonochromeWave = api;

    const el = containerRef.current;
    if (!el) return;
    return mountMonochromeWave(el);
  }, []);

  return (
    <div
      ref={containerRef}
      data-mw=""
      aria-hidden="true"
      className="mw-footer-bg pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Static dotted fallback if WebGL is unavailable */}
      <div
        data-mw-fallback=""
        className="absolute inset-0 opacity-0 transition-opacity duration-500"
        style={{
          backgroundImage:
            "radial-gradient(rgba(242,242,239,0.22) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
          maskImage: "radial-gradient(ellipse at 50% 65%, black 20%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at 50% 65%, black 20%, transparent 78%)",
        }}
      />

      <canvas
        data-mw-canvas=""
        aria-hidden="true"
        className="block h-full w-full opacity-75"
      />

      {/* Soft monochrome vignette & bottom fade so footer text stays crisp */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 18%, rgba(48,40,35,0.68) 0%, rgba(48,40,35,0.25) 55%, rgba(48,40,35,0.08) 100%), linear-gradient(to bottom, rgba(48,40,35,0.45) 0%, transparent 28%, transparent 72%, rgba(36,29,25,0.65) 100%)",
        }}
      />
    </div>
  );
}
