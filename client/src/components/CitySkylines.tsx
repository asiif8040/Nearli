"use client";

import React from "react";
import { motion } from "framer-motion";

export type CityKey =
  | "mumbai"
  | "london"
  | "new-york"
  | "tokyo"
  | "san-francisco"
  | "berlin";

function CloudLayer({
  side,
  reducedMotion,
}: {
  side: "left" | "right";
  reducedMotion: boolean;
}) {
  const drift = side === "left" ? [0, 10, 0] : [0, -10, 0];
  return (
    <motion.g
      animate={reducedMotion ? undefined : { x: drift }}
      transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
    >
      <ellipse
        cx={side === "left" ? 68 : 210}
        cy="34"
        rx="28"
        ry="8.5"
        fill="#E9DED2"
        opacity="0.72"
      />
      <ellipse
        cx={side === "left" ? 86 : 194}
        cy="31"
        rx="18"
        ry="6"
        fill="#FFFFFF"
        opacity="0.58"
      />
      <ellipse
        cx={side === "left" ? 196 : 84}
        cy="26"
        rx="20"
        ry="6.5"
        fill="#E9DED2"
        opacity="0.58"
      />
    </motion.g>
  );
}

function WindowGrid({
  coords,
  accentEvery = 5,
}: {
  coords: Array<[number, number]>;
  accentEvery?: number;
}) {
  return (
    <>
      {coords.map(([x, y], i) => (
        <rect
          key={`${x}-${y}-${i}`}
          x={x}
          y={y}
          width="4.5"
          height="6.5"
          rx="1"
          fill={i % accentEvery === 0 ? "#F5D5E5" : "#FFFBF5"}
          opacity={i % 3 === 0 ? 0.95 : 0.72}
        />
      ))}
    </>
  );
}

function BasePromenade() {
  return (
    <>
      <rect x="0" y="152" width="300" height="3.5" rx="1.75" fill="#AA9788" />
      <path d="M0 155.5 H300 V174 H0 Z" fill="#E9DED2" opacity="0.55" />
      {/* Subtle waterfront / ground shadow lines */}
      <line x1="16" y1="162" x2="96" y2="162" stroke="#D8C5B3" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="138" y1="165" x2="254" y2="165" stroke="#D8C5B3" strokeWidth="1.2" strokeLinecap="round" />
    </>
  );
}

