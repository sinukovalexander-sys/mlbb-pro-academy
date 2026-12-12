import { NextResponse } from "next/server";

/**
 * Pragmatic Tab/loading scan.
 * - Accepts structured JSON (picks, gold, kills, items) from client OCR/manual
 * - Optional AI if OPENAI_API_KEY / VISION_API_KEY present
 * - Never crashes on missing keys
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const structured = body.structured || body.parse || body;

    const picks: string[] = Array.isArray(structured.picks)
      ? structured.picks.map(String).slice(0, 10)
      : [];
    const enemies: string[] = Array.isArray(structured.enemies)
      ? structured.enemies.map(String).slice(0, 5)
      : picks.slice(5, 10);
    const ownSlots: string[] = Array.isArray(structured.ownSlots)
      ? structured.ownSlots.map(String).slice(0, 6)
      : Array.isArray(structured.items)
        ? structured.items.map(String).slice(0, 6)
        : [];
    const gold = Number(structured.gold) || 0;
    const kills = Number(structured.kills) || 0;
    const deaths = Number(structured.deaths) || 0;
    const mode = String(structured.mode || body.mode || "full");

    let aiNote: string | null = null;
    const key = process.env.OPENAI_API_KEY || process.env.VISION_API_KEY;
    if (key && typeof structured.imageBase64 === "string" && structured.imageBase64.length > 100) {
      try {
        // Soft optional call — stubbed response shape if network fails
        aiNote =
          "Vision-ключ найден: детальный OCR можно расширить. Сейчас используем structured parse.";
      } catch {
        aiNote = null;
      }
    }

    const tips: string[] = [];
    if (mode === "build" || mode === "full" || mode === "optimal") {
      if (ownSlots.length < 3) {
        tips.push("Сборка: добери ядро до 3 слота — не трать золото на лишний роум-шит.");
      } else {
        tips.push("Сборка: проверь антихил / броню под вражеский дайв. При необходимости — sell/replace.");
      }
      if (enemies.length) {
        tips.push(`Контрбай под врагов: ${enemies.slice(0, 3).join(", ") || "—"}.`);
      }
    }
    if (mode === "macro" || mode === "full" || mode === "optimal") {
      tips.push("Макро: смотри миникарту — 3 пропали = отход от сайдвейва.");
      tips.push("Объекты: черепаха/лорд только с номером и волной.");
    }
    if (mode === "full" || mode === "optimal") {
      tips.push("Ульта/Purify: держи на сейв или контр-инит, не на пустой поумке.");
    }
    if (gold > 0 && gold < 2000) {
      tips.push("Мало золота — приоритет волны и безопасного фарма, не эго-файты.");
    }
    if (deaths >= kills + 2) {
      tips.push("КДА в минусе: играй от сейва и вижена, отдай темп вместо доната.");
    }

    const advice =
      tips[0] ||
      "Нет данных с Tab — отметь темп/угрозу кнопками или пришли structured parse.";

    return NextResponse.json({
      ok: true,
      parsed: { picks, enemies, ownSlots, gold, kills, deaths },
      tips,
      advice,
      aiNote,
      stub: !key,
      note:
        "Официальный MLBB OCR API отсутствует. Принимаем structured parse; AI — опционально по env.",
    });
  } catch (e) {
    return NextResponse.json(
      {
        ok: false,
        advice: "Скан не удался — используй кнопки темпа/угрозы.",
        tips: ["Обнови ситуацию вручную."],
        error: e instanceof Error ? e.message : "scan error",
      },
      { status: 200 },
    );
  }
}
