"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import type { ChipPosition, MapPoint } from "@/data/types";
import { MAP_ZONES } from "@/data/mapZones";
import { cn } from "@/lib/utils";

/** MLBB Land of Dawn only — never League of Legends / Summoner's Rift. */
const MAP_SRC = "/images/map/land_of_dawn.jpg";

interface Props {
  chips?: ChipPosition[];
  highlightIds?: string[];
  wrongIds?: string[];
  interactive?: boolean;
  onZoneClick?: (zone: MapPoint) => void;
  className?: string;
}

/** Detailed SVG fallback when photo map is missing — still reads as Land of Dawn. */
function MapIllustrationFallback() {
  return (
    <svg
      viewBox="0 0 100 100"
      className="absolute inset-0 h-full w-full"
      aria-hidden
    >
      <defs>
        <linearGradient id="terrain" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#0a1f14" />
          <stop offset="45%" stopColor="#0c1a12" />
          <stop offset="100%" stopColor="#1a0f10" />
        </linearGradient>
        <linearGradient id="riverFill" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#0e7490" />
          <stop offset="50%" stopColor="#155e75" />
          <stop offset="100%" stopColor="#0e7490" />
        </linearGradient>
        <radialGradient id="blueBase" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.85" />
        </radialGradient>
        <radialGradient id="redBase" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f87171" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0.85" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill="url(#terrain)" />
      {/* Jungle canopy texture */}
      <g opacity="0.35">
        {[
          [22, 28],
          [30, 42],
          [18, 55],
          [70, 58],
          [78, 42],
          [82, 70],
          [48, 22],
          [55, 78],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="7" fill="#14532d" />
        ))}
      </g>
      {/* River diagonal */}
      <path
        d="M 2 72 Q 28 58 50 50 Q 72 42 98 28"
        fill="none"
        stroke="url(#riverFill)"
        strokeWidth="11"
        strokeLinecap="round"
        opacity="0.95"
      />
      <path
        d="M 2 72 Q 28 58 50 50 Q 72 42 98 28"
        fill="none"
        stroke="#67e8f9"
        strokeWidth="1.2"
        opacity="0.45"
      />
      {/* Lanes (stone paths) */}
      <path
        d="M 14 90 L 28 38 L 38 22"
        fill="none"
        stroke="#a8a29e"
        strokeWidth="3.2"
        opacity="0.55"
      />
      <path
        d="M 18 86 L 82 14"
        fill="none"
        stroke="#d6d3d1"
        strokeWidth="3.4"
        opacity="0.5"
      />
      <path
        d="M 36 96 L 88 42 L 94 28"
        fill="none"
        stroke="#a8a29e"
        strokeWidth="3.2"
        opacity="0.55"
      />
      {/* Bases */}
      <circle cx="12" cy="88" r="9" fill="url(#blueBase)" />
      <circle cx="12" cy="88" r="3.5" fill="#e0f2fe" />
      <circle cx="88" cy="12" r="9" fill="url(#redBase)" />
      <circle cx="88" cy="12" r="3.5" fill="#fee2e2" />
      {/* Towers */}
      {[
        [22, 78, "#60a5fa"],
        [32, 62, "#60a5fa"],
        [42, 48, "#60a5fa"],
        [78, 22, "#f87171"],
        [68, 38, "#f87171"],
        [58, 52, "#f87171"],
        [28, 88, "#60a5fa"],
        [48, 72, "#60a5fa"],
        [72, 28, "#f87171"],
        [52, 28, "#60a5fa"],
        [72, 48, "#f87171"],
      ].map(([x, y, c], i) => (
        <g key={i}>
          <rect
            x={Number(x) - 1.1}
            y={Number(y) - 2.4}
            width="2.2"
            height="4.8"
            rx="0.4"
            fill={String(c)}
            opacity="0.9"
          />
        </g>
      ))}
      {/* Turtle / Lord pits */}
      <ellipse
        cx="58"
        cy="40"
        rx="6"
        ry="4.2"
        fill="#064e3b"
        stroke="#34d399"
        strokeWidth="0.7"
      />
      <ellipse
        cx="42"
        cy="60"
        rx="6"
        ry="4.2"
        fill="#4c1d95"
        stroke="#c4b5fd"
        strokeWidth="0.7"
      />
      {/* Buff rings */}
      <circle cx="28" cy="58" r="3.2" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="0.6" />
      <circle cx="38" cy="36" r="3.2" fill="#b91c1c" stroke="#fca5a5" strokeWidth="0.6" />
      <circle cx="72" cy="42" r="3.2" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="0.6" />
      <circle cx="62" cy="64" r="3.2" fill="#b91c1c" stroke="#fca5a5" strokeWidth="0.6" />
    </svg>
  );
}

