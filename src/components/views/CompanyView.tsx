import React, { useState } from 'react';
import { computeEconomy, formatMoney } from '../../engine/economy';
import { dictionaries } from '../../i18n/useTranslation';
import { useGameStore } from '../../store/useGameStore';
import { PixelButton, PixelCard } from '../pixel/PixelUI';

export const CompanyView: React.FC = () => {
  const locale = useGameStore((s) => s.locale);
  const setLocale = useGameStore((s) => s.setLocale);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const products = useGameStore((s) => s.products);
  const employees = useGameStore((s) => s.employees);
  const infraTier = useGameStore((s) => s.infraTier);
  const cashHistory = useGameStore((s) => s.cashHistory);
  const saveNow = useGameStore((s) => s.saveNow);
  const exportSave = useGameStore((s) => s.exportSave);
  const importSave = useGameStore((s) => s.importSave);
  const resetGame = useGameStore((s) => s.resetGame);

  const t = dictionaries[locale];
  const econ = computeEconomy({ products, employees, infraTier });
  const [notice, setNotice] = useState<string | null>(null);

  const maxCash = Math.max(1000, ...cashHistory.map((p) => p.cash));

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2400);
  };

  const handleExport = () => {
    const json = exportSave();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'byte-empire-save.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importSave(String(reader.result ?? ''));
      showNotice(ok ? t.company.importSuccess : t.company.importError);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    if (window.confirm(t.company.resetConfirm)) {
      resetGame();
    }
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      <PixelCard className="space-y-3">
        <h2 className="font-pixel-title text-sm sm:text-base text-[#ffcd75]">
          {t.company.economyOverview}
        </h2>
        <p className="text-xs text-[#73eff7]">{t.company.bossNote}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
          <div className="px-panel-alt p-3 space-y-1.5">
            <div className="flex justify-between font-bold text-[#a7f070]">
              <span>{t.company.monthlyIncome}</span>
              <span className="font-pixel-num text-xl">+{formatMoney(econ.monthlyIncome)}</span>
            </div>
            <div className="flex justify-between text-xs text-[#94b0c2]">
              <span>{t.company.productRevenue}</span>
              <span>{formatMoney(econ.productRevenue)}</span>
            </div>
            <div className="flex justify-between text-xs text-[#94b0c2]">
              <span>{t.company.cloudRevenue}</span>
              <span>{formatMoney(econ.cloudRevenue)}</span>
            </div>
          </div>

          <div className="px-panel-alt p-3 space-y-1.5">
            <div className="flex justify-between font-bold text-[#e0566b]">
              <span>{t.company.monthlyExpense}</span>
              <span className="font-pixel-num text-xl">-{formatMoney(econ.monthlyExpense)}</span>
            </div>
            <div className="flex justify-between text-xs text-[#94b0c2]">
              <span>{t.company.salaries}</span>
              <span>{formatMoney(econ.salaries)}</span>
            </div>
            <div className="flex justify-between text-xs text-[#94b0c2]">
              <span>{t.company.infraCost}</span>
              <span>{formatMoney(econ.infraCost + econ.productCosts)}</span>
            </div>
          </div>
        </div>

        {/* Pixel Bar Chart: Cash History */}
        <div className="space-y-1.5">
          <div className="font-pixel-title text-[10px] text-[#94b0c2]">
            {t.company.cashHistory}
          </div>
          <div className="px-panel-alt p-2.5 h-28 flex items-end gap-1">
            {cashHistory.map((pt, idx) => {
              const h = Math.max(8, Math.round((Math.max(0, pt.cash) / maxCash) * 100));
              return (
                <div
                  key={`${pt.day}-${idx}`}
                  className="flex-1 bg-[#38b764] border border-[#0e1019] min-w-[6px]"
                  style={{ height: `${h}%` }}
                  title={`D${pt.day}: ${formatMoney(pt.cash)}`}
                />
              );
            })}
          </div>
        </div>
      </PixelCard>

      {/* Settings & Persistence */}
      <PixelCard className="space-y-3">
        <h3 className="font-pixel-title text-xs sm:text-sm text-[#73eff7]">
          {t.company.settings}
        </h3>

        {notice && (
          <div className="bg-[#38b764]/25 border-2 border-[#38b764] px-3 py-1.5 text-xs text-[#a7f070] font-bold">
            {notice}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <PixelButton
            variant="primary"
            onClick={() => setLocale(locale === 'tr' ? 'en' : 'tr')}
          >
            {t.company.language}: {locale.toUpperCase()}
          </PixelButton>
          <PixelButton variant={soundEnabled ? 'success' : 'neutral'} onClick={toggleSound}>
            {t.company.soundEffects}: {soundEnabled ? 'ON' : 'OFF'}
          </PixelButton>
          <PixelButton
            variant="gold"
            onClick={() => {
              saveNow();
              showNotice(t.company.saved);
            }}
          >
            {t.company.saveNow}
          </PixelButton>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-[#3d4666]">
          <PixelButton size="sm" variant="neutral" onClick={handleExport}>
            {t.company.exportJson}
          </PixelButton>
          <label className="px-btn bg-[#3d4666] text-[#f4f4f4] px-2.5 py-1.5 text-xs font-pixel-title inline-flex items-center cursor-pointer min-h-[34px]">
            {t.company.importJson}
            <input type="file" accept=".json" className="hidden" onChange={handleImport} />
          </label>
          <PixelButton size="sm" variant="danger" onClick={handleReset}>
            {t.company.resetGame}
          </PixelButton>
        </div>

        <div className="px-panel-alt p-2.5 text-xs text-[#94b0c2]">
          <div className="font-bold text-[#ffcd75] mb-0.5">{t.company.cloudSoon}</div>
          {t.company.cloudSoonDesc}
        </div>
      </PixelCard>
    </div>
  );
};
