import { AuthProvider } from '../context/useAuth';
import { ExpenseDataProvider } from '../context/useExpenseData';
import { SyncProvider } from '../context/useSync';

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
