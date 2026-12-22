import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import PageHeader from './PageHeader';

import HomePage from '../../pages/HomePage';
import ProfilePage from '../../pages/ProfilePage';
import TransactionsPage from '../../pages/TransactionsPage';
import { useEffect, useState } from 'react';
import SettingsPage from '../../pages/SettingsPage';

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

  const currentPage = pageDetails[activePage];
  const [installPrompt, setInstallPrompt] = useState(null);

  const [isAppInstalled, setIsAppInstalled] = useState(() => (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  ));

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

      <main className="main-content">

        <PageHeader
          title={currentPage.title}
          subtitle={currentPage.subtitle}
        />

        <section className="page-content">

          {activePage === 'home' && (
            <HomePage onNavigate={setActivePage} />
          )}

          {activePage === 'transactions' && (
            <TransactionsPage />
          )}

          {activePage === 'profile' && (
            <ProfilePage />
          )}

          {activePage === 'insights' && (
            <div className="page-placeholder">
              This page will be built in a later step.
            </div>
          )}

          {activePage === 'settings' && (
            <SettingsPage
              installPrompt={installPrompt}
              isAppInstalled={isAppInstalled}
            />
          )}

        </section>

      </main>

      <BottomNav
        activePage={activePage}
        onNavigate={setActivePage}
      />

    </div>
  );
}

export default AppShell;
