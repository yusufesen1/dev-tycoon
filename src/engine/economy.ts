import { INFRA_TIERS } from '../data/infrastructure';
import type { GameSnapshot } from '../types/game';

export interface EconomySummary {
  totalUsers: number;
  serverCapacity: number;
  loadPercent: number;
  isOverloaded: boolean;
  productRevenue: number;
  cloudRevenue: number;
  monthlyIncome: number;
  salaries: number;
  productCosts: number;
  infraCost: number;
  monthlyExpense: number;
  monthlyNet: number;
  devopsReduction: number;
}

export function computeEconomy(state: Pick<GameSnapshot, 'products' | 'employees' | 'infraTier'>): EconomySummary {
  const infra = INFRA_TIERS[Math.min(INFRA_TIERS.length - 1, Math.max(0, state.infraTier))];
  const devopsReduction = Math.min(
    0.4,
    state.employees
      .filter((e) => e.role === 'devops' && !e.training)
      .reduce((sum, e) => sum + 0.04 + e.level * 0.015, 0),
  );

  const totalUsers = state.products.reduce((sum, p) => sum + Math.round(p.users), 0);
  const serverCapacity = Math.round(infra.capacity * (1 + devopsReduction * 0.8));
  const loadPercent = serverCapacity > 0 ? Math.min(150, Math.round((totalUsers / serverCapacity) * 100)) : 0;
  const isOverloaded = totalUsers > serverCapacity * 0.9;

  const productRevenue = state.products.reduce((sum, p) => sum + p.monthlyRevenue, 0);
  const cloudRevenue = infra.cloudRentalIncome;
  const monthlyIncome = productRevenue + cloudRevenue;

  const salaries = state.employees.reduce((sum, e) => sum + e.salary, 0);
  const productCosts = Math.round(
    state.products.reduce((sum, p) => sum + p.monthlyCost, 0) * (1 - devopsReduction * 0.5),
  );
  const infraCost = Math.round(infra.monthlyUpkeep * (1 - devopsReduction * 0.35));
  const monthlyExpense = salaries + productCosts + infraCost;
  const monthlyNet = monthlyIncome - monthlyExpense;

  return {
    totalUsers,
    serverCapacity,
    loadPercent,
    isOverloaded,
    productRevenue,
    cloudRevenue,
    monthlyIncome,
    salaries,
    productCosts,
    infraCost,
    monthlyExpense,
    monthlyNet,
    devopsReduction,
  };
}

export function calculateOfflineEarnings(
  secondsAway: number,
  monthlyNet: number,
  currentUsers: number,
  capacity: number,
): { clampedSeconds: number; earned: number; usersGained: number } {
  const MAX_SECONDS = 8 * 60 * 60; // Cap offline rewards at 8 hours
  const MIN_SECONDS = 45;
  if (secondsAway < MIN_SECONDS || monthlyNet <= 0) {
    return { clampedSeconds: 0, earned: 0, usersGained: 0 };
  }
  const clampedSeconds = Math.min(MAX_SECONDS, Math.floor(secondsAway));
  // Each real second at 1x speed is roughly 1.2 game days -> 1 month is ~25 seconds
  const simulatedMonths = (clampedSeconds / 25) * 0.35; // 35% offline efficiency for balance
  const earned = Math.max(0, Math.round(monthlyNet * simulatedMonths));
  const roomLeft = Math.max(0, capacity - currentUsers);
  const usersGained = Math.min(roomLeft, Math.round(currentUsers * 0.04 * Math.min(4, simulatedMonths)));
  return { clampedSeconds, earned, usersGained };
}

export function formatMoney(value: number): string {
  const abs = Math.abs(Math.round(value));
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 10_000) return `${sign}$${(abs / 1_000).toFixed(1)}K`;
  return `${sign}$${abs.toLocaleString('en-US')}`;
}

export function formatNumber(value: number): string {
  const abs = Math.abs(Math.round(value));
  if (abs >= 1_000_000) return `${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 10_000) return `${(abs / 1_000).toFixed(1)}K`;
  return abs.toLocaleString('en-US');
}
