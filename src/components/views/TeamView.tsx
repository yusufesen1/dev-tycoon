import React from 'react';
import { INFRA_TIERS } from '../../data/infrastructure';
import { ROLE_MAP, TRAININGS } from '../../data/roles';
import { formatMoney } from '../../engine/economy';
import { dictionaries } from '../../i18n/useTranslation';
import { useGameStore } from '../../store/useGameStore';
import { PixelAvatar } from '../pixel/PixelAvatar';
import { PixelBadge, PixelBar, PixelButton, PixelCard } from '../pixel/PixelUI';

export const TeamView: React.FC = () => {
  const locale = useGameStore((s) => s.locale);
  const cash = useGameStore((s) => s.cash);
  const employees = useGameStore((s) => s.employees);
  const candidates = useGameStore((s) => s.candidates);
  const infraTier = useGameStore((s) => s.infraTier);
  const hireCandidate = useGameStore((s) => s.hireCandidate);
  const fireEmployee = useGameStore((s) => s.fireEmployee);
  const refreshCandidates = useGameStore((s) => s.refreshCandidates);
  const startTraining = useGameStore((s) => s.startTraining);
  const restEmployee = useGameStore((s) => s.restEmployee);

  const t = dictionaries[locale];
  const tier = INFRA_TIERS[infraTier];
  const isFull = employees.length >= tier.deskSlots;

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Current Team */}
      <PixelCard className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-pixel-title text-sm sm:text-base text-[#ffcd75]">
            {t.team.yourTeam} ({employees.length}/{tier.deskSlots})
          </h2>
          {isFull && <PixelBadge color="#e0566b">{t.team.maxTeamReached}</PixelBadge>}
        </div>

        {employees.length === 0 ? (
          <p className="text-sm text-[#94b0c2] py-4 text-center">{t.team.emptyTeam}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {employees.map((emp) => {
              const roleDef = ROLE_MAP[emp.role];
              return (
                <div key={emp.id} className="px-panel-alt p-3 space-y-2">
                  <div className="flex items-start gap-2.5">
                    <PixelAvatar seed={emp.avatarSeed} role={emp.role} size={42} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-sm truncate">{emp.name}</span>
                        <PixelBadge color={roleDef.color}>{roleDef.short}</PixelBadge>
                      </div>
                      <div className="text-[11px] text-[#94b0c2]">
                        {t.common.levelShort}.{emp.level} • {t.team.speed}: {emp.speed} •{' '}
                        {t.team.quality}: {emp.quality}
                      </div>
                      <div className="text-[11px] text-[#ffcd75] font-pixel-num">
                        {formatMoney(emp.salary)}
                        {t.common.perMonth}
                        {emp.certificates > 0 && (
                          <span className="ml-2 text-[#73eff7]">★{emp.certificates}</span>
                        )}
                        {emp.hasMasters && (
                          <span className="ml-2 text-[#b68ee8]">MSc</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {emp.training ? (
                    <div className="space-y-1">
                      <div className="text-[11px] text-[#b68ee8] font-bold">
                        {t.team.trainingActive}: {emp.training.daysLeft} {t.team.daysShort}
                      </div>
                      <PixelBar
                        value={((emp.training.totalDays - emp.training.daysLeft) / emp.training.totalDays) * 100}
                        color="#b68ee8"
                        height={10}
                      />
                    </div>
                  ) : (
                    <>
                      <PixelBar
                        value={emp.energy}
                        color={emp.energy > 50 ? '#38b764' : emp.energy > 30 ? '#ffcd75' : '#e0566b'}
                        height={10}
                        label={`${t.team.energy} ${Math.round(emp.energy)}%`}
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {TRAININGS.map((tr) => {
                          if (tr.id === 'masters' && emp.hasMasters) return null;
                          return (
                            <PixelButton
                              key={tr.id}
                              size="sm"
                              variant={tr.id === 'masters' ? 'purple' : tr.id === 'certificate' ? 'gold' : 'primary'}
                              disabled={cash < tr.cost}
                              onClick={() => startTraining(emp.id, tr.id)}
                            >
                              {tr.label[locale]} (${tr.cost})
                            </PixelButton>
                          );
                        })}
                        <PixelButton size="sm" variant="neutral" onClick={() => restEmployee(emp.id)}>
                          {t.team.restBtn}
                        </PixelButton>
                        <PixelButton size="sm" variant="danger" onClick={() => fireEmployee(emp.id)}>
                          {t.team.fire}
                        </PixelButton>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </PixelCard>

      {/* Hiring Market */}
      <PixelCard className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-pixel-title text-xs sm:text-sm text-[#73eff7]">
              {t.team.hiringMarket}
            </h3>
            {isFull && <p className="text-[11px] text-[#ef7d57]">{t.team.teamLimitHint}</p>}
          </div>
          <PixelButton
            size="sm"
            variant="neutral"
            disabled={cash < 200}
            onClick={refreshCandidates}
          >
            {t.team.refreshMarket} ($200)
          </PixelButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {candidates.map((cand) => {
            const roleDef = ROLE_MAP[cand.role];
            const hireFee = Math.round(cand.salary * 0.5);
            return (
              <div key={cand.id} className="px-panel-alt p-3 flex items-center gap-2.5">
                <PixelAvatar seed={cand.avatarSeed} role={cand.role} size={42} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-sm truncate">{cand.name}</span>
                    <PixelBadge color={roleDef.color}>{roleDef.short}</PixelBadge>
                  </div>
                  <div className="text-[11px] text-[#94b0c2]">
                    {t.common.levelShort}.{cand.level} • {t.team.speed}: {cand.speed} •{' '}
                    {t.team.quality}: {cand.quality}
                  </div>
                  <div className="text-[11px] text-[#ffcd75] font-pixel-num">
                    {formatMoney(cand.salary)}
                    {t.common.perMonth}
                  </div>
                </div>
                <PixelButton
                  size="sm"
                  variant="success"
                  disabled={isFull || cash < hireFee}
                  onClick={() => hireCandidate(cand.id)}
                >
                  {t.team.hire} ({formatMoney(hireFee)})
                </PixelButton>
              </div>
            );
          })}
        </div>
      </PixelCard>
    </div>
  );
};
