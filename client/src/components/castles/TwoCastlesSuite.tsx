"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Castle,
  Coins,
  Heart,
  HelpCircle,
  Mountain,
  RotateCcw,
  ScrollText,
  Send,
  Shield,
  Sparkles,
  Trees,
  Trophy,
  Wind,
  Wrench,
  X,
} from "lucide-react";
import {
  ATTACK_OPTIONS,
  CASTLE_LEVELS,
  DEFENCE_OPTIONS,
  REPAIR_OPTIONS,
  SUGGESTED_LOVE_MESSAGES,
  canAfford,
  createInitialCastlesState,
  estimateDamage,
  performAttackAction,
  performDefenceAction,
  performEndTurn,
  performRepairAction,
  performUpgradeCastle,
  type AttackChoiceId,
  type DefenceChoiceId,
  type RepairChoiceId,
  type TwoCastlesState,
} from "@/lib/twoCastlesEngine";
import { apiFetch } from "@/lib/apiClient";
import { getRoomSocket } from "@/lib/socketClient";

export interface TwoCastlesMultiplayerProps {
  roomCode: string;
  token: string;
  memberId: string;
  mySlot: 0 | 1;
}

type OverlayMenu = "defence" | "repair" | "upgrade" | "log" | null;

const DEFENCE_ORDER: DefenceChoiceId[] = ["wall", "tower", "shield", "gates"];
const REPAIR_ORDER: RepairChoiceId[] = ["light", "major"];
const GRAVITY = 270;

// 9 destructible stone blocks (3x3 wall grid) per castle — 0 = intact, 1 = cracked, 2 = broken
const INTACT_WALL = [0, 0, 0, 0, 0, 0, 0, 0, 0];

