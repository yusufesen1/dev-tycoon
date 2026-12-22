import type {
  ArchitectureId,
  AudienceId,
  FrameworkId,
  LanguageId,
  LocalizedText,
  MonetizationId,
  ProductTypeId,
} from '../types/game';

export const LANGUAGES: { id: LanguageId; label: LocalizedText; costAdd: number; speedBonus: number; qualityBonus: number }[] = [
  { id: 'ts', label: { tr: 'TypeScript / JS', en: 'TypeScript / JS' }, costAdd: 0, speedBonus: 1.15, qualityBonus: 1.0 },
  { id: 'python', label: { tr: 'Python', en: 'Python' }, costAdd: 120, speedBonus: 1.08, qualityBonus: 1.05 },
  { id: 'go', label: { tr: 'Go (Golang)', en: 'Go (Golang)' }, costAdd: 240, speedBonus: 1.0, qualityBonus: 1.12 },
  { id: 'rust', label: { tr: 'Rust', en: 'Rust' }, costAdd: 420, speedBonus: 0.88, qualityBonus: 1.24 },
];

export const FRAMEWORKS: { id: FrameworkId; label: LocalizedText; costAdd: number; preferredTypes: ProductTypeId[] }[] = [
  { id: 'nextjs', label: { tr: 'React / Next.js', en: 'React / Next.js' }, costAdd: 100, preferredTypes: ['web', 'saas'] },
  { id: 'flutter', label: { tr: 'Flutter / RN', en: 'Flutter / RN' }, costAdd: 160, preferredTypes: ['mobile'] },
  { id: 'fastapi', label: { tr: 'FastAPI / PyTorch', en: 'FastAPI / PyTorch' }, costAdd: 280, preferredTypes: ['ai', 'saas'] },
  { id: 'fiber', label: { tr: 'Gin / Fiber / CLI', en: 'Gin / Fiber / CLI' }, costAdd: 220, preferredTypes: ['devtool', 'saas'] },
];

export const ARCHITECTURES: { id: ArchitectureId; label: LocalizedText; costAdd: number; scaleBonus: number; upkeepMult: number }[] = [
  { id: 'monolith', label: { tr: 'Monolit', en: 'Monolith' }, costAdd: 0, scaleBonus: 0.9, upkeepMult: 0.85 },
  { id: 'microservices', label: { tr: 'Mikroservis', en: 'Microservices' }, costAdd: 350, scaleBonus: 1.2, upkeepMult: 1.2 },
  { id: 'serverless', label: { tr: 'Serverless', en: 'Serverless' }, costAdd: 280, scaleBonus: 1.15, upkeepMult: 1.0 },
  { id: 'edge', label: { tr: 'Edge / Dağıtık', en: 'Edge / Distributed' }, costAdd: 520, scaleBonus: 1.35, upkeepMult: 1.3 },
];

/** Ideal pairings used to reward smart architecture decisions without locking players out */
export const TYPE_LANGUAGE_AFFINITY: Record<ProductTypeId, Record<LanguageId, number>> = {
  web: { ts: 1.14, python: 0.96, go: 1.02, rust: 0.98 },
  mobile: { ts: 1.12, python: 0.88, go: 0.96, rust: 1.04 },
  saas: { ts: 1.1, python: 1.02, go: 1.14, rust: 1.08 },
  ai: { ts: 0.92, python: 1.2, go: 0.98, rust: 1.1 },
  devtool: { ts: 1.04, python: 0.96, go: 1.16, rust: 1.2 },
};

export const TYPE_AUDIENCE_AFFINITY: Record<ProductTypeId, Record<AudienceId, number>> = {
  web: { b2c: 1.12, smb: 1.08, enterprise: 0.96, dev: 0.94 },
  mobile: { b2c: 1.2, smb: 0.98, enterprise: 0.9, dev: 0.86 },
  saas: { b2c: 0.9, smb: 1.18, enterprise: 1.16, dev: 1.05 },
  ai: { b2c: 1.05, smb: 1.08, enterprise: 1.15, dev: 1.12 },
  devtool: { b2c: 0.8, smb: 1.0, enterprise: 1.12, dev: 1.22 },
};

export const AUDIENCE_MONETIZATION_AFFINITY: Record<AudienceId, Record<MonetizationId, number>> = {
  b2c: { subscription: 0.95, freemium: 1.18, license: 0.92, ads: 1.16, api: 0.78 },
  smb: { subscription: 1.18, freemium: 1.05, license: 1.02, ads: 0.82, api: 1.02 },
  enterprise: { subscription: 1.18, freemium: 0.82, license: 1.15, ads: 0.72, api: 1.14 },
  dev: { subscription: 1.06, freemium: 1.14, license: 1.1, ads: 0.8, api: 1.2 },
};

export const LANGUAGE_MAP = Object.fromEntries(LANGUAGES.map((l) => [l.id, l])) as Record<LanguageId, (typeof LANGUAGES)[number]>;
export const FRAMEWORK_MAP = Object.fromEntries(FRAMEWORKS.map((f) => [f.id, f])) as Record<FrameworkId, (typeof FRAMEWORKS)[number]>;
export const ARCHITECTURE_MAP = Object.fromEntries(ARCHITECTURES.map((a) => [a.id, a])) as Record<ArchitectureId, (typeof ARCHITECTURES)[number]>;
