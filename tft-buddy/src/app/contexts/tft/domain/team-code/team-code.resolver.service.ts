import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { TftSetRepositoryService } from '../../data-access/tft-set-repository.service';
import { ITftChampion } from '../../models/tft-set.models';
import { buildChampionLookup } from '../champions/tft-champion-lookup';
import { decodeTeamCode } from './team-code.parser';

export interface ITftResolvedTeamCode {
  setId: string;
  version: 1 | 2;
  championCodes: number[];
  champions: ITftChampion[];
  missingChampionCodes: number[];
}

@Injectable({
  providedIn: 'root'
})
export class TeamCodeResolverService {
  constructor(private readonly setRepo: TftSetRepositoryService) {}

  resolve$(code: string): Observable<ITftResolvedTeamCode> {
    const decoded = decodeTeamCode(code);

    if (decoded.setId === 'TFTSet17') {
      return this.resolveDecodedSet17$(decoded.version, decoded.setId, decoded.championCodes);
    }

    throw new Error('Unsupported set id');
  }

  resolveSet17$(code: string): Observable<ITftResolvedTeamCode> {
    const decoded = decodeTeamCode(code);
    if (decoded.setId !== 'TFTSet17') {
      throw new Error('Unsupported set id');
    }

    return this.resolveDecodedSet17$(decoded.version, decoded.setId, decoded.championCodes);
  }

  private resolveDecodedSet17$(
    version: 1 | 2,
    setId: string,
    championCodes: number[]
  ): Observable<ITftResolvedTeamCode> {
    return this.setRepo.getSet17Champions$().pipe(
      map((champions) => {
        const lookup = buildChampionLookup(champions);

        const resolved: ITftChampion[] = [];
        const missing: number[] = [];

        for (const championCode of championCodes) {
          const champ = lookup.byCode.get(championCode);
          if (champ) {
            resolved.push(champ);
          } else {
            missing.push(championCode);
          }
        }

        return {
          setId,
          version,
          championCodes,
          champions: resolved,
          missingChampionCodes: missing
        };
      })
    );
  }
}
