
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, X, Download } from 'lucide-react';

import { useAuth } from '../context/useAuth';
import { signInWithGoogle, signOutUser } from '../services/authService';
import { useExpenseData } from '../context/useExpenseData';
import { useSync } from '../context/useSync';
import { useProfileBudget } from '../features/profile/hooks/useProfileBudget';
import { useProfileBackup } from '../features/profile/hooks/useProfileBackup';
import { useProfilePdfReport } from '../features/profile/hooks/useProfilePdfReport';

import './ProfilePage.css';
import ProfileHomeSection from '../features/profile/components/ProfileHomeSection';
import BudgetSettingsSection from '../features/profile/components/BudgetSettingsSection';
import BackupRestoreSection from '../features/profile/components/BackupRestoreSection';
import AccountSyncSection from '../features/profile/components/AccountSyncSection';
import CategoryManagementSection from '../features/categories/components/CategoryManagementSection';
import AccountsManagementSection from '../features/accounts/components/AccountsManagementSection';

// --------------------------------------------------
// PROFILE PAGE
// --------------------------------------------------

function ProfilePage({ theme, onThemeChange, initialSection = 'main' }) {
  const { user, authLoading } = useAuth();

  const { syncState, syncNow } = useSync();

  const {
    replaceData,
    expenses,
    budget,
    setBudget,
    categories,
    setCategories,
    setExpenses,
    accounts,
    transfers,
    setAccounts,
    setTransfers,
    addTransfer,
    deleteTransfer
  } = useExpenseData();

  // ------------------------------------------------
  // GENERAL STATE
  // ------------------------------------------------

  const [activeSection, setActiveSection] = useState(initialSection);

  const [actionLoading, setActionLoading] = useState(false);
  // Feature-specific state and business logic live in dedicated hooks.
  const [error, setError] = useState('');

  const budgetManager = useProfileBudget({ expenses, budget, setBudget });
  const backupManager = useProfileBackup({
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
  });
  const pdfReport = useProfilePdfReport({ expenses, budget, setError });

  // ------------------------------------------------
  // SECTION TITLES
  // ------------------------------------------------

  const sections = {
    account: 'Account & Cloud Sync',
    accounts: 'Accounts & Wallets',
    budget: 'Budget',
    categories: 'Category Management',
    backup: 'Backup & Restore'
  };

  // ------------------------------------------------
  // SYNC STATUS
  // ------------------------------------------------

  const isSyncing =
    syncState.phase === 'syncing' ||
    syncState.phase === 'connecting';

  // ------------------------------------------------
  // AUTHENTICATION
  // ------------------------------------------------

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

  // ------------------------------------------------
  // LOADING
  // ------------------------------------------------

  if (authLoading) {
    return (
      <div className="profile-loading">
        Checking account...
      </div>
    );
  }

  // ------------------------------------------------
  // RENDER
  // ------------------------------------------------

  return (
    <div className="profile-page">

      {/* ==========================================
          MAIN PROFILE SCREEN
      ========================================== */}

      <ProfileHomeSection
        isActive={activeSection === 'main'}
        user={user}
        theme={theme}
        actionLoading={actionLoading}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onNavigate={setActiveSection}
      />
      {/* ==========================================
          DETAIL SCREEN HEADER
      ========================================== */}

      {activeSection !== 'main' && (
        <div className="profile-detail-header">
          <button
            type="button"
            className="profile-back-button"
            onClick={() => setActiveSection('main')}
            aria-label="Back to Profile"
          >
            <ArrowLeft size={20} />
          </button>

          <h2>{sections[activeSection]}</h2>
        </div>
      )}

      {/* ==========================================
          ACCOUNT & CLOUD SYNC
      ========================================== */}

      {activeSection === 'account' && (
        <AccountSyncSection
          user={user}
          syncState={syncState}
          isSyncing={isSyncing}
          onSync={syncNow}
        />
      )}
      {/* ==========================================
          BUDGET
      ========================================== */}

      {activeSection === 'accounts' && (
        <AccountsManagementSection
          accounts={accounts}
          expenses={expenses}
          transfers={transfers}
          setAccounts={setAccounts}
          addTransfer={addTransfer}
          deleteTransfer={deleteTransfer}
        />
      )}

      {activeSection === 'budget' && (
        <BudgetSettingsSection
          budget={budget}
          budgetMonth={budgetManager.budgetMonth}
          monthlySpent={budgetManager.monthlySpent}
          budgetPercentage={budgetManager.budgetPercentage}
          budgetRemaining={budgetManager.budgetRemaining}
          budgetTips={budgetManager.budgetTips}
          onEditBudget={budgetManager.openBudgetModal}
        />
      )}

      {activeSection === 'categories' && (
        <CategoryManagementSection
          categories={categories}
          expenses={expenses}
          setCategories={setCategories}
          setExpenses={setExpenses}
        />
      )}

      {/* ==========================================
        BACKUP & RESTORE
      ========================================== */}

      {activeSection === 'backup' && (
        <BackupRestoreSection
          user={user}
          fileInputRef={backupManager.fileInputRef}
          importLoading={backupManager.importLoading}
          importMessage={backupManager.importMessage}
          restoreMode={backupManager.restoreMode}
          setRestoreMode={backupManager.setRestoreMode}
          backupHistory={backupManager.backupHistory}
          pdfMessage={pdfReport.pdfMessage}
          onDownloadBackup={backupManager.handleDownloadBackup}
          onFullPdfExport={pdfReport.handleFullPdfExport}
          onOpenPdfOptions={() => pdfReport.setShowPdfOptions(true)}
          onImportClick={backupManager.handleImportClick}
          onImportFile={backupManager.handleImportFile}
        />
      )}

      {/* ==========================================
          GENERAL ERROR MESSAGE
      ========================================== */}

      {error && (
        <p className="profile-error" role="alert">
          {error}
        </p>
      )}

      {/* ==========================================
          EDIT BUDGET MODAL
      ========================================== */}

      {budgetManager.budgetModalOpen && activeSection === 'budget' &&
        createPortal(
          <div className="profile-modal-overlay">

            <form className="profile-budget-modal category-modal  " onSubmit={budgetManager.handleBudgetSave} >

              <div className="profile-modal-heading">
                <div>
                  <h3>Edit Monthly Budget</h3>
                  <p>Set your spending limit for the month.</p>
                </div>

                <button
                  type="button"
                  className="profile-modal-close"
                  onClick={() => budgetManager.setBudgetModalOpen(false)}
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>

              <label htmlFor="profile-budget-input">
                Monthly budget amount (₹)
              </label>

              <input
                id="profile-budget-input"
                type="number"
                min="1"
                step="1"
                value={budgetManager.budgetInput}
                onChange={(event) => {
                  budgetManager.setBudgetInput(event.target.value);
                  budgetManager.setBudgetError('');
                }}
                placeholder="Enter amount"
                autoFocus
              />

              {budgetManager.budgetError && (
                <p className="profile-error" role="alert">
                  {budgetManager.budgetError}
                </p>
              )}

              <div className="profile-modal-actions">

                <button
                  type="button"
                  className="profile-modal-cancel"
                  onClick={() => budgetManager.setBudgetModalOpen(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="profile-modal-save"
                >
                  Save Budget
                </button>

              </div>

            </form>
          </div>,
          document.body
        )
      }


      {/* ==========================================
          RESTORE CONFIRMATION
      ========================================== */}

      {backupManager.showRestoreConfirmation && backupManager.pendingBackup &&
        createPortal(
          <div className="profile-modal-overlay">

            <div className="profile-budget-modal category-modal">

              <div className="profile-modal-heading">
                <div>
                  <h3>Confirm Restore</h3>
                  <p>
                    Please review your restore selection before continuing.
                  </p>
                </div>

                <button
                  type="button"
                  className="profile-modal-close"
                  onClick={backupManager.closeRestoreConfirmation}
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>

              <p>
                <strong>Restore mode:</strong>{' '}
                {backupManager.restoreMode === 'replace' ? 'Replace Existing Data' : 'Merge Data'}
              </p>

              <p>
                <strong>Expenses in backup:</strong>{' '}
                {backupManager.pendingBackup.expenses.length}
              </p>

              <p>
                <strong>Categories in backup:</strong>{' '}
                {backupManager.pendingBackup.categories.length}
              </p>

              <p>
                <strong>Accounts in backup:</strong>{' '}
                {backupManager.pendingBackup.accounts?.length || 0}
              </p>

              <p>
                <strong>Transfers in backup:</strong>{' '}
                {backupManager.pendingBackup.transfers?.length || 0}
              </p>

              {backupManager.restoreMode === 'replace' && (
                <p className="profile-error">
                  Warning: Your current expenses, accounts, transfers, budget and custom categories
                  will be replaced.
                </p>
              )}

              <div className="profile-modal-actions">

                <button
                  type="button"
                  className="profile-modal-cancel"
                  onClick={backupManager.closeRestoreConfirmation}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="profile-modal-save"
                  onClick={backupManager.handleConfirmRestore}
                >
                  Confirm Restore
                </button>

              </div>

            </div>

          </div>,
          document.body
        )
      }

      {/* ==========================================
          CUSTOM PDF REPORT
      ========================================== */}

      {pdfReport.showPdfOptions && activeSection === 'backup' &&
        createPortal(
          <div className="profile-modal-overlay">

            <form
              className="profile-budget-modal category-modal"
              onSubmit={pdfReport.handleCustomPdfExport}
            >

              <div className="profile-modal-heading">
                <div>
                  <h3>Custom PDF Report</h3>
                  <p>Select a date range and the sections to include.</p>
                </div>

                <button
                  type="button"
                  className="profile-modal-close"
                  onClick={() => pdfReport.setShowPdfOptions(false)}
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>

              <label htmlFor="pdf-start-date">Start Date</label>
              <input
                id="pdf-start-date"
                type="date"
                value={pdfReport.pdfStartDate}
                onChange={(event) => pdfReport.setPdfStartDate(event.target.value)}
                max={pdfReport.pdfEndDate || undefined}
              />

              <label htmlFor="pdf-end-date">End Date</label>
              <input
                id="pdf-end-date"
                type="date"
                value={pdfReport.pdfEndDate}
                onChange={(event) => pdfReport.setPdfEndDate(event.target.value)}
                min={pdfReport.pdfStartDate || undefined}
              />

              <div className="profile-pdf-sections">
                <strong>Report Sections</strong>

                <label className="profile-restore-option">
                  <input
                    type="checkbox"
                    checked={pdfReport.pdfIncludeSummary}
                    onChange={(event) => pdfReport.setPdfIncludeSummary(event.target.checked)}
                  />
                  <span>
                    <strong>Spending Summary</strong>
                    <small>Total spending, transaction count and average.</small>
                  </span>
                </label>

                <label className="profile-restore-option">
                  <input
                    type="checkbox"
                    checked={pdfReport.pdfIncludeBudget}
                    onChange={(event) => pdfReport.setPdfIncludeBudget(event.target.checked)}
                  />
                  <span>
                    <strong>Budget Information</strong>
                    <small>Monthly budget and report-period spending.</small>
                  </span>
                </label>

                <label className="profile-restore-option">
                  <input
                    type="checkbox"
                    checked={pdfReport.pdfIncludeCategories}
                    onChange={(event) => pdfReport.setPdfIncludeCategories(event.target.checked)}
                  />
                  <span>
                    <strong>Category Breakdown</strong>
                    <small>Spending grouped by category.</small>
                  </span>
                </label>

                <label className="profile-restore-option">
                  <input
                    type="checkbox"
                    checked={pdfReport.pdfIncludeTransactions}
                    onChange={(event) => pdfReport.setPdfIncludeTransactions(event.target.checked)}
                  />
                  <span>
                    <strong>Transaction Details</strong>
                    <small>Individual expense records.</small>
                  </span>
                </label>
              </div>

              <div className="profile-modal-actions">
                <button
                  type="button"
                  className="profile-modal-cancel"
                  onClick={() => pdfReport.setShowPdfOptions(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="profile-modal-save"
                >
                  <Download size={17} />
                  Generate PDF
                </button>
              </div>

            </form>
          </div>,
          document.body
        )
      }

    </div>
  );
}

export default ProfilePage;