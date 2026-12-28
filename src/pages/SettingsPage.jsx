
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
  Compass
} from 'lucide-react';

import './SettingsPage.css';

const THEME_OPTIONS = [
  { id: 'light', label: 'Light', Icon: Sun },
  { id: 'purple', label: 'Deep Purple', Icon: Moon },
  { id: 'blue', label: 'Ocean Blue', Icon: Waves },
  { id: 'graphite', label: 'Graphite Dark', Icon: Circle },
  { id: 'zen', label: 'Zen White', Icon: Sparkles },
  { id: 'green', label: 'Forest Green', Icon: Leaf },
  { id: 'anime', label: 'Anime Dream', Icon: Sparkles },
  { id: 'ghibli', label: 'Studio Ghibli', Icon: Leaf },
  { id: 'onepiece', label: 'One Piece', Icon: Compass }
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
              <Sun size={21} />
            </div>

            <div className="settings-option-content">
              <h4>Theme</h4>
              <p>Choose how Expense Tracker looks on your device.</p>
            </div>
          </div>

          <div className="settings-theme-options">
            {THEME_OPTIONS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                className={`settings-theme-button ${
                  theme === id ? 'active' : ''
                }`}
                onClick={() => onThemeChange(id)}
                aria-pressed={theme === id}
              >
                <Icon size={17} />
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
              <Smartphone size={21} />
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
