import { useState } from 'react';

import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import PageHeader from './PageHeader';
import HomePage from '../../pages/HomePage';
import ProfilePage from '../../pages/ProfilePage';
import TransactionsPage from '../../pages/TransactionsPage';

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
    subtitle: 'Manage your preferences and settings.'
  }
};

function AppShell() {
  const [activePage, setActivePage] = useState('home');

  const currentPage = pageDetails[activePage];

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
          {activePage === 'transactions' && <TransactionsPage />}
          {activePage === 'profile' && <ProfilePage />}
          {!['home', 'transactions', 'profile'].includes(activePage) && (
            <div className="page-placeholder">
              This page will be built in a later step.
            </div>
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