import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { BehaviorSubject, combineLatest, map, Observable, startWith } from 'rxjs';

import { buildChampionLookup } from '@contexts/tft/domain/champions/tft-champion-lookup';
import {
  IRankedPlayTeam,
  rankSavedTeamsForPlay
} from '@contexts/tft/domain/play/saved-team-play.ranking';
import { SavedTeamsStore } from '@contexts/tft/domain/saved-teams/saved-teams.store';
import { TftSetRepositoryService } from '@contexts/tft/data-access/tft-set-repository.service';
import { ITftChampion } from '@contexts/tft/models/tft-set.models';
import { PlayTeamRankLabelPipe } from '@shared/pipes/play-team-rank-label.pipe';

function normalizeQuery(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .toLowerCase()
    .trim();
}

export interface IPlayChampionRow {
  readonly champion: ITftChampion;
  readonly selected: boolean;
}

export interface IPlayPageViewModel {
  readonly championRows: ReadonlyArray<IPlayChampionRow>;
  readonly rankedRows: ReadonlyArray<IRankedPlayTeam>;
  readonly savedTeamCount: number;
  readonly hasNonSet17Teams: boolean;
}

@Component({
  selector: 'app-play-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    RouterLink,
    MatButtonModule,
    PlayTeamRankLabelPipe
  ],
  templateUrl: './play-page.component.html',
  styleUrl: './play-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PlayPageComponent {
  private readonly setRepo = inject(TftSetRepositoryService);
  private readonly store = inject(SavedTeamsStore);

  readonly searchControl = new FormControl<string>('', { nonNullable: true });

  private readonly query$: Observable<string> = this.searchControl.valueChanges.pipe(
    startWith(this.searchControl.value),
    map(normalizeQuery)
  );

  private readonly selectedPlannerCodesSubject = new BehaviorSubject<
    ReadonlySet<number>
  >(new Set());

  readonly vm$: Observable<IPlayPageViewModel> = combineLatest([
    this.setRepo.getSet17Champions$(),
    this.store.teams$,
    this.selectedPlannerCodesSubject.asObservable(),
    this.query$
  ]).pipe(
    map(([champions, teams, selected, query]) => {
      const filtered = query
        ? champions.filter((c) => {
            const name = normalizeQuery(c.display_name);
            const id = normalizeQuery(c.character_id);
            return name.includes(query) || id.includes(query);
          })
        : champions;

      const sorted = [...filtered].sort((a, b) =>
        a.display_name.localeCompare(b.display_name)
      );
      const lookup = buildChampionLookup(champions);
      const championRows: IPlayChampionRow[] = sorted.map((champion) => ({
        champion,
        selected: selected.has(champion.team_planner_code)
      }));

      const rankedRows = rankSavedTeamsForPlay(teams, selected, lookup);
      const hasNonSet17Teams = teams.some((t) => t.setId !== 'TFTSet17');

      return {
        championRows,
        rankedRows,
        savedTeamCount: teams.length,
        hasNonSet17Teams
      };
    })
  );

  onTogglePlannerCode(code: number): void {
    const current = this.selectedPlannerCodesSubject.getValue();
    const next = new Set(current);

    if (next.has(code)) {
      next.delete(code);
    } else {
      next.add(code);
    }

    this.selectedPlannerCodesSubject.next(next);
  }

  onResetSelection(): void {
    this.selectedPlannerCodesSubject.next(new Set());
  }
}
