import React from 'react';
import { computeEconomy, formatMoney, formatNumber } from '../../engine/economy';
import { dictionaries } from '../../i18n/useTranslation';
import { useGameStore } from '../../store/useGameStore';
import type { GameSpeed } from '../../types/game';
import { IconCoin, IconUsers } from '../pixel/PixelIcons';

const SPEEDS: { value: GameSpeed; label: string }[] = [
  { value: 0, label: '||' },
  { value: 1, label: '1x' },
  { value: 2, label: '2x' },
  { value: 3, label: '3x' },
];

export const TopHud: React.FC = () => {
  const companyName = useGameStore((s) => s.companyName);
  const locale = useGameStore((s) => s.locale);
  const setLocale = useGameStore((s) => s.setLocale);
  const cash = useGameStore((s) => s.cash);
  const day = useGameStore((s) => s.day);
  const speed = useGameStore((s) => s.speed);
  const setSpeed = useGameStore((s) => s.setSpeed);
  const reputation = useGameStore((s) => s.reputation);
  const products = useGameStore((s) => s.products);
  const employees = useGameStore((s) => s.employees);
  const infraTier = useGameStore((s) => s.infraTier);

  const t = dictionaries[locale];
  const econ = computeEconomy({ products, employees, infraTier });
  const loadColor =
    econ.loadPercent >= 90 ? 'text-[#e0566b]' : econ.loadPercent >= 70 ? 'text-[#ffcd75]' : 'text-[#a7f070]';

  return (
    <header className="sticky top-0 z-30 bg-[#141724] border-b-4 border-[#0e1019] px-2.5 sm:px-4 py-2">
      <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* Left: Brand + Day */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 bg-[#ffcd75] border-2 border-[#0e1019] flex items-center justify-center shrink-0">
            <span className="font-pixel-title text-xs text-[#1a1c2c] font-bold">BE</span>
          </div>
          <div className="min-w-0 leading-tight">
            <div className="font-pixel-title text-xs sm:text-sm text-[#ffcd75] truncate">
              {companyName}
            </div>
            <div className="text-[11px] text-[#94b0c2] font-pixel-num">
              {t.hud.day} {day} • {t.hud.reputation}: {reputation}
            </div>
          </div>
        </div>

        {/* Middle: KPI Chips */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-wrap">
          <div className="px-panel-alt px-2 py-1 flex items-center gap-1.5 bg-[#1d2236]">
            <IconCoin className="w-3.5 h-3.5 text-[#ffcd75]" />
            <span className="font-pixel-num text-base sm:text-lg text-[#ffcd75] leading-none">
              {formatMoney(cash)}
            </span>
          </div>

          <div className="px-panel-alt px-2 py-1 hidden sm:flex items-center gap-1 bg-[#1d2236]">
            <span className="text-[10px] text-[#94b0c2]">{t.hud.netMonth}:</span>
            <span
              className={`font-pixel-num text-base leading-none ${
                econ.monthlyNet >= 0 ? 'text-[#a7f070]' : 'text-[#e0566b]'
              }`}
            >
              {econ.monthlyNet >= 0 ? '+' : ''}
              {formatMoney(econ.monthlyNet)}
            </span>
          </div>

          <div className="px-panel-alt px-2 py-1 flex items-center gap-1 bg-[#1d2236]">
            <IconUsers className="w-3.5 h-3.5 text-[#73eff7]" />
            <span className="font-pixel-num text-base sm:text-lg text-[#73eff7] leading-none">
              {formatNumber(econ.totalUsers)}
            </span>
          </div>

          <div className="px-panel-alt px-2 py-1 flex items-center gap-1 bg-[#1d2236]">
            <span className="text-[10px] text-[#94b0c2] hidden xs:inline">{t.hud.load}:</span>
            <span className={`font-pixel-num text-base sm:text-lg leading-none ${loadColor}`}>
              {econ.loadPercent}%
            </span>
          </div>
        </div>

        {/* Right: Speed + TR/EN */}
        <div className="flex items-center gap-1.5">
          <div className="flex border-2 border-[#0e1019] bg-[#0e1019]">
            {SPEEDS.map((sp) => (
              <button
                key={sp.value}
                onClick={() => setSpeed(sp.value)}
                className={`px-2 py-1 font-pixel-title text-[10px] sm:text-[11px] transition-colors cursor-pointer ${
                  speed === sp.value
                    ? sp.value === 0
                      ? 'bg-[#ef7d57] text-[#1a1c2c]'
                      : 'bg-[#38b764] text-[#0e1019]'
                    : 'bg-[#24283b] text-[#94b0c2] hover:text-white'
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setLocale(locale === 'tr' ? 'en' : 'tr')}
            className="px-btn bg-[#3d4666] text-[#ffcd75] px-2 py-1 font-pixel-title text-[10px] sm:text-[11px] min-h-[30px]"
            aria-label="Toggle language"
          >
            {locale.toUpperCase()}
          </button>
        </div>
      </div>
    </header>
  );
};
