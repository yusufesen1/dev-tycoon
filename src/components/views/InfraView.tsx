import React from 'react';
import { INFRA_TIERS } from '../../data/infrastructure';
import { computeEconomy, formatMoney, formatNumber } from '../../engine/economy';
import { dictionaries } from '../../i18n/useTranslation';
import { useGameStore } from '../../store/useGameStore';
import { PixelBadge, PixelBar, PixelButton, PixelCard } from '../pixel/PixelUI';

export const InfraView: React.FC = () => {
  const locale = useGameStore((s) => s.locale);
  const cash = useGameStore((s) => s.cash);
  const infraTier = useGameStore((s) => s.infraTier);
  const products = useGameStore((s) => s.products);
  const employees = useGameStore((s) => s.employees);
  const upgradeInfra = useGameStore((s) => s.upgradeInfra);

  const t = dictionaries[locale];
  const econ = computeEconomy({ products, employees, infraTier });
  const current = INFRA_TIERS[infraTier];

  return (
    <div className="space-y-3 sm:space-y-4">
      <PixelCard className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-pixel-title text-sm sm:text-base text-[#ffcd75]">
              {t.infra.title}
            </h2>
            <p className="text-xs text-[#94b0c2]">
              {t.infra.currentStage}: <span className="text-[#73eff7] font-bold">{current.label[locale]}</span>
            </p>
          </div>
          <PixelBadge color={econ.isOverloaded ? '#e0566b' : '#a7f070'}>
            {econ.loadPercent}% {t.infra.usage}
          </PixelBadge>
        </div>

        <PixelBar
          value={econ.loadPercent}
          color={econ.isOverloaded ? '#e0566b' : econ.loadPercent > 70 ? '#ffcd75' : '#38b764'}
          height={18}
          label={`${formatNumber(econ.totalUsers)} / ${formatNumber(econ.serverCapacity)}`}
        />

        <p className={`text-xs ${econ.isOverloaded ? 'text-[#e0566b] font-bold' : 'text-[#a7f070]'}`}>
          {econ.isOverloaded ? t.infra.overloadWarning : t.infra.healthyStatus}
        </p>

        <div className="px-panel-alt p-2.5 text-xs text-[#94b0c2]">
          <span className="text-[#73eff7] font-bold">{t.infra.cloudBonusLabel}: </span>
          {t.infra.cloudBonusDesc}
        </div>
      </PixelCard>

      {/* Upgrade Ladder */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {INFRA_TIERS.map((tier) => {
          const isOwned = tier.tier <= infraTier;
          const isCurrent = tier.tier === infraTier;
          const isNext = tier.tier === infraTier + 1;

          return (
            <PixelCard
              key={tier.id}
              className={`space-y-2 ${isCurrent ? 'border-[#ffcd75]' : ''}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-pixel-title text-xs sm:text-sm" style={{ color: tier.accent }}>
                    {tier.tier + 1}. {tier.label[locale]}
                  </div>
                  <p className="text-xs text-[#94b0c2]">{tier.description[locale]}</p>
                </div>
                <PixelBadge color={isCurrent ? '#ffcd75' : isOwned ? '#38b764' : isNext ? '#41a6f6' : '#566c86'}>
                  {isCurrent ? t.infra.owned : isOwned ? 'OK' : isNext ? t.infra.locked : `T${tier.tier + 1}`}
                </PixelBadge>
              </div>

              <div className="grid grid-cols-2 gap-1.5 text-xs px-panel-alt p-2">
                <div>
                  <span className="text-[#94b0c2]">{t.infra.capacity}: </span>
                  <span className="font-pixel-num text-base">{formatNumber(tier.capacity)}</span>
                </div>
                <div>
                  <span className="text-[#94b0c2]">{t.infra.deskSlots}: </span>
                  <span className="font-pixel-num text-base">{tier.deskSlots}</span>
                </div>
                <div>
                  <span className="text-[#94b0c2]">{t.infra.monthlyUpkeep}: </span>
                  <span className="font-pixel-num text-base text-[#ef7d57]">
                    {formatMoney(tier.monthlyUpkeep)}
                  </span>
                </div>
                <div>
                  <span className="text-[#94b0c2]">Cloud: </span>
                  <span className="font-pixel-num text-base text-[#a7f070]">
                    +{formatMoney(tier.cloudRentalIncome)}
                  </span>
                </div>
              </div>

              {isNext && (
                <PixelButton
                  variant="gold"
                  className="w-full"
                  disabled={cash < tier.upgradeCost}
                  onClick={upgradeInfra}
                >
                  {t.infra.upgrade} ({formatMoney(tier.upgradeCost)})
                </PixelButton>
              )}
              {isCurrent && tier.tier === INFRA_TIERS.length - 1 && (
                <div className="text-center text-xs font-pixel-title text-[#73eff7] py-1">
                  {t.infra.maxed}
                </div>
              )}
            </PixelCard>
          );
        })}
      </div>
    </div>
  );
};
