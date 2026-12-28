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

function BottomNav({ activePage, onNavigate, theme }) {
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {navigationItems.map((item) => {
        const Icon = item.icon;
        const isActive = activePage === item.id;

        const iconFiles = {
          home: 'home.png',
          transactions: 'transactions.png',
          insights: 'insights.png',
          profile: 'profile.png',
          settings: 'settings.png',
        };

        return (
          <button
            key={item.id}
            type="button"
            className={`bottom-nav-item ${isActive ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
            aria-current={isActive ? 'page' : undefined}
            aria-label={item.label}
          >
            <span className="bottom-nav-icon">
              {theme === 'onepiece' ? (
                <img
                  src={`/images/theme-icons/${iconFiles[item.id]}`}
                  alt=""
                  className="theme-custom-icon"
                />
              ) : (
                <Icon
                  size={22}
                  strokeWidth={isActive ? 2.2 : 1.8}
                />
              )}
            </span>

            <span className="bottom-nav-label">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

export default BottomNav;