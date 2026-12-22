
import { useState } from 'react';
import { Smartphone, Download, Check, ChevronRight } from 'lucide-react';

import './SettingsPage.css';

function SettingsPage({
  installPrompt,
  isAppInstalled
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
