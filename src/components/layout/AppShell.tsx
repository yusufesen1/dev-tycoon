import React from 'react';
import { INFRA_TIERS } from '../../data/infrastructure';
import { computeEconomy, formatMoney } from '../../engine/economy';
import { dictionaries, formatTemplate } from '../../i18n/useTranslation';
import { useGameStore } from '../../store/useGameStore';
import type { TabId } from '../../types/game';
import { IconCompany, IconInfra, IconOffice, IconProduct, IconTeam } from '../pixel/PixelIcons';
import { PixelBar, PixelCard } from '../pixel/PixelUI';
import { BottomNav } from './BottomNav';
import { TopHud } from './TopHud';

const NAV_ITEMS: { id: TabId; Icon: React.FC<{ className?: string }> }[] = [
  { id: 'office', Icon: IconOffice },
  { id: 'products', Icon: IconProduct },
  { id: 'team', Icon: IconTeam },
  { id: 'infra', Icon: IconInfra },
  { id: 'company', Icon: IconCompany },
];

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const activeTab = useGameStore((s) => s.activeTab);
  const setActiveTab = useGameStore((s) => s.setActiveTab);
  const locale = useGameStore((s) => s.locale);
  const infraTier = useGameStore((s) => s.infraTier);
  const products = useGameStore((s) => s.products);
  const employees = useGameStore((s) => s.employees);
  const logs = useGameStore((s) => s.logs);
  const activeProject = useGameStore((s) => s.activeProject);

  const t = dictionaries[locale];
  const tier = INFRA_TIERS[infraTier];
  const econ = computeEconomy({ products, employees, infraTier });

  return (
    <div className="min-h-screen flex flex-col px-bg-grid bg-[#1a1c2c] text-[#f4f4f4]">
      <TopHud />

      <div className="flex-1 max-w-[1440px] w-full mx-auto px-2.5 sm:px-4 py-3 pb-24 lg:pb-6 grid grid-cols-1 lg:grid-cols-[210px_minmax(0,1fr)_270px] gap-3 sm:gap-4 items-start">
        {/* PC Left Sidebar */}
        <aside className="hidden lg:flex flex-col gap-3 sticky top-[76px]">
          <PixelCard className="p-2 flex flex-col gap-1.5">
            {NAV_ITEMS.map(({ id, Icon }) => {
              const active = activeTab === id;
              const badge = id === 'office' && activeProject?.phase === 'ready';
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`px-btn w-full flex items-center justify-between px-3 py-2.5 text-left font-pixel-title text-xs ${
                    active ? 'bg-[#ffcd75] text-[#1a1c2c]' : 'bg-[#2f344d] text-[#f4f4f4]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-4 h-4" />
                    {t.nav[id]}
                  </span>
                  {badge && <span className="w-2.5 h-2.5 bg-[#38b764] border border-[#0e1019]" />}
                </button>
              );
            })}
          </PixelCard>

          <PixelCard className="space-y-2.5">
            <div className="font-pixel-title text-[10px] text-[#94b0c2]">{t.office.quickStats}</div>
            <div className="text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#94b0c2]">{t.office.infraStage}</span>
                <span className="font-bold text-[#73eff7] truncate ml-2">{tier.label[locale]}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94b0c2]">{t.office.totalProducts}</span>
                <span className="font-pixel-num text-base text-[#f4f4f4]">{products.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94b0c2]">{t.office.teamSize}</span>
                <span className="font-pixel-num text-base text-[#f4f4f4]">
                  {employees.length}/{tier.deskSlots}
                </span>
              </div>
              <div className="pt-1">
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-[#94b0c2]">{t.hud.load}</span>
                  <span>{econ.loadPercent}%</span>
                </div>
                <PixelBar
                  value={econ.loadPercent}
                  color={econ.isOverloaded ? '#e0566b' : econ.loadPercent > 70 ? '#ffcd75' : '#38b764'}
                  height={10}
                />
              </div>
              {econ.cloudRevenue > 0 && (
                <div className="flex justify-between pt-1 border-t border-[#3d4666]">
                  <span className="text-[#94b0c2]">{t.office.cloudRental}</span>
                  <span className="font-pixel-num text-base text-[#a7f070]">
                    +{formatMoney(econ.cloudRevenue)}
                  </span>
                </div>
              )}
            </div>
          </PixelCard>
        </aside>

        {/* Main View */}
        <main className="min-w-0 space-y-3 sm:space-y-4">{children}</main>

        {/* PC Right Panel: Live Feed */}
        <aside className="hidden lg:flex flex-col gap-3 sticky top-[76px]">
          <PixelCard className="space-y-2.5">
            <div className="font-pixel-title text-xs text-[#ffcd75] flex items-center justify-between">
              <span>{t.office.liveLog}</span>
              <span className="w-2 h-2 bg-[#a7f070]" />
            </div>
            <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
              {logs.length === 0 && (
                <p className="text-xs text-[#94b0c2]">{t.office.noEvents}</p>
              )}
              {logs.slice(0, 14).map((log) => {
                const raw = (t.log as Record<string, string>)[log.messageKey] ?? log.messageKey;
                const text = log.params ? formatTemplate(raw, log.params) : raw;
                const border =
                  log.kind === 'good'
                    ? 'border-l-[#38b764]'
                    : log.kind === 'warn'
                      ? 'border-l-[#e0566b]'
                      : log.kind === 'event'
                        ? 'border-l-[#ffcd75]'
                        : 'border-l-[#41a6f6]';
                return (
                  <div
                    key={log.id}
                    className={`bg-[#1a1e30] border-l-4 ${border} px-2.5 py-1.5 text-xs leading-snug`}
                  >
                    <span className="text-[10px] text-[#94b0c2] font-pixel-num mr-1">
                      D{log.day}
                    </span>
                    <span>{text}</span>
                  </div>
                );
              })}
            </div>
          </PixelCard>
        </aside>
      </div>

      <BottomNav />
    </div>
  );
};
