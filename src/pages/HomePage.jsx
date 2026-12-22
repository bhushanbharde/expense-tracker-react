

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
  Trash2,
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

// ---------- Home Page ----------

export default function HomePage({ onNavigate }) {

  const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [deletedExpense, setDeletedExpense] = useState(null);
  const undoTimerRef = useRef(null);

  // Read shared application data
  const {
    expenses,
    budget: monthlyBudget,
    deleteExpense,
    undoDeleteExpense,
  } = useExpenseData();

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

    monthlyExpenses.forEach((expense) => {
      categoryTotals[expense.category] =
        (categoryTotals[expense.category] || 0) + expense.amount;
    });

    return Object.entries(categoryTotals)
      .map(([name, amount]) => ({
        name,
        amount,
        percentage: totalSpent > 0
          ? (amount / totalSpent) * 100
          : 0,
        icon: getCategoryIcon(name),
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [monthlyExpenses, totalSpent]);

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

      <section className="home-welcome">
        <div>
          <p className="home-greeting">Welcome back,</p>
          <h2>Good morning!</h2>
          <p className="home-date">Here's your financial overview.</p>
        </div>

        <div className="home-month-label">
          {currentMonth}
        </div>
      </section>

      {/* Monthly Spending */}

      <section className="home-summary-card">
        <div className="summary-card-top">
          <div>
            <p className="summary-label">Total spending this month</p>
            <h1>{formatCurrency(totalSpent)}</h1>
          </div>

          <div className="summary-icon">
            <Wallet size={22} />
          </div>
        </div>

        <div className="summary-comparison">
          <span className="comparison-icon">
            <ArrowDownRight size={16} />
          </span>
          <span>{monthlyExpenses.length} transactions</span>
          <span className="comparison-muted">this month</span>
        </div>
      </section>

      {/* Monthly Budget */}

      <section className="home-budget-card">
        <div className="home-section-heading">
          <div>
            <h3>Monthly budget</h3>
            <p>Keep track of your spending limit</p>
          </div>

          <button className="text-action" type="button">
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
              const Icon = category.icon;
              const colors = getCategoryColors(category.name);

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
            <p>No category spending recorded this month.</p>
          )}

        </div>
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
              <Plus size={20} />
            </span>
            <span>Add expense</span>
          </button>

          <button type="button" className="quick-action-item">
            <span className="quick-action-icon">
              <Wallet size={20} />
            </span>
            <span>Budgets</span>
          </button>

          <button type="button" className="quick-action-item">
            <span className="quick-action-icon">
              <ShoppingBag size={20} />
            </span>
            <span>Categories</span>
          </button>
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
              const Icon = transaction.icon;
              const colors = getCategoryColors(transaction.category);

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
                    -{formatCurrency(transaction.amount)}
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

      <ExpenseForm
        isOpen={isExpenseFormOpen}
        onClose={() => {
          setIsExpenseFormOpen(false);
          setSelectedExpense(null);
        }}
        initialExpense={selectedExpense}
      />

    </div>
  );
}