export function TacticalMap({
  chips = [],
  highlightIds = [],
  wrongIds = [],
  interactive = false,
  onZoneClick,
  className,
}: Props) {
  const [mapFailed, setMapFailed] = useState(false);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-cyan-400/25 bg-[#071018] shadow-[inset_0_0_60px_rgba(59,130,246,0.12)]",
        className,
      )}
    >
      {!mapFailed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={MAP_SRC}
          alt="Земля Рассвета — тактическая карта"
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setMapFailed(true)}
        />
      ) : (
        <MapIllustrationFallback />
      )}

      {/* Soft vignette so chips stay readable */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/25 via-transparent to-black/35" />

      <svg
        viewBox="0 0 100 100"
        className="relative z-10 h-auto w-full touch-manipulation"
      >
        {MAP_ZONES.map((zone) => {
          const hi = highlightIds.includes(zone.id);
          const wrong = wrongIds.includes(zone.id);
          const r =
            zone.kind === "bush"
              ? 2.2
              : zone.kind === "tower"
                ? 1.6
                : zone.kind === "buff"
                  ? 2
                  : 1.8;
          const fill =
            zone.kind === "bush"
              ? "#14532D"
              : zone.kind === "tower"
                ? "#64748B"
                : zone.kind === "buff"
                  ? zone.id.includes("blue") || zone.id.includes("Blue")
                    ? "#2563EB"
                    : "#DC2626"
                  : zone.kind === "turtle"
                    ? "#059669"
                    : zone.kind === "lord"
                      ? "#7C3AED"
                      : "#334155";

          return (
            <g key={zone.id}>
              <circle
                cx={zone.x}
                cy={zone.y}
                r={hi || wrong ? r + 1.2 : r}
                fill={hi ? "#22C55E" : wrong ? "#EF4444" : fill}
                opacity={hi || wrong ? 0.95 : 0.55}
                stroke={
                  hi ? "#86EFAC" : wrong ? "#FCA5A5" : "rgba(255,255,255,0.35)"
                }
                strokeWidth={hi || wrong ? 0.6 : 0.25}
                className={interactive ? "cursor-pointer" : undefined}
                onClick={() => interactive && onZoneClick?.(zone)}
              />
              {(zone.kind === "turtle" ||
                zone.kind === "lord" ||
                zone.kind === "buff" ||
                hi ||
                wrong) && (
                <text
                  x={zone.x}
                  y={zone.y - r - 1.2}
                  textAnchor="middle"
                  fontSize="2.2"
                  fill="#F8FAFC"
                  stroke="#0B1220"
                  strokeWidth="0.35"
                  paintOrder="stroke"
                  className="pointer-events-none select-none"
                >
                  {zone.label.split(" ")[0]}
                </text>
              )}
              {interactive && (
                <circle
                  cx={zone.x}
                  cy={zone.y}
                  r={4}
                  fill="transparent"
                  className="cursor-pointer"
                  onClick={() => onZoneClick?.(zone)}
                />
              )}
            </g>
          );
        })}

        {chips.map((chip) => (
          <motion.g
            key={chip.id}
            initial={false}
            animate={{ x: 0, y: 0 }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
          >
            <motion.circle
              cx={chip.x}
              cy={chip.y}
              r={2.8}
              fill={
                chip.team === "you"
                  ? "#F59E0B"
                  : chip.team === "ally"
                    ? "#3B82F6"
                    : "#EF4444"
              }
              stroke="#fff"
              strokeWidth={0.35}
              initial={false}
              animate={{ cx: chip.x, cy: chip.y }}
              transition={{ type: "spring", stiffness: 90, damping: 16 }}
            />
            <motion.text
              x={chip.x}
              y={chip.y + 5.2}
              textAnchor="middle"
              fontSize="2.4"
              fontWeight="700"
              fill="#F8FAFC"
              stroke="#0B1220"
              strokeWidth="0.4"
              paintOrder="stroke"
              initial={false}
              animate={{ x: chip.x, y: chip.y + 5.2 }}
              transition={{ type: "spring", stiffness: 90, damping: 16 }}
            >
              {chip.label}
            </motion.text>
          </motion.g>
        ))}
      </svg>
      <div className="pointer-events-none absolute left-2 top-2 z-20 rounded bg-black/55 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
        MLBB · Земля Рассвета · Опыт / Мид / Золото
      </div>
    </div>
  );
}
