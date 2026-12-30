
import { useState } from 'react';
import {
  Smartphone,
  Download,
  Check,
  Sun,
  Moon,
  Waves,
  Circle,
  Leaf,
  Sparkles,
  Compass,
  Ship
} from 'lucide-react';

import './SettingsPage.css';

const THEME_OPTIONS = [
  { id: 'light', label: 'Light', Icon: Sun, customIcon: '/images/theme-icons/notes.png' },
  { id: 'purple', label: 'Deep Purple', Icon: Moon, customIcon: '/images/theme-icons/explore-compass.png' },
  { id: 'blue', label: 'Ocean Blue', Icon: Waves, customIcon: '/images/theme-icons/calendar.png' },
  { id: 'graphite', label: 'Graphite Dark', Icon: Circle, customIcon: '/images/theme-icons/notifications.png' },
  { id: 'zen', label: 'Zen White', Icon: Sparkles, customIcon: '/images/theme-icons/support-help.png' },
  { id: 'green', label: 'Forest Green', Icon: Leaf, customIcon: '/images/theme-icons/goal-target.png' },
  { id: 'anime', label: 'Anime Dream', Icon: Sparkles, customIcon: '/images/theme-icons/checklist.png' },
  { id: 'ghibli', label: 'Studio Ghibli', Icon: Leaf, customIcon: '/images/theme-icons/ship2.png' },
  { id: 'onepiece', label: 'One Piece', Icon: Compass, customIcon: '/images/theme-icons/jolly-roger.png' }
];

function SettingsPage({
  installPrompt,
  isAppInstalled,
  theme,
  onThemeChange
}) {
  const [showInstructions, setShowInstructions] = useState(false);
  const [installing, setInstalling] = useState(false);

  async function handleInstall() {
    if (!installPrompt) {
      setShowInstructions(true);
      return;
    }

    setInstalling(true);

    try {
      await installPrompt.prompt();

      const result = await installPrompt.userChoice;

      if (result.outcome === 'dismissed') {
        setShowInstructions(false);
      }
    } catch (error) {
      console.error('[PWA] Installation failed:', error);
    } finally {
      setInstalling(false);
    }
  }

  return (
    <div className="settings-page">

      <section className="settings-section">
        <h3>Appearance</h3>

        <div className="settings-card">
          <div className="settings-option">
            <div className="settings-option-icon">
              {theme === 'onepiece' ? (
                <img
                  src="/images/theme-icons/compass.png"
                  alt=""
                  className="theme-custom-icon"
                />
              ) : (
                <Sun size={21} />
              )}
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
                className={`settings-theme-button ${theme === id ? 'active' : ''
                  }`}
                onClick={() => onThemeChange(id)}
                aria-pressed={theme === id}
              >
                {theme === 'onepiece' && customIcon ? (
                  <img
                    src={customIcon}
                    alt=""
                    className="theme-custom-icon"
                  />
                ) : (
                  <Icon size={17} />
                )}
                <span>{label}</span>
                {theme === id && <Check size={16} />}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="settings-section">
        <h3>Application</h3>

        <div className="settings-card">
          <div className="settings-option">
            <div className="settings-option-icon">
              {theme === 'onepiece' ? (
                <img
                  src="/images/theme-icons/ship.png"
                  alt=""
                  className="theme-custom-icon"
                />
              ) : (
                <Smartphone size={21} />
              )}
            </div>

            <div className="settings-option-content">
              <h4>Install App</h4>
              <p>
                Install Expense Tracker on your device for
                quick and easy access.
              </p>
            </div>

            {isAppInstalled ? (
              <span className="settings-installed">
                <Check size={16} />
                Installed
              </span>
            ) : (
              <button
                type="button"
                className="settings-install-button"
                onClick={handleInstall}
                disabled={installing}
              >
                <Download size={17} />
                {installing ? 'Installing...' : 'Install'}
              </button>
            )}
          </div>

          {showInstructions && !isAppInstalled && (
            <div className="settings-install-note">
              <strong>Install Expense Tracker</strong>
              <p>
                Open your browser menu and select
                "Install app" or "Add to Home screen".
              </p>
              <button
                type="button"
                onClick={() => setShowInstructions(false)}
              >
                Got it
              </button>
            </div>
          )}
        </div>
      </section>

    </div>
  );
}

export default SettingsPage;
