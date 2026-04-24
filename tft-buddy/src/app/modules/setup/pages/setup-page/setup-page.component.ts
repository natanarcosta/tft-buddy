import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatListModule } from '@angular/material/list';
import { RouterLink } from '@angular/router';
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

function normalizeTeamCode(code: string): string {
  return code.trim().toUpperCase();
}

@Component({
  selector: 'app-setup-page',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatDialogModule, MatListModule, RouterLink],
  templateUrl: './setup-page.component.html',
  styleUrl: './setup-page.component.scss',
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

        const duplicated = this.store
          .getSnapshot()
          .some((team) => normalizeTeamCode(team.code) === normalizeTeamCode(result.code));

        if (duplicated) {
          window.alert('A team with this exact code already exists.');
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

  onDelete(team: ISavedTeam): void {
    const label = team.name ?? team.code;
    const shouldDelete = window.confirm(`Do you really want to delete "${label}"?`);

    if (!shouldDelete) {
      return;
    }

    this.store.remove(team.id);
  }
}
