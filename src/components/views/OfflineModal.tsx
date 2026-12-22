import React from 'react';
import { formatMoney, formatNumber } from '../../engine/economy';
import { dictionaries } from '../../i18n/useTranslation';
import { useGameStore } from '../../store/useGameStore';
import { PixelButton, PixelCard } from '../pixel/PixelUI';

export const OfflineModal: React.FC = () => {
  const report = useGameStore((s) => s.offlineReport);
  const claim = useGameStore((s) => s.claimOfflineReport);
  const locale = useGameStore((s) => s.locale);
  if (!report) return null;

  const t = dictionaries[locale];
  const mins = Math.max(1, Math.round(report.secondsAway / 60));
  const timeText = mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <PixelCard className="w-full max-w-sm text-center space-y-4">
        <h2 className="font-pixel-title text-lg text-[#ffcd75]">{t.offline.title}</h2>
        <p className="text-sm text-[#94b0c2]">{t.offline.subtitle}</p>
        <div className="px-panel-alt p-3 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-[#94b0c2]">{t.offline.awayFor}</span>
            <span className="font-pixel-num text-lg">{timeText}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#94b0c2]">{t.offline.earned}</span>
            <span className="font-pixel-num text-xl text-[#a7f070]">+{formatMoney(report.earned)}</span>
          </div>
          {report.usersGained > 0 && (
            <div className="flex justify-between">
              <span className="text-[#94b0c2]">{t.offline.usersGained}</span>
              <span className="font-pixel-num text-lg text-[#73eff7]">
                +{formatNumber(report.usersGained)}
              </span>
            </div>
          )}
        </div>
        <PixelButton variant="gold" size="lg" className="w-full" onClick={claim}>
          {t.offline.claim}
        </PixelButton>
      </PixelCard>
    </div>
  );
};
