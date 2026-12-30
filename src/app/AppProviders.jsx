import { AuthProvider } from '../context/AuthContext';
import { ExpenseDataProvider } from '../context/ExpenseDataContext';
import { SyncProvider } from '../context/SyncContext';
import { ThemeProvider } from '../hooks/useTheme';

/** Keeps application-wide provider composition out of the React entry point. */
export default function AppProviders({ children }) {
  return (
    <AuthProvider>
      <ExpenseDataProvider>
        <ThemeProvider>
          <SyncProvider>{children}</SyncProvider>
        </ThemeProvider>
      </ExpenseDataProvider>
    </AuthProvider>
  );
}
