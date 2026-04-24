export type TTftTeamCodeVersion = 1 | 2;

export interface ITftTeamCodeDecoded {
  version: TTftTeamCodeVersion;
  setId: string;
  championCodes: number[];
}
