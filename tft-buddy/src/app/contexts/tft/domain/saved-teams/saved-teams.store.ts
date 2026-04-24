import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable } from 'rxjs';

import { ISavedTeam } from './saved-team.models';

const STORAGE_KEY = 'tft-buddy:saved-teams:v1';

function safeParseJson(value: string | null): unknown {
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
}

function isSavedTeam(value: unknown): value is ISavedTeam {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const v = value as { [k: string]: unknown };

  return (
    typeof v['id'] === 'string' &&
    typeof v['setId'] === 'string' &&
    typeof v['code'] === 'string' &&
    Array.isArray(v['championCodes'])
  );
}

function loadFromStorage(): ISavedTeam[] {
  const raw = safeParseJson(localStorage.getItem(STORAGE_KEY));
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw.filter(isSavedTeam);
}

function saveToStorage(teams: ReadonlyArray<ISavedTeam>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(teams));
}

@Injectable({
  providedIn: 'root'
})
export class SavedTeamsStore {
  private readonly isBrowser: boolean;
  private readonly teamsSubject: BehaviorSubject<ReadonlyArray<ISavedTeam>>;

  readonly teams$: Observable<ReadonlyArray<ISavedTeam>>;

  constructor(@Inject(PLATFORM_ID) platformId: object) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.teamsSubject = new BehaviorSubject<ReadonlyArray<ISavedTeam>>(
      this.isBrowser ? loadFromStorage() : []
    );
    this.teams$ = this.teamsSubject.asObservable();
  }

  getSnapshot(): ReadonlyArray<ISavedTeam> {
    return this.teamsSubject.getValue();
  }

  upsert(team: ISavedTeam): void {
    const current = this.teamsSubject.getValue();
    const index = current.findIndex((t) => t.id === team.id);

    const next = index === -1 ? [...current, team] : current.map((t) => (t.id === team.id ? team : t));

    this.teamsSubject.next(next);
    if (this.isBrowser) {
      saveToStorage(next);
    }
  }

  remove(id: string): void {
    const current = this.teamsSubject.getValue();
    const next = current.filter((t) => t.id !== id);

    this.teamsSubject.next(next);
    if (this.isBrowser) {
      saveToStorage(next);
    }
  }

  reset(): void {
    const next: ISavedTeam[] = [];
    this.teamsSubject.next(next);
    if (this.isBrowser) {
      saveToStorage(next);
    }
  }
}
