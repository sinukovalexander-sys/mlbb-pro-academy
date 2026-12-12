"use client";

import { DeviceProvider, useDevice } from "@/components/DeviceProvider";
import { Nav } from "@/components/Nav";
import { TabletSplash } from "@/components/TabletSplash";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <DeviceProvider>
      <TabletSplash />
      <ShellFrame>{children}</ShellFrame>
    </DeviceProvider>
  );
}

function ShellFrame({ children }: { children: React.ReactNode }) {
  const { label, cycleOverride, isWide, mode } = useDevice();

  return (
    <div className="relative flex min-h-full flex-1 flex-col">
      <div className="pointer-events-none fixed inset-0 -z-10 land-of-dawn" aria-hidden />
      <div
        className={cn(
          "tablet-frame relative mx-auto flex w-full flex-1 flex-col",
          isWide ? "max-w-6xl px-3 py-3 sm:px-4" : "max-w-none",
        )}
      >
        <div
          className={cn(
            "relative flex min-h-full flex-1 flex-col",
            isWide &&
              "overflow-hidden rounded-[1.35rem] border border-amber-400/25 bg-[#090D16]/75 shadow-[0_0_0_1px_rgba(59,130,246,0.2),0_0_40px_rgba(245,158,11,0.12),inset_0_0_60px_rgba(15,23,42,0.5)]",
          )}
        >
          {isWide ? <div className="tablet-edge-glow pointer-events-none absolute inset-0 rounded-[1.35rem]" /> : null}
          <header className="relative z-20 flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2 sm:px-4">
            <div className="flex min-w-0 items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/branding/goose-emblem.svg"
                alt=""
                width={28}
                height={28}
                className="h-7 w-7 shrink-0 drop-shadow-[0_0_8px_rgba(34,211,238,0.45)]"
              />
              <p className="truncate font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-400/95 sm:text-[11px] sm:tracking-[0.16em]">
                Академия Дикий Гусь
              </p>
            </div>
            <button
              type="button"
              onClick={cycleOverride}
              className="min-h-11 shrink-0 rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:text-cyan-100"
              title="Сменить режим отображения"
            >
              {label}
              {mode !== "phone" ? (
                <span className="ml-1 text-[10px] text-slate-500">(тап)</span>
              ) : null}
            </button>
          </header>
          <div className="relative z-10 flex-1">{children}</div>
          <Nav />
        </div>
      </div>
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
      <div className="space-y-5">
        {left}
        {right}
      </div>
    );
  }
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)]">
      <div className="space-y-5">{left}</div>
      <aside className="space-y-5 lg:sticky lg:top-4 lg:self-start">{right}</aside>
    </div>
  );
}
