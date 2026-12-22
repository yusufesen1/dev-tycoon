import type { Employee, LocalizedText, RoleId, TrainingKind } from '../types/game';

export interface RoleDef {
  id: RoleId;
  label: LocalizedText;
  short: string;
  color: string;
  baseSalary: number;
  baseSpeed: number;
  baseQuality: number;
}

export const ROLES: RoleDef[] = [
  {
    id: 'backend',
    label: { tr: 'Backend Uzmanı', en: 'Backend Engineer' },
    short: 'BE',
    color: '#41a6f6',
    baseSalary: 680,
    baseSpeed: 12,
    baseQuality: 14,
  },
  {
    id: 'frontend',
    label: { tr: 'Frontend Uzmanı', en: 'Frontend Engineer' },
    short: 'FE',
    color: '#38b764',
    baseSalary: 620,
    baseSpeed: 13,
    baseQuality: 12,
  },
  {
    id: 'uiux',
    label: { tr: 'UI/UX Tasarımcı', en: 'UI/UX Designer' },
    short: 'UX',
    color: '#ef7d57',
    baseSalary: 590,
    baseSpeed: 11,
    baseQuality: 15,
  },
  {
    id: 'devops',
    label: { tr: 'Cloud / DevOps', en: 'Cloud / DevOps' },
    short: 'OPS',
    color: '#ffcd75',
    baseSalary: 760,
    baseSpeed: 10,
    baseQuality: 16,
  },
  {
    id: 'aiml',
    label: { tr: 'AI / ML Uzmanı', en: 'AI / ML Engineer' },
    short: 'AI',
    color: '#b68ee8',
    baseSalary: 920,
    baseSpeed: 11,
    baseQuality: 19,
  },
];

export const ROLE_MAP = Object.fromEntries(ROLES.map((r) => [r.id, r])) as Record<RoleId, RoleDef>;

export interface TrainingDef {
  id: TrainingKind;
  cost: number;
  days: number;
  levelGain: number;
  speedGain: number;
  qualityGain: number;
  label: LocalizedText;
}

export const TRAININGS: TrainingDef[] = [
  {
    id: 'training',
    cost: 450,
    days: 8,
    levelGain: 1,
    speedGain: 3,
    qualityGain: 3,
    label: { tr: 'Eğitim', en: 'Training' },
  },
  {
    id: 'certificate',
    cost: 1200,
    days: 14,
    levelGain: 1,
    speedGain: 4,
    qualityGain: 6,
    label: { tr: 'Sertifika', en: 'Certificate' },
  },
  {
    id: 'masters',
    cost: 3400,
    days: 26,
    levelGain: 2,
    speedGain: 6,
    qualityGain: 12,
    label: { tr: 'Yüksek Lisans', en: "Master's Degree" },
  },
];

export const TRAINING_MAP = Object.fromEntries(TRAININGS.map((t) => [t.id, t])) as Record<TrainingKind, TrainingDef>;

const FIRST_NAMES = [
  'Deniz', 'Mert', 'Elif', 'Kerem', 'Zeynep', 'Can', 'Ada', 'Emre', 'Selin', 'Burak',
  'Alex', 'Maya', 'Liam', 'Nora', 'Lucas', 'Sora', 'Elena', 'Noah', 'Aria', 'Leo',
];
const LAST_NAMES = [
  'Yılmaz', 'Kaya', 'Demir', 'Çelik', 'Aydın', 'Öztürk', 'Aksoy', 'Koç',
  'Chen', 'Patel', 'Park', 'Miller', 'Silva', 'Kowalski', 'Vega', 'Sato',
];

let uidCounter = 1;

export function generateCandidate(maxLevel = 2): Employee {
  const role = ROLES[Math.floor(Math.random() * ROLES.length)];
  const level = 1 + Math.floor(Math.random() * Math.max(1, maxLevel));
  const first = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
  const last = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  const variance = () => Math.floor(Math.random() * 5) - 1;

  return {
    id: `emp_${Date.now()}_${uidCounter++}_${Math.floor(Math.random() * 999)}`,
    name: `${first} ${last}`,
    role: role.id,
    level,
    speed: Math.max(8, role.baseSpeed + (level - 1) * 3 + variance()),
    quality: Math.max(9, role.baseQuality + (level - 1) * 4 + variance()),
    salary: Math.round(role.baseSalary * (1 + (level - 1) * 0.35) + Math.random() * 140),
    energy: 100,
    certificates: level >= 3 ? 1 : 0,
    hasMasters: level >= 5,
    avatarSeed: Math.floor(Math.random() * 10000),
    training: null,
  };
}

export function generateCandidatePool(count = 4, maxLevel = 2): Employee[] {
  return Array.from({ length: count }, () => generateCandidate(maxLevel));
}
