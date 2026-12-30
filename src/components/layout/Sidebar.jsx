import { APP_BRAND, NAVIGATION_ITEMS } from '../../app/config/navigationConfig';

function Sidebar({ activePage, onNavigate }) {
  const BrandIcon = APP_BRAND.icon;
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon"><BrandIcon size={22} /></div>
        <span>{APP_BRAND.title}</span>
      </div>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {NAVIGATION_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button key={item.id} type="button"
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}>
              <Icon size={20} strokeWidth={1.8} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
      <div className="sidebar-footer">
        <span>{APP_BRAND.tagline}</span>
        <span>{APP_BRAND.version}</span>
      </div>
    </aside>
  );
}
export default Sidebar;
