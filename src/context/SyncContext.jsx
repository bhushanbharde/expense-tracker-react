
import {
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';

import { createSync } from '../services/syncService';
import { syncSdk } from '../services/firebaseSyncAdapter';
import { useExpenseData } from './useExpenseData';
import { SyncContext } from './SyncContextValue';



export function SyncProvider({ children }) {
  const { syncApp } = useExpenseData();

  const syncRef = useRef(null);

  const [syncState, setSyncState] = useState({
    phase: 'connecting',
    message: ''
  });

  useEffect(() => {
    const sync = createSync({
      app: syncApp,
      sdk: syncSdk,
      storage: window.localStorage,
      onUi: (nextState) => {
        // console.log('[Expense Sync]', nextState);
        setSyncState(nextState);
      },
      online: () => navigator.onLine
    });

    syncRef.current = sync;

    function handleConnectivityChange() {
      sync.connectivityChanged();
    }

    window.addEventListener('online', handleConnectivityChange);
    window.addEventListener('offline', handleConnectivityChange);

    sync.start();

    return () => {
      window.removeEventListener('online', handleConnectivityChange);
      window.removeEventListener('offline', handleConnectivityChange);

      sync.stop();

      if (syncRef.current === sync) {
        syncRef.current = null;
      }
    };
  }, [syncApp]);

  const value = useMemo(() => ({
    syncState,
    syncNow: () => syncRef.current?.syncNow()
  }), [syncState]);

  return (
    <SyncContext.Provider value={value}>
      {children}
    </SyncContext.Provider>
  );
}
