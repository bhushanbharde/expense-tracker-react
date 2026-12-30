
import { useEffect, useState } from 'react';
import useTheme from '../../hooks/useTheme';

import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import PageHeader from './PageHeader';

import HomePage from '../../pages/HomePage';
import ProfilePage from '../../pages/ProfilePage';
import TransactionsPage from '../../pages/TransactionsPage';
import SettingsPage from '../../pages/SettingsPage';
import InsightsPage from '../../pages/InsightsPage';


const pageDetails = {
  home: {
    title: 'Overview',
    subtitle: 'Track your money, manage your spending.'
  },
  transactions: {
    title: 'Transactions',
    subtitle: 'Manage all your expenses.'
  },
  insights: {
    title: 'Insights',
    subtitle: 'Understand your spending habits.'
  },
  profile: {
    title: 'Profile',
    subtitle: 'Manage your account and financial data.'
  },
  settings: {
    title: 'Settings',
    subtitle: 'Customize your Expense Tracker experience.'
  }
};

function AppShell() {
  const [activePage, setActivePage] = useState('home');
  const [profileSection, setProfileSection] = useState('main');

  const currentPage = pageDetails[activePage];

  const { theme, changeTheme } = useTheme();

  const [installPrompt, setInstallPrompt] = useState(null);

  const [isAppInstalled, setIsAppInstalled] = useState(() => (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  ));

  // PWA installation handling.
  useEffect(() => {
    function handleBeforeInstallPrompt(event) {
      event.preventDefault();
      setInstallPrompt(event);
    }

    function handleAppInstalled() {
      setIsAppInstalled(true);
      setInstallPrompt(null);
    }

    window.addEventListener(
      'beforeinstallprompt',
      handleBeforeInstallPrompt
    );

    window.addEventListener(
      'appinstalled',
      handleAppInstalled
    );

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
      );

      window.removeEventListener(
        'appinstalled',
        handleAppInstalled
      );
    };
  }, []);

  return (
    <div className="app-shell">

      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />


      <div className="main-layout">

        {/* Full-width page header */}
        {activePage !== 'home' && (
          <PageHeader
            title={currentPage.title}
            subtitle={currentPage.subtitle}
            theme={theme}
            page={activePage}
          />
        )}

        {/* Main page content */}
        <main className="main-content">

          <section key={activePage} className="page-content">

            {activePage === 'home' && (
              <HomePage
                theme={theme}
                onNavigate={setActivePage}
                onOpenBudget={() => {
                  setProfileSection('budget');
                  setActivePage('profile');
                }}
                onOpenCategories={() => {
                  setProfileSection('categories');
                  setActivePage('profile');
                }}
              />
            )}

            {activePage === 'transactions' && (
              <TransactionsPage theme={theme} />
            )}

            {activePage === 'profile' && (
              <ProfilePage
                theme={theme}
                onThemeChange={changeTheme}
                initialSection={profileSection}
              />
            )}

            {activePage === 'insights' && (
              <InsightsPage
                onBack={() => setActivePage('home')}
              />
            )}

            {activePage === 'settings' && (
              <SettingsPage
                installPrompt={installPrompt}
                isAppInstalled={isAppInstalled}
                theme={theme}
                onThemeChange={changeTheme}
              />
            )}

          </section>

        </main>

      </div>


      <BottomNav
        activePage={activePage}
        onNavigate={setActivePage}
        theme={theme}
      />

    </div>
  );
}

export default AppShell;
