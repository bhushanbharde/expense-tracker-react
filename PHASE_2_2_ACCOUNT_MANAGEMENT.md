# Phase 2.2 – Account Management UI

## Implemented

- Added an **Accounts & Wallets** entry to the Profile menu.
- Added account listing for active and archived accounts.
- Added account creation and editing.
- Supported account types: Cash, Bank Account, Credit Card, UPI and Digital Wallet.
- Added opening balance and optional credit limit fields.
- Added calculated current balance / credit-card outstanding display.
- Added archive and restore actions instead of destructive deletion.
- Prevented archiving the default Primary Account.
- Added validation for names, duplicate names, opening balances and credit limits.
- Used the existing semantic theme tokens so the UI follows all nine themes.

## Not included in this step

- Assigning expenses to accounts in the expense form (Phase 2.3).
- Money transfers (Phase 2.4).
- Account history and detailed credit-card payment workflows (Phase 2.5).
- Firebase sync and backup schema updates (Phase 2.6).

## Testing

The source was syntax-checked across all JavaScript and JSX files. Run `npm run lint` and `npm run build` locally with the project's required Node version before treating this step as verified in the application.
