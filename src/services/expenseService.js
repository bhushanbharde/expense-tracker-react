
import {
  STORAGE_KEYS,
  readJSON,
  readValue,
  writeJSON,
  writeValue,
  removeValue
} from './storage';
import {
  DEFAULT_ACCOUNT_ID,
  normalizeAccounts,
  normalizeTransfers
} from '../features/accounts/services/accountService';

// ---------- Expenses ----------

export function loadExpenses() {
  const parsed = readJSON(STORAGE_KEYS.expenses, []);

  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed
    .filter((expense) => {
      return (
        expense &&
        typeof expense.amount === 'number' &&
        typeof expense.date === 'string' &&
        typeof expense.category === 'string'
      );
    })
    .map((expense) => ({
      id: expense.id,
      amount: expense.amount,
      category: expense.category,
      note: String(expense.note || ''),
      date: expense.date,
      accountId: String(expense.accountId || DEFAULT_ACCOUNT_ID)
    }));
}

export function saveExpenses(expenses) {
  if (!Array.isArray(expenses)) {
    return false;
  }

  return writeJSON(STORAGE_KEYS.expenses, expenses);
}


// ---------- Accounts ----------

export function loadAccounts() {
  const parsed = readJSON(STORAGE_KEYS.accounts, null);
  return normalizeAccounts(parsed);
}

export function saveAccounts(accounts) {
  if (!Array.isArray(accounts)) return false;
  return writeJSON(STORAGE_KEYS.accounts, accounts);
}

// ---------- Transfers ----------

export function loadTransfers() {
  const parsed = readJSON(STORAGE_KEYS.transfers, []);
  return normalizeTransfers(parsed);
}

export function saveTransfers(transfers) {
  if (!Array.isArray(transfers)) return false;
  return writeJSON(STORAGE_KEYS.transfers, transfers);
}

// ---------- Monthly Budget ----------

export function loadBudget() {
  const value = parseFloat(
    readValue(STORAGE_KEYS.budget, '0')
  );

  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function saveBudget(budget) {
  const amount = Number(budget);

  if (!Number.isFinite(amount) || amount <= 0) {
    return removeValue(STORAGE_KEYS.budget);
  }

  return writeValue(STORAGE_KEYS.budget, amount);
}

// ---------- Date Helpers ----------

function pad2(value) {
  return String(value).padStart(2, '0');
}

export function toISO(date) {
  return (
    date.getFullYear() +
    '-' +
    pad2(date.getMonth() + 1) +
    '-' +
    pad2(date.getDate())
  );
}

// ---------- Dashboard Period Filtering ----------

export function getDashboardItems(
  expenses,
  period = 'month',
  year = new Date().getFullYear(),
  month = new Date().getMonth(),
  today = new Date()
) {
  const anchor = new Date(
    year,
    month,
    Math.min(
      today.getDate(),
      new Date(year, month + 1, 0).getDate()
    )
  );

  let start;
  let end;

  if (period === 'week') {
    start = new Date(anchor);

    // Week starts on Monday
    start.setDate(
      anchor.getDate() - ((anchor.getDay() + 6) % 7)
    );

    end = new Date(start);
    end.setDate(start.getDate() + 6);

  } else if (period === 'year') {
    start = new Date(year, 0, 1);
    end = new Date(year, 11, 31);

  } else {
    start = new Date(year, month, 1);
    end = new Date(year, month + 1, 0);
  }

  const startISO = toISO(start);
  const endISO = toISO(end);

  return expenses.filter((expense) => {
    return expense.date >= startISO && expense.date <= endISO;
  });
}
