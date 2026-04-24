import { ITftChampion } from '../../models/tft-set.models';

export interface ITftChampionLookup {
  byCode: ReadonlyMap<number, ITftChampion>;
  byName: ReadonlyMap<string, ITftChampion>;
}

export function buildChampionLookup(
  champions: ReadonlyArray<ITftChampion>
): ITftChampionLookup {
  const byCode = new Map<number, ITftChampion>();
  const byName = new Map<string, ITftChampion>();

  for (const champ of champions) {
    byCode.set(champ.team_planner_code, champ);
    byName.set(champ.display_name.toLowerCase(), champ);
  }

  return {
    byCode,
    byName
  };
}
