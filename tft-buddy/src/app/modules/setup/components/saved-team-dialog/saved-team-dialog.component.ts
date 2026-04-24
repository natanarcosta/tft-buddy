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
  templateUrl: './saved-team-dialog.component.html',
  styleUrl: './saved-team-dialog.component.scss',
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
