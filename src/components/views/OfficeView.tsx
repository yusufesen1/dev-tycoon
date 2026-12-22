import React from 'react';
import { INFRA_TIERS } from '../../data/infrastructure';
import { PRODUCT_TYPE_MAP } from '../../data/products';
import { computeEconomy, formatMoney, formatNumber } from '../../engine/economy';
import { dictionaries, formatTemplate } from '../../i18n/useTranslation';
import { useGameStore } from '../../store/useGameStore';
import { IconBug, IconStar } from '../pixel/PixelIcons';
import { PixelOfficeCanvas } from '../pixel/PixelOfficeCanvas';
import { PixelBadge, PixelBar, PixelButton, PixelCard } from '../pixel/PixelUI';

export const OfficeView: React.FC = () => {
  const locale = useGameStore((s) => s.locale);
  const infraTier = useGameStore((s) => s.infraTier);
  const employees = useGameStore((s) => s.employees);
  const products = useGameStore((s) => s.products);
  const activeProject = useGameStore((s) => s.activeProject);
  const day = useGameStore((s) => s.day);
  const logs = useGameStore((s) => s.logs);
  const trendProduct = useGameStore((s) => s.trendProduct);
  const setActiveTab = useGameStore((s) => s.setActiveTab);
  const fixActiveBugs = useGameStore((s) => s.fixActiveBugs);
  const launchActiveProject = useGameStore((s) => s.launchActiveProject);

  const t = dictionaries[locale];
  const tier = INFRA_TIERS[infraTier];
  const econ = computeEconomy({ products, employees, infraTier });
  const trendDef = PRODUCT_TYPE_MAP[trendProduct];

  return (
    <div className="space-y-3 sm:space-y-4">
      <PixelCard className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel-title text-sm sm:text-base text-[#ffcd75]">
              {t.office.title}
            </h2>
            <p className="text-xs text-[#94b0c2]">
              {tier.label[locale]} — {tier.description[locale]}
            </p>
          </div>
          <PixelBadge color={trendDef.color}>
            <IconStar className="w-3 h-3" />
            Trend: {trendDef.label[locale]}
          </PixelBadge>
        </div>

        <PixelOfficeCanvas
          infraTier={infraTier}
          employees={employees}
          isWorking={Boolean(activeProject && activeProject.phase !== 'ready')}
          isOverloaded={econ.isOverloaded}
          day={day}
        />

        {econ.isOverloaded && (
          <div className="bg-[#b13e53]/30 border-2 border-[#e0566b] px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2">
            <span className="text-[#ffd4dc] font-bold">{t.infra.overloadWarning}</span>
            <PixelButton size="sm" variant="danger" onClick={() => setActiveTab('infra')}>
              {t.infra.upgrade}
            </PixelButton>
          </div>
        )}
      </PixelCard>

      {/* Active Project Card */}
      <PixelCard className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-pixel-title text-xs sm:text-sm text-[#73eff7]">
            {t.office.activeProject}
          </h3>
          {activeProject && (
            <PixelBadge color={PRODUCT_TYPE_MAP[activeProject.type].color}>
              {PRODUCT_TYPE_MAP[activeProject.type].label[locale]}
            </PixelBadge>
          )}
        </div>

        {!activeProject ? (
          <div className="px-panel-alt p-4 text-center space-y-3">
            <p className="text-sm text-[#94b0c2]">{t.office.noActiveProject}</p>
            <PixelButton variant="success" onClick={() => setActiveTab('products')}>
              + {t.office.startFirstProduct}
            </PixelButton>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-base sm:text-lg text-[#f4f4f4]">
                {activeProject.name}
              </div>
              <span className="font-pixel-title text-[11px] text-[#ffcd75]">
                {t.phases[activeProject.phase]}
              </span>
            </div>

            <PixelBar
              value={activeProject.progress}
              color={activeProject.phase === 'ready' ? '#a7f070' : '#41a6f6'}
              height={18}
              label={`${Math.round(activeProject.progress)}%`}
            />

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="px-panel-alt p-2">
                <div className="text-[10px] text-[#94b0c2]">{t.office.quality}</div>
                <div className="font-pixel-num text-xl text-[#a7f070]">
                  {Math.round(activeProject.quality)}
                </div>
              </div>
              <div className="px-panel-alt p-2">
                <div className="text-[10px] text-[#94b0c2]">{t.office.synergy}</div>
                <div className="font-pixel-num text-xl text-[#ffcd75]">
                  {Math.round(activeProject.synergy * 100)}%
                </div>
              </div>
              <div className="px-panel-alt p-2">
                <div className="text-[10px] text-[#94b0c2]">{t.office.bugs}</div>
                <div className="font-pixel-num text-xl text-[#e0566b] flex items-center justify-center gap-1">
                  <IconBug className="w-4 h-4" />
                  {activeProject.bugs}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {activeProject.bugs > 0 && (
                <PixelButton variant="danger" onClick={fixActiveBugs}>
                  {t.office.fixBugs} (-2)
                </PixelButton>
              )}
              {activeProject.phase === 'ready' && (
                <PixelButton variant="success" size="lg" className="flex-1" onClick={launchActiveProject}>
                  {t.office.launchNow}
                </PixelButton>
              )}
            </div>
          </div>
        )}
      </PixelCard>

      {/* Mobile Compact Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 lg:hidden">
        <PixelCard className="p-2.5 text-center">
          <div className="text-[10px] text-[#94b0c2]">{t.hud.netMonth}</div>
          <div className={`font-pixel-num text-xl ${econ.monthlyNet >= 0 ? 'text-[#a7f070]' : 'text-[#e0566b]'}`}>
            {econ.monthlyNet >= 0 ? '+' : ''}
            {formatMoney(econ.monthlyNet)}
          </div>
        </PixelCard>
        <PixelCard className="p-2.5 text-center">
          <div className="text-[10px] text-[#94b0c2]">{t.office.totalProducts}</div>
          <div className="font-pixel-num text-xl text-[#73eff7]">{products.length}</div>
        </PixelCard>
        <PixelCard className="p-2.5 text-center">
          <div className="text-[10px] text-[#94b0c2]">{t.office.teamSize}</div>
          <div className="font-pixel-num text-xl text-[#ffcd75]">
            {employees.length}/{tier.deskSlots}
          </div>
        </PixelCard>
        <PixelCard className="p-2.5 text-center">
          <div className="text-[10px] text-[#94b0c2]">{t.office.serverCap}</div>
          <div className="font-pixel-num text-xl text-[#f4f4f4]">
            {formatNumber(econ.serverCapacity)}
          </div>
        </PixelCard>
      </div>

      {/* Mobile Live Feed */}
      <PixelCard className="lg:hidden space-y-2">
        <div className="font-pixel-title text-xs text-[#ffcd75]">{t.office.liveLog}</div>
        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          {logs.length === 0 && <p className="text-xs text-[#94b0c2]">{t.office.noEvents}</p>}
          {logs.slice(0, 6).map((log) => {
            const raw = (t.log as Record<string, string>)[log.messageKey] ?? log.messageKey;
            const text = log.params ? formatTemplate(raw, log.params) : raw;
            return (
              <div key={log.id} className="bg-[#1a1e30] border-l-4 border-l-[#41a6f6] px-2 py-1 text-xs">
                <span className="text-[10px] text-[#94b0c2] font-pixel-num mr-1">D{log.day}</span>
                {text}
              </div>
            );
          })}
        </div>
      </PixelCard>
    </div>
  );
};
