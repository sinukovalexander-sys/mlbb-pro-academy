"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  FlaskConical,
  Home,
  Link2,
  Map,
  Swords,
} from "lucide-react";
import { useDevice } from "@/components/DeviceProvider";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "База", icon: Home, tutorial: "nav-home" },
  { href: "/academy", label: "Академия", icon: Map, tutorial: "nav-academy" },
  { href: "/duel", label: "1v1", icon: Bot, tutorial: "nav-duel" },
  { href: "/items", label: "Предметы", icon: FlaskConical, tutorial: "nav-items" },
  { href: "/draft", label: "Драфт", icon: Swords, tutorial: "nav-draft" },
  { href: "/synergies", label: "Связки", icon: Link2, tutorial: "nav-synergies" },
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
      data-tutorial="main-nav"
    >
      <ul
        className={cn(
          "mx-auto flex items-stretch justify-between gap-0.5 px-1 py-1.5",
          isWide ? "max-w-5xl" : "max-w-2xl",
        )}
      >
        {LINKS.map(({ href, label, icon: Icon, tutorial }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                data-tutorial={tutorial}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 text-[10px] font-semibold tracking-wide transition",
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
