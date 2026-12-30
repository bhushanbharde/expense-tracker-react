import { useState } from 'react';
import useTheme from '../../hooks/useTheme';
import usePwaInstallPrompt from '../../app/hooks/usePwaInstallPrompt';
import { PAGE_DETAILS } from '../../app/config/navigationConfig';

import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import PageHeader from './PageHeader';
import HomePage from '../../pages/HomePage';
import ProfilePage from '../../pages/ProfilePage';
import TransactionsPage from '../../pages/TransactionsPage';
import SettingsPage from '../../pages/SettingsPage';
import InsightsPage from '../../pages/InsightsPage';

function AppShell() {
  const [activePage, setActivePage] = useState('home');
  const [profileSection, setProfileSection] = useState('main');
  const { theme, changeTheme } = useTheme();
  const { installPrompt, isAppInstalled } = usePwaInstallPrompt();
  const currentPage = PAGE_DETAILS[activePage] ?? PAGE_DETAILS.home;

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <div className="main-layout">
        {activePage !== 'home' && (
          <PageHeader title={currentPage.title} subtitle={currentPage.subtitle} theme={theme} page={activePage} />
        )}
        <main className="main-content">
          <section key={activePage} className="page-content">
            {activePage === 'home' && (
              <HomePage theme={theme} onNavigate={setActivePage}
                onOpenBudget={() => { setProfileSection('budget'); setActivePage('profile'); }}
                onOpenCategories={() => { setProfileSection('categories'); setActivePage('profile'); }} />
            )}
            {activePage === 'transactions' && <TransactionsPage theme={theme} />}
            {activePage === 'profile' && (
              <ProfilePage theme={theme} onThemeChange={changeTheme} initialSection={profileSection} />
            )}
            {activePage === 'insights' && <InsightsPage onBack={() => setActivePage('home')} />}
            {activePage === 'settings' && (
              <SettingsPage installPrompt={installPrompt} isAppInstalled={isAppInstalled}
                theme={theme} onThemeChange={changeTheme} />
            )}
          </section>
        </main>
      </div>
      <BottomNav activePage={activePage} onNavigate={setActivePage} theme={theme} />
    </div>
  );
}
export default AppShell;
