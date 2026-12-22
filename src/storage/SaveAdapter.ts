/**
 * Cloud-ready persistence abstraction.
 * Phase 1 uses localStorage via LocalSaveAdapter.
 * Future phases can plug in Supabase/Firebase by implementing this interface.
 */
export interface SaveAdapter<T> {
  readonly id: string;
  load(): T | null;
  save(state: T): void;
  clear(): void;
  exportToJson(state: T): string;
  importFromJson(raw: string): T | null;
}
