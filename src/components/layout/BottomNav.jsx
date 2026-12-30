import { NAVIGATION_ITEMS } from '../../app/config/navigationConfig';

function BottomNav({ activePage, onNavigate, theme }) {
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {NAVIGATION_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activePage === item.id;
        return (
          <button key={item.id} type="button"
            className={`bottom-nav-item ${isActive ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
            aria-current={isActive ? 'page' : undefined}
            aria-label={item.label}>
            <span className="bottom-nav-icon">
              {theme === 'onepiece' ? (
                <img src={`/images/theme-icons/${item.onepieceIcon}`} alt="" className="theme-custom-icon" />
              ) : (
                <Icon size={22} strokeWidth={isActive ? 2.2 : 1.8} />
              )}
            </span>
            <span className="bottom-nav-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
export default BottomNav;
