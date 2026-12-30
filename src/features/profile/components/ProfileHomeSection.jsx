import {
  LogIn,
  LogOut,
  UserRound,
  ChevronRight,
  Cloud,
  Wallet,
  Tags,
  Database
} from 'lucide-react';

export default function ProfileHomeSection({
  isActive,
  user,
  theme,
  actionLoading,
  onSignIn,
  onSignOut,
  onNavigate
}) {
  return isActive ? (
    <>
        <>
          <section className="profile-account-card">
            <div className="profile-account-icon">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt="Profile"
                />
              ) : (
                theme === 'onepiece' ? (
                  <img
                    src="/images/theme-icons/profile.png"
                    alt=""
                    className="theme-custom-icon"
                  />
                ) : (
                  <UserRound size={28} />
                )
              )}
            </div>

            <div className="profile-account-info">
              <h2>
                {user
                  ? user.displayName || 'Google User'
                  : 'Guest User'}
              </h2>

              <p>
                {user
                  ? user.email
                  : 'Sign in to access your synced expense data.'}
              </p>
            </div>
          </section>

          {!user && (
            <button
              type="button"
              className="profile-auth-button"
              onClick={onSignIn}
              disabled={actionLoading}
            >
              <LogIn size={18} />

              {actionLoading
                ? 'Signing in...'
                : 'Sign in with Google'}
            </button>
          )}

          {user && (
            <button
              type="button"
              className="profile-auth-button profile-logout-button"
              onClick={onSignOut}
              disabled={actionLoading}
            >
              <LogOut size={18} />

              {actionLoading
                ? 'Signing out...'
                : 'Log Out'}
            </button>
          )}

          <div className="profile-menu">

            <button
              type="button"
              className="profile-menu-item"
              onClick={() => onNavigate('account')}
            >
              <span className="profile-menu-icon">
                {theme === 'onepiece' ? (
                  <img
                    src="/images/theme-icons/cloud-sync.png"
                    alt=""
                    className="theme-custom-icon"
                  />
                ) : (
                  <Cloud size={20} />
                )}
              </span>

              <span className="profile-menu-text">
                <strong>Account & Cloud Sync</strong>
                <small>Manage your account and sync</small>
              </span>

              <ChevronRight size={20} />
            </button>

            <button
              type="button"
              className="profile-menu-item"
              onClick={() => onNavigate('accounts')}
            >
              <span className="profile-menu-icon">
                {theme === 'onepiece' ? (
                  <img
                    src="/images/theme-icons/treasure-chest.png"
                    alt=""
                    className="theme-custom-icon"
                  />
                ) : (
                  <Wallet size={20} />
                )}
              </span>

              <span className="profile-menu-text">
                <strong>Accounts & Wallets</strong>
                <small>Manage bank accounts, cash and cards</small>
              </span>

              <ChevronRight size={20} />
            </button>

            <button
              type="button"
              className="profile-menu-item"
              onClick={() => onNavigate('budget')}
            >
              <span className="profile-menu-icon">
                {theme === 'onepiece' ? (
                  <img
                    src="/images/theme-icons/treasure-chest.png"
                    alt=""
                    className="theme-custom-icon"
                  />
                ) : (
                  <Wallet size={20} />
                )}
              </span>

              <span className="profile-menu-text">
                <strong>Budget</strong>
                <small>Manage your monthly spending limit</small>
              </span>

              <ChevronRight size={20} />
            </button>

            <button
              type="button"
              className="profile-menu-item"
              onClick={() => onNavigate('categories')}
            >
              <span className="profile-menu-icon">
                {theme === 'onepiece' ? (
                  <img
                    src="/images/theme-icons/compass.png"
                    alt=""
                    className="theme-custom-icon"
                  />
                ) : (
                  <Tags size={20} />
                )}
              </span>

              <span className="profile-menu-text">
                <strong>Category Management</strong>
                <small>Manage built-in and custom categories</small>
              </span>

              <ChevronRight size={20} />
            </button>

            <button
              type="button"
              className="profile-menu-item"
              onClick={() => onNavigate('backup')}
            >
              <span className="profile-menu-icon">
                {theme === 'onepiece' ? (
                  <img
                    src="/images/theme-icons/treasure-map.png"
                    alt=""
                    className="theme-custom-icon"
                  />
                ) : (
                  <Database size={20} />
                )}
              </span>

              <span className="profile-menu-text">
                <strong>Backup & Restore</strong>
                <small>Export or import your expense data</small>
              </span>

              <ChevronRight size={20} />
            </button>

          </div>
        </>
    </>
  ) : null;
}
