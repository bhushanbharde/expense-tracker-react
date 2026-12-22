
import { useDeferredValue, useMemo, useState, useEffect } from 'react';
import {
  Search,
  SlidersHorizontal,
  Utensils,
  Car,
  Wallet,
  ShoppingBag,
  HeartPulse,
  Ellipsis,
  ArrowLeft,
  ChevronRight,
  ReceiptText,
  LoaderCircle,
  X
} from 'lucide-react';

import './TransactionsPage.css';
import { toISO } from '../services/expenseService';
import { useExpenseData } from '../context/ExpenseDataContext';

const CATEGORY_ICONS = {
  Food: Utensils,
  Transport: Car,
  Bills: Wallet,
  Shopping: ShoppingBag,
  Health: HeartPulse,
  Other: Ellipsis
};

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

function getCategoryColor(category) {
  const aliases = {
    'Food & Dining': 'Food',
    Healthcare: 'Health'
  };

  const normalizedCategory = aliases[category] || category;

  return CATEGORY_COLORS[normalizedCategory] || CATEGORY_COLORS.Other;
}

function getCategoryIcon(category) {
  return CATEGORY_ICONS[category] || Wallet;
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(amount);
}

function getDateLabel(dateString) {
  const today = toISO(new Date());

  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);

  const yesterday = toISO(yesterdayDate);

  if (dateString === today) return 'Today';
  if (dateString === yesterday) return 'Yesterday';

  const [year, month, day] = dateString.split('-').map(Number);

  return new Date(year, month - 1, day).toLocaleDateString(
    'en-IN',
    {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }
  );
}

