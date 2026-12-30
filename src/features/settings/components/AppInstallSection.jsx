import { Check, Download, Smartphone } from 'lucide-react';
import { useAppInstall } from '../hooks/useAppInstall';

function AppInstallSection({ installPrompt, isAppInstalled, theme }) {
  const { showInstructions, installing, handleInstall, dismissInstructions } =
    useAppInstall({ installPrompt });

  return (
    <section className="settings-section">
      <h3>Application</h3>
      <div className="settings-card">
        <div className="settings-option">
          <div className="settings-option-icon">
            {theme === 'onepiece' ? (
              <img src="/images/theme-icons/ship.png" alt="" className="theme-custom-icon" />
            ) : <Smartphone size={21} />}
          </div>
          <div className="settings-option-content">
            <h4>Install App</h4>
            <p>Install Expense Tracker on your device for quick and easy access.</p>
          </div>
          {isAppInstalled ? (
            <span className="settings-installed"><Check size={16} />Installed</span>
          ) : (
            <button type="button" className="settings-install-button" onClick={handleInstall} disabled={installing}>
              <Download size={17} />{installing ? 'Installing...' : 'Install'}
            </button>
          )}
        </div>
        {showInstructions && !isAppInstalled && (
          <div className="settings-install-note">
            <strong>Install Expense Tracker</strong>
            <p>Open your browser menu and select "Install app" or "Add to Home screen".</p>
            <button type="button" onClick={dismissInstructions}>Got it</button>
          </div>
        )}
      </div>
    </section>
  );
}

export default AppInstallSection;
