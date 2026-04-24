export interface ITftTrait {
  name: string;
  id: string;
  amount: number;
}

export interface ITftChampion {
  path: string;
  character_id: string;
  tier: number;
  display_name: string;
  team_planner_code: number;
  traits: ITftTrait[];
  squareIconPath: string;
  squareSplashIconPath: string;
}

export interface ITftSetDataFile {
  TFTSet17: ITftChampion[];
}
