"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  collectDeviceFingerprint,
  detectDeviceType,
} from "@/lib/license/fingerprint";
import { AntiCopyGuard } from "@/components/license/AntiCopyGuard";
import { AccessOverlay } from "@/components/license/AccessOverlay";

type SessionOk = {
  ok: true;
  master: boolean;
  plan?: string;
  remainingSeconds?: number | null;
  expiresAt?: number | null;
  telegram: string;
  backend?: string;
};

type SessionFail = {
  ok: false;
  reason: string;
  remainingSeconds?: number;
  telegram: string;
  backend?: string;
};

type LicenseContextValue = {
  loading: boolean;
  master: boolean;
  licensed: boolean;
  remainingSeconds: number | null;
  plan: string | null;
  telegram: string;
  reason: string | null;
  refresh: () => Promise<void>;
  activateKey: (key: string) => Promise<{ ok: boolean; error?: string }>;
};

const LicenseContext = createContext<LicenseContextValue | null>(null);

function stripParam(param: string) {
  const url = new URL(window.location.href);
  url.searchParams.delete(param);
  const next = url.pathname + (url.search || "");
  window.history.replaceState({}, "", next);
}

export function LicenseProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [master, setMaster] = useState(false);
  const [licensed, setLicensed] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [plan, setPlan] = useState<string | null>(null);
  const [telegram, setTelegram] = useState("https://t.me/wild_goose_sanya");
  const [reason, setReason] = useState<string | null>(null);
  const [activating, setActivating] = useState(false);
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [inviteName, setInviteName] = useState<string | null>(null);
  const bootstrapped = useRef(false);

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const applySession = useCallback((data: SessionOk | SessionFail) => {
    setTelegram(data.telegram || "https://t.me/wild_goose_sanya");
    if (data.ok) {
      setMaster(Boolean(data.master));
      setLicensed(true);
      setPlan(data.master ? "master" : data.plan || null);
      setRemainingSeconds(
        data.master ? null : (data.remainingSeconds ?? null),
      );
      setReason(null);
      setInviteCode(null);
    } else {
      setMaster(false);
      setLicensed(false);
      setPlan(null);
      setRemainingSeconds(data.remainingSeconds ?? 0);
      setReason(data.reason);
    }
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/session", { credentials: "include" });
      const data = (await res.json()) as SessionOk | SessionFail;
      applySession(data);
    } catch {
      setLicensed(false);
      setReason("none");
    } finally {
      setLoading(false);
    }
  }, [applySession]);

  const activateKey = useCallback(
    async (key: string) => {
      setActivating(true);
      try {
        const fingerprint = collectDeviceFingerprint();
        const res = await fetch("/api/auth/activate", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key, fingerprint }),
        });
        const data = await res.json();
        if (!res.ok) {
          const err = data.error as string;
          if (err === "device_mismatch") setReason("device_mismatch");
          else if (err === "expired") setReason("expired");
          else if (err === "blocked") setReason("blocked");
          else setReason("invalid");
          setLicensed(false);
          return { ok: false, error: err };
        }
        await refresh();
        return { ok: true };
      } catch {
        return { ok: false, error: "network" };
      } finally {
        setActivating(false);
      }
    },
    [refresh],
  );

  const startInviteTrial = useCallback(
    async (displayName: string) => {
      if (!inviteCode) return { ok: false, error: "no_invite" };
      setActivating(true);
      try {
        const fingerprint = collectDeviceFingerprint();
        const deviceType = detectDeviceType();
        const res = await fetch("/api/auth/invite", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "activate",
            invite: inviteCode,
            fingerprint,
            displayName,
            deviceType,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          const err = data.error as string;
          if (err === "invite_closed" || err === "invite_limit") {
            setReason(err);
          }
          return { ok: false, error: err };
        }
        stripParam("invite");
        setInviteCode(null);
        await refresh();
        return { ok: true };
      } catch {
        return { ok: false, error: "network" };
      } finally {
        setActivating(false);
      }
    },
    [inviteCode, refresh],
  );

  // Bootstrap session + optional ?key= / ?invite=
  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;
    let cancelled = false;

    (async () => {
      const key = searchParams.get("key");
      const invite = searchParams.get("invite");

      if (key) {
        setActivating(true);
        const result = await activateKey(key);
        if (!cancelled) {
          stripParam("key");
          // also clear via router for Next searchParams sync
          const url = new URL(window.location.href);
          url.searchParams.delete("key");
          router.replace(url.pathname + url.search);
          if (!result.ok && result.error === "device_mismatch") {
            setReason("device_mismatch");
            setLicensed(false);
            setLoading(false);
          }
        }
        setActivating(false);
        return;
      }

      if (invite) {
        setActivating(true);
        try {
          const fingerprint = collectDeviceFingerprint();
          const res = await fetch("/api/auth/invite", {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "check",
              invite,
              fingerprint,
            }),
          });
          const data = await res.json();

          if (!cancelled) {
            if (res.ok && data.ok && !data.needsName) {
              // Returning device — enter with remaining time
              stripParam("invite");
              await refresh();
              setActivating(false);
              return;
            }

            if (res.ok && data.needsName) {
              setInviteCode(invite.toUpperCase());
              setInviteName(data.inviteName || null);
              setReason("invite_gate");
              setLicensed(false);
              setLoading(false);
              setActivating(false);
              return;
            }

            const err = data.error as string;
            if (err === "invite_closed" || err === "invite_limit") {
              setReason(err);
            } else if (data.reason === "expired") {
              setReason("expired");
              setRemainingSeconds(0);
            } else if (err === "blocked") {
              setReason("blocked");
            } else if (err === "invite_not_found") {
              setReason("invalid");
            } else {
              setReason("invalid");
            }
            stripParam("invite");
            setLicensed(false);
            setLoading(false);
          }
        } catch {
          if (!cancelled) {
            setReason("none");
            setLoading(false);
          }
        } finally {
          setActivating(false);
        }
        return;
      }

      await refresh();
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Trial heartbeat — only when tab visible AND focused
  useEffect(() => {
    if (!licensed || master || plan !== "trial") return;

    let timer: ReturnType<typeof setInterval> | null = null;

    const tick = async () => {
      if (document.hidden || !document.hasFocus()) return;
      try {
        const res = await fetch("/api/heartbeat", {
          method: "POST",
          credentials: "include",
        });
        const data = await res.json();
        if (!data.ok) {
          setLicensed(false);
          setReason(data.reason || "expired");
          setRemainingSeconds(0);
          return;
        }
        if (typeof data.remainingSeconds === "number") {
          setRemainingSeconds(data.remainingSeconds);
        }
      } catch {
        /* ignore transient */
      }
    };

    const start = () => {
      if (timer) return;
      timer = setInterval(tick, 15000);
    };
    const stop = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const onVis = () => {
      if (!document.hidden && document.hasFocus()) start();
      else stop();
    };
    const onFocus = () => {
      if (!document.hidden) start();
    };
    const onBlur = () => stop();

    if (!document.hidden && document.hasFocus()) start();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", onFocus);
    window.addEventListener("blur", onBlur);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("blur", onBlur);
    };
  }, [licensed, master, plan]);

  const value = useMemo<LicenseContextValue>(
    () => ({
      loading: loading || activating,
      master,
      licensed,
      remainingSeconds,
      plan,
      telegram,
      reason,
      refresh,
      activateKey,
    }),
    [
      loading,
      activating,
      master,
      licensed,
      remainingSeconds,
      plan,
      telegram,
      reason,
      refresh,
      activateKey,
    ],
  );

  const isAdminRoute = pathname.startsWith("/admin");
  const showContent = master || licensed || isAdminRoute;
  const pending = loading || activating;
  const showOverlay = !pending && !showContent;

  return (
    <LicenseContext.Provider value={value}>
      <AntiCopyGuard enabled={showContent && !master} />
      {showOverlay ? (
        <AccessOverlay
          reason={reason || "none"}
          telegram={telegram}
          onActivate={activateKey}
          inviteName={inviteName}
          onInviteStart={
            reason === "invite_gate" ? startInviteTrial : undefined
          }
        />
      ) : null}
      {showContent ? children : null}
      {pending && !showContent ? (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-[#05080f]/95">
          <p className="font-display text-sm uppercase tracking-[0.2em] text-amber-300">
            Проверка доступа…
          </p>
        </div>
      ) : null}
    </LicenseContext.Provider>
  );
}

export function useLicense() {
  const ctx = useContext(LicenseContext);
  if (!ctx) throw new Error("useLicense must be used within LicenseProvider");
  return ctx;
}
