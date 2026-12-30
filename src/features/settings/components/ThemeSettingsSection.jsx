import { Check, Sun } from 'lucide-react';
import { THEME_OPTIONS } from '../utils/themeOptions';

function ThemeSettingsSection({ theme, onThemeChange }) {
  return (
    <section className="settings-section">
      <h3>Appearance</h3>
      <div className="settings-card">
        <div className="settings-option">
          <div className="settings-option-icon">
            {theme === 'onepiece' ? (
              <img src="/images/theme-icons/compass.png" alt="" className="theme-custom-icon" />
            ) : <Sun size={21} />}
          </div>
          <div className="settings-option-content">
            <h4>Theme</h4>
            <p>Choose how Expense Tracker looks on your device.</p>
          </div>
        </div>
        <div className="settings-theme-options">
          {THEME_OPTIONS.map(({ id, label, Icon, customIcon }) => (
            <button
              key={id}
              type="button"
              className={`settings-theme-button ${theme === id ? 'active' : ''}`}
              onClick={() => onThemeChange(id)}
              aria-pressed={theme === id}
            >
              {theme === 'onepiece' && customIcon ? (
                <img src={customIcon} alt="" className="theme-custom-icon" />
              ) : <Icon size={17} />}
              <span>{label}</span>
              {theme === id && <Check size={16} />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ThemeSettingsSection;
