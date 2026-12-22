import type { SaveAdapter } from './SaveAdapter';

const STORAGE_KEY = 'byte_empire_save_v1';

export class LocalSaveAdapter<T> implements SaveAdapter<T> {
  readonly id = 'local-storage';

  load(): T | null {
    try {
      if (typeof window === 'undefined') return null;
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { version?: number; data?: T };
      if (!parsed || typeof parsed !== 'object' || !parsed.data) return null;
      return parsed.data;
    } catch {
      return null;
    }
  }

  save(state: T): void {
    try {
      if (typeof window === 'undefined') return;
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          version: 1,
          savedAt: Date.now(),
          data: state,
        }),
      );
    } catch {
      // Ignore quota errors gracefully
    }
  }

  clear(): void {
    try {
      if (typeof window === 'undefined') return;
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore errors
    }
  }

  exportToJson(state: T): string {
    return JSON.stringify(
      {
        game: 'BYTE_EMPIRE',
        version: 1,
        exportedAt: new Date().toISOString(),
        data: state,
      },
      null,
      2,
    );
  }

  importFromJson(raw: string): T | null {
    try {
      const parsed = JSON.parse(raw) as { game?: string; data?: T };
      if (!parsed || parsed.game !== 'BYTE_EMPIRE' || !parsed.data) return null;
      return parsed.data;
    } catch {
      return null;
    }
  }
}

export const defaultSaveAdapter = new LocalSaveAdapter<unknown>();
