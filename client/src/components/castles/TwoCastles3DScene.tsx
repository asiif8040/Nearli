"use client";

import React, { useEffect, useRef } from "react";
import {
  AbstractMesh,
  ArcRotateCamera,
  Color3,
  Color4,
  DirectionalLight,
  Engine,
  HemisphericLight,
  Mesh,
  MeshBuilder,
  Scene,
  ShadowGenerator,
  StandardMaterial,
  Vector3,
} from "@babylonjs/core";
import type { ActionAnimationEvent, CastlePlayerState } from "@/lib/twoCastlesEngine";

export type CameraMode = "overview" | "player" | "aim";

interface TwoCastles3DSceneProps {
  p0: CastlePlayerState;
  p1: CastlePlayerState;
  activeSlot: 0 | 1;
  mySlot: 0 | 1;
  aimAngle: number; // degrees 0-90
  aimPower: number; // percent 0-100
  wind: number;
  showTrajectory: boolean;
  cameraMode: CameraMode;
  lastEvent: ActionAnimationEvent | null;
}

const GRAVITY = 13.5;

function makeMat(scene: Scene, name: string, hex: string, emissiveHex?: string, alpha = 1) {
  const mat = new StandardMaterial(name, scene);
  mat.diffuseColor = Color3.FromHexString(hex);
  mat.specularColor = new Color3(0.16, 0.16, 0.16);
  if (emissiveHex) mat.emissiveColor = Color3.FromHexString(emissiveHex);
  mat.alpha = alpha;
  return mat;
}

