
import { useAuth } from '../context/AuthContext';
import {
  signInWithGoogle,
  signOutUser
} from '../services/authService';
import './ProfilePage.css';
import { useRef, useState } from 'react';
import { LogIn, LogOut, UserRound, Upload } from 'lucide-react';

import { useExpenseData } from '../context/ExpenseDataContext';

function ProfilePage() {
  const { user, authLoading } = useAuth();

  const { replaceData } = useExpenseData();

  const fileInputRef = useRef(null);

  const [importLoading, setImportLoading] = useState(false);
  const [importMessage, setImportMessage] = useState('');

  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  function handleImportClick() {
    setError('');
    setImportMessage('');
    fileInputRef.current?.click();
  }

  async function handleImportFile(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError('');
    setImportMessage('');

    if (user) {
      setError('Please sign out before importing your backup.');
      event.target.value = '';
      return;
    }

    setImportLoading(true);

    try {
      const backup = JSON.parse(await file.text());

      if (
        backup.app !== 'expense-tracker' ||
        backup.version !== 1 ||
        !Array.isArray(backup.expenses) ||
        !Array.isArray(backup.categories)
      ) {
        throw new Error('Invalid expense tracker backup file.');
      }

      const invalidIndex = backup.expenses.findIndex((expense) => (
        !expense ||
        expense.id === undefined ||
        expense.id === null ||
        !Number.isFinite(Number(expense.amount)) ||
        Number(expense.amount) <= 0 ||
        typeof expense.category !== 'string' ||
        typeof expense.date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(expense.date)
      ));

      if (invalidIndex !== -1) {
        throw new Error(
          `Invalid expense record at position ${invalidIndex + 1}.`
        );
      }

      const budget = Number(backup.budget);

      replaceData({
        expenses: backup.expenses.map((expense) => ({
          id: expense.id,
          amount: Number(expense.amount),
          category: expense.category,
          note: String(expense.note || ''),
          date: expense.date
        })),
        budget: Number.isFinite(budget) && budget > 0 ? budget : 0,
        categories: backup.categories
      });

      setImportMessage(
        `Successfully imported ${backup.expenses.length} expenses.`
      );
    } catch (error) {
      setError(error.message || 'Unable to import backup file.');
    } finally {
      setImportLoading(false);
      event.target.value = '';
    }
  }

  async function handleSignIn() {
    setActionLoading(true);
    setError('');

    try {
      await signInWithGoogle();
    } catch (error) {
      setError(error.message || 'Google sign-in failed.');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleSignOut() {
    setActionLoading(true);
    setError('');

    try {
      await signOutUser();
    } catch (error) {
      setError(error.message || 'Sign-out failed.');
    } finally {
      setActionLoading(false);
    }
  }

  if (authLoading) {
    return <div className="profile-loading">Checking account...</div>;
  }

  return (
    <div className="profile-page">
      <section className="profile-account-card">
        <div className="profile-account-icon">
          {user?.photoURL ? (
            <img src={user.photoURL} alt="Profile" />
          ) : (
            <UserRound size={28} />
          )}
        </div>

        <div className="profile-account-info">
          <h2>{user ? user.displayName || 'Google User' : 'Guest User'}</h2>
          <p>
            {user
              ? user.email
              : 'Sign in to access your synced expense data.'}
          </p>
        </div>
      </section>

      <section className="profile-restore-card">
        <div>
          <h3>Restore Backup</h3>
          <p>
            Import your expenses, budget and categories from a JSON backup.
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={handleImportFile}
        />

        <button
          type="button"
          className="profile-auth-button"
          onClick={handleImportClick}
          disabled={importLoading || Boolean(user)}
        >
          <Upload size={18} />
          {importLoading ? 'Importing...' : 'Import JSON Backup'}
        </button>

        {user && (
          <p className="profile-restore-note">
            Sign out before importing your backup.
          </p>
        )}

        {importMessage && (
          <p className="profile-success" role="status">
            {importMessage}
          </p>
        )}
      </section>

      {error && (
        <p className="profile-error" role="alert">
          {error}
        </p>
      )}

      {user ? (
        <button
          type="button"
          className="profile-auth-button"
          onClick={handleSignOut}
          disabled={actionLoading}
        >
          <LogOut size={18} />
          {actionLoading ? 'Signing out...' : 'Sign Out'}
        </button>
      ) : (
        <button
          type="button"
          className="profile-auth-button"
          onClick={handleSignIn}
          disabled={actionLoading}
        >
          <LogIn size={18} />
          {actionLoading ? 'Signing in...' : 'Sign in with Google'}
        </button>
      )}
    </div>
  );
}

export default ProfilePage;
