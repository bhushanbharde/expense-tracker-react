# Phase 2.4 + 2.5 – Transfers, Account History and Credit Cards

This patch builds on the Phase 2.3 expense integration patch.

## Phase 2.4 – Money transfers

- Adds a Transfer action to Profile → Accounts & Wallets.
- Supports transfers from active cash, bank, UPI and wallet accounts.
- Supports transfers to active cash, bank, UPI, wallet and credit-card accounts.
- Prevents transfers from credit cards and prevents same-account transfers.
- Validates amount and date.
- Stores transfers separately from expenses, so transfers do not inflate expense totals or category budgets.
- Account balances recalculate from the transfer ledger.
- Transfer records can be deleted from account history, with a confirmation prompt.

## Phase 2.5 – Account history and credit-card visibility

- Each account has a View history / Hide history control.
- History includes expenses and incoming/outgoing transfers, sorted by date.
- Credit cards show opening outstanding + card expenses − payments.
- Credit-card payment transfers reduce outstanding balance.
- Credit-card history displays new charges as increases and payments as decreases.
- When a credit limit is set, the account card displays available credit.

## Apply

Extract the ZIP into the root of your existing Expense Tracker project and replace the included files.

This is a focused patch: it does not include `public/`, `images/`, `node_modules/`, or unchanged source files.

## Validation performed here

- TypeScript parser syntax check across 90 JS/JSX files: passed.
- Relative import check for changed files: passed.
- Transfer normalization test: passed.
- Cash/bank balance calculation test: passed.
- Credit-card balance/payment calculation test: passed.
- ZIP integrity: checked after packaging.

## Please run locally

```bash
npm run lint
npm run build
```

Then test a bank-to-bank transfer and a bank-to-credit-card payment. Confirm that neither appears as an expense and that both account balances update as expected.