export function CitySkylineSvg({
  city,
  side,
  reducedMotion,
}: {
  city: CityKey;
  side: "left" | "right";
  reducedMotion: boolean;
}) {
  if (city === "mumbai") {
    return (
      <svg viewBox="0 0 300 176" fill="none" className="w-full h-auto overflow-visible" aria-hidden="true">
        {/* Warm afternoon sun disc */}
        <circle cx="72" cy="54" r="24" fill="#F5D5E5" opacity="0.45" />
        <circle cx="72" cy="54" r="14" fill="#E98AB8" opacity="0.22" />
        <CloudLayer side={side} reducedMotion={reducedMotion} />
        <BasePromenade />

        {/* Distant Marine Drive towers */}
        <rect x="14" y="84" width="30" height="68" rx="2" fill="#E9DED2" />
        <rect x="92" y="70" width="34" height="82" rx="2" fill="#E9DED2" />
        <rect x="218" y="78" width="36" height="74" rx="2" fill="#E9DED2" />

        {/* Art Deco stepped tower */}
        <rect x="34" y="64" width="38" height="88" rx="2" fill="#D8C5B3" />
        <rect x="42" y="52" width="22" height="12" rx="1.5" fill="#C9B3A0" />
        <rect x="51" y="38" width="4" height="14" fill="#AA9788" />

        {/* Taj-inspired grand dome & corner cupolas */}
        <rect x="128" y="86" width="66" height="66" rx="2" fill="#D8C5B3" />
        <rect x="132" y="80" width="58" height="6" rx="1" fill="#C9B3A0" />
        <path d="M142 80 C142 50, 180 50, 180 80 Z" fill="#C9B3A0" />
        <path d="M161 42 L162.8 54 H159.2 Z" fill="#C91670" />
        <circle cx="161" cy="41" r="2.2" fill="#C91670" />
        <path d="M133 80 C133 70, 143 70, 143 80 Z" fill="#AA9788" />
        <path d="M179 80 C179 70, 189 70, 189 80 Z" fill="#AA9788" />

        {/* Gateway of India-inspired ceremonial arch */}
        <rect x="200" y="96" width="54" height="56" rx="2" fill="#C9B3A0" />
        <rect x="206" y="84" width="10" height="12" rx="1" fill="#AA9788" />
        <rect x="238" y="84" width="10" height="12" rx="1" fill="#AA9788" />
        <path d="M214 152 V120 C214 106, 240 106, 240 120 V152 Z" fill="#756356" opacity="0.42" />

        {/* Waterfront edge buildings meeting center */}
        <rect x="258" y="102" width="30" height="50" rx="2" fill="#AA9788" />
        <rect x="288" y="114" width="12" height="38" rx="1.5" fill="#D8C5B3" />

        {/* Palm silhouette */}
        <path d="M104 152 Q106 132 102 118" stroke="#756356" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M102 118 Q92 112 87 118 M102 118 Q112 111 117 117 M102 118 Q95 123 90 127" stroke="#AA9788" strokeWidth="1.6" strokeLinecap="round" />

        <WindowGrid
          coords={[
            [42, 74], [54, 74], [42, 90], [54, 90], [42, 106], [54, 106],
            [138, 98], [150, 98], [166, 98], [178, 98],
            [138, 114], [150, 114], [166, 114], [178, 114],
            [207, 106], [241, 106],
            [266, 114], [276, 114], [266, 128],
          ]}
        />
      </svg>
    );
  }

  if (city === "london") {
    return (
      <svg viewBox="0 0 300 176" fill="none" className="w-full h-auto overflow-visible" aria-hidden="true">
        {/* Soft morning mist + London Eye delicate wheel */}
        <circle cx="210" cy="88" r="38" stroke="#D8C5B3" strokeWidth="1.6" strokeDasharray="3 4" opacity="0.7" />
        <circle cx="210" cy="88" r="28" stroke="#E9DED2" strokeWidth="1" opacity="0.8" />
        <line x1="210" y1="88" x2="196" y2="152" stroke="#C9B3A0" strokeWidth="1.5" />
        <line x1="210" y1="88" x2="224" y2="152" stroke="#C9B3A0" strokeWidth="1.5" />

        <CloudLayer side={side} reducedMotion={reducedMotion} />
        <BasePromenade />

        {/* Left-edge terrace buildings meeting center cleanly */}
        <rect x="0" y="114" width="14" height="38" rx="1.5" fill="#D8C5B3" />
        <rect x="14" y="96" width="32" height="56" rx="2" fill="#C9B3A0" />

        {/* Elizabeth Tower (Big Ben) */}
        <rect x="56" y="48" width="28" height="104" rx="2" fill="#AA9788" />
        <rect x="53" y="44" width="34" height="6" rx="1" fill="#756356" />
        <path d="M56 44 L70 16 L84 44 Z" fill="#756356" />
        <circle cx="70" cy="64" r="7.5" fill="#F7F3ED" />
        <circle cx="70" cy="64" r="5" stroke="#AA9788" strokeWidth="1" />
        <circle cx="70" cy="64" r="2" fill="#C91670" />

        {/* St. Paul's-inspired dome */}
        <rect x="96" y="96" width="54" height="56" rx="2" fill="#D8C5B3" />
        <path d="M105 96 C105 68, 141 68, 141 96 Z" fill="#C9B3A0" />
        <rect x="121" y="64" width="4" height="10" fill="#AA9788" />

        {/* Gabled Georgian townhouses */}
        <path d="M162 152 V92 L182 74 L202 92 V152 Z" fill="#C9B3A0" />
        <rect x="210" y="70" width="34" height="82" rx="2" fill="#AA9788" />
        <rect x="250" y="92" width="32" height="60" rx="2" fill="#D8C5B3" />

        <WindowGrid
          coords={[
            [22, 108], [34, 108], [22, 124], [34, 124],
            [63, 82], [73, 82], [63, 98], [73, 98], [63, 114],
            [106, 108], [120, 108], [134, 108], [106, 124], [134, 124],
            [172, 98], [186, 98], [172, 114], [186, 114],
            [218, 82], [230, 82], [218, 98], [230, 98], [218, 114],
            [258, 104], [270, 104], [258, 120],
          ]}
        />
      </svg>
    );
  }

  if (city === "new-york") {
    return (
      <svg viewBox="0 0 300 176" fill="none" className="w-full h-auto overflow-visible" aria-hidden="true">
        <CloudLayer side={side} reducedMotion={reducedMotion} />
        <BasePromenade />
        <rect x="18" y="88" width="32" height="64" rx="2" fill="#E9DED2" />
        <rect x="54" y="68" width="36" height="84" rx="2" fill="#D8C5B3" />
        {/* Empire State stepped silhouette */}
        <rect x="102" y="56" width="44" height="96" rx="2" fill="#AA9788" />
        <rect x="112" y="40" width="24" height="16" rx="1.5" fill="#C9B3A0" />
        <rect x="122" y="20" width="4" height="20" fill="#C91670" />
        {/* Brownstones & waterfront */}
        <rect x="154" y="84" width="36" height="68" rx="2" fill="#D8C5B3" />
        <rect x="196" y="62" width="38" height="90" rx="2" fill="#C9B3A0" />
        <rect x="240" y="96" width="36" height="56" rx="2" fill="#D8C5B3" />
        <rect x="278" y="112" width="22" height="40" rx="1.5" fill="#AA9788" />
        <WindowGrid
          coords={[
            [64, 80], [76, 80], [64, 96], [76, 96],
            [112, 68], [124, 68], [136, 68], [112, 84], [124, 84], [136, 84],
            [164, 96], [176, 96], [206, 74], [218, 74], [206, 90], [218, 90],
            [250, 108], [262, 108], [284, 122],
          ]}
        />
      </svg>
    );
  }

  if (city === "tokyo") {
    return (
      <svg viewBox="0 0 300 176" fill="none" className="w-full h-auto overflow-visible" aria-hidden="true">
        <circle cx="222" cy="54" r="20" fill="#F5D5E5" opacity="0.55" />
        <CloudLayer side={side} reducedMotion={reducedMotion} />
        <BasePromenade />
        <rect x="0" y="112" width="22" height="40" rx="1.5" fill="#D8C5B3" />
        <rect x="26" y="84" width="36" height="68" rx="2" fill="#C9B3A0" />
        {/* Tokyo Tower lattice silhouette */}
        <path d="M84 152 L98 46 H106 L120 152 Z" fill="#C9B3A0" />
        <rect x="92" y="92" width="20" height="6" rx="1" fill="#C91670" />
        <rect x="100" y="24" width="4" height="22" fill="#C91670" />
        {/* Pagoda & modern towers */}
        <rect x="136" y="82" width="36" height="70" rx="2" fill="#AA9788" />
        <path d="M130 84 L154 70 L178 84 Z" fill="#756356" />
        <rect x="184" y="64" width="42" height="88" rx="2" fill="#D8C5B3" />
        <rect x="234" y="88" width="40" height="64" rx="2" fill="#C9B3A0" />
        <WindowGrid
          coords={[
            [34, 96], [46, 96], [34, 112], [46, 112],
            [146, 96], [158, 96], [146, 112], [158, 112],
            [194, 76], [208, 76], [194, 92], [208, 92], [194, 108],
            [244, 100], [258, 100], [244, 116],
          ]}
        />
      </svg>
    );
  }

  if (city === "san-francisco") {
    return (
      <svg viewBox="0 0 300 176" fill="none" className="w-full h-auto overflow-visible" aria-hidden="true">
        <CloudLayer side={side} reducedMotion={reducedMotion} />
        <BasePromenade />
        {/* Golden Gate inspired towers & cables */}
        <rect x="44" y="48" width="7" height="104" fill="#C91670" opacity="0.72" />
        <rect x="116" y="56" width="7" height="96" fill="#C91670" opacity="0.72" />
        <path d="M12 114 Q47 92 82 116 Q119 92 154 114" stroke="#AA9788" strokeWidth="1.6" fill="none" />
        {/* Transamerica pyramid */}
        <path d="M154 152 L174 38 L194 152 Z" fill="#C9B3A0" />
        {/* Painted ladies rowhouses */}
        <path d="M204 152 V96 L220 80 L236 96 V152 Z" fill="#D8C5B3" />
        <path d="M240 152 V90 L256 74 L272 90 V152 Z" fill="#AA9788" />
        <rect x="276" y="110" width="24" height="42" rx="1.5" fill="#D8C5B3" />
        <WindowGrid
          coords={[
            [171, 88], [171, 106], [171, 124],
            [213, 104], [223, 104], [213, 120],
            [249, 98], [259, 98], [249, 114],
            [284, 120],
          ]}
        />
      </svg>
    );
  }

  // Berlin
  return (
    <svg viewBox="0 0 300 176" fill="none" className="w-full h-auto overflow-visible" aria-hidden="true">
      <CloudLayer side={side} reducedMotion={reducedMotion} />
      <BasePromenade />
      <rect x="0" y="112" width="18" height="40" rx="1.5" fill="#D8C5B3" />
      <rect x="24" y="84" width="38" height="68" rx="2" fill="#C9B3A0" />
      {/* Fernsehturm TV Tower */}
      <rect x="86" y="58" width="6" height="94" fill="#AA9788" />
      <circle cx="89" cy="54" r="11" fill="#D8C5B3" />
      <circle cx="89" cy="54" r="4" fill="#C91670" opacity="0.8" />
      <rect x="87.5" y="22" width="3" height="22" fill="#756356" />
      {/* Brandenburg-inspired colonnade */}
      <rect x="122" y="96" width="68" height="56" rx="2" fill="#D8C5B3" />
      <rect x="134" y="84" width="44" height="12" rx="1.5" fill="#C9B3A0" />
      <rect x="198" y="72" width="40" height="80" rx="2" fill="#AA9788" />
      <rect x="246" y="92" width="34" height="60" rx="2" fill="#D8C5B3" />
      <WindowGrid
        coords={[
          [32, 96], [46, 96], [32, 112], [46, 112],
          [134, 112], [148, 112], [162, 112], [174, 112],
          [208, 84], [222, 84], [208, 100], [222, 100],
          [254, 104], [266, 104],
        ]}
      />
    </svg>
  );
}
