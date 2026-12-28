import {
  ArrowDownRight,
  Plus,
  Wallet,
  ShoppingBag,
  Car,
  Utensils,
  HeartPulse,
  Ellipsis,
  ChevronRight,
  ChevronLeft,
  Trash2,
  UserRound,
  Compass,
  Ship,
} from 'lucide-react';

import './HomePage.css';

import {
  getDashboardItems,
  toISO,
} from '../services/expenseService';

import { useExpenseData } from '../context/ExpenseDataContext';
import ExpenseForm from '../components/expenses/ExpenseForm';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';

import * as LucideIcons from 'lucide-react';

import {
  getCategoryColorStyle,
  getCategoryIcon as getCategoryIconName
} from '../services/categoryService';



// ---------- Category Icons ----------

const CATEGORY_ICONS = {
  Food: Utensils,
  Transport: Car,
  Bills: Wallet,
  Shopping: ShoppingBag,
  Health: HeartPulse,
  Other: Ellipsis,
};

function getCategoryIcon(name) {
  return CATEGORY_ICONS[name] || Wallet;
}

// ---------- Formatting Helpers ----------

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);

  const date = new Date(year, month - 1, day);
  const today = toISO(new Date());

  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);

  const yesterday = toISO(yesterdayDate);

  if (dateString === today) return 'Today';
  if (dateString === yesterday) return 'Yesterday';

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getDynamicCategoryIcon(categoryName, customCategories) {
  const iconName = getCategoryIconName(
    categoryName,
    customCategories
  );

  const componentName = iconName
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

  return LucideIcons[componentName] || LucideIcons.Tag;
}

// ---------- Home Page ----------

