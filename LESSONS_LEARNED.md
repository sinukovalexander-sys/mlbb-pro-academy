# Lessons Learned

## 2026-12-12 — Master link must redirect to /admin
- Context: Alexander открыл `/?master=…`, cookie ставился, но лендинг оставался `/` → ушёл в `/meta`, думал что админки нет.
- Mistake or insight: Set-Cookie без явного redirect на `/admin` = «успешный логин в никуда». Tutorial на home ещё и перекрывает кнопку.
- Rule change: Valid `?master=` → cookie + `Location: /admin`. Header Admin только `/admin`. Tutorial не стартует и abort на `/admin`.
- Do next time: После auth-param сразу целевой экран инструмента, не «домашняя витрина».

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
- Rule change: Секреты только в server-only modules; PLAN_LABELS/Telegram public отдельно. Не форсить webpack ради obfuscator.
- Do next time: Сразу поднимать Upstash (или claim agent DB), иначе на Vercel memory fallback теряет ключи.

## 2026-12-12 — webpack-obfuscator emptied Tailwind utilities
- Context: После licensing deploy прод выглядел как чёрная страница с белым текстом; CSS 200 OK, но без `.flex`/`.p-6`.
- Mistake or insight: `next build --webpack` + только `@tailwindcss/turbopack` → `@layer utilities{tailwind utilities}` пустой. Обфускатор не нужен для paywall.
- Rule change: Tailwind через `@tailwindcss/postcss` + `postcss.config.mjs`; `productionBrowserSourceMaps: false` + server cookies; без webpack-obfuscator.
- Do next time: После смены bundler сразу проверить, что prod CSS содержит utility-классы (не только theme/base).

## 2026-12-12 — Group invite ≠ one-time key
- Context: Telegram group trial: одна ссылка на многих, но 120 мин и device-bind на человека.
- Mistake or insight: Нельзя переиспользовать `?key=` one-shot — нужны кампании (`InviteCampaign`) + персональные trial-сессии + индекс invite+device.
- Rule change: `?invite=GROUP_…` → check/activate API; returning device не сбрасывает remainingSeconds; close invite только для новых.
- Do next time: Сразу проектировать campaign vs member session и live heartbeat online (<30s).


## 2026-12-12 � Full MLBB roster via meta JSON, not hand-typing 100+
- Context: Draft section stuck at ~45 heroes; Alexander wants full roster with counters/synergies/icons.
- Mistake or insight: Hand-authoring 130+ HeroDef blocks does not scale; p3hndrx hero-meta + winrate already have counters/synergies/portraits � generate JSON, keep 45 handcrafted as overrides.
- Rule change: Roster lives in `data/heroes.json`; `npm run generate-heroes` + `npm run fetch-assets`; draft panel still `key={selectedHero.id}`.
- Do next time: Export overrides first, generate from meta, merge, then fetch icons from zip>portrait>winrate CDN.

## 2026-03-12 � Feedback types vs Redis store on client
- Context: ������� (client) ������������� FeedbackRecord �� store � Redis/fs.
- Mistake or insight: ���� ��� client UI ������ ���� � types.ts; route segment `runtime = "nodejs"` ������ Next 16 cacheComponents.
- Rule change: feedback/types.ts ��������; API routes ��� export runtime; prebuild sync-tutorial ����������.
- Do next time: ����� shared DTO ��� admin UI � ����� types-only ����.

## 2026-12-12 — Top-10 comps need explicit role slots
- Context: На /synergies «Снежный ком» и «Протект» показывали 2–3 роума (Chou/Estes/Khufra брали roles[0] из БД).
- Mistake or insight: Primary role героя ≠ роль в конкретном 5v5; без слотов flex-герои всегда уезжают в roam.
- Rule change: TopComp/ProComp хранят CompSlot{heroId,role}; assertUniqueFiveRoles при загрузке и рендере; UI порядок Роум→Лес→Мид→Золото→Опыт; два Top-10 (про/Академия).
- Do next time: Сразу писать составы слотами, не массивом id; скрипт validate-comps.mjs перед билдом.

## 2026-12-12 � PRO update: patch live + emblems + live coach
- Context: Large commercial PRO ship (patch radar, emblems on every build, second-screen coach, cabinet, subscriptions, Top-10, 133 tactics).
- Mistake or insight: Next 16 `cacheComponents` rejects `export const runtime = "nodejs"` on route handlers � remove it. Client pages must not import Redis/fs stores; split `types.ts`.
- Rule change: prebuild = sync-tutorial + fetch-patch; optional OCR via env, never crash.
- Do next time: Generate emblem/tactics/builds via one script before wiring UI; keep server stores behind `/api`.

## 2026-12-12 — UI stubs lose trust faster than missing features
- Context: Карта = чёрная сетка, таланты = «T1 Жизненная…» квадраты, генератор предметов без выбора героя.
- Mistake or insight: Игрок MLBB сравнивает с клиентом игры за 2 секунды; абстрактный SVG/серые боксы = «пустой продукт», даже если логика сборки есть.
- Rule change: Карта — фото/иллюстрация Land of Dawn + оверлей чипов; эмблемы — CDN PNG; таланты — круглые glyph SVG не меньше item icons; Items counter — HeroAlphabetPicker А–Я → сразу 6 слотов из builds.json.
- Do next time: Сначала ассеты в public/images, потом CSS size; кнопка «рекомендованный набор» всегда привязана к selectedHero.

## 2026-12-12 — Never ship LoL map or neon stub emblems for MLBB
- Context: Alexander screenshots: map was Summoner's Rift; emblem/talent icons were generic neon SVG/mlbb.fans fakes.
- Mistake or insight: Filename land_of_dawn.jpg does not prove content; Fandom File:Western_Expanse_Map.jpg was also LoL mis-upload. mlbb.fans role PNGs looked like neon stickers. Official talent/emblem glyphs live on mobile-legends.fandom.com with Referer required.
- Rule change: Map only via scripts/fetch-mlbb-visuals.mjs (diamond MLBB schematic labeled Опыт/Мид/Золото + README «NOT League of Legends»). Emblems/talents = Fandom Moonton PNGs upscaled; no SVG glyph stubs in prod. generate-emblems delegates to fetch-mlbb-visuals.
- Do next time: Visually verify map (nexus crystals LoL-style = reject). Prefer Fandom over third-party CDN for emblem art; always set Referer.


## 2026-12-12 — Schematic map is not Land of Dawn
- Context: После удаления LoL карта стала neon diamond schematic; Alexander потребовал isometric lush forest как в официальном tutorial/prep screen.
- Mistake or insight: Самодельная схема ≠ «выглядит как игра». Игрок узнаёт Land of Dawn за 1 секунду по текстуре леса/реки/ям — не по подписям ОПЫТ/МИД/ЗОЛОТО.
- Rule change: Primary map = isometric Sanctum Island / in-game photo in public/images/map/land_of_dawn.jpg; SVG schematic только ultra-fallback; fetch-mlbb-visuals photo-lock по README (isometric|Sanctum|in-game|фото) не перезаписывает JPG.
- Do next time: Сразу брать HD с Fandom Sanctum_Island_Map (Referer) или официальный скрин, кропать diamond, калибровать hotspots по сетке 0..100.
