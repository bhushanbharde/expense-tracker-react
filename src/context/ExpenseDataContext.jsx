
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback
} from 'react';

import {
  loadExpenses,
  loadBudget,
  saveExpenses,
  saveBudget,
  loadAccounts,
  saveAccounts,
  loadTransfers,
  saveTransfers
} from '../services/expenseService';

import {
  loadCustomCategories,
  saveCustomCategories,
  cleanCustomList
} from '../features/categories/services/categoryService';
import { ExpenseDataContext } from './ExpenseDataContextValue';
import {
  DEFAULT_ACCOUNT_ID,
  normalizeAccounts,
  normalizeTransfers
} from '../features/accounts/services/accountService';



export function ExpenseDataProvider({ children }) {
  const [expenses, setExpenses] = useState(loadExpenses);
  const [budget, setBudget] = useState(loadBudget);
  const [categories, setCategories] = useState(loadCustomCategories);
  const [accounts, setAccounts] = useState(loadAccounts);
  const [transfers, setTransfers] = useState(loadTransfers);

  const dataRef = useRef({ expenses, budget, categories, accounts, transfers });
  const changeListenerRef = useRef(null);
  const pendingRemoteDataRef = useRef(null);

  // Persist data and notify sync when local data changes.
  useEffect(() => {
    const currentData = { ...dataRef.current, expenses, budget, categories, accounts, transfers };

    dataRef.current = currentData;

    saveExpenses(expenses);
    saveBudget(budget);
    saveCustomCategories(categories);

    const pendingRemote = pendingRemoteDataRef.current;

    if (
      pendingRemote &&
      pendingRemote.expenses === expenses &&
      pendingRemote.budget === budget &&
      pendingRemote.categories === categories
    ) {
      pendingRemoteDataRef.current = null;
      return;
    }

    pendingRemoteDataRef.current = null;
    changeListenerRef.current?.();
  }, [expenses, budget, categories]);

  // Persist account and transfer records locally and notify cloud sync.
  useEffect(() => {
    dataRef.current = { ...dataRef.current, accounts, transfers };
    saveAccounts(accounts);
    saveTransfers(transfers);
    changeListenerRef.current?.();
  }, [accounts, transfers]);

  // Apply data received from Firestore.
  const applyData = useCallback((data) => {
    const nextExpenses = Array.isArray(data.expenses)
      ? data.expenses.map((expense) => ({
          ...expense,
          accountId: String(expense.accountId || DEFAULT_ACCOUNT_ID)
        }))
      : [];

    const nextBudget = Number(data.budget);
    const safeBudget =
      Number.isFinite(nextBudget) && nextBudget > 0
        ? nextBudget
        : 0;

    const nextCategories = cleanCustomList(data.categories || []);

    const nextData = {
      expenses: nextExpenses,
      budget: safeBudget,
      categories: nextCategories,
      accounts: Array.isArray(data.accounts) ? normalizeAccounts(data.accounts) : dataRef.current.accounts,
      transfers: Array.isArray(data.transfers) ? normalizeTransfers(data.transfers) : dataRef.current.transfers
    };

    // Update immediately so the sync engine sees the latest data.
    dataRef.current = nextData;

    pendingRemoteDataRef.current = nextData;

    setExpenses(nextExpenses);
    setBudget(safeBudget);
    setCategories(nextCategories);
    if (Array.isArray(data.accounts)) setAccounts(nextData.accounts);
    if (Array.isArray(data.transfers)) setTransfers(nextData.transfers);
  }, []);

  // Adapter expected by the original createSync() engine.
  const syncApp = useMemo(() => ({
    getData() {
      return {
        expenses: dataRef.current.expenses,
        budget: dataRef.current.budget,
        categories: dataRef.current.categories,
        accounts: dataRef.current.accounts,
        transfers: dataRef.current.transfers
      };
    },

    applyData,

    onChange(callback) {
      changeListenerRef.current = callback;
    },

    sanitizeCategories(list) {
      return cleanCustomList(list || []);
    }
  }), [applyData]);

  // Add a new expense.
  const addExpense = useCallback((data) => {
    const amount = Number(data.amount);
    const category = String(data.category || '').trim();
    const note = String(data.note || '').trim();
    const date = String(data.date || '');

    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error('Enter a valid expense amount.');
    }

    if (!category) {
      throw new Error('Please select a category.');
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new Error('Please select a valid date.');
    }

    let id = Date.now();

    setExpenses((current) => {
      while (current.some((expense) => expense.id === id)) {
        id += 1;
      }

      return [
        ...current,
        {
          id,
          amount,
          category,
          note,
          date,
          accountId: String(data.accountId || DEFAULT_ACCOUNT_ID)
        }
      ];
    });

    return true;
  }, []);

  // Update an existing expense.
  const updateExpense = useCallback((id, data) => {
    const amount = Number(data.amount);
    const category = String(data.category || '').trim();
    const note = String(data.note || '').trim();
    const date = String(data.date || '');

    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error('Enter a valid expense amount.');
    }

    if (!category) {
      throw new Error('Please select a category.');
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new Error('Please select a valid date.');
    }

    const exists = expenses.some(
      (expense) => String(expense.id) === String(id)
    );

    if (!exists) {
      throw new Error('This expense could not be found.');
    }

    setExpenses((current) =>
      current.map((expense) =>
        String(expense.id) === String(id)
          ? {
              ...expense,
              amount,
              category,
              note,
              date,
              accountId: String(
                data.accountId || expense.accountId || DEFAULT_ACCOUNT_ID
              )
            }
          : expense
      )
    );

    return true;
  }, [expenses]);

  // Record a transfer between two accounts. Transfers are not expenses.
  const addTransfer = useCallback((data) => {
    const fromAccountId = String(data.fromAccountId || '');
    const toAccountId = String(data.toAccountId || '');
    const amount = Number(data.amount);
    const date = String(data.date || '');

    if (!accounts.some((account) => account.id === fromAccountId && !account.isArchived)) {
      throw new Error('Please select an active source account.');
    }

    if (!accounts.some((account) => account.id === toAccountId && !account.isArchived)) {
      throw new Error('Please select an active destination account.');
    }

    if (fromAccountId === toAccountId) {
      throw new Error('Source and destination accounts must be different.');
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error('Enter a valid transfer amount.');
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new Error('Please select a valid transfer date.');
    }

    const sourceAccount = accounts.find((account) => account.id === fromAccountId);
    if (sourceAccount?.type === 'credit_card') {
      throw new Error('A credit card cannot be used as a transfer source.');
    }

    let id = `transfer_${Date.now()}`;
    setTransfers((current) => {
      while (current.some((transfer) => transfer.id === id)) {
        id = `transfer_${Date.now()}_${current.length + 1}`;
      }

      return [
        ...current,
        {
          id,
          fromAccountId,
          toAccountId,
          amount: Math.round(amount * 100) / 100,
          date,
          note: String(data.note || '').trim().slice(0, 100),
          createdAt: new Date().toISOString()
        }
      ];
    });

    return true;
  }, [accounts]);

  const deleteTransfer = useCallback((id) => {
    const exists = transfers.some((transfer) => transfer.id === id);
    if (!exists) throw new Error('This transfer could not be found.');
    setTransfers((current) => current.filter((transfer) => transfer.id !== id));
    return true;
  }, [transfers]);

  // Delete an expense.
  const deleteExpense = useCallback((id) => {
    const expense = expenses.find(
      (item) => String(item.id) === String(id)
    );

    if (!expense) {
      throw new Error('This expense could not be found.');
    }

    setExpenses((current) =>
      current.filter(
        (item) => String(item.id) !== String(id)
      )
    );

    return { ...expense };
  }, [expenses]);

  // Restore a deleted expense.
  const undoDeleteExpense = useCallback((expense) => {
    if (!expense || expense.id == null) {
      throw new Error('Unable to restore this expense.');
    }

    const alreadyExists = expenses.some(
      (item) => String(item.id) === String(expense.id)
    );

    if (alreadyExists) {
      throw new Error('This expense already exists.');
    }

    setExpenses((current) => {
      if (
        current.some(
          (item) => String(item.id) === String(expense.id)
        )
      ) {
        return current;
      }

      return [
        ...current,
        {
          ...expense,
          accountId: String(expense.accountId || DEFAULT_ACCOUNT_ID)
        }
      ];
    });

    return true;
  }, [expenses]);

  // Replace all local data.
  const replaceData = useCallback((data) => {
    pendingRemoteDataRef.current = null;

    const nextAccounts = normalizeAccounts(data.accounts);
    const nextTransfers = normalizeTransfers(data.transfers);
    const nextExpenses = Array.isArray(data.expenses)
      ? data.expenses.map((expense) => ({
          ...expense,
          accountId: String(expense.accountId || DEFAULT_ACCOUNT_ID)
        }))
      : [];

    setAccounts(nextAccounts);
    setTransfers(nextTransfers);
    dataRef.current = { ...dataRef.current, accounts: nextAccounts, transfers: nextTransfers };

    const nextBudget = Number(data.budget);
    const safeBudget =
      Number.isFinite(nextBudget) && nextBudget > 0
        ? nextBudget
        : 0;

    setExpenses(nextExpenses);
    setBudget(safeBudget);
    setCategories(cleanCustomList(data.categories || []));
  }, []);

  // Memoize the provider value.
  const value = useMemo(() => ({
    expenses,
    budget,
    categories,
    accounts,
    transfers,
    setAccounts,
    setTransfers,
    setExpenses,
    setBudget,
    setCategories,
    addExpense,
    addTransfer,
    deleteTransfer,
    updateExpense,
    deleteExpense,
    undoDeleteExpense,
    replaceData,
    syncApp
  }), [
    expenses,
    budget,
    categories,
    accounts,
    transfers,
    addExpense,
    addTransfer,
    deleteTransfer,
    updateExpense,
    deleteExpense,
    undoDeleteExpense,
    replaceData,
    syncApp
  ]);

  return (
    <ExpenseDataContext.Provider value={value}>
      {children}
    </ExpenseDataContext.Provider>
  );
}
