import React from 'react';
import { dictionaries } from '../../i18n/useTranslation';
import { useGameStore } from '../../store/useGameStore';
import type { TabId } from '../../types/game';
import { IconCompany, IconInfra, IconOffice, IconProduct, IconTeam } from '../pixel/PixelIcons';

const TABS: { id: TabId; Icon: React.FC<{ className?: string }> }[] = [
  { id: 'office', Icon: IconOffice },
  { id: 'products', Icon: IconProduct },
  { id: 'team', Icon: IconTeam },
  { id: 'infra', Icon: IconInfra },
  { id: 'company', Icon: IconCompany },
];

export const BottomNav: React.FC = () => {
  const activeTab = useGameStore((s) => s.activeTab);
  const setActiveTab = useGameStore((s) => s.setActiveTab);
  const locale = useGameStore((s) => s.locale);
  const activeProject = useGameStore((s) => s.activeProject);
  const t = dictionaries[locale];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#141724] border-t-4 border-[#0e1019] safe-pb">
      <div className="grid grid-cols-5">
        {TABS.map(({ id, Icon }) => {
          const isActive = activeTab === id;
          const showDot = id === 'office' && activeProject?.phase === 'ready';
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`relative flex flex-col items-center justify-center py-2 min-h-[56px] transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#29366f] text-[#ffcd75]'
                  : 'text-[#94b0c2] hover:bg-[#1e2338]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-bold mt-0.5 truncate max-w-full px-0.5">
                {t.nav[id]}
              </span>
              {showDot && (
                <span className="w-2.5 h-2.5 bg-[#a7f070] border border-[#0e1019] absolute top-1.5 right-3" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