export default function HomePage({ onNavigate, onOpenBudget, onOpenCategories, theme }) {

  const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [deletedExpense, setDeletedExpense] = useState(null);
  const undoTimerRef = useRef(null);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedPeriodDate, setSelectedPeriodDate] = useState(() => new Date());

  // Read shared application data
  const {
    expenses,
    budget: monthlyBudget,
    deleteExpense,
    undoDeleteExpense,
    categories: customCategories
  } = useExpenseData();

  const { user } = useAuth();

  const displayName = user?.displayName?.trim() ||
    (user ? 'Google User' : 'Guest User');

  const userInitials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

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

  function getCategoryColors(categoryName) {
    const aliases = {
      'Food & Dining': 'Food',
      Healthcare: 'Health'
    };

    const normalizedName = aliases[categoryName] || categoryName;

    return CATEGORY_COLORS[normalizedName] || CATEGORY_COLORS.Other;
  }

  function openAddExpense() {
    setSelectedExpense(null);
    setIsExpenseFormOpen(true);
  }

  function openEditExpense(id) {
    const expense = expenses.find(
      (item) => String(item.id) === String(id)
    );

    if (!expense) return;

    setSelectedExpense(expense);
    setIsExpenseFormOpen(true);
  }

  function handleDeleteExpense() {
    if (!expenseToDelete) return;

    try {
      const deleted = deleteExpense(expenseToDelete.id);

      setDeletedExpense(deleted);
      setExpenseToDelete(null);

      // Reset any previous undo timer.
      if (undoTimerRef.current) {
        clearTimeout(undoTimerRef.current);
      }

      // Undo is available for 5 seconds.
      undoTimerRef.current = setTimeout(() => {
        setDeletedExpense(null);
        undoTimerRef.current = null;
      }, 5000);
    } catch (error) {
      console.error('Unable to delete expense:', error);
    }
  }

  function handleUndoDelete() {
    if (!deletedExpense) return;

    try {
      undoDeleteExpense(deletedExpense);

      clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
      setDeletedExpense(null);
    } catch (error) {
      console.error('Unable to restore expense:', error);
    }
  }

  function startOfWeek(date) {
    const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const day = result.getDay();
    const daysSinceMonday = (day + 6) % 7;

    result.setDate(result.getDate() - daysSinceMonday);
    return result;
  }

  function toDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  function getPeriodRange(period, selectedDate) {
    const date = new Date(selectedDate);
    let start;
    let end;
    let label;

    if (period === 'week') {
      start = startOfWeek(date);
      end = new Date(start);
      end.setDate(start.getDate() + 6);

      const options = { day: 'numeric', month: 'short' };
      label = `${start.toLocaleDateString('en-IN', options)} – ${end.toLocaleDateString('en-IN', options)}`;
    } else if (period === 'month') {
      start = new Date(date.getFullYear(), date.getMonth(), 1);
      end = new Date(date.getFullYear(), date.getMonth() + 1, 0);

      label = date.toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric',
      });
    } else {
      start = new Date(date.getFullYear(), 0, 1);
      end = new Date(date.getFullYear(), 11, 31);

      label = String(date.getFullYear());
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Do not include future days in the current period's daily average.
    const effectiveEnd = end > today ? today : end;

    const daysInPeriod =
      Math.max(1, Math.floor((effectiveEnd - start) / 86400000) + 1);

    return {
      start,
      end,
      startKey: toDateKey(start),
      endKey: toDateKey(end),
      label,
      daysInPeriod,
    };
  }

  function changePeriodDate(period, date, direction) {
    const result = new Date(date);

    if (period === 'week') {
      result.setDate(result.getDate() + direction * 7);
    } else if (period === 'month') {
      result.setDate(1);
      result.setMonth(result.getMonth() + direction);
    } else {
      result.setFullYear(result.getFullYear() + direction);
    }

    return result;
  }

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) {
        clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  // Current month expenses
  const monthlyExpenses = useMemo(
    () => getDashboardItems(expenses, 'month'),
    [expenses]
  );

  // Total monthly spending
  const totalSpent = useMemo(
    () => monthlyExpenses.reduce(
      (total, expense) => total + expense.amount,
      0
    ),
    [monthlyExpenses]
  );

  const selectedPeriodRange = useMemo(
    () => getPeriodRange(selectedPeriod, selectedPeriodDate),
    [selectedPeriod, selectedPeriodDate]
  );

  const selectedPeriodExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      const expenseDate = expense.date;

      return (
        expenseDate >= selectedPeriodRange.startKey &&
        expenseDate <= selectedPeriodRange.endKey
      );
    });
  }, [expenses, selectedPeriodRange]);

  const selectedTotalSpent = selectedPeriodExpenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0),
    0
  );

  const selectedTransactionCount = selectedPeriodExpenses.length;

  const dailyAverage =
    selectedTotalSpent / selectedPeriodRange.daysInPeriod;

  const topCategory = useMemo(() => {
    const categoryTotals = {};

    selectedPeriodExpenses.forEach((expense) => {
      const category = expense.category || 'Other';

      categoryTotals[category] =
        (categoryTotals[category] || 0) + Number(expense.amount || 0);
    });

    const [category, amount] = Object.entries(categoryTotals).sort(
      (a, b) => b[1] - a[1]
    )[0] || ['No spending yet', 0];

    return { category, amount };
  }, [selectedPeriodExpenses]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const nextPeriodDate = changePeriodDate(
    selectedPeriod,
    selectedPeriodDate,
    1
  );

  const nextPeriodRange = getPeriodRange(selectedPeriod, nextPeriodDate);

  const canGoNext = nextPeriodRange.start <= today;

  const handlePeriodNavigation = (direction) => {
    const nextDate = changePeriodDate(
      selectedPeriod,
      selectedPeriodDate,
      direction
    );

    if (direction > 0) {
      const nextRange = getPeriodRange(selectedPeriod, nextDate);

      if (nextRange.start > today) return;
    }

    setSelectedPeriodDate(nextDate);
  };

  const handlePeriodChange = (period) => {
    setSelectedPeriod(period);
    setSelectedPeriodDate(new Date());
  };

  // Budget calculations
  const remaining = monthlyBudget - totalSpent;

  const budgetPercentage = monthlyBudget > 0
    ? (totalSpent / monthlyBudget) * 100
    : 0;

  const progressPercentage = Math.min(
    100,
    Math.max(0, budgetPercentage)
  );

  // Current month label
  const currentMonth = new Date().toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  // ---------- Category Breakdown ----------


  const categories = useMemo(() => {
    const categoryTotals = {};

    selectedPeriodExpenses.forEach((expense) => {
      const name = expense.category || 'Other';

      categoryTotals[name] =
        (categoryTotals[name] || 0) + Number(expense.amount || 0);
    });

    return Object.entries(categoryTotals)
      .map(([name, amount]) => ({
        name,
        amount,
        percentage:
          selectedTotalSpent > 0
            ? (amount / selectedTotalSpent) * 100
            : 0,
        icon: getCategoryIcon(name),
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [selectedPeriodExpenses, selectedTotalSpent]);

  // ---------- Recent Transactions ----------

  const transactions = useMemo(() => {
    return [...expenses]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 3)
      .map((expense) => ({
        name: expense.note.trim() || expense.category,
        category: expense.category,
        date: formatDate(expense.date),
        amount: expense.amount,
        icon: getCategoryIcon(expense.category),
        id: expense.id,
      }));
  }, [expenses]);

  return (
    <div className="home-page">


      {/* Period Spending Summary */}
      <section className="home-summary-card">
        <div className="summary-period-header">
          <div className="summary-period-tabs">
            {['week', 'month', 'year'].map((period) => (
              <button
                key={period}
                type="button"
                className={`summary-period-tab ${selectedPeriod === period ? 'active' : ''
                  }`}
                onClick={() => handlePeriodChange(period)}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="summary-period-navigation">
          <button
            type="button"
            className="summary-period-arrow"
            onClick={() => handlePeriodNavigation(-1)}
            aria-label="Previous period"
          >
            <ChevronLeft size={20} />
          </button>

          <span>{selectedPeriodRange.label}</span>

          <button
            type="button"
            className="summary-period-arrow"
            onClick={() => handlePeriodNavigation(1)}
            disabled={!canGoNext}
            aria-label="Next period"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="summary-card-top">
          <div>
            <p className="summary-label">Total spending</p>
            <h1>{formatCurrency(selectedTotalSpent)}</h1>
          </div>

          <div className="summary-icon">
            <Wallet size={22} />
          </div>
        </div>

        <div className="summary-comparison">
          <span className="comparison-icon">
            <ArrowDownRight size={16} />
          </span>
          <span>{selectedTransactionCount} transactions</span>
          <span className="comparison-muted">
            this {selectedPeriod}
          </span>
        </div>

        <div className="summary-decoration summary-decoration-one" />
        <div className="summary-decoration summary-decoration-two" />
      </section>

      {/* Quick Actions */}
      <section className="home-quick-actions">
        <div className="home-section-heading">
          <div>
            <h3>Quick actions</h3>
            <p>Manage your expenses</p>
          </div>
        </div>

        <div className="quick-action-list">
          <button
            type="button"
            className="quick-action-item"
            onClick={openAddExpense}
          >
            <span className="quick-action-icon">
              {theme === 'onepiece' ? (
                <img
                  src="/images/theme-icons/anchor.png"
                  alt=""
                  className="theme-custom-icon"
                />
              ) : (
                <Plus size={20} />
              )}
            </span>
            <span>Add expense</span>
          </button>

          <button
            type="button"
            className="quick-action-item"
            onClick={onOpenBudget}
          >
            <span className="quick-action-icon">
              {theme === 'onepiece' ? (
                <img
                  src="/images/theme-icons/treasure-chest.png"
                  alt=""
                  className="theme-custom-icon"
                />
              ) : (
                <Wallet size={20} />
              )}
            </span>
            <span>Budgets</span>
          </button>

          <button
            type="button"
            className="quick-action-item"
            onClick={onOpenCategories}
          >
            <span className="quick-action-icon">
              {theme === 'onepiece' ? (
                <img
                  src="/images/theme-icons/compass.png"
                  alt=""
                  className="theme-custom-icon"
                />
              ) : (
                <ShoppingBag size={20} />
              )}
            </span>
            <span>Categories</span>
          </button>
        </div>
      </section>

      {/* Monthly Budget */}
      <section className="home-budget-card">
        <div className="home-section-heading">
          <div>
            <h3>Monthly budget</h3>
            <p>Keep track of your spending limit</p>
          </div>

          <button
            className="text-action"
            type="button"
            onClick={onOpenBudget}
          >
            View details <ChevronRight size={16} />
          </button>
        </div>

        <div className="budget-amounts">
          <div>
            <span className="budget-caption">Spent</span>
            <strong>{formatCurrency(totalSpent)}</strong>
          </div>

          <div className="budget-remaining">
            <span className="budget-caption">Remaining</span>
            <strong>
              {monthlyBudget > 0
                ? formatCurrency(remaining)
                : '—'}
            </strong>
          </div>
        </div>

        <div className="budget-progress-track">
          <div
            className="budget-progress-fill"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        <div className="budget-footer">
          <span>
            {monthlyBudget > 0
              ? `${Math.round(budgetPercentage)}% used`
              : 'No budget set'}
          </span>

          <span>
            Budget: {monthlyBudget > 0
              ? formatCurrency(monthlyBudget)
              : 'Not set'}
          </span>
        </div>
      </section>

      {/* Spending Insights */}
      <section className="home-insights-section">
        <div className="home-section-heading">
          <div>
            <h3>Spending insights</h3>
            <p>Insights for your selected period</p>
          </div>
        </div>

        <div className="home-insights-grid">
          <div className="home-insight-card">
            <span className="insight-card-label">Top category</span>
            <strong className="insight-card-value">
              {topCategory.category}
            </strong>
            <span className="insight-card-amount">
              {formatCurrency(topCategory.amount)}
            </span>
          </div>

          <div className="home-insight-card">
            <span className="insight-card-label">Daily average</span>
            <strong className="insight-card-value">
              {formatCurrency(dailyAverage)}
            </strong>
            <span className="insight-card-caption">
              Based on selected period
            </span>
          </div>
        </div>
      </section>

      {/* Spending by Category */}
      <section className="home-categories-section">
        <div className="home-section-heading">
          <div>
            <h3>Spending by category</h3>
            <p>Where your money goes</p>
          </div>

          <button
            className="icon-action"
            type="button"
            aria-label="More category options"
          >
            <Ellipsis size={22} />
          </button>
        </div>

        <div className="home-category-list">

          {categories.length > 0 ? (
            categories.map((category) => {
              const Icon = getDynamicCategoryIcon(
                category.name,
                customCategories
              );

              const colors = getCategoryColorStyle(
                category.name,
                customCategories
              );

              return (
                <div
                  className="home-category-item"
                  key={category.name}
                  style={{
                    '--category-color': colors.color,
                    '--category-background': colors.background
                  }}
                >
                  <div className="category-icon">
                    <Icon size={19} />
                  </div>

                  <div className="category-details">
                    <div className="category-info">
                      <strong>{category.name}</strong>
                      <span>{formatCurrency(category.amount)}</span>
                    </div>

                    <div className="category-progress-track">
                      <div
                        className="category-progress-fill"
                        style={{
                          width: `${category.percentage}%`
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <p>
              No category spending recorded for this {selectedPeriod}.
            </p>
          )}

        </div>
      </section>


      {/* Recent Transactions */}
      <section className="home-recent-section">
        <div className="home-section-heading">
          <div>
            <h3>Recent transactions</h3>
            <p>Your latest expenses</p>
          </div>

          <button
            className="text-action"
            type="button"
            onClick={() => onNavigate('transactions')}
          >
            See all <ChevronRight size={16} />
          </button>
        </div>

        <div className="home-transaction-list">

          {transactions.length > 0 ? (
            transactions.map((transaction) => {
              // const Icon = transaction.icon;
              // const colors = getCategoryColors(transaction.category);

              const Icon = getDynamicCategoryIcon(
                transaction.category,
                customCategories
              );

              const colors = getCategoryColorStyle(
                transaction.category,
                customCategories
              );

              return (
                <div
                  className="home-transaction-item"
                  key={transaction.id}
                >
                  <div
                    className="transaction-icon"
                    style={{
                      '--category-color': colors.color,
                      '--category-background': colors.background
                    }}
                  >
                    <Icon size={19} />
                  </div>

                  <div className="transaction-details">
                    <strong>{transaction.name}</strong>
                    <span>
                      {transaction.category} · {transaction.date}
                    </span>
                  </div>

                  <strong className="transaction-amount">
                    {formatCurrency(transaction.amount)}
                  </strong>

                  <button
                    type="button"
                    className="text-action"
                    onClick={() => openEditExpense(transaction.id)}
                    aria-label={`Edit ${transaction.name}`}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="text-action delete-action"
                    onClick={() => setExpenseToDelete(transaction)}
                    aria-label={`Delete ${transaction.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })
          ) : (
            <p>No transactions yet. Add your first expense to get started.</p>
          )}

        </div>
      </section>

      {expenseToDelete &&
        createPortal(
          <div className="expense-confirm-overlay">
            <div
              className="expense-confirm-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-expense-title"
            >
              <h3 id="delete-expense-title">Delete expense?</h3>

              <p>
                Are you sure you want to delete
                {' '}{expenseToDelete.name}?
              </p>

              <div className="expense-confirm-actions">
                <button
                  type="button"
                  onClick={() => setExpenseToDelete(null)}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="delete-confirm-button"
                  onClick={handleDeleteExpense}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {deletedExpense && (
        <div className="expense-undo-notice">
          <span>Expense deleted</span>

          <button type="button" onClick={handleUndoDelete}>
            Undo
          </button>
        </div>
      )}

      {isExpenseFormOpen &&
        createPortal(
          <ExpenseForm
            isOpen={isExpenseFormOpen}
            onClose={() => {
              setIsExpenseFormOpen(false);
              setSelectedExpense(null);
            }}
            initialExpense={selectedExpense}
          />,
          document.body
        )}

    </div>
  );
}
