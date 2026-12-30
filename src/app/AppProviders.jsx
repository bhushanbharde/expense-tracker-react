import { AuthProvider } from '../context/AuthContext';
import { ExpenseDataProvider } from '../context/ExpenseDataContext';
import { SyncProvider } from '../context/SyncContext';

/**
 * Keeps application-wide provider composition out of the React entry point.
 * Add new global providers here only when multiple features need their state.
 */
export default function AppProviders({ children }) {
  return (
    <AuthProvider>
      <ExpenseDataProvider>
        <SyncProvider>{children}</SyncProvider>
      </ExpenseDataProvider>
    </AuthProvider>
  );
}
