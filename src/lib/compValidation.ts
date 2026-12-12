import type { CompSlot, RoleId, TopComp, ProComp } from "@/data/types";

/** Стандартный порядок драфта на карточке: Роум → Лес → Мид → Золото → Опыт */
export const DRAFT_ROLE_ORDER: RoleId[] = [
  "roam",
  "jungle",
  "mid",
  "gold",
  "exp",
];

const ROLE_SET = new Set<RoleId>(DRAFT_ROLE_ORDER);

export function sortSlotsDraftOrder(slots: CompSlot[]): CompSlot[] {
  return [...slots].sort(
    (a, b) =>
      DRAFT_ROLE_ORDER.indexOf(a.role) - DRAFT_ROLE_ORDER.indexOf(b.role),
  );
}

/**
 * Жёсткая валидация 5v5: ровно один герой на каждую роль.
 * Бросает Error — вызывается при загрузке модуля данных и перед рендером.
 */
export function assertUniqueFiveRoles(
  slots: CompSlot[],
  label: string,
): asserts slots is CompSlot[] {
  if (!Array.isArray(slots) || slots.length !== 5) {
    throw new Error(
      `[comp] ${label}: нужно ровно 5 слотов, сейчас ${slots?.length ?? 0}`,
    );
  }

  const roles = slots.map((s) => s.role);
  const uniq = new Set(roles);

  if (uniq.size !== 5) {
    const dupes = roles.filter((r, i) => roles.indexOf(r) !== i);
    throw new Error(
      `[comp] ${label}: дубли ролей (${dupes.join(", ")}). Слоты: ${slots
        .map((s) => `${s.heroId}:${s.role}`)
        .join(" | ")}`,
    );
  }

  for (const required of DRAFT_ROLE_ORDER) {
    if (!uniq.has(required)) {
      throw new Error(
        `[comp] ${label}: нет роли «${required}». Есть: ${[...uniq].join(", ")}`,
      );
    }
  }

  for (const slot of slots) {
    if (!ROLE_SET.has(slot.role)) {
      throw new Error(`[comp] ${label}: неизвестная роль «${slot.role}»`);
    }
    if (!slot.heroId || typeof slot.heroId !== "string") {
      throw new Error(`[comp] ${label}: пустой heroId`);
    }
  }
}

export function validateAndSortTopComp(comp: TopComp): TopComp {
  assertUniqueFiveRoles(comp.slots, `${comp.id} «${comp.name}»`);
  return { ...comp, slots: sortSlotsDraftOrder(comp.slots) };
}

export function validateAndSortProComp(comp: ProComp): ProComp {
  assertUniqueFiveRoles(comp.slots, `${comp.id} «${comp.name}»`);
  return { ...comp, slots: sortSlotsDraftOrder(comp.slots) };
}

export function validateTopCompList(list: TopComp[], bucket: string): TopComp[] {
  return list.map((c, i) => {
    if (c.source !== bucket && bucket !== "all") {
      // source checked by caller; still validate slots
    }
    return validateAndSortTopComp({
      ...c,
      id: c.id || `${bucket}-${i + 1}`,
    });
  });
}
