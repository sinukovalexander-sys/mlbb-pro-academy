# Licensing & anti-copy — АКАДЕМИЯ ДИКОГО ГУСЯ

## Real gate (server)
- httpOnly cookies: `wga_master`, `wga_session`, `wga_device`
- Proxy (`src/proxy.ts`) sets master cookie on `/?master=…`
- Activation: `POST /api/auth/activate` binds device fingerprint (1 device)
- Trial: clean active time via `POST /api/heartbeat` every 15s only when tab visible **and** focused
- Admin keys in Upstash Redis (`@upstash/redis`); local fallback `data/license-store.json` (gitignored)

## Client deterrents (best-effort, not unbreakable)
- `user-select: none`, block context menu, Ctrl+C/S/U, F12 / Ctrl+Shift+I
- DevTools size heuristic → copyright overlay
- `productionBrowserSourceMaps: false`
- No client webpack obfuscation (breaks Tailwind utilities on webpack builds / risks hydration)

Anyone determined can bypass client guards. Do not claim DRM-level protection.

## Master admin
Open: `https://mlbb-pro-academy.vercel.app/?master=WILD_GOOSE_BOSS_2026`  
(or your `MASTER_ADMIN_KEY`). Then **👑 Админ-панель** → `/admin`.

## Friend links
In admin: choose plan (Trial 120 min / Full 7d / Full 30d) → create → Copy link  
`https://mlbb-pro-academy.vercel.app/?key=WGA_…`

## Upstash
Without `UPSTASH_REDIS_REST_*` on Vercel, keys fall back to in-memory (lost on cold start). Prefer Upstash in the Vercel dashboard.
