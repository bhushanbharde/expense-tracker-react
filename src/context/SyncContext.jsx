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
import useTheme from '../hooks/useTheme';
import { normalizeTheme } from '../app/themeConfig';

export function SyncProvider({ children }) {
  const { syncApp } = useExpenseData();
  const { theme, changeTheme } = useTheme();

  const syncRef = useRef(null);
  const themeRef = useRef(theme);
  const previousThemeRef = useRef(theme);
  themeRef.current = theme;

  const [syncState, setSyncState] = useState({
    phase: 'connecting',
    message: ''
  });

  useEffect(() => {
    const sync = createSync({
      app: syncApp,
      sdk: syncSdk,
      storage: window.localStorage,
      getTheme: () => themeRef.current,
      applyTheme: (nextTheme) => {
        const normalized = normalizeTheme(nextTheme);
        // Update the ref immediately so reconciliation reads the applied value
        // before React commits the next render.
        themeRef.current = normalized;
        changeTheme(normalized);
      },
      onUi: (nextState) => setSyncState(nextState),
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
      if (syncRef.current === sync) syncRef.current = null;
    };
  }, [syncApp, changeTheme]);

  useEffect(() => {
    if (previousThemeRef.current === theme) return;
    previousThemeRef.current = theme;
    syncRef.current?.localChanged();
  }, [theme]);

  const value = useMemo(() => ({
    syncState,
    syncNow: () => syncRef.current?.syncNow()
  }), [syncState]);

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
}
