# Lessons Learned

## 2026-12-12 — Draft panel must key by hero id
- Context: Правая панель драфта показывала статичные синергии/компы с Атласом при любом выборе.
- Mistake or insight: Контент героя нельзя держать «рядом» со статическим списком без remount — пользователь видит чужие тексты как карточку выбранного героя.
- Rule change: Правая панель драфта всегда `key={selectedHero.id}` + данные только из выбранного `HeroDef` (hardCounters/weakTo/synergies/powerSpikes).
- Do next time: Любой detail-pane от selection — сразу key + per-entity fields, не shared lists в том же визуальном слоте.
