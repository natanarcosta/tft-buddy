import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import {
  catchError,
  distinctUntilChanged,
  firstValueFrom,
  map,
  Observable,
  of,
  startWith,
  switchMap,
} from 'rxjs';

import { TeamCodeResolverService } from '@contexts/tft/domain/team-code/team-code.resolver.service';
import { ITftResolvedTeamCode } from '@contexts/tft/domain/team-code/team-code.resolver.service';
import { ISavedTeam } from '@contexts/tft/domain/saved-teams/saved-team.models';

export interface ISavedTeamDialogData {
  team?: ISavedTeam;
}

export interface ISavedTeamDialogResult {
  name?: string;
  code: string;
  setId: string;
  championCodes: number[];
}

@Component({
  selector: 'app-saved-team-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatListModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.team ? 'Edit team' : 'Add team' }}</h2>

    <div mat-dialog-content>
      <form [formGroup]="form">
        <mat-form-field appearance="fill" style="width: 100%">
          <mat-label>Name (optional)</mat-label>
          <input matInput formControlName="name" />
        </mat-form-field>

        <mat-form-field appearance="fill" style="width: 100%">
          <mat-label>Team code</mat-label>
          <input matInput formControlName="code" />
        </mat-form-field>
      </form>

      @if (resolved$ | async; as resolved) {
        <mat-list>
          @for (champ of resolved.champions; track champ.team_planner_code) {
            <mat-list-item>{{ champ.display_name }}</mat-list-item>
          }
        </mat-list>

        @if (resolved.missingChampionCodes.length > 0) {
          <div>Missing champion codes:</div>
          <mat-list>
            @for (code of resolved.missingChampionCodes; track code) {
              <mat-list-item>{{ code }}</mat-list-item>
            }
          </mat-list>
        }
      } @else {
        @if (error$ | async; as error) {
          <div>{{ error }}</div>
        }
      }
    </div>

    <div mat-dialog-actions align="end">
      <button mat-button type="button" (click)="onCancel()">Cancel</button>
      <button
        mat-flat-button
        color="primary"
        type="button"
        [disabled]="(canSave$ | async) !== true"
        (click)="onSave()"
      >
        Save
      </button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SavedTeamDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly resolver = inject(TeamCodeResolverService);
  private readonly dialogRef = inject(
    MatDialogRef<SavedTeamDialogComponent, ISavedTeamDialogResult>,
  );
  readonly data = inject<ISavedTeamDialogData>(MAT_DIALOG_DATA);

  readonly form = this.fb.group({
    name: this.fb.control<string | null>(null),
    code: this.fb.control<string>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  private readonly rawResolve$: Observable<ITftResolvedTeamCode | null> =
    this.form.controls.code.valueChanges.pipe(
      startWith(this.form.controls.code.value),
      map((v) => v.trim()),
      distinctUntilChanged(),
      switchMap((code) => {
        if (!code) {
          return of(null);
        }

        return this.resolver.resolve$(code).pipe(catchError(() => of(null)));
      }),
    );

  readonly resolved$: Observable<ITftResolvedTeamCode | null> =
    this.rawResolve$;

  readonly error$: Observable<string | null> =
    this.form.controls.code.valueChanges.pipe(
      startWith(this.form.controls.code.value),
      map((v) => v.trim()),
      distinctUntilChanged(),
      switchMap((code) => {
        if (!code) {
          return of(null);
        }

        return this.resolver.resolve$(code).pipe(
          map(() => null),
          catchError((err: unknown) =>
            of(err instanceof Error ? err.message : 'Invalid team code'),
          ),
        );
      }),
    );

  readonly canSave$: Observable<boolean> = this.resolved$.pipe(map((r) => !!r));

  constructor() {
    if (this.data.team) {
      this.form.patchValue({
        name: this.data.team.name ?? null,
        code: this.data.team.code,
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    const code = this.form.controls.code.value.trim();
    const name =
      (this.form.controls.name.value ?? undefined)?.trim() || undefined;

    firstValueFrom(this.resolver.resolve$(code)).then((resolved) => {
      this.dialogRef.close({
        name,
        code,
        setId: resolved.setId,
        championCodes: resolved.championCodes,
      });
    });
  }
}
