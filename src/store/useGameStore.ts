import { create } from 'zustand';
import { INFRA_TIERS } from '../data/infrastructure';
import { PRODUCT_TYPES, STYLE_MAP } from '../data/products';
import { generateCandidatePool, ROLE_MAP, TRAINING_MAP } from '../data/roles';
import { LANGUAGE_MAP } from '../data/techStack';
import { detectInitialLocale } from '../i18n/useTranslation';
import type { Locale } from '../i18n/types';
import { calculateOfflineEarnings, computeEconomy } from '../engine/economy';
import {
  calculateDevCost,
  calculateLaunchRating,
  calculateMaxPotentialUsers,
  calculateProductMonthlyCost,
  calculateProductMonthlyRevenue,
  calculateSynergy,
  computeTeamStats,
  getPhaseFromProgress,
  type SynergyInput,
} from '../engine/scoring';
import { playSfx } from '../engine/sound';
import { LocalSaveAdapter } from '../storage/localSaveAdapter';
import type { SaveAdapter } from '../storage/SaveAdapter';
import type {
  ActiveProject,
  GameSnapshot,
  GameSpeed,
  LiveProduct,
  LogEntry,
  OfflineReport,
  TabId,
  TrainingKind,
} from '../types/game';

const saveAdapter: SaveAdapter<GameSnapshot> = new LocalSaveAdapter<GameSnapshot>();

