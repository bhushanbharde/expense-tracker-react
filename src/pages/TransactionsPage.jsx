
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
  X,
} from 'lucide-react';

import './TransactionsPage.css';
import { toISO } from '../services/expenseService';
import { useExpenseData } from '../context/ExpenseDataContext';

import * as LucideIcons from 'lucide-react';
import { createPortal } from 'react-dom';
import {
  getAllCategories,
  getCategoryColorStyle,
  getCategoryIcon as getCategoryIconName
} from '../services/categoryService';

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

function getMonthRange(offset = 0) {
  const date = new Date();
  date.setDate(1);
  date.setMonth(date.getMonth() + offset);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');

  return {
    start: `${year}-${month}-01`,
    end: toISO(new Date(year, date.getMonth() + 1, 0))
  };
}

export default function TransactionsPage() {
  const {
    expenses,
    categories: customCategories
  } = useExpenseData();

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

  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const handleApplyFilters = () => {
    const min = draftFilters.minAmount;
    const max = draftFilters.maxAmount;

    if (
      (min !== '' && (!Number.isFinite(Number(min)) || Number(min) < 0)) ||
      (max !== '' && (!Number.isFinite(Number(max)) || Number(max) < 0))
    ) {
      setFilterError('Please enter valid positive amounts.');
      return;
    }

    if (
      min !== '' &&
      max !== '' &&
      Number(min) > Number(max)
    ) {
      setFilterError('Minimum amount cannot exceed maximum amount.');
      return;
    }

    if (
      draftFilters.startDate &&
      draftFilters.endDate &&
      draftFilters.startDate > draftFilters.endDate
    ) {
      setFilterError('Start date cannot be after end date.');
      return;
    }

    setAppliedFilters({ ...draftFilters });
    setFilterError('');
    setVisibleCount(PAGE_SIZE);
    setIsFilterOpen(false);
  };

  const handleResetFilters = () => {
    const defaultFilters = {
      dateRange: 'all',
      startDate: '',
      endDate: '',
      categories: [],
      minAmount: '',
      maxAmount: '',
      sortBy: 'newest'
    };

    setDraftFilters(defaultFilters);
    setFilterError('');
  };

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

  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'all',
    startDate: '',
    endDate: '',
    categories: [],
    minAmount: '',
    maxAmount: '',
    sortBy: 'newest'
  });

  const hasActiveFilters =
    appliedFilters.dateRange !== 'all' ||
    appliedFilters.categories.length > 0 ||
    appliedFilters.minAmount !== '' ||
    appliedFilters.maxAmount !== '' ||
    appliedFilters.sortBy !== 'newest';

  // Filter the already-sorted data when search changes.
  const filteredExpenses = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();

    let startDate = '';
    let endDate = '';

    if (appliedFilters.dateRange === 'thisMonth') {
      const range = getMonthRange(0);
      startDate = range.start;
      endDate = range.end;
    }

    if (appliedFilters.dateRange === 'lastMonth') {
      const range = getMonthRange(-1);
      startDate = range.start;
      endDate = range.end;
    }

    if (appliedFilters.dateRange === 'custom') {
      startDate = appliedFilters.startDate;
      endDate = appliedFilters.endDate;
    }

    let result = searchableExpenses
      .filter(({ expense, searchText }) => {
        // Search
        if (query && !searchText.includes(query)) {
          return false;
        }

        // Date range
        if (startDate && expense.date < startDate) {
          return false;
        }

        if (endDate && expense.date > endDate) {
          return false;
        }

        // Categories
        if (
          appliedFilters.categories.length > 0 &&
          !appliedFilters.categories.includes(expense.category)
        ) {
          return false;
        }

        // Minimum amount
        if (
          appliedFilters.minAmount !== '' &&
          expense.amount < Number(appliedFilters.minAmount)
        ) {
          return false;
        }

        // Maximum amount
        if (
          appliedFilters.maxAmount !== '' &&
          expense.amount > Number(appliedFilters.maxAmount)
        ) {
          return false;
        }

        return true;
      })
      .map(({ expense }) => expense);

    // Sorting
    switch (appliedFilters.sortBy) {
      case 'oldest':
        result.reverse();
        break;

      case 'highest':
        result.sort((a, b) => b.amount - a.amount);
        break;

      case 'lowest':
        result.sort((a, b) => a.amount - b.amount);
        break;

      default:
        // Newest first (already sorted)
        break;
    }

    return result;
  }, [searchableExpenses, deferredSearch, appliedFilters]);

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

  const [draftFilters, setDraftFilters] = useState({
    dateRange: 'all',
    startDate: '',
    endDate: '',
    categories: [],
    minAmount: '',
    maxAmount: '',
    sortBy: 'newest'
  });



  const allCategories = useMemo(
    () => getAllCategories(customCategories),
    [customCategories]
  );

  const [filterError, setFilterError] = useState('');

  if (selectedExpense) {
    const Icon = getDynamicCategoryIcon(
      selectedExpense.category,
      customCategories
    );

    const categoryStyle = getCategoryColorStyle(
      selectedExpense.category,
      customCategories
    );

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
              '--category-color': categoryStyle.color,
              '--category-background': categoryStyle.background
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

      {/* Search and Filter */}

      <div className="transaction-search-row">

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

        <button
          type="button"
          className="transaction-filter-button"
          onClick={() => setIsFilterOpen(true)}
          aria-label="Open transaction filters"
        >
          <SlidersHorizontal size={20} />

          {hasActiveFilters && (
            <span className="transaction-filter-indicator" />
          )}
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
          <span>
            {hasActiveFilters ? 'Showing' : 'Transactions'}
          </span>

          <strong>
            {hasActiveFilters
              ? `${filteredExpenses.length} of ${expenses.length}`
              : filteredExpenses.length}
          </strong>

          {hasActiveFilters && (
            <button
              type="button"
              className="transaction-clear-filters"
              onClick={() => {
                const defaultFilters = {
                  dateRange: 'all',
                  startDate: '',
                  endDate: '',
                  categories: [],
                  minAmount: '',
                  maxAmount: '',
                  sortBy: 'newest'
                };

                setAppliedFilters(defaultFilters);
                setDraftFilters(defaultFilters);
                setFilterError('');
              }}
            >
              Clear filters
            </button>
          )}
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
                  const Icon = getDynamicCategoryIcon(
                    expense.category,
                    customCategories
                  );

                  const categoryStyle = getCategoryColorStyle(
                    expense.category,
                    customCategories
                  );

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
                          '--category-color': categoryStyle.color,
                          '--category-background': categoryStyle.background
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
                        {formatCurrency(expense.amount)}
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

      {isFilterOpen &&
        createPortal(
          <div
            className="expense-confirm-overlay"
            onClick={() => setIsFilterOpen(false)}
          >
            <div
              className="transaction-filter-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="transaction-filter-title"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="transaction-filter-header">
                <h3 id="transaction-filter-title">
                  Filter Transactions
                </h3>

                <button
                  type="button"
                  onClick={() => setIsFilterOpen(false)}
                  aria-label="Close filters"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="transaction-filter-content">

                {/* Date Range */}

                <div className="transaction-filter-section">
                  <h4>Date range</h4>

                  <div className="transaction-date-options">
                    {[
                      { label: 'All Time', value: 'all' },
                      { label: 'This Month', value: 'thisMonth' },
                      { label: 'Last Month', value: 'lastMonth' },
                      { label: 'Custom Range', value: 'custom' }
                    ].map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className={
                          draftFilters.dateRange === option.value
                            ? 'active'
                            : ''
                        }
                        onClick={() =>
                          setDraftFilters((prev) => ({
                            ...prev,
                            dateRange: option.value
                          }))
                        }
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>

                  {draftFilters.dateRange === 'custom' && (
                    <div className="transaction-custom-dates">
                      <div>
                        <label>From date</label>
                        <input
                          type="date"
                          value={draftFilters.startDate}
                          onChange={(event) =>
                            setDraftFilters((prev) => ({
                              ...prev,
                              startDate: event.target.value
                            }))
                          }
                        />
                      </div>

                      <div>
                        <label>To date</label>
                        <input
                          type="date"
                          value={draftFilters.endDate}
                          onChange={(event) =>
                            setDraftFilters((prev) => ({
                              ...prev,
                              endDate: event.target.value
                            }))
                          }
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Categories */}

                <div className="transaction-filter-section">
                  <h4>Categories</h4>

                  <div className="transaction-category-options">
                    {allCategories.map((category) => {
                      const categoryName =
                        typeof category === 'string'
                          ? category
                          : category.name;

                      const selected =
                        draftFilters.categories.includes(categoryName);

                      return (
                        <button
                          key={categoryName}
                          type="button"
                          className={selected ? 'active' : ''}
                          onClick={() =>
                            setDraftFilters((prev) => ({
                              ...prev,
                              categories: selected
                                ? prev.categories.filter(
                                  (name) => name !== categoryName
                                )
                                : [...prev.categories, categoryName]
                            }))
                          }
                        >
                          {categoryName}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Amount Range */}

                <div className="transaction-filter-section">

                  <h4>Amount range</h4>

                  <div className="transaction-amount-range">

                    <div>
                      <label>Minimum amount</label>

                      <input
                        type="number"
                        min="0"
                        placeholder="₹ 0"
                        value={draftFilters.minAmount}
                        onChange={(event) =>
                          setDraftFilters((prev) => ({
                            ...prev,
                            minAmount: event.target.value
                          }))
                        }
                      />
                    </div>

                    <div>
                      <label>Maximum amount</label>

                      <input
                        type="number"
                        min="0"
                        placeholder="No limit"
                        value={draftFilters.maxAmount}
                        onChange={(event) =>
                          setDraftFilters((prev) => ({
                            ...prev,
                            maxAmount: event.target.value
                          }))
                        }
                      />
                    </div>

                  </div>
                </div>

                {/* Sort By */}

                <div className="transaction-filter-section">

                  <h4>Sort by</h4>

                  <div className="transaction-sort-options">

                    {[
                      { label: 'Newest first', value: 'newest' },
                      { label: 'Oldest first', value: 'oldest' },
                      { label: 'Highest amount', value: 'highest' },
                      { label: 'Lowest amount', value: 'lowest' }
                    ].map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className={
                          draftFilters.sortBy === option.value
                            ? 'active'
                            : ''
                        }
                        onClick={() =>
                          setDraftFilters((prev) => ({
                            ...prev,
                            sortBy: option.value
                          }))
                        }
                      >
                        {option.label}
                      </button>
                    ))}

                  </div>
                </div>

              </div>
              {filterError && (
                <p className="transaction-filter-error">
                  {filterError}
                </p>
              )}

              <div className="transaction-filter-actions">
                <button
                  type="button"
                  onClick={handleResetFilters}
                >
                  Reset
                </button>

                <button
                  type="button"
                  onClick={handleApplyFilters}
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
