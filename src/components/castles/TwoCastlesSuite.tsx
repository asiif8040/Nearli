"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Castle,
  Coins,
  Crosshair,
  Heart,
  HelpCircle,
  Mountain,
  RotateCcw,
  ScrollText,
  Send,
  Shield,
  Sparkles,
  Swords,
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
  getMissingText,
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

export interface TwoCastlesMultiplayerProps {
  roomCode: string;
  token: string;
  memberId: string;
  mySlot: 0 | 1;
}

type OverlayMenu = "attack" | "defence" | "repair" | "upgrade" | "log" | null;

const ATTACK_ORDER: AttackChoiceId[] = ["archer", "knight", "catapult", "heart"];
const DEFENCE_ORDER: DefenceChoiceId[] = ["wall", "tower", "shield", "gates"];
const REPAIR_ORDER: RepairChoiceId[] = ["light", "major"];

const GRAVITY = 260;

export function TwoCastlesSuite({
  multiplayer,
}: {
  multiplayer?: TwoCastlesMultiplayerProps;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [state, setState] = useState<TwoCastlesState>(() =>
    createInitialCastlesState("Player 1", "Player 2")
  );
  const [openMenu, setOpenMenu] = useState<OverlayMenu>(null);
  const [selectedAttack, setSelectedAttack] = useState<AttackChoiceId>("archer");
  const [aimAngle, setAimAngle] = useState(42);
  const [aimPower, setAimPower] = useState(74);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showTutorial, setShowTutorial] = useState(false);
  const [flashId, setFlashId] = useState<string | null>(null);
  const [loveInput, setLoveInput] = useState("");
  const [sentNote, setSentNote] = useState(false);

  const wind = Number((((state.turn % 5) - 2) * 14).toFixed(0)); // px/s² horizontal breeze

  const showNotice = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  }, []);

  // Poll server state when inside a private room
  useEffect(() => {
    if (!multiplayer) return;
    let active = true;
    const sync = async () => {
      try {
        const res = await fetch(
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
    void sync();
    const id = window.setInterval(sync, 1800);
    return () => {
      active = false;
      window.clearInterval(id);
    };
  }, [multiplayer]);

  // Keyboard arrow aiming (Up/Down = Angle, Left/Right = Power)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (state.winner !== null) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setAimAngle((a) => Math.min(82, a + 2));
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setAimAngle((a) => Math.max(8, a - 2));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setAimPower((p) => Math.min(100, p + 3));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setAimPower((p) => Math.max(15, p - 3));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.winner]);

  // Trigger projectile / impact badge on event
  useEffect(() => {
    if (!state.lastEvent) return;
    setFlashId(state.lastEvent.id);
    const id = window.setTimeout(() => setFlashId(null), 1300);
    return () => window.clearTimeout(id);
  }, [state.lastEvent]);

  const mySlot: 0 | 1 = multiplayer ? multiplayer.mySlot : state.activeSlot;
  const oppSlot: 0 | 1 = mySlot === 0 ? 1 : 0;
  const isMyTurn = multiplayer ? state.activeSlot === multiplayer.mySlot : true;
  const me = state.players[mySlot];
  const opp = state.players[oppSlot];
  const p0 = state.players[0];
  const p1 = state.players[1];
  const p0Lvl = Number.isFinite(p0.level) ? p0.level : 1;
  const p1Lvl = Number.isFinite(p1.level) ? p1.level : 1;
  const canAct = isMyTurn && !me.hasActedThisTurn && state.winner === null && !busy;
  const iWon = state.winner === mySlot;

  const dispatch = async (
    payload: Record<string, unknown>,
    localFn: () => { state: TwoCastlesState; error?: string }
  ) => {
    if (busy) return;
    if (multiplayer) {
      setBusy(true);
      try {
        const res = await fetch(
          `/api/rooms/${encodeURIComponent(multiplayer.roomCode)}/two-castles`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              token: multiplayer.token,
              memberId: multiplayer.memberId,
              ...payload,
            }),
          }
        );
        const data = await res.json();
        if (!res.ok) showNotice(data.error || "Action blocked.");
        else if (data.castlesState) setState(data.castlesState);
      } catch {
        showNotice("Connection error — please retry.");
      } finally {
        setBusy(false);
      }
    } else {
      const res = localFn();
      if (res.error) showNotice(res.error);
      else setState(res.state);
    }
  };

  const handleLaunchAttack = () => {
    setOpenMenu(null);
    void dispatch({ action: "attack", choice: selectedAttack }, () =>
      performAttackAction(state, state.activeSlot, selectedAttack)
    );
  };

  const sendLoveMessage = async (msg: string) => {
    const clean = msg.trim();
    if (!clean) return;
    if (multiplayer) {
      await fetch(`/api/rooms/${encodeURIComponent(multiplayer.roomCode)}/two-castles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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

  // Exact shared 2D ballistic trajectory math (preview === fired projectile!)
  const calcTrajectory = (slot: 0 | 1, angleDeg: number, powerPct: number) => {
    const dir = slot === 0 ? 1 : -1;
    const x0 = slot === 0 ? 290 : 810;
    const y0 = 382;
    const speed = 220 + (powerPct / 100) * 260;
    const rad = (angleDeg * Math.PI) / 180;
    const vx = Math.cos(rad) * speed * dir;
    const vy = -Math.sin(rad) * speed;

    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 1; i <= 26; i++) {
      const t = i * 0.1;
      const x = x0 + vx * t + 0.5 * wind * t * t;
      const y = y0 + vy * t + 0.5 * GRAVITY * t * t;
      if (y > 475) break;
      pts.push({ x, y });
    }
    const last = pts[pts.length - 1] || { x: x0, y: y0 };
    const dist = Math.round(Math.abs(last.x - x0));
    const pathD =
      pts.length > 1
        ? `M ${x0} ${y0} ` + pts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ")
        : "";
    return { pts, last, dist, pathD, x0, y0 };
  };

  const traj = calcTrajectory(mySlot, aimAngle, aimPower);
  const estDmg = estimateDamage(me, opp, selectedAttack);
  const showTraj = isMyTurn && !me.hasActedThisTurn && state.winner === null;

  return (
    <div className="relative w-full min-h-[540px] sm:min-h-[600px] rounded-[28px] border border-sand overflow-hidden shadow-[0_24px_60px_-28px_rgba(48,40,35,0.28)] bg-[#FCEEE2] select-none">
      {/* ========================================================
          STATIC 2D STORYBOOK CARTOON BATTLEFIELD (NO PARALLAX!)
          ======================================================== */}
      <svg
        viewBox="0 0 1100 620"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full block"
        aria-label="2D Two Castles storybook battlefield"
      >
        <defs>
          <linearGradient id="sky2d" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F6DAE5" />
            <stop offset="48%" stopColor="#FDECE1" />
            <stop offset="100%" stopColor="#F9D5C2" />
          </linearGradient>
          <linearGradient id="river2d" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6EC5D2" />
            <stop offset="50%" stopColor="#A5E7EE" />
            <stop offset="100%" stopColor="#63BAC7" />
          </linearGradient>
        </defs>

        {/* Sunset Sky & Sun */}
        <rect x="0" y="0" width="1100" height="620" fill="url(#sky2d)" />
        <circle cx="550" cy="215" r="78" fill="#FFF3DC" opacity="0.92" />
        <circle cx="550" cy="215" r="115" fill="#F9C9D8" opacity="0.28" />

        {/* Soft Illustrated Clouds (static) */}
        <g fill="#FFFFFF" opacity="0.78">
          <ellipse cx="215" cy="128" rx="52" ry="18" />
          <ellipse cx="246" cy="116" rx="34" ry="16" />
          <ellipse cx="875" cy="142" rx="58" ry="18" />
          <ellipse cx="842" cy="128" rx="36" ry="16" />
        </g>

        {/* Misty Distant Mountains */}
        <path d="M 0 365 L 130 235 L 280 322 L 420 245 L 555 365 Z" fill="#E6D2DC" opacity="0.7" />
        <path d="M 545 365 L 690 240 L 820 326 L 970 228 L 1100 365 Z" fill="#D4DFE2" opacity="0.7" />

        {/* Rolling Green Hills */}
        <path d="M 0 388 Q 245 310 500 402 V 620 H 0 Z" fill="#BDD0A8" />
        <path d="M 600 402 Q 855 310 1100 388 V 620 H 600 Z" fill="#B1CBBE" />

        {/* Flowing River & Arched Wooden Bridge */}
        <path d="M 488 378 Q 470 465 504 540 T 492 620 H 608 Q 626 540 594 465 T 612 378 Z" fill="url(#river2d)" />
        <path d="M 526 408 Q 544 452 526 496 T 526 592" fill="none" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="16 20" />
        <rect x="466" y="424" width="168" height="24" rx="6" fill="#A67A53" stroke="#4D3624" strokeWidth="2.5" />
        {[488, 514, 540, 566, 592, 616].map((px) => (
          <line key={px} x1={px} y1="424" x2={px} y2="448" stroke="#4D3624" strokeWidth="2" />
        ))}
        <path d="M 466 424 Q 550 398 634 424" fill="none" stroke="#6E4E34" strokeWidth="3" />

        {/* Foreground Ground */}
        <path d="M 0 462 Q 250 442 486 476 V 620 H 0 Z" fill="#A8BF90" />
        <path d="M 614 476 Q 850 442 1100 462 V 620 H 614 Z" fill="#9BB9A9" />

        {/* Decorative Trees */}
        <g>
          <rect x="64" y="426" width="10" height="38" fill="#7C5E44" />
          <circle cx="69" cy="406" r="28" fill="#6F9463" />
          <circle cx="94" cy="418" r="19" fill="#84A874" />
          <rect x="1026" y="426" width="10" height="38" fill="#7C5E44" />
          <circle cx="1031" cy="406" r="28" fill="#638E7D" />
          <circle cx="1006" cy="418" r="19" fill="#7CA694" />
        </g>

        {/* ---- PLAYER 1: RASPBERRY FANTASY CASTLE (LEFT) ---- */}
        <g transform="translate(150, 0)">
          {p0.shieldTurns > 0 && (
            <ellipse cx="95" cy="368" rx="135" ry="122" fill="#C91670" fillOpacity="0.11" stroke="#C91670" strokeWidth="3" strokeDasharray="8 6" />
          )}
          {/* Left Turret */}
          <rect x="0" y="308" width="42" height="150" rx="5" fill="#F6EAEF" stroke="#302823" strokeWidth="2.6" />
          <polygon points="-8,308 21,256 50,308" fill="#E98AB8" stroke="#302823" strokeWidth="2.6" />
          {/* Main Keep */}
          <rect
            x="38"
            y={282 - (p0Lvl - 1) * 10}
            width="124"
            height={176 + (p0Lvl - 1) * 10}
            rx="8"
            fill="#FFFDF9"
            stroke="#302823"
            strokeWidth="3"
          />
          <rect x="30" y={272 - (p0Lvl - 1) * 10} width="140" height="16" rx="3" fill="#E9DED2" stroke="#302823" strokeWidth="2.4" />
          <polygon
            points="30,272 100,204 170,272"
            transform={`translate(0, ${-(p0Lvl - 1) * 10})`}
            fill="#C91670"
            stroke="#302823"
            strokeWidth="2.8"
          />
          {/* Windows & Gate */}
          <rect x="58" y="318" width="22" height="30" rx="11" fill="#F7C59F" stroke="#302823" strokeWidth="2" />
          <rect x="120" y="318" width="22" height="30" rx="11" fill="#F7C59F" stroke="#302823" strokeWidth="2" />
          <rect x="76" y="394" width="48" height="64" rx="24" fill="#302823" />
          {/* Waving Heart Flag */}
          <line x1="100" y1={204 - (p0Lvl - 1) * 10} x2="100" y2={160 - (p0Lvl - 1) * 10} stroke="#302823" strokeWidth="2.6" />
          <path d={`M 100 ${180 - (p0Lvl - 1) * 10} C 86 ${168 - (p0Lvl - 1) * 10} 90 ${154 - (p0Lvl - 1) * 10} 100 ${164 - (p0Lvl - 1) * 10} C 110 ${154 - (p0Lvl - 1) * 10} 114 ${168 - (p0Lvl - 1) * 10} 100 ${180 - (p0Lvl - 1) * 10} Z`} fill="#C91670" />
          {/* Walls & Archer Tower */}
          {p0.walls > 0 && (
            <rect x="162" y="398" width="96" height="60" rx="4" fill="#D8C5B3" stroke="#302823" strokeWidth="2.6" />
          )}
          {p0.archerTowers > 0 && (
            <g transform="translate(174, 314)">
              <rect x="0" y="0" width="38" height="144" rx="4" fill="#F5D5E5" stroke="#302823" strokeWidth="2.4" />
              <polygon points="-6,0 19,-32 44,0" fill="#E98AB8" stroke="#302823" strokeWidth="2.4" />
            </g>
          )}
          {/* Damage Cracks */}
          {p0.hp < p0.maxHp * 0.7 && (
            <path d="M 60 392 L 74 374 L 66 356" fill="none" stroke="#302823" strokeWidth="2.6" strokeLinecap="round" />
          )}
          {/* Cute Guard Knights inside castle */}
          <g transform="translate(52, 260)">
            <circle cx="0" cy="-10" r="8" fill="#FFE5D2" stroke="#302823" strokeWidth="1.6" />
            <rect x="-7" y="-2" width="14" height="16" rx="4" fill="#C91670" stroke="#302823" strokeWidth="1.6" />
          </g>
          {/* Rotating Cannon */}
          <g transform="translate(140, 382)">
            <g transform={`rotate(${mySlot === 0 ? -aimAngle : -42})`}>
              <rect x="0" y="-10" width="46" height="20" rx="6" fill="#3B373A" stroke="#1E1B1D" strokeWidth="2" />
            </g>
            <circle cx="6" cy="10" r="14" fill="#6E4E34" stroke="#302823" strokeWidth="2.4" />
          </g>
        </g>

        {/* ---- PLAYER 2: TEAL FANTASY CASTLE (RIGHT) ---- */}
        <g transform="translate(755, 0)">
          {p1.shieldTurns > 0 && (
            <ellipse cx="95" cy="368" rx="135" ry="122" fill="#29C8D6" fillOpacity="0.12" stroke="#29C8D6" strokeWidth="3" strokeDasharray="8 6" />
          )}
          <rect x="158" y="308" width="42" height="150" rx="5" fill="#E9F9FB" stroke="#302823" strokeWidth="2.6" />
          <polygon points="150,308 179,256 208,308" fill="#72C6D2" stroke="#302823" strokeWidth="2.6" />
          <rect
            x="38"
            y={282 - (p1Lvl - 1) * 10}
            width="124"
            height={176 + (p1Lvl - 1) * 10}
            rx="8"
            fill="#FFFDF9"
            stroke="#302823"
            strokeWidth="3"
          />
          <rect x="30" y={272 - (p1Lvl - 1) * 10} width="140" height="16" rx="3" fill="#E9DED2" stroke="#302823" strokeWidth="2.4" />
          <polygon
            points="30,272 100,204 170,272"
            transform={`translate(0, ${-(p1Lvl - 1) * 10})`}
            fill="#29C8D6"
            stroke="#302823"
            strokeWidth="2.8"
          />
          <rect x="58" y="318" width="22" height="30" rx="11" fill="#A9E8EE" stroke="#302823" strokeWidth="2" />
          <rect x="120" y="318" width="22" height="30" rx="11" fill="#A9E8EE" stroke="#302823" strokeWidth="2" />
          <rect x="76" y="394" width="48" height="64" rx="24" fill="#302823" />
          <line x1="100" y1={204 - (p1Lvl - 1) * 10} x2="100" y2={160 - (p1Lvl - 1) * 10} stroke="#302823" strokeWidth="2.6" />
          <path d={`M 100 ${180 - (p1Lvl - 1) * 10} C 86 ${168 - (p1Lvl - 1) * 10} 90 ${154 - (p1Lvl - 1) * 10} 100 ${164 - (p1Lvl - 1) * 10} C 110 ${154 - (p1Lvl - 1) * 10} 114 ${168 - (p1Lvl - 1) * 10} 100 ${180 - (p1Lvl - 1) * 10} Z`} fill="#29C8D6" />
          {p1.walls > 0 && (
            <rect x="-58" y="398" width="96" height="60" rx="4" fill="#D8C5B3" stroke="#302823" strokeWidth="2.6" />
          )}
          {p1.archerTowers > 0 && (
            <g transform="translate(-14, 314)">
              <rect x="0" y="0" width="38" height="144" rx="4" fill="#E9F9FB" stroke="#302823" strokeWidth="2.4" />
              <polygon points="-6,0 19,-32 44,0" fill="#29C8D6" stroke="#302823" strokeWidth="2.4" />
            </g>
          )}
          {p1.hp < p1.maxHp * 0.7 && (
            <path d="M 140 392 L 126 374 L 134 356" fill="none" stroke="#302823" strokeWidth="2.6" strokeLinecap="round" />
          )}
          <g transform="translate(148, 260)">
            <circle cx="0" cy="-10" r="8" fill="#FFE5D2" stroke="#302823" strokeWidth="1.6" />
            <rect x="-7" y="-2" width="14" height="16" rx="4" fill="#29C8D6" stroke="#302823" strokeWidth="1.6" />
          </g>
          {/* Rotating Cannon */}
          <g transform="translate(55, 382)">
            <g transform={`rotate(${mySlot === 1 ? -180 + aimAngle : -138})`}>
              <rect x="0" y="-10" width="46" height="20" rx="6" fill="#3B373A" stroke="#1E1B1D" strokeWidth="2" />
            </g>
            <circle cx="-6" cy="10" r="14" fill="#6E4E34" stroke="#302823" strokeWidth="2.4" />
          </g>
        </g>

        {/* Live Dotted Trajectory Preview directly over the 2D battlefield */}
        {showTraj && traj.pts.length > 0 && (
          <g pointerEvents="none">
            {traj.pts.map((pt, i) => (
              <circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r={i % 2 === 0 ? 4.5 : 3.2}
                fill={mySlot === 0 ? "#C91670" : "#29C8D6"}
                opacity={Math.max(0.25, 1 - i / 30)}
              />
            ))}
            <circle
              cx={traj.last.x}
              cy={traj.last.y}
              r="11"
              fill="none"
              stroke={mySlot === 0 ? "#C91670" : "#29C8D6"}
              strokeWidth="2.6"
            />
          </g>
        )}

        {/* Animated Projectile Arc on Fire */}
        {flashId && state.lastEvent?.kind === "attack" && (
          <motion.path
            key={flashId}
            d={calcTrajectory(state.lastEvent.actor, aimAngle, aimPower).pathD}
            fill="none"
            stroke={state.lastEvent.actor === 0 ? "#C91670" : "#29C8D6"}
            strokeWidth={state.lastEvent.attackChoice === "heart" ? "9" : "5"}
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 1 }}
            animate={{ pathLength: 1, opacity: 0 }}
            transition={{ duration: 0.85, ease: "easeOut" }}
          />
        )}
      </svg>

      {/* ========================================================
          FLOATING TOP GAME HUD (COMPACT, NEVER COVERS CASTLES)
          ======================================================== */}
      <div className="relative z-20 p-3 sm:p-4 flex flex-col gap-2">
        <div className="grid grid-cols-12 items-center gap-2 sm:gap-3">
          {/* Player 1 HP */}
          <div className="col-span-5 sm:col-span-4 rounded-2xl border border-sand/90 bg-pure-white/88 backdrop-blur-md px-3 py-2 shadow-xs">
            <div className="flex items-center justify-between text-[11px] font-semibold text-espresso">
              <span className="truncate flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#C91670]" />
                {p0.name}
              </span>
              <span className="font-mono">{p0.hp}/{p0.maxHp}</span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-soft-nude overflow-hidden">
              <div
                className="h-full rounded-full bg-[#C91670] transition-all duration-300"
                style={{ width: `${Math.max(0, Math.min(100, (p0.hp / p0.maxHp) * 100))}%` }}
              />
            </div>
          </div>

          {/* Center Turn & Wind Pill */}
          <div className="col-span-2 sm:col-span-4 flex flex-col items-center justify-center gap-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-espresso/90 px-3 py-1 text-[10px] sm:text-[11px] font-semibold text-pure-white shadow-sm">
              <Heart className="h-3 w-3 text-[#E98AB8] fill-current" />
              <span className="hidden sm:inline">
                {state.winner !== null
                  ? "Finished"
                  : isMyTurn
                    ? me.hasActedThisTurn
                      ? "End Turn"
                      : "Your Turn"
                    : "Partner's Turn"}
              </span>
              <span className="font-mono text-white/75">T{state.turn}</span>
            </div>
            <div className="hidden sm:inline-flex items-center gap-2 rounded-full border border-sand bg-pure-white/85 px-2.5 py-0.5 text-[10px] font-medium text-espresso backdrop-blur-sm">
              <span className="inline-flex items-center gap-0.5"><Trees className="h-3 w-3 text-[#5D866C]" />{me.resources.wood}</span>
              <span className="inline-flex items-center gap-0.5"><Mountain className="h-3 w-3 text-taupe" />{me.resources.stone}</span>
              <span className="inline-flex items-center gap-0.5"><Coins className="h-3 w-3 text-[#C99A2E]" />{me.resources.gold}</span>
              <span className="inline-flex items-center gap-0.5 text-[#1A97A3]"><Wind className="h-3 w-3" />{wind === 0 ? "0" : wind > 0 ? `→${wind}` : `←${Math.abs(wind)}`}</span>
            </div>
          </div>

          {/* Player 2 HP + Quick Icons */}
          <div className="col-span-5 sm:col-span-4 flex items-center gap-1.5">
            <div className="flex-1 rounded-2xl border border-sand/90 bg-pure-white/88 backdrop-blur-md px-3 py-2 shadow-xs">
              <div className="flex items-center justify-between text-[11px] font-semibold text-espresso">
                <span className="truncate flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#29C8D6]" />
                  {p1.name}
                </span>
                <span className="font-mono">{p1.hp}/{p1.maxHp}</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-soft-nude overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#29C8D6] transition-all duration-300"
                  style={{ width: `${Math.max(0, Math.min(100, (p1.hp / p1.maxHp) * 100))}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowTutorial(true)}
              aria-label="Rules"
              className="hidden sm:inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sand bg-pure-white/90 text-[#C91670]"
            >
              <HelpCircle className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Floating Damage / Toast Feedback */}
        <div className="flex justify-center min-h-[26px]">
          <AnimatePresence>
            {(toast || (flashId && state.lastEvent)) && (
              <motion.div
                initial={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-full bg-espresso px-4 py-1 text-[11px] font-semibold text-pure-white shadow-lg"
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
        </div>
      </div>

      {/* ========================================================
          LEFT FLOATING AIMING PANEL (INSIDE THE GAME SCREEN)
          ======================================================== */}
      <div className="absolute left-3 sm:left-4 bottom-20 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-20 w-[164px] sm:w-[196px] rounded-2xl border border-sand/90 bg-pure-white/90 p-3 backdrop-blur-md shadow-md space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#C91670]">
            <Crosshair className="h-3 w-3" /> Aim
          </span>
          <button
            type="button"
            onClick={() => {
              setAimAngle(42);
              setAimPower(74);
            }}
            className="text-[10px] font-medium text-muted-brown hover:text-espresso"
          >
            Reset
          </button>
        </div>

        <div>
          <div className="flex justify-between text-[10px] font-semibold text-espresso mb-0.5">
            <span>Angle</span>
            <span className="font-mono text-[#C91670]">{aimAngle}°</span>
          </div>
          <input
            type="range"
            min={8}
            max={82}
            value={aimAngle}
            onChange={(e) => setAimAngle(Number(e.target.value))}
            className="w-full accent-[#C91670]"
          />
        </div>

        <div>
          <div className="flex justify-between text-[10px] font-semibold text-espresso mb-0.5">
            <span>Power</span>
            <span className="font-mono text-[#29C8D6]">{aimPower}%</span>
          </div>
          <input
            type="range"
            min={15}
            max={100}
            value={aimPower}
            onChange={(e) => setAimPower(Number(e.target.value))}
            className="w-full accent-[#29C8D6]"
          />
        </div>

        <div className="hidden sm:flex justify-between text-[10px] text-muted-brown pt-1 border-t border-sand/60">
          <span>Est. ~{estDmg} dmg</span>
          <span className="font-mono">{traj.dist}m</span>
        </div>
      </div>

      {/* ========================================================
          RIGHT FLOATING ACTION MENU + IN-GAME OVERLAY POPOVER
          ======================================================== */}
      <div className="absolute right-3 sm:right-4 bottom-20 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-20 flex flex-col gap-1.5">
        {(
          [
            { id: "attack", label: "Attack", icon: Swords },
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
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-semibold backdrop-blur-md shadow-xs transition ${
              openMenu === id
                ? "bg-[#C91670] text-pure-white border-[#C91670]"
                : "bg-pure-white/90 text-espresso border-sand hover:border-[#C91670]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Compact In-Game Popover Overlay */}
      <AnimatePresence>
        {openMenu && (
          <motion.div
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="absolute right-16 sm:right-[112px] top-20 z-30 w-[240px] sm:w-[270px] max-h-[340px] overflow-y-auto rounded-2xl border border-sand bg-warm-ivory/95 p-3 shadow-xl backdrop-blur-md space-y-2"
          >
            <div className="flex items-center justify-between pb-1 border-b border-sand/60">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C91670]">
                {openMenu}
              </span>
              <button type="button" onClick={() => setOpenMenu(null)} className="text-muted-brown">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {openMenu === "attack" &&
              ATTACK_ORDER.map((id) => {
                const def = ATTACK_OPTIONS[id];
                const cooling = id === "heart" && me.heartCooldown > 0;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setSelectedAttack(id);
                      setOpenMenu(null);
                    }}
                    className={`w-full rounded-xl border p-2.5 text-left transition ${
                      selectedAttack === id
                        ? "border-[#C91670] bg-[#F5D5E5]/60"
                        : "border-sand bg-pure-white hover:border-[#C91670]"
                    }`}
                  >
                    <div className="flex justify-between text-xs font-semibold text-espresso">
                      <span>{def.name}</span>
                      <span className="font-mono text-[#C91670]">~{estimateDamage(me, opp, id)}</span>
                    </div>
                    <p className="text-[10px] text-muted-brown">
                      {def.cost.wood}W · {def.cost.stone}S · {def.cost.gold}G
                      {cooling ? ` (CD ${me.heartCooldown}t)` : ""}
                    </p>
                  </button>
                );
              })}

            {openMenu === "defence" &&
              DEFENCE_ORDER.map((id) => {
                const def = DEFENCE_OPTIONS[id];
                const affordable = canAfford(me.resources, def.cost);
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={!canAct || !affordable}
                    onClick={() => {
                      setOpenMenu(null);
                      void dispatch({ action: "defence", choice: id }, () =>
                        performDefenceAction(state, state.activeSlot, id)
                      );
                    }}
                    className="w-full rounded-xl border border-sand bg-pure-white p-2.5 text-left hover:border-[#C91670] disabled:opacity-50"
                  >
                    <p className="text-xs font-semibold text-espresso">{def.name}</p>
                    <p className="text-[10px] text-muted-brown">
                      {def.cost.wood}W · {def.cost.stone}S · {def.cost.gold}G
                    </p>
                  </button>
                );
              })}

            {openMenu === "repair" &&
              REPAIR_ORDER.map((id) => {
                const def = REPAIR_OPTIONS[id];
                const full = me.hp >= me.maxHp;
                const affordable = canAfford(me.resources, def.cost);
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={!canAct || full || !affordable}
                    onClick={() => {
                      setOpenMenu(null);
                      void dispatch({ action: "repair", choice: id }, () =>
                        performRepairAction(state, state.activeSlot, id)
                      );
                    }}
                    className="w-full rounded-xl border border-sand bg-pure-white p-2.5 text-left hover:border-[#C91670] disabled:opacity-50"
                  >
                    <div className="flex justify-between text-xs font-semibold text-espresso">
                      <span>{def.name}</span>
                      <span className="text-[#C91670]">+{def.healAmount} HP</span>
                    </div>
                    <p className="text-[10px] text-muted-brown">
                      {def.cost.wood}W · {def.cost.stone}S · {def.cost.gold}G
                    </p>
                  </button>
                );
              })}

            {openMenu === "upgrade" &&
              CASTLE_LEVELS.slice(me.level, me.level + 1).map((lvl) => {
                const affordable = canAfford(me.resources, lvl.upgradeCost);
                return (
                  <button
                    key={lvl.level}
                    type="button"
                    disabled={!canAct || !affordable}
                    onClick={() => {
                      setOpenMenu(null);
                      void dispatch({ action: "upgrade" }, () =>
                        performUpgradeCastle(state, state.activeSlot)
                      );
                    }}
                    className="w-full rounded-xl border border-[#C91670]/50 bg-pure-white p-3 text-left disabled:opacity-50"
                  >
                    <p className="text-xs font-semibold text-espresso">Lv.{lvl.level} {lvl.name}</p>
                    <p className="text-[10px] text-muted-brown">{lvl.perk}</p>
                    <p className="text-[10px] font-mono text-[#C91670] mt-1">
                      {lvl.upgradeCost.wood}W · {lvl.upgradeCost.stone}S · {lvl.upgradeCost.gold}G
                    </p>
                  </button>
                );
              })}

            {openMenu === "upgrade" && me.level >= CASTLE_LEVELS.length && (
              <p className="text-xs text-muted-brown">Max level Heart Kingdom reached!</p>
            )}

            {openMenu === "log" && (
              <div className="space-y-1">
                {state.logs.slice(0, 8).map((l) => (
                  <p key={l.id} className="text-[10px] text-espresso bg-pure-white rounded-lg px-2 py-1 border border-sand/60">
                    <span className="font-mono text-[#C91670] mr-1">T{l.turn}</span>
                    {l.text}
                  </p>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================
          BOTTOM-CENTRE PRIMARY ACTIONS (LAUNCH ATTACK + END TURN)
          ======================================================== */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
        <button
          type="button"
          disabled={
            !canAct ||
            !canAfford(me.resources, ATTACK_OPTIONS[selectedAttack].cost) ||
            (selectedAttack === "heart" && me.heartCooldown > 0)
          }
          onClick={handleLaunchAttack}
          className="inline-flex items-center gap-2 rounded-full bg-[#C91670] px-6 py-3 text-xs sm:text-sm font-semibold text-pure-white shadow-[0_12px_28px_-10px_rgba(201,22,112,0.85)] transition hover:-translate-y-0.5 hover:bg-[#A6115B] disabled:opacity-45"
        >
          <Swords className="h-4 w-4" />
          <span>Launch {ATTACK_OPTIONS[selectedAttack].name.replace(" Attack", "")}</span>
        </button>

        <button
          type="button"
          disabled={!isMyTurn || state.winner !== null || busy}
          onClick={() => {
            setOpenMenu(null);
            void dispatch({ action: "end-turn" }, () => performEndTurn(state, state.activeSlot));
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-5 py-3 text-xs sm:text-sm font-semibold text-pure-white shadow-lg transition hover:bg-midnight disabled:opacity-45"
        >
          <span>End Turn</span>
          <ArrowRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            setSentNote(false);
            void dispatch({ action: "reset" }, () => ({
              state: createInitialCastlesState(p0.name, p1.name),
            }));
          }}
          aria-label="Restart"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-sand bg-pure-white/90 text-espresso shadow-xs hover:border-[#C91670]"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {/* Victory Overlay with Love Note */}
      {state.winner !== null && (
        <div className="absolute inset-0 z-40 bg-espresso/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border border-sand bg-warm-ivory p-6 text-center space-y-4 shadow-2xl">
            <Trophy className="mx-auto h-9 w-9 text-[#C91670]" />
            <h3 className="font-display text-2xl font-semibold text-espresso">
              {state.players[state.winner].name} Wins! 💕
            </h3>
            {state.victoryMessage && (
              <p className="rounded-2xl bg-[#F5D5E5]/70 border border-[#E98AB8] px-4 py-3 text-sm italic text-espresso">
                &ldquo;{state.victoryMessage}&rdquo;
              </p>
            )}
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
              Use the <strong>left Aim panel</strong> (or arrow keys) to tilt your cannon &amp; preview the dotted arc. Pick <strong>Attack, Defend, Repair, or Upgrade</strong> from the right menu — then press <strong>Launch</strong> and <strong>End Turn</strong>!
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
