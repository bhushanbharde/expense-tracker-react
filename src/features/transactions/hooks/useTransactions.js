import { useDeferredValue, useMemo, useState } from 'react';
import { useExpenseData } from '../../../context/useExpenseData';
import { getAllCategories } from '../../categories/services/categoryService';
import {
  DEFAULT_TRANSACTION_FILTERS,
  PAGE_SIZE,
  getTransactionMonthRange,
  validateTransactionFilters
} from '../utils/transactionUtils';

export default function useTransactions() {
  const {
    expenses,
    categories: customCategories,
    accounts
  } = useExpenseData();
  const [search, setSearch] = useState('');
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const deferredSearch = useDeferredValue(search);
  const isSearching = search !== deferredSearch;
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_TRANSACTION_FILTERS);
  const [draftFilters, setDraftFilters] = useState(DEFAULT_TRANSACTION_FILTERS);
  const [filterError, setFilterError] = useState('');

  const searchableExpenses = useMemo(() => expenses
    .map((expense) => ({
      expense,
      searchText: `${expense.note ?? ''} ${expense.category ?? ''}`.toLowerCase()
    }))
    .sort((a, b) => {
      const dateComparison = b.expense.date.localeCompare(a.expense.date);
      return dateComparison !== 0
        ? dateComparison
        : Number(b.expense.id) - Number(a.expense.id);
    }), [expenses]);

  const filteredExpenses = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    let startDate = '';
    let endDate = '';

    if (appliedFilters.dateRange === 'thisMonth') {
      ({ start: startDate, end: endDate } = getTransactionMonthRange(0));
    } else if (appliedFilters.dateRange === 'lastMonth') {
      ({ start: startDate, end: endDate } = getTransactionMonthRange(-1));
    } else if (appliedFilters.dateRange === 'custom') {
      startDate = appliedFilters.startDate;
      endDate = appliedFilters.endDate;
    }

    const result = searchableExpenses
      .filter(({ expense, searchText }) => {
        if (query && !searchText.includes(query)) return false;
        if (startDate && expense.date < startDate) return false;
        if (endDate && expense.date > endDate) return false;
        if (appliedFilters.categories.length && !appliedFilters.categories.includes(expense.category)) return false;
        if (appliedFilters.minAmount !== '' && expense.amount < Number(appliedFilters.minAmount)) return false;
        if (appliedFilters.maxAmount !== '' && expense.amount > Number(appliedFilters.maxAmount)) return false;
        return true;
      })
      .map(({ expense }) => expense);

    switch (appliedFilters.sortBy) {
      case 'oldest': return result.reverse();
      case 'highest': return result.sort((a, b) => b.amount - a.amount);
      case 'lowest': return result.sort((a, b) => a.amount - b.amount);
      default: return result;
    }
  }, [searchableExpenses, deferredSearch, appliedFilters]);

  const visibleExpenses = filteredExpenses.slice(0, visibleCount);
  const groupedExpenses = useMemo(() => {
    const groups = {};
    visibleExpenses.forEach((expense) => {
      if (!groups[expense.date]) groups[expense.date] = [];
      groups[expense.date].push(expense);
    });
    return groups;
  }, [visibleExpenses]);

  const totalSpent = filteredExpenses.reduce((total, expense) => total + expense.amount, 0);
  const allCategories = useMemo(() => getAllCategories(customCategories), [customCategories]);
  const hasActiveFilters = appliedFilters.dateRange !== 'all' ||
    appliedFilters.categories.length > 0 || appliedFilters.minAmount !== '' ||
    appliedFilters.maxAmount !== '' || appliedFilters.sortBy !== 'newest';

  const updateSearch = (value) => {
    setSearch(value);
    setVisibleCount(PAGE_SIZE);
  };

  const applyFilters = () => {
    const error = validateTransactionFilters(draftFilters);
    if (error) {
      setFilterError(error);
      return;
    }
    setAppliedFilters({ ...draftFilters, categories: [...draftFilters.categories] });
    setFilterError('');
    setVisibleCount(PAGE_SIZE);
    setIsFilterOpen(false);
  };

  const resetDraftFilters = () => {
    setDraftFilters({ ...DEFAULT_TRANSACTION_FILTERS, categories: [] });
    setFilterError('');
  };

  const clearFilters = () => {
    const defaults = { ...DEFAULT_TRANSACTION_FILTERS, categories: [] };
    setAppliedFilters(defaults);
    setDraftFilters(defaults);
    setFilterError('');
    setVisibleCount(PAGE_SIZE);
  };

  return {
    expenses, customCategories, accounts, search, selectedExpense, setSelectedExpense,
    visibleCount, setVisibleCount, isSearching, isFilterOpen, setIsFilterOpen,
    appliedFilters, draftFilters, setDraftFilters, filterError, setFilterError,
    filteredExpenses, groupedExpenses, totalSpent, allCategories, hasActiveFilters,
    updateSearch, applyFilters, resetDraftFilters, clearFilters
  };
}