export function TwoCastlesSuite({
  multiplayer,
}: {
  multiplayer?: TwoCastlesMultiplayerProps;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const [state, setState] = useState<TwoCastlesState>(() =>
    createInitialCastlesState("Player 1", "Player 2")
  );
  const [openMenu, setOpenMenu] = useState<OverlayMenu>(null);
  const [selectedAttack] = useState<AttackChoiceId>("archer");

  // Direct cursor/touch drag-to-aim (NO separate sliders)
  const [isAiming, setIsAiming] = useState(false);
  const [aimAngle, setAimAngle] = useState(40);
  const [aimPower, setAimPower] = useState(72);

  // Strict turn-based flight lock
  const [isFlying, setIsFlying] = useState(false);
  const [recoil, setRecoil] = useState<0 | 1 | null>(null);
  const [hitChar, setHitChar] = useState<0 | 1 | null>(null);
  const [impactPos, setImpactPos] = useState<{ x: number; y: number } | null>(null);
  const [debrisKey, setDebrisKey] = useState<number>(0);

  // Progressive destructible stone blocks for both castles
  const [wallBlocks, setWallBlocks] = useState<[number[], number[]]>([
    [...INTACT_WALL],
    [...INTACT_WALL],
  ]);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showTutorial, setShowTutorial] = useState(false);
  const [flashId, setFlashId] = useState<string | null>(null);
  const [loveInput, setLoveInput] = useState("");
  const [sentNote, setSentNote] = useState(false);

  const wind = Number((((state.turn % 5) - 2) * 14).toFixed(0));

  const showNotice = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  }, []);

  // Real-time Socket.IO sync + gentle fallback poll when inside a private room
  useEffect(() => {
    if (!multiplayer) return;
    let active = true;
    const sync = async () => {
      try {
        const res = await apiFetch(
          `/api/rooms/${encodeURIComponent(multiplayer.roomCode)}/two-castles?token=${encodeURIComponent(
            multiplayer.token
          )}`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const data = await res.json();
        if (active && data.castlesState && typeof data.castlesState.players?.[0]?.level === "number") {
          setState(data.castlesState);
        }
      } catch {
        // transient
      }
    };

    const socket = getRoomSocket({
      roomCode: multiplayer.roomCode,
      token: multiplayer.token,
      memberId: multiplayer.memberId,
    });
    const onGameUpdate = (payload: { castlesState?: TwoCastlesState }) => {
      if (active && payload?.castlesState && typeof payload.castlesState.players?.[0]?.level === "number") {
        setState(payload.castlesState);
      }
    };
    socket.on("game:two-castles", onGameUpdate);

    void sync();
    const id = window.setInterval(sync, 6000);
    return () => {
      active = false;
      socket.off("game:two-castles", onGameUpdate);
      window.clearInterval(id);
    };
  }, [multiplayer]);

  // Helper to visibly crack / break stone blocks on impact
  const damageWallSide = useCallback((targetSlot: 0 | 1, count = 2) => {
    setWallBlocks((prev) => {
      const nextSide = [...prev[targetSlot]];
      let hits = 0;
      for (let i = 0; i < nextSide.length && hits < count; i++) {
        if (nextSide[i] === 0) {
          nextSide[i] = 1; // cracked
          hits++;
        } else if (nextSide[i] === 1) {
          nextSide[i] = 2; // broken / fallen
          hits++;
        }
      }
      return targetSlot === 0 ? [nextSide, prev[1]] : [prev[0], nextSide];
    });
    setDebrisKey((k) => k + 1);
  }, []);

  const repairWallSide = useCallback((targetSlot: 0 | 1) => {
    setWallBlocks((prev) => {
      const nextSide = [...prev[targetSlot]];
      for (let i = 0; i < nextSide.length; i++) {
        if (nextSide[i] > 0) nextSide[i] = Math.max(0, nextSide[i] - 1);
      }
      return targetSlot === 0 ? [nextSide, prev[1]] : [prev[0], nextSide];
    });
  }, []);

  useEffect(() => {
    if (!state.lastEvent) return;
    setFlashId(state.lastEvent.id);
    if (state.lastEvent.kind === "attack") {
      const defender: 0 | 1 = state.lastEvent.actor === 0 ? 1 : 0;
      damageWallSide(defender, 2);
      setHitChar(defender);
      window.setTimeout(() => setHitChar(null), 650);
    } else if (state.lastEvent.kind === "repair") {
      repairWallSide(state.lastEvent.actor);
    }
    const id = window.setTimeout(() => setFlashId(null), 1300);
    return () => window.clearTimeout(id);
  }, [state.lastEvent, damageWallSide, repairWallSide]);

  const mySlot: 0 | 1 = multiplayer ? multiplayer.mySlot : state.activeSlot;
  const oppSlot: 0 | 1 = mySlot === 0 ? 1 : 0;
  const isMyTurn = multiplayer ? state.activeSlot === multiplayer.mySlot : true;
  const me = state.players[mySlot];
  const opp = state.players[oppSlot];
  const p0 = state.players[0];
  const p1 = state.players[1];
  const p0Lvl = Number.isFinite(p0.level) ? p0.level : 1;
  const p1Lvl = Number.isFinite(p1.level) ? p1.level : 1;
  const canAct =
    isMyTurn && !me.hasActedThisTurn && !isFlying && state.winner === null && !busy;
  const iWon = state.winner === mySlot;

  const cannonOrigin = (slot: 0 | 1) =>
    slot === 0 ? { x: 288, y: 416 } : { x: 812, y: 416 };

  const calcTrajectory = (slot: 0 | 1, angleDeg: number, powerPct: number) => {
    const dir = slot === 0 ? 1 : -1;
    const { x: x0, y: y0 } = cannonOrigin(slot);
    const speed = 225 + (powerPct / 100) * 295;
    const rad = (angleDeg * Math.PI) / 180;
    const vx = Math.cos(rad) * speed * dir;
    const vy = -Math.sin(rad) * speed;

    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 1; i <= 28; i++) {
      const t = i * 0.095;
      const x = x0 + vx * t + 0.5 * wind * t * t;
      const y = y0 + vy * t + 0.5 * GRAVITY * t * t;
      if (y > 495 || x < 24 || x > 1076) break;
      pts.push({ x, y });
    }
    const last = pts[pts.length - 1] || { x: x0, y: y0 };
    const pathD =
      pts.length > 1
        ? `M ${x0} ${y0} ` + pts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ")
        : "";
    return { pts, last, pathD, x0, y0 };
  };

  const dispatch = useCallback(
    async (
      payload: Record<string, unknown>,
      localFn: () => { state: TwoCastlesState; error?: string }
    ): Promise<TwoCastlesState | null> => {
      if (multiplayer) {
        setBusy(true);
        try {
          const res = await apiFetch(
            `/api/rooms/${encodeURIComponent(multiplayer.roomCode)}/two-castles`,
            {
              method: "POST",
              body: JSON.stringify({
                token: multiplayer.token,
                memberId: multiplayer.memberId,
                ...payload,
              }),
            }
          );
          const data = await res.json();
          if (!res.ok) {
            showNotice(data.error || "Action blocked.");
            return null;
          }
          setState(data.castlesState);
          return data.castlesState as TwoCastlesState;
        } catch {
          showNotice("Connection error — please retry.");
          return null;
        } finally {
          setBusy(false);
        }
      } else {
        const res = localFn();
        if (res.error) {
          showNotice(res.error);
          return null;
        }
        setState(res.state);
        return res.state;
      }
    },
    [multiplayer, showNotice]
  );

  const toSvgCoords = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current!;
    const rect = svg.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1100,
      y: ((e.clientY - rect.top) / rect.height) * 620,
    };
  };

  const updateAimFromPoint = (pt: { x: number; y: number }, origin: { x: number; y: number }) => {
    const dx = mySlot === 0 ? pt.x - origin.x : origin.x - pt.x;
    const dy = origin.y - pt.y;
    const rawAngle = (Math.atan2(Math.max(12, dy), Math.max(18, Math.abs(dx))) * 180) / Math.PI;
    const clampedAngle = Math.max(10, Math.min(80, Math.round(rawAngle)));
    const dragDist = Math.hypot(pt.x - origin.x, pt.y - origin.y);
    const clampedPower = Math.max(22, Math.min(100, Math.round((dragDist / 220) * 100)));
    setAimAngle(clampedAngle);
    setAimPower(clampedPower);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!canAct) return;
    if (openMenu) setOpenMenu(null);
    const origin = cannonOrigin(mySlot);
    const pt = toSvgCoords(e);
    if (Math.hypot(pt.x - origin.x, pt.y - origin.y) > 260) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsAiming(true);
    updateAimFromPoint(pt, origin);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isAiming) return;
    updateAimFromPoint(toSvgCoords(e), cannonOrigin(mySlot));
  };

  // STRICT TURN SEQUENCE: Fire -> Full Trajectory -> Impact & Debris -> Auto Switch Turn
  const handlePointerUp = async () => {
    if (!isAiming || isFlying) return;
    setIsAiming(false);
    setIsFlying(true);

    const shot = calcTrajectory(mySlot, aimAngle, aimPower);
    setImpactPos(shot.last);
    setRecoil(mySlot);
    window.setTimeout(() => setRecoil(null), 240);

    const choice: AttackChoiceId = canAfford(me.resources, ATTACK_OPTIONS[selectedAttack].cost)
      ? selectedAttack
      : "archer";

    const updated = await dispatch({ action: "attack", choice }, () =>
      performAttackAction(state, state.activeSlot, choice)
    );

    // Wait for complete trajectory + impact + debris sequence BEFORE ending turn
    window.setTimeout(async () => {
      if (updated && updated.winner === null) {
        await dispatch({ action: "end-turn" }, () =>
          performEndTurn(updated, updated.activeSlot)
        );
      }
      setIsFlying(false);
    }, 1050);
  };

  const sendLoveMessage = async (msg: string) => {
    const clean = msg.trim();
    if (!clean) return;
    if (multiplayer) {
      await apiFetch(`/api/rooms/${encodeURIComponent(multiplayer.roomCode)}/two-castles`, {
        method: "POST",
        body: JSON.stringify({
          token: multiplayer.token,
          memberId: multiplayer.memberId,
          action: "love-message",
          message: clean,
        }),
      });
    }
    setState((prev) => ({ ...prev, victoryMessage: clean }));
    setLoveInput("");
    setSentNote(true);
  };

  const traj = calcTrajectory(mySlot, aimAngle, aimPower);
  const estDmg = estimateDamage(me, opp, selectedAttack);

  const renderWallGrid = (blocks: number[], baseX: number, baseY: number) => (
    <g>
      {blocks.map((dmg, idx) => {
        if (dmg >= 2) return null; // Broken block — visibly gone!
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const bx = baseX + col * 24;
        const by = baseY + row * 22;
        return (
          <g key={idx}>
            <rect
              x={bx}
              y={by}
              width="23"
              height="21"
              rx="2"
              fill={dmg === 1 ? "#C7B2A2" : "#E6D5C5"}
              stroke="#302823"
              strokeWidth="1.8"
            />
            {dmg === 1 && (
              <path
                d={`M ${bx + 5} ${by + 4} L ${bx + 12} ${by + 11} L ${bx + 18} ${by + 17}`}
                fill="none"
                stroke="#302823"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
          </g>
        );
      })}
    </g>
  );

  return (
    <div className="relative w-full aspect-[16/9] min-h-[460px] max-h-[640px] rounded-[28px] border border-sand overflow-hidden shadow-[0_24px_60px_-28px_rgba(48,40,35,0.28)] bg-[#3D3566] select-none">
      {/* =================================================================
          STATIC 2.5D CARTOON SUNSET BATTLEFIELD (NO CURSOR PARALLAX)
          ================================================================= */}
      <svg
        ref={svgRef}
        viewBox="0 0 1100 620"
        preserveAspectRatio="xMidYMid slice"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => void handlePointerUp()}
        onPointerCancel={() => setIsAiming(false)}
        className={`absolute inset-0 h-full w-full block touch-none ${
          canAct ? (isAiming ? "cursor-grabbing" : "cursor-crosshair") : "cursor-default"
        }`}
        aria-label="Two Castles battlefield — drag from your cannon to aim and release to fire"
      >
        <defs>
          <linearGradient id="skyFin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5D6AB8" />
            <stop offset="30%" stopColor="#A578B5" />
            <stop offset="58%" stopColor="#EA95A7" />
            <stop offset="82%" stopColor="#FBB98E" />
            <stop offset="100%" stopColor="#FCE0B4" />
          </linearGradient>
          <linearGradient id="hillLFin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8CC46D" />
            <stop offset="100%" stopColor="#5E9448" />
          </linearGradient>
          <linearGradient id="hillRFin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#77B891" />
            <stop offset="100%" stopColor="#4F8A6B" />
          </linearGradient>
          <linearGradient id="stoneFin" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFBF5" />
            <stop offset="72%" stopColor="#EFE4D8" />
            <stop offset="100%" stopColor="#D7C5B4" />
          </linearGradient>
          <linearGradient id="pinkRoofFin" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E63984" />
            <stop offset="100%" stopColor="#9E0F54" />
          </linearGradient>
          <linearGradient id="blueRoofFin" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3BD6E3" />
            <stop offset="100%" stopColor="#148494" />
          </linearGradient>
        </defs>

        {/* Static Sunset Sky & Sun */}
        <rect x="0" y="0" width="1100" height="620" fill="url(#skyFin)" />
        <circle cx="550" cy="285" r="88" fill="#FFF3D6" opacity="0.88" />
        <circle cx="550" cy="285" r="138" fill="#FFD3B0" opacity="0.28" />

        {/* Fluffy Pink & Peach Clouds */}
        <g opacity="0.92">
          <ellipse cx="170" cy="145" rx="76" ry="26" fill="#F9B8C8" />
          <ellipse cx="220" cy="126" rx="54" ry="28" fill="#FCE0E3" />
          <ellipse cx="130" cy="136" rx="44" ry="22" fill="#FBD1C6" />
          <ellipse cx="920" cy="155" rx="84" ry="28" fill="#F9B8C8" />
          <ellipse cx="870" cy="134" rx="58" ry="28" fill="#FCE0E3" />
          <ellipse cx="972" cy="142" rx="42" ry="21" fill="#FBD1C6" />
        </g>

        {/* Distant Purple Mountains & Green Hills */}
        <path d="M 0 385 L 115 245 L 245 335 L 390 232 L 545 385 Z" fill="#7D6298" opacity="0.65" />
        <path d="M 530 385 L 680 242 L 820 330 L 955 225 L 1100 385 Z" fill="#6F5991" opacity="0.65" />
        <path d="M 0 415 Q 250 328 530 432 V 620 H 0 Z" fill="url(#hillLFin)" />
        <path d="M 570 432 Q 850 328 1100 415 V 620 H 570 Z" fill="url(#hillRFin)" />
        <path d="M 0 468 Q 275 445 550 472 T 1100 468 V 620 H 0 Z" fill="#5D9249" />
        <path d="M 0 510 Q 550 486 1100 510 V 620 H 0 Z" fill="#4A7A3A" />

        {/* =====================================================
            LEFT CASTLE + CENTRAL CHARACTER + DESTRUCTIBLE WALL
            ===================================================== */}
        <g transform="translate(88, 0)">
          {p0.shieldTurns > 0 && (
            <ellipse cx="102" cy="378" rx="148" ry="132" fill="#C91670" fillOpacity="0.14" stroke="#F5D5E5" strokeWidth="3.5" strokeDasharray="8 6" />
          )}
          <ellipse cx="106" cy="488" rx="126" ry="14" fill="#2A4424" opacity="0.32" />

          {/* Back Turret */}
          <rect x="6" y="294" width="46" height="190" rx="5" fill="url(#stoneFin)" stroke="#302823" strokeWidth="2.8" />
          <polygon points="-4,294 29,232 62,294" fill="url(#pinkRoofFin)" stroke="#302823" strokeWidth="2.8" />

          {/* Main Keep */}
          <rect
            x="44"
            y={272 - (p0Lvl - 1) * 10}
            width="126"
            height={212 + (p0Lvl - 1) * 10}
            rx="6"
            fill="url(#stoneFin)"
            stroke="#302823"
            strokeWidth="3"
          />
          <rect x="36" y={262 - (p0Lvl - 1) * 10} width="142" height="18" rx="3" fill="#E6D5C6" stroke="#302823" strokeWidth="2.5" />
          <polygon
            points="36,262 107,192 178,262"
            transform={`translate(0, ${-(p0Lvl - 1) * 10})`}
            fill="url(#pinkRoofFin)"
            stroke="#302823"
            strokeWidth="2.8"
          />

          {/* Heart Flag */}
          <line x1="107" y1={192 - (p0Lvl - 1) * 10} x2="107" y2={148 - (p0Lvl - 1) * 10} stroke="#302823" strokeWidth="2.8" />
          <path d={`M 107 ${168 - (p0Lvl - 1) * 10} C 92 ${154 - (p0Lvl - 1) * 10} 96 ${142 - (p0Lvl - 1) * 10} 107 ${152 - (p0Lvl - 1) * 10} C 118 ${142 - (p0Lvl - 1) * 10} 122 ${154 - (p0Lvl - 1) * 10} 107 ${168 - (p0Lvl - 1) * 10} Z`} fill="#C91670" stroke="#302823" strokeWidth="1.5" />

          {/* Open Archway framing Player 1's CENTRAL CHARACTER (Primary Target!) */}
          <rect x="74" y="378" width="66" height="106" rx="33" fill="#3B2A2E" stroke="#302823" strokeWidth="2.6" />
          <motion.g
            transform={`translate(107, 434)`}
            animate={
              p0.hp <= 0
                ? { rotate: -75, y: 18, opacity: 0.55 }
                : hitChar === 0
                  ? { x: [-6, 6, -3, 0] }
                  : prefersReducedMotion
                    ? undefined
                    : { y: [0, -3, 0] }
            }
            transition={{ duration: hitChar === 0 ? 0.3 : 2.6, repeat: hitChar === 0 || p0.hp <= 0 ? 0 : Infinity }}
          >
            {/* Royal Cape & Body */}
            <rect x="-15" y="-6" width="30" height="36" rx="8" fill="#C91670" stroke="#302823" strokeWidth="2" />
            {/* Head */}
            <circle cx="0" cy="-18" r="14" fill="#FFE5D2" stroke="#302823" strokeWidth="2" />
            {/* Crown */}
            <polygon points="-10,-28 -6,-38 0,-31 6,-38 10,-28" fill="#F6DF8D" stroke="#302823" strokeWidth="1.6" />
            {/* Eyes */}
            <circle cx="-5" cy="-18" r="2" fill="#302823" />
            <circle cx="5" cy="-18" r="2" fill="#302823" />
          </motion.g>

          {/* Character Floating HP Bar directly above Castle Arch */}
          <g transform="translate(72, 344)">
            <rect x="0" y="0" width="70" height="10" rx="5" fill="#302823" opacity="0.85" />
            <rect x="2" y="2" width={Math.max(0, (p0.hp / p0.maxHp) * 66)} height="6" rx="3" fill="#E98AB8" />
          </g>

          {/* Destructible 3x3 Stone Wall Blocks protecting Player 1 */}
          {renderWallGrid(wallBlocks[0], 172, 418)}
        </g>

        {/* Left Cannon (Drag Target) */}
        <g transform={`translate(288, 416) ${recoil === 0 ? "translate(-8, 4)" : ""}`}>
          <g transform={`rotate(${mySlot === 0 ? -aimAngle : -40})`}>
            <rect x="-4" y="-12" width="54" height="24" rx="7" fill="#3B373A" stroke="#1B191B" strokeWidth="2.4" />
            <rect x="42" y="-14" width="10" height="28" rx="3" fill="#595358" stroke="#1B191B" strokeWidth="2" />
          </g>
          <circle cx="0" cy="12" r="16" fill="#6E4E34" stroke="#302823" strokeWidth="2.8" />
          <circle cx="0" cy="12" r="6" fill="#D8C5B3" />
        </g>

        {/* =====================================================
            RIGHT CASTLE + CENTRAL CHARACTER + DESTRUCTIBLE WALL
            ===================================================== */}
        <g transform="translate(806, 0)">
          {p1.shieldTurns > 0 && (
            <ellipse cx="102" cy="378" rx="148" ry="132" fill="#29C8D6" fillOpacity="0.14" stroke="#A9E8EE" strokeWidth="3.5" strokeDasharray="8 6" />
          )}
          <ellipse cx="98" cy="488" rx="126" ry="14" fill="#244034" opacity="0.32" />

          {/* Back Turret */}
          <rect x="156" y="294" width="46" height="190" rx="5" fill="url(#stoneFin)" stroke="#302823" strokeWidth="2.8" />
          <polygon points="146,294 179,232 212,294" fill="url(#blueRoofFin)" stroke="#302823" strokeWidth="2.8" />

          {/* Main Keep */}
          <rect
            x="38"
            y={272 - (p1Lvl - 1) * 10}
            width="126"
            height={212 + (p1Lvl - 1) * 10}
            rx="6"
            fill="url(#stoneFin)"
            stroke="#302823"
            strokeWidth="3"
          />
          <rect x="30" y={262 - (p1Lvl - 1) * 10} width="142" height="18" rx="3" fill="#E6D5C6" stroke="#302823" strokeWidth="2.5" />
          <polygon
            points="30,262 101,192 172,262"
            transform={`translate(0, ${-(p1Lvl - 1) * 10})`}
            fill="url(#blueRoofFin)"
            stroke="#302823"
            strokeWidth="2.8"
          />
          <line x1="101" y1={192 - (p1Lvl - 1) * 10} x2="101" y2={148 - (p1Lvl - 1) * 10} stroke="#302823" strokeWidth="2.8" />
          <path d={`M 101 ${168 - (p1Lvl - 1) * 10} C 86 ${154 - (p1Lvl - 1) * 10} 90 ${142 - (p1Lvl - 1) * 10} 101 ${152 - (p1Lvl - 1) * 10} C 112 ${142 - (p1Lvl - 1) * 10} 116 ${154 - (p1Lvl - 1) * 10} 101 ${168 - (p1Lvl - 1) * 10} Z`} fill="#29C8D6" stroke="#302823" strokeWidth="1.5" />

          {/* Open Archway framing Player 2's CENTRAL CHARACTER */}
          <rect x="68" y="378" width="66" height="106" rx="33" fill="#21353B" stroke="#302823" strokeWidth="2.6" />
          <motion.g
            transform="translate(101, 434)"
            animate={
              p1.hp <= 0
                ? { rotate: 75, y: 18, opacity: 0.55 }
                : hitChar === 1
                  ? { x: [6, -6, 3, 0] }
                  : prefersReducedMotion
                    ? undefined
                    : { y: [0, -3, 0] }
            }
            transition={{ duration: hitChar === 1 ? 0.3 : 2.6, repeat: hitChar === 1 || p1.hp <= 0 ? 0 : Infinity }}
          >
            <rect x="-15" y="-6" width="30" height="36" rx="8" fill="#29C8D6" stroke="#302823" strokeWidth="2" />
            <circle cx="0" cy="-18" r="14" fill="#FFE5D2" stroke="#302823" strokeWidth="2" />
            <polygon points="-10,-28 -6,-38 0,-31 6,-38 10,-28" fill="#F6DF8D" stroke="#302823" strokeWidth="1.6" />
            <circle cx="-5" cy="-18" r="2" fill="#302823" />
            <circle cx="5" cy="-18" r="2" fill="#302823" />
          </motion.g>

          {/* Character Floating HP Bar */}
          <g transform="translate(66, 344)">
            <rect x="0" y="0" width="70" height="10" rx="5" fill="#302823" opacity="0.85" />
            <rect x="2" y="2" width={Math.max(0, (p1.hp / p1.maxHp) * 66)} height="6" rx="3" fill="#29C8D6" />
          </g>

          {/* Destructible 3x3 Stone Wall Blocks protecting Player 2 */}
          {renderWallGrid(wallBlocks[1], -36, 418)}
        </g>

        {/* Right Cannon */}
        <g transform={`translate(812, 416) ${recoil === 1 ? "translate(8, 4)" : ""}`}>
          <g transform={`rotate(${mySlot === 1 ? -180 + aimAngle : -140})`}>
            <rect x="-4" y="-12" width="54" height="24" rx="7" fill="#3B373A" stroke="#1B191B" strokeWidth="2.4" />
            <rect x="42" y="-14" width="10" height="28" rx="3" fill="#595358" stroke="#1B191B" strokeWidth="2" />
          </g>
          <circle cx="0" cy="12" r="16" fill="#6E4E34" stroke="#302823" strokeWidth="2.8" />
          <circle cx="0" cy="12" r="6" fill="#D8C5B3" />
        </g>

        {/* Live Dotted Trajectory Preview while Dragging */}
        {isAiming && traj.pts.length > 0 && (
          <g pointerEvents="none">
            {traj.pts.map((pt, i) => (
              <circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r={i % 2 === 0 ? 5.2 : 3.6}
                fill="#FFFFFF"
                stroke={mySlot === 0 ? "#C91670" : "#148494"}
                strokeWidth="2"
                opacity={Math.max(0.3, 1 - i / 32)}
              />
            ))}
            <circle
              cx={traj.last.x}
              cy={traj.last.y}
              r="14"
              fill="none"
              stroke={mySlot === 0 ? "#C91670" : "#29C8D6"}
              strokeWidth="3"
            />
          </g>
        )}

        {/* Floating Power Pill near Cannon while Dragging */}
        {isAiming && (
          <g transform={`translate(${mySlot === 0 ? 275 : 710}, 340)`} pointerEvents="none">
            <rect x="0" y="0" width="114" height="34" rx="17" fill="#302823" fillOpacity="0.9" />
            <text x="57" y="21.5" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700" fontFamily="system-ui, sans-serif">
              {aimAngle}° · {aimPower}% (~{estDmg})
            </text>
          </g>
        )}

        {/* Subtle Turn Prompt near Active Cannon */}
        {canAct && !isAiming && (
          <g transform={`translate(${mySlot === 0 ? 205 : 745}, 346)`} pointerEvents="none">
            <rect x="0" y="0" width="150" height="30" rx="15" fill="#FFFFFF" fillOpacity="0.9" stroke="#C91670" strokeWidth="1.6" />
            <text x="75" y="19" textAnchor="middle" fill="#C91670" fontSize="11.5" fontWeight="700" fontFamily="system-ui, sans-serif">
              Drag cannon to fire
            </text>
          </g>
        )}

        {/* Projectile Flight + Stone Debris Burst on Impact */}
        {flashId && state.lastEvent?.kind === "attack" && (
          <>
            <motion.path
              key={flashId}
              d={calcTrajectory(state.lastEvent.actor, aimAngle, aimPower).pathD}
              fill="none"
              stroke={state.lastEvent.actor === 0 ? "#C91670" : "#29C8D6"}
              strokeWidth="5.5"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 1 }}
              animate={{ pathLength: 1, opacity: 0 }}
              transition={{ duration: 0.78, ease: "easeOut" }}
            />
            {impactPos && (
              <g key={debrisKey}>
                <motion.circle
                  cx={impactPos.x}
                  cy={impactPos.y}
                  r="28"
                  fill="#FFE0B5"
                  stroke="#C91670"
                  strokeWidth="4"
                  initial={{ scale: 0.25, opacity: 1 }}
                  animate={{ scale: 1.9, opacity: 0 }}
                  transition={{ duration: 0.55 }}
                  style={{ transformOrigin: `${impactPos.x}px ${impactPos.y}px` }}
                />
                {[-26, -12, 10, 24].map((dx, i) => (
                  <motion.rect
                    key={i}
                    x={impactPos.x}
                    y={impactPos.y}
                    width="10"
                    height="10"
                    rx="2"
                    fill="#D8C5B3"
                    stroke="#302823"
                    strokeWidth="1.2"
                    initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
                    animate={{ x: dx * 2, y: 55 + i * 8, opacity: 0, rotate: dx * 4 }}
                    transition={{ duration: 0.65, ease: "easeIn" }}
                  />
                ))}
              </g>
            )}
          </>
        )}
      </svg>

      {/* ========================================================
          COMPACT TOP HUD
          ======================================================== */}
      <div className="relative z-20 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto w-[150px] sm:w-[190px] rounded-2xl border border-sand/90 bg-pure-white/88 backdrop-blur-md px-3 py-1.5 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-semibold text-espresso">
            <span className="truncate flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#C91670]" />
              {p0.name}
            </span>
            <span className="font-mono">{p0.hp}/{p0.maxHp}</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-soft-nude overflow-hidden">
            <div className="h-full rounded-full bg-[#C91670] transition-all duration-300" style={{ width: `${Math.max(0, Math.min(100, (p0.hp / p0.maxHp) * 100))}%` }} />
          </div>
        </div>

        <div className="pointer-events-auto flex flex-col items-center gap-1">
          <div className="inline-flex items-center gap-2 rounded-full bg-espresso/90 px-3 py-1 text-[10px] sm:text-[11px] font-semibold text-pure-white shadow-sm">
            <Heart className="h-3 w-3 text-[#E98AB8] fill-current" />
            <span>
              {state.winner !== null
                ? "Match Over"
                : isFlying
                  ? "Shot in flight…"
                  : isMyTurn
                    ? "Your Turn"
                    : "Partner's Turn"}
            </span>
            <span className="font-mono text-white/70">T{state.turn}</span>
          </div>
          <div className="hidden md:inline-flex items-center gap-2.5 rounded-full border border-sand bg-pure-white/88 px-3 py-0.5 text-[10px] font-semibold text-espresso backdrop-blur-sm">
            <span className="inline-flex items-center gap-0.5"><Trees className="h-3 w-3 text-[#5D866C]" />{me.resources.wood}</span>
            <span className="inline-flex items-center gap-0.5"><Mountain className="h-3 w-3 text-taupe" />{me.resources.stone}</span>
            <span className="inline-flex items-center gap-0.5"><Coins className="h-3 w-3 text-[#C99A2E]" />{me.resources.gold}</span>
            <span className="inline-flex items-center gap-0.5 text-[#148494]"><Wind className="h-3 w-3" />{wind === 0 ? "0" : wind > 0 ? `→${wind}` : `←${Math.abs(wind)}`}</span>
          </div>
        </div>

        <div className="pointer-events-auto w-[150px] sm:w-[190px] rounded-2xl border border-sand/90 bg-pure-white/88 backdrop-blur-md px-3 py-1.5 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-semibold text-espresso">
            <span className="truncate flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#29C8D6]" />
              {p1.name}
            </span>
            <span className="font-mono">{p1.hp}/{p1.maxHp}</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-soft-nude overflow-hidden">
            <div className="h-full rounded-full bg-[#29C8D6] transition-all duration-300" style={{ width: `${Math.max(0, Math.min(100, (p1.hp / p1.maxHp) * 100))}%` }} />
          </div>
        </div>
      </div>

      {/* Compact Right Action Icons */}
      <div className="absolute right-3 top-[74px] sm:top-[82px] z-20 flex flex-col gap-1.5">
        {(
          [
            { id: "defence", label: "Defend", icon: Shield },
            { id: "repair", label: "Repair", icon: Wrench },
            { id: "upgrade", label: "Upgrade", icon: Castle },
            { id: "log", label: "Log", icon: ScrollText },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setOpenMenu((cur) => (cur === id ? null : id))}
            aria-label={label}
            title={label}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md shadow-xs transition ${
              openMenu === id
                ? "bg-[#C91670] text-pure-white border-[#C91670]"
                : "bg-pure-white/90 text-espresso border-sand hover:border-[#C91670]"
            }`}
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}

        <button
          type="button"
          onClick={() => setShowTutorial(true)}
          aria-label="Help"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-sand bg-pure-white/90 text-[#C91670] shadow-xs"
        >
          <HelpCircle className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            setSentNote(false);
            setWallBlocks([[...INTACT_WALL], [...INTACT_WALL]]);
            void dispatch({ action: "reset" }, () => ({
              state: createInitialCastlesState(p0.name, p1.name),
            }));
          }}
          aria-label="Restart"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-sand bg-pure-white/90 text-espresso shadow-xs"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {/* Popover Action Menu */}
      <AnimatePresence>
        {openMenu && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="absolute right-14 top-[74px] sm:top-[82px] z-30 w-[235px] max-h-[300px] overflow-y-auto rounded-2xl border border-sand bg-warm-ivory/95 p-3 shadow-xl backdrop-blur-md space-y-2"
          >
            <div className="flex items-center justify-between pb-1 border-b border-sand/60">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C91670]">
                {openMenu}
              </span>
              <button type="button" onClick={() => setOpenMenu(null)}>
                <X className="h-3.5 w-3.5 text-muted-brown" />
              </button>
            </div>

            {openMenu === "defence" &&
              DEFENCE_ORDER.map((id) => {
                const def = DEFENCE_OPTIONS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={!canAct || !canAfford(me.resources, def.cost)}
                    onClick={async () => {
                      setOpenMenu(null);
                      const updated = await dispatch({ action: "defence", choice: id }, () =>
                        performDefenceAction(state, state.activeSlot, id)
                      );
                      if (updated && updated.winner === null) {
                        window.setTimeout(() => {
                          void dispatch({ action: "end-turn" }, () =>
                            performEndTurn(updated, updated.activeSlot)
                          );
                        }, 600);
                      }
                    }}
                    className="w-full rounded-xl border border-sand bg-pure-white p-2.5 text-left hover:border-[#C91670] disabled:opacity-50"
                  >
                    <p className="text-xs font-semibold text-espresso">{def.name}</p>
                    <p className="text-[10px] text-muted-brown">{def.cost.wood}W · {def.cost.stone}S · {def.cost.gold}G</p>
                  </button>
                );
              })}

            {openMenu === "repair" &&
              REPAIR_ORDER.map((id) => {
                const def = REPAIR_OPTIONS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={!canAct || me.hp >= me.maxHp || !canAfford(me.resources, def.cost)}
                    onClick={async () => {
                      setOpenMenu(null);
                      const updated = await dispatch({ action: "repair", choice: id }, () =>
                        performRepairAction(state, state.activeSlot, id)
                      );
                      if (updated && updated.winner === null) {
                        window.setTimeout(() => {
                          void dispatch({ action: "end-turn" }, () =>
                            performEndTurn(updated, updated.activeSlot)
                          );
                        }, 650);
                      }
                    }}
                    className="w-full rounded-xl border border-sand bg-pure-white p-2.5 text-left hover:border-[#C91670] disabled:opacity-50"
                  >
                    <div className="flex justify-between text-xs font-semibold text-espresso">
                      <span>{def.name}</span>
                      <span className="text-[#C91670]">+{def.healAmount} HP</span>
                    </div>
                    <p className="text-[10px] text-muted-brown">{def.cost.wood}W · {def.cost.stone}S · {def.cost.gold}G</p>
                  </button>
                );
              })}

            {openMenu === "upgrade" &&
              CASTLE_LEVELS.slice(me.level, me.level + 1).map((lvl) => (
                <button
                  key={lvl.level}
                  type="button"
                  disabled={!canAct || !canAfford(me.resources, lvl.upgradeCost)}
                  onClick={async () => {
                    setOpenMenu(null);
                    const updated = await dispatch({ action: "upgrade" }, () =>
                      performUpgradeCastle(state, state.activeSlot)
                    );
                    if (updated && updated.winner === null) {
                      window.setTimeout(() => {
                        void dispatch({ action: "end-turn" }, () =>
                          performEndTurn(updated, updated.activeSlot)
                        );
                      }, 650);
                    }
                  }}
                  className="w-full rounded-xl border border-[#C91670]/50 bg-pure-white p-3 text-left disabled:opacity-50"
                >
                  <p className="text-xs font-semibold text-espresso">Lv.{lvl.level} {lvl.name}</p>
                  <p className="text-[10px] text-muted-brown">{lvl.perk}</p>
                  <p className="text-[10px] font-mono text-[#C91670] mt-1">{lvl.upgradeCost.wood}W · {lvl.upgradeCost.stone}S · {lvl.upgradeCost.gold}G</p>
                </button>
              ))}

            {openMenu === "log" &&
              state.logs.slice(0, 8).map((l) => (
                <p key={l.id} className="text-[10px] text-espresso bg-pure-white rounded-lg px-2 py-1 border border-sand/60">
                  <span className="font-mono text-[#C91670] mr-1">T{l.turn}</span>
                  {l.text}
                </p>
              ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Impact / Status Badge */}
      <AnimatePresence>
        {(toast || (flashId && state.lastEvent)) && (
          <motion.div
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 rounded-full bg-espresso px-4 py-1.5 text-xs font-semibold text-pure-white shadow-xl pointer-events-none"
          >
            {toast ||
              (state.lastEvent?.kind === "attack" && state.lastEvent.amount != null
                ? `-${state.lastEvent.amount} HP${state.lastEvent.attackChoice === "heart" ? " 💕" : "!"}`
                : state.lastEvent?.kind === "repair" && state.lastEvent.amount != null
                  ? `+${state.lastEvent.amount} HP Repaired ♥`
                  : state.lastEvent?.kind === "defence"
                    ? "Defences Strengthened!"
                    : "Castle Level Up! ✨")}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Victory Overlay (ONLY when a central character hits 0 HP) */}
      {state.winner !== null && (
        <div className="absolute inset-0 z-40 bg-espresso/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border border-sand bg-warm-ivory p-6 text-center space-y-4 shadow-2xl">
            <Trophy className="mx-auto h-9 w-9 text-[#C91670]" />
            <h3 className="font-display text-2xl font-semibold text-espresso">
              {state.players[state.winner].name} Wins!
            </h3>
            <p className="rounded-2xl bg-[#F5D5E5]/70 border border-[#E98AB8] px-4 py-3 text-sm italic text-espresso">
              &ldquo;{state.victoryMessage || "You conquered the castle, but you already won each other's hearts. ❤️"}&rdquo;
            </p>
            {iWon && !sentNote && (
              <div className="space-y-2 text-left">
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_LOVE_MESSAGES.slice(0, 2).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => void sendLoveMessage(m)}
                      className="rounded-full border border-sand bg-pure-white px-2.5 py-1 text-[10px] text-espresso"
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={loveInput}
                    onChange={(e) => setLoveInput(e.target.value)}
                    placeholder="Write a loving note…"
                    className="min-w-0 flex-1 rounded-xl border border-sand bg-pure-white px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => void sendLoveMessage(loveInput)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#C91670] text-pure-white"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                setSentNote(false);
                setWallBlocks([[...INTACT_WALL], [...INTACT_WALL]]);
                void dispatch({ action: "reset" }, () => ({
                  state: createInitialCastlesState(p0.name, p1.name),
                }));
              }}
              className="w-full rounded-full bg-[#C91670] py-2.5 text-xs font-semibold text-pure-white"
            >
              Play Again Together
            </button>
          </div>
        </div>
      )}

      {/* Tutorial Modal */}
      {showTutorial && (
        <div
          onClick={() => setShowTutorial(false)}
          className="absolute inset-0 z-40 bg-espresso/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl border border-sand bg-warm-ivory p-5 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#C91670]">
                <Sparkles className="h-3.5 w-3.5" /> How to Play
              </span>
              <button type="button" onClick={() => setShowTutorial(false)}>
                <X className="h-4 w-4 text-muted-brown" />
              </button>
            </div>
            <p className="text-xs text-muted-brown leading-relaxed">
              <strong>Click &amp; drag directly from your cannon</strong> to aim and set power, then <strong>release to fire once per turn</strong>. Each hit cracks and breaks the rival&apos;s stone wall blocks — defeat the <strong>crowned character inside</strong> to win!
            </p>
            <button
              type="button"
              onClick={() => setShowTutorial(false)}
              className="w-full rounded-full bg-[#C91670] py-2 text-xs font-semibold text-pure-white"
            >
              Got it!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
