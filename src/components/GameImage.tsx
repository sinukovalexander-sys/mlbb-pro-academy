"use client";

import { useState } from "react";
import { heroImageSrc, initialsFromName, itemImageSrc, ROLE_ICON } from "@/lib/assets";
import { cn } from "@/lib/utils";
import type { RoleId } from "@/data/types";

type Shape = "round" | "square";

interface BaseProps {
  name: string;
  src: string;
  size?: number;
  shape?: Shape;
  className?: string;
  selected?: boolean;
  role?: RoleId;
  alt?: string;
}

export function GameAvatar({
  name,
  src,
  size = 48,
  shape = "round",
  className,
  selected,
  role,
  alt,
}: BaseProps) {
  const [failed, setFailed] = useState(false);
  const initials = initialsFromName(name);

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden border bg-[#0B1220]",
        shape === "round" ? "rounded-full" : "rounded-xl",
        selected
          ? "border-amber-400/80 shadow-[0_0_14px_rgba(245,158,11,0.45)]"
          : "border-white/15",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {!failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt ?? name}
          width={size}
          height={size}
          className="h-full w-full object-cover"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="font-display text-[0.65em] font-bold tracking-wide text-amber-200/90">
          {initials}
        </span>
      )}
      {role ? (
        <span
          className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-white/20 bg-[#0E1628] text-[10px] shadow"
          aria-hidden
        >
          {ROLE_ICON[role]}
        </span>
      ) : null}
    </span>
  );
}

export function HeroAvatar({
  id,
  name,
  role,
  ...rest
}: Omit<BaseProps, "src"> & { id: string; role?: RoleId }) {
  return (
    <GameAvatar
      name={name}
      src={heroImageSrc(id)}
      role={role ?? undefined}
      {...rest}
    />
  );
}

export function ItemIcon({
  id,
  name,
  ...rest
}: Omit<BaseProps, "src" | "role"> & { id: string }) {
  return (
    <GameAvatar
      name={name}
      src={itemImageSrc(id)}
      shape="square"
      {...rest}
    />
  );
}