export default function TransactionsPage() {
  const { expenses } = useExpenseData();

  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [visibleCount, setVisibleCount] = useState(50);
  const deferredSearch = useDeferredValue(search);
  const isSearching = search !== deferredSearch;
  const PAGE_SIZE = 50;
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [deferredSearch]);


  // Prepare searchable data and sort only when expenses change.
  const searchableExpenses = useMemo(() => {
    return expenses
      .map((expense) => ({
        expense,
        searchText: `${expense.note ?? ''} ${expense.category ?? ''}`
          .toLowerCase()
      }))
      .sort((a, b) => {
        const dateComparison = b.expense.date.localeCompare(
          a.expense.date
        );

        if (dateComparison !== 0) return dateComparison;

        return Number(b.expense.id) - Number(a.expense.id);
      });
  }, [expenses]);

  // Filter the already-sorted data when search changes.
  const filteredExpenses = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();

    return searchableExpenses
      .filter(({ searchText }) =>
        !query || searchText.includes(query)
      )
      .map(({ expense }) => expense);
  }, [searchableExpenses, deferredSearch]);


  const visibleExpenses = filteredExpenses.slice(0, visibleCount);

  const groupedExpenses = useMemo(() => {
    const groups = {};

    visibleExpenses.forEach((expense) => {
      if (!groups[expense.date]) {
        groups[expense.date] = [];
      }

      groups[expense.date].push(expense);
    });

    return groups;
  }, [visibleExpenses]);

  const totalSpent = filteredExpenses.reduce(
    (total, expense) => total + expense.amount,
    0
  );


  if (selectedExpense) {
    const Icon = getCategoryIcon(selectedExpense.category);

    return (
      <div className="transactions-page">
        <div className="transaction-detail-header">
          <button
            type="button"
            className="transaction-back-button"
            onClick={() => setSelectedExpense(null)}
            aria-label="Back to transactions"
          >
            <ArrowLeft size={21} />
          </button>

          <h2>Details</h2>

          <div className="transaction-header-spacer" />
        </div>

        <div className="transaction-detail-hero">
          <div
            className="transaction-detail-icon"
            style={{
              '--category-color': getCategoryColor(selectedExpense.category).color,
              '--category-background': getCategoryColor(selectedExpense.category).background
            }}
          >
            <Icon size={30} />
          </div>

          <h3>
            {selectedExpense.note.trim() ||
              selectedExpense.category}
          </h3>

          <h1>
            −{formatCurrency(selectedExpense.amount)}
          </h1>

          <span className="transaction-status">
            Recorded
          </span>
        </div>

        <div className="transaction-detail-card">
          <div className="transaction-detail-row">
            <span>Category</span>
            <strong>{selectedExpense.category}</strong>
          </div>

          <div className="transaction-detail-row">
            <span>Date</span>
            <strong>{getDateLabel(selectedExpense.date)}</strong>
          </div>

          <div className="transaction-detail-row">
            <span>Amount</span>
            <strong>{formatCurrency(selectedExpense.amount)}</strong>
          </div>

          {selectedExpense.note && (
            <div className="transaction-detail-row">
              <span>Note</span>
              <strong>{selectedExpense.note}</strong>
            </div>
          )}
        </div>

        <div className="transaction-detail-actions">
          <button
            type="button"
            onClick={() => setSelectedExpense(null)}
          >
            Back to transactions
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="transactions-page">

      {/* Search */}

      <div className="transaction-search">
        {isSearching ? (
          <LoaderCircle
            size={20}
            className="transaction-search-loader"
          />
        ) : (
          <Search size={20} />
        )}

        <input
          type="text"
          placeholder="Search transactions"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Clear search"
          >
            <X size={17} />
          </button>
        )}
      </div>

      {/* Filters */}

      <div className="transaction-filters">
        <button
          type="button"
          className={activeFilter === 'all' ? 'active' : ''}
          onClick={() => setActiveFilter('all')}
        >
          All
        </button>

        <button
          type="button"
          className={activeFilter === 'expenses' ? 'active' : ''}
          onClick={() => setActiveFilter('expenses')}
        >
          Expenses
        </button>
      </div>

      {/* Spending Summary */}

      <div className="transaction-summary">
        <div className="transaction-summary-icon">
          <SlidersHorizontal size={19} />
        </div>

        <div>
          <span>Total spent</span>
          <strong>{formatCurrency(totalSpent)}</strong>
        </div>

        <div className="transaction-summary-count">
          <span>Transactions</span>
          <strong>{filteredExpenses.length}</strong>
        </div>
      </div>

      {/* Transaction History */}

      <section className="transaction-history">
        <div className="transaction-section-heading">
          <div>
            <h3>Transaction history</h3>
            <p>Your complete expense activity</p>
          </div>
        </div>

        {filteredExpenses.length > 0 ? (
          Object.entries(groupedExpenses).map(([date, items]) => (
            <div className="transaction-date-group" key={date}>
              <h4>{getDateLabel(date)}</h4>

              <div className="transaction-group-card">
                {items.map((expense) => {
                  const Icon = getCategoryIcon(expense.category);

                  return (
                    <button
                      type="button"
                      className="transaction-history-item"
                      key={expense.id}
                      onClick={() => setSelectedExpense(expense)}
                    >
                      <div
                        className="transaction-history-icon"
                        style={{
                          '--category-color': getCategoryColor(expense.category).color,
                          '--category-background': getCategoryColor(expense.category).background
                        }}
                      >
                        <Icon size={20} />
                      </div>

                      <div className="transaction-history-details">
                        <strong>
                          {expense.note.trim() || expense.category}
                        </strong>

                        <span>{expense.category}</span>
                      </div>

                      <strong className="transaction-history-amount">
                        −{formatCurrency(expense.amount)}
                      </strong>

                      <ChevronRight
                        size={17}
                        className="transaction-chevron"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        ) : (
          <div className="transaction-empty-state">
            <ReceiptText size={32} />
            <h3>No transactions found</h3>
            <p>
              {search
                ? 'Try searching with a different keyword.'
                : 'Your expenses will appear here once you add them.'}
            </p>
          </div>
        )}

        {visibleCount < filteredExpenses.length && (
          <button
            type="button"
            className="transaction-load-more"
            onClick={() => {
              setVisibleCount((count) =>
                count + PAGE_SIZE
              );
            }}
          >
            Load more transactions
            <span>
              ({filteredExpenses.length - visibleCount} remaining)
            </span>
          </button>
        )}
      </section>
    </div>
  );
}