function buildCastleGroup(
  scene: Scene,
  shadowGen: ShadowGenerator,
  side: 0 | 1,
  accentHex: string,
  player: CastlePlayerState
) {
  const xBase = side === 0 ? -12 : 12;
  const dir = side === 0 ? 1 : -1;
  const hpRatio = Math.max(0, Math.min(1, (player.hp || 0) / (player.maxHp || 100)));
  const level = Math.max(1, player.level || 1);

  // Stone progressively darkens slightly as castle takes damage
  const stoneHex = hpRatio < 0.35 ? "#C9B7AA" : hpRatio < 0.7 ? "#E5D7CB" : "#F7EFE7";
  const stoneMat = makeMat(scene, `stone-${side}`, stoneHex);
  const darkStone = makeMat(scene, `darkstone-${side}`, "#D5C0AE");
  const roofMat = makeMat(scene, `roof-${side}`, accentHex, accentHex);
  roofMat.emissiveColor = Color3.FromHexString(accentHex).scale(0.18);
  const doorMat = makeMat(scene, `door-${side}`, "#3D2B22");
  const winMat = makeMat(scene, `win-${side}`, "#F7C59F", "#F7C59F");
  winMat.emissiveColor = Color3.FromHexString("#F7C59F").scale(0.5);
  const ironMat = makeMat(scene, `iron-${side}`, "#3B373A");

  const keepH = 3.2 + (level - 1) * 0.55;
  const tilt = hpRatio < 0.3 ? dir * -0.05 : 0;

  // Main Keep
  const keep = MeshBuilder.CreateBox(`keep-${side}`, { width: 3.5, height: keepH, depth: 3.3 }, scene);
  keep.position.set(xBase, keepH / 2 + 0.35, 0);
  keep.rotation.z = tilt;
  keep.material = stoneMat;
  shadowGen.addShadowCaster(keep);

  // Battlements ring around top
  for (let i = -1; i <= 1; i++) {
    const merlon = MeshBuilder.CreateBox(`merl-${side}-${i}`, { width: 0.7, height: 0.45, depth: 0.5 }, scene);
    merlon.position.set(xBase + i * 1.15, keepH + 0.55, 1.45);
    merlon.material = darkStone;
  }

  // Stylized pointed roof
  const roof = MeshBuilder.CreateCylinder(
    `roof-${side}`,
    { diameterTop: 0, diameterBottom: 4.5, height: 2.2, tessellation: 4 },
    scene
  );
  roof.position.set(xBase, keepH + 1.5, 0);
  roof.rotation.y = Math.PI / 4;
  roof.rotation.z = tilt;
  roof.material = roofMat;
  shadowGen.addShadowCaster(roof);

  // Arched Gate
  const gate = MeshBuilder.CreateBox(`gate-${side}`, { width: 0.3, height: 1.45, depth: 1.05 }, scene);
  gate.position.set(xBase + dir * 1.72, 1.08, 0);
  gate.material = doorMat;

  // Glowing Windows
  for (const zOff of [-0.78, 0.78]) {
    const win = MeshBuilder.CreateBox(`win-${side}-${zOff}`, { width: 0.22, height: 0.7, depth: 0.48 }, scene);
    win.position.set(xBase + dir * 1.74, keepH - 0.55, zOff);
    win.material = winMat;
  }

  // Corner Turrets
  for (const zOff of [-1.85, 1.85]) {
    const tH = keepH + 0.85;
    const tur = MeshBuilder.CreateCylinder(`tur-${side}-${zOff}`, { diameter: 1.3, height: tH, tessellation: 12 }, scene);
    tur.position.set(xBase - dir * 1.2, tH / 2 + 0.35, zOff);
    tur.material = darkStone;
    shadowGen.addShadowCaster(tur);

    const cone = MeshBuilder.CreateCylinder(`tcone-${side}-${zOff}`, { diameterTop: 0, diameterBottom: 1.75, height: 1.25, tessellation: 12 }, scene);
    cone.position.set(xBase - dir * 1.2, tH + 0.92, zOff);
    cone.material = roofMat;
    shadowGen.addShadowCaster(cone);
  }

  // Flag Pole + Waving Banner (saved for animation)
  const pole = MeshBuilder.CreateCylinder(`pole-${side}`, { diameter: 0.08, height: 1.65, tessellation: 6 }, scene);
  pole.position.set(xBase, keepH + 3.05, 0);
  pole.material = doorMat;
  const flag = MeshBuilder.CreateBox(`flag-${side}`, { width: 1.2, height: 0.65, depth: 0.06 }, scene);
  flag.position.set(xBase + dir * 0.58, keepH + 3.5, 0);
  flag.material = roofMat;

  // Rotating 3D Cannon mounted on courtyard parapet
  const cannonBase = MeshBuilder.CreateBox(`cbase-${side}`, { width: 1.2, height: 0.55, depth: 0.9 }, scene);
  cannonBase.position.set(xBase + dir * 2.5, 0.72, 0);
  cannonBase.material = doorMat;

  const cannonBarrel = MeshBuilder.CreateCylinder(
    `cannon-${side}`,
    { diameterTop: 0.34, diameterBottom: 0.48, height: 1.65, tessellation: 12 },
    scene
  );
  cannonBarrel.position.set(xBase + dir * 2.6, 1.25, 0);
  cannonBarrel.rotation.z = side === 0 ? -Math.PI / 4 : Math.PI / 4;
  cannonBarrel.material = ironMat;
  shadowGen.addShadowCaster(cannonBarrel);

  // Built Walls & Archer Towers
  if ((player.walls || 0) > 0) {
    const wH = 1.3 + Math.min(3, player.walls) * 0.28;
    const wall = MeshBuilder.CreateBox(`wall-${side}`, { width: 0.6, height: wH, depth: 4.8 }, scene);
    wall.position.set(xBase + dir * 3.6, wH / 2 + 0.35, 0);
    wall.material = darkStone;
    shadowGen.addShadowCaster(wall);
  }

  if ((player.archerTowers || 0) > 0) {
    const atH = 2.8 + Math.min(3, player.archerTowers) * 0.32;
    const at = MeshBuilder.CreateCylinder(`at-${side}`, { diameter: 1.15, height: atH, tessellation: 10 }, scene);
    at.position.set(xBase + dir * 3.4, atH / 2 + 0.35, 2.3);
    at.material = stoneMat;
    shadowGen.addShadowCaster(at);

    const ac = MeshBuilder.CreateCylinder(`ac-${side}`, { diameterTop: 0, diameterBottom: 1.5, height: 1.05, tessellation: 10 }, scene);
    ac.position.set(xBase + dir * 3.4, atH + 0.88, 2.3);
    ac.material = roofMat;
  }

  // Translucent Shield Dome
  if ((player.shieldTurns || 0) > 0) {
    const shieldMat = makeMat(scene, `shield-${side}`, accentHex, accentHex, 0.16);
    const dome = MeshBuilder.CreateSphere(`dome-${side}`, { diameter: 9.0, segments: 20 }, scene);
    dome.position.set(xBase + dir * 0.5, 2.1, 0);
    dome.material = shieldMat;
  }

  // Stylized Characters positioned strictly ON / INSIDE their castle
  const guards: Mesh[] = [];
  const guardSpots = [
    new Vector3(xBase + dir * 2.1, 0.88, -1.25),
    new Vector3(xBase + dir * 2.1, 0.88, 1.25),
    new Vector3(xBase - dir * 1.2, keepH + 1.05, -1.85), // tower archer
    new Vector3(xBase + dir * 0.4, keepH + 0.85, 0.9), // battlement knight
  ];
  const bodyMat = makeMat(scene, `guard-${side}`, accentHex);
  const headMat = makeMat(scene, `ghead-${side}`, "#FFE5D2");

  guardSpots.forEach((pos, idx) => {
    const body = MeshBuilder.CreateCylinder(`gb-${side}-${idx}`, { diameter: 0.42, height: 0.65, tessellation: 8 }, scene);
    body.position.copyFrom(pos);
    body.material = bodyMat;
    const head = MeshBuilder.CreateSphere(`gh-${side}-${idx}`, { diameter: 0.38, segments: 10 }, scene);
    head.position.set(pos.x, pos.y + 0.5, pos.z);
    head.material = headMat;
    guards.push(body, head);
  });

  return { flag, cannonBarrel, guards };
}

