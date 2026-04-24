import { ITftChampionLookup } from '../champions/tft-champion-lookup';
import { ISavedTeam } from '../saved-teams/saved-team.models';

export interface IMissingChampionOnTeam {
  readonly code: number;
  readonly displayName: string;
}

export interface IChampionOnTeamState {
  readonly code: number;
  readonly displayName: string;
  readonly present: boolean;
}

export interface IRankedPlayTeam {
  readonly team: ISavedTeam;
  readonly matchedCount: number;
  readonly missingCount: number;
  readonly missingChampions: ReadonlyArray<IMissingChampionOnTeam>;
  readonly composition: ReadonlyArray<IChampionOnTeamState>;
  readonly sortRatio: number;
}

function teamLabel(team: ISavedTeam): string {
  return (team.name ?? team.code).toLowerCase();
}

function compareSortRatio(a: IRankedPlayTeam, b: IRankedPlayTeam): number {
  const ar = a.sortRatio;
  const br = b.sortRatio;

  if (ar === br) {
    return 0;
  }

  if (!Number.isFinite(ar) && !Number.isFinite(br)) {
    return 0;
  }

  if (!Number.isFinite(ar)) {
    return 1;
  }

  if (!Number.isFinite(br)) {
    return -1;
  }

  return br > ar ? 1 : -1;
}

function compareRankedPlayTeams(a: IRankedPlayTeam, b: IRankedPlayTeam): number {
  const byRatio = compareSortRatio(a, b);
  if (byRatio !== 0) {
    return byRatio;
  }

  const totalA = a.team.championCodes.length;
  const totalB = b.team.championCodes.length;
  if (totalB !== totalA) {
    return totalB - totalA;
  }

  return teamLabel(a.team).localeCompare(teamLabel(b.team));
}

function buildRankRow(
  team: ISavedTeam,
  selectedPlannerCodes: ReadonlySet<number>,
  lookup: ITftChampionLookup
): IRankedPlayTeam {
  const codes = team.championCodes;
  let matchedCount = 0;

  for (const code of codes) {
    if (selectedPlannerCodes.has(code)) {
      matchedCount++;
    }
  }

  const missingCount = codes.length - matchedCount;
  const missingChampions: IMissingChampionOnTeam[] = [];
  const composition: IChampionOnTeamState[] = [];

  for (const code of codes) {
    const champ = lookup.byCode.get(code);
    const displayName = champ?.display_name ?? `Unknown (${code})`;
    const present = selectedPlannerCodes.has(code);

    composition.push({
      code,
      displayName,
      present
    });

    if (!present) {
      missingChampions.push({
        code,
        displayName
      });
    }
  }

  let sortRatio: number;
  if (codes.length === 0) {
    sortRatio = Number.NEGATIVE_INFINITY;
  } else if (missingCount === 0) {
    sortRatio = Number.POSITIVE_INFINITY;
  } else {
    sortRatio = matchedCount / missingCount;
  }

  return {
    team,
    matchedCount,
    missingCount,
    missingChampions,
    composition,
    sortRatio
  };
}

export function rankSavedTeamsForPlay(
  teams: ReadonlyArray<ISavedTeam>,
  selectedPlannerCodes: ReadonlySet<number>,
  lookup: ITftChampionLookup
): ReadonlyArray<IRankedPlayTeam> {
  const set17Teams = teams.filter((t) => t.setId === 'TFTSet17');
  const rows = set17Teams.map((team) =>
    buildRankRow(team, selectedPlannerCodes, lookup)
  );

  return [...rows].sort(compareRankedPlayTeams);
}
