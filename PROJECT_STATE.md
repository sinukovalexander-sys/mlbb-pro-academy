# Project State
Updated: 2026-12-12
## Goal
Академия Дикого Гуся — тактический планшет Pro MLBB (RU) с лицензированием и админкой.
## Stack
Next.js 16 + React 19 + Tailwind 4 (`@tailwindcss/postcss`) + framer-motion; Upstash Redis; Vercel prod
## Done
- **Full draft roster: 133 heroes** (`data/heroes.json`) + RU counters/weakTo/synergies; icons 133/133
- Synergies Top-10: 10 полных 5v5 компов (`TOP_COMPS`) + фильтр по роли в составе
- Synergies «5 героев»: ядро + 4 тиммейта = полный 5v5 (прод)
- Cinematic splash + branding «АКАДЕМИЯ ДИКОГО ГУСЯ»
- Full licensing: master admin cookie, one-time keys, trial clean-time heartbeat, 1-device bind
- Group Telegram invites (`?invite=GROUP_…`): name gate, 120 мин/участник, anti-forward, live admin
- Admin panel `/admin` (create/copy/revoke + live participants + close invite)
- Hotfix: `/?master=…` → cookie + **redirect `/admin`**; header Admin → `/admin`; tutorial skipped on admin
- Paywall + device-block overlays; anti-copy UX (best-effort)
- Authenticated `/api/content/catalog`; proxy gate; `.env.example` + docs/LICENSING.md
- Hotfix: restored Tailwind utilities after webpack-obfuscator deploy broke CSS
- Prod: https://mlbb-pro-academy.vercel.app
## Next
- Claim Upstash DB (expires ~2026-12-15) or move to permanent Redis
- Replace Telegram placeholder `t.me/wild_goose_sanya` with real handle
- Optional: polish generated counter notes (handcrafted 45 already high quality)
- Optional: migrate client data imports fully behind API/RSC
## Blockers
- Temporary Upstash agent DB must be claimed for longevity
## Active offers / platforms
- Портфолио-кейс: Академия Дикого Гуся / MLBB Pro Academy
