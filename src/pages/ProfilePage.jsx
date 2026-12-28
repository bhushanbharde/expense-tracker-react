
import { useAuth } from '../context/AuthContext';
import {
  signInWithGoogle,
  signOutUser
} from '../services/authService';

import { useExpenseData } from '../context/ExpenseDataContext';
import { useSync } from '../context/SyncContext';

import { useRef, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';

import {
  LogIn,
  LogOut,
  UserRound,
  Upload,
  ArrowLeft,
  ChevronRight,
  Cloud,
  Wallet,
  Tags,
  Database,
  Lightbulb,
  RefreshCw,
  X,
  Tag,
  Utensils,
  ShoppingBag,
  Car,
  Bus,
  Train,
  Plane,
  House,
  Receipt,
  HeartPulse,
  GraduationCap,
  Gift,
  Briefcase,
  Gamepad2,
  Coffee,
  PawPrint,
  Baby,
  Shirt,
  Smartphone,
  Wifi,
  Dumbbell,
  Music,
  BookOpen,
  Ellipsis,
  Pencil,
  Trash2,
  Plus,
  CheckCircle2,
  WifiOff,
  AlertCircle,
  Clock,
  Download,
  FileJson,
  History,
  HardDriveDownload,
  FileText,
} from 'lucide-react';

import {
  BUILT_IN,
  OTHER,
  COLORS,
  CATEGORY_ICONS,
  MAX_CUSTOM,
  MAX_NAME,
  cleanCategoryName,
  addCustomCategory,
  updateCustomCategory,
  removeCustomCategory
} from '../services/categoryService';

import './ProfilePage.css';
import { generateExpenseReportPDF } from '../services/pdfReportService';

// --------------------------------------------------
// CATEGORY COLORS
// --------------------------------------------------

const CATEGORY_COLORS = {
  Food: {
    color: '#EA8A16',
    background: '#feeccf'
  },
  Transport: {
    color: '#3985E8',
    background: '#d3e3fd'
  },
  Bills: {
    color: '#8B5CF6',
    background: '#e8dffd'
  },
  Shopping: {
    color: '#E65A9E',
    background: '#ffdfef'
  },
  Health: {
    color: '#16A36A',
    background: '#daffee'
  },
  Other: {
    color: '#777B92',
    background: '#F0F1F5'
  }
};

// Custom category color palette
const CUSTOM_CATEGORY_COLORS = {
  amber: {
    color: '#EA8A16',
    background: '#feeccf'
  },
  blue: {
    color: '#3985E8',
    background: '#d3e3fd'
  },
  violet: {
    color: '#8B5CF6',
    background: '#e8dffd'
  },
  pink: {
    color: '#E65A9E',
    background: '#ffdfef'
  },
  green: {
    color: '#16A36A',
    background: '#daffee'
  },
  teal: {
    color: '#159B8A',
    background: '#DDF7F3'
  },
  orange: {
    color: '#E47732',
    background: '#FFEBDD'
  },
  red: {
    color: '#D94B4B',
    background: '#FEE7E7'
  },
  indigo: {
    color: '#515DC9',
    background: '#E9EAFF'
  },
  gray: {
    color: '#777B92',
    background: '#F0F1F5'
  }
};

// --------------------------------------------------
// CATEGORY ICONS
// --------------------------------------------------

const CATEGORY_ICONS_MAP = {
  tag: Tag,
  utensils: Utensils,
  'shopping-bag': ShoppingBag,
  car: Car,
  bus: Bus,
  train: Train,
  plane: Plane,
  house: House,
  receipt: Receipt,
  lightbulb: Lightbulb,
  'heart-pulse': HeartPulse,
  'graduation-cap': GraduationCap,
  gift: Gift,
  briefcase: Briefcase,
  'gamepad-2': Gamepad2,
  coffee: Coffee,
  'paw-print': PawPrint,
  baby: Baby,
  shirt: Shirt,
  smartphone: Smartphone,
  wifi: Wifi,
  dumbbell: Dumbbell,
  music: Music,
  'book-open': BookOpen,
  wallet: Wallet,
  ellipsis: Ellipsis
};

const BUILT_IN_CATEGORY_ICONS = {
  Food: Utensils,
  Transport: Car,
  Bills: Wallet,
  Shopping: ShoppingBag,
  Health: HeartPulse,
  Other: Ellipsis
};

// --------------------------------------------------
// CATEGORY HELPERS
// --------------------------------------------------

function getCategoryColors(category) {
  const categoryName =
    typeof category === 'string'
      ? category
      : category?.name;

  const aliases = {
    'Food & Dining': 'Food',
    Healthcare: 'Health'
  };

  const normalizedName =
    aliases[categoryName] || categoryName;

  // Built-in categories always use the existing app palette.
  if (CATEGORY_COLORS[normalizedName]) {
    return CATEGORY_COLORS[normalizedName];
  }

  // Custom categories use their selected color.
  if (typeof category === 'object' && category?.color) {
    return (
      CUSTOM_CATEGORY_COLORS[category.color] ||
      CATEGORY_COLORS.Other
    );
  }

  return CATEGORY_COLORS.Other;
}

function getCategoryIcon(category) {
  const categoryName =
    typeof category === 'string'
      ? category
      : category?.name;

  const aliases = {
    'Food & Dining': 'Food',
    Healthcare: 'Health'
  };

  const normalizedName =
    aliases[categoryName] || categoryName;

  // Custom category icon.
  if (typeof category === 'object' && category?.icon) {
    return CATEGORY_ICONS_MAP[category.icon] || Tag;
  }

  // Built-in category icon.
  return BUILT_IN_CATEGORY_ICONS[normalizedName] || Wallet;
}

// --------------------------------------------------
// GENERAL HELPERS
// --------------------------------------------------

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);
}

