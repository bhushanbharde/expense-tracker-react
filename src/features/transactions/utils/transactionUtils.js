import { toISO } from '../../../services/expenseService';

export const PAGE_SIZE = 50;

export const DEFAULT_TRANSACTION_FILTERS = {
  dateRange: 'all',
  startDate: '',
  endDate: '',
  categories: [],
  minAmount: '',
  maxAmount: '',
  sortBy: 'newest'
};

export function formatTransactionCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(amount);
}

export function getTransactionDateLabel(dateString) {
  const today = toISO(new Date());
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = toISO(yesterdayDate);

  if (dateString === today) return 'Today';
  if (dateString === yesterday) return 'Yesterday';

  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

export function getTransactionMonthRange(offset = 0) {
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

export function validateTransactionFilters(filters) {
  const { minAmount, maxAmount, startDate, endDate } = filters;

  if (
    (minAmount !== '' && (!Number.isFinite(Number(minAmount)) || Number(minAmount) < 0)) ||
    (maxAmount !== '' && (!Number.isFinite(Number(maxAmount)) || Number(maxAmount) < 0))
  ) {
    return 'Please enter valid positive amounts.';
  }

  if (minAmount !== '' && maxAmount !== '' && Number(minAmount) > Number(maxAmount)) {
    return 'Minimum amount cannot exceed maximum amount.';
  }

  if (startDate && endDate && startDate > endDate) {
    return 'Start date cannot be after end date.';
  }

  return '';
}
