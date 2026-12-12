# Lessons Learned

## 2026-12-12 — Draft panel must key by hero id
- Context: Правая панель драфта показывала статичные синергии/компы с Атласом при любом выборе.
- Mistake or insight: Контент героя нельзя держать «рядом» со статическим списком без remount — пользователь видит чужие тексты как карточку выбранного героя.
- Rule change: Правая панель драфта всегда `key={selectedHero.id}` + данные только из выбранного `HeroDef` (hardCounters/weakTo/synergies/powerSpikes).
- Do next time: Любой detail-pane от selection — сразу key + per-entity fields, не shared lists в том же визуальном слоте.

## 2026-12-12 � Brand genitive + tutorial gate after splash
- Context: ����� ������ � ������, � �������; �������� ������ ���������� ������ splash.
- Mistake or insight: ������ ����� ��������� ������ ���ܻ; �������� �������� ������ ����� splashDone + ���� localStorage `wild_goose_tutorial_done`.
- Rule change: Spotlight-���� ����� data-tutorial + navigate ����� �������; nav targets ���������.
- Do next time: ������� splash contract, ����� onboarding; ����� ������� ����� � splash/header/meta/PWA.

## 2026-12-12 — Cinematic splash + brand genitive lock
- Context: Splash выглядел дешево; бренд путался между «ГУСЬ/ГУСЯ» и welcome vs in-app.
- Mistake or insight: Welcome-фраза только на splash/tutorial; внутри app/meta/PWA — строго «АКАДЕМИЯ ДИКОГО ГУСЯ».
- Rule change: Splash ~2.5s cinematic contract (particles/radar/laser/shockwave/unfold) + session skip; genitive ГУСЯ везде.
- Do next time: Сначала grep всех вариантов бренда, потом анимация; ship build→vercel→push одним проходом.

## 2026-12-12 — Licensing gate is server cookies, not DevTools blocks
- Context: Полный licensing + admin + anti-copy для Академии Дикого Гуся.
- Mistake or insight: Client anti-devtools — только UX; реальный доступ = httpOnly cookies + Upstash + heartbeat. Next 16: proxy.ts вместо middleware; dynamic = force-dynamic ломает cacheComponents.
- Rule change: Секреты только в server-only modules; PLAN_LABELS/Telegram public отдельно. Prod build через `next build --webpack` для obfuscator.
- Do next time: Сразу поднимать Upstash (или claim agent DB), иначе на Vercel memory fallback теряет ключи.

