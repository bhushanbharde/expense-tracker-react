export const BACKUP_HISTORY_KEY = 'expense-tracker:backup-history';

export function readBackupHistory() {
  try {
    const history = JSON.parse(localStorage.getItem(BACKUP_HISTORY_KEY) || '[]');
    return Array.isArray(history) ? history : [];
  } catch {
    return [];
  }
}

export function saveBackupHistory(entry, history) {
  const updatedHistory = [entry, ...history].slice(0, 10);
  localStorage.setItem(BACKUP_HISTORY_KEY, JSON.stringify(updatedHistory));
  return updatedHistory;
}

export function createBackupPayload({ expenses, budget, categories, theme }) {
  return {
    app: 'expense-tracker',
    version: 1,
    createdAt: new Date().toISOString(),
    expenses: expenses || [],
    budget: Number(budget) || 0,
    categories: categories || [],
    settings: { theme: theme || 'light' }
  };
}

export async function parseBackupFile(file) {
  const backup = JSON.parse(await file.text());

  if (
    !backup ||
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
    throw new Error(`Invalid expense record at position ${invalidIndex + 1}.`);
  }

  return {
    ...backup,
    expenses: backup.expenses.map((expense) => ({
      ...expense,
      id: expense.id,
      amount: Number(expense.amount),
      category: expense.category,
      note: String(expense.note || ''),
      date: expense.date
    }))
  };
}

export function mergeBackupData({ backup, expenses, categories, budget }) {
  const existingExpenseIds = new Set(expenses.map((expense) => String(expense.id)));
  const newExpenses = backup.expenses.filter(
    (expense) => !existingExpenseIds.has(String(expense.id))
  );

  const existingCategoryNames = new Set(
    categories.map((category) => String(category.name).toLowerCase())
  );
  const newCategories = backup.categories.filter((category) => (
    category?.name && !existingCategoryNames.has(String(category.name).toLowerCase())
  ));

  return {
    expenses: [...expenses, ...newExpenses],
    categories: [...categories, ...newCategories],
    budget: !budget || Number(budget) <= 0 ? backup.budget : budget
  };
}
