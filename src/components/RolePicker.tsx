"use client";

import { ROLES } from "@/data/roles";
import type { RoleId } from "@/data/types";
import { cn } from "@/lib/utils";

interface Props {
  value: RoleId;
  onChange: (role: RoleId) => void;
  className?: string;
}

export function RolePicker({ value, onChange, className }: Props) {
  return (
    <div
      className={cn("flex flex-wrap gap-2", className)}
      role="tablist"
      aria-label="Выбор роли"
    >
      {ROLES.map((role) => {
        const active = value === role.id;
        return (
          <button
            key={role.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(role.id)}
            data-help={`Выбрать роль: ${role.name}`}
            className={cn(
              "tap-target min-h-11 rounded-xl border px-3 py-2 text-sm font-semibold transition",
              active
                ? "border-amber-400/70 bg-amber-400/15 text-amber-300 shadow-[0_0_18px_rgba(245,158,11,0.25)]"
                : "border-white/10 bg-white/5 text-slate-300 hover:border-blue-400/40 hover:text-white",
            )}
            style={active ? { boxShadow: `0 0 16px ${role.color}44` } : undefined}
          >
            {role.short}
          </button>
        );
      })}
    </div>
  );
}
