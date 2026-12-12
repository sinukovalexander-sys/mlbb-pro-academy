# Lessons Learned

## 2026-12-12 вЂ” Draft panel must key by hero id
- Context: РџСЂР°РІР°СЏ РїР°РЅРµР»СЊ РґСЂР°С„С‚Р° РїРѕРєР°Р·С‹РІР°Р»Р° СЃС‚Р°С‚РёС‡РЅС‹Рµ СЃРёРЅРµСЂРіРёРё/РєРѕРјРїС‹ СЃ РђС‚Р»Р°СЃРѕРј РїСЂРё Р»СЋР±РѕРј РІС‹Р±РѕСЂРµ.
- Mistake or insight: РљРѕРЅС‚РµРЅС‚ РіРµСЂРѕСЏ РЅРµР»СЊР·СЏ РґРµСЂР¶Р°С‚СЊ В«СЂСЏРґРѕРјВ» СЃРѕ СЃС‚Р°С‚РёС‡РµСЃРєРёРј СЃРїРёСЃРєРѕРј Р±РµР· remount вЂ” РїРѕР»СЊР·РѕРІР°С‚РµР»СЊ РІРёРґРёС‚ С‡СѓР¶РёРµ С‚РµРєСЃС‚С‹ РєР°Рє РєР°СЂС‚РѕС‡РєСѓ РІС‹Р±СЂР°РЅРЅРѕРіРѕ РіРµСЂРѕСЏ.
- Rule change: РџСЂР°РІР°СЏ РїР°РЅРµР»СЊ РґСЂР°С„С‚Р° РІСЃРµРіРґР° `key={selectedHero.id}` + РґР°РЅРЅС‹Рµ С‚РѕР»СЊРєРѕ РёР· РІС‹Р±СЂР°РЅРЅРѕРіРѕ `HeroDef` (hardCounters/weakTo/synergies/powerSpikes).
- Do next time: Р›СЋР±РѕР№ detail-pane РѕС‚ selection вЂ” СЃСЂР°Р·Сѓ key + per-entity fields, РЅРµ shared lists РІ С‚РѕРј Р¶Рµ РІРёР·СѓР°Р»СЊРЅРѕРј СЃР»РѕС‚Рµ.

## 2026-12-12 — Brand genitive + tutorial gate after splash
- Context: Бренд писали и «Дикий», и «Дикого»; туториал нельзя показывать поверх splash.
- Mistake or insight: Единый бренд «АКАДЕМИЯ ДИКОГО ГУСЬ»; туториал стартует только после splashDone + флаг localStorage `wild_goose_tutorial_done`.
- Rule change: Spotlight-шаги через data-tutorial + navigate между роутами; nav targets стабильны.
- Do next time: Сначала splash contract, потом onboarding; бренд править сразу в splash/header/meta/PWA.
