import { describe, expect, it } from 'vitest';
import { calculateOfflineEarnings, computeEconomy } from '../economy';
import { calculateDevCost, calculateSynergy } from '../scoring';

describe('scoring engine', () => {
  it('rewards strong product/tech/market synergy', () => {
    const good = calculateSynergy({
      type: 'ai',
      language: 'python',
      framework: 'fastapi',
      architecture: 'serverless',
      audience: 'enterprise',
      monetization: 'api',
      style: 'balanced',
    });
    const weak = calculateSynergy({
      type: 'ai',
      language: 'ts',
      framework: 'flutter',
      architecture: 'monolith',
      audience: 'b2c',
      monetization: 'api',
      style: 'balanced',
    });
    expect(good).toBeGreaterThan(weak);
    expect(good).toBeLessThanOrEqual(1.45);
    expect(weak).toBeGreaterThanOrEqual(0.6);
  });

  it('scales development cost by product style', () => {
    const mvp = calculateDevCost({
      type: 'saas',
      language: 'ts',
      framework: 'nextjs',
      architecture: 'monolith',
      audience: 'smb',
      monetization: 'subscription',
      style: 'mvp',
    });
    const ent = calculateDevCost({
      type: 'saas',
      language: 'ts',
      framework: 'nextjs',
      architecture: 'monolith',
      audience: 'smb',
      monetization: 'subscription',
      style: 'enterprise_grade',
    });
    expect(ent).toBeGreaterThan(mvp);
  });
});

describe('economy engine', () => {
  it('flags server overload above 90% capacity', () => {
    const econ = computeEconomy({
      infraTier: 0, // capacity 1500
      employees: [],
      products: [
        {
          id: 'p1',
          name: 'LoadTest',
          type: 'web',
          language: 'ts',
          framework: 'nextjs',
          architecture: 'monolith',
          audience: 'b2c',
          monetization: 'ads',
          style: 'balanced',
          version: 1,
          rating: 75,
          users: 1450,
          maxPotentialUsers: 2000,
          monthlyRevenue: 1500,
          monthlyCost: 200,
          bugs: 0,
          marketingBoostDays: 0,
          launchedDay: 1,
          synergy: 1.0,
        },
      ],
    });
    expect(econ.isOverloaded).toBe(true);
    expect(econ.loadPercent).toBeGreaterThan(90);
  });

  it('calculates bounded offline earnings', () => {
    const short = calculateOfflineEarnings(10, 5000, 100, 1500);
    expect(short.earned).toBe(0);

    const normal = calculateOfflineEarnings(300, 3000, 200, 1500);
    expect(normal.earned).toBeGreaterThan(0);
    expect(normal.usersGained).toBeGreaterThan(0);

    const capped = calculateOfflineEarnings(999999, 3000, 1400, 1500);
    expect(capped.clampedSeconds).toBe(8 * 60 * 60);
    expect(capped.usersGained).toBeLessThanOrEqual(100);
  });
});
