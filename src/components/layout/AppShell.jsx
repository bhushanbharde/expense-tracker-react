
import { useEffect, useState } from 'react';

import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import PageHeader from './PageHeader';

import HomePage from '../../pages/HomePage';
import ProfilePage from '../../pages/ProfilePage';
import TransactionsPage from '../../pages/TransactionsPage';
import SettingsPage from '../../pages/SettingsPage';
import InsightsPage from '../../pages/InsightsPage';


const THEME_KEY = 'expense-tracker:theme';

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

  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem(THEME_KEY);
    const initialTheme = savedTheme === 'dark' ? 'dark' : 'light';

    document.documentElement.dataset.theme = initialTheme;

    return initialTheme;
  });

  const [installPrompt, setInstallPrompt] = useState(null);

  const [isAppInstalled, setIsAppInstalled] = useState(() => (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  ));

  // Persist and apply theme globally.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);

    const themeColor = document.querySelector(
      'meta[name="theme-color"]'
    );

    if (themeColor) {
      themeColor.setAttribute(
        'content',
        theme === 'dark' ? '#141432' : '#F6F7FB'
      );
    }
  }, [theme]);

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

      <main className="main-content">

        {activePage !== 'home' && (
          <PageHeader
            title={currentPage.title}
            subtitle={currentPage.subtitle}
          />
        )}

        <section key={activePage} className="page-content">

          {activePage === 'home' && (
            <HomePage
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
            <TransactionsPage />
          )}

          {activePage === 'profile' && (
            <ProfilePage
              theme={theme}
              onThemeChange={setTheme}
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
              onThemeChange={setTheme}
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
