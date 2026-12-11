# MLBB Pro Academy

Тактическая PWA-академия Mobile Legends (M-Series aesthetic): карта Land of Dawn, макро-тренер, контрбай, драфт и патч-радар.

## Стек

- Next.js App Router + TypeScript + Tailwind
- framer-motion, lucide-react
- Python scraper без платных API

## Команды

```bash
npm install
npm run dev
npm run build
npm run fetch-patch
```

## Обновление патча

1. `npm run fetch-patch` — пишет `data/patch.json`
2. Проверь JSON глазами
3. `npm run build` и задеплой

## Разделы

- `/academy` — роли + тайминги + гайды 0→100%
- `/trainer` — интерактивные макро-кейсы
- `/items` — угрозы и TTL-калькулятор
- `/draft` — герои, синергии, про-компы
- `/meta` — тир-лист и изменения патча
