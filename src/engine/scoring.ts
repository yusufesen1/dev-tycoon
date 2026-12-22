import {
  AUDIENCE_MAP,
  MONETIZATION_MAP,
  PRODUCT_TYPE_MAP,
  STYLE_MAP,
} from '../data/products';
import {
  ARCHITECTURE_MAP,
  AUDIENCE_MONETIZATION_AFFINITY,
  FRAMEWORK_MAP,
  LANGUAGE_MAP,
  TYPE_AUDIENCE_AFFINITY,
  TYPE_LANGUAGE_AFFINITY,
} from '../data/techStack';
import type {
  ActiveProject,
  ArchitectureId,
  AudienceId,
  Employee,
  FrameworkId,
  LanguageId,
  MonetizationId,
  ProductStyleId,
  ProductTypeId,
  ProjectPhase,
} from '../types/game';

export interface SynergyInput {
  type: ProductTypeId;
  language: LanguageId;
  framework: FrameworkId;
  architecture: ArchitectureId;
  audience: AudienceId;
  monetization: MonetizationId;
  style: ProductStyleId;
}

export function calculateSynergy(spec: SynergyInput): number {
  const langAff = TYPE_LANGUAGE_AFFINITY[spec.type][spec.language];
  const audAff = TYPE_AUDIENCE_AFFINITY[spec.type][spec.audience];
  const monAff = AUDIENCE_MONETIZATION_AFFINITY[spec.audience][spec.monetization];
  const fwDef = FRAMEWORK_MAP[spec.framework];
  const fwBonus = fwDef.preferredTypes.includes(spec.type) ? 1.12 : 0.94;
  const raw = langAff * audAff * monAff * fwBonus;
  return Math.max(0.6, Math.min(1.45, Number(raw.toFixed(2))));
}

export function calculateDevCost(spec: SynergyInput): number {
  const typeDef = PRODUCT_TYPE_MAP[spec.type];
  const langDef = LANGUAGE_MAP[spec.language];
  const fwDef = FRAMEWORK_MAP[spec.framework];
  const archDef = ARCHITECTURE_MAP[spec.architecture];
  const styleDef = STYLE_MAP[spec.style];
  const base = typeDef.baseCost + langDef.costAdd + fwDef.costAdd + archDef.costAdd;
  return Math.round(base * styleDef.costMult);
}

export function getPhaseFromProgress(progress: number): ProjectPhase {
  if (progress >= 100) return 'ready';
  if (progress >= 78) return 'testing';
  if (progress >= 38) return 'coding';
  if (progress >= 15) return 'design';
  return 'concept';
}

export function computeTeamStats(employees: Employee[], projectType: ProductTypeId): {
  speed: number;
  quality: number;
  devopsBonus: number;
} {
  // The boss always contributes base stats even when solo!
  let speed = 16;
  let quality = 15;
  let devopsBonus = 0;

  for (const emp of employees) {
    if (emp.training) continue;
    const energyFactor = 0.5 + 0.5 * (emp.energy / 100);
    let roleMult = 1.0;
    if (projectType === 'ai' && emp.role === 'aiml') roleMult = 1.35;
    if (projectType === 'web' && (emp.role === 'frontend' || emp.role === 'uiux')) roleMult = 1.25;
    if (projectType === 'mobile' && (emp.role === 'frontend' || emp.role === 'uiux')) roleMult = 1.25;
    if (projectType === 'saas' && (emp.role === 'backend' || emp.role === 'devops')) roleMult = 1.25;
    if (projectType === 'devtool' && (emp.role === 'backend' || emp.role === 'devops')) roleMult = 1.25;

    const certMult = 1 + emp.certificates * 0.08 + (emp.hasMasters ? 0.22 : 0);
    speed += emp.speed * energyFactor * roleMult * certMult * 0.55;
    quality += emp.quality * energyFactor * roleMult * certMult * 0.45;
    if (emp.role === 'devops') {
      devopsBonus += 0.08 * emp.level;
    }
  }

  return { speed, quality, devopsBonus };
}

export function calculateLaunchRating(project: ActiveProject): number {
  const bugPenalty = Math.min(28, project.bugs * 2.2);
  const raw = project.quality * 0.85 * project.synergy - bugPenalty + 14;
  return Math.max(20, Math.min(100, Math.round(raw)));
}

export function calculateMaxPotentialUsers(
  spec: SynergyInput,
  rating: number,
  reputation: number,
  trendProduct: ProductTypeId,
): number {
  const typeDef = PRODUCT_TYPE_MAP[spec.type];
  const audDef = AUDIENCE_MAP[spec.audience];
  const monDef = MONETIZATION_MAP[spec.monetization];
  const archDef = ARCHITECTURE_MAP[spec.architecture];

  const trendMult = spec.type === trendProduct ? 1.35 : 1.0;
  const ratingMult = 0.45 + Math.pow(rating / 100, 1.45) * 1.9;
  const repMult = 0.75 + (reputation / 100) * 1.1;

  return Math.max(
    180,
    Math.round(typeDef.baseDemand * audDef.mult * monDef.growthMult * archDef.scaleBonus * trendMult * ratingMult * repMult),
  );
}

export function calculateProductMonthlyRevenue(
  spec: SynergyInput,
  users: number,
  rating: number,
): number {
  const typeDef = PRODUCT_TYPE_MAP[spec.type];
  const audDef = AUDIENCE_MAP[spec.audience];
  const monDef = MONETIZATION_MAP[spec.monetization];
  const ratingFactor = 0.7 + (rating / 100) * 0.6;
  const arpu = typeDef.arpuBase * audDef.arpuMult * monDef.revMult * ratingFactor;
  return Math.round(users * arpu);
}

export function calculateProductMonthlyCost(spec: SynergyInput, users: number): number {
  const archDef = ARCHITECTURE_MAP[spec.architecture];
  const base = 40 + users * 0.09 * archDef.upkeepMult;
  return Math.round(base);
}
