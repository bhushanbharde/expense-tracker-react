import { ThemeSettingsSection, AppInstallSection } from '../features/settings';
import './SettingsPage.css';

function SettingsPage({ installPrompt, isAppInstalled, theme, onThemeChange }) {
  return (
    <div className="settings-page">
      <ThemeSettingsSection theme={theme} onThemeChange={onThemeChange} />
      <AppInstallSection installPrompt={installPrompt} isAppInstalled={isAppInstalled} theme={theme} />
    </div>
  );
}

export default SettingsPage;
