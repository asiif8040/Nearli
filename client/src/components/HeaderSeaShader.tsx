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
  uniform float uLightMode; // 0 = dawn, 1 = day, 2 = dusk, 3 = night
  uniform float uSwell;     // 0.2 .. 2.5
  uniform float uSunShift;  // pointer shift in radians-ish

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  vec3 getSkyPaletteZenith(float m) {
    vec3 dawn  = vec3(0.15, 0.25, 0.56);
    vec3 day   = vec3(0.18, 0.44, 0.78);
    vec3 dusk  = vec3(0.14, 0.10, 0.28);
    vec3 night = vec3(0.02, 0.03, 0.07);
    if (m < 1.0) return mix(dawn, day, m);
    if (m < 2.0) return mix(day, dusk, m - 1.0);
    return mix(dusk, night, clamp(m - 2.0, 0.0, 1.0));
  }

  vec3 getSkyPaletteHorizon(float m) {
    vec3 dawn  = vec3(1.00, 0.72, 0.60);
    vec3 day   = vec3(0.76, 0.88, 0.96);
    vec3 dusk  = vec3(1.00, 0.46, 0.26);
    vec3 night = vec3(0.06, 0.11, 0.22);
    if (m < 1.0) return mix(dawn, day, m);
    if (m < 2.0) return mix(day, dusk, m - 1.0);
    return mix(dusk, night, clamp(m - 2.0, 0.0, 1.0));
  }

  vec3 getDeepWaterColor(float m) {
    vec3 dawn  = vec3(0.04, 0.10, 0.16);
    vec3 day   = vec3(0.02, 0.14, 0.24);
    vec3 dusk  = vec3(0.05, 0.06, 0.14);
    vec3 night = vec3(0.01, 0.02, 0.06);
    if (m < 1.0) return mix(dawn, day, m);
    if (m < 2.0) return mix(day, dusk, m - 1.0);
    return mix(dusk, night, clamp(m - 2.0, 0.0, 1.0));
  }

  vec3 getSunDir(float m) {
    float elev;
    if (m < 1.0) elev = mix(0.11, 0.42, m);
    else if (m < 2.0) elev = mix(0.42, 0.06, m - 1.0);
    else elev = mix(0.06, 0.26, clamp(m - 2.0, 0.0, 1.0));
    return normalize(vec3(uSunShift, elev, -1.0));
  }

  vec3 skyColor(vec3 rd, float m) {
    float y = max(rd.y, 0.0);
    vec3 hor = getSkyPaletteHorizon(m);
    vec3 zen = getSkyPaletteZenith(m);
    vec3 col = mix(hor, zen, 1.0 - exp(-3.2 * y));

    vec3 sd = getSunDir(m);
    float sdot = max(dot(normalize(rd), sd), 0.0);

    // Moon at night (half strength, cool tint)
    float isNight = smoothstep(2.15, 2.95, m);
    vec3 sunCol = mix(vec3(1.0, 0.90, 0.72), vec3(0.76, 0.85, 1.0), isNight);
    float strength = mix(1.0, 0.5, isNight);

    float disc = smoothstep(0.9990, 0.9997, sdot);
    float glareTight = pow(sdot, 420.0) * 1.1;
    float glareWide = pow(sdot, 40.0) * 0.45;
    float warmth = pow(sdot, 6.0) * 0.28;

    col += sunCol * (disc * 2.2 + glareTight + glareWide + warmth) * strength;

    // Round stars from hashed grid at night
    if (isNight > 0.01 && rd.y > 0.02) {
      vec2 suv = rd.xz / (rd.y + 0.15) * 28.0;
      vec2 id = floor(suv);
      vec2 gv = fract(suv) - 0.5;
      float rnd = hash21(id);
      if (rnd > 0.92) {
        vec2 offs = vec2(hash21(id + 1.3), hash21(id + 2.7)) - 0.5;
        float d = length(gv - offs * 0.55);
        float star = smoothstep(0.11, 0.01, d) * (0.65 + 0.35 * sin(uTime * 1.8 + rnd * 40.0));
        col += vec3(0.9, 0.94, 1.0) * star * isNight * smoothstep(0.02, 0.22, rd.y);
      }
    }

    return col;
  }

  void main() {
    float aspect = uRes.x / max(1.0, uRes.y);
    vec2 uv = (vUv - 0.5) * vec2(aspect * 0.55, 1.0);
    float horizon = -0.13;
    vec3 rd = normalize(vec3(uv.x, uv.y - horizon, -1.4));

    vec3 col;
    if (rd.y >= 0.0) {
      col = skyColor(rd, uLightMode);
    } else {
      float t = 1.1 / -rd.y;
      vec2 p = rd.xz * t;

      vec2 dir = normalize(vec2(0.8, 0.6));
      float freq = 1.0;
      float amp = 1.0;
      vec2 slope = vec2(0.0);
      vec2 sampleP = p;

      mat2 rot = mat2(0.766, -0.642, 0.642, 0.766);

      for (int i = 0; i < 7; i++) {
        float speed = sqrt(freq) * 0.95;
        float phase = dot(sampleP, dir) * freq + uTime * speed;
        float w = exp(sin(phase) - 1.0);
        float s = w * cos(phase) * freq;
        float fade = 1.0 / (1.0 + 0.014 * t * freq);

        slope += dir * s * amp * fade;
        sampleP += dir * w * 0.12 * amp * fade;

        dir = rot * dir;
        freq *= 1.72;
        amp *= 0.62;
      }

      float nScale = 1.0 / (0.22 + 1.5 * uSwell);
      vec3 n = normalize(vec3(-slope.x, nScale, -slope.y));
      vec3 view = -rd;
      float ndv = max(dot(n, view), 0.0);
      float fresnel = 0.03 + 0.97 * pow(1.0 - ndv, 5.0);

      vec3 reflDir = reflect(rd, n);
      reflDir.y = abs(reflDir.y);
      vec3 reflCol = skyColor(reflDir, uLightMode);
      vec3 deepCol = getDeepWaterColor(uLightMode);

      col = mix(deepCol, reflCol, fresnel);
      vec3 horCol = getSkyPaletteHorizon(uLightMode);
      float haze = 1.0 - exp(-0.0075 * t);
      col = mix(col, horCol, haze);
    }

    // Film grain (9%)
    float grain = hash21(gl_FragCoord.xy + fract(uTime * 13.7) * 100.0) - 0.5;
    col += grain * 0.09;

    // Gentle exposure clamp
    col = clamp(col, 0.0, 1.0);
    gl_FragColor = vec4(col, 1.0);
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

function getInitialLightMode(): number {
  const h = new Date().getHours();
  if (h < 5) return 3; // night
  if (h < 9) return 0; // dawn
  if (h < 17) return 1; // day
  if (h < 21) return 2; // dusk
  return 3; // night
}

export function HeaderSeaShader() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const canvas = root.querySelector("canvas[data-sea-canvas]") as HTMLCanvasElement | null;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: "low-power",
    });

    if (!gl) {
      setWebglOk(false);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      setWebglOk(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setWebglOk(false);
      return;
    }

    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, "uTime");
    const uRes = gl.getUniformLocation(program, "uRes");
    const uLightMode = gl.getUniformLocation(program, "uLightMode");
    const uSwell = gl.getUniformLocation(program, "uSwell");
    const uSunShift = gl.getUniformLocation(program, "uSunShift");

    const lightMode = getInitialLightMode();
    const swell = 0.6;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 1;
    let height = 1;
    let targetSunShift = 0.08;
    let smoothSunShift = 0.08;
    let rafId: number | null = null;
    let running = true;
    const startTime = performance.now();

    const resize = () => {
      const rect = root.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.round(rect.width * dpr));
      height = Math.max(1, Math.round(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    };

    const renderFrame = (now: number) => {
      const elapsed = reducedMotion ? 1.8 : (now - startTime) * 0.001;
      smoothSunShift += (targetSunShift - smoothSunShift) * 0.04;
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uLightMode, lightMode);
      gl.uniform1f(uSwell, swell);
      gl.uniform1f(uSunShift, smoothSunShift);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      if (!running || document.hidden || reducedMotion) {
        rafId = null;
        return;
      }
      renderFrame(now);
      rafId = window.requestAnimationFrame(loop);
    };

    const wake = () => {
      if (rafId === null && running && !document.hidden && !reducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      targetSunShift = nx * 0.24;
    };

    const onVis = () => {
      if (!document.hidden) wake();
    };

    resize();
    renderFrame(performance.now());
    if (!reducedMotion) wake();

    const ro = new ResizeObserver(() => {
      resize();
      renderFrame(performance.now());
    });
    ro.observe(root);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVis);

    return () => {
      running = false;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVis);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Fallback gradient with hard horizon when WebGL is unavailable */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          opacity: webglOk ? 0 : 1,
          background:
            "linear-gradient(to bottom, #26408f 0%, #ff9b78 58%, #0a1b2b 58.2%, #050c16 100%)",
        }}
      />

      <canvas
        data-sea-canvas=""
        aria-hidden="true"
        className="block h-full w-full"
      />

      {/* Light legible scrim (lets the ocean, glitter, sun/moon, and stars shine through clearly) */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 18% 48%, rgba(247,243,237,0.48) 0%, rgba(247,243,237,0.16) 52%, rgba(247,243,237,0.04) 100%)",
        }}
      />
    </div>
  );
}
