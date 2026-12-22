import React, { useState } from 'react';
import { dictionaries } from '../../i18n/useTranslation';
import { useGameStore } from '../../store/useGameStore';
import { PixelOfficeCanvas } from '../pixel/PixelOfficeCanvas';
import { PixelButton, PixelCard } from '../pixel/PixelUI';

export const WelcomeScreen: React.FC = () => {
  const locale = useGameStore((s) => s.locale);
  const setLocale = useGameStore((s) => s.setLocale);
  const foundCompany = useGameStore((s) => s.foundCompany);
  const t = dictionaries[locale];
  const [name, setName] = useState(t.welcome.defaultCompany);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    foundCompany(name || t.welcome.defaultCompany);
  };

  return (
    <div className="min-h-screen px-bg-grid bg-[#1a1c2c] flex items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-4">
        <div className="flex justify-end">
          <button
            onClick={() => setLocale(locale === 'tr' ? 'en' : 'tr')}
            className="px-btn bg-[#3d4666] text-[#ffcd75] px-3 py-1.5 font-pixel-title text-xs"
          >
            TR / EN ({locale.toUpperCase()})
          </button>
        </div>

        <PixelCard className="space-y-4 text-center">
          <div className="space-y-1.5">
            <div className="inline-block bg-[#ffcd75] text-[#1a1c2c] border-2 border-[#0e1019] px-2.5 py-0.5 text-[10px] font-pixel-title">
              PIXEL SOFTWARE TYCOON
            </div>
            <h1 className="font-pixel-title text-2xl sm:text-3xl text-[#ffcd75] drop-shadow-[0_3px_0_#0e1019]">
              {t.welcome.title}
            </h1>
            <p className="text-sm text-[#94b0c2]">{t.welcome.subtitle}</p>
          </div>

          <PixelOfficeCanvas
            infraTier={0}
            employees={[]}
            isWorking={true}
            isOverloaded={false}
            day={1}
            compact
          />

          <form onSubmit={handleSubmit} className="space-y-3 text-left">
            <div>
              <label className="block font-pixel-title text-[11px] text-[#73eff7] mb-1.5">
                {t.welcome.companyLabel}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.welcome.companyPlaceholder}
                maxLength={28}
                className="px-input w-full px-3 py-2.5 text-base font-bold"
              />
            </div>

            <PixelButton type="submit" variant="success" size="lg" className="w-full">
              {t.welcome.startBtn}
            </PixelButton>
          </form>
        </PixelCard>
      </div>
    </div>
  );
};
