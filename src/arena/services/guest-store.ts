import { ARENA_STORAGE } from '../constants';

export function loadCompletedLevelIds(): string[] {
  try {
    const raw = localStorage.getItem(ARENA_STORAGE.codeCompleted);
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveCompletedLevelIds(ids: string[]): void {
  localStorage.setItem(ARENA_STORAGE.codeCompleted, JSON.stringify(ids));
}