"use client";

import Link from "next/link";
import {
  Bot,
  Crosshair,
  FlaskConical,
  Link2,
  Map,
  Radar,
  Radio,
  Swords,
  UserRound,
  ChevronRight,
} from "lucide-react";
import { RoleHardCourse } from "@/components/RoleHardCourse";
import { PatchBadge } from "@/components/PatchBadge";

const SECTIONS = [
  {
    href: "/live",
    title: "📡 Включить Live-экран (Голосовой тренер в матче)",
    desc: "Второй экран: билд/макро/Full PRO, голос RU, синхрон по коду комнаты.",
    icon: Radio,
    accent: "text-cyan-300",
  },
  {
    href: "/cabinet",
    title: "Кабинет: ID и разбор матчей",
    desc: "Player ID + Zone ID, разбор скрина, аудит 50→100 звёзд.",
    icon: UserRound,
    accent: "text-amber-300",
  },
  {
    href: "/academy",
    title: "Академия ролей",
    desc: "Карта Земли Рассвета, тайминги, жёсткий коуч 0→100%.",
    icon: Map,
    accent: "text-amber-400",
  },
  {
    href: "/duel",
    title: "1 на 1 против Бота",
    desc: "Дуэль-симулятор: сценарии брони, урон, советы тренера в 1 клик.",
    icon: Bot,
    accent: "text-rose-400",
  },
  {
    href: "/synergies",
    title: "Связки",
    desc: "Top-10 связок 5v5, трио и полный состав под твой пик.",
    icon: Link2,
    accent: "text-violet-400",
  },
  {
    href: "/trainer",
    title: "Макро-тренер",
    desc: "15+ ситуационных кейсов: кликни зону — получи разбор.",
    icon: Crosshair,
    accent: "text-blue-400",
  },
  {
    href: "/items",
    title: "Предметы и контрбай",
    desc: "Угрозы врага, слоты, калькулятор выживаемости один на один.",
    icon: FlaskConical,
    accent: "text-emerald-400",
  },
  {
    href: "/draft",
    title: "Драфт и композиции",
    desc: "Контрпики, синергии, топ-композиции патча.",
    icon: Swords,
    accent: "text-rose-300",
  },
  {
    href: "/meta",
    title: "Мета и патч-радар",
    desc: "Тир-лист по ролям + бесплатный апдейт через парсер.",
    icon: Radar,
    accent: "text-cyan-400",
  },
];

export default function HomePage() {
  return (
    <main className="page-shell space-y-8">
      <header className="relative mb-2 overflow-hidden rounded-3xl border border-amber-400/20 bg-[#0B1220]/80 px-5 pb-8 pt-10 shadow-[0_0_40px_rgba(59,130,246,0.12)]">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(ellipse at 30% 20%, rgba(245,158,11,0.22), transparent 50%), radial-gradient(ellipse at 80% 60%, rgba(34,211,238,0.18), transparent 45%)",
          }}
        />
        <div className="pointer-events-none absolute inset-0 neon-grid opacity-30" />
        <div className="relative flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/branding/goose-emblem.svg"
            alt=""
            width={48}
            height={48}
            className="h-12 w-12 drop-shadow-[0_0_16px_rgba(245,158,11,0.45)]"
          />
          <p className="font-display text-sm font-semibold uppercase tracking-[0.22em] text-amber-400">
            АКАДЕМИЯ ДИКОГО ГУСЯ
          </p>
        </div>
        <h1 className="relative mt-3 font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
          Тактический планшет.
          <br />
          Pro MLBB.
        </h1>
        <p className="relative mt-3 max-w-md text-sm leading-relaxed text-slate-300">
          Земля Рассвета, макро-тесты, контрбай и драфт. Жёсткий коуч — что
          делать, почему, какая ошибка тебя убивает.
        </p>
        <div className="relative mt-4">
          <PatchBadge />
        </div>
        <div className="relative mt-6 flex flex-wrap gap-2">
          <Link
            href="/live"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-400/15 px-5 text-sm font-bold text-cyan-200 transition hover:bg-cyan-400/25"
          >
            📡 Включить Live-экран (Голосовой тренер в матче)
            <ChevronRight className="h-4 w-4" />
          </Link>
          <Link
            href="/academy"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-400/15 px-5 text-sm font-bold text-amber-300 transition hover:bg-amber-400/25"
          >
            Открыть академию
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <div data-tutorial="role-course">
        <RoleHardCourse />
      </div>

      <ul className="space-y-3">
        {SECTIONS.map(({ href, title, desc, icon: Icon, accent }) => (
          <li key={href}>
            <Link
              href={href}
              className="glass-card flex min-h-[4.5rem] items-center gap-4 p-4 transition hover:border-blue-400/30"
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 ${accent}`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-white">{title}</span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-400">
                  {desc}
                </span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-slate-500" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
