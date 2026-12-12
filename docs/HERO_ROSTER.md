# MLBB hero roster

Updated via `npm run generate-heroes` → `data/heroes.json`, icons via `npm run fetch-assets`.

## Counts
- Target: full current MLBB roster from p3hndrx `hero-meta-final.json` + Pren7 winrate
- Generated: **133** heroes (RU names, roles, hardCounters, weakTo, synergies, spikes, coach tip)
- Handcrafted overrides: **45** (kept higher-quality draft notes from prior academy set)
- Icons: see `public/images/manifest.json`

## Gaps
None at generation time vs meta+winrate intersection (133 = 133).

Newest heroes (Marcel, Hirara, Sora, Obsidia, Zetian, Kalea, Lukas, Suyou, …) use portrait/winrate CDN when HeroIcon.zip lacks a file.

## Rebuild
```bash
npx tsx scripts/export-heroes.ts   # optional: refresh handcrafted overrides
npm run generate-heroes
npm run fetch-assets
npm run build
```
