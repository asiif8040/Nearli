"use client";

import React, { useEffect, useRef } from "react";

const VERT_SRC = `
  precision highp float;
  attribute vec2 aTargetSilhouette; // Abstract reaching human form (side * x, y)
  attribute vec2 aHeartTarget;      // Parametric heart shape around (0, 0.08) for connection moment
  attribute vec2 aStreamSeed;       // (u along stream [0..1], v perpendicular offset)
  attribute float aSide;            // -1.0 = left, +1.0 = right
  attribute float aColorIdx;        // 0..1 palette blend
  attribute float aSize;            // base particle radius
  attribute float aRand;            // random seed [0..1]
  attribute float aKind;            // 0 = dust/stream, 1 = floating heart, 2 = 4-pt sparkle, 3 = center heart mote

  uniform float uTime;
  uniform float uAspect;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  uniform float uPointerStrength;
  uniform vec2 uDelayedPointer;
  uniform float uEntrance;          // 0..1 gentle scroll-triggered entrance
  uniform float uPhaseOverride;     // >= 0 for reduced-motion still frame

  varying float vAlpha;
  varying float vColorIdx;
  varying float vBurstGlow;
  varying float vKind;
  varying float vAngle;
  varying float vRand;
  varying float vPinkTrail;

  float phaseWeight(float t, float start, float peakStart, float peakEnd, float end) {
    float a = smoothstep(start, peakStart, t);
    float b = 1.0 - smoothstep(peakEnd, end, t);
    return a * b;
  }

  void main() {
    float cycle = uPhaseOverride >= 0.0 ? uPhaseOverride : mod(uTime, 16.0) / 16.0;
    vKind = aKind;
    vAngle = 0.0;
    vBurstGlow = 0.0;
    vRand = aRand;
    vPinkTrail = 0.0;

    float depth = (aKind == 1.0) ? 1.35 : (aKind == 2.0 ? 1.2 : 0.85);
    vec2 parallax = uPointer * uPointerStrength * 0.025 * (depth - 0.85);

    vec2 pos;
    float alphaBase = 0.38;
    float ptSize = aSize;

    if (aKind == 1.0) {
      // --- 1. FLOATING RASPBERRY-PINK PARTICLE HEARTS ---
      float emerge = smoothstep(0.10, 0.30, cycle) * (1.0 - smoothstep(0.86, 0.99, cycle));
      float drift = mod(uTime * (0.045 + aRand * 0.055) + aStreamSeed.x, 1.0);
      float baseX = mix(aSide * 0.50, (aStreamSeed.y - 0.5) * 0.64, 0.62);
      baseX += sin(uTime * 0.6 + aRand * 6.28318) * 0.05;
      float baseY = -0.34 + drift * 0.95;
      pos = vec2(baseX, baseY);

      if (aRand > 0.72) {
        pos += (uDelayedPointer - pos) * (0.14 * uPointerStrength);
      }

      vAngle = sin(uTime * 0.7 + aRand * 12.0) * 0.24;
      float lifeFade = smoothstep(0.0, 0.16, drift) * (1.0 - smoothstep(0.68, 1.0, drift));
      alphaBase = (0.48 + 0.42 * aRand) * lifeFade * (0.45 + 0.55 * emerge);
      ptSize = aSize * (1.15 + 0.32 * sin(uTime * 1.15 + aRand * 8.0));
      vBurstGlow = phaseWeight(cycle, 0.48, 0.56, 0.63, 0.74) * 0.6;
    } else if (aKind == 2.0) {
      // --- 2. TWINKLING SPARKLES & BURST WAVE ---
      float twinkle = pow(0.5 + 0.5 * sin(uTime * (1.6 + aRand * 2.8) + aRand * 37.0), 3.0);
      float ringWave = phaseWeight(cycle, 0.50, 0.57, 0.64, 0.76);
      float waveProgress = smoothstep(0.50, 0.76, cycle);

      float trailX = aSide * mix(1.05, 0.06 + aStreamSeed.x * 0.62, smoothstep(0.0, 0.45, cycle));
      float trailY = -0.04 + sin(aStreamSeed.x * 5.0 - uTime * 1.0 + aSide) * 0.18 + (aStreamSeed.y - 0.5) * 0.42;
      vec2 trailPos = vec2(trailX, trailY);

      float ang = aRand * 6.2831853;
      float rad = 0.06 + waveProgress * (0.44 + aStreamSeed.x * 0.48);
      vec2 burstPos = vec2(cos(ang) * rad * 0.78, sin(ang) * rad * 0.96 + 0.09);

      pos = mix(trailPos, burstPos, ringWave * (0.68 + 0.32 * aStreamSeed.y));

      vec2 diff = pos - uPointer;
      diff.x *= uAspect;
      float attract = exp(-dot(diff, diff) / 0.14) * uPointerStrength;
      pos -= (pos - uPointer) * attract * 0.11;

      vAngle = uTime * 0.3 + aRand * 3.14;
      vBurstGlow = ringWave * 0.92;
      alphaBase = (0.24 + 0.68 * twinkle) * (0.75 + 0.55 * ringWave);
      ptSize = aSize * (0.9 + 0.65 * twinkle + 0.5 * ringWave);
    } else if (aKind == 3.0) {
      // --- 3. SMALL LUMINOUS HEART FORMED BETWEEN HANDS ---
      float heartEnv = phaseWeight(cycle, 0.40, 0.50, 0.62, 0.75);
      float pulse = 1.0 + 0.07 * sin(uTime * 3.2);
      vec2 dispersed = aHeartTarget * (1.8 + aStreamSeed.x * 1.5) + vec2(aSide * 0.28, -0.08 + (aStreamSeed.y - 0.5) * 0.4);
      vec2 formed = vec2(0.0, 0.09) + aHeartTarget * pulse;

      pos = mix(dispersed, formed, heartEnv);
      pos += vec2(sin(uTime * 0.9 + aRand * 9.0), cos(uTime * 0.8 + aRand * 7.0)) * 0.005;
      vBurstGlow = heartEnv * 0.95;
      alphaBase = heartEnv * (0.62 + 0.32 * aRand);
      ptSize = aSize * (1.05 + 0.35 * heartEnv);
    } else {
      // --- 4. MAIN NUDE & BEIGE STREAMS -> SILHOUETTES -> MERGED WAVE ---
      float approach = smoothstep(0.0, 0.34, cycle);
      float streamX = aSide * mix(1.22, 0.22 + (1.0 - aStreamSeed.x) * 0.72, approach);
      float waveLocal = sin(aStreamSeed.x * 5.2 - uTime * 1.08 + aSide * 1.2) * 0.16;
      float waveRibbon = (aStreamSeed.y - 0.5) * (0.24 + 0.16 * sin(aStreamSeed.x * 3.1 + aRand * 6.28));
      vec2 streamPos = vec2(streamX, -0.05 + waveLocal + waveRibbon);

      float breathe = sin(uTime * 1.0 + aRand * 4.0) * 0.011;
      float reachPull = smoothstep(0.26, 0.52, cycle) * 0.068;
      vec2 silPos = aTargetSilhouette + vec2(-aSide * reachPull, breathe);
      silPos += vec2(sin(uTime * 0.6 + aRand * 9.0), cos(uTime * 0.52 + aRand * 7.0)) * 0.007;

      float burstEnv = phaseWeight(cycle, 0.52, 0.59, 0.63, 0.74);
      float bAng = aRand * 6.2831853 + aStreamSeed.x * 3.14;
      float bRad = (0.04 + 0.52 * pow(aStreamSeed.x, 0.75)) * smoothstep(0.52, 0.66, cycle);
      vec2 burstPos = vec2(cos(bAng) * bRad * 0.72, sin(bAng) * bRad * 0.92 + 0.06);

      float uAll = aSide < 0.0 ? (0.5 - aStreamSeed.x * 0.5) : (0.5 + aStreamSeed.x * 0.5);
      float mx = (uAll * 2.0 - 1.0) * 1.18;
      float mWave = sin(mx * 3.1 - uTime * 0.92) * 0.14 + sin(mx * 6.2 + uTime * 0.58) * 0.048;
      float mSpread = (aStreamSeed.y - 0.5) * (0.28 + 0.12 * cos(mx * 2.4));
      vec2 mergedPos = vec2(mx, -0.02 + mWave + mSpread);

      float wSil = phaseWeight(cycle, 0.20, 0.34, 0.54, 0.66);
      float wBurst = burstEnv * smoothstep(0.75, 0.15, length(aTargetSilhouette));
      float wMerged = phaseWeight(cycle, 0.60, 0.72, 0.89, 0.99);

      pos = mix(streamPos, silPos, wSil);
      pos = mix(pos, burstPos, wBurst * 0.58);
      pos = mix(pos, mergedPos, wMerged);

      // Subtle pink light trail on inner ribbon between the two approaching streams
      vPinkTrail = smoothstep(0.32, 0.04, abs(pos.x)) * (aRand > 0.78 ? 0.65 : 0.16);

      vec2 diff = pos - uPointer;
      diff.x *= uAspect;
      float d2 = dot(diff, diff);
      float pull = exp(-d2 / 0.12) * uPointerStrength;
      pos -= (pos - uPointer) * pull * 0.08;
      pos.y += sin(d2 * 16.0 - uTime * 2.2) * pull * 0.014;

      float centerGlow = phaseWeight(cycle, 0.50, 0.57, 0.64, 0.75) * smoothstep(0.28, 0.0, length(pos - vec2(0.0, 0.08)));
      vBurstGlow = centerGlow;
      float shimmer = 0.78 + 0.22 * sin(uTime * 1.3 + aRand * 12.0);
      alphaBase = (0.35 + centerGlow * 0.52) * shimmer;
    }

    pos += parallax;
    pos.y -= (1.0 - uEntrance) * 0.05;
    gl_Position = vec4(pos, 0.0, 1.0);

    float edgeFade = 1.0 - smoothstep(0.95, 1.24, abs(pos.x));
    vAlpha = clamp(alphaBase * edgeFade * uEntrance, 0.0, 0.92);
    vColorIdx = aColorIdx;
    gl_PointSize = clamp(ptSize * uPixelRatio, 1.2, 22.0 * uPixelRatio);
  }
`;

