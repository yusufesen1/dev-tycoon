import type { LocalizedText } from '../types/game';

export interface InfraTierDef {
  tier: number;
  id: string;
  label: LocalizedText;
  description: LocalizedText;
  upgradeCost: number;
  capacity: number; // max concurrent users without overload
  monthlyUpkeep: number;
  deskSlots: number; // max employees (boss sits at own desk)
  cloudRentalIncome: number; // passive monthly income from renting cloud capacity
  accent: string;
}

export const INFRA_TIERS: InfraTierDef[] = [
  {
    tier: 0,
    id: 'home_pc',
    label: { tr: 'Ev Bilgisayarı', en: 'Home PC' },
    description: {
      tr: 'Küçük bir oda, tek masa ve hayaller.',
      en: 'A small room, one desk, and big dreams.',
    },
    upgradeCost: 0,
    capacity: 1500,
    monthlyUpkeep: 80,
    deskSlots: 2,
    cloudRentalIncome: 0,
    accent: '#94b0c2',
  },
  {
    tier: 1,
    id: 'tower_server',
    label: { tr: 'Tower Sunucu', en: 'Tower Server' },
    description: {
      tr: 'İlk ciddi web ve SaaS trafiğini kaldırır.',
      en: 'Handles your first real web & SaaS traffic.',
    },
    upgradeCost: 2200,
    capacity: 6000,
    monthlyUpkeep: 280,
    deskSlots: 4,
    cloudRentalIncome: 0,
    accent: '#38b764',
  },
  {
    tier: 2,
    id: 'rack_cabinet',
    label: { tr: 'Rack Sunucu Kabini', en: 'Rack Cabinet' },
    description: {
      tr: 'Stüdyo ofis ve çoklu ürün ölçeklemesi.',
      en: 'Studio office with multi-product scaling.',
    },
    upgradeCost: 7500,
    capacity: 22000,
    monthlyUpkeep: 850,
    deskSlots: 6,
    cloudRentalIncome: 300,
    accent: '#41a6f6',
  },
  {
    tier: 3,
    id: 'server_room',
    label: { tr: 'Özel Sunucu Odası', en: 'Server Room' },
    description: {
      tr: 'Soğutmalı camlı oda ve yedekli altyapı.',
      en: 'Cooled glass room with redundant racks.',
    },
    upgradeCost: 22000,
    capacity: 85000,
    monthlyUpkeep: 2400,
    deskSlots: 8,
    cloudRentalIncome: 1800,
    accent: '#ffcd75',
  },
  {
    tier: 4,
    id: 'data_center',
    label: { tr: 'Bölgesel Veri Merkezi', en: 'Data Center' },
    description: {
      tr: 'Kurumsal SLA ve yüksek yoğunluklu koridorlar.',
      en: 'Enterprise SLA & high-density corridors.',
    },
    upgradeCost: 65000,
    capacity: 320000,
    monthlyUpkeep: 6800,
    deskSlots: 10,
    cloudRentalIncome: 8500,
    accent: '#ef7d57',
  },
  {
    tier: 5,
    id: 'global_cloud',
    label: { tr: 'Küresel Cloud Ağı', en: 'Global Cloud' },
    description: {
      tr: 'Dünyaya sunucu kiralayan dev cloud imparatorluğu.',
      en: 'A global cloud empire hosting the internet.',
    },
    upgradeCost: 180000,
    capacity: 1500000,
    monthlyUpkeep: 18000,
    deskSlots: 12,
    cloudRentalIncome: 42000,
    accent: '#73eff7',
  },
];
