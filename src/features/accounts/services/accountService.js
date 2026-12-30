export const DEFAULT_ACCOUNT_ID = 'account_default';

export const ACCOUNT_TYPES = Object.freeze([
  { value: 'cash', label: 'Cash' },
  { value: 'bank', label: 'Bank account' },
  { value: 'credit_card', label: 'Credit card' },
  { value: 'upi', label: 'UPI' },
  { value: 'wallet', label: 'Digital wallet' }
]);

export function createDefaultAccount() {
  return {
    id: DEFAULT_ACCOUNT_ID,
    name: 'Primary Account',
    type: 'cash',
    openingBalance: 0,
    creditLimit: null,
    currency: 'INR',
    color: '#64748B',
    icon: 'wallet',
    isDefault: true,
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

export function normalizeAccount(account) {
  if (!account || typeof account !== 'object') return null;

  const id = String(account.id || '').trim();
  const name = String(account.name || '').trim();
  const type = String(account.type || '').trim();
  const openingBalance = Number(account.openingBalance ?? 0);
  const creditLimit = account.creditLimit == null || account.creditLimit === ''
    ? null
    : Number(account.creditLimit);

  if (!id || !name || !ACCOUNT_TYPES.some((item) => item.value === type)) {
    return null;
  }

  if (!Number.isFinite(openingBalance) || openingBalance < 0) return null;
  if (creditLimit !== null && (!Number.isFinite(creditLimit) || creditLimit < 0)) {
    return null;
  }

  return {
    id,
    name: name.slice(0, 60),
    type,
    openingBalance: Math.round(openingBalance * 100) / 100,
    creditLimit,
    currency: String(account.currency || 'INR'),
    color: String(account.color || '#64748B'),
    icon: String(account.icon || 'wallet'),
    isDefault: account.isDefault === true,
    isArchived: account.isArchived === true,
    createdAt: String(account.createdAt || new Date().toISOString()),
    updatedAt: String(account.updatedAt || account.createdAt || new Date().toISOString())
  };
}

export function normalizeTransfer(transfer) {
  if (!transfer || typeof transfer !== 'object') return null;

  const id = String(transfer.id || '').trim();
  const fromAccountId = String(transfer.fromAccountId || '').trim();
  const toAccountId = String(transfer.toAccountId || '').trim();
  const amount = Number(transfer.amount);
  const date = String(transfer.date || '');

  if (
    !id ||
    !fromAccountId ||
    !toAccountId ||
    fromAccountId === toAccountId ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !/^\\d{4}-\\d{2}-\\d{2}$/.test(date)
  ) {
    return null;
  }

  return {
    id,
    fromAccountId,
    toAccountId,
    amount: Math.round(amount * 100) / 100,
    date,
    note: String(transfer.note || '').slice(0, 100),
    createdAt: String(transfer.createdAt || new Date().toISOString())
  };
}

export function normalizeAccounts(accounts) {
  const normalized = Array.isArray(accounts)
    ? accounts.map(normalizeAccount).filter(Boolean)
    : [];
  const hasDefault = normalized.some((account) => account.id === DEFAULT_ACCOUNT_ID);

  if (!hasDefault) normalized.unshift(createDefaultAccount());

  return normalized.map((account) => ({
    ...account,
    isDefault: account.id === DEFAULT_ACCOUNT_ID
  }));
}

export function normalizeTransfers(transfers) {
  return Array.isArray(transfers)
    ? transfers.map(normalizeTransfer).filter(Boolean)
    : [];
}
