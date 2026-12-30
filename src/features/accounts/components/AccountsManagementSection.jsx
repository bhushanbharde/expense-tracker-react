import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Banknote,
  Building2,
  CreditCard,
  Pencil,
  Plus,
  Smartphone,
  Wallet,
  ArchiveRestore,
  Archive,
  ArrowLeftRight,
  History
} from 'lucide-react';

import { ACCOUNT_TYPES } from '../services/accountService';
import { calculateAccountBalance } from '../utils/accountUtils';
import { toISO } from '../../../services/expenseService';
import './AccountsManagementSection.css';

const ACCOUNT_ICONS = {
  cash: Banknote,
  bank: Building2,
  credit_card: CreditCard,
  upi: Smartphone,
  wallet: Wallet
};

const EMPTY_FORM = {
  name: '',
  type: 'cash',
  openingBalance: '0',
  creditLimit: ''
};

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(Number(value) || 0);
}

function getAccountTypeLabel(type) {
  return ACCOUNT_TYPES.find((item) => item.value === type)?.label || 'Account';
}

export default function AccountsManagementSection({
  accounts = [],
  expenses = [],
  transfers = [],
  setAccounts,
  addTransfer,
  deleteTransfer
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [transferForm, setTransferForm] = useState({
    fromAccountId: '',
    toAccountId: '',
    amount: '',
    date: toISO(new Date()),
    note: ''
  });
  const [transferError, setTransferError] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState(null);

  const visibleAccounts = useMemo(
    () => accounts.filter((account) => account.isArchived === showArchived),
    [accounts, showArchived]
  );

  function openAddModal() {
    setEditingAccount(null);
    setForm(EMPTY_FORM);
    setError('');
    setModalOpen(true);
  }

  function openEditModal(account) {
    setEditingAccount(account);
    setForm({
      name: account.name,
      type: account.type,
      openingBalance: String(account.openingBalance ?? 0),
      creditLimit: account.creditLimit == null ? '' : String(account.creditLimit)
    });
    setError('');
    setModalOpen(true);
  }

  function handleSave(event) {
    event.preventDefault();
    const name = form.name.trim();
    const openingBalance = Number(form.openingBalance);
    const creditLimit = form.creditLimit === '' ? null : Number(form.creditLimit);

    if (!name) {
      setError('Please enter an account name.');
      return;
    }

    if (accounts.some((account) => (
      account.id !== editingAccount?.id &&
      account.name.trim().toLowerCase() === name.toLowerCase()
    ))) {
      setError('An account with this name already exists.');
      return;
    }

    if (!Number.isFinite(openingBalance) || openingBalance < 0) {
      setError('Enter a valid opening balance.');
      return;
    }

    if (creditLimit !== null && (!Number.isFinite(creditLimit) || creditLimit < 0)) {
      setError('Enter a valid credit limit.');
      return;
    }

    const timestamp = new Date().toISOString();
    const account = {
      id: editingAccount?.id || (
        globalThis.crypto?.randomUUID?.() || `account_${Date.now()}`
      ),
      name,
      type: form.type,
      openingBalance,
      creditLimit: form.type === 'credit_card' ? creditLimit : null,
      currency: 'INR',
      color: editingAccount?.color || '#64748B',
      icon: form.type === 'credit_card' ? 'credit-card' : 'wallet',
      isDefault: editingAccount?.isDefault === true,
      isArchived: editingAccount?.isArchived === true,
      createdAt: editingAccount?.createdAt || timestamp,
      updatedAt: timestamp
    };

    setAccounts((current) => editingAccount
      ? current.map((item) => item.id === editingAccount.id ? account : item)
      : [...current, account]
    );
    setModalOpen(false);
  }

  function toggleArchived(account) {
    if (account.isDefault && !account.isArchived) return;
    setAccounts((current) => current.map((item) => (
      item.id === account.id
        ? { ...item, isArchived: !item.isArchived, updatedAt: new Date().toISOString() }
        : item
    )));
  }

  const activeTransferSources = accounts.filter(
    (account) => !account.isArchived && account.type !== 'credit_card'
  );
  const activeTransferDestinations = accounts.filter((account) => !account.isArchived);

  function openTransferModal() {
    const source = activeTransferSources[0];
    const destination = activeTransferDestinations.find(
      (account) => account.id !== source?.id
    );
    setTransferForm({
      fromAccountId: source?.id || '',
      toAccountId: destination?.id || '',
      amount: '',
      date: toISO(new Date()),
      note: ''
    });
    setTransferError('');
    setTransferModalOpen(true);
  }

  function handleTransferSubmit(event) {
    event.preventDefault();
    setTransferError('');
    try {
      addTransfer(transferForm);
      setTransferModalOpen(false);
    } catch (transferSubmitError) {
      setTransferError(transferSubmitError.message || 'Unable to record transfer.');
    }
  }

  function getAccountActivity(account) {
    const accountExpenses = expenses
      .filter((expense) => expense.accountId === account.id)
      .map((expense) => ({
        id: `expense_${expense.id}`,
        date: expense.date,
        amount: expense.amount,
        title: expense.note?.trim() || expense.category,
        subtitle: `Expense · ${expense.category}`,
        direction: account.type === 'credit_card' ? 'in' : 'out',
        kind: 'expense'
      }));

    const accountTransfers = transfers
      .filter((transfer) => (
        transfer.fromAccountId === account.id || transfer.toAccountId === account.id
      ))
      .map((transfer) => {
        const incoming = transfer.toAccountId === account.id;
        const otherId = incoming ? transfer.fromAccountId : transfer.toAccountId;
        const otherAccount = accounts.find((item) => item.id === otherId);
        return {
          id: transfer.id,
          date: transfer.date,
          amount: transfer.amount,
          title: transfer.note?.trim() || (incoming ? 'Money received' : 'Money sent'),
          subtitle: `${incoming ? 'Transfer in' : 'Transfer out'} · ${otherAccount?.name || 'Account'}`,
          direction: account.type === 'credit_card'
            ? (incoming ? 'out' : 'in')
            : (incoming ? 'in' : 'out'),
          kind: 'transfer'
        };
      });

    return [...accountExpenses, ...accountTransfers]
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  return (
    <section className="accounts-management">
      <div className="accounts-management-heading">
        <div>
          <h3>Your Accounts</h3>
          <p>Manage the places where you keep and spend money.</p>
        </div>
        <div className="accounts-heading-actions">
          <button
            type="button"
            className="accounts-transfer-button"
            onClick={openTransferModal}
            disabled={activeTransferSources.length === 0 || activeTransferDestinations.length < 2}
          >
            <ArrowLeftRight size={16} />
            Transfer
          </button>
          <button type="button" className="accounts-add-button" onClick={openAddModal}>
            <Plus size={17} />
            Add account
          </button>
        </div>
      </div>

      <div className="accounts-summary-strip">
        <span>{accounts.filter((account) => !account.isArchived).length} active accounts</span>
        <button
          type="button"
          className="accounts-archive-toggle"
          onClick={() => setShowArchived((current) => !current)}
        >
          {showArchived ? 'Show active accounts' : 'Show archived'}
        </button>
      </div>

      <div className="accounts-list">
        {visibleAccounts.length === 0 ? (
          <div className="accounts-empty-state">
            <Wallet size={28} />
            <strong>{showArchived ? 'No archived accounts' : 'No accounts found'}</strong>
            <span>{showArchived ? 'Archived accounts will appear here.' : 'Add an account to get started.'}</span>
          </div>
        ) : visibleAccounts.map((account) => {
          const Icon = ACCOUNT_ICONS[account.type] || Wallet;
          const balance = calculateAccountBalance({ account, expenses, transfers });
          const isCreditCard = account.type === 'credit_card';

          return (
            <article className="account-item-card" key={account.id}>
              <div className="account-item-icon">
                <Icon size={21} />
              </div>
              <div className="account-item-main">
                <div className="account-item-title-row">
                  <strong>{account.name}</strong>
                  {account.isDefault && <span className="account-default-label">Default</span>}
                </div>
                <span className="account-item-type">{getAccountTypeLabel(account.type)}</span>
                <span className="account-item-balance-label">
                  {isCreditCard ? 'Outstanding balance' : 'Current balance'}
                </span>
                <strong className="account-item-balance">{formatCurrency(balance)}</strong>
                {isCreditCard && account.creditLimit != null && (
                  <>
                    <span className="account-credit-limit">Credit limit: {formatCurrency(account.creditLimit)}</span>
                    <span className="account-credit-limit">
                      Available credit: {formatCurrency(Math.max(0, account.creditLimit - balance))}
                    </span>
                  </>
                )}
                <button
                  type="button"
                  className="account-history-toggle"
                  onClick={() => setSelectedAccountId((current) => current === account.id ? null : account.id)}
                >
                  <History size={14} />
                  {selectedAccountId === account.id ? 'Hide history' : 'View history'}
                </button>
              </div>
              <div className="account-item-actions">
                <button type="button" onClick={() => openEditModal(account)} aria-label={`Edit ${account.name}`}>
                  <Pencil size={17} />
                </button>
                {!account.isDefault && (
                  <button
                    type="button"
                    onClick={() => toggleArchived(account)}
                    aria-label={account.isArchived ? `Restore ${account.name}` : `Archive ${account.name}`}
                  >
                    {account.isArchived ? <ArchiveRestore size={18} /> : <Archive size={17} />}
                  </button>
                )}
              </div>
              {selectedAccountId === account.id && (
                <div className="account-activity-panel">
                  <strong>Account history</strong>
                  {getAccountActivity(account).length === 0 ? (
                    <p>No activity recorded for this account yet.</p>
                  ) : getAccountActivity(account).map((activity) => (
                    <div className="account-activity-row" key={activity.id}>
                      <div>
                        <strong>{activity.title}</strong>
                        <span>{activity.subtitle} · {activity.date}</span>
                      </div>
                      <div className="account-activity-value">
                        <strong className={activity.direction === 'in' ? 'account-activity-in' : ''}>
                          {activity.direction === 'in' ? '+' : '−'}{formatCurrency(activity.amount)}
                        </strong>
                        {activity.kind === 'transfer' && (
                          <button
                            type="button"
                            className="account-transfer-delete"
                            onClick={() => {
                              if (window.confirm('Delete this transfer? Account balances will be recalculated.')) {
                                deleteTransfer(activity.id);
                              }
                            }}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {transferModalOpen && createPortal(
        <div className="accounts-modal-overlay" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setTransferModalOpen(false);
        }}>
          <form className="accounts-modal" onSubmit={handleTransferSubmit}>
            <div className="accounts-modal-heading">
              <div>
                <h3>Transfer money</h3>
                <p>Move money between your accounts. Transfers are not counted as expenses.</p>
              </div>
              <button type="button" className="accounts-modal-close" onClick={() => setTransferModalOpen(false)} aria-label="Close">×</button>
            </div>

            <label className="accounts-field">
              <span>From account</span>
              <select
                value={transferForm.fromAccountId}
                onChange={(event) => setTransferForm((current) => ({
                  ...current,
                  fromAccountId: event.target.value,
                  toAccountId: current.toAccountId === event.target.value
                    ? (activeTransferDestinations.find((account) => account.id !== event.target.value)?.id || '')
                    : current.toAccountId
                }))}
                required
              >
                {activeTransferSources.map((account) => (
                  <option key={account.id} value={account.id}>{account.name}</option>
                ))}
              </select>
            </label>

            <label className="accounts-field">
              <span>To account</span>
              <select
                value={transferForm.toAccountId}
                onChange={(event) => setTransferForm((current) => ({ ...current, toAccountId: event.target.value }))}
                required
              >
                {activeTransferDestinations
                  .filter((account) => account.id !== transferForm.fromAccountId)
                  .map((account) => (
                    <option key={account.id} value={account.id}>{account.name}</option>
                  ))}
              </select>
            </label>

            <label className="accounts-field">
              <span>Amount</span>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={transferForm.amount}
                onChange={(event) => setTransferForm((current) => ({ ...current, amount: event.target.value }))}
                required
              />
            </label>

            <label className="accounts-field">
              <span>Date</span>
              <input
                type="date"
                value={transferForm.date}
                onChange={(event) => setTransferForm((current) => ({ ...current, date: event.target.value }))}
                required
              />
            </label>

            <label className="accounts-field">
              <span>Note (optional)</span>
              <input
                type="text"
                maxLength={100}
                value={transferForm.note}
                onChange={(event) => setTransferForm((current) => ({ ...current, note: event.target.value }))}
                placeholder="e.g. Monthly savings"
              />
            </label>

            {transferError && <p className="accounts-form-error" role="alert">{transferError}</p>}
            <div className="accounts-modal-actions">
              <button type="button" className="accounts-cancel-button" onClick={() => setTransferModalOpen(false)}>Cancel</button>
              <button type="submit" className="accounts-save-button">Record transfer</button>
            </div>
          </form>
        </div>,
        document.body
      )}

      {modalOpen && createPortal(
        <div className="accounts-modal-overlay" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setModalOpen(false);
        }}>
          <form className="accounts-modal" onSubmit={handleSave}>
            <div className="accounts-modal-heading">
              <div>
                <h3>{editingAccount ? 'Edit account' : 'Add account'}</h3>
                <p>Enter the account details below.</p>
              </div>
              <button type="button" className="accounts-modal-close" onClick={() => setModalOpen(false)} aria-label="Close">
                ×
              </button>
            </div>

            <label className="accounts-field">
              <span>Account name</span>
              <input
                autoFocus
                maxLength={60}
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="e.g. HDFC Savings"
              />
            </label>

            <label className="accounts-field">
              <span>Account type</span>
              <select
                value={form.type}
                onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}
              >
                {ACCOUNT_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
              </select>
            </label>

            <label className="accounts-field">
              <span>{form.type === 'credit_card' ? 'Opening outstanding balance' : 'Opening balance'}</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.openingBalance}
                onChange={(event) => setForm((current) => ({ ...current, openingBalance: event.target.value }))}
              />
            </label>

            {form.type === 'credit_card' && (
              <label className="accounts-field">
                <span>Credit limit (optional)</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.creditLimit}
                  onChange={(event) => setForm((current) => ({ ...current, creditLimit: event.target.value }))}
                  placeholder="e.g. 100000"
                />
              </label>
            )}

            {error && <p className="accounts-form-error" role="alert">{error}</p>}

            <div className="accounts-modal-actions">
              <button type="button" className="accounts-cancel-button" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="accounts-save-button">{editingAccount ? 'Save changes' : 'Create account'}</button>
            </div>
          </form>
        </div>,
        document.body
      )}
    </section>
  );
}
