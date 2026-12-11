"use client";

import { motion } from "framer-motion";
import type { ChipPosition, MapPoint } from "@/data/types";
import { MAP_ZONES } from "@/data/mapZones";
import { cn } from "@/lib/utils";

interface Props {
  chips?: ChipPosition[];
  highlightIds?: string[];
  wrongIds?: string[];
  interactive?: boolean;
  onZoneClick?: (zone: MapPoint) => void;
  className?: string;
}

export function TacticalMap({
  chips = [],
  highlightIds = [],
  wrongIds = [],
  interactive = false,
  onZoneClick,
  className,
}: Props) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-[#0B1220] shadow-[inset_0_0_60px_rgba(59,130,246,0.12)]",
        className,
      )}
    >
      <svg viewBox="0 0 100 100" className="h-auto w-full touch-manipulation">
        <defs>
          <linearGradient id="mapGrad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#0B1A2E" />
            <stop offset="50%" stopColor="#0E1628" />
            <stop offset="100%" stopColor="#1A0F18" />
          </linearGradient>
          <pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse">
            <path
              d="M 5 0 L 0 0 0 5"
              fill="none"
              stroke="rgba(59,130,246,0.08)"
              strokeWidth="0.2"
            />
          </pattern>
        </defs>

        <rect width="100" height="100" fill="url(#mapGrad)" />
        <rect width="100" height="100" fill="url(#grid)" />

        {/* River diagonal */}
        <path
          d="M 5 70 Q 35 55 50 50 Q 65 45 95 30"
          fill="none"
          stroke="#1E3A5F"
          strokeWidth="7"
          opacity="0.85"
        />
        <path
          d="M 5 70 Q 35 55 50 50 Q 65 45 95 30"
          fill="none"
          stroke="#3B82F6"
          strokeWidth="1.2"
          opacity="0.35"
        />

        {/* Lanes */}
        <path d="M 10 90 L 25 35" stroke="#F59E0B" strokeWidth="0.6" opacity="0.35" />
        <path d="M 20 85 L 80 15" stroke="#3B82F6" strokeWidth="0.6" opacity="0.4" />
        <path d="M 35 95 L 90 40" stroke="#EAB308" strokeWidth="0.6" opacity="0.35" />

        {/* Bases */}
        <circle cx="12" cy="88" r="6" fill="#1D4ED8" opacity="0.5" />
        <circle cx="12" cy="88" r="6" fill="none" stroke="#60A5FA" strokeWidth="0.5" />
        <circle cx="88" cy="12" r="6" fill="#7F1D1D" opacity="0.5" />
        <circle cx="88" cy="12" r="6" fill="none" stroke="#F87171" strokeWidth="0.5" />

        {/* Pits */}
        <ellipse
          cx="58"
          cy="42"
          rx="5"
          ry="3.5"
          fill="#064E3B"
          stroke="#34D399"
          strokeWidth="0.4"
          opacity="0.8"
        />
        <ellipse
          cx="42"
          cy="58"
          rx="5"
          ry="3.5"
          fill="#4C1D95"
          stroke="#A78BFA"
          strokeWidth="0.4"
          opacity="0.8"
        />

        {/* Route arrows hint */}
        <path
          d="M 30 70 L 48 55"
          stroke="#F59E0B"
          strokeWidth="0.5"
          markerEnd="url(#arrow)"
          opacity="0.5"
          strokeDasharray="1.5 1"
        />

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
                opacity={hi || wrong ? 0.95 : 0.75}
                stroke={hi ? "#86EFAC" : wrong ? "#FCA5A5" : "rgba(255,255,255,0.25)"}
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
                  fill="#E2E8F0"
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
              initial={false}
              animate={{ x: chip.x, y: chip.y + 5.2 }}
              transition={{ type: "spring", stiffness: 90, damping: 16 }}
            >
              {chip.label}
            </motion.text>
          </motion.g>
        ))}
      </svg>
      <div className="pointer-events-none absolute left-2 top-2 rounded bg-black/50 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
        Земля Рассвета · M-серия
      </div>
    </div>
  );
}
