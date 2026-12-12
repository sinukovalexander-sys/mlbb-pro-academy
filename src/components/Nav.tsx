"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Crosshair,
  FlaskConical,
  Home,
  Map,
  Swords,
  Radar,
} from "lucide-react";
import { useDevice } from "@/components/DeviceProvider";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "База", icon: Home },
  { href: "/academy", label: "Академия", icon: Map },
  { href: "/trainer", label: "Тренер", icon: Crosshair },
  { href: "/items", label: "Предметы", icon: FlaskConical },
  { href: "/draft", label: "Драфт", icon: Swords },
  { href: "/meta", label: "Мета", icon: Radar },
];

export function Nav() {
  const pathname = usePathname();
  const { isWide } = useDevice();

  return (
    <nav
      className={cn(
        "z-50 border-t border-white/10 bg-[#090D16]/95 backdrop-blur-md safe-bottom",
        isWide ? "sticky bottom-0" : "fixed inset-x-0 bottom-0",
      )}
      aria-label="Основная навигация"
    >
      <ul
        className={cn(
          "mx-auto flex items-stretch justify-between gap-0.5 px-1 py-1.5",
          isWide ? "max-w-4xl" : "max-w-2xl",
        )}
      >
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-[10px] font-semibold tracking-wide transition",
                  active
                    ? "text-amber-400"
                    : "text-slate-400 hover:text-slate-200",
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5",
                    active && "drop-shadow-[0_0_6px_#F59E0B]",
                  )}
                  strokeWidth={active ? 2.4 : 2}
                />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
