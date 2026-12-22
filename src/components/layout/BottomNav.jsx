
import {
  House,
  ArrowLeftRight,
  ChartNoAxesCombined,
  UserRound,
  Settings
} from 'lucide-react';

const navigationItems = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'insights', label: 'Insights', icon: ChartNoAxesCombined },
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'settings', label: 'Settings', icon: Settings }
];

function BottomNav({ activePage, onNavigate }) {
  return (
    <nav className="bottom-nav">
      {navigationItems.map((item) => {
        const Icon = item.icon;

        return (
          <button
            key={item.id}
            className={`bottom-nav-item ${
              activePage === item.id ? 'active' : ''
            }`}
            onClick={() => onNavigate(item.id)}
          >
            <Icon size={22} strokeWidth={1.8} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export default BottomNav;
