# Project State
Updated: 2026-12-12
## Goal
Академия Дикого Гуся — тактический планшет Pro MLBB (RU) с лицензированием и админкой.
## Stack
Next.js 16 + React 19 + Tailwind 4 (`@tailwindcss/postcss`) + framer-motion; Upstash Redis; Vercel prod
## Done
- Full draft roster 133 heroes + licensing/admin/Redis
- Mobile-first 360–430: overflow-x hidden, safe-area, tap ≥44px, phone stacks
- Always-visible 🏠 Домой (header + bottom nav), clears modals via `wild-goose-go-home`
- Guest feedback «💡 Идеи и баги» → Upstash/JSON + admin tab «📩 Отзывы и идеи гостей»
- AutoTutorialEngine + `prebuild` sync-tutorial + `.cursor/rules/auto-tutorial.mdc`
- Synergies Top-10: два списка (про / Академия), явные CompSlot роли, валидация 1×роль
- PRO update: live patch badge (2.2.23), emblems+talents on builds, Live coach, cabinet match review, admin subscriptions, honest Top-10, hero tactics A/B/C ×133
- CRITICAL visual fix: LoL Summoner's Rift map deleted; emblems/talents = Fandom Moonton PNGs
- Tactical map: `public/images/map/land_of_dawn.jpg` = isometric Sanctum Island / Land of Dawn photo (lush forest, 3 lanes, river, pits) — NOT neon schematic; SVG only ultra-fallback; photo-lock in fetch-mlbb-visuals
## Next
- Claim Upstash DB (expires ~2026-12-15) or move to permanent Redis
- Replace Telegram placeholder `t.me/wild_goose_sanya` with real handle
- Optional: wire real vision API key for OCR Tab/screenshots
## Blockers
- Temporary Upstash agent DB must be claimed for longevity
- Official Moonton match/account API отсутствует (stubs documented)
- Fandom CDN blocks some clients without Referer; script sets Referer
## Active offers / platforms
- Портфолио-кейс: Академия Дикого Гуся / MLBB Pro Academy
- Prod: https://mlbb-pro-academy.vercel.app
