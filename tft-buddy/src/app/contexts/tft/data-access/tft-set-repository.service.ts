import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable, shareReplay } from 'rxjs';

import { ITftChampion, ITftSetDataFile } from '../models/tft-set.models';

@Injectable({
  providedIn: 'root'
})
export class TftSetRepositoryService {
  private readonly set17$: Observable<ReadonlyArray<ITftChampion>> = this.http
    .get<ITftSetDataFile>('assets/data/tft_set_17.json')
    .pipe(
      map((data) => data.TFTSet17 ?? []),
      shareReplay({ bufferSize: 1, refCount: false })
    );

  constructor(private readonly http: HttpClient) {}

  getSet17Champions$(): Observable<ReadonlyArray<ITftChampion>> {
    return this.set17$;
  }
}
