"use client";

export interface BeamEntry {
  el: HTMLElement;
  head: number;
  speed: number;
  targetSpeed: number;
  speedFactor: number;
  visible: boolean;
  frozen: boolean;
  refit?: () => void;
}

const entries = new Map<HTMLElement, BeamEntry>();
let lapSeconds = 3.5;
let rafId: number | null = null;
let lastTime = 0;
let io: IntersectionObserver | null = null;
let initialized = false;
let reducedMotion = false;

function getReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function ensureObservers() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  reducedMotion = mq.matches;
  mq.addEventListener("change", (e) => {
    reducedMotion = e.matches;
    if (reducedMotion) {
      for (const entry of entries.values()) {
        entry.el.style.setProperty("--beam-head", String(entry.head));
      }
    } else {
      startLoop();
    }
  });

  io = new IntersectionObserver(
    (obsEntries) => {
      for (const o of obsEntries) {
        const entry = entries.get(o.target as HTMLElement);
        if (entry) {
          entry.visible = o.isIntersecting;
        }
      }
    },
    { rootMargin: "80px" }
  );

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopLoop();
    } else {
      lastTime = performance.now();
      startLoop();
    }
  });

  // Expose integrator hooks on window
  (window as unknown as Record<string, unknown>).__borderBeam = {
    setLap,
    refit: refitAll,
  };
}

function tick(now: number) {
  if (document.hidden || reducedMotion || entries.size === 0) {
    rafId = null;
    return;
  }

  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;
  const ease = Math.min(1, dt * 3); // 3x per second smooth easing
  const baseRate = 100 / Math.max(0.2, lapSeconds); // % of perimeter per second

  for (const entry of entries.values()) {
    if (!entry.visible || entry.frozen) continue;

    // Ease speed smoothly toward target
    entry.speed += (entry.targetSpeed - entry.speed) * ease;
    if (Math.abs(entry.targetSpeed - entry.speed) < 0.002) {
      entry.speed = entry.targetSpeed;
    }

    if (entry.speed <= 0.001) continue;

    entry.head = (entry.head + baseRate * entry.speed * entry.speedFactor * dt) % 100;
    entry.el.style.setProperty("--beam-head", entry.head.toFixed(3));
  }

  rafId = window.requestAnimationFrame(tick);
}

function startLoop() {
  if (rafId !== null || typeof window === "undefined") return;
  if (document.hidden || reducedMotion || entries.size === 0) return;
  lastTime = performance.now();
  rafId = window.requestAnimationFrame(tick);
}

function stopLoop() {
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
}

export function registerBeam(
  el: HTMLElement,
  opts: {
    speedFactor?: number;
    initialHead?: number;
    targetSpeed?: number;
    frozen?: boolean;
    refit?: () => void;
  }
) {
  ensureObservers();
  const entry: BeamEntry = {
    el,
    head: opts.initialHead ?? 14,
    speed: opts.targetSpeed ?? 1,
    targetSpeed: opts.targetSpeed ?? 1,
    speedFactor: opts.speedFactor ?? 1,
    visible: true,
    frozen: Boolean(opts.frozen),
    refit: opts.refit,
  };
  entries.set(el, entry);
  el.style.setProperty("--beam-head", entry.head.toFixed(3));
  io?.observe(el);
  startLoop();
}

export function updateBeam(
  el: HTMLElement,
  patch: Partial<Pick<BeamEntry, "targetSpeed" | "speedFactor" | "frozen">>
) {
  const entry = entries.get(el);
  if (!entry) return;
  if (patch.targetSpeed !== undefined) entry.targetSpeed = patch.targetSpeed;
  if (patch.speedFactor !== undefined) entry.speedFactor = patch.speedFactor;
  if (patch.frozen !== undefined) entry.frozen = patch.frozen;
}

export function unregisterBeam(el: HTMLElement) {
  io?.unobserve(el);
  entries.delete(el);
  if (entries.size === 0) {
    stopLoop();
  }
}

export function setLap(seconds: number) {
  if (Number.isFinite(seconds) && seconds > 0.2) {
    lapSeconds = seconds;
  }
}

export function refitAll() {
  for (const entry of entries.values()) {
    entry.refit?.();
  }
}