function makeLog(
  day: number,
  kind: LogEntry['kind'],
  messageKey: string,
  params?: Record<string, string | number>,
): LogEntry {
  return {
    id: `log_${day}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    day,
    kind,
    messageKey,
    params,
  };
}

function createFreshSnapshot(locale: Locale): GameSnapshot {
  return {
    initialized: false,
    companyName: '',
    locale,
    soundEnabled: true,
    day: 1,
    monthProgress: 0,
    cash: 6500,
    reputation: 20,
    infraTier: 0,
    trendProduct: 'web',
    activeProject: null,
    products: [],
    employees: [],
    candidates: generateCandidatePool(4, 2),
    logs: [],
    cashHistory: [{ day: 1, cash: 6500, net: 0 }],
    lastSavedAt: Date.now(),
    totalEarned: 0,
    overloadWarnedDay: -99,
  };
}

function loadInitialState(): { snapshot: GameSnapshot; offline: OfflineReport | null } {
  const saved = saveAdapter.load();
  if (!saved || !saved.initialized) {
    return { snapshot: createFreshSnapshot(detectInitialLocale()), offline: null };
  }
  const now = Date.now();
  const secondsAway = Math.max(0, (now - (saved.lastSavedAt ?? now)) / 1000);
  const econ = computeEconomy(saved);
  const offlineRes = calculateOfflineEarnings(
    secondsAway,
    econ.monthlyNet,
    econ.totalUsers,
    econ.serverCapacity,
  );
  const offline =
    offlineRes.clampedSeconds > 0
      ? {
          secondsAway: offlineRes.clampedSeconds,
          earned: offlineRes.earned,
          usersGained: offlineRes.usersGained,
        }
      : null;

  return {
    snapshot: { ...saved, lastSavedAt: now },
    offline,
  };
}

const initial = loadInitialState();

interface GameStore extends GameSnapshot {
  activeTab: TabId;
  speed: GameSpeed;
  offlineReport: OfflineReport | null;
  setActiveTab: (tab: TabId) => void;
  setSpeed: (speed: GameSpeed) => void;
  setLocale: (locale: Locale) => void;
  toggleSound: () => void;
  foundCompany: (name: string) => void;
  claimOfflineReport: () => void;
  tickDay: () => void;
  startProject: (name: string, spec: SynergyInput) => boolean;
  fixActiveBugs: () => void;
  launchActiveProject: () => void;
  patchProduct: (id: string) => boolean;
  promoteProduct: (id: string) => boolean;
  retireProduct: (id: string) => void;
  hireCandidate: (id: string) => boolean;
  fireEmployee: (id: string) => void;
  refreshCandidates: () => void;
  startTraining: (empId: string, kind: TrainingKind) => boolean;
  restEmployee: (empId: string) => void;
  upgradeInfra: () => boolean;
  saveNow: () => void;
  exportSave: () => string;
  importSave: (raw: string) => boolean;
  resetGame: () => void;
}

function extractSnapshot(s: GameStore): GameSnapshot {
  return {
    initialized: s.initialized,
    companyName: s.companyName,
    locale: s.locale,
    soundEnabled: s.soundEnabled,
    day: s.day,
    monthProgress: s.monthProgress,
    cash: s.cash,
    reputation: s.reputation,
    infraTier: s.infraTier,
    trendProduct: s.trendProduct,
    activeProject: s.activeProject,
    products: s.products,
    employees: s.employees,
    candidates: s.candidates,
    logs: s.logs,
    cashHistory: s.cashHistory,
    lastSavedAt: Date.now(),
    totalEarned: s.totalEarned,
    overloadWarnedDay: s.overloadWarnedDay,
  };
}

let ticksSinceSave = 0;

export const useGameStore = create<GameStore>((set, get) => ({
  ...initial.snapshot,
  activeTab: 'office',
  speed: 1,
  offlineReport: initial.offline,

  setActiveTab: (tab) => {
    playSfx('click', get().soundEnabled);
    set({ activeTab: tab });
  },

  setSpeed: (speed) => {
    playSfx('click', get().soundEnabled);
    set({ speed });
  },

  setLocale: (locale) => {
    set({ locale });
    saveAdapter.save(extractSnapshot(get()));
  },

  toggleSound: () => {
    const next = !get().soundEnabled;
    if (next) playSfx('click', true);
    set({ soundEnabled: next });
    saveAdapter.save(extractSnapshot(get()));
  },

  foundCompany: (name) => {
    const clean = name.trim() || 'ByteWorks';
    playSfx('launch', get().soundEnabled);
    set((s) => ({
      initialized: true,
      companyName: clean,
      logs: [makeLog(1, 'good', 'gameStarted', { company: clean }), ...s.logs].slice(0, 40),
      lastSavedAt: Date.now(),
    }));
    saveAdapter.save(extractSnapshot(get()));
  },

  claimOfflineReport: () => {
    const rep = get().offlineReport;
    if (!rep) return;
    playSfx('coin', get().soundEnabled);
    set((s) => {
      const products = s.products.map((p, idx) =>
        idx === 0 ? { ...p, users: p.users + rep.usersGained } : p,
      );
      return {
        cash: s.cash + rep.earned,
        totalEarned: s.totalEarned + rep.earned,
        products,
        offlineReport: null,
      };
    });
    saveAdapter.save(extractSnapshot(get()));
  },

  tickDay: () => {
    const state = get();
    if (!state.initialized || state.speed === 0) return;

    const nextDay = state.day + 1;
    let monthProgress = state.monthProgress + 1;
    let cash = state.cash;
    let totalEarned = state.totalEarned;
    let reputation = state.reputation;
    let trendProduct = state.trendProduct;
    let overloadWarnedDay = state.overloadWarnedDay;
    let logs = state.logs;
    let cashHistory = state.cashHistory;

    const pushLog = (kind: LogEntry['kind'], key: string, params?: Record<string, string | number>) => {
      logs = [makeLog(nextDay, kind, key, params), ...logs].slice(0, 40);
    };

    // 1. Update Employees (energy & training)
    const employees = state.employees.map((emp) => {
      if (emp.training) {
        const left = emp.training.daysLeft - 1;
        if (left <= 0) {
          const def = TRAINING_MAP[emp.training.kind];
          const updated = {
            ...emp,
            level: emp.level + def.levelGain,
            speed: emp.speed + def.speedGain,
            quality: emp.quality + def.qualityGain,
            salary: Math.round(emp.salary * 1.12),
            certificates: emp.certificates + (emp.training.kind === 'certificate' ? 1 : 0),
            hasMasters: emp.hasMasters || emp.training.kind === 'masters',
            training: null,
          };
          pushLog('good', 'trainingDone', { name: emp.name, level: updated.level });
          return updated;
        }
        return { ...emp, training: { ...emp.training, daysLeft: left } };
      }
      const energyDelta = state.activeProject ? -1.4 : 3.2;
      return {
        ...emp,
        energy: Math.max(15, Math.min(100, emp.energy + energyDelta)),
      };
    });

    // 2. Advance Active Project
    let activeProject: ActiveProject | null = state.activeProject;
    if (activeProject && activeProject.phase !== 'ready') {
      const team = computeTeamStats(employees, activeProject.type);
      const langDef = LANGUAGE_MAP[activeProject.language];
      const styleDef = STYLE_MAP[activeProject.style];
      const progressGain = Math.max(1.8, (team.speed * langDef.speedBonus * styleDef.speedMult) / 5.2);
      const nextProgress = Math.min(100, activeProject.progress + progressGain);
      const qualityGain =
        (team.quality * langDef.qualityBonus * styleDef.qualityMult) / 28;
      const bugChance = (0.16 * styleDef.bugMult) / (1 + team.devopsBonus * 0.5);
      const bugAdd = Math.random() < bugChance ? 1 : 0;
      const nextPhase = getPhaseFromProgress(nextProgress);

      activeProject = {
        ...activeProject,
        progress: nextProgress,
        phase: nextPhase,
        quality: Math.min(115, activeProject.quality + qualityGain),
        bugs: activeProject.bugs + bugAdd,
      };
    }

    // 3. Economy & Product Growth
    const econ = computeEconomy({
      products: state.products,
      employees,
      infraTier: state.infraTier,
    });

    if (econ.isOverloaded && nextDay - overloadWarnedDay >= 15 && state.products.length > 0) {
      overloadWarnedDay = nextDay;
      pushLog('warn', 'serverOverload');
      playSfx('warn', state.soundEnabled);
    }

    const products: LiveProduct[] = state.products.map((prod) => {
      const boost = prod.marketingBoostDays > 0 ? 2.1 : 1.0;
      const boostDays = Math.max(0, prod.marketingBoostDays - 1);
      const target = prod.maxPotentialUsers;
      let users = prod.users;

      if (econ.isOverloaded) {
        users = Math.max(20, users * 0.985);
      } else if (users < target) {
        const growth = Math.max(4, (target - users) * 0.045 * boost);
        users = Math.min(target, users + growth);
      }

      const spec: SynergyInput = prod;
      const monthlyRevenue = calculateProductMonthlyRevenue(spec, users, prod.rating);
      const monthlyCost = calculateProductMonthlyCost(spec, users);

      return {
        ...prod,
        users,
        marketingBoostDays: boostDays,
        monthlyRevenue,
        monthlyCost,
      };
    });

    // Monthly cash settlement every 30 days (with small smooth daily tick so numbers feel alive)
    const dailyIncome = econ.monthlyIncome / 30;
    const dailyExpense = econ.monthlyExpense / 30;
    cash += dailyIncome - dailyExpense;
    if (dailyIncome > 0) totalEarned += dailyIncome;

    if (monthProgress >= 30) {
      monthProgress = 0;
      const histNet = Math.round(econ.monthlyNet);
      cashHistory = [...cashHistory, { day: nextDay, cash: Math.round(cash), net: histNet }].slice(-24);

      // Rotate trend every ~3 months
      if (Math.random() < 0.35) {
        const nextTrend = PRODUCT_TYPES[Math.floor(Math.random() * PRODUCT_TYPES.length)];
        if (nextTrend.id !== trendProduct) {
          trendProduct = nextTrend.id;
          pushLog('event', 'trendShift', { trend: nextTrend.label[state.locale] });
        }
      }
    }

    // 4. Random Live Events (low frequency so it feels exciting, never annoying)
    if (Math.random() < 0.018 && products.length > 0) {
      const pick = products[Math.floor(Math.random() * products.length)];
      const roll = Math.random();
      if (roll < 0.34) {
        const gain = Math.round(Math.max(120, pick.users * 0.22));
        pick.users = Math.min(pick.maxPotentialUsers * 1.15, pick.users + gain);
        reputation = Math.min(100, reputation + 2);
        pushLog('good', 'viralSpike', { name: pick.name, users: gain });
      } else if (roll < 0.56) {
        reputation = Math.max(5, reputation - 3);
        pick.bugs += 2;
        pushLog('warn', 'bugIncident', { name: pick.name });
      } else if (roll < 0.74) {
        const amount = Math.round(1200 + state.infraTier * 2200 + reputation * 35);
        cash += amount;
        totalEarned += amount;
        pushLog('good', 'investorGrant', { amount });
      } else if (roll < 0.88) {
        reputation = Math.min(100, reputation + 3);
        pushLog('info', 'securityAudit');
      } else {
        pushLog('event', 'competitorLaunch');
      }
    }

    set({
      day: nextDay,
      monthProgress,
      cash,
      totalEarned,
      reputation,
      infraTier: state.infraTier,
      trendProduct,
      overloadWarnedDay,
      activeProject,
      products,
      employees,
      logs,
      cashHistory,
      lastSavedAt: Date.now(),
    });

    ticksSinceSave += 1;
    if (ticksSinceSave >= 8) {
      ticksSinceSave = 0;
      saveAdapter.save(extractSnapshot(get()));
    }
  },

  startProject: (name, spec) => {
    const state = get();
    if (state.activeProject) return false;
    const cost = calculateDevCost(spec);
    if (state.cash < cost) return false;
    const cleanName = name.trim() || 'Untitled App';
    const synergy = calculateSynergy(spec);

    const project: ActiveProject = {
      id: `prod_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      ...spec,
      progress: 0,
      phase: 'concept',
      quality: 18,
      bugs: 0,
      synergy,
      devCost: cost,
      startedDay: state.day,
    };

    playSfx('upgrade', state.soundEnabled);
    set((s) => ({
      cash: s.cash - cost,
      activeProject: project,
      activeTab: 'office',
      logs: [makeLog(s.day, 'info', 'projectStarted', { name: cleanName }), ...s.logs].slice(0, 40),
    }));
    saveAdapter.save(extractSnapshot(get()));
    return true;
  },

  fixActiveBugs: () => {
    const state = get();
    if (!state.activeProject || state.activeProject.bugs <= 0) return;
    playSfx('click', state.soundEnabled);
    set({
      activeProject: {
        ...state.activeProject,
        bugs: Math.max(0, state.activeProject.bugs - 2),
        quality: Math.min(115, state.activeProject.quality + 2),
      },
    });
  },

  launchActiveProject: () => {
    const state = get();
    const proj = state.activeProject;
    if (!proj || proj.phase !== 'ready') return;

    const rating = calculateLaunchRating(proj);
    const maxPotentialUsers = calculateMaxPotentialUsers(proj, rating, state.reputation, state.trendProduct);
    const initialUsers = Math.max(80, Math.round(maxPotentialUsers * 0.14));
    const monthlyRevenue = calculateProductMonthlyRevenue(proj, initialUsers, rating);
    const monthlyCost = calculateProductMonthlyCost(proj, initialUsers);

    const launched: LiveProduct = {
      id: proj.id,
      name: proj.name,
      type: proj.type,
      language: proj.language,
      framework: proj.framework,
      architecture: proj.architecture,
      audience: proj.audience,
      monetization: proj.monetization,
      style: proj.style,
      version: 1,
      rating,
      users: initialUsers,
      maxPotentialUsers,
      monthlyRevenue,
      monthlyCost,
      bugs: proj.bugs,
      marketingBoostDays: 0,
      launchedDay: state.day,
      synergy: proj.synergy,
    };

    const repGain = rating >= 80 ? 8 : rating >= 60 ? 4 : 1;
    playSfx('launch', state.soundEnabled);
    set((s) => ({
      activeProject: null,
      products: [launched, ...s.products],
      reputation: Math.min(100, s.reputation + repGain),
      logs: [
        makeLog(s.day, 'good', 'projectLaunched', { name: launched.name, rating }),
        ...s.logs,
      ].slice(0, 40),
    }));
    saveAdapter.save(extractSnapshot(get()));
  },

  patchProduct: (id) => {
    const state = get();
    const cost = 350;
    if (state.cash < cost) return false;
    const prod = state.products.find((p) => p.id === id);
    if (!prod) return false;
    const nextVersion = prod.version + 1;

    playSfx('upgrade', state.soundEnabled);
    set((s) => ({
      cash: s.cash - cost,
      products: s.products.map((p) => {
        if (p.id !== id) return p;
        const rating = Math.min(100, p.rating + 4);
        const maxPotentialUsers = Math.round(p.maxPotentialUsers * 1.18);
        return {
          ...p,
          version: nextVersion,
          rating,
          bugs: 0,
          maxPotentialUsers,
        };
      }),
      logs: [
        makeLog(s.day, 'info', 'productPatched', { name: prod.name, version: nextVersion }),
        ...s.logs,
      ].slice(0, 40),
    }));
    saveAdapter.save(extractSnapshot(get()));
    return true;
  },

  promoteProduct: (id) => {
    const state = get();
    const cost = 500;
    if (state.cash < cost) return false;
    const prod = state.products.find((p) => p.id === id);
    if (!prod) return false;

    playSfx('coin', state.soundEnabled);
    set((s) => ({
      cash: s.cash - cost,
      products: s.products.map((p) =>
        p.id === id
          ? {
              ...p,
              marketingBoostDays: 30,
              users: Math.min(p.maxPotentialUsers * 1.1, p.users + Math.round(p.maxPotentialUsers * 0.12)),
            }
          : p,
      ),
      logs: [makeLog(s.day, 'good', 'marketingBoost', { name: prod.name }), ...s.logs].slice(0, 40),
    }));
    saveAdapter.save(extractSnapshot(get()));
    return true;
  },

  retireProduct: (id) => {
    playSfx('click', get().soundEnabled);
    set((s) => ({ products: s.products.filter((p) => p.id !== id) }));
    saveAdapter.save(extractSnapshot(get()));
  },

  hireCandidate: (id) => {
    const state = get();
    const tier = INFRA_TIERS[state.infraTier];
    if (state.employees.length >= tier.deskSlots) return false;
    const cand = state.candidates.find((c) => c.id === id);
    if (!cand) return false;
    const hireFee = Math.round(cand.salary * 0.5);
    if (state.cash < hireFee) return false;

    playSfx('coin', state.soundEnabled);
    set((s) => ({
      cash: s.cash - hireFee,
      employees: [...s.employees, cand],
      candidates: s.candidates.filter((c) => c.id !== id),
      logs: [
        makeLog(s.day, 'good', 'employeeHired', {
          name: cand.name,
          role: ROLE_MAP[cand.role].label[s.locale],
        }),
        ...s.logs,
      ].slice(0, 40),
    }));
    saveAdapter.save(extractSnapshot(get()));
    return true;
  },

  fireEmployee: (id) => {
    const state = get();
    const emp = state.employees.find((e) => e.id === id);
    if (!emp) return;
    playSfx('click', state.soundEnabled);
    set((s) => ({
      employees: s.employees.filter((e) => e.id !== id),
      logs: [makeLog(s.day, 'warn', 'employeeFired', { name: emp.name }), ...s.logs].slice(0, 40),
    }));
    saveAdapter.save(extractSnapshot(get()));
  },

  refreshCandidates: () => {
    const state = get();
    const cost = 200;
    if (state.cash < cost) return;
    playSfx('click', state.soundEnabled);
    set({
      cash: state.cash - cost,
      candidates: generateCandidatePool(4, Math.min(5, 2 + Math.floor(state.infraTier / 2))),
    });
  },

  startTraining: (empId, kind) => {
    const state = get();
    const def = TRAINING_MAP[kind];
    const emp = state.employees.find((e) => e.id === empId);
    if (!emp || emp.training || state.cash < def.cost) return false;
    if (kind === 'masters' && emp.hasMasters) return false;

    playSfx('upgrade', state.soundEnabled);
    set((s) => ({
      cash: s.cash - def.cost,
      employees: s.employees.map((e) =>
        e.id === empId
          ? { ...e, training: { kind, daysLeft: def.days, totalDays: def.days } }
          : e,
      ),
      logs: [
        makeLog(s.day, 'info', 'trainingStarted', {
          name: emp.name,
          kind: def.label[s.locale],
        }),
        ...s.logs,
      ].slice(0, 40),
    }));
    saveAdapter.save(extractSnapshot(get()));
    return true;
  },

  restEmployee: (empId) => {
    playSfx('click', get().soundEnabled);
    set((s) => ({
      employees: s.employees.map((e) =>
        e.id === empId ? { ...e, energy: Math.min(100, e.energy + 35) } : e,
      ),
    }));
  },

  upgradeInfra: () => {
    const state = get();
    const nextIdx = state.infraTier + 1;
    if (nextIdx >= INFRA_TIERS.length) return false;
    const nextTier = INFRA_TIERS[nextIdx];
    if (state.cash < nextTier.upgradeCost) return false;

    playSfx('launch', state.soundEnabled);
    set((s) => ({
      cash: s.cash - nextTier.upgradeCost,
      infraTier: nextIdx,
      reputation: Math.min(100, s.reputation + 6),
      logs: [
        makeLog(s.day, 'good', 'infraUpgraded', { stage: nextTier.label[s.locale] }),
        ...s.logs,
      ].slice(0, 40),
    }));
    saveAdapter.save(extractSnapshot(get()));
    return true;
  },

  saveNow: () => {
    playSfx('click', get().soundEnabled);
    saveAdapter.save(extractSnapshot(get()));
  },

  exportSave: () => saveAdapter.exportToJson(extractSnapshot(get())),

  importSave: (raw) => {
    const parsed = saveAdapter.importFromJson(raw);
    if (!parsed || !parsed.initialized) return false;
    set({ ...parsed, activeTab: 'office', offlineReport: null });
    saveAdapter.save(parsed);
    return true;
  },

  resetGame: () => {
    saveAdapter.clear();
    const locale = get().locale;
    set({
      ...createFreshSnapshot(locale),
      activeTab: 'office',
      speed: 1,
      offlineReport: null,
    });
  },
}));
