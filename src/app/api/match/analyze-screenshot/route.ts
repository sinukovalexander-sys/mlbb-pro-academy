import { NextResponse } from "next/server";
import { getHeroBuild } from "@/data/emblems";
import { HEROES } from "@/data/heroes";

/**
 * Match screenshot / structured stats → verdict.
 * Accepts OCR fields or manual form; optional vision key.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const heroName = String(body.hero || body.heroName || "").trim();
    const hero =
      HEROES.find(
        (h) =>
          h.name.toLowerCase() === heroName.toLowerCase() ||
          h.id === heroName.toLowerCase() ||
          h.enName?.toLowerCase() === heroName.toLowerCase(),
      ) || HEROES[0];

    const enemies: string[] = Array.isArray(body.enemies)
      ? body.enemies.map(String).slice(0, 5)
      : [];
    const kda = {
      k: Number(body.kills ?? body.k ?? 0) || 0,
      d: Number(body.deaths ?? body.d ?? 0) || 0,
      a: Number(body.assists ?? body.a ?? 0) || 0,
    };
    const gold = Number(body.gold) || 0;
    const fightPct = Number(body.fightPct ?? body.fight) || 0;
    const towerDmg = Number(body.towerDmg ?? body.tower) || 0;
    const items: string[] = Array.isArray(body.items)
      ? body.items.map(String).slice(0, 6)
      : [];

    const strengths: string[] = [];
    const mistakes: string[] = [];
    const plan: string[] = [];

    const kdaRatio = kda.d === 0 ? kda.k + kda.a : (kda.k + kda.a) / kda.d;
    if (kdaRatio >= 2) strengths.push(`КДА в плюсе (${kda.k}/${kda.d}/${kda.a}) — не кормил зря.`);
    else mistakes.push(`КДА ${kda.k}/${kda.d}/${kda.a}: слишком много смертей относительно участия.`);

    if (fightPct >= 55) strengths.push(`Участие в файтах ${fightPct}% — ты в темпе команды.`);
    else if (fightPct > 0)
      mistakes.push(`Fight% ${fightPct}% низкий — опаздываешь на объекты/ротации.`);

    if (towerDmg >= 3000) strengths.push(`Урон по башням ${towerDmg} — макро пуш на месте.`);
    else if (towerDmg > 0)
      mistakes.push(`Мало урона по башням (${towerDmg}) — после файтов дожимай волны.`);

    if (gold > 12000) strengths.push(`Золото ${gold} — темп фарма ок.`);
    else if (gold > 0) mistakes.push(`Золото ${gold}: проверь волны и джунгль-темп.`);

    if (!strengths.length) strengths.push("Выжил до конца — база для разбора есть.");
    if (!mistakes.length) mistakes.push("Явных дыр по цифрам нет — копай реплеи файтов 8–12 мин.");

    plan.push(`Следующая катка на ${hero.name}: держи сборку с эмблемами под архетип.`);
    plan.push("До 8 мин — только номерные ганги; после — башни > поумка.");
    if (enemies.length) {
      plan.push(`Учти врагов (${enemies.slice(0, 3).join(", ")}): контрбай и вижен реки.`);
    }
    plan.push("Урок Академии: роль + тайминги черепахи/лорда.");

    const build = getHeroBuild(hero.id) || null;
    const wr = Number(body.wr) || 0;
    const audit =
      body.audit || wr || kda.k || fightPct
        ? {
            fromStars: 50,
            toStars: 100,
            focus:
              kdaRatio < 1.5
                ? "Смерти и вижен"
                : fightPct < 50
                  ? "Ротации на объекты"
                  : towerDmg < 2500
                    ? "Пуш после файтов"
                    : "Стабилизация билда и эмблем",
            drills: [
              "10 каток только с BuildWithEmblems primary",
              "Запись 3 поражений — таймкоды смертей до 8 мин",
              "Чеклист: волна → миникарта → объект",
            ],
          }
        : null;

    return NextResponse.json({
      ok: true,
      hero: { id: hero.id, name: hero.name },
      enemies,
      kda,
      gold,
      fightPct,
      towerDmg,
      items,
      verdict: {
        strengths,
        mistakes,
        plan,
      },
      build,
      academyLesson: `/academy?role=${hero.roles[0]}`,
      audit,
      stubVision: !(process.env.OPENAI_API_KEY || process.env.VISION_API_KEY),
      note: "Скрин можно разобрать structured-полями; vision API опционален.",
    });
  } catch (e) {
    return NextResponse.json(
      {
        ok: false,
        error: e instanceof Error ? e.message : "analyze failed",
        verdict: {
          strengths: [],
          mistakes: ["Не удалось разобрать матч"],
          plan: ["Заполни поля вручную и повтори"],
        },
      },
      { status: 200 },
    );
  }
}
