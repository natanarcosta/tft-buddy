import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatListModule } from '@angular/material/list';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ISavedTeam } from '@contexts/tft/domain/saved-teams/saved-team.models';
import { SavedTeamsStore } from '@contexts/tft/domain/saved-teams/saved-teams.store';

import { SavedTeamDialogComponent, ISavedTeamDialogResult } from '../../components/saved-team-dialog/saved-team-dialog.component';

function createId(): string {
  if ('randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

@Component({
  selector: 'app-setup-page',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatDialogModule, MatListModule],
  template: `
    <div>
      <button mat-flat-button color="primary" type="button" (click)="onAdd()">Add team</button>
    </div>

    <mat-list>
      @for (team of teams$ | async; track team.id) {
        <mat-list-item>
          <div style="display: flex; width: 100%; align-items: center; justify-content: space-between; gap: 12px;">
            <div style="display: flex; flex-direction: column;">
              <div>{{ team.name ?? team.code }}</div>
              <div>{{ team.setId }}</div>
            </div>

            <div style="display: flex; gap: 8px;">
              <button mat-button type="button" (click)="onEdit(team)">Edit</button>
              <button mat-button type="button" (click)="onDelete(team.id)">Delete</button>
            </div>
          </div>
        </mat-list-item>
      }
    </mat-list>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SetupPageComponent {
  private readonly store = inject(SavedTeamsStore);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);

  readonly teams$: Observable<ReadonlyArray<ISavedTeam>> = this.store.teams$;

  onAdd(): void {
    const ref = this.dialog.open(SavedTeamDialogComponent, {
      data: {}
    });

    ref.afterClosed().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (result: ISavedTeamDialogResult | undefined) => {
        if (!result) {
          return;
        }

        this.store.upsert({
          id: createId(),
          name: result.name,
          code: result.code,
          setId: result.setId,
          championCodes: result.championCodes
        });
      }
    });
  }

  onEdit(team: ISavedTeam): void {
    const ref = this.dialog.open(SavedTeamDialogComponent, {
      data: {
        team
      }
    });

    ref.afterClosed().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (result: ISavedTeamDialogResult | undefined) => {
        if (!result) {
          return;
        }

        this.store.upsert({
          id: team.id,
          name: result.name,
          code: result.code,
          setId: result.setId,
          championCodes: result.championCodes
        });
      }
    });
  }

  onDelete(id: string): void {
    this.store.remove(id);
  }
}
