import emblemsJson from "../../data/emblems.json";
import buildsJson from "../../data/builds.json";

export type EmblemType = {
  id: string;
  name: string;
  color: string;
  kind: string;
  icon: string;
};

export type TalentDef = {
  id: string;
  tier: number;
  name: string;
  desc: string;
  icon: string;
};

export type BuildLoadout = {
  label: string;
  emblemId: string;
  talentIds: string[];
  itemIds: string[];
  coachWhy: string;
};

export type HeroBuildSet = {
  heroId: string;
  role: string;
  archetype: string;
  primary: BuildLoadout;
  alternate: BuildLoadout;
};

export const EMBLEM_TYPES = emblemsJson.types as EmblemType[];
export const TALENTS = emblemsJson.talents as TalentDef[];
export const HERO_BUILDS = buildsJson.builds as HeroBuildSet[];

const emblemMap = new Map(EMBLEM_TYPES.map((e) => [e.id, e]));
const talentMap = new Map(TALENTS.map((t) => [t.id, t]));
const buildMap = new Map(HERO_BUILDS.map((b) => [b.heroId, b]));

export function getEmblem(id: string): EmblemType | undefined {
  return emblemMap.get(id);
}

export function getTalent(id: string): TalentDef | undefined {
  return talentMap.get(id);
}

export function getHeroBuild(heroId: string): HeroBuildSet | undefined {
  return buildMap.get(heroId);
}
