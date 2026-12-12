"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import type { ChipPosition, MapPoint } from "@/data/types";
import { MAP_ZONES } from "@/data/mapZones";
import { cn } from "@/lib/utils";

/** MLBB Land of Dawn isometric photo — never League of Legends / Summoner's Rift. */
const MAP_SRC = "/images/map/land_of_dawn.jpg";

interface Props {
  chips?: ChipPosition[];
  highlightIds?: string[];
  wrongIds?: string[];
  interactive?: boolean;
  onZoneClick?: (zone: MapPoint) => void;
  className?: string;
}

/** Ultra-fallback only if photo missing — still reads as Land of Dawn diamond. */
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
      </defs>
      <rect width="100" height="100" fill="url(#terrain)" />
      <path
        d="M 2 72 Q 28 58 50 50 Q 72 42 98 28"
        fill="none"
        stroke="url(#riverFill)"
        strokeWidth="11"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M 14 90 L 28 38 L 38 22"
        fill="none"
        stroke="#a8a29e"
        strokeWidth="3"
        opacity="0.45"
      />
      <path
        d="M 18 86 L 82 14"
        fill="none"
        stroke="#d6d3d1"
        strokeWidth="3.2"
        opacity="0.4"
      />
      <path
        d="M 36 96 L 88 42 L 94 28"
        fill="none"
        stroke="#a8a29e"
        strokeWidth="3"
        opacity="0.45"
      />
      <circle cx="12" cy="88" r="8" fill="#1e3a8a" opacity="0.85" />
      <circle cx="88" cy="12" r="8" fill="#7f1d1d" opacity="0.85" />
      <ellipse
        cx="58"
        cy="36"
        rx="5"
        ry="3.5"
        fill="#064e3b"
        stroke="#34d399"
        strokeWidth="0.6"
      />
      <ellipse
        cx="42"
        cy="64"
        rx="5"
        ry="3.5"
        fill="#4c1d95"
        stroke="#c4b5fd"
        strokeWidth="0.6"
      />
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
        "relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-[#050d14] shadow-[inset_0_0_80px_rgba(6,78,59,0.25)]",
        className,
      )}
    >
      {!mapFailed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={MAP_SRC}
          alt="Земля Рассвета — тактическая карта Mobile Legends"
          className="absolute inset-0 h-full w-full object-cover object-center"
          onError={() => setMapFailed(true)}
        />
      ) : (
        <MapIllustrationFallback />
      )}

      {/* Soft vignette — keep map readable, don't flatten the forest */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_42%,rgba(0,0,0,0.45)_100%)]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/30" />

      <svg
        viewBox="0 0 100 100"
        className="relative z-10 h-auto w-full touch-manipulation"
        role="img"
        aria-label="Тактические зоны Земли Рассвета"
      >
        {MAP_ZONES.map((zone) => {
          const hi = highlightIds.includes(zone.id);
          const wrong = wrongIds.includes(zone.id);
          const showAlways =
            zone.kind === "turtle" ||
            zone.kind === "lord" ||
            zone.kind === "buff" ||
            zone.kind === "lane" ||
            zone.kind === "base";
          if (!hi && !wrong && !showAlways && !interactive) return null;

          const r =
            zone.kind === "bush"
              ? 2
              : zone.kind === "tower"
                ? 1.5
                : zone.kind === "buff"
                  ? 2.1
                  : zone.kind === "lane"
                    ? 2.4
                    : zone.kind === "base"
                      ? 3
                      : 2.2;
          const fill =
            zone.kind === "bush"
              ? "#14532D"
              : zone.kind === "tower"
                ? "#94A3B8"
                : zone.kind === "buff"
                  ? zone.id.includes("blue") || zone.id.includes("Blue")
                    ? "#2563EB"
                    : "#DC2626"
                  : zone.kind === "turtle"
                    ? "#059669"
                    : zone.kind === "lord"
                      ? "#7C3AED"
                      : zone.kind === "lane"
                        ? "#F8FAFC"
                        : zone.kind === "base"
                          ? zone.id.includes("blue")
                            ? "#3B82F6"
                            : "#EF4444"
                          : "#334155";

          const label =
            zone.kind === "lane"
              ? zone.id === "lane_exp"
                ? "ОПЫТ"
                : zone.id === "lane_gold"
                  ? "ЗОЛОТО"
                  : "МИД"
              : zone.kind === "turtle"
                ? "ЧЕРЕПАХА"
                : zone.kind === "lord"
                  ? "ЛОРД"
                  : zone.kind === "buff"
                    ? zone.label.split(" ")[0]
                    : null;

          return (
            <g key={zone.id} opacity={hi || wrong ? 1 : showAlways ? 0.85 : 0.5}>
              <circle
                cx={zone.x}
                cy={zone.y}
                r={hi || wrong ? r + 1.1 : r}
                fill={hi ? "#22C55E" : wrong ? "#EF4444" : fill}
                opacity={hi || wrong ? 0.92 : zone.kind === "lane" ? 0.2 : 0.45}
                stroke={
                  hi
                    ? "#86EFAC"
                    : wrong
                      ? "#FCA5A5"
                      : "rgba(255,255,255,0.45)"
                }
                strokeWidth={hi || wrong ? 0.55 : 0.28}
                className={interactive ? "cursor-pointer" : undefined}
                onClick={() => interactive && onZoneClick?.(zone)}
              />
              {label && (
                <text
                  x={zone.x}
                  y={zone.y - r - 1.4}
                  textAnchor="middle"
                  fontSize={zone.kind === "lane" ? "2.6" : "2.1"}
                  fontWeight="700"
                  fill="#F8FAFC"
                  stroke="#0B1220"
                  strokeWidth="0.45"
                  paintOrder="stroke"
                  className="pointer-events-none select-none"
                  opacity={0.95}
                >
                  {label}
                </text>
              )}
              {interactive && (
                <circle
                  cx={zone.x}
                  cy={zone.y}
                  r={4.2}
                  fill="transparent"
                  className="cursor-pointer"
                  onClick={() => onZoneClick?.(zone)}
                />
              )}
            </g>
          );
        })}

        {chips.map((chip) => (
          <motion.g key={chip.id} initial={false}>
            <motion.circle
              cx={chip.x}
              cy={chip.y}
              r={2.9}
              fill={
                chip.team === "you"
                  ? "#F59E0B"
                  : chip.team === "ally"
                    ? "#3B82F6"
                    : "#EF4444"
              }
              stroke="#fff"
              strokeWidth={0.4}
              initial={false}
              animate={{ cx: chip.x, cy: chip.y }}
              transition={{ type: "spring", stiffness: 90, damping: 16 }}
            />
            <motion.text
              x={chip.x}
              y={chip.y + 5.4}
              textAnchor="middle"
              fontSize="2.35"
              fontWeight="700"
              fill="#F8FAFC"
              stroke="#0B1220"
              strokeWidth="0.45"
              paintOrder="stroke"
              initial={false}
              animate={{ x: chip.x, y: chip.y + 5.4 }}
              transition={{ type: "spring", stiffness: 90, damping: 16 }}
            >
              {chip.label}
            </motion.text>
          </motion.g>
        ))}
      </svg>
      <div className="pointer-events-none absolute left-2 top-2 z-20 rounded bg-black/50 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-200/90">
        MLBB · Земля Рассвета · Опыт / Мид / Золото
      </div>
    </div>
  );
}
