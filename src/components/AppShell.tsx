"use client";

import { Suspense, useCallback, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { DeviceProvider, useDevice } from "@/components/DeviceProvider";
import { FeedbackModal } from "@/components/FeedbackModal";
import { Nav } from "@/components/Nav";
import { AutoTutorialEngine } from "@/components/AutoTutorialEngine";
import { SiteTutorial, replayTutorial } from "@/components/SiteTutorial";
import { TabletSplash } from "@/components/TabletSplash";
import { PatchBadge } from "@/components/PatchBadge";
import { LicenseProvider, useLicense } from "@/components/license/LicenseProvider";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [splashDone, setSplashDone] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return sessionStorage.getItem("mlbb-splash-seen") === "1";
    } catch {
      return false;
    }
  });

  return (
    <DeviceProvider>
      <Suspense fallback={null}>
        <LicenseProvider>
          <TabletSplash onFinished={() => setSplashDone(true)} />
          <SiteTutorial splashDone={splashDone} />
          <AutoTutorialEngine splashDone={splashDone} />
          <ShellFrame>{children}</ShellFrame>
        </LicenseProvider>
      </Suspense>
    </DeviceProvider>
  );
}

function goHome(router: ReturnType<typeof useRouter>) {
  try {
    window.dispatchEvent(new Event("wild-goose-go-home"));
  } catch {
    /* ignore */
  }
  router.push("/");
}

function ShellFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { label, cycleOverride, isWide, mode } = useDevice();
  const { master, licensed, remainingSeconds, plan } = useLicense();
  const onAdmin = pathname.startsWith("/admin");
  const onHome = pathname === "/";
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const homeClick = useCallback(() => {
    goHome(router);
  }, [router]);

  const trialMins =
    plan === "trial" && typeof remainingSeconds === "number"
      ? Math.max(0, Math.ceil(remainingSeconds / 60))
      : null;

  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 -z-10 land-of-dawn" aria-hidden />
      <div
        className={cn(
          "tablet-frame relative mx-auto flex w-full flex-1 flex-col overflow-x-hidden",
          isWide ? "max-w-6xl px-3 py-3 sm:px-4" : "max-w-none",
        )}
      >
        <div
          className={cn(
            "relative flex min-h-full flex-1 flex-col overflow-x-hidden",
            isWide &&
              "rounded-[1.35rem] border border-amber-400/25 bg-[#090D16]/75 shadow-[0_0_0_1px_rgba(59,130,246,0.2),0_0_40px_rgba(245,158,11,0.12),inset_0_0_60px_rgba(15,23,42,0.5)]",
          )}
        >
          {isWide ? <div className="tablet-edge-glow pointer-events-none absolute inset-0 rounded-[1.35rem]" /> : null}
          <header className="site-header-sticky relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-2 sm:px-4">
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={homeClick}
                className="tap-target flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-transparent transition hover:border-amber-400/30 hover:bg-white/5"
                title="Домой"
                data-help="Логотип — на базу, закрывает модалки"
                data-tutorial="nav-logo-home"
                aria-label="Домой"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/branding/goose-emblem.svg"
                  alt=""
                  width={28}
                  height={28}
                  className="h-7 w-7 drop-shadow-[0_0_8px_rgba(34,211,238,0.45)]"
                />
              </button>
              <button
                type="button"
                onClick={homeClick}
                className={cn(
                  "tap-target inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-bold transition sm:px-3 sm:text-xs",
                  onHome
                    ? "border-amber-400/50 bg-amber-400/15 text-amber-100"
                    : "border-white/10 bg-white/5 text-slate-200 hover:border-amber-400/40 hover:text-amber-100",
                )}
                data-help="Кнопка Домой — всегда доступна"
                data-tutorial="nav-home-header"
              >
                <span aria-hidden>🏠</span>
                <span className="hidden xs:inline sm:inline">Домой</span>
              </button>
              <p className="hidden min-w-0 truncate font-display text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-400/95 sm:block sm:text-[11px] sm:tracking-[0.14em] md:max-w-[14rem] lg:max-w-none">
                АКАДЕМИЯ ДИКОГО ГУСЯ
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
              <div className="hidden max-w-[14rem] lg:block">
                <PatchBadge className="truncate" />
              </div>
              <Link
                href="/live"
                data-tutorial="live-coach-cta"
                data-help="Второй экран: голосовой тренер в матче"
                className="inline-flex min-h-11 items-center rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-2.5 text-[11px] font-bold text-cyan-100 transition hover:border-cyan-400/60 sm:px-3 sm:text-xs"
              >
                <span className="sm:hidden">📡</span>
                <span className="hidden sm:inline">📡 Live-экран</span>
              </Link>
              {trialMins !== null && licensed && !master ? (
                <span className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-2.5 py-2 text-[11px] font-semibold text-amber-200">
                  ⏱️ Пробный доступ: осталось {trialMins} мин
                </span>
              ) : null}
              {master ? (
                <Link
                  href="/admin"
                  data-admin-panel
                  data-help="Админ-панель мастера"
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-lg px-3 text-[12px] font-bold transition",
                    onAdmin
                      ? "border border-amber-400/60 bg-amber-400/25 text-amber-50"
                      : "border border-amber-400/50 bg-amber-400/20 text-amber-50 shadow-[0_0_18px_rgba(245,158,11,0.25)] hover:bg-amber-400/30",
                  )}
                >
                  👑 Админ
                </Link>
              ) : null}
              {!onAdmin ? (
                <button
                  type="button"
                  data-help="Форма идей и багов для гостей"
                  data-tutorial="feedback-button"
                  onClick={() => setFeedbackOpen(true)}
                  className="min-h-11 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-2.5 text-[11px] font-semibold text-cyan-100 transition hover:border-cyan-400/50"
                  title="Идеи и баги"
                >
                  <span className="sm:hidden">💡</span>
                  <span className="hidden sm:inline">💡 Идеи и баги</span>
                </button>
              ) : null}
              {!onAdmin ? (
                <button
                  type="button"
                  data-tutorial="guide-button"
                  data-help="Повторить обучение по кнопкам"
                  onClick={() => replayTutorial()}
                  className="min-h-11 rounded-lg border border-white/10 bg-white/5 px-2.5 text-[11px] font-semibold text-slate-200 transition hover:border-amber-400/40 hover:text-amber-100"
                  title="Повторить обучение"
                >
                  ❓ Гид
                </button>
              ) : null}
              <button
                type="button"
                data-tutorial="device-indicator"
                data-help="Переключить раскладку телефон/планшет/ПК"
                onClick={cycleOverride}
                className="min-h-11 shrink-0 rounded-lg border border-white/10 bg-white/5 px-2.5 text-[11px] font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:text-cyan-100 sm:px-3 sm:text-xs"
                title="Сменить режим отображения"
              >
                {mode === "phone" ? "📱" : mode === "tablet" ? "📲" : "💻"}
                <span className="ml-1 hidden sm:inline">{label.replace(/^[^:]+:\s*/, "")}</span>
              </button>
            </div>
          </header>
          {master && onHome ? (
            <div className="relative z-20 border-b border-amber-400/25 bg-amber-400/10 px-3 py-2 sm:px-4">
              <Link
                href="/admin"
                className="flex min-h-11 items-center justify-between gap-3 rounded-lg px-1 text-sm font-semibold text-amber-50"
              >
                <span>👑 Master · открыть создание ссылок и live-статистику</span>
                <span className="shrink-0 text-amber-200">→ /admin</span>
              </Link>
            </div>
          ) : null}
          <div className="relative z-10 flex-1 overflow-x-hidden">{children}</div>
          {!onAdmin ? <Nav /> : null}
        </div>
      </div>
      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </div>
  );
}

/** Wide 2-column layout for academy / items tactical screens. */
export function TacticalLayout({
  left,
  right,
}: {
  left: React.ReactNode;
  right: React.ReactNode;
}) {
  const { isWide } = useDevice();
  if (!isWide) {
    return (
      <div className="phone-stack space-y-5">
        {left}
        {right}
      </div>
    );
  }
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)]">
      <div className="space-y-5 min-w-0">{left}</div>
      <aside className="space-y-5 lg:sticky lg:top-4 lg:self-start min-w-0">{right}</aside>
    </div>
  );
}