export function TwoCastles3DScene({
  p0,
  p1,
  activeSlot,
  mySlot,
  aimAngle,
  aimPower,
  wind,
  showTrajectory,
  cameraMode,
  lastEvent,
}: TwoCastles3DSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<Engine | null>(null);
  const sceneRef = useRef<Scene | null>(null);
  const cameraRef = useRef<ArcRotateCamera | null>(null);
  const dotsRef = useRef<Mesh[]>([]);
  const landingMarkerRef = useRef<Mesh | null>(null);
  const castleRefs = useRef<AbstractMesh[]>([]);
  const flagsRef = useRef<{ f0?: Mesh; f1?: Mesh }>({});
  const cannonsRef = useRef<{ c0?: Mesh; c1?: Mesh }>({});
  const lastFiredRef = useRef<string | null>(null);
  const shakeTimerRef = useRef(0);
  const projectileRef = useRef<{
    mesh: Mesh;
    x0: number;
    y0: number;
    vx: number;
    vy: number;
    wind: number;
    t: number;
    active: boolean;
  } | null>(null);

  // Initialize STATIC-CAMERA Babylon.js scene ONCE
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new Engine(canvas, true, { preserveDrawingBuffer: false, stencil: false });
    const scene = new Scene(engine);
    scene.clearColor = new Color4(0.98, 0.89, 0.86, 1); // Warm pastel sunset sky
    engineRef.current = engine;
    sceneRef.current = scene;

    // FIXED CAMERA — NO attachControl so mouse movement NEVER moves background or castles!
    const camera = new ArcRotateCamera(
      "cam",
      Math.PI / 2,
      Math.PI / 2.55,
      30,
      new Vector3(0, 2.3, 0),
      scene
    );
    cameraRef.current = camera;

    // Warm Cartoon Sunset Lighting + Soft Shadows
    const hemi = new HemisphericLight("hemi", new Vector3(0, 1, 0), scene);
    hemi.intensity = 0.95;
    hemi.diffuse = new Color3(1, 0.95, 0.92);
    hemi.groundColor = new Color3(0.7, 0.65, 0.6);

    const sun = new DirectionalLight("sun", new Vector3(-0.35, -0.75, 0.45), scene);
    sun.position = new Vector3(10, 22, -14);
    sun.intensity = 1.05;
    sun.diffuse = new Color3(1, 0.88, 0.74);

    const shadowGen = new ShadowGenerator(1024, sun);
    shadowGen.useBlurExponentialShadowMap = true;
    shadowGen.blurKernel = 14;

    // Static Sunset Disc & Clouds
    const sunDisc = MeshBuilder.CreateSphere("sunDisc", { diameter: 6.2, segments: 20 }, scene);
    sunDisc.position.set(0, 11.2, -32);
    sunDisc.material = makeMat(scene, "sunMat", "#FFF2D6", "#FFD7B5");

    const cloudMat = makeMat(scene, "cloudMat", "#FFFFFF", "#FFFFFF", 0.88);
    [
      [-12, 11, -24],
      [-9.5, 11.4, -24],
      [11, 10.5, -24],
      [13.4, 11, -24],
    ].forEach(([cx, cy, cz], i) => {
      const c = MeshBuilder.CreateSphere(`cloud-${i}`, { diameter: 3.4, segments: 12 }, scene);
      c.scaling.set(1.5, 0.7, 0.8);
      c.position.set(cx, cy, cz);
      c.material = cloudMat;
    });

    // Static Left & Right Green Hills
    const leftGround = MeshBuilder.CreateBox("lg", { width: 22, height: 1, depth: 20 }, scene);
    leftGround.position.set(-13.5, 0, 0);
    leftGround.material = makeMat(scene, "lgMat", "#B8CBA4");
    leftGround.receiveShadows = true;

    const rightGround = MeshBuilder.CreateBox("rg", { width: 22, height: 1, depth: 20 }, scene);
    rightGround.position.set(13.5, 0, 0);
    rightGround.material = makeMat(scene, "rgMat", "#AEC8B9");
    rightGround.receiveShadows = true;

    // River & Plank Wooden Bridge
    const riverMat = makeMat(scene, "riverMat", "#76CBD6", "#4BA8B8", 0.88);
    riverMat.emissiveColor = Color3.FromHexString("#4BA8B8").scale(0.18);
    const river = MeshBuilder.CreateGround("river", { width: 5.5, height: 26 }, scene);
    river.position.set(0, -0.1, 0);
    river.material = riverMat;

    const bridge = MeshBuilder.CreateBox("bridge", { width: 6.2, height: 0.35, depth: 3.0 }, scene);
    bridge.position.set(0, 0.52, 0);
    bridge.material = makeMat(scene, "bridgeMat", "#A67A53");
    bridge.receiveShadows = true;

    // Static Mountains
    const mtMat = makeMat(scene, "mtMat", "#DFCFD9");
    [-16, -6, 6, 17].forEach((mx, i) => {
      const m = MeshBuilder.CreateCylinder(
        `mt-${i}`,
        { diameterTop: 0, diameterBottom: 14, height: 9 + (i % 2) * 3, tessellation: 5 },
        scene
      );
      m.position.set(mx, 3.8, -22);
      m.material = mtMat;
    });

    // Stylized Pine Trees
    const trunkMat = makeMat(scene, "trunkMat", "#7C5E44");
    const leafMat = makeMat(scene, "leafMat", "#6E9462");
    [-19, -16, -8, 8, 16, 19].forEach((tx, i) => {
      const z = i % 2 === 0 ? -5.5 : 5.2;
      const trunk = MeshBuilder.CreateCylinder(`tr-${i}`, { diameter: 0.35, height: 1.2 }, scene);
      trunk.position.set(tx, 1.0, z);
      trunk.material = trunkMat;
      const fol = MeshBuilder.CreateCylinder(`fo-${i}`, { diameterTop: 0, diameterBottom: 2.0, height: 2.8, tessellation: 7 }, scene);
      fol.position.set(tx, 2.7, z);
      fol.material = leafMat;
      shadowGen.addShadowCaster(fol);
    });

    // Dotted Trajectory Pool (24 glowing 3D dots)
    const dots: Mesh[] = [];
    const dotMat = makeMat(scene, "dotMat", "#C91670", "#C91670");
    for (let i = 0; i < 24; i++) {
      const d = MeshBuilder.CreateSphere(`traj-${i}`, { diameter: 0.36, segments: 8 }, scene);
      d.material = dotMat;
      d.setEnabled(false);
      dots.push(d);
    }
    dotsRef.current = dots;

    // Predicted Landing Marker Ring
    const ring = MeshBuilder.CreateTorus("landingRing", { diameter: 1.8, thickness: 0.16, tessellation: 20 }, scene);
    ring.material = makeMat(scene, "ringMat", "#C91670", "#C91670");
    ring.position.y = 0.65;
    ring.setEnabled(false);
    landingMarkerRef.current = ring;

    // Main Render Loop — ONLY game objects animate (flags, river shimmer, projectile, brief impact shake)
    let animT = 0;
    const baseTarget = new Vector3(0, 2.3, 0);

    engine.runRenderLoop(() => {
      animT += 0.03;

      // Subtle flag wave
      if (flagsRef.current.f0) flagsRef.current.f0.rotation.y = Math.sin(animT * 2.2) * 0.18;
      if (flagsRef.current.f1) flagsRef.current.f1.rotation.y = Math.sin(animT * 2.2 + 1) * 0.18;

      // Subtle intentional impact shake ONLY immediately after projectile hit
      if (shakeTimerRef.current > 0) {
        shakeTimerRef.current -= engine.getDeltaTime() / 1000;
        const mag = Math.max(0, shakeTimerRef.current) * 0.9;
        camera.target.set(
          baseTarget.x + (Math.random() - 0.5) * mag,
          baseTarget.y + (Math.random() - 0.5) * mag,
          baseTarget.z
        );
      } else {
        camera.target.copyFrom(baseTarget);
      }

      // Active physics projectile flight (EXACT same equations as trajectory preview!)
      const p = projectileRef.current;
      if (p && p.active) {
        p.t += engine.getDeltaTime() / 1000;
        const x = p.x0 + p.vx * p.t + 0.5 * p.wind * p.t * p.t;
        const y = p.y0 + p.vy * p.t - 0.5 * GRAVITY * p.t * p.t;
        p.mesh.position.set(x, y, 0);
        p.mesh.rotation.z += 0.2;

        if (y <= 0.6 || Math.abs(x) > 17) {
          // Spawn small debris / dust burst at exact impact point
          for (let i = 0; i < 6; i++) {
            const puff = MeshBuilder.CreateSphere(`imp-${i}-${Date.now()}`, { diameter: 0.75 + Math.random() * 0.5, segments: 8 }, scene);
            puff.position.set(
              x + (Math.random() - 0.5) * 1.4,
              Math.max(0.7, y + Math.random() * 0.9),
              (Math.random() - 0.5) * 1.2
            );
            puff.material = makeMat(scene, `impMat-${i}`, i % 2 === 0 ? "#C91670" : "#F5DFD0", "#FFD7B5", 0.78);
            setTimeout(() => puff.dispose(), 320);
          }

          shakeTimerRef.current = 0.28; // crisp brief shake on impact only
          p.active = false;
          p.mesh.dispose();
          projectileRef.current = null;
        }
      }

      scene.render();
    });

    const onResize = () => engine.resize();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      scene.dispose();
      engine.dispose();
    };
  }, []);

  // Rebuild dynamic castle meshes on level / wall / tower / shield / HP changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    castleRefs.current.forEach((m) => m.dispose());
    castleRefs.current = [];

    const light = scene.getLightByName("sun") as DirectionalLight | null;
    if (!light) return;
    const shadowGen = new ShadowGenerator(512, light);

    const g0 = buildCastleGroup(scene, shadowGen, 0, "#C91670", p0);
    const g1 = buildCastleGroup(scene, shadowGen, 1, "#29C8D6", p1);

    flagsRef.current = { f0: g0.flag, f1: g1.flag };
    cannonsRef.current = { c0: g0.cannonBarrel, c1: g1.cannonBarrel };

    const prefixes = [
      "keep-", "merl-", "roof-", "gate-", "win-", "tur-", "tcone-",
      "pole-", "flag-", "cbase-", "cannon-", "wall-", "at-", "ac-",
      "dome-", "gb-", "gh-",
    ];
    castleRefs.current = scene.meshes.filter((m) =>
      prefixes.some((pre) => m.name.startsWith(pre))
    );
  }, [p0, p1]);

  // Rotate active player's 3D cannon barrel live with Angle slider
  useEffect(() => {
    const rad = (aimAngle * Math.PI) / 180;
    if (activeSlot === 0 && cannonsRef.current.c0) {
      cannonsRef.current.c0.rotation.z = -(Math.PI / 2 - rad);
    }
    if (activeSlot === 1 && cannonsRef.current.c1) {
      cannonsRef.current.c1.rotation.z = Math.PI / 2 - rad;
    }
  }, [aimAngle, activeSlot]);

  // Snap to clean fixed camera viewpoint when user clicks Overview / My Castle / Aim
  useEffect(() => {
    const cam = cameraRef.current;
    if (!cam) return;
    if (cameraMode === "overview") {
      cam.alpha = Math.PI / 2;
      cam.beta = Math.PI / 2.55;
      cam.radius = 30;
    } else if (cameraMode === "player") {
      cam.alpha = mySlot === 0 ? Math.PI / 1.78 : Math.PI / 2.22;
      cam.beta = Math.PI / 2.5;
      cam.radius = 22;
    } else {
      cam.alpha = activeSlot === 0 ? Math.PI / 2.08 : Math.PI / 1.92;
      cam.beta = Math.PI / 2.45;
      cam.radius = 27;
    }
  }, [cameraMode, activeSlot, mySlot]);

  // Update exact 3D Dotted Trajectory Preview instantly on Angle / Power change
  useEffect(() => {
    const dots = dotsRef.current;
    const ring = landingMarkerRef.current;
    if (!dots.length || !ring) return;

    if (!showTrajectory) {
      dots.forEach((d) => d.setEnabled(false));
      ring.setEnabled(false);
      return;
    }

    const dir = activeSlot === 0 ? 1 : -1;
    const x0 = activeSlot === 0 ? -9.2 : 9.2;
    const y0 = 2.0;
    const speed = 10 + (aimPower / 100) * 16;
    const rad = (aimAngle * Math.PI) / 180;
    const vx = Math.cos(rad) * speed * dir;
    const vy = Math.sin(rad) * speed;

    let landingX = x0;
    const dt = 0.13;
    for (let i = 0; i < dots.length; i++) {
      const t = (i + 1) * dt;
      const x = x0 + vx * t + 0.5 * wind * t * t;
      const y = y0 + vy * t - 0.5 * GRAVITY * t * t;
      if (y < 0.55) {
        dots[i].setEnabled(false);
      } else {
        dots[i].setEnabled(true);
        dots[i].position.set(x, y, 0);
        landingX = x;
      }
    }

    const hitColor = activeSlot === 0 ? "#C91670" : "#29C8D6";
    const mat = ring.material as StandardMaterial;
    if (mat) {
      mat.diffuseColor = Color3.FromHexString(hitColor);
      mat.emissiveColor = Color3.FromHexString(hitColor);
    }
    ring.position.set(landingX, 0.65, 0);
    ring.setEnabled(true);
  }, [showTrajectory, activeSlot, aimAngle, aimPower, wind]);

  // Launch physics projectile along the EXACT same trajectory when fired
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !lastEvent || lastEvent.kind !== "attack" || lastEvent.id === lastFiredRef.current) return;
    lastFiredRef.current = lastEvent.id;

    const dir = lastEvent.actor === 0 ? 1 : -1;
    const x0 = lastEvent.actor === 0 ? -9.2 : 9.2;
    const y0 = 2.0;
    const speed = 10 + (aimPower / 100) * 16;
    const rad = (aimAngle * Math.PI) / 180;

    const isHeart = lastEvent.attackChoice === "heart";
    const proj = MeshBuilder.CreateSphere(
      `proj-${lastEvent.id}`,
      { diameter: isHeart ? 1.15 : 0.72, segments: 12 },
      scene
    );
    const pHex = lastEvent.actor === 0 ? "#C91670" : "#29C8D6";
    proj.material = makeMat(scene, `pm-${lastEvent.id}`, pHex, pHex);
    proj.position.set(x0, y0, 0);

    projectileRef.current = {
      mesh: proj,
      x0,
      y0,
      vx: Math.cos(rad) * speed * dir,
      vy: Math.sin(rad) * speed,
      wind,
      t: 0,
      active: true,
    };
  }, [lastEvent, aimAngle, aimPower, wind]);

  return (
    <canvas
      ref={canvasRef}
      className="block w-full h-[330px] sm:h-[400px] rounded-[24px] outline-none select-none"
      aria-label="Static-camera 3D Two Castles Battlefield"
    />
  );
}
