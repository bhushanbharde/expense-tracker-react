# Phase 2.3 – Expense Integration

## Included changes

1. Added a **Paid from** account selector to the Add/Edit Expense form.
2. New expenses default to `account_default` (Primary Account).
3. Editing an expense keeps its previously assigned account.
4. Archived accounts are not offered for new expenses. If an existing expense belongs to an archived account, that account remains selectable while editing so its assignment is not silently changed.
5. Transaction history now displays the account name beside the category.
6. Transaction details now include the assigned account.

## Apply the patch

Extract this ZIP into the root of your existing Expense Tracker project and allow the five files under `src/` to be replaced.

No `public/`, `images/`, dependency, or other unchanged files are included. Keep your existing project assets and configuration.

## Verify

Run:

```bash
npm run lint
npm run build
```

Then test:
- Add an expense and confirm Primary Account is selected by default.
- Add an expense using another active account.
- Edit an existing expense and confirm its account is retained.
- Change its account and save.
- Open Transactions and verify the account name appears in history and details.
- Archive an account and confirm it is not offered for new expenses.