function formatLastSynced(value) {
  if (!value) return 'Not yet synced';

  let date;

  if (typeof value?.toDate === 'function') {
    date = value.toDate();
  } else if (typeof value === 'object' && value?.seconds) {
    date = new Date(value.seconds * 1000);
  } else if (typeof value === 'number') {
    date = new Date(value < 100000000000 ? value * 1000 : value);
  } else {
    date = new Date(value);
  }

  if (Number.isNaN(date.getTime())) {
    return 'Not available';
  }

  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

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
    setExpenses
  } = useExpenseData();

  // ------------------------------------------------
  // GENERAL STATE
  // ------------------------------------------------

  const [activeSection, setActiveSection] = useState(initialSection);

  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  // ------------------------------------------------
  // BUDGET STATE
  // ------------------------------------------------

  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [budgetInput, setBudgetInput] = useState('');
  const [budgetError, setBudgetError] = useState('');

  // ------------------------------------------------
  // CATEGORY STATE
  // ------------------------------------------------

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [categoryName, setCategoryName] = useState('');
  const [categoryColor, setCategoryColor] = useState('violet');
  const [categoryIcon, setCategoryIcon] = useState('tag');

  const [categoryError, setCategoryError] = useState('');
  const [deleteCategory, setDeleteCategory] = useState(null);

  // --------------------------------------------------
  // BACKUP STATE
  // --------------------------------------------------

  const fileInputRef = useRef(null);

  const [importLoading, setImportLoading] = useState(false);
  const [importMessage, setImportMessage] = useState('');

  const [restoreMode, setRestoreMode] = useState('replace');
  const [pendingBackup, setPendingBackup] = useState(null);
  const [showRestoreConfirmation, setShowRestoreConfirmation] = useState(false);

  const [backupHistory, setBackupHistory] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('expense-tracker:backup-history') || '[]'
      );
    } catch {
      return [];
    }
  });

  // --------------------------------------------------
  // PDF EXPORT STATE
  // --------------------------------------------------

  const [showPdfOptions, setShowPdfOptions] = useState(false);

  const [pdfStartDate, setPdfStartDate] = useState('');
  const [pdfEndDate, setPdfEndDate] = useState('');

  const [pdfIncludeSummary, setPdfIncludeSummary] = useState(true);
  const [pdfIncludeBudget, setPdfIncludeBudget] = useState(true);
  const [pdfIncludeCategories, setPdfIncludeCategories] = useState(true);
  const [pdfIncludeTransactions, setPdfIncludeTransactions] = useState(true);

  const [pdfMessage, setPdfMessage] = useState('');

  // ------------------------------------------------
  // CATEGORY DATA
  // ------------------------------------------------

  const builtInCategories = [...BUILT_IN, OTHER];

  const customCategories = categories || [];

  // ------------------------------------------------
  // SECTION TITLES
  // ------------------------------------------------

  const sections = {
    account: 'Account & Cloud Sync',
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
  // MONTHLY BUDGET CALCULATIONS
  // ------------------------------------------------

  const currentMonthExpenses = useMemo(() => {
    const now = new Date();

    const year = now.getFullYear();

    const month = String(now.getMonth() + 1).padStart(2, '0');

    const prefix = `${year}-${month}`;

    return expenses.filter((expense) =>
      expense.date.startsWith(prefix)
    );
  }, [expenses]);

  const monthlySpent = currentMonthExpenses.reduce(
    (total, expense) =>
      total + Number(expense.amount || 0),
    0
  );

  const budgetRemaining = budget - monthlySpent;

  const budgetPercentage =
    budget > 0
      ? Math.min((monthlySpent / budget) * 100, 100)
      : 0;

  const budgetMonth = new Date().toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric'
  });

  const budgetTips = useMemo(() => {
    if (budget <= 0) {
      return 'Set a monthly spending limit to start tracking your budget.';
    }

    if (monthlySpent > budget) {
      return 'You have exceeded your monthly budget. Review your recent expenses and consider reducing non-essential spending.';
    }

    if (budgetPercentage >= 80) {
      return 'You have used most of your monthly budget. Keep an eye on your remaining expenses.';
    }

    if (budgetPercentage >= 50) {
      return 'You are halfway through your budget. Continue monitoring your spending to stay on track.';
    }

    return 'Your spending is currently within your budget. Keep maintaining this habit!';
  }, [budget, monthlySpent, budgetPercentage]);

  // --------------------------------------------------
  // BACKUP HELPERS
  // --------------------------------------------------

  const BACKUP_HISTORY_KEY = 'expense-tracker:backup-history';

  function formatFileSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function saveBackupHistory(entry) {
    const updatedHistory = [
      entry,
      ...backupHistory
    ].slice(0, 10);

    setBackupHistory(updatedHistory);

    localStorage.setItem(
      BACKUP_HISTORY_KEY,
      JSON.stringify(updatedHistory)
    );
  }

  // --------------------------------------------------
  // DOWNLOAD FULL BACKUP
  // --------------------------------------------------

  function handleDownloadBackup() {
    setError('');
    setImportMessage('');

    try {
      const backup = {
        app: 'expense-tracker',
        version: 1,
        createdAt: new Date().toISOString(),

        expenses: expenses || [],
        budget: Number(budget) || 0,
        categories: categories || [],

        settings: {
          theme: theme || 'light',
        },
      };

      const json = JSON.stringify(backup, null, 2);

      const blob = new Blob(
        [json],
        { type: 'application/json' }
      );

      const fileSize = blob.size;

      const date = new Date();

      const filename =
        `expense-tracker-backup-${date.toISOString().slice(0, 10)}.json`;

      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');

      link.href = url;
      link.download = filename;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);

      saveBackupHistory({
        id: `${Date.now()}`,
        filename,
        date: date.toISOString(),
        size: fileSize
      });

      setImportMessage('Backup downloaded successfully.');
    } catch (error) {
      setError(error.message || 'Unable to download backup.');
    }
  }

  // --------------------------------------------------
  // PDF REPORT EXPORT
  // --------------------------------------------------

  function handleFullPdfExport() {
    setError('');
    setPdfMessage('');

    try {
      generateExpenseReportPDF({
        expenses: expenses || [],
        budget: Number(budget) || 0,
      });

      setPdfMessage('Full PDF report downloaded successfully.');
    } catch (error) {
      setError(error.message || 'Unable to generate PDF report.');
    }
  }

  function handleCustomPdfExport(event) {
    event.preventDefault();

    setError('');
    setPdfMessage('');

    if (!pdfStartDate && !pdfEndDate) {
      setError('Please select at least one date for your custom report.');
      return;
    }

    if (pdfStartDate && pdfEndDate && pdfStartDate > pdfEndDate) {
      setError('Start date cannot be later than end date.');
      return;
    }

    const hasSelectedSection =
      pdfIncludeSummary ||
      pdfIncludeBudget ||
      pdfIncludeCategories ||
      pdfIncludeTransactions;

    if (!hasSelectedSection) {
      setError('Please select at least one report section.');
      return;
    }

    try {
      generateExpenseReportPDF({
        expenses: expenses || [],
        budget: Number(budget) || 0,
        startDate: pdfStartDate,
        endDate: pdfEndDate,
        includeSummary: pdfIncludeSummary,
        includeBudget: pdfIncludeBudget,
        includeCategories: pdfIncludeCategories,
        includeTransactions: pdfIncludeTransactions,
      });

      setPdfMessage('Custom PDF report downloaded successfully.');
      setShowPdfOptions(false);
    } catch (error) {
      setError(error.message || 'Unable to generate custom PDF report.');
    }
  }

  // ------------------------------------------------
  // BACKUP IMPORT
  // ------------------------------------------------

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
        ![1, 2].includes(backup.version) ||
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

      setPendingBackup({
        ...backup,
        expenses: backup.expenses.map((expense) => ({
          ...expense,
          id: expense.id,
          amount: Number(expense.amount),
          category: expense.category,
          note: String(expense.note || ''),
          date: expense.date
        }))
      });

      setShowRestoreConfirmation(true);

    } catch (error) {
      setError(error.message || 'Unable to read backup file.');
    } finally {
      setImportLoading(false);
      event.target.value = '';
    }
  }

  function handleConfirmRestore() {
    if (!pendingBackup) return;

    try {
      if (restoreMode === 'replace') {
        replaceData({
          expenses: pendingBackup.expenses,
          budget: pendingBackup.budget,
          categories: pendingBackup.categories
        });
      } else {
        // Merge expenses using their IDs
        const existingExpenseIds = new Set(
          expenses.map((expense) => String(expense.id))
        );

        const newExpenses = pendingBackup.expenses.filter(
          (expense) => !existingExpenseIds.has(String(expense.id))
        );

        // Merge categories using case-insensitive names
        const existingCategoryNames = new Set(
          categories.map((category) =>
            String(category.name).toLowerCase()
          )
        );

        const newCategories = pendingBackup.categories.filter(
          (category) =>
            category?.name &&
            !existingCategoryNames.has(
              String(category.name).toLowerCase()
            )
        );

        setExpenses([...expenses, ...newExpenses]);
        setCategories([...categories, ...newCategories]);

        // Keep the existing budget if one is already configured
        if (!budget || Number(budget) <= 0) {
          setBudget(pendingBackup.budget);
        }
      }

      // Restore theme when a valid theme is available
      const importedTheme = pendingBackup.settings?.theme;

      if (['light', 'dark'].includes(importedTheme)) {
        onThemeChange?.(importedTheme);
      }

      setImportMessage(
        restoreMode === 'replace'
          ? 'Backup restored successfully. Existing data was replaced.'
          : 'Backup merged successfully.'
      );

      setShowRestoreConfirmation(false);
      setPendingBackup(null);

    } catch (error) {
      setError(error.message || 'Unable to restore backup.');
    }
  }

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
  // BUDGET HANDLERS
  // ------------------------------------------------

  function openBudgetModal() {
    setBudgetInput(budget > 0 ? String(budget) : '');
    setBudgetError('');
    setBudgetModalOpen(true);
  }

  function handleBudgetSave(event) {
    event.preventDefault();

    const amount = Number(budgetInput);

    if (!Number.isFinite(amount) || amount <= 0) {
      setBudgetError('Please enter a valid budget amount.');
      return;
    }

    setBudget(amount);
    setBudgetModalOpen(false);
    setBudgetError('');
  }

  // ------------------------------------------------
  // CATEGORY HANDLERS
  // ------------------------------------------------

  function openAddCategory() {
    setEditingCategory(null);

    setCategoryName('');
    setCategoryColor('violet');
    setCategoryIcon('tag');

    setCategoryError('');
    setCategoryModalOpen(true);
  }

  function openEditCategory(category) {
    setEditingCategory(category);

    setCategoryName(category.name);
    setCategoryColor(category.color || 'gray');
    setCategoryIcon(category.icon || 'tag');

    setCategoryError('');
    setCategoryModalOpen(true);
  }

  function handleCategorySave(event) {
    event.preventDefault();

    const cleanedName = cleanCategoryName(categoryName);

    const result = editingCategory
      ? updateCustomCategory(
        customCategories,
        editingCategory.name,
        categoryName,
        categoryColor,
        categoryIcon
      )
      : addCustomCategory(
        customCategories,
        categoryName,
        categoryColor,
        categoryIcon
      );

    if (!result.success) {
      setCategoryError(result.message);
      return;
    }

    // Update expense references when a category is renamed.
    if (
      editingCategory &&
      editingCategory.name !== cleanedName
    ) {
      const updatedCategory = result.categories.find(
        (item) =>
          item.name.toLowerCase() === cleanedName.toLowerCase()
      );

      if (updatedCategory) {
        setExpenses(
          expenses.map((expense) =>
            expense.category === editingCategory.name
              ? {
                ...expense,
                category: updatedCategory.name
              }
              : expense
          )
        );
      }
    }

    setCategories(result.categories);

    setCategoryModalOpen(false);
    setEditingCategory(null);
    setCategoryError('');
  }

  function handleCategoryDelete() {
    if (!deleteCategory) return;

    const result = removeCustomCategory(
      customCategories,
      deleteCategory.name
    );

    if (result.success) {
      // Preserve existing expenses by moving them to Other.
      setExpenses(
        expenses.map((expense) =>
          expense.category === deleteCategory.name
            ? {
              ...expense,
              category: OTHER.name
            }
            : expense
        )
      );

      setCategories(result.categories);
    }

    setDeleteCategory(null);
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

      {activeSection === 'main' && (
        <>
          <section className="profile-account-card">
            <div className="profile-account-icon">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt="Profile"
                />
              ) : (
                <UserRound size={28} />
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
              onClick={handleSignIn}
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
              onClick={handleSignOut}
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
              onClick={() => setActiveSection('account')}
            >
              <span className="profile-menu-icon">
                <Cloud size={20} />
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
              onClick={() => setActiveSection('budget')}
            >
              <span className="profile-menu-icon">
                <Wallet size={20} />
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
              onClick={() => setActiveSection('categories')}
            >
              <span className="profile-menu-icon">
                <Tags size={20} />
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
              onClick={() => setActiveSection('backup')}
            >
              <span className="profile-menu-icon">
                <Database size={20} />
              </span>

              <span className="profile-menu-text">
                <strong>Backup & Restore</strong>
                <small>Export or import your expense data</small>
              </span>

              <ChevronRight size={20} />
            </button>

          </div>
        </>
      )}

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
                onClick={syncNow}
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
      )}

      {/* ==========================================
          BUDGET
      ========================================== */}

      {activeSection === 'budget' && (
        <section className="profile-section">

          <div className="profile-section-heading">
            <p>Manage your monthly spending limit.</p>
          </div>

          <div className="profile-budget-card">

            <div className="profile-budget-top">
              <div>
                <span className="profile-card-label">
                  Monthly spending limit
                </span>

                <h2>{formatCurrency(budget)}</h2>

                <span className="profile-budget-month">
                  {budgetMonth}
                </span>
              </div>

              <div className="profile-budget-icon">
                <Wallet size={24} />
              </div>
            </div>

            <div className="profile-budget-progress">

              <div className="profile-budget-progress-label">
                <span>Spent</span>
                <strong>{formatCurrency(monthlySpent)}</strong>
              </div>

              <div className="profile-budget-track">
                <div
                  className={`profile-budget-fill ${budget > 0 && monthlySpent > budget
                    ? 'over-budget'
                    : ''
                    }`}
                  style={{
                    width: `${budgetPercentage}%`
                  }}
                />
              </div>

              <div className="profile-budget-footer">
                <span>
                  {budget > 0
                    ? `${budgetPercentage.toFixed(0)}% used`
                    : 'Set a budget to track spending'}
                </span>

                <strong
                  className={
                    budgetRemaining < 0
                      ? 'budget-negative'
                      : ''
                  }
                >
                  {budget > 0
                    ? `${formatCurrency(Math.abs(budgetRemaining))} ${budgetRemaining < 0
                      ? 'over budget'
                      : 'remaining'
                    }`
                    : 'No budget set'}
                </strong>
              </div>

            </div>

            <button
              type="button"
              className="profile-budget-edit-button"
              onClick={openBudgetModal}
            >
              <Wallet size={17} />
              Edit Monthly Budget
            </button>

          </div>

          <div className="profile-budget-tips">
            <div className="profile-tip-icon">
              <Lightbulb size={21} />
            </div>

            <div>
              <h4>Budget tips</h4>
              <p>{budgetTips}</p>
            </div>
          </div>

        </section>
      )}

      {/* ==========================================
          CATEGORY MANAGEMENT
      ========================================== */}

      {activeSection === 'categories' && (
        <section className="profile-section">

          <div className="profile-section-heading">
            <p>
              Manage your built-in and custom expense categories.
            </p>
          </div>



          {/* CUSTOM CATEGORIES */}

          <div className="category-management-card">

            <div className="category-management-heading">
              <div>
                <h3>Custom Categories</h3>
                <p>Create and manage your own categories.</p>
              </div>

              <span className="category-count">
                {customCategories.length}/{MAX_CUSTOM}
              </span>
            </div>

            {customCategories.length > 0 ? (
              <div className="category-list">

                {customCategories.map((category) => {
                  const Icon = getCategoryIcon(category);
                  const colors = getCategoryColors(category);

                  return (
                    <div
                      className="category-list-item"
                      key={category.name}
                    >
                      <div
                        className="category-item-icon"
                        style={{
                          '--category-color': colors.color,
                          color: colors.color
                        }}
                      >
                        <Icon size={19} />
                      </div>

                      <div className="category-item-info">
                        <strong>{category.name}</strong>
                        <small>Custom category</small>
                      </div>

                      <div className="category-item-actions">

                        <button
                          type="button"
                          className="category-action-button"
                          onClick={() => openEditCategory(category)}
                          aria-label={`Edit ${category.name}`}
                          title="Edit category"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          className="category-action-button category-delete-button"
                          onClick={() => setDeleteCategory(category)}
                          aria-label={`Delete ${category.name}`}
                          title="Delete category"
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </div>
                  );
                })}

              </div>
            ) : (
              <div className="category-empty-state">
                <Tags size={28} />

                <strong>No custom categories yet</strong>

                <p>
                  Add your first custom category to get started.
                </p>
              </div>
            )}

            <button
              type="button"
              className="category-add-button"
              onClick={openAddCategory}
              disabled={customCategories.length >= MAX_CUSTOM}
            >
              <Plus size={18} />
              Add Custom Category
            </button>

            {customCategories.length >= MAX_CUSTOM && (
              <p className="category-limit-note">
                You have reached the maximum of {MAX_CUSTOM} custom categories.
              </p>
            )}

          </div>

          {/* BUILT-IN CATEGORIES */}

          <div className="category-management-card">

            <div className="category-management-heading">
              <div>
                <h3>Built-in Categories</h3>
                <p>Default categories provided by the app.</p>
              </div>

              <span className="category-count">
                {builtInCategories.length}
              </span>
            </div>

            <div className="category-list">

              {builtInCategories.map((category) => {
                const Icon = getCategoryIcon(category.name);
                const colors = getCategoryColors(category.name);

                return (
                  <div
                    className="category-list-item"
                    key={category.name}
                  >
                    <div
                      className="category-item-icon"
                      style={{
                        '--category-color': colors.color,
                        color: colors.color
                      }}
                    >
                      <Icon size={19} />
                    </div>

                    <div className="category-item-info">
                      <strong>{category.name}</strong>
                      <small>Built-in category</small>
                    </div>

                    <span className="category-protected-label">
                      Default
                    </span>
                  </div>
                );
              })}

            </div>
          </div>

        </section>
      )}

      {/* ==========================================
          ADD / EDIT CATEGORY MODAL
      ========================================== */}

      {categoryModalOpen && activeSection === 'categories' &&
        createPortal(
          <div className="profile-modal-overlay">

            <form
              className="profile-budget-modal category-modal"
              onSubmit={handleCategorySave}
            >

              <div className="profile-modal-heading">
                <div>
                  <h3>
                    {editingCategory
                      ? 'Edit Category'
                      : 'Add Category'}
                  </h3>

                  <p>
                    Choose a name, color and icon for your category.
                  </p>
                </div>

                <button
                  type="button"
                  className="profile-modal-close"
                  onClick={() => setCategoryModalOpen(false)}
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>

              <label htmlFor="category-name">
                Category Name
              </label>

              <input
                id="category-name"
                type="text"
                maxLength={MAX_NAME}
                value={categoryName}
                onChange={(event) => {
                  setCategoryName(event.target.value);
                  setCategoryError('');
                }}
                placeholder="e.g. Entertainment"
                autoFocus
              />

              <span className="category-character-count">
                {categoryName.length}/{MAX_NAME} characters
              </span>

              <label>Choose Color</label>

              <div className="category-color-picker">
                {COLORS.map((color) => {
                  const colorStyle =
                    CUSTOM_CATEGORY_COLORS[color] || CATEGORY_COLORS.Other;

                  return (
                    <button
                      key={color}
                      type="button"
                      className={`category-color-option ${categoryColor === color ? 'selected' : ''
                        }`}
                      style={{
                        '--picker-color': colorStyle.color,
                      }}
                      onClick={() => setCategoryColor(color)}
                      aria-label={`Choose ${color} color`}
                      aria-pressed={categoryColor === color}
                      title={color}
                    />
                  );
                })}
              </div>

              <label>Choose Icon</label>

              <div className="category-icon-picker">

                {CATEGORY_ICONS.map((iconName) => {
                  const Icon =
                    CATEGORY_ICONS_MAP[iconName] || Tag;

                  return (
                    <button
                      key={iconName}
                      type="button"
                      className={`category-icon-option ${categoryIcon === iconName ? 'selected' : ''
                        }`}
                      onClick={() => setCategoryIcon(iconName)}
                      aria-label={`${iconName} icon`}
                      aria-pressed={categoryIcon === iconName}
                      title={iconName}
                    >
                      <Icon size={20} />
                    </button>
                  );
                })}

              </div>

              {categoryError && (
                <p className="profile-error" role="alert">
                  {categoryError}
                </p>
              )}

              <div className="profile-modal-actions">

                <button
                  type="button"
                  className="profile-modal-cancel"
                  onClick={() => setCategoryModalOpen(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="profile-modal-save"
                >
                  {editingCategory
                    ? 'Save Changes'
                    : 'Add Category'}
                </button>

              </div>

            </form>
          </div>,
          document.body
        )
      }

      {/* ==========================================
          DELETE CATEGORY CONFIRMATION
      ========================================== */}

      {deleteCategory && activeSection === 'categories' &&
        createPortal(
          <div className="profile-modal-overlay">

            <div className="profile-budget-modal category-delete-modal">

              <h3>Delete Category?</h3>

              <p>
                Are you sure you want to delete{' '}
                <strong>{deleteCategory.name}</strong>?
              </p>

              <p className="category-delete-note">
                Existing expenses in this category will be moved to Other.
              </p>

              <div className="profile-modal-actions">

                <button
                  type="button"
                  className="profile-modal-cancel"
                  onClick={() => setDeleteCategory(null)}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="category-confirm-delete"
                  onClick={handleCategoryDelete}
                >
                  Delete Category
                </button>

              </div>

            </div>

          </div>,
          document.body
        )
      }

      {/* ==========================================
        BACKUP & RESTORE
      ========================================== */}

      {activeSection === 'backup' && (
        <section className="profile-section">

          <div className="profile-section-heading">
            <h3>Cloud Backup Status</h3>
            <p>
              Monitor the status of your expense data synchronized with Firebase.
            </p>
          </div>

          {/* DOWNLOAD BACKUP */}

          <div className="profile-restore-card">

            <div className="profile-backup-heading">
              <div className="profile-backup-icon">
                <Download size={21} />
              </div>

              <div>
                <h3>Download Full Backup</h3>
                <p>
                  Save all your expenses, budget, categories and app settings
                  in a JSON file.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="profile-auth-button"
              onClick={handleDownloadBackup}
            >
              <Download size={18} />
              Download JSON Backup
            </button>

          </div>

          {/* PDF REPORT EXPORT */}

          <div className="profile-restore-card">

            <div className="profile-backup-heading">
              <div className="profile-backup-icon">
                <FileText size={21} />
              </div>

              <div>
                <h3>Export PDF Report</h3>
                <p>
                  Generate a printable PDF report of your expenses.
                </p>
              </div>
            </div>

            <div className="profile-pdf-actions">
              <button
                type="button"
                className="profile-auth-button"
                onClick={handleFullPdfExport}
              >
                <Download size={18} />
                Download Full PDF Report
              </button>

              <button
                type="button"
                className="profile-auth-button"
                onClick={() => setShowPdfOptions(true)}
              >
                <FileText size={18} />
                Custom Date Range Report
              </button>
            </div>

            {pdfMessage && (
              <p className="profile-success" role="status">
                {pdfMessage}
              </p>
            )}

          </div>

          {/* RESTORE BACKUP */}

          <div className="profile-restore-card">

            <div className="profile-backup-heading">
              <div className="profile-backup-icon">
                <Upload size={21} />
              </div>

              <div>
                <h3>Restore Backup</h3>
                <p>
                  Import a previously downloaded Expense Tracker JSON backup.
                </p>
              </div>
            </div>

            <div className="profile-restore-mode">

              <strong>Choose Restore Mode</strong>

              <label className="profile-restore-option">
                <input
                  type="radio"
                  name="restore-mode"
                  value="replace"
                  checked={restoreMode === 'replace'}
                  onChange={() => setRestoreMode('replace')}
                />

                <span>
                  <strong>Replace Existing Data</strong>
                  <small>
                    Replace your current expenses, budget and custom categories.
                  </small>
                </span>
              </label>

              <label className="profile-restore-option">
                <input
                  type="radio"
                  name="restore-mode"
                  value="merge"
                  checked={restoreMode === 'merge'}
                  onChange={() => setRestoreMode('merge')}
                />

                <span>
                  <strong>Merge with Existing Data</strong>
                  <small>
                    Add missing expenses and categories without removing existing records.
                  </small>
                </span>
              </label>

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

              {importLoading
                ? 'Reading Backup...'
                : 'Import JSON Backup'}
            </button>

            {user && (
              <p className="profile-restore-note">
                Sign out before importing your backup.
              </p>
            )}

          </div>

          {/* BACKUP HISTORY */}

          <div className="profile-restore-card">

            <div className="profile-backup-heading">
              <div className="profile-backup-icon">
                <History size={21} />
              </div>

              <div>
                <h3>Backup History</h3>
                <p>Your 10 most recent downloaded backups.</p>
              </div>
            </div>

            {backupHistory.length > 0 ? (
              <div className="profile-backup-history">

                {backupHistory.map((item) => (
                  <div
                    className="profile-backup-history-item"
                    key={item.id}
                  >
                    <FileJson size={20} />

                    <div>
                      <strong>{item.filename}</strong>

                      <small>
                        {formatLastSynced(item.date)}
                      </small>
                    </div>

                    <span>
                      {formatFileSize(item.size)}
                    </span>
                  </div>
                ))}

              </div>
            ) : (
              <p className="profile-restore-note">
                No backups downloaded yet.
              </p>
            )}

          </div>

          {importMessage && (
            <p className="profile-success" role="status">
              {importMessage}
            </p>
          )}

        </section>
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

      {budgetModalOpen && activeSection === 'budget' &&
        createPortal(
          <div className="profile-modal-overlay">

            <form className="profile-budget-modal category-modal  " onSubmit={handleBudgetSave} >

              <div className="profile-modal-heading">
                <div>
                  <h3>Edit Monthly Budget</h3>
                  <p>Set your spending limit for the month.</p>
                </div>

                <button
                  type="button"
                  className="profile-modal-close"
                  onClick={() => setBudgetModalOpen(false)}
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
                value={budgetInput}
                onChange={(event) => {
                  setBudgetInput(event.target.value);
                  setBudgetError('');
                }}
                placeholder="Enter amount"
                autoFocus
              />

              {budgetError && (
                <p className="profile-error" role="alert">
                  {budgetError}
                </p>
              )}

              <div className="profile-modal-actions">

                <button
                  type="button"
                  className="profile-modal-cancel"
                  onClick={() => setBudgetModalOpen(false)}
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

      {showRestoreConfirmation && pendingBackup &&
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
                  onClick={() => {
                    setShowRestoreConfirmation(false);
                    setPendingBackup(null);
                  }}
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>

              <p>
                <strong>Restore mode:</strong>{' '}
                {restoreMode === 'replace' ? 'Replace Existing Data' : 'Merge Data'}
              </p>

              <p>
                <strong>Expenses in backup:</strong>{' '}
                {pendingBackup.expenses.length}
              </p>

              <p>
                <strong>Categories in backup:</strong>{' '}
                {pendingBackup.categories.length}
              </p>

              {restoreMode === 'replace' && (
                <p className="profile-error">
                  Warning: Your current expenses, budget and custom categories
                  will be replaced.
                </p>
              )}

              <div className="profile-modal-actions">

                <button
                  type="button"
                  className="profile-modal-cancel"
                  onClick={() => {
                    setShowRestoreConfirmation(false);
                    setPendingBackup(null);
                  }}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="profile-modal-save"
                  onClick={handleConfirmRestore}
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

      {showPdfOptions && activeSection === 'backup' &&
        createPortal(
          <div className="profile-modal-overlay">

            <form
              className="profile-budget-modal category-modal"
              onSubmit={handleCustomPdfExport}
            >

              <div className="profile-modal-heading">
                <div>
                  <h3>Custom PDF Report</h3>
                  <p>Select a date range and the sections to include.</p>
                </div>

                <button
                  type="button"
                  className="profile-modal-close"
                  onClick={() => setShowPdfOptions(false)}
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>

              <label htmlFor="pdf-start-date">Start Date</label>
              <input
                id="pdf-start-date"
                type="date"
                value={pdfStartDate}
                onChange={(event) => setPdfStartDate(event.target.value)}
                max={pdfEndDate || undefined}
              />

              <label htmlFor="pdf-end-date">End Date</label>
              <input
                id="pdf-end-date"
                type="date"
                value={pdfEndDate}
                onChange={(event) => setPdfEndDate(event.target.value)}
                min={pdfStartDate || undefined}
              />

              <div className="profile-pdf-sections">
                <strong>Report Sections</strong>

                <label className="profile-restore-option">
                  <input
                    type="checkbox"
                    checked={pdfIncludeSummary}
                    onChange={(event) => setPdfIncludeSummary(event.target.checked)}
                  />
                  <span>
                    <strong>Spending Summary</strong>
                    <small>Total spending, transaction count and average.</small>
                  </span>
                </label>

                <label className="profile-restore-option">
                  <input
                    type="checkbox"
                    checked={pdfIncludeBudget}
                    onChange={(event) => setPdfIncludeBudget(event.target.checked)}
                  />
                  <span>
                    <strong>Budget Information</strong>
                    <small>Monthly budget and report-period spending.</small>
                  </span>
                </label>

                <label className="profile-restore-option">
                  <input
                    type="checkbox"
                    checked={pdfIncludeCategories}
                    onChange={(event) => setPdfIncludeCategories(event.target.checked)}
                  />
                  <span>
                    <strong>Category Breakdown</strong>
                    <small>Spending grouped by category.</small>
                  </span>
                </label>

                <label className="profile-restore-option">
                  <input
                    type="checkbox"
                    checked={pdfIncludeTransactions}
                    onChange={(event) => setPdfIncludeTransactions(event.target.checked)}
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
                  onClick={() => setShowPdfOptions(false)}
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