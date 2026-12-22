import { tr } from './tr';
import { en } from './en';
import type { Locale, Translations } from './types';

export const dictionaries: Record<Locale, Translations> = { tr, en };

export function detectInitialLocale(): Locale {
  if (typeof navigator !== 'undefined') {
    const lang = navigator.language?.toLowerCase() ?? 'en';
    if (lang.startsWith('tr')) return 'tr';
  }
  return 'en';
}

export function formatTemplate(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    params[key] !== undefined ? String(params[key]) : `{${key}}`,
  );
}
