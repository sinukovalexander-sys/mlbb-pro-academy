import tacticsJson from "../../data/hero-tactics.json";

export type MatchupLine = {
  id: string;
  name: string;
  how: string;
};

export type HeroTactics = {
  heroId: string;
  name: string;
  role: string;
  A: {
    title: string;
    gameplan: string;
    powerSpikes: string[];
  };
  B: {
    title: string;
    tips: string[];
  };
  C: {
    title: string;
    favored: MatchupLine[];
    even: MatchupLine[];
    lose: MatchupLine[];
  };
};

export const HERO_TACTICS = tacticsJson.tactics as HeroTactics[];
const map = new Map(HERO_TACTICS.map((t) => [t.heroId, t]));

export function getHeroTactics(heroId: string): HeroTactics | undefined {
  return map.get(heroId);
}
