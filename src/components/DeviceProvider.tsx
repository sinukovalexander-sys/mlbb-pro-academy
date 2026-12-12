"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type DeviceKind = "desktop" | "tablet" | "phone";

type DeviceContextValue = {
  detected: DeviceKind;
  override: DeviceKind | null;
  mode: DeviceKind;
  label: string;
  setOverride: (v: DeviceKind | null) => void;
  cycleOverride: () => void;
  isWide: boolean;
};

const STORAGE_KEY = "mlbb-device-override";

const LABELS: Record<DeviceKind, string> = {
  desktop: "💻 Режим: Компьютер",
  tablet: "📲 Режим: Планшет",
  phone: "📱 Режим: Телефон",
};

const DeviceContext = createContext<DeviceContextValue | null>(null);

function detectDevice(): DeviceKind {
  if (typeof window === "undefined") return "phone";
  const w = window.innerWidth;
  const coarse =
    window.matchMedia?.("(pointer: coarse)").matches ||
    navigator.maxTouchPoints > 1;
  if (w < 768) return "phone";
  if (w < 1100 || (coarse && w < 1280)) return "tablet";
  return "desktop";
}

export function DeviceProvider({ children }: { children: React.ReactNode }) {
  const [detected, setDetected] = useState<DeviceKind>("phone");
  const [override, setOverrideState] = useState<DeviceKind | null>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY) as DeviceKind | null;
    if (saved === "desktop" || saved === "tablet" || saved === "phone") {
      setOverrideState(saved);
    }
    const apply = () => setDetected(detectDevice());
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, []);

  const setOverride = useCallback((v: DeviceKind | null) => {
    setOverrideState(v);
    if (v) sessionStorage.setItem(STORAGE_KEY, v);
    else sessionStorage.removeItem(STORAGE_KEY);
  }, []);

  const cycleOverride = useCallback(() => {
    const order: Array<DeviceKind | null> = [
      null,
      "desktop",
      "tablet",
      "phone",
    ];
    const idx = order.indexOf(override);
    const next = order[(idx + 1) % order.length] ?? null;
    setOverride(next);
  }, [override, setOverride]);

  const mode = override ?? detected;
  const value = useMemo<DeviceContextValue>(
    () => ({
      detected,
      override,
      mode,
      label: LABELS[mode],
      setOverride,
      cycleOverride,
      isWide: mode === "desktop" || mode === "tablet",
    }),
    [detected, override, mode, setOverride, cycleOverride],
  );

  return (
    <DeviceContext.Provider value={value}>{children}</DeviceContext.Provider>
  );
}

export function useDevice() {
  const ctx = useContext(DeviceContext);
  if (!ctx) {
    throw new Error("useDevice must be used within DeviceProvider");
  }
  return ctx;
}