const FRAG_SRC = `
  precision mediump float;
  varying float vAlpha;
  varying float vColorIdx;
  varying float vBurstGlow;
  varying float vKind;
  varying float vAngle;
  varying float vRand;
  varying float vPinkTrail;

  void main() {
    if (vAlpha <= 0.004) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);

    float ca = cos(vAngle);
    float sa = sin(vAngle);
    vec2 p = vec2(uv.x * ca - uv.y * sa, uv.x * sa + uv.y * ca);

    float shape = 0.0;
    float heartCore = 0.0;

    if (vKind == 1.0) {
      // Elegant, softly glowing raspberry-pink heart SDF
      vec2 q = vec2(p.x * 2.55, -p.y * 2.55 + 0.14);
      q.x = abs(q.x);
      float a = q.x * q.x + pow(q.y - pow(max(q.x, 0.001), 0.68) * 0.66, 2.0);
      float edge = 1.0 - smoothstep(0.32, 0.68, a);
      float halo = exp(-a * 3.6) * 0.42;
      heartCore = edge;
      shape = clamp(edge + halo, 0.0, 1.0);
    } else if (vKind == 2.0) {
      // Delicate four-point star sparkle
      vec2 ap = abs(p * 2.0);
      float crossA = exp(-ap.x * 7.5) * exp(-ap.y * 2.2);
      float crossB = exp(-ap.y * 7.5) * exp(-ap.x * 2.2);
      float core = exp(-dot(ap, ap) * 8.5);
      shape = clamp((crossA + crossB) * 0.72 + core * 0.9, 0.0, 1.0);
    } else {
      float r = length(uv);
      if (r > 0.5) discard;
      shape = pow(1.0 - r * 2.0, 1.85);
    }

    if (shape <= 0.008) discard;

    // Accent palette (signature #C91670 raspberry pink)
    vec3 raspberry = vec3(0.788, 0.086, 0.439); // #C91670
    vec3 softPink  = vec3(0.914, 0.541, 0.722); // #E98AB8
    vec3 paleBlush = vec3(0.961, 0.835, 0.898); // #F5D5E5

    // Main neutral wave palette
    vec3 ivory     = vec3(0.969, 0.953, 0.929); // #F7F3ED
    vec3 sandBeige = vec3(0.847, 0.773, 0.702); // #D8C5B3
    vec3 warmTaupe = vec3(0.667, 0.592, 0.533); // #AA9788

    vec3 col;

    if (vKind == 1.0) {
      // Floating hearts: unmistakably raspberry pink with soft pink glow & blush tip
      col = mix(raspberry, softPink, vColorIdx * 0.55);
      col = mix(col, paleBlush, (1.0 - heartCore) * 0.25 + vBurstGlow * 0.35);
    } else if (vKind == 3.0) {
      // Central luminous heart formed between hands
      col = mix(raspberry, softPink, 0.38 + vColorIdx * 0.4);
      col = mix(col, paleBlush, vBurstGlow * 0.45);
    } else if (vKind == 2.0) {
      // Selected twinkling sparkles in raspberry pink / soft pink, rest pale blush / ivory
      if (vRand > 0.48) {
        col = mix(raspberry, softPink, vColorIdx);
      } else {
        col = mix(paleBlush, ivory, vColorIdx);
      }
      col = mix(col, softPink, vBurstGlow * 0.42);
    } else {
      // Main flowing waves retain elegant nude & beige tones
      if (vColorIdx < 0.45) {
        col = mix(ivory, sandBeige, vColorIdx / 0.45);
      } else {
        col = mix(sandBeige, warmTaupe, (vColorIdx - 0.45) / 0.55);
      }
      // Subtle pink light trails between the two streams & luminous burst when hands touch
      col = mix(col, softPink, vPinkTrail * 0.55);
      col = mix(col, mix(raspberry, paleBlush, 0.48), vBurstGlow * 0.72);
    }

    float alpha = vAlpha * shape;
    gl_FragColor = vec4(col * alpha, alpha);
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

function sampleSilhouettePoint(side: number): [number, number] {
  const zone = Math.random();
  let lx = 0;
  let ly = 0;

  if (zone < 0.16) {
    const ang = Math.random() * Math.PI * 2;
    const rad = Math.sqrt(Math.random());
    lx = -0.34 + Math.cos(ang) * rad * 0.065;
    ly = 0.34 + Math.sin(ang) * rad * 0.115;
  } else if (zone < 0.56) {
    const t = Math.random();
    ly = 0.22 - t * 0.86;
    const width = 0.085 + t * 0.15 + Math.sin(t * 3.2) * 0.035;
    const offset = (Math.random() - 0.5) * width;
    const lean = (1.0 - t) * 0.055;
    lx = -0.35 + lean + offset;
  } else if (zone < 0.88) {
    const t = Math.random();
    const thickness = 0.032 * (1.0 - t * 0.55);
    const armX = -0.28 + t * 0.245;
    const armY = 0.14 - Math.sin(t * 1.45) * 0.085 + t * t * 0.045;
    lx = armX + (Math.random() - 0.5) * thickness;
    ly = armY + (Math.random() - 0.5) * thickness;
  } else {
    const t = Math.random();
    lx = -0.058 + t * 0.04;
    ly = 0.098 + (Math.random() - 0.5) * 0.022;
  }

  return [-side * lx, ly];
}

function sampleHeartPoint(): [number, number] {
  const t = Math.random() * Math.PI * 2;
  const fill = 0.7 + Math.random() * 0.32;
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return [(x / 16) * 0.1 * fill, (y / 16) * 0.15 * fill];
}

function buildParticles(isMobile: boolean) {
  const dustCount = isMobile ? 1900 : 4200;
  const heartCount = isMobile ? 44 : 100;
  const sparkleCount = isMobile ? 150 : 340;
  const centerHeartCount = isMobile ? 120 : 260;
  const total = dustCount + heartCount + sparkleCount + centerHeartCount;

  const silhouette = new Float32Array(total * 2);
  const heartTarget = new Float32Array(total * 2);
  const streamSeed = new Float32Array(total * 2);
  const sideArr = new Float32Array(total);
  const colorArr = new Float32Array(total);
  const sizeArr = new Float32Array(total);
  const randArr = new Float32Array(total);
  const kindArr = new Float32Array(total);

  let i = 0;

  for (let n = 0; n < dustCount; n++, i++) {
    const side = n % 2 === 0 ? -1 : 1;
    const [sx, sy] = sampleSilhouettePoint(side);
    silhouette[i * 2] = sx;
    silhouette[i * 2 + 1] = sy;
    streamSeed[i * 2] = Math.random();
    streamSeed[i * 2 + 1] = Math.random();
    sideArr[i] = side;
    colorArr[i] = side < 0 ? Math.random() * 0.6 : 0.35 + Math.random() * 0.65;
    sizeArr[i] = 1.6 + Math.pow(Math.random(), 2.1) * 3.6;
    randArr[i] = Math.random();
    kindArr[i] = 0;
  }

  for (let n = 0; n < heartCount; n++, i++) {
    const side = n % 2 === 0 ? -1 : 1;
    streamSeed[i * 2] = Math.random();
    streamSeed[i * 2 + 1] = Math.random();
    sideArr[i] = side;
    colorArr[i] = Math.random();
    sizeArr[i] = 7.0 + Math.random() * 8.5;
    randArr[i] = Math.random();
    kindArr[i] = 1;
  }

  for (let n = 0; n < sparkleCount; n++, i++) {
    const side = n % 2 === 0 ? -1 : 1;
    streamSeed[i * 2] = Math.random();
    streamSeed[i * 2 + 1] = Math.random();
    sideArr[i] = side;
    colorArr[i] = Math.random();
    sizeArr[i] = 5.2 + Math.pow(Math.random(), 1.8) * 9.5;
    randArr[i] = Math.random();
    kindArr[i] = 2;
  }

  for (let n = 0; n < centerHeartCount; n++, i++) {
    const side = n % 2 === 0 ? -1 : 1;
    const [hx, hy] = sampleHeartPoint();
    heartTarget[i * 2] = hx;
    heartTarget[i * 2 + 1] = hy;
    streamSeed[i * 2] = Math.random();
    streamSeed[i * 2 + 1] = Math.random();
    sideArr[i] = side;
    colorArr[i] = Math.random();
    sizeArr[i] = 2.0 + Math.random() * 3.0;
    randArr[i] = Math.random();
    kindArr[i] = 3;
  }

  return { silhouette, heartTarget, streamSeed, sideArr, colorArr, sizeArr, randArr, kindArr, total };
}

export function FooterParticles() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const canvas = root.querySelector("canvas[data-fp-canvas]") as HTMLCanvasElement | null;
    const fallback = root.querySelector("[data-fp-fallback]") as HTMLElement | null;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      premultipliedAlpha: true,
      powerPreference: "low-power",
    });

    if (!gl) {
      if (fallback) fallback.style.opacity = "1";
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      if (fallback) fallback.style.opacity = "1";
      return;
    }

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      if (fallback) fallback.style.opacity = "1";
      return;
    }

    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const isMobile = window.innerWidth < 760;
    const data = buildParticles(isMobile);

    const buffers: WebGLBuffer[] = [];
    const bindAttr = (name: string, arr: Float32Array, size: number) => {
      const loc = gl.getAttribLocation(program, name);
      if (loc < 0) return;
      const buf = gl.createBuffer();
      if (!buf) return;
      buffers.push(buf);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };

    bindAttr("aTargetSilhouette", data.silhouette, 2);
    bindAttr("aHeartTarget", data.heartTarget, 2);
    bindAttr("aStreamSeed", data.streamSeed, 2);
    bindAttr("aSide", data.sideArr, 1);
    bindAttr("aColorIdx", data.colorArr, 1);
    bindAttr("aSize", data.sizeArr, 1);
    bindAttr("aRand", data.randArr, 1);
    bindAttr("aKind", data.kindArr, 1);

    const uTime = gl.getUniformLocation(program, "uTime");
    const uAspect = gl.getUniformLocation(program, "uAspect");
    const uPixelRatio = gl.getUniformLocation(program, "uPixelRatio");
    const uPointer = gl.getUniformLocation(program, "uPointer");
    const uPointerStrength = gl.getUniformLocation(program, "uPointerStrength");
    const uDelayedPointer = gl.getUniformLocation(program, "uDelayedPointer");
    const uEntrance = gl.getUniformLocation(program, "uEntrance");
    const uPhaseOverride = gl.getUniformLocation(program, "uPhaseOverride");

    let aspect = 1;
    let dpr = 1;

    const resize = () => {
      const rect = root.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      canvas.width = w;
      canvas.height = h;
      aspect = Math.max(0.2, rect.width / Math.max(1, rect.height));
      gl.viewport(0, 0, w, h);
    };

    resize();

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId: number | null = null;
    let visible = false;
    let entrance = reducedMotion ? 1.0 : 0.0;
    let running = true;
    const startTime = performance.now();

    let targetX = 0;
    let targetY = 0;
    let ptrX = 0;
    let ptrY = 0;
    let delayedX = 0;
    let delayedY = 0;
    let ptrStrength = 0;
    let lastMove = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      if (e.clientY < rect.top - 60 || e.clientY > rect.bottom + 60) return;
      targetX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      targetY = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      ptrStrength = 1.0;
      lastMove = performance.now();
    };

    const renderFrame = (now: number) => {
      const t = (now - startTime) * 0.001;
      ptrX += (targetX - ptrX) * 0.07;
      ptrY += (targetY - ptrY) * 0.07;
      delayedX += (ptrX - delayedX) * 0.025;
      delayedY += (ptrY - delayedY) * 0.025;

      if (visible && entrance < 1.0) {
        entrance = Math.min(1.0, entrance + 0.025);
      }

      if ((now - lastMove) * 0.001 > 0.14) {
        ptrStrength *= 0.965;
        if (ptrStrength < 0.005) ptrStrength = 0;
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, t);
      gl.uniform1f(uAspect, aspect);
      gl.uniform1f(uPixelRatio, dpr);
      gl.uniform2f(uPointer, ptrX, ptrY);
      gl.uniform1f(uPointerStrength, ptrStrength);
      gl.uniform2f(uDelayedPointer, delayedX, delayedY);
      gl.uniform1f(uEntrance, entrance);
      gl.uniform1f(uPhaseOverride, reducedMotion ? 0.56 : -1.0);

      gl.drawArrays(gl.POINTS, 0, data.total);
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

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible) wake();
      },
      { rootMargin: "120px" }
    );
    io.observe(root);

    renderFrame(performance.now());

    const ro = new ResizeObserver(() => {
      resize();
      if (reducedMotion) renderFrame(performance.now());
    });
    ro.observe(root);

    const onVisibility = () => {
      if (!document.hidden) wake();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Lightweight fallback for unsupported devices */}
      <div
        data-fp-fallback=""
        className="absolute inset-0 opacity-0 transition-opacity duration-500"
        style={{
          backgroundImage:
            "radial-gradient(circle at 38% 55%, rgba(216,197,179,0.18), transparent 34%), radial-gradient(circle at 62% 55%, rgba(170,151,136,0.18), transparent 34%), radial-gradient(circle at 50% 48%, rgba(201,22,112,0.16), transparent 22%)",
        }}
      />

      <canvas
        data-fp-canvas=""
        aria-hidden="true"
        className="block h-full w-full opacity-95"
      />

      {/* Subtle espresso vignette with a faint blush center glow keeping footer text crisp */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 54%, rgba(201,22,112,0.06) 0%, rgba(48,40,35,0.44) 68%, rgba(48,40,35,0.82) 100%), linear-gradient(to bottom, rgba(48,40,35,0.52) 0%, rgba(48,40,35,0.08) 28%, rgba(48,40,35,0.08) 78%, rgba(48,40,35,0.58) 100%)",
        }}
      />
    </div>
  );
}
