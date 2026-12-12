# Project State
Updated: 2026-12-12
## Goal
Академия Дикий Гусь — тактический планшет Pro MLBB (RU): роли, предметы, драфт, мета.
## Stack
Next.js 16, React 19, Tailwind 4, Framer Motion, Vercel
## Done
- Splash + брендинг «АКАДЕМИЯ ДИКИЙ ГУСЬ» (эмблема гуся, ~1.8s, Skip, holographic unfold)
- Драфт: правая панель `key={selectedHero.id}` — counters/synergies/timings строго по герою
- Пул героев расширен (45) + иконки через fetch-assets
- Главная: жёсткий 5-рольный курс + клик-симулятор карты 0–100%
- Энциклопедия предметов: 69 артефактов
- Prod: https://mlbb-pro-academy.vercel.app
## Next
- Добить редкие предметы новых патчей
- Расширять тир-лист patch.json под полный пул
## Blockers
- Deployment Protection (Vercel auth) может закрывать URL без логина
## Active offers / platforms
- Портфолио-кейс: Академия Дикий Гусь / MLBB Pro Academy
