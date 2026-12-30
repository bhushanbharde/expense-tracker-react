import { useRef, useState } from 'react';
import {
  createBackupPayload,
  mergeBackupData,
  parseBackupFile,
  readBackupHistory,
  saveBackupHistory
} from '../services/backupService';

export function useProfileBackup({
  user,
  expenses,
  budget,
  categories,
  accounts,
  transfers,
  theme,
  replaceData,
  setExpenses,
  setCategories,
  setBudget,
  setAccounts,
  setTransfers,
  onThemeChange,
  setError
}) {
  const fileInputRef = useRef(null);
  const [importLoading, setImportLoading] = useState(false);
  const [importMessage, setImportMessage] = useState('');
  const [restoreMode, setRestoreMode] = useState('replace');
  const [pendingBackup, setPendingBackup] = useState(null);
  const [showRestoreConfirmation, setShowRestoreConfirmation] = useState(false);
  const [backupHistory, setBackupHistory] = useState(readBackupHistory);

  function handleDownloadBackup() {
    setError('');
    setImportMessage('');

    try {
      const backup = createBackupPayload({ expenses, budget, categories, accounts, transfers, theme });
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const date = new Date();
      const filename = `expense-tracker-backup-${date.toISOString().slice(0, 10)}.json`;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      const updatedHistory = saveBackupHistory({
        id: `${Date.now()}`,
        filename,
        date: date.toISOString(),
        size: blob.size
      }, backupHistory);
      setBackupHistory(updatedHistory);
      setImportMessage('Backup downloaded successfully.');
    } catch (error) {
      setError(error.message || 'Unable to download backup.');
    }
  }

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
      const backup = await parseBackupFile(file);
      setPendingBackup(backup);
      setShowRestoreConfirmation(true);
    } catch (error) {
      setError(error.message || 'Unable to read backup file.');
    } finally {
      setImportLoading(false);
      event.target.value = '';
    }
  }

  function closeRestoreConfirmation() {
    setShowRestoreConfirmation(false);
    setPendingBackup(null);
  }

  function handleConfirmRestore() {
    if (!pendingBackup) return;

    try {
      if (restoreMode === 'replace') {
        replaceData({
          expenses: pendingBackup.expenses,
          budget: pendingBackup.budget,
          categories: pendingBackup.categories,
          accounts: pendingBackup.accounts,
          transfers: pendingBackup.transfers
        });
      } else {
        const merged = mergeBackupData({
          backup: pendingBackup,
          expenses,
          categories,
          budget,
          accounts,
          transfers
        });
        setExpenses(merged.expenses);
        setCategories(merged.categories);
        setAccounts?.(merged.accounts);
        setTransfers?.(merged.transfers);
        if (!budget || Number(budget) <= 0) setBudget(merged.budget);
      }

      const importedTheme = pendingBackup.settings?.theme;
      if (['light', 'dark'].includes(importedTheme)) onThemeChange?.(importedTheme);

      setImportMessage(restoreMode === 'replace'
        ? 'Backup restored successfully. Existing data was replaced.'
        : 'Backup merged successfully.');
      closeRestoreConfirmation();
    } catch (error) {
      setError(error.message || 'Unable to restore backup.');
    }
  }

  return {
    fileInputRef,
    importLoading,
    importMessage,
    restoreMode,
    setRestoreMode,
    pendingBackup,
    showRestoreConfirmation,
    backupHistory,
    handleDownloadBackup,
    handleImportClick,
    handleImportFile,
    handleConfirmRestore,
    closeRestoreConfirmation
  };
}
