
import {
  House,
  ArrowLeftRight,
  ChartNoAxesCombined,
  UserRound,
  Wallet,
  Settings
} from 'lucide-react';

const navigationItems = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'insights', label: 'Insights', icon: ChartNoAxesCombined },
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'settings', label: 'Settings', icon: Settings }
];

function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Wallet size={22} />
        </div>

        <span>Expense Tracker</span>
      </div>

      <nav className="sidebar-nav">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              className={`nav-item ${
                activePage === item.id ? 'active' : ''
              }`}
              onClick={() => onNavigate(item.id)}
            >
              <Icon size={20} strokeWidth={1.8} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <span>Personal Finance</span>
        <span>Expense Tracker v2.0</span>
      </div>
    </aside>
  );
}

export default Sidebar;