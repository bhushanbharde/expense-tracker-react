import {
  Cloud,
  CheckCircle2,
  WifiOff,
  AlertCircle,
  RefreshCw,
  Clock
} from 'lucide-react';
import { formatLastSynced } from '../utils/profileUtils';

export default function AccountSyncSection({
  user,
  syncState,
  isSyncing,
  onSync
}) {
  return (
    <>
        <>
          <section className="profile-section">
            <div className="profile-section-heading">
              <p>
                Keep your expense data backed up and synchronized.
              </p>
            </div>

            <div className="profile-sync-card">

              <div className="profile-sync-info">
                <div className="profile-sync-icon">
                  <Cloud size={22} />
                </div>

                <div className="profile-sync-details">
                  <strong>
                    {syncState.phase === 'synced'
                      ? 'Cloud backup is up to date'
                      : syncState.phase === 'syncing'
                        ? 'Updating cloud backup...'
                        : syncState.phase === 'connecting'
                          ? 'Connecting to Firebase...'
                          : syncState.phase === 'offline'
                            ? 'Device is offline'
                            : syncState.phase === 'error'
                              ? 'Cloud backup issue'
                              : 'Cloud backup status'}
                  </strong>

                  <span>
                    {user
                      ? syncState.phase === 'synced'
                        ? 'Your latest expense data is successfully synchronized with Firebase.'
                        : syncState.message || 'Waiting for cloud synchronization.'
                      : 'Sign in to enable Firebase cloud synchronization.'}
                  </span>
                </div>
              </div>

              {user && (
                <div className="profile-sync-status">

                  {syncState.phase === 'synced' && (
                    <CheckCircle2 size={18} />
                  )}

                  {syncState.phase === 'offline' && (
                    <WifiOff size={18} />
                  )}

                  {syncState.phase === 'error' && (
                    <AlertCircle size={18} />
                  )}

                  {syncState.phase === 'syncing' && (
                    <RefreshCw
                      size={18}
                      className="sync-spinning"
                    />
                  )}

                  {syncState.phase === 'connecting' && (
                    <Clock size={18} />
                  )}

                  <span>
                    {syncState.phase === 'synced'
                      ? 'Synced'
                      : syncState.phase === 'syncing'
                        ? 'Syncing'
                        : syncState.phase === 'offline'
                          ? 'Offline'
                          : syncState.phase === 'error'
                            ? 'Error'
                            : 'Connecting'}
                  </span>
                </div>
              )}

              {user && (
                <div className="profile-sync-last">
                  <span>Last synced</span>

                  <strong>
                    {formatLastSynced(syncState.lastSynced)}
                  </strong>
                </div>
              )}

              <button
                type="button"
                className="profile-sync-button"
                onClick={onSync}
                disabled={
                  !user ||
                  isSyncing ||
                  syncState.phase === 'offline'
                }
              >
                <RefreshCw
                  size={17}
                  className={isSyncing ? 'sync-spinning' : ''}
                />

                {isSyncing
                  ? 'Syncing...'
                  : 'Sync data now'}
              </button>

            </div>
          </section>
        </>
    </>
  );
}
