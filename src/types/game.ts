import type { Locale } from '../i18n/types';

export type TabId = 'office' | 'products' | 'team' | 'infra' | 'company';
export type GameSpeed = 0 | 1 | 2 | 3;

export type ProductTypeId = 'web' | 'mobile' | 'saas' | 'ai' | 'devtool';
export type LanguageId = 'ts' | 'python' | 'go' | 'rust';
export type FrameworkId = 'nextjs' | 'flutter' | 'fastapi' | 'fiber';
export type ArchitectureId = 'monolith' | 'microservices' | 'serverless' | 'edge';
export type AudienceId = 'b2c' | 'smb' | 'enterprise' | 'dev';
export type MonetizationId = 'subscription' | 'freemium' | 'license' | 'ads' | 'api';
export type ProductStyleId = 'mvp' | 'balanced' | 'enterprise_grade';

export type RoleId = 'backend' | 'frontend' | 'uiux' | 'devops' | 'aiml';
export type TrainingKind = 'training' | 'certificate' | 'masters';

export interface LocalizedText {
  tr: string;
  en: string;
}

export interface ProductSpec {
  id: string;
  name: string;
  type: ProductTypeId;
  language: LanguageId;
  framework: FrameworkId;
  architecture: ArchitectureId;
  audience: AudienceId;
  monetization: MonetizationId;
  style: ProductStyleId;
}

export type ProjectPhase = 'concept' | 'design' | 'coding' | 'testing' | 'ready';

export interface ActiveProject extends ProductSpec {
  progress: number; // 0 to 100
  phase: ProjectPhase;
  quality: number; // 0 to 100+
  bugs: number;
  synergy: number; // 0.6 to 1.45
  devCost: number;
  startedDay: number;
}

export interface LiveProduct extends ProductSpec {
  version: number;
  rating: number; // 0 to 100
  users: number;
  maxPotentialUsers: number;
  monthlyRevenue: number;
  monthlyCost: number;
  bugs: number;
  marketingBoostDays: number;
  launchedDay: number;
  synergy: number;
}

export interface ActiveTraining {
  kind: TrainingKind;
  daysLeft: number;
  totalDays: number;
}

export interface Employee {
  id: string;
  name: string;
  role: RoleId;
  level: number;
  speed: number;
  quality: number;
  salary: number;
  energy: number; // 0 to 100
  certificates: number;
  hasMasters: boolean;
  avatarSeed: number;
  training: ActiveTraining | null;
}

export interface LogEntry {
  id: string;
  day: number;
  kind: 'info' | 'good' | 'warn' | 'event';
  messageKey: string;
  params?: Record<string, string | number>;
}

export interface CashPoint {
  day: number;
  cash: number;
  net: number;
}

export interface OfflineReport {
  secondsAway: number;
  earned: number;
  usersGained: number;
}

export interface GameSnapshot {
  initialized: boolean;
  companyName: string;
  locale: Locale;
  soundEnabled: boolean;
  day: number;
  monthProgress: number; // 0..29
  cash: number;
  reputation: number; // 0..100
  infraTier: number; // 0..5
  trendProduct: ProductTypeId;
  activeProject: ActiveProject | null;
  products: LiveProduct[];
  employees: Employee[];
  candidates: Employee[];
  logs: LogEntry[];
  cashHistory: CashPoint[];
  lastSavedAt: number;
  totalEarned: number;
  overloadWarnedDay: number;
}
