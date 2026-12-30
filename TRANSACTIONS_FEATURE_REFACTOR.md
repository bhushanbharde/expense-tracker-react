# Stage 4 – Transactions Feature Refactoring

## Structure

```text
src/features/transactions/
├── components/
│   ├── TransactionDetail.jsx
│   ├── TransactionFilterModal.jsx
│   ├── TransactionHistory.jsx
│   └── TransactionSearchBar.jsx
├── hooks/
│   └── useTransactions.js
├── utils/
│   └── transactionUtils.js
└── index.js
```

## Responsibilities

- `useTransactions`: transaction search, deferred search, filtering, sorting, grouping, pagination state, filter validation flow, and selected transaction state.
- `TransactionSearchBar`: search input and filter launch control.
- `TransactionFilterModal`: date, category, amount and sorting controls.
- `TransactionHistory`: grouped transaction list, empty state and load-more control.
- `TransactionDetail`: selected transaction detail view.
- `transactionUtils`: currency/date formatting, month ranges, default filters and filter validation.

## Compatibility notes

- Existing CSS class names are retained; no transaction CSS selectors or theme tokens were changed.
- Existing category services remain in `features/categories`.
- Search, filter, sorting, detail and pagination behavior are retained.
- This is a structural refactor only; no new transaction functionality is introduced.

## Validation status

Syntax and relative-import checks should be run against the complete project. Full ESLint, production build and manual browser testing are not claimed as complete unless run separately in an environment with the project's dependencies installed.
