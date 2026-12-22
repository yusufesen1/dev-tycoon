import React, { useEffect } from 'react';
import { AppShell } from './components/layout/AppShell';
import { CompanyView } from './components/views/CompanyView';
import { InfraView } from './components/views/InfraView';
import { OfficeView } from './components/views/OfficeView';
import { OfflineModal } from './components/views/OfflineModal';
import { ProductsView } from './components/views/ProductsView';
import { TeamView } from './components/views/TeamView';
import { WelcomeScreen } from './components/views/WelcomeScreen';
import { useGameStore } from './store/useGameStore';

export const App: React.FC = () => {
  const initialized = useGameStore((s) => s.initialized);
  const activeTab = useGameStore((s) => s.activeTab);
  const speed = useGameStore((s) => s.speed);
  const tickDay = useGameStore((s) => s.tickDay);
  const saveNow = useGameStore((s) => s.saveNow);

  useEffect(() => {
    if (!initialized || speed === 0) return;
    const ms = speed === 3 ? 280 : speed === 2 ? 520 : 900;
    const timer = window.setInterval(() => {
      tickDay();
    }, ms);
    return () => window.clearInterval(timer);
  }, [initialized, speed, tickDay]);

  useEffect(() => {
    const onUnload = () => saveNow();
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, [saveNow]);

  if (!initialized) {
    return <WelcomeScreen />;
  }

  return (
    <>
      <AppShell>
        {activeTab === 'office' && <OfficeView />}
        {activeTab === 'products' && <ProductsView />}
        {activeTab === 'team' && <TeamView />}
        {activeTab === 'infra' && <InfraView />}
        {activeTab === 'company' && <CompanyView />}
      </AppShell>
      <OfflineModal />
    </>
  );
};

export default App;
