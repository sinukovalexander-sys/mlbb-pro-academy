"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BuildWithEmblemsCard } from "@/components/BuildWithEmblemsCard";
import { HeroAvatar, ItemIcon } from "@/components/GameImage";
import { HeroProTactics } from "@/components/HeroProTactics";
import { getHero } from "@/data/heroes";
import type { HeroDef, ItemDef, RoleId } from "@/data/types";
import { ROLES } from "@/data/roles";
import { cn } from "@/lib/utils";

interface HeroModalProps {
  hero: HeroDef | null;
  onClose: () => void;
}

interface ItemModalProps {
  item: ItemDef | null;
  onClose: () => void;
}

function ModalShell({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const onHome = () => onClose();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    window.addEventListener("wild-goose-go-home", onHome);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wild-goose-go-home", onHome);
    };
  }, [open, onClose]);

  // Portal above AppShell stacking (children z-10 < Nav z-50 + backdrop-blur),
  // otherwise Nav fog covers the lower half of the card on phone + tablet.
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[120] flex items-end justify-center bg-black/75 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-center sm:pb-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal
            className="relative max-h-[min(88vh,calc(100dvh-5.5rem))] w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-amber-400/25 bg-[#0B1220]/96 p-5 shadow-[0_0_40px_rgba(59,130,246,0.25)]"
            initial={{ y: 40, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:text-white"
              aria-label="Закрыть"
            >
              <X className="h-5 w-5" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

export function HeroDetailModal({ hero, onClose }: HeroModalProps) {
  return (
    <ModalShell open={!!hero} onClose={onClose}>
      {hero ? (
        <div className="space-y-4 pr-8">
          <div className="flex items-center gap-4">
            <HeroAvatar
              id={hero.id}
              name={hero.name}
              size={88}
              role={hero.roles[0]}
              selected
            />
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                {hero.name}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {hero.roles
                  .map((id: RoleId) => ROLES.find((r) => r.id === id)?.name)
                  .join(" · ")}
              </p>
            </div>
          </div>
          <StatBlock title="Контрит" tone="ok" text={hero.counters.join(" · ")} />
          <StatBlock
            title="Контрится"
            tone="bad"
            text={hero.counteredBy.join(" · ")}
          />
          <StatBlock title="Как играть vs контр" tone="blue" text={hero.vsCounter} />
          <StatBlock title="Совет коуча" tone="gold" text={hero.tip} />
          <BuildWithEmblemsCard heroId={hero.id} heroName={hero.name} compact />
          <HeroProTactics heroId={hero.id} />
        </div>
      ) : null}
    </ModalShell>
  );
}

export function ItemDetailModal({ item, onClose }: ItemModalProps) {
  return (
    <ModalShell open={!!item} onClose={onClose}>
      {item ? (
        <div className="space-y-4 pr-8">
          <div className="flex items-center gap-4">
            <ItemIcon id={item.id} name={item.name} size={96} selected />
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-bold text-white">
                {item.name}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {item.cost > 0 ? `${item.cost} зол.` : "Благословение / старт"}
                {item.enName ? ` · ${item.enName}` : ""}
              </p>
              <p className="mt-2 text-sm leading-snug text-amber-100/90">
                {item.statsText}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-center text-xs sm:grid-cols-4">
            <MiniStat label="ХП" value={item.hp} />
            <MiniStat label="Физ. деф" value={item.physDef} />
            <MiniStat label="Маг. деф" value={item.magDef} />
            <MiniStat label="Антихил %" value={item.antiheal} />
          </div>
          <StatBlock title="🎯 Для чего нужен" tone="blue" text={item.why} />
          <StatBlock title="⏰ Когда брать" tone="ok" text={item.when} />
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
              😈 Против каких героев мастхэв
            </p>
            <p className="mt-0.5 text-sm leading-relaxed text-slate-200">
              {item.againstNote}
            </p>
            {item.againstHeroIds?.length ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {item.againstHeroIds.map((hid) => (
                  <HeroMini key={hid} id={hid} />
                ))}
              </div>
            ) : null}
          </div>
          <StatBlock
            title="⚠️ Когда НЕ брать + чем заменить"
            tone="gold"
            text={item.whyNotAlt}
          />
        </div>
      ) : null}
    </ModalShell>
  );
}

function HeroMini({ id }: { id: string }) {
  const hero = getHero(id);
  const label = hero?.name ?? id;
  return (
    <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2 py-1">
      <HeroAvatar id={id} name={label} size={28} />
      <span className="text-xs text-slate-300">{label}</span>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 px-2 py-2">
      <p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
      <p className="font-display text-lg font-bold text-white">{value}</p>
    </div>
  );
}

function StatBlock({
  title,
  text,
  tone,
}: {
  title: string;
  text: string;
  tone: "ok" | "bad" | "blue" | "gold";
}) {
  const color = {
    ok: "text-emerald-300",
    bad: "text-rose-300",
    blue: "text-blue-300",
    gold: "text-amber-300",
  }[tone];
  return (
    <div>
      <p className={cn("text-[11px] font-bold uppercase tracking-wider", color)}>
        {title}
      </p>
      <p className="mt-0.5 text-sm leading-relaxed text-slate-200">{text}</p>
    </div>
  );
}
