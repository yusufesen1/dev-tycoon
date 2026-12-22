import React, { useState } from 'react';
import {
  AUDIENCES,
  MONETIZATIONS,
  PRODUCT_STYLES,
  PRODUCT_TYPE_MAP,
  PRODUCT_TYPES,
  AUDIENCE_MAP,
  MONETIZATION_MAP,
} from '../../data/products';
import { ARCHITECTURES, FRAMEWORKS, LANGUAGES } from '../../data/techStack';
import { formatMoney, formatNumber } from '../../engine/economy';
import { calculateDevCost, calculateSynergy } from '../../engine/scoring';
import { dictionaries } from '../../i18n/useTranslation';
import { useGameStore } from '../../store/useGameStore';
import type {
  ArchitectureId,
  AudienceId,
  FrameworkId,
  LanguageId,
  MonetizationId,
  ProductStyleId,
  ProductTypeId,
} from '../../types/game';
import { IconBug, IconStar } from '../pixel/PixelIcons';
import { PixelBadge, PixelBar, PixelButton, PixelCard } from '../pixel/PixelUI';

export const ProductsView: React.FC = () => {
  const locale = useGameStore((s) => s.locale);
  const cash = useGameStore((s) => s.cash);
  const activeProject = useGameStore((s) => s.activeProject);
  const products = useGameStore((s) => s.products);
  const trendProduct = useGameStore((s) => s.trendProduct);
  const startProject = useGameStore((s) => s.startProject);
  const patchProduct = useGameStore((s) => s.patchProduct);
  const promoteProduct = useGameStore((s) => s.promoteProduct);
  const retireProduct = useGameStore((s) => s.retireProduct);

  const t = dictionaries[locale];

  const [name, setName] = useState('NovaApp');
  const [type, setType] = useState<ProductTypeId>('web');
  const [language, setLanguage] = useState<LanguageId>('ts');
  const [framework, setFramework] = useState<FrameworkId>('nextjs');
  const [architecture, setArchitecture] = useState<ArchitectureId>('monolith');
  const [audience, setAudience] = useState<AudienceId>('b2c');
  const [monetization, setMonetization] = useState<MonetizationId>('freemium');
  const [style, setStyle] = useState<ProductStyleId>('balanced');

  const spec = { type, language, framework, architecture, audience, monetization, style };
  const devCost = calculateDevCost(spec);
  const synergy = calculateSynergy(spec);
  const canStart = !activeProject && cash >= devCost;

  const synergyLabel =
    synergy >= 1.2
      ? { text: t.products.great, color: '#a7f070' }
      : synergy >= 1.0
        ? { text: t.products.good, color: '#73eff7' }
        : synergy >= 0.85
          ? { text: t.products.ok, color: '#ffcd75' }
          : { text: t.products.poor, color: '#e0566b' };

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canStart) return;
    if (startProject(name, spec)) {
      setName(`Project ${products.length + 2}`);
    }
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      <PixelCard className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-pixel-title text-sm sm:text-base text-[#ffcd75]">
            {t.products.newProject}
          </h2>
          <PixelBadge color={synergyLabel.color}>
            {t.products.estimatedSynergy}: {Math.round(synergy * 100)}% ({synergyLabel.text})
          </PixelBadge>
        </div>

        <form onSubmit={handleStart} className="space-y-3">
          <div>
            <label className="block text-[11px] font-bold text-[#94b0c2] mb-1">
              {t.products.projectName}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.products.projectNamePlaceholder}
              maxLength={28}
              className="px-input w-full px-3 py-2 text-sm font-bold"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            <label className="block">
              <span className="block text-[11px] text-[#94b0c2] mb-1">{t.products.type}</span>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ProductTypeId)}
                className="px-input w-full px-2.5 py-2 text-sm"
              >
                {PRODUCT_TYPES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label[locale]} {p.id === trendProduct ? '★' : ''}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-[11px] text-[#94b0c2] mb-1">{t.products.language}</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageId)}
                className="px-input w-full px-2.5 py-2 text-sm"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label[locale]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-[11px] text-[#94b0c2] mb-1">{t.products.framework}</span>
              <select
                value={framework}
                onChange={(e) => setFramework(e.target.value as FrameworkId)}
                className="px-input w-full px-2.5 py-2 text-sm"
              >
                {FRAMEWORKS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label[locale]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-[11px] text-[#94b0c2] mb-1">{t.products.architecture}</span>
              <select
                value={architecture}
                onChange={(e) => setArchitecture(e.target.value as ArchitectureId)}
                className="px-input w-full px-2.5 py-2 text-sm"
              >
                {ARCHITECTURES.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label[locale]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-[11px] text-[#94b0c2] mb-1">{t.products.audience}</span>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value as AudienceId)}
                className="px-input w-full px-2.5 py-2 text-sm"
              >
                {AUDIENCES.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label[locale]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-[11px] text-[#94b0c2] mb-1">{t.products.monetization}</span>
              <select
                value={monetization}
                onChange={(e) => setMonetization(e.target.value as MonetizationId)}
                className="px-input w-full px-2.5 py-2 text-sm"
              >
                {MONETIZATIONS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label[locale]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            {PRODUCT_STYLES.map((st) => (
              <button
                type="button"
                key={st.id}
                onClick={() => setStyle(st.id)}
                className={`px-btn px-3 py-1.5 text-xs font-bold ${
                  style === st.id ? 'bg-[#ffcd75] text-[#1a1c2c]' : 'bg-[#2f344d] text-[#f4f4f4]'
                }`}
              >
                {st.label[locale]}
              </button>
            ))}
          </div>

          <div className="px-panel-alt p-2.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] text-[#94b0c2]">{t.products.devCost}</div>
              <div className="font-pixel-num text-2xl text-[#ffcd75]">{formatMoney(devCost)}</div>
            </div>
            <PixelButton type="submit" variant="success" size="lg" disabled={!canStart}>
              {activeProject
                ? t.products.alreadyDeveloping
                : cash < devCost
                  ? t.products.insufficientCash
                  : t.products.startProject}
            </PixelButton>
          </div>
          <p className="text-[11px] text-[#94b0c2]">{t.products.synergyHint}</p>
        </form>
      </PixelCard>

      {/* Live Products */}
      <PixelCard className="space-y-3">
        <h3 className="font-pixel-title text-xs sm:text-sm text-[#73eff7]">
          {t.products.liveProducts} ({products.length})
        </h3>
        {products.length === 0 ? (
          <p className="text-sm text-[#94b0c2] py-4 text-center">{t.products.noLiveProducts}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {products.map((prod) => {
              const typeDef = PRODUCT_TYPE_MAP[prod.type];
              const pct = Math.min(100, (prod.users / prod.maxPotentialUsers) * 100);
              return (
                <div key={prod.id} className="px-panel-alt p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm sm:text-base">{prod.name}</div>
                      <div className="text-[11px] text-[#94b0c2]">
                        {typeDef.label[locale]} • {AUDIENCE_MAP[prod.audience].label[locale]} •{' '}
                        {MONETIZATION_MAP[prod.monetization].label[locale]}
                      </div>
                    </div>
                    <PixelBadge color={prod.rating >= 75 ? '#a7f070' : prod.rating >= 55 ? '#ffcd75' : '#ef7d57'}>
                      <IconStar className="w-3 h-3" />
                      {prod.rating}
                    </PixelBadge>
                  </div>

                  <PixelBar
                    value={pct}
                    color={typeDef.color}
                    height={14}
                    label={`${formatNumber(prod.users)} / ${formatNumber(prod.maxPotentialUsers)}`}
                  />

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#a7f070] font-pixel-num text-base">
                      +{formatMoney(prod.monthlyRevenue)}
                      <span className="text-[10px] text-[#94b0c2]">{t.common.perMonth}</span>
                    </span>
                    <span className="text-[#ef7d57] font-pixel-num text-base">
                      -{formatMoney(prod.monthlyCost)}
                    </span>
                    <span className="text-[#94b0c2] text-[11px]">
                      v{prod.version}
                      {prod.bugs > 0 && (
                        <span className="text-[#e0566b] ml-1.5 inline-flex items-center gap-0.5">
                          <IconBug className="w-3 h-3" />
                          {prod.bugs}
                        </span>
                      )}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <PixelButton
                      size="sm"
                      variant="primary"
                      disabled={cash < 350}
                      onClick={() => patchProduct(prod.id)}
                    >
                      {t.products.patchBtn} ($350)
                    </PixelButton>
                    <PixelButton
                      size="sm"
                      variant="purple"
                      disabled={cash < 500 || prod.marketingBoostDays > 0}
                      onClick={() => promoteProduct(prod.id)}
                    >
                      {prod.marketingBoostDays > 0
                        ? `BOOST ${prod.marketingBoostDays}d`
                        : `${t.products.marketingBtn} ($500)`}
                    </PixelButton>
                    <PixelButton
                      size="sm"
                      variant="danger"
                      onClick={() => retireProduct(prod.id)}
                    >
                      {t.products.retireBtn}
                    </PixelButton>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </PixelCard>
    </div>
  );
};
