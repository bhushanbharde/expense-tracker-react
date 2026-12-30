import {
  House, ArrowLeftRight, ChartNoAxesCombined, UserRound, Settings, Wallet
} from 'lucide-react';

export const PAGE_DETAILS = Object.freeze({
  home: { title: 'Overview', subtitle: 'Track your money, manage your spending.' },
  transactions: { title: 'Transactions', subtitle: 'Manage all your expenses.' },
  insights: { title: 'Insights', subtitle: 'Understand your spending habits.' },
  profile: { title: 'Profile', subtitle: 'Manage your account and financial data.' },
  settings: { title: 'Settings', subtitle: 'Customize your Expense Tracker experience.' }
});

export const NAVIGATION_ITEMS = Object.freeze([
  { id: 'home', label: 'Home', icon: House, onepieceIcon: 'home.png' },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight, onepieceIcon: 'transactions.png' },
  { id: 'insights', label: 'Insights', icon: ChartNoAxesCombined, onepieceIcon: 'insights.png' },
  { id: 'profile', label: 'Profile', icon: UserRound, onepieceIcon: 'profile.png' },
  { id: 'settings', label: 'Settings', icon: Settings, onepieceIcon: 'settings.png' }
]);

export const APP_BRAND = Object.freeze({
  title: 'Expense Tracker', tagline: 'Personal Finance',
  version: 'Expense Tracker v2.0', icon: Wallet
});
