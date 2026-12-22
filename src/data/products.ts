import type {
  AudienceId,
  LocalizedText,
  MonetizationId,
  ProductStyleId,
  ProductTypeId,
} from '../types/game';

export interface ProductTypeDef {
  id: ProductTypeId;
  label: LocalizedText;
  baseCost: number;
  baseDemand: number;
  arpuBase: number; // average monthly revenue per user
  complexity: number;
  color: string;
}

export const PRODUCT_TYPES: ProductTypeDef[] = [
  {
    id: 'web',
    label: { tr: 'Web Uygulaması', en: 'Web App' },
    baseCost: 800,
    baseDemand: 1800,
    arpuBase: 1.6,
    complexity: 1.0,
    color: '#41a6f6',
  },
  {
    id: 'mobile',
    label: { tr: 'Mobil Uygulama', en: 'Mobile App' },
    baseCost: 1100,
    baseDemand: 3200,
    arpuBase: 1.2,
    complexity: 1.15,
    color: '#38b764',
  },
  {
    id: 'saas',
    label: { tr: 'SaaS Platformu', en: 'SaaS Platform' },
    baseCost: 1600,
    baseDemand: 1200,
    arpuBase: 5.5,
    complexity: 1.3,
    color: '#ffcd75',
  },
  {
    id: 'ai',
    label: { tr: 'AI Ürünü', en: 'AI Product' },
    baseCost: 2400,
    baseDemand: 2000,
    arpuBase: 6.8,
    complexity: 1.55,
    color: '#b68ee8',
  },
  {
    id: 'devtool',
    label: { tr: 'Geliştirici Aracı', en: 'DevTool' },
    baseCost: 1300,
    baseDemand: 950,
    arpuBase: 4.8,
    complexity: 1.25,
    color: '#ef7d57',
  },
];

export const AUDIENCES: { id: AudienceId; label: LocalizedText; mult: number; arpuMult: number }[] = [
  { id: 'b2c', label: { tr: 'Bireysel (B2C)', en: 'Consumers (B2C)' }, mult: 1.65, arpuMult: 0.65 },
  { id: 'smb', label: { tr: 'KOBİ (SMB)', en: 'SMB Teams' }, mult: 1.0, arpuMult: 1.25 },
  { id: 'enterprise', label: { tr: 'Kurumsal', en: 'Enterprise' }, mult: 0.52, arpuMult: 2.9 },
  { id: 'dev', label: { tr: 'Geliştiriciler', en: 'Developers' }, mult: 0.85, arpuMult: 1.5 },
];

export const MONETIZATIONS: { id: MonetizationId; label: LocalizedText; revMult: number; growthMult: number }[] = [
  { id: 'subscription', label: { tr: 'Abonelik', en: 'Subscription' }, revMult: 1.25, growthMult: 0.95 },
  { id: 'freemium', label: { tr: 'Freemium', en: 'Freemium' }, revMult: 0.92, growthMult: 1.4 },
  { id: 'license', label: { tr: 'Tek Seferlik Lisans', en: 'One-Time License' }, revMult: 1.05, growthMult: 0.85 },
  { id: 'ads', label: { tr: 'Reklam Destekli', en: 'Ad-Supported' }, revMult: 0.72, growthMult: 1.55 },
  { id: 'api', label: { tr: 'Kullanım Bazlı (API)', en: 'Usage-Based (API)' }, revMult: 1.35, growthMult: 0.9 },
];

export const PRODUCT_STYLES: {
  id: ProductStyleId;
  label: LocalizedText;
  costMult: number;
  speedMult: number;
  qualityMult: number;
  bugMult: number;
}[] = [
  {
    id: 'mvp',
    label: { tr: 'Hızlı MVP', en: 'Fast MVP' },
    costMult: 0.75,
    speedMult: 1.35,
    qualityMult: 0.86,
    bugMult: 1.4,
  },
  {
    id: 'balanced',
    label: { tr: 'Dengeli', en: 'Balanced' },
    costMult: 1.0,
    speedMult: 1.0,
    qualityMult: 1.0,
    bugMult: 1.0,
  },
  {
    id: 'enterprise_grade',
    label: { tr: 'Kurumsal Kalite', en: 'Enterprise Grade' },
    costMult: 1.45,
    speedMult: 0.76,
    qualityMult: 1.24,
    bugMult: 0.65,
  },
];

export const PRODUCT_TYPE_MAP = Object.fromEntries(PRODUCT_TYPES.map((p) => [p.id, p])) as Record<ProductTypeId, ProductTypeDef>;
export const AUDIENCE_MAP = Object.fromEntries(AUDIENCES.map((a) => [a.id, a])) as Record<AudienceId, (typeof AUDIENCES)[number]>;
export const MONETIZATION_MAP = Object.fromEntries(MONETIZATIONS.map((m) => [m.id, m])) as Record<MonetizationId, (typeof MONETIZATIONS)[number]>;
export const STYLE_MAP = Object.fromEntries(PRODUCT_STYLES.map((s) => [s.id, s])) as Record<ProductStyleId, (typeof PRODUCT_STYLES)[number]>;
