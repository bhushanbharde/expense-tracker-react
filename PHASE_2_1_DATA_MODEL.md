# Phase 2.1 – Account Data Model and Legacy Migration

## Scope

This step adds the local data foundation for multiple accounts and transfers. It does not yet add account-management screens, account selection in the expense form, transfer workflows, or cloud synchronization for the new records.

## Account record

```js
{
  id: 'account_default',
  name: 'Primary Account',
  type: 'cash',
  openingBalance: 0,
  creditLimit: null,
  currency: 'INR',
  color: '#64748B',
  icon: 'wallet',
  isDefault: true,
  isArchived: false,
  createdAt: 'ISO-8601 timestamp',
  updatedAt: 'ISO-8601 timestamp'
}
```

Supported types: `cash`, `bank`, `credit_card`, `upi`, and `wallet`.

## Expense record

Expense records now include `accountId`. Existing records without an account are assigned to `account_default` (`Primary Account`) when loaded. The migration is idempotent: records already carrying an account ID retain it.

## Transfer record

```js
{
  id: 'transfer_...',
  fromAccountId: 'account_default',
  toAccountId: 'account_other',
  amount: 1000,
  date: 'YYYY-MM-DD',
  note: '',
  createdAt: 'ISO-8601 timestamp'
}
```

## Local storage

- `expense-tracker:accounts`
- `expense-tracker:transfers`

Existing storage keys remain unchanged.

## Balance rules

- Cash, bank, UPI and wallet: opening balance minus expenses and outgoing transfers plus incoming transfers.
- Credit card: opening outstanding plus card expenses minus incoming payments/transfers.

A credit-card payment is a transfer, not a new expense.

## Compatibility notes

Existing expense data is retained. Missing account IDs are filled with the default account ID. Existing budget, category and theme storage are untouched. The existing cloud sync payload is intentionally unchanged in this step; account and transfer cloud sync will be handled in the later sync integration step.
