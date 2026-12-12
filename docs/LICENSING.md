# Licensing & anti-copy — АКАДЕМИЯ ДИКОГО ГУСЯ

## Real gate (server)
- httpOnly cookies: `wga_master`, `wga_session`, `wga_device`
- Proxy (`src/proxy.ts`) sets master cookie on `/?master=…`
- Activation: `POST /api/auth/activate` binds device fingerprint (1 device)
- Group invite: `POST /api/auth/invite` — check/activate with name; personal trial 7200s
- Trial: clean active time via `POST /api/heartbeat` every 15s only when tab visible **and** focused
- Admin keys + invites in Upstash Redis (`@upstash/redis`); local fallback `data/license-store.json` (gitignored)

## Client deterrents (best-effort, not unbreakable)
- `user-select: none`, block context menu, Ctrl+C/S/U, F12 / Ctrl+Shift+I
- DevTools size heuristic → copyright overlay
- `productionBrowserSourceMaps: false`
- No client webpack obfuscation (breaks Tailwind utilities on webpack builds / risks hydration)

Anyone determined can bypass client guards. Do not claim DRM-level protection.

## Master admin
Open: `https://mlbb-pro-academy.vercel.app/?master=WILD_GOOSE_BOSS_2026`  
(or your `MASTER_ADMIN_KEY`). Proxy sets `wga_master` cookie and **redirects straight to `/admin`** (create-link + live).  
Header **👑 Админ-панель** always links to `/admin` (not `/meta`). Tutorial does not auto-run on `/admin`.

## Friend one-time links
In admin: choose Trial 120 min / Full 7d / Full 30d → create → Copy link  
`https://mlbb-pro-academy.vercel.app/?key=WGA_…`

## Group Telegram invites
1. Admin → Тариф → «📢 Групповая ссылка для Telegram…»
2. Название группы / кампании (напр. «Основная группа TG»)
3. Опционально лимит активаций (пусто = без лимита)
4. Создать → ссылка копируется:
   `https://mlbb-pro-academy.vercel.app/?invite=GROUP_…`
5. Участник вводит ник → 120 мин на **этом** устройстве. Повторный заход с того же устройства продолжает оставшееся время (не сбрасывает).
6. Live в админке: online/offline, минуты, «+7 дней», «Заблокировать», «Остановить приём новых людей».

## Upstash
Without `UPSTASH_REDIS_REST_*` on Vercel, keys fall back to in-memory (lost on cold start). Prefer Upstash in the Vercel dashboard.
