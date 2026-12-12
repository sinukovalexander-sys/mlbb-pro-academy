# Project State
Updated: 2026-12-12
## Goal
MLBB Pro Academy — тактический учебный сайт (RU) для ролей, предметов, драфта и меты.
## Stack
Next.js 16, React 19, Tailwind 4, Framer Motion, Vercel
## Done
- Энциклопедия предметов: 69 артефактов (атака/магия/защита/сапоги/роум+лес)
- Иконки: 69/69 через `npm run fetch-assets`
- UI: вкладки категорий, поиск, коуч-модалка, режим «6 слотов»
- `fetch-patch` мягко мержит item-hints в `data/items.json`
- Prod: https://mlbb-pro-academy.vercel.app
## Next
- Добить редкие/новые предметы патча при выходе
- Улучшить иконки роум-благословений (сейчас с boot-hybrid CDN)
## Blockers
- Deployment Protection (Vercel auth) может закрывать URL без логина
## Active offers / platforms
- Портфолио-кейс: MLBB Pro Academy
